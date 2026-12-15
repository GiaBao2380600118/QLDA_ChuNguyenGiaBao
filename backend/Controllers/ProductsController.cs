using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MiniGo.Api.Data;
using MiniGo.Api.DTOs;

namespace MiniGo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(MiniGoDbContext db) : ControllerBase
{
    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await db.Categories.OrderBy(c => c.CategoryId).ToListAsync();
        return Ok(categories);
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] string? q,
        [FromQuery] int? categoryId,
        [FromQuery] string? categorySlug,
        [FromQuery] string? brand,
        [FromQuery] decimal? maxPrice,
        [FromQuery] bool onlyInStock = false,
        [FromQuery] int storeId = 1)
    {
        var query = db.Products
            .Include(p => p.Category)
            .Include(p => p.Inventories)
            .Where(p => p.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim().ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(term) ||
                (p.Brand != null && p.Brand.ToLower().Contains(term)) ||
                (p.Tags != null && p.Tags.ToLower().Contains(term)) ||
                (p.Description != null && p.Description.ToLower().Contains(term)));
        }

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        if (!string.IsNullOrWhiteSpace(categorySlug))
            query = query.Where(p => p.Category != null && p.Category.Slug == categorySlug);

        if (!string.IsNullOrWhiteSpace(brand))
            query = query.Where(p => p.Brand != null && p.Brand.ToLower().Contains(brand.Trim().ToLower()));

        if (maxPrice.HasValue)
            query = query.Where(p => (p.SalePrice ?? p.Price) <= maxPrice.Value);

        var products = await query.ToListAsync();

        var result = products.Select(p =>
        {
            var inv = p.Inventories.FirstOrDefault(i => i.StoreId == storeId);
            var available = inv?.Available ?? 0;
            return new ProductDto(
                p.ProductId,
                p.CategoryId,
                p.Category?.Name ?? "",
                p.Name,
                p.Brand,
                p.Unit,
                p.Price,
                p.SalePrice,
                p.EffectivePrice,
                p.Description,
                p.Tags,
                p.ImageUrl,
                available
            );
        });

        if (onlyInStock)
            result = result.Where(r => r.AvailableStock > 0);

        return Ok(result.ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id, [FromQuery] int storeId = 1)
    {
        var p = await db.Products
            .Include(x => x.Category)
            .Include(x => x.Inventories)
            .FirstOrDefaultAsync(x => x.ProductId == id && x.IsActive);

        if (p == null) return NotFound(new { message = "Không tìm thấy sản phẩm." });

        var inv = p.Inventories.FirstOrDefault(i => i.StoreId == storeId);
        return Ok(new ProductDto(
            p.ProductId,
            p.CategoryId,
            p.Category?.Name ?? "",
            p.Name,
            p.Brand,
            p.Unit,
            p.Price,
            p.SalePrice,
            p.EffectivePrice,
            p.Description,
            p.Tags,
            p.ImageUrl,
            inv?.Available ?? 0
        ));
    }

    [HttpGet("stores")]
    public async Task<IActionResult> GetStores()
    {
        return Ok(await db.Stores.Where(s => s.IsActive).ToListAsync());
    }

    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] AdminCreateProductRequest req)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(req.Name) || string.IsNullOrWhiteSpace(req.Unit))
                return BadRequest(new { message = "Tên sản phẩm và đơn vị tính không được để trống." });
            if (req.Price < 0 || (req.SalePrice.HasValue && req.SalePrice.Value < 0))
                return BadRequest(new { message = "Giá sản phẩm không được âm." });

            var imageUrl = await NormalizeImageUrlAsync(req.ImageUrl);

            var product = new MiniGo.Api.Models.Product
            {
                CategoryId = req.CategoryId,
                Name = req.Name.Trim()[..Math.Min(req.Name.Trim().Length, 200)],
                Brand = string.IsNullOrWhiteSpace(req.Brand) ? null : req.Brand.Trim()[..Math.Min(req.Brand.Trim().Length, 100)],
                Unit = req.Unit.Trim()[..Math.Min(req.Unit.Trim().Length, 50)],
                Price = req.Price,
                SalePrice = req.SalePrice,
                Description = req.Description,
                Tags = string.IsNullOrWhiteSpace(req.Tags) ? null : req.Tags.Trim()[..Math.Min(req.Tags.Trim().Length, 500)],
                ImageUrl = imageUrl,
                IsActive = true
            };
            db.Products.Add(product);
            await db.SaveChangesAsync();

            var stores = await db.Stores.Where(s => s.IsActive).ToListAsync();
            foreach (var store in stores)
            {
                db.StoreInventories.Add(new MiniGo.Api.Models.StoreInventory
                {
                    StoreId = store.StoreId,
                    ProductId = product.ProductId,
                    Quantity = Math.Max(0, req.InitialStock),
                    ReservedQuantity = 0
                });
            }
            await db.SaveChangesAsync();

            return Ok(product);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.InnerException?.Message ?? ex.Message });
        }
    }

    [HttpPatch("{id:int}/inventory")]
    public async Task<IActionResult> UpdateProductInventory(int id, [FromBody] AdminUpdateProductInventoryRequest req)
    {
        var product = await db.Products.FindAsync(id);
        if (product == null) return NotFound(new { message = "Không tìm thấy sản phẩm." });

        product.Price = req.Price;
        product.SalePrice = req.SalePrice;

        var inv = await db.StoreInventories.FirstOrDefaultAsync(i => i.StoreId == req.StoreId && i.ProductId == id);
        if (inv == null)
        {
            inv = new MiniGo.Api.Models.StoreInventory
            {
                StoreId = req.StoreId,
                ProductId = id,
                Quantity = Math.Max(0, req.Quantity),
                ReservedQuantity = 0
            };
            db.StoreInventories.Add(inv);
        }
        else
        {
            inv.Quantity = Math.Max(inv.ReservedQuantity, req.Quantity);
            inv.UpdatedAt = DateTime.UtcNow;
        }

        await db.SaveChangesAsync();
        return Ok(new { product.ProductId, product.Price, product.SalePrice, inv.StoreId, inv.Quantity, inv.Available });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] AdminUpdateProductRequest req)
    {
        try
        {
            var product = await db.Products.FindAsync(id);
            if (product == null || !product.IsActive)
                return NotFound(new { message = "Không tìm thấy sản phẩm." });

            var imageUrl = await NormalizeImageUrlAsync(req.ImageUrl);

            product.CategoryId = req.CategoryId;
            product.Name = req.Name.Trim()[..Math.Min(req.Name.Trim().Length, 200)];
            product.Brand = string.IsNullOrWhiteSpace(req.Brand) ? null : req.Brand.Trim()[..Math.Min(req.Brand.Trim().Length, 100)];
            product.Unit = req.Unit.Trim()[..Math.Min(req.Unit.Trim().Length, 50)];
            product.Price = req.Price;
            product.SalePrice = req.SalePrice;
            product.Description = req.Description;
            product.Tags = string.IsNullOrWhiteSpace(req.Tags) ? null : req.Tags.Trim()[..Math.Min(req.Tags.Trim().Length, 500)];
            product.ImageUrl = imageUrl;

            var inv = await db.StoreInventories.FirstOrDefaultAsync(i => i.StoreId == req.StoreId && i.ProductId == id);
            if (inv == null)
            {
                db.StoreInventories.Add(new MiniGo.Api.Models.StoreInventory
                {
                    StoreId = req.StoreId,
                    ProductId = id,
                    Quantity = Math.Max(0, req.Quantity),
                    ReservedQuantity = 0
                });
            }
            else
            {
                inv.Quantity = Math.Max(inv.ReservedQuantity, req.Quantity);
                inv.UpdatedAt = DateTime.UtcNow;
            }

            await db.SaveChangesAsync();
            return Ok(product);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.InnerException?.Message ?? ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var product = await db.Products.FindAsync(id);
        if (product == null)
            return NotFound(new { message = "Không tìm thấy sản phẩm." });

        var hasOrder = await db.OrderItems.AnyAsync(oi => oi.ProductId == id);
        if (hasOrder)
        {
            product.IsActive = false;
            var cartItems = await db.CartItems.Where(ci => ci.ProductId == id).ToListAsync();
            db.CartItems.RemoveRange(cartItems);
            await db.SaveChangesAsync();
            return Ok(new { message = "Sản phẩm đã từng có đơn hàng nên được chuyển sang trạng thái ẩn." });
        }

        var invs = await db.StoreInventories.Where(si => si.ProductId == id).ToListAsync();
        var carts = await db.CartItems.Where(ci => ci.ProductId == id).ToListAsync();
        db.StoreInventories.RemoveRange(invs);
        db.CartItems.RemoveRange(carts);

        if (!string.IsNullOrWhiteSpace(product.ImageUrl) && product.ImageUrl.StartsWith("/api/products/images/", StringComparison.OrdinalIgnoreCase))
        {
            if (int.TryParse(product.ImageUrl.Split('/').Last(), out var imgId))
            {
                var img = await db.ProductImages.FindAsync(imgId);
                if (img != null) db.ProductImages.Remove(img);
            }
        }

        db.Products.Remove(product);
        await db.SaveChangesAsync();

        return Ok(new { message = "Đã xóa sản phẩm và dữ liệu ảnh khỏi SQL Server." });
    }

    [HttpGet("images/{imageId:int}")]
    public async Task<IActionResult> GetImage(int imageId)
    {
        var img = await db.ProductImages.FindAsync(imageId);
        if (img == null) return NotFound();
        return File(img.Data, img.ContentType);
    }

    [HttpPost("upload-image")]
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "Vui lòng chọn file ảnh hợp lệ." });

        using var ms = new MemoryStream();
        await file.CopyToAsync(ms);

        var img = new MiniGo.Api.Models.ProductImage
        {
            FileName = file.FileName,
            ContentType = string.IsNullOrWhiteSpace(file.ContentType) ? "image/png" : file.ContentType,
            Data = ms.ToArray()
        };
        db.ProductImages.Add(img);
        await db.SaveChangesAsync();

        return Ok(new { imageUrl = $"/api/products/images/{img.ImageId}" });
    }

    [HttpPost("upload-from-url")]
    public async Task<IActionResult> UploadImageFromUrl([FromBody] ImageUrlRequest req)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(req.Url))
                return BadRequest(new { message = "Link ảnh không được để trống." });

            if (req.Url.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
            {
                var savedUrl = await SaveBase64ImageToSqlAsync(req.Url);
                return Ok(new { imageUrl = savedUrl });
            }

            if (!Uri.TryCreate(req.Url.Trim(), UriKind.Absolute, out var uri) ||
                (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
                return BadRequest(new { message = "Link ảnh phải bắt đầu bằng http:// hoặc https://." });

            using var handler = new HttpClientHandler
            {
                ServerCertificateCustomValidationCallback = HttpClientHandler.DangerousAcceptAnyServerCertificateValidator
            };
            using var http = new HttpClient(handler) { Timeout = TimeSpan.FromSeconds(15) };
            http.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) MiniGo/1.0");
            var resp = await http.GetAsync(uri);
            if (!resp.IsSuccessStatusCode)
                return BadRequest(new { message = $"Không tải được ảnh từ link (HTTP {(int)resp.StatusCode})." });

            var contentType = resp.Content.Headers.ContentType?.MediaType ?? "image/jpeg";
            var bytes = await resp.Content.ReadAsByteArrayAsync();

            var img = new MiniGo.Api.Models.ProductImage
            {
                FileName = Path.GetFileName(uri.AbsolutePath),
                ContentType = contentType,
                Data = bytes
            };
            db.ProductImages.Add(img);
            await db.SaveChangesAsync();

            return Ok(new { imageUrl = $"/api/products/images/{img.ImageId}" });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = $"Không tải được ảnh: {ex.InnerException?.Message ?? ex.Message}" });
        }
    }

    private async Task<string?> NormalizeImageUrlAsync(string? rawUrl)
    {
        if (string.IsNullOrWhiteSpace(rawUrl)) return null;
        var trimmed = rawUrl.Trim();
        if (trimmed.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
            return await SaveBase64ImageToSqlAsync(trimmed);
        if (trimmed.Length > 500)
            throw new InvalidOperationException("Link ảnh quá dài (> 500 ký tự). Hãy bấm nút 'Tải về' để lưu vào SQL Server.");
        return trimmed;
    }

    private async Task<string> SaveBase64ImageToSqlAsync(string dataUrl)
    {
        var commaIdx = dataUrl.IndexOf(',');
        if (commaIdx < 0) throw new InvalidOperationException("Dữ liệu ảnh base64 không hợp lệ.");
        var header = dataUrl[..commaIdx].ToLowerInvariant();
        var base64 = dataUrl[(commaIdx + 1)..];
        var contentType = header.Contains("png") ? "image/png" : header.Contains("webp") ? "image/webp" : "image/jpeg";

        var img = new MiniGo.Api.Models.ProductImage
        {
            FileName = "base64-upload",
            ContentType = contentType,
            Data = Convert.FromBase64String(base64)
        };
        db.ProductImages.Add(img);
        await db.SaveChangesAsync();
        return $"/api/products/images/{img.ImageId}";
    }
}

public record ImageUrlRequest(string Url);
