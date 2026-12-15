-- =============================================
-- MiniGo - Smart Mini Supermarket
-- Seed Data (Dữ liệu mẫu phục vụ Backend & Chatbot AI)
-- =============================================

USE MiniGoDB;
GO

-- 1. Tài khoản mẫu (Customer, Admin, Shipper)
INSERT INTO Users (FullName, Email, Phone, PasswordHash, Role) VALUES
(N'Bin', 'an.nguyen@minigo.vn', '0901234567', 'HASH_DEMO_123456', 'Customer'),
(N'Chu Nguyễn Gia Bảo', 'admin@minigo.vn', '0909999999', 'HASH_ADMIN_123456', 'Admin'),
(N'Shin', 'shipper1@minigo.vn', '0912345678', 'HASH_SHIPPER_123', 'Shipper'),
(N'Phạm Quốc Dũng', 'shipper2@minigo.vn', '0918765432', 'HASH_SHIPPER_123', 'Shipper');

-- 2. Địa chỉ khách hàng mẫu
INSERT INTO UserAddresses (UserId, Label, StreetAddress, Ward, District, Latitude, Longitude, IsDefault) VALUES
(1, N'Nhà riêng', N'120 Nguyễn Thị Minh Khai', N'Phường Bến Thành', N'Quận 1', 10.774500, 106.692200, 1),
(1, N'Công ty', N'45 Lê Lợi', N'Phường Bến Nghé', N'Quận 1', 10.773100, 106.701000, 0);

-- 3. Cửa hàng MiniGo
INSERT INTO Stores (StoreName, Address, Latitude, Longitude, BasePrepMinutes, IsActive) VALUES
(N'MiniGo Quận 1 - Nguyễn Cư Trinh', N'88 Nguyễn Cư Trinh, Quận 1, TP.HCM', 10.766800, 106.688900, 30, 1),
(N'MiniGo Quận 3 - Võ Văn Tần', N'210 Võ Văn Tần, Quận 3, TP.HCM', 10.775100, 106.686500, 30, 1);

-- 4. Khu vực giao hàng nhanh trong 2 giờ
INSERT INTO DeliveryZones (StoreId, District, Ward, EstimatedTravelMinutes, IsSupported2H) VALUES
(1, N'Quận 1', N'Phường Bến Thành', 20, 1),
(1, N'Quận 1', N'Phường Bến Nghé', 25, 1),
(1, N'Quận 1', N'Phường Nguyễn Cư Trinh', 15, 1),
(1, N'Quận 4', N'Phường 12', 35, 1),
(2, N'Quận 3', N'Phường Võ Thị Sáu', 20, 1),
(2, N'Quận 3', N'Phường 5', 18, 1),
(2, N'Quận 10', N'Phường 12', 35, 1),
(2, N'Bình Thạnh', N'Phường 25', 95, 0); -- Tổng 30 + 95 = 125p > 120p (ngoài cam kết 2h)

-- 5. Danh mục sản phẩm
INSERT INTO Categories (Name, Slug, IconUrl) VALUES
(N'Sữa & Chế phẩm sữa', 'sua-che-pham', '/images/categories/milk.png'),
(N'Đồ uống & Nước giải khát', 'do-uong', '/images/categories/drinks.png'),
(N'Thực phẩm ăn liền & Mì', 'thuc-pham-an-lien', '/images/categories/noodles.png'),
(N'Bánh mì & Đồ ăn sáng', 'banh-mi-an-sang', '/images/categories/breakfast.png'),
(N'Trái cây & Thực phẩm tươi', 'trai-cay-tuoi', '/images/categories/fruits.png'),
(N'Đồ ăn vặt & Bánh kẹo', 'do-an-vat', '/images/categories/snacks.png'),
(N'Đồ gia dụng thiết yếu', 'do-gia-dung', '/images/categories/household.png');

-- 6. Sản phẩm siêu thị mini (khớp các kịch bản test Chatbot AI)
INSERT INTO Products (CategoryId, Name, Brand, Unit, Price, SalePrice, Description, Tags, ImageUrl) VALUES
-- Sữa (CategoryId = 1)
(1, N'Sữa tươi tiệt trùng Vinamilk có đường', N'Vinamilk', N'Hộp 1L', 35000, 32000, N'Sữa tươi tiệt trùng 100% giàu canxi và vitamin D.', N'sữa, sữa tươi, ăn sáng, dinh dưỡng, vinamilk', '/images/products/vinamilk-1l.jpg'),
(1, N'Sữa tươi tiệt trùng TH True Milk ít đường', N'TH True Milk', N'Hộp 1L', 38000, NULL, N'Sữa tươi sạch nguyên chất ít đường, tốt cho sức khỏe.', N'sữa, sữa tươi, ít đường, ăn sáng, th true milk', '/images/products/th-1l.jpg'),
(1, N'Sữa dinh dưỡng Kun vị dâu cho trẻ em', N'Kun', N'Lốc 4 hộp 180ml', 32000, 29000, N'Sữa uống dinh dưỡng bổ sung vitamin cho trẻ em.', N'sữa, sữa cho trẻ em, trẻ em, vị dâu, kun', '/images/products/kun-dau.jpg'),
(1, N'Sữa chua ăn Vinamilk có đường', N'Vinamilk', N'Lốc 4 hộp 100g', 28000, NULL, N'Sữa chua lên men tự nhiên hỗ trợ tiêu hóa.', N'sữa chua, ăn sáng, tráng miệng, trẻ em', '/images/products/suachua-vm.jpg'),

-- Đồ uống (CategoryId = 2)
(2, N'Nước ngọt Coca-Cola Zero Sugar (ít đường)', N'Coca-Cola', N'Lon 320ml', 11000, 10000, N'Nước ngọt giải khát không đường, ít calo.', N'nước ngọt, nước ngọt ít đường, không đường, dưới 15k, giải khát', '/images/products/coca-zero.jpg'),
(2, N'Trà xanh Không Độ ít đường', N'Không Độ', N'Chai 455ml', 12000, NULL, N'Trà xanh thanh nhiệt vị ít đường dễ uống.', N'trà xanh, nước ngọt ít đường, dưới 15k, giải khát', '/images/products/khong-do.jpg'),
(2, N'Nước ngọt Pepsi Không Calo vị chanh', N'Pepsi', N'Lon 320ml', 11000, NULL, N'Pepsi không calo thanh mát hương chanh.', N'nước ngọt, nước ngọt ít đường, không đường, dưới 15k', '/images/products/pepsi-zero.jpg'),
(2, N'Nước suối tinh khiết Aquafina', N'Aquafina', N'Chai 500ml', 6000, NULL, N'Nước uống đóng chai tinh khiết tiện lợi.', N'nước suối, nước lọc, dưới 15k, giải khát', '/images/products/aquafina-500.jpg'),
(2, N'Nước suối LaVie khoáng thiên nhiên', N'LaVie', N'Chai 500ml', 7000, NULL, N'Nước khoáng thiên nhiên chứa khoáng chất nhẹ.', N'nước suối, nước khoáng, dưới 15k', '/images/products/lavie-500.jpg'),

-- Thực phẩm ăn liền & Mì (CategoryId = 3)
(3, N'Mì ăn liền Hảo Hảo Tôm Chua Cay', N'Acecook', N'Gói 75g', 4500, NULL, N'Mì tôm chua cay quốc dân, nấu nhanh 3 phút.', N'mì gói, mì hảo hảo, ăn tối, ăn nhanh, dưới 15k', '/images/products/haohao.jpg'),
(3, N'Mì Omachi Xốt Bò Hầm', N'Masan', N'Gói 80g', 9500, 8500, N'Mì khoai tây dai ngon đậm vị bò hầm.', N'mì gói, omachi, ăn tối, ăn nhanh, thay thế hảo hảo', '/images/products/omachi.jpg'),
(3, N'Phở bò ăn liền Đệ Nhất', N'Acecook', N'Gói 65g', 9000, NULL, N'Phở bò hương vị truyền thống tiện lợi.', N'phở ăn liền, ăn sáng, ăn tối, dưới 15k', '/images/products/pho-de-nhat.jpg'),
(3, N'Cháo tươi Cây Thị vị gà ác đậu xanh', N'Cây Thị', N'Gói 240g', 26000, NULL, N'Cháo tươi dinh dưỡng làm nóng nhanh, phù hợp ăn sáng và trẻ em.', N'cháo tươi, ăn sáng, trẻ em, ăn tối', '/images/products/chao-cay-thi.jpg'),

-- Bánh mì & Đồ ăn sáng (CategoryId = 4)
(4, N'Bánh mì sandwich Otto lát mềm', N'Otto', N'Túi 320g', 24000, 22000, N'Bánh mì sandwich mềm mịn thích hợp kẹp trứng, xúc xích.', N'bánh mì, sandwich, ăn sáng, 2 người', '/images/products/sandwich-otto.jpg'),
(4, N'Xúc xích tiệt trùng Vissan heo', N'Vissan', N'Gói 5 cây 200g', 28000, NULL, N'Xúc xích heo thơm ngon, ăn liền hoặc chiên ăn sáng.', N'xúc xích, ăn sáng, ăn vặt, 2 người', '/images/products/xucxich-vissan.jpg'),
(4, N'Trứng gà tươi Ba Huân hộp 6 quả', N'Ba Huân', N'Hộp 6 quả', 23000, NULL, N'Trứng gà sạch đạt chuẩn VietGAP, giàu đạm.', N'trứng gà, ăn sáng, nấu ăn, ăn tối', '/images/products/trung-bahuan.jpg'),
(4, N'Bơ thực vật Tường An', N'Tường An', N'Hộp 200g', 25000, NULL, N'Bơ thực vật thơm béo dùng phết bánh mì hoặc chiên xào.', N'bơ, bánh mì, ăn sáng', '/images/products/bo-tuongan.jpg'),
(4, N'Cà phê sữa hòa tan G7 3in1', N'Trung Nguyên', N'Hộp 18 gói', 52000, 48000, N'Cà phê sữa hòa tan đậm vị cho buổi sáng tỉnh táo.', N'cà phê, ăn sáng, đồ uống', '/images/products/g7-3in1.jpg'),

-- Trái cây & Thực phẩm tươi (CategoryId = 5)
(5, N'Chuối già Nam Mỹ chín vàng', N'MiniGo Fresh', N'Nải ~1kg', 32000, NULL, N'Chuối chín tự nhiên giàu kali, tiện lợi cho bữa sáng.', N'trái cây, chuối, ăn sáng, healthy', '/images/products/chuoi.jpg'),
(5, N'Táo Envy New Zealand', N'Envy', N'Túi 4 quả (~800g)', 75000, 69000, N'Táo giòn ngọt thơm, giàu chất xơ và vitamin.', N'trái cây, táo, ăn sáng, tráng miệng', '/images/products/tao-envy.jpg'),
(5, N'Thịt ba rọi heo mát MeatDeli', N'MeatDeli', N'Khay 400g', 78000, NULL, N'Thịt heo mát đóng khay sạch sẽ, thích hợp nấu bữa tối.', N'thịt heo, nấu ăn, ăn tối, tươi sống', '/images/products/thit-baroi.jpg'),
(5, N'Rau cải ngọt VietGAP', N'MiniGo Fresh', N'Gói 500g', 18000, NULL, N'Rau xanh thu hoạch trong ngày, tươi giòn.', N'rau xanh, nấu ăn, ăn tối, healthy', '/images/products/cai-ngot.jpg'),

-- Đồ ăn vặt & Bánh kẹo (CategoryId = 6)
(6, N'Snack khoai tây Lay''s vị tự nhiên', N'Lay''s', N'Gói 95g', 22000, 19000, N'Khoai tây lát mỏng giòn rụm.', N'snack, ăn vặt, khoai tây', '/images/products/lays.jpg'),
(6, N'Bánh quy Oreo nhân kem vani', N'Oreo', N'Cây 120g', 19000, NULL, N'Bánh quy socola kẹp kem vani được yêu thích.', N'bánh quy, ăn vặt, trẻ em', '/images/products/oreo.jpg'),

-- Đồ gia dụng thiết yếu (CategoryId = 7)
(7, N'Giấy vệ sinh Pulppy 10 cuộn', N'Pulppy', N'Lốc 10 cuộn', 89000, 79000, N'Giấy lụa 2 lớp mềm mịn, an toàn cho da.', N'giấy vệ sinh, gia dụng, thiết yếu', '/images/products/pulppy.jpg'),
(7, N'Nước rửa chén Sunlight chanh', N'Sunlight', N'Chai 750g', 39000, NULL, N'Đánh bay dầu mỡ nhanh chóng, dịu nhẹ da tay.', N'nước rửa chén, gia dụng, nhà bếp', '/images/products/sunlight.jpg');

-- 7. Tồn kho tại 2 cửa hàng
-- Store 1 có đầy đủ hàng (trừ Mì Hảo Hảo để test kịch bản gợi ý sản phẩm thay thế!)
INSERT INTO StoreInventory (StoreId, ProductId, Quantity, ReservedQuantity)
SELECT 1, ProductId,
       CASE WHEN Name LIKE N'%Hảo Hảo%' THEN 0 ELSE 50 END,
       0
FROM Products;

-- Store 2 có đủ hàng tất cả sản phẩm
INSERT INTO StoreInventory (StoreId, ProductId, Quantity, ReservedQuantity)
SELECT 2, ProductId, 40, 0
FROM Products;

-- 8. Mã khuyến mãi mẫu
INSERT INTO Promotions (Code, DiscountType, DiscountValue, MinOrderAmount, StartDate, EndDate, UsageLimit) VALUES
('MINIGO2H', 'FixedAmount', 15000, 100000, DATEADD(DAY, -7, SYSUTCDATETIME()), DATEADD(DAY, 60, SYSUTCDATETIME()), 500),
('SANGKHOE10', 'Percent', 10, 150000, DATEADD(DAY, -7, SYSUTCDATETIME()), DATEADD(DAY, 60, SYSUTCDATETIME()), 200);
GO

-- Kiểm tra nhanh số lượng bản ghi đã nạp
SELECT 'Categories' AS TableName, COUNT(*) AS TotalRows FROM Categories
UNION ALL SELECT 'Products', COUNT(*) FROM Products
UNION ALL SELECT 'Stores', COUNT(*) FROM Stores
UNION ALL SELECT 'DeliveryZones', COUNT(*) FROM DeliveryZones
UNION ALL SELECT 'StoreInventory', COUNT(*) FROM StoreInventory
UNION ALL SELECT 'Promotions', COUNT(*) FROM Promotions;
GO
