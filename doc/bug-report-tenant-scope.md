# Bug: tenant B đọc được note của tenant A bằng ID

## Tái hiện
1. Login recruiter1 (tenant A), POST /api/notes {"candidateId":1,"content":"bí mật của A"} → lưu idA.
2. Login recruiter2 (tenant B).
3. GET /api/notes/{idA} với token B.

## Mong muốn
404 "Không tìm thấy note" (note thuộc tenant khác).

## Thực tế
200, trả đầy đủ note của A.

## Đối chiếu
GET /api/notes (list) với token B: chỉ thấy note của B → list đúng, chỉ lỗi ở đọc theo ID.