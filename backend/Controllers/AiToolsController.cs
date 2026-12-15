using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MiniGo.Api.Data;
using MiniGo.Api.DTOs;
using MiniGo.Api.Models;
using MiniGo.Api.Services;

namespace MiniGo.Api.Controllers;

[ApiController]
[Route("api/ai-tools")]
public class AiToolsController(MiniGoDbContext db, DeliveryEstimatorService deliveryService) : ControllerBase
{
    // 1. search_products
    [HttpGet("search-products")]
    public async Task<IActionResult> SearchProducts(
        [FromQuery] string? query,
        [FromQuery] string? categorySlug,
        [FromQuery] decimal? maxPrice,
        [FromQuery] string? brand,
        [FromQuery] int storeId = 1)
    {
        var q = db.Products
            .Include(p => p.Category)
            .Include(p => p.Inventories)
            .Where(p => p.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(query))
        {
            var term = query.Trim().ToLower();
            q = q.Where(p =>
                p.Name.ToLower().Contains(term) ||
                (p.Brand != null && p.Brand.ToLower().Contains(term)) ||
                (p.Tags != null && p.Tags.ToLower().Contains(term)) ||
                (p.Description != null && p.Description.ToLower().Contains(term)));
        }

        if (!string.IsNullOrWhiteSpace(categorySlug))
            q = q.Where(p => p.Category != null && p.Category.Slug == categorySlug);

        if (!string.IsNullOrWhiteSpace(brand))
            q = q.Where(p => p.Brand != null && p.Brand.ToLower().Contains(brand.Trim().ToLower()));

        if (maxPrice.HasValue)
            q = q.Where(p => (p.SalePrice ?? p.Price) <= maxPrice.Value);

        var list = await q.Take(12).ToListAsync();
        var result = list.Select(p =>
        {
            var inv = p.Inventories.FirstOrDefault(i => i.StoreId == storeId);
            return new
            {
                p.ProductId,
                p.Name,
                p.Brand,
                p.Unit,
                Category = p.Category?.Name,
                p.Price,
                p.SalePrice,
                EffectivePrice = p.EffectivePrice,
                AvailableStock = inv?.Available ?? 0,
                p.ImageUrl,
                p.Tags
            };
        });

        return Ok(result);
    }

    // 2. check_inventory
    [HttpGet("check-inventory/{productId:int}")]
    public async Task<IActionResult> CheckInventory(int productId, [FromQuery] int? storeId)
    {
        var product = await db.Products.FindAsync(productId);
        if (product == null) return NotFound(new { message = "Không tìm thấy sản phẩm." });

        var query = db.StoreInventories.Include(si => si.Store).Where(si => si.ProductId == productId);
        if (storeId.HasValue) query = query.Where(si => si.StoreId == storeId.Value);

        var inventories = await query.Select(si => new
        {
            si.StoreId,
            StoreName = si.Store != null ? si.Store.StoreName : "",
            si.Quantity,
            si.ReservedQuantity,
            Available = si.Quantity - si.ReservedQuantity
        }).ToListAsync();

        return Ok(new { product.ProductId, product.Name, inventories });
    }

    // 3. recommend_products (gợi ý thay thế hoặc theo ngân sách/dịp)
    [HttpGet("recommend-products")]
    public async Task<IActionResult> RecommendProducts(
        [FromQuery] decimal? budget,
        [FromQuery] string? occasion,
        [FromQuery] int? replaceProductId,
        [FromQuery] int storeId = 1)
    {
        if (replaceProductId.HasValue)
        {
            var original = await db.Products.FindAsync(replaceProductId.Value);
            if (original == null) return NotFound();

            var alts = await db.Products
                .Include(p => p.Inventories)
                .Where(p => p.IsActive && p.CategoryId == original.CategoryId && p.ProductId != original.ProductId)
                .ToListAsync();

            var availableAlts = alts
                .Select(p => new
                {
                    p.ProductId,
                    p.Name,
                    p.Brand,
                    p.Unit,
                    p.Price,
                    p.SalePrice,
                    EffectivePrice = p.EffectivePrice,
                    AvailableStock = p.Inventories.FirstOrDefault(i => i.StoreId == storeId)?.Available ?? 0,
                    p.ImageUrl
                })
                .Where(x => x.AvailableStock > 0)
                .Take(4)
                .ToList();

            return Ok(new { type = "replacement", originalProduct = original.Name, items = availableAlts });
        }

        var query = db.Products.Include(p => p.Inventories).Where(p => p.IsActive).AsQueryable();
        if (!string.IsNullOrWhiteSpace(occasion))
        {
            var occ = occasion.Trim().ToLower();
            query = query.Where(p => p.Tags != null && p.Tags.ToLower().Contains(occ));
        }

        var candidates = await query.ToListAsync();
        var inStock = candidates
            .Select(p => new
            {
                p.ProductId,
                p.Name,
                p.Brand,
                p.Unit,
                p.Price,
                p.SalePrice,
                EffectivePrice = p.EffectivePrice,
                AvailableStock = p.Inventories.FirstOrDefault(i => i.StoreId == storeId)?.Available ?? 0,
                p.ImageUrl
            })
            .Where(x => x.AvailableStock > 0)
            .OrderBy(x => x.EffectivePrice)
            .ToList();

        if (budget.HasValue)
        {
            var selected = new List<object>();
            decimal running = 0;
            foreach (var item in inStock)
            {
                if (running + item.EffectivePrice <= budget.Value)
                {
                    selected.Add(item);
                    running += item.EffectivePrice;
                }
            }
            return Ok(new { type = "budget_bundle", budget = budget.Value, estimatedTotal = running, items = selected });
        }

        return Ok(new { type = "general", items = inStock.Take(6) });
    }

    // 4. check_delivery
    [HttpPost("check-delivery")]
    public async Task<IActionResult> CheckDelivery([FromBody] DeliveryCheckRequest req)
    {
        var result = await deliveryService.CheckDeliveryAsync(req.District, req.Ward, req.Items);
        return Ok(result);
    }

    // 5. Lưu & lấy lịch sử chat
    [HttpPost("chat-logs")]
    public async Task<IActionResult> SaveChatMessage([FromBody] ChatLogRequest req)
    {
        var session = await db.ChatSessions.FindAsync(req.SessionId);
        if (session == null)
        {
            session = new ChatSession { SessionId = req.SessionId, UserId = req.UserId };
            db.ChatSessions.Add(session);
        }

        db.ChatMessages.Add(new ChatMessage
        {
            SessionId = req.SessionId,
            Sender = req.Sender,
            Content = req.Content,
            MetadataJson = req.MetadataJson
        });

        await db.SaveChangesAsync();
        return Ok();
    }
}

public record ChatLogRequest(Guid SessionId, int? UserId, string Sender, string Content, string? MetadataJson);
