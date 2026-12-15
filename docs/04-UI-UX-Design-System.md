# Thiết kế UI/UX & Design System – MiniGo
**Định hướng:** Thương mại điện tử siêu thị mini hiện đại, nhanh chóng, ưu tiên Mobile-first và trải nghiệm mua sắm hội thoại với Chatbot AI.

---

## 1. Design System (Nền tảng cho Figma & ReactJS)

### 1.1. Bảng màu (Color Palette)
| Vai trò | Tên token | Mã Hex | Sử dụng |
|---|---|---|---|
| **Primary (Chủ đạo)** | `green-600` | `#16A34A` | Header, nút chính, badge "Giao 2H", trạng thái còn hàng |
| **Primary Dark** | `green-700` | `#15803D` | Hover nút chính, tiêu đề nổi bật |
| **Primary Light** | `green-50` | `#F0FDF4` | Nền thẻ khuyến mãi, nền tin nhắn AI |
| **CTA / Accent** | `orange-500` | `#F97316` | Nút "Mua ngay", "Thêm vào giỏ", badge giảm giá |
| **Secondary** | `amber-100` | `#FEF3C7` | Tag gợi ý, highlight thông báo giao nhanh |
| **Background** | `gray-50` | `#F9FAFB` | Nền trang tổng thể |
| **Surface** | `white` | `#FFFFFF` | Nền Product Card, Modal, Khung Chatbot |
| **Text Primary** | `gray-900` | `#111827` | Tiêu đề, tên sản phẩm, giá bán |
| **Text Secondary** | `gray-500` | `#6B7280` | Đơn vị tính, mô tả phụ, giá gốc gạch ngang |
| **Danger / Out of stock** | `red-600` | `#DC2626` | Hết hàng, cảnh báo ngoài khu vực giao 2h |

### 1.2. Typography
- **Font chính:** `Be Vietnam Pro` (hoặc `Inter`) — hỗ trợ dấu tiếng Việt rõ nét ở kích thước nhỏ trên Mobile.
- **Thang kích thước:**
  - `H1` (Banner / Tiêu đề trang): `28px` (Desktop) / `22px` (Mobile), `Bold (700)`
  - `H2` (Tiêu đề mục): `20px`, `SemiBold (600)`
  - `Card Title` (Tên sản phẩm): `14px–15px`, `Medium (500)`, tối đa 2 dòng (`line-clamp-2`)
  - `Price` (Giá bán): `16px`, `Bold (700)`, màu `#16A34A` hoặc `#F97316`
  - `Body / Chat`: `14px`, `Regular (400)`, line-height `1.5`
  - `Caption / Badge`: `12px`, `Medium (500)`

### 1.3. Spacing, Radius & Grid
- **Border Radius:** `12px` cho Card & Khung Chatbot; `8px` cho Button & Input; `9999px` (pill) cho Badge & Suggested Prompts.
- **Shadow:** `0 4px 16px rgba(0, 0, 0, 0.08)` cho Floating Chatbot và Card hover.
- **Responsive Breakpoints:**
  - Mobile (`< 640px`): 2 cột sản phẩm, Bottom Navigation bar + nút Chatbot nổi.
  - Tablet (`640px – 1024px`): 3 cột sản phẩm.
  - Desktop (`> 1024px`): Container tối đa `1280px`, 4–5 cột sản phẩm.

---

## 2. Thiết kế Component Trọng tâm

### 2.1. Product Card (Trên trang chủ / danh sách)
- **Ảnh sản phẩm:** tỉ lệ `1:1`, nền sáng `#FFFFFF`, bo góc `8px`, góc trên trái gắn badge giảm giá (VD: `-9%`).
- **Trạng thái tồn kho:** badge nhỏ `Còn hàng` (xanh lá) hoặc `Hết hàng` (đỏ).
- **Thông tin:** Thương hiệu (12px xám) → Tên sản phẩm (2 dòng) → Đơn vị tính (`Hộp 1L`) → Giá bán (`32.000đ`) + giá gạch ngang (`35.000đ`).
- **Hành động:** Nút `+ Thêm` (nếu đã có trong giỏ thì đổi thành bộ tăng/giảm `- 1 +`).

### 2.2. Chatbot AI – 2 Trạng thái

#### Trạng thái 1: Thu nhỏ (Minimized)
- Vị trí: Cố định góc dưới bên phải (`bottom: 20px; right: 20px; z-index: 50`).
- Thành phần:
  - Nút tròn `56x56px` màu `#16A34A` có icon Trợ lý AI + chấm xanh online.
  - Bong bóng lời chào ngắn (tooltip): *"Chào bạn! Cần tìm đồ ăn sáng hay gợi ý giỏ hàng?"* (có nút `×` để ẩn).

#### Trạng thái 2: Mở rộng (Expanded)
- Kích thước:
  - Desktop: Drawer/Popup `400px × 600px` góc dưới phải.
  - Mobile: Toàn màn hình (`100vw × 100dvh`).
- Cấu trúc từ trên xuống dưới:
  1. **Header:** Icon MiniGo AI + Tiêu đề *"MiniGo AI – Trợ lý mua sắm"* + Nút thu nhỏ / làm mới hội thoại.
  2. **Welcome Message & Suggested Prompts:** Lời chào + 3–4 nút bấm gợi ý nhanh:
     - *"Gợi ý đồ ăn sáng 200K cho 2 người"*
     - *"Tìm nước ngọt ít đường dưới 15K"*
     - *"Kiểm tra giao hàng 2h tại Quận 1"*
  3. **Message Area:**
     - Tin nhắn người dùng (bên phải, nền `#16A34A`, chữ trắng).
     - Tin nhắn AI (bên trái, nền `#F0FDF4`, chữ `#111827`).
     - **Product Recommendation Card (nhúng trong tin nhắn AI):** hiển thị ngang gọn gàng gồm ảnh nhỏ (`56x56px`), tên sản phẩm, giá (`32.000đ`), trạng thái (`Còn hàng`), đơn vị/thương hiệu, bộ chọn số lượng (`- 1 +`) và nút cam **`Thêm vào giỏ hàng`**.
     - **Cart Summary Card (khi AI gợi ý combo):** liệt kê nhanh các món + tổng tiền dự kiến (VD: `186.000đ / Ngân sách 200.000đ`) + nút **`Thêm tất cả vào giỏ`**.
  4. **Loading Indicator:** 3 chấm nhấp nháy kèm chữ *"MiniGo AI đang tìm sản phẩm..."*.
  5. **Input Area:** Ô nhập văn bản (*"Nhập nhu cầu của bạn..."*) + nút Gửi.

---

## 3. Danh sách 13 Màn hình cần thiết kế trên Figma

| STT | Màn hình | Ưu tiên | Thành phần chính |
|---|---|---|---|
| 1 | **Trang chủ** | Rất cao | Header (Tìm kiếm + Chọn địa chỉ giao 2h), Banner khuyến mãi, Danh mục nhanh, Flash Sale, Gợi ý hôm nay |
| 2 | **Danh mục sản phẩm** | Rất cao | Cây danh mục, icon trực quan, bộ lọc nhanh |
| 3 | **Danh sách sản phẩm** | Rất cao | Bộ lọc giá/thương hiệu/còn hàng, Grid 2–4 cột |
| 4 | **Chi tiết sản phẩm** | Cao | Gallery ảnh, giá, tồn kho tại cửa hàng gần nhất, mô tả, sản phẩm tương tự |
| 5 | **Giỏ hàng** | Rất cao | Danh sách món, tăng/giảm số lượng, nhập mã giảm giá, tạm tính |
| 6 | **Thanh toán (Checkout)** | Rất cao | Chọn địa chỉ, **Badge kiểm tra giao nhanh 2h + thời gian dự kiến**, phương thức thanh toán, nút Xác nhận |
| 7 | **Theo dõi đơn hàng** | Rất cao | Timeline 5 bước (`Đã đặt` → `Xác nhận` → `Đang chuẩn bị` → `Đang giao` → `Hoàn tất`), cập nhật realtime |
| 8 | **Chatbot AI (2 trạng thái)** | Rất cao | Nút thu nhỏ, khung chat mở rộng, Product Card, Cart Summary |
| 9 | **Đăng nhập / Đăng ký** | Trung bình | Form SĐT/Email, mật khẩu, đăng nhập nhanh |
| 10 | **Lịch sử mua hàng** | Trung bình | Danh sách đơn cũ, trạng thái, nút "Mua lại" |
| 11 | **Admin – Quản trị sản phẩm** | Cao | Bảng sản phẩm, thêm/sửa/ẩn, quản lý mã khuyến mãi |
| 12 | **Admin – Quản lý kho & đơn hàng** | Cao | Tồn kho theo cửa hàng, cảnh báo hết hàng, duyệt & gán Shipper |
| 13 | **Shipper – Giao diện giao hàng** | Cao | Danh sách đơn cần giao, địa chỉ khách, nút cập nhật trạng thái |
