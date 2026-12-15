# Hướng dẫn Sắp xếp Hồ sơ & Nộp bài LMS / OneDrive

Tài liệu đối chiếu theo đúng **Cấu trúc Báo cáo và Yêu cầu Sản phẩm nộp** của học phần **Quản lý dự án CNTT – Chuyên ngành Công nghệ phần mềm**.

---

## 1. Cấu trúc Thư mục nộp lên OneDrive

Khi nén hoặc tải thư mục dự án lên OneDrive (và nộp bản báo cáo lên LMS), sắp xếp theo cấu trúc sau:

```text
QLDA_ChuNguyenGiaBao_MiniGo/
├── 01_BaoCao_Va_Slide/
│   ├── Bao-Cao-QLDA-MiniGo.docx          # File Word báo cáo 4 Chương + Phụ lục
│   └── (Slide-Thuyet-Trinh-MiniGo.pptx)  # File PowerPoint thuyết trình
├── 02_QuanLyDuAn_Excel_WBS_EVM/
│   └── MiniGo-QLDA-WBS-Gantt-EVM.xlsx    # File Excel: WBS, RACI, CPM, Gantt 8 Sprint, EVM & S-Curve
├── 03_PhanTich_ThietKe_HeThong/
│   ├── 01-SRS.md
│   ├── 02-System-Design-Diagrams.md      # UML, Use Case, Activity, Sequence, Network
│   ├── 03-Database-ERD.md
│   ├── schema.sql & seed-data.sql
│   ├── 04-UI-UX-Design-System.md
│   ├── 05-Chatbot-AI-Spec.md
│   ├── 06-AI-Test-Cases.md
│   └── 08-Figma-Build-Guide.md
└── 04_MaNguon_Demo/
    ├── backend/                          # ASP.NET Core 8 Web API + SignalR
    ├── ai-service/                       # Python FastAPI + Gemini + RAG
    ├── frontend/                         # ReactJS Vite
    └── start-minigo.ps1                  # Script khởi động nhanh 3 dịch vụ
```

---

## 2. Checklist Chia sẻ Quyền Truy cập cho Giảng viên (`nhtrung0911@gmail.com`)

- [ ] **LMS:** Nộp file `Bao-Cao-QLDA-MiniGo.docx` (hoặc xuất PDF) + `MiniGo-QLDA-WBS-Gantt-EVM.xlsx`.
- [ ] **OneDrive / Google Drive:** Upload trọn bộ thư mục hồ sơ và chia sẻ quyền Xem/Nhận xét cho email `nhtrung0911@gmail.com`.
- [ ] **GitHub:** Đẩy toàn bộ mã nguồn lên Repository và mời `nhtrung0911@gmail.com` làm Collaborator (hoặc để Public và gửi link).
- [ ] **Jira:** Tạo Project Scrum gồm **08 Sprint** khớp bảng Sprint trong Chương 3, thêm `nhtrung0911@gmail.com` vào Project.
- [ ] **Figma:** Dựng giao diện theo [08-Figma-Build-Guide.md](file:///e:/QLDA_ChuNguyenGiaBao/docs/08-Figma-Build-Guide.md) và chia sẻ quyền View/Comment cho `nhtrung0911@gmail.com`.
