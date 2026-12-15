using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MiniGo.Api.Data;
using MiniGo.Api.DTOs;
using MiniGo.Api.Models;

namespace MiniGo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CartController(MiniGoDbContext db) : ControllerBase
{
    [HttpGet("{userId:int}")]
    public async Task<IActionResult> GetCart(int userId, [FromQuery] string? promoCode)
    {
        var cart = await db.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null)
            return Ok(new { userId, items = Array.Empty<object>(), subTotal = 0m, discountAmount = 0m, totalAmount = 0m });

        var items = cart.Items.Select(i => new
        {
            i.CartItemId,
            i.ProductId,
            Name = i.Product?.Name ?? "",
            Unit = i.Product?.Unit ?? "",
            ImageUrl = i.Product?.ImageUrl,
            UnitPrice = i.Product?.EffectivePrice ?? 0m,
            i.Quantity,
            LineTotal = (i.Product?.EffectivePrice ?? 0m) * i.Quantity
        }).ToList();

        var subTotal = items.Sum(x => x.LineTotal);
        var discount = await ComputeDiscountAsync(subTotal, promoCode);

        return Ok(new
        {
            userId,
            items,
            subTotal,
            discountAmount = discount,
            totalAmount = Math.Max(0, subTotal - discount)
        });
    }

    [HttpPost("items")]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartRequest req)
    {
        if (req.Quantity <= 0)
            return BadRequest(new { message = "Số lượng phải lớn hơn 0." });

        var product = await db.Products.FindAsync(req.ProductId);
        if (product == null || !product.IsActive)
            return NotFound(new { message = "Sản phẩm không tồn tại." });

        var cart = await db.Carts.Include(c => c.Items).FirstOrDefaultAsync(c => c.UserId == req.UserId);
        if (cart == null)
        {
            cart = new Cart { UserId = req.UserId };
            db.Carts.Add(cart);
            await db.SaveChangesAsync();
        }

        var existing = cart.Items.FirstOrDefault(i => i.ProductId == req.ProductId);
        if (existing != null)
            existing.Quantity += req.Quantity;
        else
            db.CartItems.Add(new CartItem { CartId = cart.CartId, ProductId = req.ProductId, Quantity = req.Quantity });

        cart.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        return await GetCart(req.UserId, null);
    }

    [HttpPut("items")]
    public async Task<IActionResult> UpdateCartItem([FromBody] UpdateCartRequest req)
    {
        var cart = await db.Carts.Include(c => c.Items).FirstOrDefaultAsync(c => c.UserId == req.UserId);
        if (cart == null) return NotFound(new { message = "Không tìm thấy giỏ hàng." });

        var item = cart.Items.FirstOrDefault(i => i.ProductId == req.ProductId);
        if (item == null) return NotFound(new { message = "Sản phẩm không có trong giỏ hàng." });

        if (req.Quantity <= 0)
            db.CartItems.Remove(item);
        else
            item.Quantity = req.Quantity;

        cart.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return await GetCart(req.UserId, null);
    }

    [HttpPost("calculate")]
    public async Task<IActionResult> CalculateCart([FromBody] CalculateCartRequest req)
    {
        var productIds = req.Items.Select(i => i.ProductId).Distinct().ToList();
        var products = await db.Products
            .Where(p => productIds.Contains(p.ProductId) && p.IsActive)
            .ToDictionaryAsync(p => p.ProductId);

        decimal subTotal = 0;
        var details = new List<object>();

        foreach (var item in req.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var p)) continue;
            var lineTotal = p.EffectivePrice * item.Quantity;
            subTotal += lineTotal;
            details.Add(new { p.ProductId, p.Name, p.Unit, UnitPrice = p.EffectivePrice, item.Quantity, LineTotal = lineTotal });
        }

        var discount = await ComputeDiscountAsync(subTotal, req.PromoCode);
        return Ok(new
        {
            items = details,
            subTotal,
            discountAmount = discount,
            totalAmount = Math.Max(0, subTotal - discount)
        });
    }

    private async Task<decimal> ComputeDiscountAsync(decimal subTotal, string? promoCode)
    {
        if (string.IsNullOrWhiteSpace(promoCode)) return 0m;
        var now = DateTime.UtcNow;
        var promo = await db.Promotions.FirstOrDefaultAsync(p =>
            p.Code == promoCode.Trim().ToUpper()
            && p.IsActive
            && p.StartDate <= now && p.EndDate >= now
            && p.UsedCount < p.UsageLimit
            && subTotal >= p.MinOrderAmount);

        if (promo == null) return 0m;
        return promo.DiscountType == "Percent"
            ? Math.Round(subTotal * promo.DiscountValue / 100m, 0)
            : Math.Min(subTotal, promo.DiscountValue);
    }
}
