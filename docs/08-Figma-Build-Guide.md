# Hướng dẫn Hoàn thiện File Figma – MiniGo

Tài liệu này giúp bạn nhanh chóng hoàn thiện **File Figma** chuẩn UI/UX cho buổi bảo vệ đồ án, đồng bộ 100% với website đã code và tài liệu [04-UI-UX-Design-System.md](file:///e:/QLDA_ChuNguyenGiaBao/docs/04-UI-UX-Design-System.md).

---

## Cách 1: Dựng nhanh từ Website đang chạy (Khuyên dùng – mất ~15 phút)

1. Khởi động website MiniGo (`powershell -ExecutionPolicy Bypass -File .\start-minigo.ps1`) tại `http://localhost:5173`.
2. Trên **Figma**, tạo file mới tên **`MiniGo – Smart Mini Supermarket`**.
3. Cài plugin miễn phí **`html.to.design`** trong Figma (hoặc extension **html.to.design** trên Chrome) để chụp và chuyển trực tiếp các màn hình từ `http://localhost:5173` thành các **Layer/Frame chỉnh sửa được** trên Figma:
   - Frame 1: **Trang chủ Siêu thị** (`Desktop 1440px` & `Mobile 390px`)
   - Frame 2: **Popup Chi tiết sản phẩm**
   - Frame 3: **Chatbot AI – Trạng thái thu nhỏ & Mở rộng** (kèm Product Recommendation Card)
   - Frame 4: **Đăng nhập / Đăng ký**
   - Frame 5: **Giỏ hàng & Thanh toán (Checkout 2H)**
   - Frame 6: **Theo dõi đơn hàng (Realtime)**
   - Frame 7: **Quản trị Admin (Đơn hàng & Sản phẩm/Kho)**
   - Frame 8: **Giao diện Shipper**

---

## Cách 2: Cấu trúc 4 Pages chuẩn trong File Figma

Nếu giảng viên kiểm tra cấu trúc Design System trong Figma, hãy sắp xếp file thành 4 Page:

1. **`Page 1 – Design System`**
   - **Color Styles:** `#16A34A` (Primary Green), `#15803D` (Hover), `#F0FDF4` (Light Green), `#F97316` (CTA Orange), `#FEF3C7` (Badge 2H), `#111827` (Text), `#6B7280` (Muted), `#DC2626` (Danger).
   - **Text Styles:** Font `Be Vietnam Pro` (`H1 28/22 Bold`, `H2 20 SemiBold`, `Card Title 14 Medium`, `Price 16 Bold`, `Body 14 Regular`, `Caption 12`).
   - **Components:** `ProductCard`, `ChatbotMinimized`, `ChatbotExpanded`, `AIProductCard`, `OrderTimeline`.
2. **`Page 2 – User Flow & Sitemap`**
   - Dán ảnh/sơ đồ từ [02-System-Design-Diagrams.md](file:///e:/QLDA_ChuNguyenGiaBao/docs/02-System-Design-Diagrams.md).
3. **`Page 3 – UI Screens (Desktop & Mobile)`**
   - Đặt 8–13 màn hình chính theo hàng ngang, đặt tên rõ ràng.
4. **`Page 4 – Interactive Prototype`**
   - Nối dây **Prototype** cho luồng demo chính:
     `Trang chủ` → bấm icon `MiniGo AI` → `Chatbot Mở rộng` → bấm `Thêm giỏ` → `Giỏ hàng & Checkout 2H` → bấm `Xác nhận đặt hàng` → `Theo dõi đơn hàng`.
