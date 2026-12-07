# Tự đánh giá

## 3 điều làm tốt
1. Cách ly tenant nhất quán: mọi truy vấn kèm tenantId, tenant/role/author lấy từ token.
2. Có test đỏ → xanh cho bug thật và e2e trên database test riêng.
3. Unique index ánh xạ 409; chuyển trạng thái chống race bằng điều kiện status cũ.

## 2 điểm cần cải thiện
1. Quy trình: hay code trước rồi viết test; CI từng fail vì chưa chạy cục bộ.
2. Convention: còn code cũ lẫn trong repo, cảnh báo deprecated, DTO dùng chung chưa tách.

## Mục tiêu tháng sau
- Mọi tính năng mới: viết test trước, npm run check xanh trước mỗi commit.
- CI chạy lint + build + unit + e2e xanh liên tục.
- Dựng lại module CRUD trên Nx bằng thư viện chung, có validation và pagination.

## Nếu có thêm một tuần, ưu tiên gì?
Kiểm thử và tự động hóa. Bằng chứng: phản hồi mentor chê test và CI; bug bài 14 mà unit test mock
không bắt được; mục "Hạn chế" ghi mock không kiểm tra truy vấn thật.