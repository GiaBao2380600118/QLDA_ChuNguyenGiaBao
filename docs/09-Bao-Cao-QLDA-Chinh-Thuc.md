# BÁO CÁO ĐỒ ÁN HỌC PHẦN QUẢN LÝ DỰ ÁN CNTT

**CHUYÊN NGÀNH:** CÔNG NGHỆ PHẦN MỀM  
**ĐỀ TÀI:** XÂY DỰNG WEBSITE ĐẶT HÀNG ONLINE GIAO NHANH TRONG 2 GIỜ CHO SIÊU THỊ MINI TÍCH HỢP CHATBOT AI (**MiniGo – Smart Mini Supermarket**)  
**GIẢNG VIÊN HƯỚNG DẪN:** Thầy Nguyễn Hữu Trung (`nhtrung0911@gmail.com`)  
**SINH VIÊN / NHÓM THỰC HIỆN:** Chu Nguyễn Gia Bảo *(Nhóm trưởng)*  

---

## CHƯƠNG 1. GIỚI THIỆU DỰ ÁN

### 1.1. Giới thiệu đề tài, mục tiêu và lý do thực hiện dự án
- **Tên dự án:** MiniGo – Smart Mini Supermarket.
- **Lý do thực hiện:** Mua sắm nhu yếu phẩm trực tuyến đòi hỏi tốc độ giao hàng nhanh (trong vòng 2 giờ) và sự tiện lợi khi chọn món theo ngân sách hoặc bữa ăn. Các website siêu thị truyền thống chỉ hỗ trợ tìm kiếm từ khóa đơn giản, chưa có trợ lý tư vấn thông minh gắn với tồn kho thực tế.
- **Mục tiêu dự án:**
  1. Xây dựng hệ thống thương mại điện tử 3 tầng hoàn chỉnh (ReactJS, ASP.NET Core 8 Web API + SignalR, SQL Server `MiniGoDB` và AI Service Python FastAPI).
  2. Tích hợp **Chatbot AI (Gemini LLM + RAG + Function Calling)** đóng vai trò nhân viên bán hàng trực tuyến: tư vấn, gợi ý giỏ hàng theo ngân sách (100K/200K/500K), kiểm tra tồn kho thật, kiểm tra giao 2 giờ và thêm vào giỏ hàng.
  3. Thiết kế giao diện UI/UX hiện đại theo phong cách Mobile-first trên Figma và triển khai thực tế, hỗ trợ phân quyền 3 vai trò (**Khách hàng**, **Admin**, **Shipper**) và cập nhật trạng thái đơn hàng realtime bằng SignalR.

### 1.2. Thành viên nhóm, vai trò và phân công trách nhiệm
*(Ghi chú: Sinh viên điền bổ sung tên các thành viên khác nếu làm theo nhóm, hoặc giữ nguyên cấu trúc phân công vai trò thực tế dưới đây)*

| STT | Họ và tên | Vai trò | Trách nhiệm chính |
|---|---|---|---|
| 1 | **Chu Nguyễn Gia Bảo** | Project Manager, AI & UI/UX Lead | Quản lý tiến độ (WBS, Gantt, EVM), thiết kế UI/UX, phát triển Chatbot AI (Gemini + RAG + Function Calling), kiểm thử & tổng hợp báo cáo |
| 2 | *(Thành viên 2 – nếu có)* | Backend Developer | Xây dựng ASP.NET Core Web API, SQL Server `MiniGoDB`, SignalR Hub |
| 3 | *(Thành viên 3 – nếu có)* | Frontend Developer | Phát triển giao diện ReactJS (Khách hàng, Admin, Shipper, Chatbot Widget) |

### 1.3. Phong cách và phương pháp triển khai dự án (Project Style)
Dự án áp dụng mô hình **Hybrid (Agile/Scrum kết hợp Predictive Baseline)**:
- **Quản trị kế hoạch & kiểm soát (Predictive):** Xây dựng WBS, đường cơ sở phạm vi (Scope Baseline), đường cơ sở tiến độ (Schedule Baseline), đường cơ sở chi phí (Cost Baseline) và đánh giá hiệu suất bằng **EVM**.
- **Triển khai phát triển phần mềm (Agile/Scrum):** Chia dự án thành **08 Sprint** (mỗi Sprint = 01 tuần = 05 ngày làm việc), quản lý task trên **Jira**, mã nguồn trên **GitHub**, giao diện trên **Figma**.

### 1.4. Tài liệu giới thiệu sản phẩm & Minh chứng
- Mã nguồn & Hướng dẫn chạy thực tế: `README.md`, `start-minigo.ps1`.
- Tài liệu phân tích & thiết kế: thư mục `docs/` (`01-SRS.md` → `08-Figma-Build-Guide.md`).

---

## CHƯƠNG 2. KHỞI TẠO VÀ XÁC ĐỊNH PHẠM VI DỰ ÁN

### 2.1. Phát biểu bài toán (Problem Statement)
Khách hàng mua sắm siêu thị mini online thường gặp 3 vấn đề: (1) Mất thời gian tìm từng món cho một bữa ăn hoặc ngân sách cố định; (2) Đặt hàng xong mới phát hiện chi nhánh gần nhất hết hàng hoặc giao quá chậm; (3) Không theo dõi được trạng thái xử lý đơn hàng tức thời. **MiniGo** giải quyết bằng cách kết hợp **Chatbot AI gắn với tồn kho SQL Server**, **thuật toán kiểm tra giao nhanh 2 giờ** và **SignalR Realtime**.

### 2.2. Tôn chỉ dự án (Project Charter)
- **Tên dự án:** MiniGo – Smart Mini Supermarket.
- **Thời gian thực hiện:** 08 tuần (40 ngày làm việc).
- **Ngân sách dự kiến (BAC):** 40.000.000 VNĐ.
- **Tiêu chí thành công:** Hoàn thành đầy đủ 3 phân hệ (Backend ASP.NET Core, AI Service, Frontend ReactJS) kết nối SQL Server `MiniGoDB`; Chatbot đạt độ chính xác $\ge 90\%$ trên bộ test case; giao diện hoạt động trên Desktop & Mobile; cập nhật trạng thái đơn realtime.
- **Ràng buộc chính:** Chatbot AI không tự ý đặt hàng hoặc thanh toán; thời gian giao cam kết $\le 120$ phút.

### 2.3. Phát biểu phạm vi dự án (Project Scope Statement)
- **Trong phạm vi (In-Scope):**
  - Phân tích & thiết kế hệ thống (SRS, UML, ERD, Design System).
  - CSDL SQL Server `MiniGoDB` gồm 16 bảng (lưu cả hình ảnh nhị phân `ProductImages`).
  - Backend ASP.NET Core 8 Web API + SignalR (`OrderTrackingHub`).
  - AI Service Python FastAPI dùng Gemini LLM + RAG + Function Calling + Fallback `local-smart`.
  - Frontend ReactJS cho 3 vai trò: Khách hàng (`Bin`), Admin (`Chu Nguyễn Gia Bảo` – Thêm/Sửa/Xóa sản phẩm, ảnh, duyệt đơn), Shipper (`Shin`).
- **Ngoài phạm vi (Out-of-Scope):** Thanh toán cổng ngân hàng thật (dùng mô phỏng COD/MockOnline), định vị GPS bản đồ thời gian thực của đơn vị giao vận thứ ba.

### 2.4. Cấu trúc phân rã công việc (Work Breakdown Structure – WBS)
- **1.0 MiniGo Project**
  - **1.1 Khởi tạo & Phân tích (WBS 1.1):** SRS, Use Case, Phạm vi, RACI (`A`).
  - **1.2 Thiết kế Hệ thống & UI/UX (WBS 1.2):** ERD & SQL Schema (`B`), UI/UX Design System & Figma (`C`), Thiết kế Prompt/RAG/Tools AI (`D`).
  - **1.3 Phát triển Phần mềm (WBS 1.3):** Backend ASP.NET Core & SignalR (`E`), AI Service FastAPI + Gemini (`F`), Frontend ReactJS (`G`), Tích hợp Chatbot, Popup & Realtime (`H`).
  - **1.4 Kiểm thử & Bàn giao (WBS 1.4):** Kiểm thử tích hợp & 12 Test Case AI (`I`), Báo cáo, Slide & Hồ sơ bàn giao (`J`).

### 2.5. Từ điển WBS (WBS Dictionary)
| Mã WBS | Mã CV | Tên công việc | Mô tả sản phẩm bàn giao |
|---|---|---|---|
| 1.1 | **A** | Khởi tạo & Phân tích yêu cầu | Tài liệu SRS (`01-SRS.md`), Use Case, Scope, WBS |
| 1.2.1 | **B** | Thiết kế CSDL & SQL Server | ERD (`03-Database-ERD.md`), `schema.sql`, `seed-data.sql` (16 bảng) |
| 1.2.2 | **C** | Thiết kế UI/UX & Figma | Design System (`04-UI-UX-Design-System.md`), Prototype Figma |
| 1.2.3 | **D** | Thiết kế AI Prompt & RAG Spec | Đặc tả 10 APIs & Prompt (`05-Chatbot-AI-Spec.md`) |
| 1.3.1 | **E** | Xây dựng Backend ASP.NET Core | Web API Sản phẩm, Kho, Giỏ hàng, Giao 2h, SignalR, `ProductImages` |
| 1.3.2 | **F** | Xây dựng AI Service FastAPI | Gemini API, RAG, Function Calling Client, Fallback `local-smart` |
| 1.3.3 | **G** | Xây dựng Frontend ReactJS | Giao diện Siêu thị, Đăng nhập/Đăng ký, Giỏ hàng, Admin, Shipper |
| 1.3.4 | **H** | Tích hợp AI Widget, Popup & SignalR | `ChatWidget`, `ProductDetailModal`, `useOrderSignalR` |
| 1.4.1 | **I** | Kiểm thử hệ thống & AI | Bộ 12 Test Case AI (`06-AI-Test-Cases.md`), Build & Test tích hợp |
| 1.4.2 | **J** | Hoàn thiện Báo cáo & Bàn giao | Báo cáo Word/PDF, Excel WBS/EVM, Slide thuyết trình |

### 2.6. Ma trận phân công trách nhiệm (RACI Matrix)
*(R = Responsible, A = Accountable, C = Consulted, I = Informed)*

| Công việc | PM / AI & UI Lead (Gia Bảo) | Backend Dev | Frontend Dev | Giảng viên hướng dẫn |
|---|---|---|---|---|
| **A.** Phân tích yêu cầu & WBS | **R / A** | C | C | I |
| **B.** Thiết kế ERD & SQL Server | **A** | **R** | I | I |
| **C.** Thiết kế UI/UX Figma | **R / A** | I | C | I |
| **D.** Thiết kế Prompt & RAG AI | **R / A** | C | I | I |
| **E.** Code Backend ASP.NET Core | **A** | **R** | C | I |
| **F.** Code AI Service FastAPI | **R / A** | C | I | I |
| **G.** Code Frontend ReactJS | **A** | C | **R** | I |
| **H.** Tích hợp AI & SignalR | **R / A** | C | R | I |
| **I.** Kiểm thử & Đánh giá AI | **R / A** | C | C | I |
| **J.** Báo cáo & Nộp bài | **R / A** | C | C | I |

### 2.7. Đường cơ sở phạm vi (Scope Baseline)
Đường cơ sở phạm vi bao gồm toàn bộ: (1) Phát biểu phạm vi tại mục 2.3, (2) Cấu trúc WBS 4 cấp tại mục 2.4 và (3) Từ điển WBS tại mục 2.5. Mọi thay đổi phát sinh (như bổ sung lưu ảnh nhị phân `ProductImages` vào SQL Server và Popup Chi tiết sản phẩm) đều được cập nhật đồng bộ vào WBS trước khi triển khai.

---

## CHƯƠNG 3. QUẢN LÝ THỜI GIAN DỰ ÁN

### 3.1. Danh sách công việc, thời lượng và mối quan hệ phụ thuộc
Tổng thời lượng kế hoạch: **40 ngày làm việc (08 tuần = 08 Sprint)**.

| Mã CV | Tên công việc | Thời lượng (Ngày) | Công việc tiền nhiệm | Sprint |
|---|---|---|---|---|
| **A** | Khởi tạo & Phân tích yêu cầu (SRS, Use Case) | 5 | — | Sprint 1 |
| **B** | Thiết kế CSDL & SQL Server (`MiniGoDB`) | 4 | A | Sprint 2 |
| **C** | Thiết kế UI/UX & Figma Design System | 6 | A | Sprint 2–3 |
| **D** | Thiết kế AI Prompt, RAG & Function Calling | 5 | A | Sprint 2 |
| **E** | Phát triển Backend ASP.NET Core + SignalR | 10 | B | Sprint 2–4 |
| **F** | Phát triển AI Service (FastAPI + Gemini) | 8 | D, E | Sprint 4–6 |
| **G** | Phát triển Frontend ReactJS (3 vai trò) | 10 | C, E | Sprint 4–6 |
| **H** | Tích hợp Chatbot Widget, Popup & SignalR | 5 | F, G | Sprint 6–7 |
| **I** | Kiểm thử hệ thống & 12 Test Case AI | 4 | H | Sprint 7–8 |
| **J** | Hoàn thiện Báo cáo, Slide & Bàn giao | 2 | I | Sprint 8 |

### 3.2. Sơ đồ mạng dự án (Network Diagram)

```mermaid
flowchart LR
    A["A (5d)"] --> B["B (4d)"]
    A --> C["C (6d)"]
    A --> D["D (5d)"]
    B --> E["E (10d)"]
    E --> F["F (8d)"]
    D --> F
    C --> G["G (10d)"]
    E --> G
    F --> H["H (5d)"]
    G --> H
    H --> I["I (4d)"]
    I --> J["J (2d)"]
```

### 3.3. Bảng tính thuật toán Forward Pass & Backward Pass
- **Forward Pass:** $ES_j = \max(EF_i)$, $EF = ES + Duration$.
- **Backward Pass:** $LF_i = \min(LS_j)$, $LS = LF - Duration$, $Slack = LS - ES$.

| Mã CV | Thời lượng | ES | EF | LS | LF | Slack (Dự trữ) | Găng (Critical)? |
|---|---|---|---|---|---|---|---|
| **A** | 5 | 0 | 5 | 0 | 5 | **0** | **Có** |
| **B** | 4 | 5 | 9 | 5 | 9 | **0** | **Có** |
| **C** | 6 | 5 | 11 | 13 | 19 | 8 | Không |
| **D** | 5 | 5 | 10 | 16 | 21 | 11 | Không |
| **E** | 10 | 9 | 19 | 9 | 19 | **0** | **Có** |
| **F** | 8 | 19 | 27 | 21 | 29 | 2 | Không |
| **G** | 10 | 19 | 29 | 19 | 29 | **0** | **Có** |
| **H** | 5 | 29 | 34 | 29 | 34 | **0** | **Có** |
| **I** | 4 | 34 | 38 | 34 | 38 | **0** | **Có** |
| **J** | 2 | 38 | 40 | 38 | 40 | **0** | **Có** |

### 3.4. Đường găng (Critical Path) và Đường đi ngắn nhất (Shortest Path)
- **Đường găng (Critical Path – Slack = 0):**
  `A → B → E → G → H → I → J` = `5 + 4 + 10 + 10 + 5 + 4 + 2` = **40 ngày** (08 tuần).
- **Các đường đi khác từ đầu đến cuối:**
  - `A → C → G → H → I → J` = `5 + 6 + 10 + 5 + 4 + 2` = **32 ngày**.
  - `A → B → E → F → H → I → J` = `5 + 4 + 10 + 8 + 5 + 4 + 2` = **38 ngày**.
  - `A → D → F → H → I → J` = `5 + 5 + 8 + 5 + 4 + 2` = **29 ngày**.
- **Đường đi ngắn nhất (Shortest Path):** `A → D → F → H → I → J` = **29 ngày**.

### 3.5. Biểu đồ Gantt (Gantt Chart) & Đường cơ sở tiến độ (Schedule Baseline)

| Công việc | Tuần 1 | Tuần 2 | Tuần 3 | Tuần 4 | Tuần 5 | Tuần 6 | Tuần 7 | Tuần 8 |
|---|---|---|---|---|---|---|---|---|
| **A.** Phân tích SRS & WBS | █████ | | | | | | | |
| **B.** Thiết kế ERD & SQL | | ████ | | | | | | |
| **C.** Thiết kế UI/UX Figma | | █████ | █ | | | | | |
| **D.** Thiết kế AI Prompt/RAG | | █████ | | | | | | |
| **E.** Backend ASP.NET + SignalR | | █ | █████ | ████ | | | | |
| **F.** AI Service FastAPI | | | | █ | █████ | ██ | | |
| **G.** Frontend ReactJS | | | | █ | █████ | ████ | | |
| **H.** Tích hợp AI, Popup, SignalR | | | | | | █ | ████ | |
| **I.** Kiểm thử & 12 Test Case | | | | | | | █ | ███ |
| **J.** Báo cáo & Bàn giao | | | | | | | | ██ |

### 3.6. Kế hoạch triển khai 08 Tuần tương ứng 08 Sprint
- **Sprint 1 (Tuần 1):** Khởi tạo dự án, viết SRS, Use Case, WBS, RACI.
- **Sprint 2 (Tuần 2):** Tạo `MiniGoDB` (16 bảng + seed data), đặc tả AI & thiết kế Figma.
- **Sprint 3 (Tuần 3):** Hoàn thiện Design System & phát triển phần lõi Backend ASP.NET Core.
- **Sprint 4 (Tuần 4):** Hoàn tất API Giỏ hàng, Giao nhanh 2h, SignalR Hub; khởi tạo AI Service & Frontend.
- **Sprint 5 (Tuần 5):** Phát triển AI Service (Gemini + RAG + Function Calling) & các màn hình ReactJS.
- **Sprint 6 (Tuần 6):** Hoàn thiện phân quyền 3 vai trò (`Bin`, `Chu Nguyễn Gia Bảo`, `Shin`), Admin Thêm/Sửa/Xóa & lưu ảnh SQL.
- **Sprint 7 (Tuần 7):** Tích hợp `ChatWidget`, `ProductDetailModal`, `useOrderSignalR` và tối ưu tốc độ Gemini (`flash-lite`).
- **Sprint 8 (Tuần 8):** Chạy kiểm thử toàn diện 12 Test Case AI, xuất báo cáo & chuẩn bị bảo vệ.

---

## CHƯƠNG 4. QUẢN LÝ CHI PHÍ VÀ ĐÁNH GIÁ TIẾN ĐỘ

### 4.1. Dự toán ngân sách & Quản lý tài nguyên (Resource Management)
Tổng ngân sách dự toán (**BAC**): **40.000.000 VNĐ** (đơn vị tính dưới đây: **Triệu VNĐ**).

| Hạng mục chi phí | Tài nguyên sử dụng | Dự toán (Triệu VNĐ) | Tỷ trọng |
|---|---|---|---|
| Nhân lực Phân tích & Quản lý dự án | PM / BA (Sprint 1, 8) | 6.00 | 15.0% |
| Nhân lực Thiết kế UI/UX Figma | UI/UX Designer (Sprint 2–3) | 6.00 | 15.0% |
| Nhân lực Backend & Database | Backend Dev (Sprint 2–4) | 10.00 | 25.0% |
| Nhân lực AI Service (LLM/RAG) | AI Developer (Sprint 2, 4–6) | 8.50 | 21.25% |
| Nhân lực Frontend & Tích hợp | Frontend Dev (Sprint 4–7) | 7.50 | 18.75% |
| Hạ tầng, API Key & Kiểm thử | Gemini API, SQL Express, Test | 2.00 | 5.0% |
| **Tổng ngân sách (BAC)** | | **40.00** | **100%** |

### 4.2. Đường cơ sở chi phí (Cost Baseline) & Bảng tính EVM qua 8 Tuần
*(Đơn vị: Triệu VNĐ — Giá trị lũy kế đến cuối mỗi tuần)*

| Tuần (Sprint) | PV (Kế hoạch) | EV (Giá trị thu được) | AC (Chi phí thực tế) | CV (`EV - AC`) | SV (`EV - PV`) | CPI (`EV / AC`) | SPI (`EV / PV`) |
|---|---|---|---|---|---|---|---|
| **Tuần 1** | 4.00 | 4.00 | 4.00 | 0.00 | 0.00 | 1.00 | 1.00 |
| **Tuần 2** | 10.00 | 10.00 | 9.50 | +0.50 | 0.00 | 1.05 | 1.00 |
| **Tuần 3** | 15.00 | 14.50 | 14.50 | 0.00 | -0.50 | 1.00 | 0.97 |
| **Tuần 4** | 21.00 | 20.00 | 21.00 | -1.00 | -1.00 | 0.95 | 0.95 |
| **Tuần 5** | 27.00 | 26.00 | 26.50 | -0.50 | -1.00 | 0.98 | 0.96 |
| **Tuần 6** | 32.00 | 31.50 | 32.00 | -0.50 | -0.50 | 0.98 | 0.98 |
| **Tuần 7** | 36.50 | 36.50 | 36.00 | +0.50 | 0.00 | 1.01 | 1.00 |
| **Tuần 8** | **40.00** | **40.00** | **39.00** | **+1.00** | **0.00** | **1.03** | **1.00** |

### 4.3. Biểu đồ đánh giá tiến độ và chi phí (S-Curve)

```mermaid
xychart-beta
    title "S-Curve: So sánh PV, EV và AC qua 8 Tuần (Triệu VNĐ)"
    x-axis ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]
    y-axis "Giá trị lũy kế (Triệu VNĐ)" 0 --> 45
    line [4.0, 10.0, 15.0, 21.0, 27.0, 32.0, 36.5, 40.0]
    line [4.0, 10.0, 14.5, 20.0, 26.0, 31.5, 36.5, 40.0]
    line [4.0, 9.5, 14.5, 21.0, 26.5, 32.0, 36.0, 39.0]
```
*(Thứ tự đường từ trên xuống ở Tuần 4: Đường 1 = PV, Đường 2 = EV, Đường 3 = AC. Chi tiết bảng số liệu & biểu đồ tương tác xem trong file Excel đính kèm.)*

### 4.4. So sánh kế hoạch ban đầu với kết quả thực tế & Báo cáo tiến độ (Reporting Day)
- **Giai đoạn Tuần 4–5:** Dự án chậm nhẹ (`SPI = 0.95–0.96`) và vượt nhẹ chi phí (`CPI = 0.95`) do phát sinh yêu cầu kỹ thuật mới: lưu trực tiếp ảnh sản phẩm dạng `VARBINARY(MAX)` vào bảng `ProductImages` trong SQL Server và xử lý timeout của model Gemini ban đầu.
- **Giai đoạn Tuần 7–8 (Khắc phục):** Tối ưu AI Service sang `gemini-flash-lite-latest` (giảm thời gian phản hồi xuống 1.2–3 giây), hoàn thiện SignalR realtime và Popup Chi tiết sản phẩm.
- **Kết quả chốt tại Reporting Day (Cuối Tuần 8):**
  - `SPI = 1.00` (`SV = 0.00`): **Đúng tiến độ** 08 tuần.
  - `CPI = 1.03` (`CV = +1.00 triệu VNĐ`): **Tiết kiệm 2.5% ngân sách** so với dự toán `BAC = 40.00 triệu VNĐ`.

---

## PHỤ LỤC: TÀI LIỆU PHÂN TÍCH, THIẾT KẾ & TRIỂN KHAI PHẦN MỀM

1. **Đặc tả yêu cầu phần mềm (SRS):** `docs/01-SRS.md`
2. **Sơ đồ mô hình hóa hệ thống (UML / Use Case / Activity / Sequence):** `docs/02-System-Design-Diagrams.md`
3. **Thiết kế Cơ sở dữ liệu (ERD & SQL Schema 16 bảng):** `docs/03-Database-ERD.md`, `docs/schema.sql`, `docs/seed-data.sql`
4. **Thiết kế UI/UX & Hướng dẫn Figma:** `docs/04-UI-UX-Design-System.md`, `docs/08-Figma-Build-Guide.md`
5. **Đặc tả Prototype & Kiểm thử AI:** `docs/05-Chatbot-AI-Spec.md`, `docs/06-AI-Test-Cases.md`
6. **Mã nguồn chạy thử (Demo):** `backend/` (ASP.NET Core 8), `ai-service/` (FastAPI + Gemini), `frontend/` (ReactJS Vite), khởi chạy nhanh bằng `start-minigo.ps1`.
