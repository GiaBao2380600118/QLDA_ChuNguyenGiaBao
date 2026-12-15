namespace MiniGo.Api.DTOs;

public record ProductDto(
    int ProductId,
    int CategoryId,
    string CategoryName,
    string Name,
    string? Brand,
    string Unit,
    decimal Price,
    decimal? SalePrice,
    decimal EffectivePrice,
    string? Description,
    string? Tags,
    string? ImageUrl,
    int AvailableStock
);

public record AddToCartRequest(int UserId, int ProductId, int Quantity);
public record UpdateCartRequest(int UserId, int ProductId, int Quantity);

public record CartItemInput(int ProductId, int Quantity);
public record CalculateCartRequest(List<CartItemInput> Items, string? PromoCode);

public record DeliveryCheckRequest(string District, string Ward, List<CartItemInput>? Items);
public record DeliveryCheckResponse(
    bool IsSupportedZone,
    bool Is2HourDelivery,
    bool HasEnoughStock,
    int? StoreId,
    string? StoreName,
    int EstimatedMinutes,
    string Message
);

public record CreateOrderRequest(
    int UserId,
    string ShippingAddress,
    string Ward,
    string District,
    string PaymentMethod,
    string? PromoCode
);

public record UpdateOrderStatusRequest(string Status, int? ShipperId, string? Note);

public record LoginRequest(string Email, string Password);
public record RegisterRequest(string FullName, string Email, string Phone, string Password);

public record AdminCreateProductRequest(
    int CategoryId,
    string Name,
    string? Brand,
    string Unit,
    decimal Price,
    decimal? SalePrice,
    string? Description,
    string? Tags,
    string? ImageUrl,
    int InitialStock
);

public record AdminUpdateProductInventoryRequest(
    int StoreId,
    decimal Price,
    decimal? SalePrice,
    int Quantity
);

public record AdminUpdateProductRequest(
    int CategoryId,
    string Name,
    string? Brand,
    string Unit,
    decimal Price,
    decimal? SalePrice,
    string? Description,
    string? Tags,
    string? ImageUrl,
    int StoreId,
    int Quantity
);
