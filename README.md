# Candidate Notes Hub (NestJS + MongoDB)

API quản lý ứng viên và ghi chú: đăng nhập JWT, phân quyền recruiter/viewer,
cách ly dữ liệu theo tenant, phân trang.

> Trạng thái: Ngày 19 (hoàn thiện kiểm thử và tài liệu).
> Phạm vi và quy tắc chuyển trạng thái do em tự chốt, chưa có mentor duyệt.

## Phạm vi
- Auth: đăng nhập JWT.
- Candidates: tạo, danh sách (phân trang, lọc theo status), chi tiết, cập nhật hồ sơ, chuyển trạng thái.
- Notes: tạo, danh sách theo candidate, sửa, xóa.
- 2 tenant (A, B), 2 role (recruiter, viewer).
- Nâng cao (chưa làm): xóa mềm, tìm kiếm văn bản, export.
- Các module `products`, `candidate-notes`, `note-formatter` là bài tập tuần 1, không thuộc đồ án.

## Yêu cầu
- Node.js 20 trở lên
- MongoDB chạy local, cổng 27017

## Cài đặt và chạy
1. `npm ci`
2. Copy `.env.example` thành `.env`
3. Mở `.env`, thay `JWT_SECRET` bằng chuỗi dài ít nhất 16 ký tự.
   Tạo nhanh: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Bật MongoDB
5. `npm run start:dev`

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/docs
- Health: `GET /api/health`

Lần chạy đầu tự tạo database `notes_learning` và 4 tài khoản mẫu.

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
| POST, PATCH /candidates, PATCH /candidates/:id/status | ✓ | 403 |
| GET /candidates/:id/notes | ✓ | ✓ |
| POST /candidates/:id/notes, PATCH và DELETE /notes/:id | ✓ | 403 |

## Quy tắc chuyển trạng thái
```
new          → interviewing | rejected
interviewing → hired | rejected
hired, rejected: trạng thái cuối
```
PATCH hồ sơ không sửa được `status`; phải dùng `PATCH /candidates/:id/status`.

## Cách ly tenant
- `tenantId`, `role`, `authorId` do server lấy từ JWT, **không** nhận từ body/query (gửi lên bị 400).
- Mọi truy vấn đều kèm `tenantId`. Dữ liệu tenant khác trả **404**, giống không tồn tại.
- Email candidate là duy nhất trong từng tenant (unique index `{tenantId, email}`): trùng cùng tenant 409, khác tenant được phép.

## Chạy test
- Unit test: `npm test` (không cần MongoDB)
- Integration test: `npm run test:e2e` (cần MongoDB, dùng database `notes_test`, tự dọn dữ liệu)
- Lint + build + unit test: `npm run check`

## Tài liệu
- Swagger: http://localhost:3000/docs
- Postman: thư mục `postman/collections/Candidate Notes Hub`
- Test matrix: `doc/test-matrix.md`
- Ảnh bằng chứng: `doc/images/`

## Lỗi thường gặp
| Lỗi | Cách xử lý |
|---|---|
| App dừng, báo `.env không hợp lệ` | Thiếu/sai `connection_string` hoặc `JWT_SECRET` |
| Request treo rồi 500 | MongoDB chưa bật |
| 401 ở mọi API | Chưa đăng nhập hoặc token hết hạn (1 giờ) |
| 401 "Token không có tenant" | Token cũ, đăng nhập lại |
| `viewer2` không đăng nhập được | Chưa seed: xóa collection `users`, bật lại app |
| Lỗi khi lưu dữ liệu cũ | Dữ liệu cũ thiếu `tenantId`: xóa collection `users`, `candidates`, `notes` rồi bật lại |

## Hạn chế đã biết
- Quy tắc chuyển trạng thái và phạm vi do em tự chốt, chưa có mentor duyệt.
- Tài khoản seed và mật khẩu nằm trong code, chỉ để học.
- Role và tenant nằm trong token; đổi role chỉ có hiệu lực sau khi đăng nhập lại (token sống 1 giờ).
- Mọi recruiter cùng tenant đều sửa/xóa được note của nhau.
- Unit test dùng model giả; truy vấn thật chỉ được kiểm tra bằng integration test.
- CI chỉ chạy lint, build, unit test; chưa chạy e2e.

## Bảo mật
Không commit `.env`. Mật khẩu tài khoản mẫu chỉ dùng để học.