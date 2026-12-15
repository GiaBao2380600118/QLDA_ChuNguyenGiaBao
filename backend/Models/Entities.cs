using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MiniGo.Api.Models;

[Table("Users")]
public class User
{
    [Key] public int UserId { get; set; }
    [Required, MaxLength(150)] public string FullName { get; set; } = string.Empty;
    [Required, MaxLength(150)] public string Email { get; set; } = string.Empty;
    [Required, MaxLength(20)] public string Phone { get; set; } = string.Empty;
    [Required, MaxLength(500)] public string PasswordHash { get; set; } = string.Empty;
    [Required, MaxLength(20)] public string Role { get; set; } = "Customer";
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("UserAddresses")]
public class UserAddress
{
    [Key] public int AddressId { get; set; }
    public int UserId { get; set; }
    [Required, MaxLength(50)] public string Label { get; set; } = "Nhà riêng";
    [Required, MaxLength(255)] public string StreetAddress { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Ward { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string District { get; set; } = string.Empty;
    [Column(TypeName = "decimal(9,6)")] public decimal? Latitude { get; set; }
    [Column(TypeName = "decimal(9,6)")] public decimal? Longitude { get; set; }
    public bool IsDefault { get; set; }
}

[Table("Stores")]
public class Store
{
    [Key] public int StoreId { get; set; }
    [Required, MaxLength(150)] public string StoreName { get; set; } = string.Empty;
    [Required, MaxLength(255)] public string Address { get; set; } = string.Empty;
    [Column(TypeName = "decimal(9,6)")] public decimal Latitude { get; set; }
    [Column(TypeName = "decimal(9,6)")] public decimal Longitude { get; set; }
    public int BasePrepMinutes { get; set; } = 30;
    public bool IsActive { get; set; } = true;
}

[Table("DeliveryZones")]
public class DeliveryZone
{
    [Key] public int ZoneId { get; set; }
    public int StoreId { get; set; }
    [Required, MaxLength(100)] public string District { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Ward { get; set; } = string.Empty;
    public int EstimatedTravelMinutes { get; set; }
    public bool IsSupported2H { get; set; } = true;

    public Store? Store { get; set; }
}

[Table("Categories")]
public class Category
{
    [Key] public int CategoryId { get; set; }
    [Required, MaxLength(100)] public string Name { get; set; } = string.Empty;
    [Required, MaxLength(120)] public string Slug { get; set; } = string.Empty;
    [MaxLength(500)] public string? IconUrl { get; set; }
}

[Table("Products")]
public class Product
{
    [Key] public int ProductId { get; set; }
    public int CategoryId { get; set; }
    [Required, MaxLength(200)] public string Name { get; set; } = string.Empty;
    [MaxLength(100)] public string? Brand { get; set; }
    [Required, MaxLength(50)] public string Unit { get; set; } = string.Empty;
    [Column(TypeName = "decimal(18,2)")] public decimal Price { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal? SalePrice { get; set; }
    public string? Description { get; set; }
    [MaxLength(500)] public string? Tags { get; set; }
    [MaxLength(500)] public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Category? Category { get; set; }
    public ICollection<StoreInventory> Inventories { get; set; } = new List<StoreInventory>();

    [NotMapped]
    public decimal EffectivePrice => SalePrice ?? Price;
}

[Table("StoreInventory")]
public class StoreInventory
{
    [Key] public int InventoryId { get; set; }
    public int StoreId { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public int ReservedQuantity { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Store? Store { get; set; }
    public Product? Product { get; set; }

    [NotMapped]
    public int Available => Quantity - ReservedQuantity;
}

[Table("Carts")]
public class Cart
{
    [Key] public int CartId { get; set; }
    public int UserId { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<CartItem> Items { get; set; } = new List<CartItem>();
}

[Table("CartItems")]
public class CartItem
{
    [Key] public int CartItemId { get; set; }
    public int CartId { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public Product? Product { get; set; }
}

[Table("Promotions")]
public class Promotion
{
    [Key] public int PromotionId { get; set; }
    [Required, MaxLength(50)] public string Code { get; set; } = string.Empty;
    [Required, MaxLength(20)] public string DiscountType { get; set; } = "FixedAmount";
    [Column(TypeName = "decimal(18,2)")] public decimal DiscountValue { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal MinOrderAmount { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public bool IsActive { get; set; } = true;
}

[Table("Orders")]
public class Order
{
    [Key] public int OrderId { get; set; }
    [Required, MaxLength(30)] public string OrderCode { get; set; } = string.Empty;
    public int UserId { get; set; }
    public int StoreId { get; set; }
    public int? PromotionId { get; set; }
    [Required, MaxLength(255)] public string ShippingAddress { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string Ward { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string District { get; set; } = string.Empty;
    [Column(TypeName = "decimal(18,2)")] public decimal SubTotal { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal DiscountAmount { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal ShippingFee { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal TotalAmount { get; set; }
    [Required, MaxLength(30)] public string PaymentMethod { get; set; } = "COD";
    [Required, MaxLength(30)] public string PaymentStatus { get; set; } = "Unpaid";
    [Required, MaxLength(30)] public string OrderStatus { get; set; } = "Pending";
    public int EstimatedDeliveryMinutes { get; set; }
    public bool Is2HourDelivery { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Store? Store { get; set; }
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    public DeliveryAssignment? DeliveryAssignment { get; set; }
}

[Table("OrderItems")]
public class OrderItem
{
    [Key] public int OrderItemId { get; set; }
    public int OrderId { get; set; }
    public int ProductId { get; set; }
    [Required, MaxLength(200)] public string ProductName { get; set; } = string.Empty;
    [Column(TypeName = "decimal(18,2)")] public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
}

[Table("DeliveryAssignments")]
public class DeliveryAssignment
{
    [Key] public int AssignmentId { get; set; }
    public int OrderId { get; set; }
    public int ShipperId { get; set; }
    [Required, MaxLength(30)] public string Status { get; set; } = "Assigned";
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    public DateTime? PickedUpAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    [MaxLength(500)] public string? Note { get; set; }
}

[Table("ChatSessions")]
public class ChatSession
{
    [Key] public Guid SessionId { get; set; } = Guid.NewGuid();
    public int? UserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("ChatMessages")]
public class ChatMessage
{
    [Key] public int MessageId { get; set; }
    public Guid SessionId { get; set; }
    [Required, MaxLength(20)] public string Sender { get; set; } = "User";
    [Required] public string Content { get; set; } = string.Empty;
    public string? MetadataJson { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("ProductImages")]
public class ProductImage
{
    [Key] public int ImageId { get; set; }
    [MaxLength(255)] public string? FileName { get; set; }
    [Required, MaxLength(100)] public string ContentType { get; set; } = "image/png";
    [Required] public byte[] Data { get; set; } = Array.Empty<byte>();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
