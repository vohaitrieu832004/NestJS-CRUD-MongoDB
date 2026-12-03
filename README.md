# Candidate Notes Hub (NestJS + MongoDB)

API quản lý ứng viên và ghi chú: đăng nhập JWT, phân quyền recruiter/viewer,
cách ly dữ liệu theo tenant, phân trang.

> Trạng thái: Ngày 16 (dựng khung). Phạm vi do em đề xuất, chờ mentor duyệt.

## Phạm vi
- Có: Auth, Users, Candidates (tạo, danh sách, chi tiết), Notes, 2 tenant, 2 role.
- Làm ở Ngày 17: PATCH candidates, nối Notes với Candidates (`/candidates/:id/notes`).
- Nâng cao (nếu dư thời gian): xóa mềm, tìm kiếm văn bản, export.

## Yêu cầu
- Node.js 20 trở lên
- MongoDB chạy local, cổng 27017

## Cài đặt và chạy
1. `npm install`
2. Copy `.env.example` thành `.env`
3. Mở `.env`, thay `JWT_SECRET` bằng chuỗi dài ít nhất 16 ký tự.
   Tạo nhanh: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Bật MongoDB
5. `npm run start:dev`

App: http://localhost:3000/api. Swagger: http://localhost:3000/docs.
Health: `GET /api/health`.
Lần chạy đầu tự tạo database `notes_learning` và 4 tài khoản mẫu.

> Nếu database có dữ liệu cũ thiếu `tenantId`, dọn trong MongoDB Playground:
> ```javascript
> use('notes_learning');
> db.getCollection('users').deleteMany({});
> db.getCollection('notes').deleteMany({});
> db.getCollection('candidates').deleteMany({});
> ```

## Tài khoản mẫu
| Username | Password | Role | Tenant |
|---|---|---|---|
| recruiter1 | Recruiter@123 | recruiter | A |
| viewer1 | Viewer@123 | viewer | A |
| recruiter2 | Recruiter@123 | recruiter | B |
| viewer2 | Viewer@123 | viewer | B |

## Bảng quyền
| Endpoint | recruiter | viewer |
|---|---|---|
| POST /auth/login, GET /health | ✓ | ✓ |
| GET /candidates, GET /candidates/:id | ✓ | ✓ |
| POST /candidates | ✓ | 403 |
| GET /notes | ✓ | ✓ |
| POST, PATCH, DELETE /notes | ✓ | 403 |

## Cách ly tenant
- `tenantId` và `role` nằm trong JWT, lấy từ database lúc đăng nhập, **không** nhận từ body/query (gửi lên bị 400).
- Mọi truy vấn đều kèm `tenantId`. Dữ liệu của tenant khác trả **404**, giống không tồn tại.
- Email candidate là duy nhất trong từng tenant (trùng: 409).

## Request lifecycle
Guard (401/403) → Interceptor → Pipe (400) → Handler → Interceptor.
Lỗi đi vào Exception Filter, ghi log chỉ gồm method, URL, mã lỗi.

## Chạy test
- Unit test: `npm test` (không cần MongoDB)

## Test thủ công
Mở thư mục `postman/collections/Candidate Notes Hub` bằng Postman, chạy theo thứ tự.
Test cách ly: login `recruiter1` và `recruiter2`, dùng ID của A với token B, phải trả 404.

## Lỗi thường gặp
| Lỗi | Cách xử lý |
|---|---|
| App dừng, báo `.env không hợp lệ` | Thiếu/sai `connection_string` hoặc `JWT_SECRET` |
| Request treo rồi 500 | MongoDB chưa bật |
| 401 ở mọi API | Chưa đăng nhập hoặc token hết hạn (1 giờ) |
| 401 "Token không có tenant" | Token cũ, đăng nhập lại |
| `viewer2` không đăng nhập được | Chưa seed: xóa collection `users`, bật lại app |
| Lỗi khi lưu dữ liệu cũ | Thiếu `tenantId`, dọn như hướng dẫn ở trên |

## Bảo mật
Không commit `.env`. Mật khẩu tài khoản mẫu chỉ dùng để học.