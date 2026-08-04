# Đồ án Phân tích & Thiết kế Phần mềm - Nhóm 8
## Hệ Thống Kết Nối Mentor - Mentee (Trường CNTT Phenikaa)

Phần mềm hỗ trợ tự động hóa và tối ưu quy trình kết nối giữa Sinh viên (Mentee) và Cố vấn chuyên môn (Mentor) thuộc Trường Công nghệ Thông tin - Đại học Phenikaa.

---

## 🚀 Công Nghệ Sử Dụng (Tech Stack)

### 1. Frontend
- **Framework**: React 19, Vite.
- **Routing**: React Router v7 (SPA với Role-based Protection Guards).
- **Styling**: Tailwind CSS v4, Glassmorphism design & Micro-animations.
- **Icon Library**: Lucide React Icons.
- **State & Context**: React Context API (`AuthContext`).

### 2. Backend
- **Runtime & Server**: Node.js, Express 5.
- **Realtime Communication**: Socket.io (Hỗ trợ Khung Chat 1-1 trực tuyến).
- **Architecture**: Modular Controller-Route Architecture.

### 3. Database & ORM
- **Database**: SQLite (`dev.db`).
- **ORM**: Prisma ORM v5.22.

---

## 🔐 Danh Sách Tài Khoản Demo Để Kiểm Thử (Test Nhanh)

Hệ thống đã tích hợp sẵn dữ liệu mẫu (Seed Data) chuẩn hóa dành cho Giảng viên & Hội đồng đánh giá:

| Quyền hạn (Role) | Email tài khoản | Mật khẩu | Mô tả chức năng trải nghiệm |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@st.phenikaa.edu.vn` | `123456` | Duyệt danh sách Mentor PENDING, Quản lý Danh mục Chuyên ngành & Skill, Khóa/Mở tài khoản. |
| **Cố vấn đã duyệt (Mentor 1)** | `mentor@st.phenikaa.edu.vn` | `123456` | Mở khung giờ rảnh (Availability), Duyệt Lời mời kết nối, Xem Lịch hẹn, Nhắn tin 1-1. |
| **Cố vấn 2, 3, 4, 5** | `mentor2@st.phenikaa.edu.vn`<br>`mentor3@st.phenikaa.edu.vn`<br>`mentor4@st.phenikaa.edu.vn`<br>`mentor5@st.phenikaa.edu.vn` | `123456` | Danh sách Cố vấn đa dạng chuyên ngành (CNTT, KTPM, AI, ATTT, HTTT) để test lọc & tìm kiếm. |
| **Cố vấn Chờ duyệt (3 accs)** | `mentor_pending1@st.phenikaa.edu.vn`<br>`mentor_pending2@st.phenikaa.edu.vn`<br>`mentor_pending3@st.phenikaa.edu.vn` | `123456` | Hồ sơ Mentor đang ở trạng thái `PENDING` phục vụ Demo tính năng Duyệt/Từ chối Mentor của Admin. |
| **Sinh viên (Mentee 1)** | `mentee@st.phenikaa.edu.vn` | `123456` | Lọc Mentor theo Chuyên ngành/Skill/Rating, Gửi yêu cầu kết nối, Đặt lịch hẹn, Đánh giá 5⭐, Chat. |
| **Sinh viên 2, 3, 4, 5** | `mentee2@st.phenikaa.edu.vn`<br>`mentee3@st.phenikaa.edu.vn`<br>`mentee4@st.phenikaa.edu.vn`<br>`mentee5@st.phenikaa.edu.vn` | `123456` | Danh sách Mentee test tính năng kết nối, lịch hẹn completed/cancelled và đánh giá. |
| **Tài khoản bị khóa (Blocked)** | `spammer@st.phenikaa.edu.vn` | `123456` | Test chức năng Lọc tài khoản bị khóa và Mở khóa (Unblock) trong Quản lý người dùng của Admin. |

---

## 🛠️ Hướng Dẫn Cài Đặt & Khởi Chạy Local (Chi Tiết)

### Bước 1: Khởi chạy Backend Server

1. Mở terminal và di chuyển vào thư mục `backend`:
   ```bash
   cd backend
   ```

2. Cài đặt các gói phụ thuộc (Dependencies):
   ```bash
   npm install
   ```

3. Nạp dữ liệu tài khoản Demo vào CSDL:
   ```bash
   node prisma/seed.js
   ```

4. Khởi chạy Server Backend:
   ```bash
   npm run dev
   ```
   => Server Backend chạy tại địa chỉ: `http://localhost:5000`

---

### Bước 2: Khởi chạy Frontend Application

1. Mở một cửa sổ terminal mới và di chuyển vào thư mục `frontend`:
   ```bash
   cd frontend
   ```

2. Cài đặt các gói phụ thuộc (Dependencies):
   ```bash
   npm install
   ```

3. Khởi chạy ứng dụng Frontend:
   ```bash
   npm run dev
   ```
   => Trình duyệt tự động mở hoặc truy cập địa chỉ: `http://localhost:5173`

---

## 📂 Cấu Trúc Thư Mục Dự Án

```text
PTTKPM_N02_G08/
├── backend/                  # Nguồn code Node.js + Express API
│   ├── index.js              # Entry point Express Server & Socket.io
│   ├── prisma/
│   │   ├── schema.prisma     # Cấu trúc CSDL SQLite Prisma Models
│   │   ├── seed.js           # File khởi tạo dữ liệu tài khoản demo
│   │   └── dev.db            # Cơ sở dữ liệu SQLite local
│   └── src/
│       ├── controllers/      # Xử lý logic nghiệp vụ Auth, Admin, Mentor, Booking, Chat
│       └── routes/           # Các endpoint định tuyến APIs
├── frontend/                 # Nguồn code ReactJS Client App
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── components/       # Core Components (Navbar, ProtectedRoute, Modals)
│       ├── context/          # Context API quản lý Authentication State & Toasts
│       ├── pages/            # Màn hình chức năng (LandingPage, AuthPage, Dashboards, Search, Chat, Schedule)
│       └── services/         # API Layer tích hợp giao tiếp Backend
└── README.md                 # Tài liệu hướng dẫn đồ án
```
