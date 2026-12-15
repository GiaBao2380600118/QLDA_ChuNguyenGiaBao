# Thiết kế Cơ sở dữ liệu (ERD) – MiniGo

Cơ sở dữ liệu được thiết kế trên **SQL Server**, đáp ứng đầy đủ các phân hệ: Khách hàng, Sản phẩm, Kho hàng theo cửa hàng, Giỏ hàng, Đặt hàng & Giao hàng nhanh 2 giờ, Khuyến mãi và Lịch sử hội thoại Chatbot AI.

---

## 1. Sơ đồ Thực thể Kết hợp (ERD)

```mermaid
erDiagram
    USERS ||--o{ USER_ADDRESSES : has
    USERS ||--o| CARTS : owns
    USERS ||--o{ ORDERS : places
    USERS ||--o{ CHAT_SESSIONS : starts
    USERS ||--o{ DELIVERY_ASSIGNMENTS : delivers

    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o{ STORE_INVENTORY : stocked_in
    PRODUCTS ||--o{ CART_ITEMS : added_to
    PRODUCTS ||--o{ ORDER_ITEMS : ordered_in

    STORES ||--o{ STORE_INVENTORY : manages
    STORES ||--o{ DELIVERY_ZONES : covers
    STORES ||--o{ ORDERS : fulfills

    CARTS ||--o{ CART_ITEMS : contains
    PROMOTIONS ||--o{ ORDERS : applied_to
    ORDERS ||--o{ ORDER_ITEMS : includes
    ORDERS ||--o| DELIVERY_ASSIGNMENTS : assigned_to
    CHAT_SESSIONS ||--o{ CHAT_MESSAGES : logs

    USERS {
        int UserId PK
        nvarchar FullName
        varchar Email
        varchar Phone
        nvarchar PasswordHash
        varchar Role
        datetime2 CreatedAt
    }

    USER_ADDRESSES {
        int AddressId PK
        int UserId FK
        nvarchar Label
        nvarchar StreetAddress
        nvarchar Ward
        nvarchar District
        decimal Latitude
        decimal Longitude
        bit IsDefault
    }

    STORES {
        int StoreId PK
        nvarchar StoreName
        nvarchar Address
        decimal Latitude
        decimal Longitude
        int BasePrepMinutes
        bit IsActive
    }

    DELIVERY_ZONES {
        int ZoneId PK
        int StoreId FK
        nvarchar District
        nvarchar Ward
        int EstimatedTravelMinutes
        bit IsSupported2H
    }

    CATEGORIES {
        int CategoryId PK
        nvarchar Name
        varchar Slug
        nvarchar IconUrl
    }

    PRODUCTS {
        int ProductId PK
        int CategoryId FK
        nvarchar Name
        nvarchar Brand
        nvarchar Unit
        decimal Price
        decimal SalePrice
        nvarchar Description
        nvarchar Tags
        nvarchar ImageUrl
        bit IsActive
    }

    STORE_INVENTORY {
        int InventoryId PK
        int StoreId FK
        int ProductId FK
        int Quantity
        int ReservedQuantity
        datetime2 UpdatedAt
    }

    CARTS {
        int CartId PK
        int UserId FK
        datetime2 UpdatedAt
    }

    CART_ITEMS {
        int CartItemId PK
        int CartId FK
        int ProductId FK
        int Quantity
    }

    PROMOTIONS {
        int PromotionId PK
        varchar Code
        varchar DiscountType
        decimal DiscountValue
        decimal MinOrderAmount
        datetime2 StartDate
        datetime2 EndDate
        int UsageLimit
        int UsedCount
        bit IsActive
    }

    ORDERS {
        int OrderId PK
        varchar OrderCode
        int UserId FK
        int StoreId FK
        int PromotionId FK
        nvarchar ShippingAddress
        nvarchar District
        nvarchar Ward
        decimal SubTotal
        decimal DiscountAmount
        decimal ShippingFee
        decimal TotalAmount
        varchar PaymentMethod
        varchar PaymentStatus
        varchar OrderStatus
        int EstimatedDeliveryMinutes
        bit Is2HourDelivery
        datetime2 CreatedAt
    }

    ORDER_ITEMS {
        int OrderItemId PK
        int OrderId FK
        int ProductId FK
        nvarchar ProductName
        decimal UnitPrice
        int Quantity
    }

    DELIVERY_ASSIGNMENTS {
        int AssignmentId PK
        int OrderId FK
        int ShipperId FK
        varchar Status
        datetime2 AssignedAt
        datetime2 PickedUpAt
        datetime2 DeliveredAt
        nvarchar Note
    }

    CHAT_SESSIONS {
        uniqueidentifier SessionId PK
        int UserId FK
        datetime2 CreatedAt
    }

    CHAT_MESSAGES {
        int MessageId PK
        uniqueidentifier SessionId FK
        varchar Sender
        nvarchar Content
        nvarchar MetadataJson
        datetime2 CreatedAt
    }
```

---

## 2. Giải thích các bảng trọng tâm

1. **`STORE_INVENTORY`**: Lưu tách biệt `Quantity` (tổng tồn kho) và `ReservedQuantity` (số lượng đang giữ cho các đơn hàng chưa hoàn tất). Số lượng khả dụng = `Quantity - ReservedQuantity`.
2. **`DELIVERY_ZONES`**: Lưu danh sách Quận/Phường mà từng cửa hàng phục vụ cùng thời gian di chuyển ước tính (`EstimatedTravelMinutes`) để tính nhanh công thức giao hàng 2 giờ:
   `T_giao = Stores.BasePrepMinutes + DeliveryZones.EstimatedTravelMinutes`.
3. **`CHAT_MESSAGES`**: Trường `MetadataJson` lưu danh sách `productIds` hoặc `cartSummary` được AI gợi ý, giúp Frontend render lại **Product Recommendation Card** khi tải lại lịch sử chat.
4. Script tạo bảng chi tiết xem tại [schema.sql](file:///e:/QLDA_ChuNguyenGiaBao/docs/schema.sql).
