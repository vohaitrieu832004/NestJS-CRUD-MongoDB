# Kết quả test Ngày 16

| # | Request | Mong đợi | Thực tế |
|---|---|---|---|
| 1 | GET /health | 200 | |
| 2 | Login 4 tài khoản | 200 | |
| 3 | Viewer POST /candidates | 403 | |
| 4 | Recruiter POST /candidates | 201 | |
| 5 | POST email trùng, cùng tenant | 409 | |
| 6 | POST email trùng, khác tenant | 201 | |
| 7 | Tenant B GET candidate của A | 404 | |
| 8 | GET /candidates/abc | 400 | |
| 9 | GET /candidates?page=100 | 200, items rỗng, total đúng | |