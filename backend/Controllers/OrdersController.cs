using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using MiniGo.Api.Data;
using MiniGo.Api.DTOs;
using MiniGo.Api.Hubs;
using MiniGo.Api.Models;
using MiniGo.Api.Services;

namespace MiniGo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController(
    MiniGoDbContext db,
    DeliveryEstimatorService deliveryService,
    IHubContext<OrderTrackingHub> hub) : ControllerBase
{
    [HttpPost("check-delivery")]
    public async Task<IActionResult> CheckDelivery([FromBody] DeliveryCheckRequest req)
    {
        var result = await deliveryService.CheckDeliveryAsync(req.District, req.Ward, req.Items);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest req)
    {
        var cart = await db.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == req.UserId);

        if (cart == null || cart.Items.Count == 0)
            return BadRequest(new { message = "Giỏ hàng trống." });

        var cartInputs = cart.Items.Select(i => new CartItemInput(i.ProductId, i.Quantity)).ToList();
        var delivery = await deliveryService.CheckDeliveryAsync(req.District, req.Ward, cartInputs);

        if (!delivery.IsSupportedZone || !delivery.HasEnoughStock || delivery.StoreId == null)
            return BadRequest(new { message = delivery.Message });

        await using var tx = await db.Database.BeginTransactionAsync();
        try
        {
            var storeId = delivery.StoreId.Value;
            var productIds = cart.Items.Select(i => i.ProductId).ToList();
            var inventories = await db.StoreInventories
                .Where(si => si.StoreId == storeId && productIds.Contains(si.ProductId))
                .ToDictionaryAsync(si => si.ProductId);

            decimal subTotal = 0;
            var orderItems = new List<OrderItem>();

            foreach (var item in cart.Items)
            {
                if (!inventories.TryGetValue(item.ProductId, out var inv) || inv.Available < item.Quantity)
                    return BadRequest(new { message = $"Sản phẩm {item.Product?.Name} không đủ tồn kho." });

                inv.ReservedQuantity += item.Quantity;
                inv.UpdatedAt = DateTime.UtcNow;

                var unitPrice = item.Product!.EffectivePrice;
                subTotal += unitPrice * item.Quantity;
                orderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    ProductName = item.Product.Name,
                    UnitPrice = unitPrice,
                    Quantity = item.Quantity
                });
            }

            decimal discount = 0;
            int? promoId = null;
            if (!string.IsNullOrWhiteSpace(req.PromoCode))
            {
                var now = DateTime.UtcNow;
                var promo = await db.Promotions.FirstOrDefaultAsync(p =>
                    p.Code == req.PromoCode.Trim().ToUpper() && p.IsActive &&
                    p.StartDate <= now && p.EndDate >= now && p.UsedCount < p.UsageLimit && subTotal >= p.MinOrderAmount);
                if (promo != null)
                {
                    promoId = promo.PromotionId;
                    discount = promo.DiscountType == "Percent"
                        ? Math.Round(subTotal * promo.DiscountValue / 100m, 0)
                        : Math.Min(subTotal, promo.DiscountValue);
                    promo.UsedCount += 1;
                }
            }

            var shippingFee = subTotal >= 150000 ? 0m : 15000m;
            var order = new Order
            {
                OrderCode = $"MG{DateTime.UtcNow:yyMMddHHmmss}",
                UserId = req.UserId,
                StoreId = storeId,
                PromotionId = promoId,
                ShippingAddress = req.ShippingAddress,
                Ward = req.Ward,
                District = req.District,
                SubTotal = subTotal,
                DiscountAmount = discount,
                ShippingFee = shippingFee,
                TotalAmount = Math.Max(0, subTotal - discount + shippingFee),
                PaymentMethod = req.PaymentMethod,
                PaymentStatus = req.PaymentMethod == "MockOnline" ? "Paid" : "Unpaid",
                OrderStatus = "Pending",
                EstimatedDeliveryMinutes = delivery.EstimatedMinutes,
                Is2HourDelivery = delivery.Is2HourDelivery,
                Items = orderItems
            };

            db.Orders.Add(order);
            db.CartItems.RemoveRange(cart.Items);
            await db.SaveChangesAsync();
            await tx.CommitAsync();

            await hub.Clients.Groups("role_Admin", "role_Shipper", $"user_{order.UserId}")
                .SendAsync("NewOrderCreated", new
                {
                    order.OrderId,
                    order.OrderCode,
                    order.OrderStatus,
                    order.TotalAmount
                });

            return Ok(new
            {
                order.OrderId,
                order.OrderCode,
                order.OrderStatus,
                order.TotalAmount,
                order.EstimatedDeliveryMinutes,
                order.Is2HourDelivery,
                StoreName = delivery.StoreName
            });
        }
        catch
        {
            await tx.RollbackAsync();
            throw;
        }
    }

    [HttpGet("user/{userId:int}")]
    public async Task<IActionResult> GetUserOrders(int userId)
    {
        var orders = await db.Orders
            .Include(o => o.Store)
            .Include(o => o.Items)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpGet("track/{orderCode}")]
    public async Task<IActionResult> TrackOrder(string orderCode)
    {
        var order = await db.Orders
            .Include(o => o.Store)
            .Include(o => o.Items)
            .Include(o => o.DeliveryAssignment)
            .FirstOrDefaultAsync(o => o.OrderCode == orderCode);

        if (order == null) return NotFound(new { message = "Không tìm thấy đơn hàng." });
        return Ok(order);
    }

    [HttpGet("admin/all")]
    public async Task<IActionResult> GetAllOrders()
    {
        var orders = await db.Orders
            .Include(o => o.Store)
            .Include(o => o.Items)
            .Include(o => o.DeliveryAssignment)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpGet("shipper/{shipperId:int}")]
    public async Task<IActionResult> GetShipperOrders(int shipperId)
    {
        var orders = await db.Orders
            .Include(o => o.Store)
            .Include(o => o.Items)
            .Include(o => o.DeliveryAssignment)
            .Where(o =>
                o.OrderStatus == "Preparing" ||
                (o.DeliveryAssignment != null && o.DeliveryAssignment.ShipperId == shipperId))
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpPatch("{orderId:int}/status")]
    public async Task<IActionResult> UpdateOrderStatus(int orderId, [FromBody] UpdateOrderStatusRequest req)
    {
        var order = await db.Orders
            .Include(o => o.Items)
            .Include(o => o.DeliveryAssignment)
            .FirstOrDefaultAsync(o => o.OrderId == orderId);

        if (order == null) return NotFound(new { message = "Không tìm thấy đơn hàng." });

        order.OrderStatus = req.Status;

        if (req.ShipperId.HasValue && order.DeliveryAssignment == null)
        {
            db.DeliveryAssignments.Add(new DeliveryAssignment
            {
                OrderId = order.OrderId,
                ShipperId = req.ShipperId.Value,
                Status = "Assigned",
                Note = req.Note
            });
        }
        else if (order.DeliveryAssignment != null)
        {
            if (req.Status == "Delivering")
            {
                order.DeliveryAssignment.Status = "InTransit";
                order.DeliveryAssignment.PickedUpAt ??= DateTime.UtcNow;
            }
            else if (req.Status == "Completed")
            {
                order.DeliveryAssignment.Status = "Delivered";
                order.DeliveryAssignment.DeliveredAt = DateTime.UtcNow;
                order.PaymentStatus = "Paid";
            }
        }

        // Hoàn tất -> trừ tồn kho thực tế; Hủy -> nhả giữ hàng
        if (req.Status is "Completed" or "Cancelled")
        {
            var productIds = order.Items.Select(i => i.ProductId).ToList();
            var invs = await db.StoreInventories
                .Where(si => si.StoreId == order.StoreId && productIds.Contains(si.ProductId))
                .ToDictionaryAsync(si => si.ProductId);

            foreach (var item in order.Items)
            {
                if (!invs.TryGetValue(item.ProductId, out var inv)) continue;
                inv.ReservedQuantity = Math.Max(0, inv.ReservedQuantity - item.Quantity);
                if (req.Status == "Completed")
                    inv.Quantity = Math.Max(0, inv.Quantity - item.Quantity);
            }
        }

        await db.SaveChangesAsync();
        var payload = new
        {
            order.OrderId,
            order.OrderCode,
            order.OrderStatus,
            order.EstimatedDeliveryMinutes
        };
        await hub.Clients.Groups(order.OrderCode, $"user_{order.UserId}", "role_Admin", "role_Shipper")
            .SendAsync("OrderStatusUpdated", payload);

        return Ok(order);
    }
}
