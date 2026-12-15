# Tài liệu Đặc tả Yêu cầu Phần mềm (SRS)
**Dự án:** MiniGo – Smart Mini Supermarket  
**Phiên bản:** 1.0  

---

## 1. Giới thiệu

### 1.1. Mục đích
Xây dựng website thương mại điện tử cho chuỗi siêu thị mini **MiniGo**, cho phép khách hàng mua thực phẩm, đồ uống, đồ gia dụng và các mặt hàng thiết yếu trực tuyến với cam kết **giao nhanh trong 2 giờ** tại khu vực hỗ trợ. Hệ thống tích hợp **Chatbot AI (AI Shopping Assistant)** có khả năng hiểu ngôn ngữ tự nhiên, tư vấn sản phẩm, gợi ý giỏ hàng theo ngân sách, kiểm tra tồn kho thực tế, kiểm tra khả năng giao hàng 2 giờ và hỗ trợ thêm vào giỏ hàng.

### 1.2. Phạm vi hệ thống
- Giao diện Web Responsive (ưu tiên Mobile-first) xây dựng bằng ReactJS.
- Backend RESTful API xây dựng bằng ASP.NET Core Web API, sử dụng SQL Server làm CSDL và SignalR cho cập nhật trạng thái đơn hàng theo thời gian thực.
- Dịch vụ Chatbot AI kết hợp LLM API, RAG (truy xuất thông tin sản phẩm/chính sách) và Function Calling (gọi API thực tế).
- Mô phỏng nhân viên giao hàng, cửa hàng và vùng giao hàng phục vụ kiểm thử nghiệp vụ giao nhanh 2 giờ.

### 1.3. Các tác nhân (Actors)
| Tác nhân | Mô tả |
|---|---|
| **Khách hàng (Customer)** | Tìm kiếm, xem sản phẩm, trò chuyện với Chatbot AI, quản lý giỏ hàng, đặt hàng, thanh toán mô phỏng và theo dõi đơn hàng. |
| **Quản trị viên (Admin)** | Quản lý danh mục, sản phẩm, tồn kho theo cửa hàng, khuyến mãi, đơn hàng, khu vực giao hàng và phân công giao hàng. |
| **Nhân viên giao hàng (Shipper)** | Nhận đơn được phân công, cập nhật trạng thái chuẩn bị / đang giao / đã giao thành công. |
| **Chatbot AI (AI Assistant)** | Phân tích yêu cầu ngôn ngữ tự nhiên, truy xuất RAG, gọi các Function API hợp lệ để hỗ trợ mua sắm. |

---

## 2. Yêu cầu chức năng (Functional Requirements)

### 2.1. Phân hệ Khách hàng (Customer)
- **FR-01:** Đăng ký tài khoản mới (họ tên, email/SĐT, mật khẩu, địa chỉ mặc định).
- **FR-02:** Đăng nhập, đăng xuất, xác thực JWT.
- **FR-03:** Quản lý thông tin cá nhân và sổ địa chỉ giao hàng (kèm quận/phường hoặc tọa độ mô phỏng để tính khoảng cách).
- **FR-04:** Xem lịch sử đơn hàng và đặt lại đơn cũ.

### 2.2. Phân hệ Sản phẩm (Product)
- **FR-05:** Hiển thị danh mục sản phẩm (Thực phẩm tươi sống, Đồ uống, Bánh kẹo, Sữa & Chế phẩm, Đồ gia dụng, Hóa mỹ phẩm...).
- **FR-06:** Tìm kiếm sản phẩm theo từ khóa, lọc theo danh mục, thương hiệu, khoảng giá, tình trạng còn hàng.
- **FR-07:** Xem chi tiết sản phẩm: hình ảnh, giá bán, giá khuyến mãi, đơn vị tính, mô tả, thương hiệu, trạng thái tồn kho tại cửa hàng gần nhất.

### 2.3. Phân hệ Giỏ hàng (Cart)
- **FR-08:** Thêm sản phẩm vào giỏ hàng (từ trang sản phẩm hoặc trực tiếp từ thẻ sản phẩm trong Chatbot AI).
- **FR-09:** Cập nhật số lượng, xóa sản phẩm khỏi giỏ hàng.
- **FR-10:** Tự động tính tạm tính, giảm giá từ mã khuyến mãi (nếu có) và tổng tiền dự kiến.

### 2.4. Phân hệ Đặt hàng & Thanh toán (Order)
- **FR-11:** Chọn địa chỉ giao hàng và kiểm tra tự động điều kiện giao nhanh 2 giờ.
- **FR-12:** Áp dụng mã giảm giá hợp lệ.
- **FR-13:** Chọn phương thức thanh toán (COD / Thanh toán online mô phỏng).
- **FR-14:** Xác nhận đặt hàng: kiểm tra tồn kho lần cuối, giữ hàng (reserve inventory) và tạo đơn hàng.

### 2.5. Phân hệ Giao hàng nhanh trong 2 giờ (2-Hour Delivery)
- **FR-15:** Kiểm tra địa chỉ khách hàng có nằm trong vùng hỗ trợ giao hàng (`DeliveryZones`).
- **FR-16:** Tìm cửa hàng gần nhất có đủ số lượng tồn kho cho toàn bộ giỏ hàng.
- **FR-17:** Tính thời gian giao hàng dự kiến theo công thức:
  $$T_{\text{giao}} = T_{\text{chuẩn bị}} + T_{\text{di chuyển}}$$
  - Trong đó $T_{\text{chuẩn bị}}$ gồm thời gian xác nhận (5 phút) + lấy hàng/đóng gói (20 phút) + bàn giao (5 phút) = 30 phút (hoặc tính theo số lượng mặt hàng).
  - Nếu $T_{\text{giao}} \le 120$ phút: cam kết **Giao nhanh trong 2 giờ**.
  - Nếu $T_{\text{giao}} > 120$ phút: thông báo thời gian dự kiến thực tế thay vì cam kết 2 giờ.
- **FR-18:** Theo dõi tiến độ đơn hàng theo các trạng thái: `Pending` → `Confirmed` → `Preparing` → `Delivering` → `Completed` / `Cancelled`.

### 2.6. Phân hệ Kho hàng (Inventory)
- **FR-19:** Quản lý số lượng tồn kho (`Quantity`) và số lượng đang giữ (`ReservedQuantity`) theo từng cửa hàng (`Stores`) và từng sản phẩm.
- **FR-20:** Số lượng khả dụng được tính bằng `Available = Quantity - ReservedQuantity`.
- **FR-21:** Tự động trừ tồn kho thực tế khi đơn hàng hoàn tất hoặc hoàn lại nếu đơn hàng bị hủy.

### 2.7. Phân hệ Chatbot AI (AI Shopping Assistant)
- **FR-22 (Level 1 - Tư vấn & Tìm kiếm):** Hiểu ngôn ngữ tự nhiên (ví dụ: *"nước ngọt ít đường"*, *"sữa cho trẻ em"*), tìm sản phẩm theo tên, thương hiệu, giá, danh mục và so sánh sản phẩm.
- **FR-23 (Level 2 - Gợi ý giỏ hàng theo ngân sách):** Phân tích ngân sách và ngữ cảnh (ví dụ: *"Tôi có 200K, mua đồ ăn sáng cho 2 người"*), đề xuất danh sách sản phẩm kèm số lượng, giá và tổng tiền không vượt ngân sách.
- **FR-24 (Level 3 - Kiểm tra tồn kho & Giao hàng):** Gọi API kiểm tra tồn kho thực tế, đề xuất sản phẩm thay thế khi hết hàng, kiểm tra khả năng giao hàng trong 2 giờ theo địa chỉ.
- **FR-25 (Level 3 - Hỗ trợ giỏ hàng & Tra cứu đơn):** Thêm/cập nhật/xóa sản phẩm trong giỏ hàng qua hội thoại và tra cứu trạng thái đơn hàng.
- **FR-26 (Hiển thị trực quan):** Trả về dữ liệu có cấu trúc để Frontend render **Product Recommendation Card** và **Cart Summary** ngay trong khung chat.

### 2.8. Phân hệ Khuyến mãi (Promotion)
- **FR-27:** Quản lý mã giảm giá theo phần trăm hoặc số tiền cố định, điều kiện đơn tối thiểu, thời gian hiệu lực và số lượt sử dụng.

### 2.9. Phân hệ Quản trị (Admin & Shipper)
- **FR-28:** Admin CRUD sản phẩm, danh mục, khuyến mãi, cửa hàng, khu vực giao hàng.
- **FR-29:** Admin cập nhật nhập kho, xem cảnh báo sắp hết hàng, xác nhận và phân công đơn cho Shipper.
- **FR-30:** Giao diện Shipper xem danh sách đơn được gán và cập nhật trạng thái giao hàng.

---

## 3. Yêu cầu phi chức năng (Non-Functional Requirements)

1. **Hiệu năng AI:** Thời gian phản hồi trung bình của Chatbot AI đối với câu hỏi thông thường **dưới 8 giây**.
2. **Độ chính xác & An toàn AI (Guardrails):**
   - Chatbot AI **không được tự ý bịa đặt** giá bán, khuyến mãi hoặc số lượng tồn kho; mọi thông số phải lấy qua RAG/Function Calling từ SQL Server.
   - Chatbot AI **không được phép** tự ý tạo đơn hàng, thực hiện thanh toán hoặc thay đổi thông tin tài khoản khách hàng. Mọi hành động đặt hàng/thanh toán phải do khách hàng xác nhận trực tiếp trên giao diện và được Backend xác thực.
3. **Giao diện & Trải nghiệm (UI/UX):** Responsive hoàn chỉnh trên Desktop và Mobile; ưu tiên thao tác nhanh trên Mobile.
4. **Tính nhất quán dữ liệu:** Sử dụng Transaction ở SQL Server khi giữ hàng và tạo đơn hàng để tránh bán vượt tồn kho (overselling).

---

## 4. Tiêu chí nghiệm thu & Kiểm thử
- Độ chính xác tìm kiếm sản phẩm bằng AI: **$\ge 90\%$** trên bộ câu hỏi kiểm thử chuẩn.
- Gợi ý giỏ hàng: đúng nhu cầu, đúng ràng buộc ngân sách.
- Kiểm tra tồn kho & thêm giỏ hàng qua Chatbot: khớp **100%** với dữ liệu SQL Server.
- Logic kiểm tra giao hàng 2 giờ: tính đúng phạm vi vùng giao và thời gian ước tính.
