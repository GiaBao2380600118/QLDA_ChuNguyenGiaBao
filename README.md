# MiniGo – Smart Mini Supermarket

Website thương mại điện tử đặt hàng online giao nhanh trong **2 giờ** cho siêu thị mini, tích hợp **Chatbot AI (AI Shopping Assistant)** sử dụng LLM + RAG + Function Calling.

## Cấu trúc thư mục dự án

```text
QLDA_ChuNguyenGiaBao/
├── README.md                          # Tổng quan dự án & theo dõi tiến độ
├── docs/                              # Tài liệu phân tích & thiết kế hệ thống
│   ├── 01-SRS.md                      # Tài liệu đặc tả yêu cầu (SRS)
│   ├── 02-System-Design-Diagrams.md   # Sitemap, User Flow, Use Case, Activity, Sequence
│   ├── 03-Database-ERD.md             # Thiết kế ERD & mô tả bảng dữ liệu
│   ├── schema.sql                     # Script khởi tạo CSDL SQL Server
│   ├── seed-data.sql                  # Dữ liệu mẫu siêu thị mini MiniGoDB
│   ├── 04-UI-UX-Design-System.md      # Design System & đặc tả 13 màn hình Figma
│   ├── 05-Chatbot-AI-Spec.md          # Prompt, RAG & 10 Function Calling APIs
│   ├── 06-AI-Test-Cases.md            # Bộ 12 test case kiểm thử Chatbot AI
│   ├── 07-Bao-Cao-Tong-Ket-Do-An.md   # Báo cáo tổng kết đồ án (6 chương)
│   └── 08-Figma-Build-Guide.md        # Hướng dẫn dựng nhanh File Figma
├── frontend/                          # Ứng dụng ReactJS (sẽ khởi tạo ở bước Frontend)
├── backend/                           # ASP.NET Core Web API (sẽ khởi tạo ở bước Backend)
└── ai-service/                        # Dịch vụ Chatbot AI: LLM, RAG, Tools (sẽ khởi tạo ở bước AI)
```

## Công nghệ sử dụng

- **Frontend:** ReactJS (Mobile-first, Responsive)
- **UI/UX Design:** Figma
- **Backend:** ASP.NET Core Web API + SignalR (cập nhật trạng thái đơn realtime)
- **Database:** SQL Server
- **AI Service:** LLM API + RAG + Function Calling

## Tiến độ bàn giao đồ án (Checklist 19 hạng mục)

- [x] Tài liệu phân tích yêu cầu SRS (`docs/01-SRS.md`)
- [x] Use Case Diagram (`docs/02-System-Design-Diagrams.md`)
- [x] Activity Diagram quy trình đặt hàng (`docs/02-System-Design-Diagrams.md`)
- [x] Sequence Diagram Chatbot AI (`docs/02-System-Design-Diagrams.md`)
- [x] ERD Database (`docs/03-Database-ERD.md` & `docs/schema.sql`)
- [ ] File Figma đầy đủ màn hình (đã có Design System `docs/04` & hướng dẫn dựng `docs/08-Figma-Build-Guide.md`)
- [x] Design System (`docs/04-UI-UX-Design-System.md`)
- [x] Prototype Chatbot AI (`ai-service/main.py`)
- [x] LLM API và Prompt Engineering (đặc tả tại `docs/05-Chatbot-AI-Spec.md`, cài đặt tại `ai-service/agent.py`)
- [x] RAG truy xuất dữ liệu sản phẩm (`ai-service/rag_store.py`)
- [x] Function Calling kết nối Backend (`ai-service/tools_client.py`)
- [x] API quản lý sản phẩm và kho (`backend/Controllers/ProductsController.cs`)
- [x] API giỏ hàng và đặt hàng (`backend/Controllers/CartController.cs`, `OrdersController.cs`)
- [x] Chức năng giao hàng trong 2 giờ (`backend/Services/DeliveryEstimatorService.cs`)
- [x] Giao diện theo dõi đơn hàng (`frontend/src/components/OrderTrackingAdminView.jsx`)
- [x] Website ReactJS hoàn chỉnh (`frontend/src/App.jsx`)
- [x] Trang quản trị Admin (`frontend/src/components/OrderTrackingAdminView.jsx`)
- [x] Bộ test case kiểm thử AI (`docs/06-AI-Test-Cases.md`)
- [x] Báo cáo tổng kết đồ án (`docs/07-Bao-Cao-Tong-Ket-Do-An.md`)

## Hướng dẫn chạy toàn bộ hệ thống (3 Terminals)

1. **Backend (ASP.NET Core Web API - port 5055):**
   ```powershell
   dotnet run --project backend/MiniGo.Api.csproj --urls http://localhost:5055
   ```
2. **AI Service (Python FastAPI - port 8000):**
   ```powershell
   ai-service\.venv\Scripts\uvicorn.exe main:app --app-dir ai-service --host 127.0.0.1 --port 8000
   ```
3. **Frontend (ReactJS Vite - port 5173):**
   ```powershell
   npm.cmd --prefix frontend run dev
   ```
