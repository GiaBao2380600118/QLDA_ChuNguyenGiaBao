-- =============================================
-- MiniGo - Smart Mini Supermarket
-- SQL Server Database Schema (v1.0)
-- =============================================

CREATE DATABASE MiniGoDB;
GO

USE MiniGoDB;
GO

-- 1. Người dùng (Customer, Admin, Shipper)
CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Phone VARCHAR(20) NOT NULL,
    PasswordHash NVARCHAR(500) NOT NULL,
    Role VARCHAR(20) NOT NULL CHECK (Role IN ('Customer', 'Admin', 'Shipper')),
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 2. Sổ địa chỉ khách hàng
CREATE TABLE UserAddresses (
    AddressId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    Label NVARCHAR(50) NOT NULL DEFAULT N'Nhà riêng',
    StreetAddress NVARCHAR(255) NOT NULL,
    Ward NVARCHAR(100) NOT NULL,
    District NVARCHAR(100) NOT NULL,
    Latitude DECIMAL(9,6) NULL,
    Longitude DECIMAL(9,6) NULL,
    IsDefault BIT NOT NULL DEFAULT 0
);

-- 3. Cửa hàng MiniGo
CREATE TABLE Stores (
    StoreId INT IDENTITY(1,1) PRIMARY KEY,
    StoreName NVARCHAR(150) NOT NULL,
    Address NVARCHAR(255) NOT NULL,
    Latitude DECIMAL(9,6) NOT NULL,
    Longitude DECIMAL(9,6) NOT NULL,
    BasePrepMinutes INT NOT NULL DEFAULT 30, -- 5p xác nhận + 20p chuẩn bị + 5p bàn giao
    IsActive BIT NOT NULL DEFAULT 1
);

-- 4. Khu vực hỗ trợ giao hàng 2 giờ theo cửa hàng
CREATE TABLE DeliveryZones (
    ZoneId INT IDENTITY(1,1) PRIMARY KEY,
    StoreId INT NOT NULL FOREIGN KEY REFERENCES Stores(StoreId) ON DELETE CASCADE,
    District NVARCHAR(100) NOT NULL,
    Ward NVARCHAR(100) NOT NULL,
    EstimatedTravelMinutes INT NOT NULL,
    IsSupported2H BIT NOT NULL DEFAULT 1
);

-- 5. Danh mục sản phẩm
CREATE TABLE Categories (
    CategoryId INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Slug VARCHAR(120) NOT NULL UNIQUE,
    IconUrl NVARCHAR(500) NULL
);

-- 6. Sản phẩm
CREATE TABLE Products (
    ProductId INT IDENTITY(1,1) PRIMARY KEY,
    CategoryId INT NOT NULL FOREIGN KEY REFERENCES Categories(CategoryId),
    Name NVARCHAR(200) NOT NULL,
    Brand NVARCHAR(100) NULL,
    Unit NVARCHAR(50) NOT NULL, -- VD: Hộp 1L, Gói 75g, Chai 500ml
    Price DECIMAL(18,2) NOT NULL CHECK (Price >= 0),
    SalePrice DECIMAL(18,2) NULL CHECK (SalePrice >= 0),
    Description NVARCHAR(MAX) NULL,
    Tags NVARCHAR(500) NULL, -- Phục vụ tìm kiếm & RAG (VD: ít đường, ăn sáng, trẻ em)
    ImageUrl NVARCHAR(500) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 7. Tồn kho theo từng cửa hàng
CREATE TABLE StoreInventory (
    InventoryId INT IDENTITY(1,1) PRIMARY KEY,
    StoreId INT NOT NULL FOREIGN KEY REFERENCES Stores(StoreId),
    ProductId INT NOT NULL FOREIGN KEY REFERENCES Products(ProductId),
    Quantity INT NOT NULL DEFAULT 0 CHECK (Quantity >= 0),
    ReservedQuantity INT NOT NULL DEFAULT 0 CHECK (ReservedQuantity >= 0),
    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Store_Product UNIQUE (StoreId, ProductId),
    CONSTRAINT CHK_Reserved_Less_Than_Qty CHECK (ReservedQuantity <= Quantity)
);

-- 8. Giỏ hàng
CREATE TABLE Carts (
    CartId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL UNIQUE FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 9. Chi tiết giỏ hàng
CREATE TABLE CartItems (
    CartItemId INT IDENTITY(1,1) PRIMARY KEY,
    CartId INT NOT NULL FOREIGN KEY REFERENCES Carts(CartId) ON DELETE CASCADE,
    ProductId INT NOT NULL FOREIGN KEY REFERENCES Products(ProductId),
    Quantity INT NOT NULL CHECK (Quantity > 0),
    CONSTRAINT UQ_Cart_Product UNIQUE (CartId, ProductId)
);

-- 10. Khuyến mãi / Mã giảm giá
CREATE TABLE Promotions (
    PromotionId INT IDENTITY(1,1) PRIMARY KEY,
    Code VARCHAR(50) NOT NULL UNIQUE,
    DiscountType VARCHAR(20) NOT NULL CHECK (DiscountType IN ('Percent', 'FixedAmount')),
    DiscountValue DECIMAL(18,2) NOT NULL CHECK (DiscountValue > 0),
    MinOrderAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
    StartDate DATETIME2 NOT NULL,
    EndDate DATETIME2 NOT NULL,
    UsageLimit INT NOT NULL DEFAULT 100,
    UsedCount INT NOT NULL DEFAULT 0,
    IsActive BIT NOT NULL DEFAULT 1
);

-- 11. Đơn hàng
CREATE TABLE Orders (
    OrderId INT IDENTITY(1,1) PRIMARY KEY,
    OrderCode VARCHAR(30) NOT NULL UNIQUE,
    UserId INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
    StoreId INT NOT NULL FOREIGN KEY REFERENCES Stores(StoreId),
    PromotionId INT NULL FOREIGN KEY REFERENCES Promotions(PromotionId),
    ShippingAddress NVARCHAR(255) NOT NULL,
    Ward NVARCHAR(100) NOT NULL,
    District NVARCHAR(100) NOT NULL,
    SubTotal DECIMAL(18,2) NOT NULL,
    DiscountAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
    ShippingFee DECIMAL(18,2) NOT NULL DEFAULT 0,
    TotalAmount DECIMAL(18,2) NOT NULL,
    PaymentMethod VARCHAR(30) NOT NULL CHECK (PaymentMethod IN ('COD', 'MockOnline')),
    PaymentStatus VARCHAR(30) NOT NULL DEFAULT 'Unpaid' CHECK (PaymentStatus IN ('Unpaid', 'Paid', 'Refunded')),
    OrderStatus VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (OrderStatus IN ('Pending', 'Confirmed', 'Preparing', 'Delivering', 'Completed', 'Cancelled')),
    EstimatedDeliveryMinutes INT NOT NULL,
    Is2HourDelivery BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 12. Chi tiết đơn hàng
CREATE TABLE OrderItems (
    OrderItemId INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL FOREIGN KEY REFERENCES Orders(OrderId) ON DELETE CASCADE,
    ProductId INT NOT NULL FOREIGN KEY REFERENCES Products(ProductId),
    ProductName NVARCHAR(200) NOT NULL,
    UnitPrice DECIMAL(18,2) NOT NULL,
    Quantity INT NOT NULL CHECK (Quantity > 0)
);

-- 13. Phân công & theo dõi giao hàng
CREATE TABLE DeliveryAssignments (
    AssignmentId INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL UNIQUE FOREIGN KEY REFERENCES Orders(OrderId) ON DELETE CASCADE,
    ShipperId INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
    Status VARCHAR(30) NOT NULL DEFAULT 'Assigned' CHECK (Status IN ('Assigned', 'PickedUp', 'InTransit', 'Delivered', 'Failed')),
    AssignedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    PickedUpAt DATETIME2 NULL,
    DeliveredAt DATETIME2 NULL,
    Note NVARCHAR(500) NULL
);

-- 14. Phiên trò chuyện Chatbot AI
CREATE TABLE ChatSessions (
    SessionId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId INT NULL FOREIGN KEY REFERENCES Users(UserId),
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 15. Tin nhắn Chatbot AI
CREATE TABLE ChatMessages (
    MessageId INT IDENTITY(1,1) PRIMARY KEY,
    SessionId UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES ChatSessions(SessionId) ON DELETE CASCADE,
    Sender VARCHAR(20) NOT NULL CHECK (Sender IN ('User', 'Assistant', 'System')),
    Content NVARCHAR(MAX) NOT NULL,
    MetadataJson NVARCHAR(MAX) NULL, -- Lưu product cards / cart summary JSON
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 16. Hình ảnh sản phẩm lưu trực tiếp trong SQL Server
CREATE TABLE ProductImages (
    ImageId INT IDENTITY(1,1) PRIMARY KEY,
    FileName NVARCHAR(255) NULL,
    ContentType VARCHAR(100) NOT NULL,
    Data VARBINARY(MAX) NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO
