# Nhật ký

## Duyệt mốc frontend

**Timestamp:** 2026-12-04T16:52:36Z

**User Message:** oke chốt tiến hành đi

**Agent Reply:** Ghép giao diện Figma trong repo, dùng đúng seed và kiểm tra luồng cửa hàng trước khi tích hợp backend.

## Kiểm tra frontend

**Timestamp:** 2026-12-04T16:57:00Z

Build TypeScript/Vite và ba test Vitest thành công. Vite trả HTTP 200 và hiển thị đủ 10 sản phẩm. Kiểm tra DOM mô phỏng xác nhận tìm kiếm, thêm hai sạc vào giỏ, chặn form thiếu trường, hiện đơn trong quản trị và giảm tồn từ 30 xuống 28. Chưa kiểm tra chuyển động trực quan trong trình duyệt.

## Triển khai backend

**Timestamp:** 2026-12-05T03:15:48Z

**User Message:** giờ triển khai làm backend đi

**Agent Reply:** Tích hợp FastAPI, SQLAlchemy Core và SQLite. Hoàn thiện lệnh cài, chạy, reset và test. Build và 16 test qua. Playwright xác nhận đơn hai sạc có tổng 410.000 ₫, tồn giảm từ 30 xuống 28 và đơn còn sau khi tải lại. Pytest xác nhận dữ liệu tồn tại sau khi khởi động lại và hai yêu cầu cùng mua không thể bán vượt tồn.

## Hoàn thiện Extras

**Timestamp:** 2026-12-05T04:29:39Z

**User Message:** làm nốt nhuwxng Extras chưa hoàn thành

**Agent Reply:** Hoàn tất bảy Extras, gồm sắp xếp, lưu giỏ, kiểm tra thông tin, xóa sản phẩm, trạng thái và hoàn tồn, tra cứu đơn và tổng quan. Build cùng 30 test qua trên bản sao cô lập. Xác nhận SQLite từ phiên bản trước mở được, giữ nguyên lịch sử và cho phép tra cứu, hoàn tồn, xóa khỏi danh mục.
