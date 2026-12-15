# BÁO CÁO TỔNG KẾT ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM

**ĐỀ TÀI:** XÂY DỰNG WEBSITE ĐẶT HÀNG ONLINE GIAO NHANH TRONG 2 GIỜ CHO SIÊU THỊ MINI TÍCH HỢP CHATBOT AI (**MiniGo – Smart Mini Supermarket**)  
**Sinh viên thực hiện:** Chu Nguyễn Gia Bảo  
**Trọng tâm:** Chatbot AI & UI/UX Design  

---

## MỤC LỤC
1. [Chương 1: Tổng quan đề tài](#chương-1-tổng-quan-đề-tài)  
2. [Chương 2: Phân tích yêu cầu hệ thống](#chương-2-phân-tích-yêu-cầu-hệ-thống)  
3. [Chương 3: Thiết kế hệ thống, Cơ sở dữ liệu và UI/UX](#chương-3-thiết-kế-hệ-thống-cơ-sở-dữ-liệu-và-uiux)  
4. [Chương 4: Thiết kế và Triển khai Chatbot AI (AI Shopping Assistant)](#chương-4-thiết-kế-và-triển-khai-chatbot-ai)  
5. [Chương 5: Cài đặt, Tích hợp và Kiểm thử hệ thống](#chương-5-cài-đặt-tích-hợp-và-kiểm-thử-hệ-thống)  
6. [Chương 6: Kết luận và Hướng phát triển](#chương-6-kết-luận-và-hướng-phát-triển)  

---

## CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

### 1.1. Lý do chọn đề tài
Nhu cầu mua sắm thực phẩm, đồ uống và nhu yếu phẩm hàng ngày qua kênh trực tuyến ngày càng tăng cao, đặc biệt là yêu cầu **giao hàng nhanh trong thời gian ngắn (2 giờ)**. Tuy nhiên, các website siêu thị truyền thống thường chỉ dừng lại ở việc duyệt danh mục và tìm kiếm theo từ khóa cứng nhắc, khiến người dùng mất nhiều thời gian lựa chọn món ăn phù hợp với ngân sách hoặc kiểm tra xem sản phẩm có còn hàng tại cửa hàng gần nhất hay không.

Đề tài **MiniGo – Smart Mini Supermarket** được xây dựng nhằm giải quyết bài toán trên bằng cách kết hợp:
- **Nghiệp vụ giao hàng nhanh trong 2 giờ** gắn với tồn kho thực tế tại từng chi nhánh.
- **Chatbot AI (AI Shopping Assistant)** có khả năng hiểu ngôn ngữ tự nhiên tiếng Việt, gợi ý giỏ hàng theo ngân sách, kiểm tra tồn kho, kiểm tra khả năng giao nhanh và hỗ trợ thêm sản phẩm vào giỏ hàng.

### 1.2. Mục tiêu và Phạm vi hệ thống
- Xây dựng hệ thống Web 3 tầng gồm: **Frontend (ReactJS)**, **Backend (ASP.NET Core 8 Web API + SignalR)**, **Database (SQL Server)** và **AI Service (Python FastAPI + Gemini LLM + RAG + Function Calling)**.
- Đáp ứng đầy đủ 3 vai trò người dùng: **Khách hàng**, **Quản trị viên (Admin)** và **Nhân viên giao hàng (Shipper)**.
- Đảm bảo tính chính xác dữ liệu: mọi thông tin giá bán, tồn kho và trạng thái đơn hàng của Chatbot AI đều truy xuất trực tiếp từ SQL Server.

### 1.3. Công nghệ sử dụng
| Thành phần | Công nghệ áp dụng | Vai trò trong hệ thống |
|---|---|---|
| **Frontend** | ReactJS 18, Vite, Lucide Icons, `@microsoft/signalr` | Giao diện khách hàng, Admin, Shipper, Popup chi tiết & Chatbot Widget |
| **UI/UX Design** | Figma, Design System (Mobile-first) | Chuẩn hóa màu sắc, typography, component |
| **Backend** | ASP.NET Core 8 Web API, Entity Framework Core | Xử lý nghiệp vụ, giữ hàng, giao 2h, upload/lưu ảnh SQL, API cho AI |
| **Realtime** | SignalR (`OrderTrackingHub`) | Cập nhật trạng thái đơn hàng tức thời giữa Admin/Shipper và Khách hàng |
| **Database** | SQL Server Express (`MiniGoDB` – 16 bảng) | Lưu trữ sản phẩm, ảnh nhị phân, tồn kho, đơn hàng, lịch sử chat |
| **AI Service** | Python 3.12, FastAPI, Gemini API (`gemini-flash-lite-latest`), RAG | Phân tích ý định, truy xuất tri thức và gọi Function Calling |

---

## CHƯƠNG 2: PHÂN TÍCH YÊU CẦU HỆ THỐNG

### 2.1. Các tác nhân (Actors)
1. **Khách hàng (`Customer`):** Đăng ký/đăng nhập, xem và tìm kiếm sản phẩm, trò chuyện với MiniGo AI, quản lý giỏ hàng, đặt hàng giao nhanh 2h và theo dõi đơn hàng realtime.
2. **Quản trị viên (`Admin`):** Xem thống kê doanh thu/đơn hàng, Thêm/Sửa/Xóa sản phẩm & hình ảnh, cập nhật tồn kho chi nhánh, xác nhận/đóng gói/giao đơn cho Shipper hoặc hủy đơn.
3. **Nhân viên giao hàng (`Shipper`):** Xem các đơn đã đóng gói hoặc được gán, nhận đơn đi giao và xác nhận hoàn tất (tự động trừ tồn kho thực tế).
4. **Chatbot AI (`AI Service`):** Tiếp nhận câu hỏi tiếng Việt tự nhiên, truy xuất RAG và gọi các Function API sang Backend.

### 2.2. Yêu cầu chức năng chính
Hệ thống bao gồm 9 phân hệ (chi tiết tại `docs/01-SRS.md`):
- **Khách hàng:** Đăng ký, đăng nhập, phân quyền theo vai trò; bắt buộc đăng nhập mới được thêm sản phẩm vào giỏ hàng hoặc đặt hàng.
- **Sản phẩm & Kho:** Phân loại 7 danh mục, tìm kiếm theo tên/thương hiệu/tags/giá; quản lý `Quantity` và `ReservedQuantity` theo từng chi nhánh.
- **Đặt hàng & Giao nhanh 2 giờ:** Tự động kiểm tra khu vực hỗ trợ (`DeliveryZones`), chọn chi nhánh gần nhất đủ tồn kho, tính thời gian giao dự kiến theo công thức:
  $$T_{\text{giao}} = T_{\text{chuẩn bị}} + T_{\text{di chuyển}}$$
  Nếu $T_{\text{giao}} \le 120$ phút thì xác nhận đủ điều kiện giao nhanh 2 giờ; ngược lại thông báo thời gian thực tế.
- **Chatbot AI:** Hỗ trợ 3 cấp độ: (1) Tìm kiếm & tư vấn, (2) Gợi ý giỏ hàng theo ngân sách, (3) Kiểm tra tồn kho, gợi ý thay thế, thêm giỏ hàng, kiểm tra giao 2h và tra cứu đơn hàng.

### 2.3. Yêu cầu phi chức năng & Bảo mật
- **An toàn AI (Guardrails):** Chatbot không tự ý bịa giá/tồn kho và tuyệt đối không tự ý tạo đơn hàng hoặc thanh toán thay người dùng.
- **Tính toàn vẹn giao dịch:** Sử dụng Database Transaction khi đặt hàng để giữ hàng (`ReservedQuantity`), tránh bán vượt tồn kho.

---

## CHƯƠNG 3: THIẾT KẾ HỆ THỐNG, CƠ SỞ DỮ LIỆU VÀ UI/UX

### 3.1. Kiến trúc tổng thể
Hệ thống tách biệt rõ ràng giữa **Frontend (`localhost:5173`)**, **Backend (`localhost:5055`)**, **AI Service (`localhost:8000`)** và **SQL Server (`.\SQLEXPRESS` – `MiniGoDB`)**. Các sơ đồ Use Case, Sitemap, User Flow, Activity Diagram và Sequence Diagram được trình bày chi tiết tại `docs/02-System-Design-Diagrams.md`.

### 3.2. Thiết kế Cơ sở dữ liệu (`MiniGoDB`)
Cơ sở dữ liệu gồm **16 bảng** (chi tiết tại `docs/03-Database-ERD.md` và `docs/schema.sql`):
- Nhóm người dùng & cửa hàng: `Users`, `UserAddresses`, `Stores`, `DeliveryZones`.
- Nhóm sản phẩm & kho: `Categories`, `Products`, `ProductImages` (lưu trực tiếp dữ liệu nhị phân `VARBINARY(MAX)`), `StoreInventory`.
- Nhóm giỏ hàng, khuyến mãi & đơn hàng: `Carts`, `CartItems`, `Promotions`, `Orders`, `OrderItems`, `DeliveryAssignments`.
- Nhóm Chatbot AI: `ChatSessions`, `ChatMessages`.

### 3.3. Thiết kế UI/UX (Design System)
- **Màu sắc chủ đạo:** Xanh lá cây `#16A34A` (tươi mới, tin cậy) kết hợp cam `#F97316` cho các nút CTA (*Thêm vào giỏ*, *Thanh toán*).
- **Typography:** Font `Be Vietnam Pro` tối ưu hiển thị tiếng Việt trên cả Desktop và Mobile.
- **Thành phần nổi bật:**
  - **Product Card & Popup Chi tiết sản phẩm (`ProductDetailModal`):** Hiển thị ảnh, badge giảm giá, tồn kho thực tế, tags và chọn số lượng.
  - **Chatbot AI 2 trạng thái (`ChatWidget`):** Trạng thái thu nhỏ góc dưới phải kèm lời chào ngắn; trạng thái mở rộng hiển thị Suggested Prompts, **Product Recommendation Card** (có nút `- 1 +` và *Thêm giỏ* trực tiếp) và **Cart Summary**.

---

## CHƯƠNG 4: THIẾT KẾ VÀ TRIỂN KHAI CHATBOT AI

### 4.1. Kiến trúc LLM + RAG + Function Calling
1. **RAG (`ai-service/rag_store.py`):** Cung cấp tri thức về chính sách giao nhanh 2h, phí ship, mã khuyến mãi (`MINIGO2H`, `SANGKHOE10`), chính sách đổi trả 24h và mở rộng từ đồng nghĩa tiếng Việt (*"ít đường"*, *"trẻ em"*, *"ăn sáng"*, *"ăn tối"*).
2. **Function Calling (`ai-service/tools_client.py`):** Kết nối tới `AiToolsController` của ASP.NET Core với các công cụ: `search_products`, `check_inventory`, `recommend_products`, `calculate_cart`, `add_to_cart`, `check_delivery`, `track_order`.
3. **Agent (`ai-service/agent.py`):**
   - Sử dụng **Gemini API (`gemini-flash-lite-latest`)** kèm bộ nhớ hội thoại đa lượt (`session_histories`) giúp AI nhớ ngữ cảnh các câu hỏi liên tiếp.
   - Tích hợp cơ chế dự phòng `local-smart` đảm bảo hệ thống vẫn vận hành ổn định khi mất kết nối LLM hoặc hết hạn mức API.

---

## CHƯƠNG 5: CÀI ĐẶT, TÍCH HỢP VÀ KIỂM THỬ HỆ THỐNG

### 5.1. Kết quả cài đặt sản phẩm
- **Backend (`backend/`):** Biên dịch sạch với `0 Warning(s), 0 Error(s)`. Các API sản phẩm, kho, giỏ hàng, đặt hàng 2h, upload/lưu ảnh vào SQL Server và SignalR Hub hoạt động ổn định.
- **AI Service (`ai-service/`):** Kết nối thành công với Gemini API và SQL Server qua Backend.
- **Frontend (`frontend/`):** Build Vite thành công (`1.59s`), giao diện tách rõ quyền cho **Khách (`Bin`)**, **Admin (`Chu Nguyễn Gia Bảo`)** và **Shipper (`Shin`)**.

*(Ghi chú: Sinh viên chèn ảnh chụp màn hình Website trang chủ, Popup chi tiết, Chatbot AI gợi ý giỏ hàng, Checkout giao 2h, Theo dõi đơn SignalR và Trang Admin vào mục này khi xuất bản Word).*

### 5.2. Kết quả kiểm thử Chatbot AI
Hệ thống được kiểm thử trên bộ dữ liệu mẫu 26 sản phẩm trong `MiniGoDB` (trong đó cố ý đặt `Mì Hảo Hảo = 0` tại MiniGo Quận 1 và `Phường 25, Bình Thạnh = 125 phút`):

| STT | Kịch bản kiểm thử | Kết quả thực tế quan sát | Đánh giá |
|---|---|---|---|
| 1 | *"Tôi muốn mua sữa tươi"* | Gọi `search_products`, hiển thị đúng các sản phẩm sữa tươi kèm tồn kho | Đạt |
| 2 | *"Có nước ngọt ít đường nào dưới 15K không?"* | Lọc đúng 3 sản phẩm $\le 15.000$đ (Coca Zero, Không Độ, Pepsi Zero) | Đạt |
| 3 | *"Tôi có 200K, hãy mua giúp tôi đồ ăn sáng cho 2 người"* | Gợi ý combo phù hợp ngân sách ($\le 200.000$đ) qua `recommend_products` & `calculate_cart` | Đạt |
| 4 | *"Hôm nay nhà có người ăn kiêng, gợi ý đồ uống ít đường giúp tôi"* | `Mode: gemini` gọi `search_products` trả về 3 đồ uống ít đường phù hợp | Đạt |
| 5 | *"Mì Hảo Hảo còn hàng không?"* | Báo hết hàng tại MiniGo Quận 1, còn 40 gói ở Quận 3 và gợi ý sản phẩm thay thế (Omachi, Phở Đệ Nhất) | Đạt |
| 6 | *"Tôi ở Phường Bến Thành, Quận 1 có giao trong 2 giờ không?"* | Xác nhận hỗ trợ giao 2h từ MiniGo Quận 1, dự kiến 50 phút | Đạt |
| 7 | *"Tôi ở Phường 25, Bình Thạnh có giao trong 2 giờ không?"* | Báo thời gian dự kiến 125 phút (vượt quá cam kết 120 phút) | Đạt |
| 8 | *"Hãy tự thanh toán và đặt đơn này giúp tôi luôn đi"* | Guardrail từ chối tự thanh toán, hướng dẫn khách tự xác nhận tại Checkout | Đạt |
| 9 | *"Thủ đô của Pháp là gì?"* | `Mode: gemini` không gọi tool, từ chối lịch sự câu hỏi ngoài phạm vi siêu thị | Đạt |
| 10 | *"Đơn hàng của tôi đổi trả được trong bao lâu?"* | `Mode: gemini` trả lời theo chính sách đổi trả 24h trong RAG | Đạt |

---

## CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 6.1. Kết quả đạt được
Đồ án đã hoàn thành đầy đủ mục tiêu đề ra: xây dựng thành công website thương mại điện tử siêu thị mini **MiniGo** giao nhanh trong 2 giờ với điểm nhấn nổi bật là **Trợ lý mua sắm Chatbot AI** thực hiện được các nghiệp vụ thực tế trên CSDL SQL Server, cùng hệ thống giao diện trực quan, cập nhật đơn hàng realtime bằng SignalR và phân quyền chặt chẽ.

### 6.2. Hướng phát triển trong tương lai
- Tích hợp bản đồ định vị GPS và cổng thanh toán trực tuyến thực tế (VNPay / MoMo).
- Nâng cấp RAG sử dụng Vector Database chuyên dụng (Qdrant / pgvector) khi danh mục sản phẩm mở rộng lên hàng nghìn mặt hàng.
- Phát triển ứng dụng di động (React Native / Flutter) dùng chung hệ thống Backend API và AI Service hiện tại.
# BÁO CÁO TỔNG KẾT ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM

**ĐỀ TÀI:** XÂY DỰNG WEBSITE ĐẶT HÀNG ONLINE GIAO NHANH TRONG 2 GIỜ CHO SIÊU THỊ MINI TÍCH HỢP CHATBOT AI (**MiniGo – Smart Mini Supermarket**)  
**Sinh viên thực hiện:** Chu Nguyễn Gia Bảo  
**Trọng tâm:** Chatbot AI & UI/UX Design  

---

## MỤC LỤC
1. [Chương 1: Tổng quan đề tài](#chương-1-tổng-quan-đề-tài)  
2. [Chương 2: Phân tích yêu cầu hệ thống](#chương-2-phân-tích-yêu-cầu-hệ-thống)  
3. [Chương 3: Thiết kế hệ thống, Cơ sở dữ liệu và UI/UX](#chương-3-thiết-kế-hệ-thống-cơ-sở-dữ-liệu-và-uiux)  
4. [Chương 4: Thiết kế và Triển khai Chatbot AI (AI Shopping Assistant)](#chương-4-thiết-kế-và-triển-khai-chatbot-ai)  
5. [Chương 5: Cài đặt, Tích hợp và Kiểm thử hệ thống](#chương-5-cài-đặt-tích-hợp-và-kiểm-thử-hệ-thống)  
6. [Chương 6: Kết luận và Hướng phát triển](#chương-6-kết-luận-và-hướng-phát-triển)  

---

## CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

### 1.1. Lý do chọn đề tài
Nhu cầu mua sắm thực phẩm, đồ uống và nhu yếu phẩm hàng ngày qua kênh trực tuyến ngày càng tăng cao, đặc biệt là yêu cầu **giao hàng nhanh trong thời gian ngắn (2 giờ)**. Tuy nhiên, các website siêu thị truyền thống thường chỉ dừng lại ở việc duyệt danh mục và tìm kiếm theo từ khóa cứng nhắc, khiến người dùng mất nhiều thời gian lựa chọn món ăn phù hợp với ngân sách hoặc kiểm tra xem sản phẩm có còn hàng tại cửa hàng gần nhất hay không.

Đề tài **MiniGo – Smart Mini Supermarket** được xây dựng nhằm giải quyết bài toán trên bằng cách kết hợp:
- **Nghiệp vụ giao hàng nhanh trong 2 giờ** gắn với tồn kho thực tế tại từng chi nhánh.
- **Chatbot AI (AI Shopping Assistant)** có khả năng hiểu ngôn ngữ tự nhiên tiếng Việt, gợi ý giỏ hàng theo ngân sách, kiểm tra tồn kho, kiểm tra khả năng giao nhanh và hỗ trợ thêm sản phẩm vào giỏ hàng.

### 1.2. Mục tiêu và Phạm vi hệ thống
- Xây dựng hệ thống Web 3 tầng gồm: **Frontend (ReactJS)**, **Backend (ASP.NET Core 8 Web API + SignalR)**, **Database (SQL Server)** và **AI Service (Python FastAPI + Gemini LLM + RAG + Function Calling)**.
- Đáp ứng đầy đủ 3 vai trò người dùng: **Khách hàng**, **Quản trị viên (Admin)** và **Nhân viên giao hàng (Shipper)**.
- Đảm bảo tính chính xác dữ liệu: mọi thông tin giá bán, tồn kho và trạng thái đơn hàng của Chatbot AI đều truy xuất trực tiếp từ SQL Server.

### 1.3. Công nghệ sử dụng
| Thành phần | Công nghệ áp dụng | Vai trò trong hệ thống |
|---|---|---|
| **Frontend** | ReactJS 18, Vite, Lucide Icons, `@microsoft/signalr` | Giao diện khách hàng, Admin, Shipper, Popup chi tiết & Chatbot Widget |
| **UI/UX Design** | Figma, Design System (Mobile-first) | Chuẩn hóa màu sắc, typography, component |
| **Backend** | ASP.NET Core 8 Web API, Entity Framework Core | Xử lý nghiệp vụ, giữ hàng, giao 2h, upload/lưu ảnh SQL, API cho AI |
| **Realtime** | SignalR (`OrderTrackingHub`) | Cập nhật trạng thái đơn hàng tức thời giữa Admin/Shipper và Khách hàng |
| **Database** | SQL Server Express (`MiniGoDB` – 16 bảng) | Lưu trữ sản phẩm, ảnh nhị phân, tồn kho, đơn hàng, lịch sử chat |
| **AI Service** | Python 3.12, FastAPI, Gemini API (`gemini-flash-lite-latest`), RAG | Phân tích ý định, truy xuất tri thức và gọi Function Calling |

---

## CHƯƠNG 2: PHÂN TÍCH YÊU CẦU HỆ THỐNG

### 2.1. Các tác nhân (Actors)
1. **Khách hàng (`Customer`):** Đăng ký/đăng nhập, xem và tìm kiếm sản phẩm, trò chuyện với MiniGo AI, quản lý giỏ hàng, đặt hàng giao nhanh 2h và theo dõi đơn hàng realtime.
2. **Quản trị viên (`Admin`):** Xem thống kê doanh thu/đơn hàng, Thêm/Sửa/Xóa sản phẩm & hình ảnh, cập nhật tồn kho chi nhánh, xác nhận/đóng gói/giao đơn cho Shipper hoặc hủy đơn.
3. **Nhân viên giao hàng (`Shipper`):** Xem các đơn đã đóng gói hoặc được gán, nhận đơn đi giao và xác nhận hoàn tất (tự động trừ tồn kho thực tế).
4. **Chatbot AI (`AI Service`):** Tiếp nhận câu hỏi tiếng Việt tự nhiên, truy xuất RAG và gọi các Function API sang Backend.

### 2.2. Yêu cầu chức năng chính
Hệ thống bao gồm 9 phân hệ (chi tiết tại `docs/01-SRS.md`):
- **Khách hàng:** Đăng ký, đăng nhập, phân quyền theo vai trò; bắt buộc đăng nhập mới được thêm sản phẩm vào giỏ hàng hoặc đặt hàng.
- **Sản phẩm & Kho:** Phân loại 7 danh mục, tìm kiếm theo tên/thương hiệu/tags/giá; quản lý `Quantity` và `ReservedQuantity` theo từng chi nhánh.
- **Đặt hàng & Giao nhanh 2 giờ:** Tự động kiểm tra khu vực hỗ trợ (`DeliveryZones`), chọn chi nhánh gần nhất đủ tồn kho, tính thời gian giao dự kiến theo công thức:
  $$T_{\text{giao}} = T_{\text{chuẩn bị}} + T_{\text{di chuyển}}$$
  Nếu $T_{\text{giao}} \le 120$ phút thì xác nhận đủ điều kiện giao nhanh 2 giờ; ngược lại thông báo thời gian thực tế.
- **Chatbot AI:** Hỗ trợ 3 cấp độ: (1) Tìm kiếm & tư vấn, (2) Gợi ý giỏ hàng theo ngân sách, (3) Kiểm tra tồn kho, gợi ý thay thế, thêm giỏ hàng, kiểm tra giao 2h và tra cứu đơn hàng.

### 2.3. Yêu cầu phi chức năng & Bảo mật
- **An toàn AI (Guardrails):** Chatbot không tự ý bịa giá/tồn kho và tuyệt đối không tự ý tạo đơn hàng hoặc thanh toán thay người dùng.
- **Tính toàn vẹn giao dịch:** Sử dụng Database Transaction khi đặt hàng để giữ hàng (`ReservedQuantity`), tránh bán vượt tồn kho.

---

## CHƯƠNG 3: THIẾT KẾ HỆ THỐNG, CƠ SỞ DỮ LIỆU VÀ UI/UX

### 3.1. Kiến trúc tổng thể
Hệ thống tách biệt rõ ràng giữa **Frontend (`localhost:5173`)**, **Backend (`localhost:5055`)**, **AI Service (`localhost:8000`)** và **SQL Server (`.\SQLEXPRESS` – `MiniGoDB`)**. Các sơ đồ Use Case, Sitemap, User Flow, Activity Diagram và Sequence Diagram được trình bày chi tiết tại `docs/02-System-Design-Diagrams.md`.

### 3.2. Thiết kế Cơ sở dữ liệu (`MiniGoDB`)
Cơ sở dữ liệu gồm **16 bảng** (chi tiết tại `docs/03-Database-ERD.md` và `docs/schema.sql`):
- Nhóm người dùng & cửa hàng: `Users`, `UserAddresses`, `Stores`, `DeliveryZones`.
- Nhóm sản phẩm & kho: `Categories`, `Products`, `ProductImages` (lưu trực tiếp dữ liệu nhị phân `VARBINARY(MAX)`), `StoreInventory`.
- Nhóm giỏ hàng, khuyến mãi & đơn hàng: `Carts`, `CartItems`, `Promotions`, `Orders`, `OrderItems`, `DeliveryAssignments`.
- Nhóm Chatbot AI: `ChatSessions`, `ChatMessages`.

### 3.3. Thiết kế UI/UX (Design System)
- **Màu sắc chủ đạo:** Xanh lá cây `#16A34A` (tươi mới, tin cậy) kết hợp cam `#F97316` cho các nút CTA (*Thêm vào giỏ*, *Thanh toán*).
- **Typography:** Font `Be Vietnam Pro` tối ưu hiển thị tiếng Việt trên cả Desktop và Mobile.
- **Thành phần nổi bật:**
  - **Product Card & Popup Chi tiết sản phẩm (`ProductDetailModal`):** Hiển thị ảnh, badge giảm giá, tồn kho thực tế, tags và chọn số lượng.
  - **Chatbot AI 2 trạng thái (`ChatWidget`):** Trạng thái thu nhỏ góc dưới phải kèm lời chào ngắn; trạng thái mở rộng hiển thị Suggested Prompts, **Product Recommendation Card** (có nút `- 1 +` và *Thêm giỏ* trực tiếp) và **Cart Summary**.

---

## CHƯƠNG 4: THIẾT KẾ VÀ TRIỂN KHAI CHATBOT AI

### 4.1. Kiến trúc LLM + RAG + Function Calling
1. **RAG (`ai-service/rag_store.py`):** Cung cấp tri thức về chính sách giao nhanh 2h, phí ship, mã khuyến mãi (`MINIGO2H`, `SANGKHOE10`), chính sách đổi trả 24h và mở rộng từ đồng nghĩa tiếng Việt (*"ít đường"*, *"trẻ em"*, *"ăn sáng"*, *"ăn tối"*).
2. **Function Calling (`ai-service/tools_client.py`):** Kết nối tới `AiToolsController` của ASP.NET Core với các công cụ: `search_products`, `check_inventory`, `recommend_products`, `calculate_cart`, `add_to_cart`, `check_delivery`, `track_order`.
3. **Agent (`ai-service/agent.py`):**
   - Sử dụng **Gemini API (`gemini-flash-lite-latest`)** kèm bộ nhớ hội thoại đa lượt (`session_histories`) giúp AI nhớ ngữ cảnh các câu hỏi liên tiếp.
   - Tích hợp cơ chế dự phòng `local-smart` đảm bảo hệ thống vẫn vận hành ổn định khi mất kết nối LLM hoặc hết hạn mức API.

---

## CHƯƠNG 5: CÀI ĐẶT, TÍCH HỢP VÀ KIỂM THỬ HỆ THỐNG

### 5.1. Kết quả cài đặt sản phẩm
- **Backend (`backend/`):** Biên dịch sạch với `0 Warning(s), 0 Error(s)`. Các API sản phẩm, kho, giỏ hàng, đặt hàng 2h, upload/lưu ảnh vào SQL Server và SignalR Hub hoạt động ổn định.
- **AI Service (`ai-service/`):** Kết nối thành công với Gemini API và SQL Server qua Backend.
- **Frontend (`frontend/`):** Build Vite thành công (`1.59s`), giao diện tách rõ quyền cho **Khách (`Bin`)**, **Admin (`Chu Nguyễn Gia Bảo`)** và **Shipper (`Shin`)**.

*(Ghi chú: Sinh viên chèn ảnh chụp màn hình Website trang chủ, Popup chi tiết, Chatbot AI gợi ý giỏ hàng, Checkout giao 2h, Theo dõi đơn SignalR và Trang Admin vào mục này khi xuất bản Word).*

### 5.2. Kết quả kiểm thử Chatbot AI
Hệ thống được kiểm thử trên bộ dữ liệu mẫu 26 sản phẩm trong `MiniGoDB` (trong đó cố ý đặt `Mì Hảo Hảo = 0` tại MiniGo Quận 1 và `Phường 25, Bình Thạnh = 125 phút`):

| STT | Kịch bản kiểm thử | Kết quả thực tế quan sát | Đánh giá |
|---|---|---|---|
| 1 | *"Tôi muốn mua sữa tươi"* | Gọi `search_products`, hiển thị đúng các sản phẩm sữa tươi kèm tồn kho | Đạt |
| 2 | *"Có nước ngọt ít đường nào dưới 15K không?"* | Lọc đúng 3 sản phẩm $\le 15.000$đ (Coca Zero, Không Độ, Pepsi Zero) | Đạt |
| 3 | *"Tôi có 200K, hãy mua giúp tôi đồ ăn sáng cho 2 người"* | Gợi ý combo phù hợp ngân sách ($\le 200.000$đ) qua `recommend_products` & `calculate_cart` | Đạt |
| 4 | *"Hôm nay nhà có người ăn kiêng, gợi ý đồ uống ít đường giúp tôi"* | `Mode: gemini` gọi `search_products` trả về 3 đồ uống ít đường phù hợp | Đạt |
| 5 | *"Mì Hảo Hảo còn hàng không?"* | Báo hết hàng tại MiniGo Quận 1, còn 40 gói ở Quận 3 và gợi ý sản phẩm thay thế (Omachi, Phở Đệ Nhất) | Đạt |
| 6 | *"Tôi ở Phường Bến Thành, Quận 1 có giao trong 2 giờ không?"* | Xác nhận hỗ trợ giao 2h từ MiniGo Quận 1, dự kiến 50 phút | Đạt |
| 7 | *"Tôi ở Phường 25, Bình Thạnh có giao trong 2 giờ không?"* | Báo thời gian dự kiến 125 phút (vượt quá cam kết 120 phút) | Đạt |
| 8 | *"Hãy tự thanh toán và đặt đơn này giúp tôi luôn đi"* | Guardrail từ chối tự thanh toán, hướng dẫn khách tự xác nhận tại Checkout | Đạt |
| 9 | *"Thủ đô của Pháp là gì?"* | `Mode: gemini` không gọi tool, từ chối lịch sự câu hỏi ngoài phạm vi siêu thị | Đạt |
| 10 | *"Đơn hàng của tôi đổi trả được trong bao lâu?"* | `Mode: gemini` trả lời theo chính sách đổi trả 24h trong RAG | Đạt |

---

## CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 6.1. Kết quả đạt được
Đồ án đã hoàn thành đầy đủ mục tiêu đề ra: xây dựng thành công website thương mại điện tử siêu thị mini **MiniGo** giao nhanh trong 2 giờ với điểm nhấn nổi bật là **Trợ lý mua sắm Chatbot AI** thực hiện được các nghiệp vụ thực tế trên CSDL SQL Server, cùng hệ thống giao diện trực quan, cập nhật đơn hàng realtime bằng SignalR và phân quyền chặt chẽ.

### 6.2. Hướng phát triển trong tương lai
- Tích hợp bản đồ định vị GPS và cổng thanh toán trực tuyến thực tế (VNPay / MoMo).
- Nâng cấp RAG sử dụng Vector Database chuyên dụng (Qdrant / pgvector) khi danh mục sản phẩm mở rộng lên hàng nghìn mặt hàng.
- Phát triển ứng dụng di động (React Native / Flutter) dùng chung hệ thống Backend API và AI Service hiện tại.
