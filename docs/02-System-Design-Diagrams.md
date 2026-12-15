# Thiết kế Kiến trúc & Sơ đồ Hệ thống MiniGo

Tài liệu này tổng hợp các sơ đồ thiết kế nền tảng cho **MiniGo – Smart Mini Supermarket**, bao gồm Sitemap, Use Case, Activity Diagram, Sequence Diagram và User Flow.

---

## 1. Sitemap Website & Phân hệ Quản trị (13 Màn hình)

```mermaid
flowchart TD
    Root["MiniGo Web App"] --> Public["Giao diện Khách hàng"]
    Root --> Admin["Giao diện Quản trị Admin"]
    Root --> Shipper["Giao diện Nhân viên Giao hàng"]

    Public --> Home["1. Trang chủ"]
    Public --> Auth["9. Đăng nhập / Đăng ký"]
    Public --> Cat["2. Danh mục sản phẩm"]
    Public --> List["3. Danh sách sản phẩm"]
    Public --> Detail["4. Chi tiết sản phẩm"]
    Public --> Cart["5. Giỏ hàng"]
    Public --> Checkout["6. Thanh toán"]
    Public --> Track["7. Theo dõi đơn hàng"]
    Public --> History["10. Lịch sử mua hàng"]
    Public --> Chat["8. Chatbot AI (Thu nhỏ / Mở rộng)"]

    Admin --> AdminProd["11. Quản trị sản phẩm & Khuyến mãi"]
    Admin --> AdminInvOrder["12. Quản lý kho & Đơn hàng"]

    Shipper --> ShipperUI["13. Danh sách & Cập nhật giao hàng"]
```

---

## 2. Use Case Tổng quan Hệ thống

```mermaid
flowchart LR
    Customer(["Khách hàng"])
    Admin(["Quản trị viên"])
    Shipper(["Nhân viên giao hàng"])
    AI(["Chatbot AI Service"])

    subgraph MiniGo ["Hệ thống MiniGo"]
        UC1["Đăng ký / Đăng nhập / Tài khoản"]
        UC2["Tìm kiếm & Xem sản phẩm"]
        UC3["Trò chuyện với Chatbot AI"]
        UC4["Quản lý giỏ hàng"]
        UC5["Đặt hàng & Kiểm tra giao 2 giờ"]
        UC6["Theo dõi tiến độ đơn hàng"]
        UC7["Quản lý sản phẩm, kho, khuyến mãi"]
        UC8["Xác nhận & Phân công đơn hàng"]
        UC9["Cập nhật trạng thái giao hàng"]
        UC10["RAG & Function Calling (Tìm kiếm, Tồn kho, Giỏ hàng)"]
    end

    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC4
    Customer --> UC5
    Customer --> UC6

    Admin --> UC7
    Admin --> UC8

    Shipper --> UC9

    UC3 --> AI
    AI --> UC10
```

---

## 3. User Flow – Trải nghiệm Mua sắm với Chatbot AI

```mermaid
flowchart LR
    A["Khách hàng mở MiniGo"] --> B["Nhấn nút MiniGo AI ở góc phải"]
    B --> C["Nhập nhu cầu tự nhiên (VD: 200K đồ ăn sáng 2 người)"]
    C --> D["Xem Product Recommendation Cards & Tổng tiền dự kiến"]
    D --> E{"Khách hàng hài lòng?"}
    E -- "Chưa, muốn đổi món" --> C
    E -- "Đồng ý" --> F["Nhấn Thêm vào giỏ hàng"]
    F --> G["Kiểm tra địa chỉ giao nhanh 2 giờ"]
    G --> H["Chuyển sang trang Thanh toán & Xác nhận đơn"]
```

---

## 4. Activity Diagram – Quy trình Đặt hàng & Kiểm tra Giao nhanh 2 giờ

```mermaid
flowchart TD
    Start(["Bắt đầu đặt hàng"]) --> SelectCart["Khách hàng kiểm tra giỏ hàng & nhập địa chỉ"]
    SelectCart --> CheckZone{"Địa chỉ thuộc khu vực hỗ trợ?"}
    CheckZone -- "Không" --> OutOfZone["Thông báo ngoài khu vực giao nhanh 2h"]
    OutOfZone --> EndFail(["Kết thúc / Đổi địa chỉ"])

    CheckZone -- "Có" --> FindStore["Tìm cửa hàng gần nhất còn đủ tồn kho"]
    FindStore --> HasStore{"Có cửa hàng đủ hàng?"}
    HasStore -- "Không" --> SuggestAlt["Gợi ý sản phẩm thay thế hoặc điều chỉnh số lượng"]
    SuggestAlt --> SelectCart

    HasStore -- "Có" --> CalcTime["Tính T_giao = T_chuan_bi + T_di_chuyen + T_du_phong"]
    CalcTime --> Check120{"T_giao <= 120 phút?"}
    Check120 -- "Có" --> Show2h["Hiển thị cam kết Giao nhanh trong 2 giờ"]
    Check120 -- "Không" --> ShowActual["Thông báo thời gian giao dự kiến thực tế"]

    Show2h --> ConfirmOrder["Khách hàng xác nhận đặt hàng & phương thức thanh toán"]
    ShowActual --> ConfirmOrder

    ConfirmOrder --> Reserve["Backend mở Transaction: Giữ hàng (ReservedQuantity) & Tạo đơn"]
    Reserve --> StaffPrep["Nhân viên chuẩn bị, đóng gói & bàn giao Shipper"]
    StaffPrep --> ShipperDeliver["Shipper giao hàng & cập nhật trạng thái Realtime"]
    ShipperDeliver --> Complete["Khách nhận hàng & Hoàn tất đơn (Trừ kho thực tế)"]
    Complete --> EndOK(["Hoàn thành"])
```

---

## 5. Sequence Diagram – Luồng Xử lý Chatbot AI (LLM + RAG + Function Calling)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant UI as ReactJS Chat Widget
    participant AI as AI Service (LLM + RAG)
    participant API as ASP.NET Core Backend
    participant DB as SQL Server

    User->>UI: Nhập "Tôi có 200K, gợi ý đồ ăn sáng cho 2 người"
    UI->>AI: POST /api/chat (message, sessionId, userId)
    AI->>AI: Phân tích ý định (Ngân sách: 200K, Bữa sáng, 2 người)
    AI->>AI: RAG truy xuất ngữ cảnh danh mục & chính sách
    AI->>API: Function Call: search_products(category, maxPrice)
    API->>DB: Truy vấn Products & StoreInventory
    DB-->>API: Danh sách sản phẩm & tồn kho thực tế
    API-->>AI: Kết quả sản phẩm hợp lệ

    AI->>API: Function Call: calculate_cart(items)
    API-->>AI: Tổng tiền dự kiến (VD: 186.000đ)
    AI-->>UI: Trả lời + Danh sách Product Cards + Tổng dự kiến
    UI-->>User: Hiển thị thẻ sản phẩm kèm nút "Thêm vào giỏ"

    User->>UI: Nhấn "Thêm vào giỏ" hoặc nhắn "Thêm giúp tôi"
    UI->>API: POST /api/cart/items (Xác thực Backend)
    API->>DB: Cập nhật CartItems
    DB-->>API: Thành công
    API-->>UI: Cập nhật Cart Summary

    Note over User,DB: Bảo mật: Chatbot AI không tự ý tạo đơn hàng hay thanh toán.<br/>Khách hàng phải tự xác nhận tại màn hình Checkout.
```
