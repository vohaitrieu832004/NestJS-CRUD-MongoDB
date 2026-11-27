# Notes API (NestJS + MongoDB)

API ghi chú ứng viên: CRUD, phân trang, đăng nhập JWT, phân quyền recruiter/viewer, cách ly dữ liệu theo tenant.

## Yêu cầu
- Node.js 20 trở lên
- MongoDB chạy local, cổng 27017

## Cài đặt và chạy
1. `npm install`
2. Copy `.env.example` thành `.env`
3. Mở `.env`, thay `JWT_SECRET` bằng chuỗi bí mật dài ít nhất 16 ký tự.
   Tạo nhanh: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Bật MongoDB
5. `npm run start:dev`

App chạy tại http://localhost:3000/api. Swagger tại http://localhost:3000/docs.
Lần chạy đầu tự tạo database `notes_learning` và 3 tài khoản mẫu.

> Nếu database đã có dữ liệu từ trước bài 13 (user/note chưa có `tenantId`), dọn trước khi chạy,
> trong MongoDB Playground:
> ```javascript
> use('notes_learning');
> db.getCollection('users').deleteMany({});
> db.getCollection('notes').deleteMany({});
> ```

## Tài khoản mẫu
| Username | Password | Quyền | Tenant |
|---|---|---|---|
| recruiter1 | Recruiter@123 | đọc + ghi | A |
| viewer1 | Viewer@123 | chỉ đọc | A |
| recruiter2 | Recruiter@123 | đọc + ghi | B |

## Cách ly tenant
- `tenantId` nằm trong tài khoản và trong JWT, **không** nhận từ body hay query (gửi lên sẽ bị 400).
- Mọi thao tác (list, chi tiết, sửa, xóa) đều chỉ thấy dữ liệu của tenant đang đăng nhập.
- Note của tenant khác trả **404**, giống note không tồn tại.

## Request lifecycle
Guard (401/403) → Interceptor (trước) → Pipe (400) → Handler → Interceptor (sau).
Lỗi ở bước nào cũng đi vào Exception Filter và được ghi log (chỉ method, URL, mã lỗi).

## Chạy test
- Unit test: `npm test` (không cần MongoDB)

## Test thủ công
Import file trong thư mục `postman/` vào Postman, chạy theo thứ tự trong collection.
Test cách ly: login `recruiter1` và `recruiter2`, tạo note bằng mỗi token, rồi dùng ID note của A
với token B (GET/PATCH/DELETE đều phải trả 404).

## Lỗi thường gặp
| Lỗi | Cách xử lý |
|---|---|
| App dừng, báo `.env không hợp lệ` | Thiếu hoặc sai `connection_string`/`JWT_SECRET` trong `.env` |
| Request treo rồi báo lỗi 500 | MongoDB chưa bật |
| 401 ở mọi API | Chưa đăng nhập, hoặc token hết hạn (1 giờ), đăng nhập lại |
| 401 "Token không có tenant" | Token cũ tạo trước bài 13, đăng nhập lại |
| App lỗi khi seed hoặc lưu note | Dữ liệu cũ thiếu `tenantId`, dọn như hướng dẫn ở trên |

## Lưu ý bảo mật
Không commit `.env`. Mật khẩu tài khoản mẫu chỉ dùng để học.