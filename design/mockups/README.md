# Hồ sơ Thiết kế & Mockup — VectorSpace 3D (BTL-02)

Thư mục này lưu trọn bộ **8 hạng mục thiết kế trước khi code** (dạng SVG vector có thể nhập trực tiếp vào Figma và hiển thị sẵn trên GitHub), kèm bảng thiết kế tương tác tại [`../mockup-board.html`](../mockup-board.html).

## 1. Sơ đồ trang (Sitemap) & 2. Luồng người dùng (User Flows)

![Sơ đồ trang và luồng người dùng](sitemap-and-flows.svg)

## 3. Bảng kiểm kê màn hình (Screen Inventory)

| Nhóm | Màn hình | Tệp nguồn | CRUD | Phụ trách |
|---|---|---|---|---|
| Khách | Trang chủ | `index.html` | R | SV1 |
| Khách | Trang khóa học | `pages/courses.html` | R/C | SV1 |
| Khách | Gallery Vector 3D | `pages/vector-visual.html` | R | SV1 |
| Sinh viên | Học bài | `pages/lesson-view.html` | R | SV1 |
| Sinh viên | Làm bài tập (luyện ma trận) | `pages/matrix-practice.html` | R/C/U | SV1 |
| Sinh viên | Làm đề kiểm tra | `pages/exam-taking.html` | R/C | SV1 |
| Sinh viên | Bảng điểm của tôi | `pages/my-progress.html` | R | SV1 |
| Sinh viên | Flashcard | `pages/flashcards.html` | R | SV1 |
| Giảng viên | Soạn bài giảng | `pages/lesson-editor.html` | C/R/U/D | SV2 |
| Giảng viên | Quản lý bài tập & đề | `pages/assignment-manager.html` | C/R/U/D | SV2 |
| Giảng viên | Chấm bài | `pages/grading.html` | R/U | SV2 |
| Giảng viên | Thống kê lớp học | `pages/class-stats.html` | R | SV2 |
| Quản trị viên | Quản lý tài khoản | `pages/admin-users.html` | C/R/U/D | SV3 |
| Quản trị viên | Quản lý khóa học | `pages/admin-courses.html` | C/R/U/D | SV3 |
| Quản trị viên | Bảng điều khiển admin | `pages/admin-dashboard.html` | R/U | SV3 |

## 4. Wireframe (Low-Fidelity)

![Wireframe Desktop](wireframes-desktop.svg)

## 5. Mockup Desktop (1440px) & 6. Bản Responsive (390px)

![Mockup Desktop và Mobile Responsive](mockup-desktop-mobile.svg)

## 7. Hướng dẫn thành phần tối thiểu (UI Kit) & 8. Trạng thái Tải / Rỗng / Lỗi

![UI Kit và các trạng thái giao diện](ui-kit-and-states.svg)

## Hướng dẫn mở trên Figma

1. Tạo file Figma mới (hoặc mở file Figma của nhóm trong [`../figma-link.txt`](../figma-link.txt)).
2. Kéo thả 4 tệp `.svg` trong thư mục này (`sitemap-and-flows.svg`, `wireframes-desktop.svg`, `mockup-desktop-mobile.svg`, `ui-kit-and-states.svg`) trực tiếp vào Figma canvas — toàn bộ khung, văn bản và thành phần sẽ giữ nguyên dạng vector có thể chỉnh sửa.
3. Mở [`design/mockup-board.html`](../mockup-board.html) trên trình duyệt để trình chiếu bản thiết kế + demo tương tác Desktop/Tablet/Mobile.
