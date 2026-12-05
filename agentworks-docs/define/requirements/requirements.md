# Mốc frontend Take Ownership

- Dùng prototype Figma đã xuất làm giao diện React, TypeScript và Vite. Giữ parallax, khu sản phẩm nổi bật cuộn ngang và phương án hiển thị tĩnh khi giảm chuyển động.
- Đọc đúng 10 sản phẩm và ảnh gốc từ `seed/` qua lớp dữ liệu frontend. Người mua xem chi tiết, tìm theo tên, lọc theo loại và hạng, đổi số lượng trong giỏ và xem kết quả đặt hàng thử.
- Quản trị thêm, sửa sản phẩm và xem đơn trong phiên thử. Kiểm tra thông tin khách, phí giao hàng và tồn kho trước khi tạo đơn thử.
- Tiêu chí mốc này gồm `npm install`, frontend chạy qua `npm run dev`, build TypeScript và kiểm tra dữ liệu mẫu, phí giao hàng, tồn kho.

## Mốc backend

- FastAPI chạy cùng Vite và dùng một tệp SQLite để lưu sản phẩm, tồn kho và đơn qua lần khởi động lại. Khởi tạo đúng 10 sản phẩm, ảnh gốc và chưa có đơn.
- Định giá theo dữ liệu backend, tính phí ship và trừ tồn cùng giao dịch lưu đơn. Từ chối đơn thiếu thông tin hoặc vượt tồn.
- `npm run seed` xóa đơn và khôi phục seed. `npm test` chạy Vitest, pytest và Playwright trên Chrome với SQLite riêng.

## Mốc Extras

- Catalog có sắp xếp giá và pin. Giỏ giữ số lượng sau khi tải lại trang. Checkout từ chối điện thoại và email sai định dạng.
- Chủ shop xác nhận trước khi xóa sản phẩm khỏi danh mục. Lịch sử đơn vẫn giữ các dòng đã mua. Hủy đơn hoàn tồn một lần, kể cả khi yêu cầu được gửi lặp lại.
- Khách tra cứu mã và trạng thái theo số điện thoại. Tổng quan hiển thị số đơn, tổng tiền gồm phí ship của đơn chưa hủy và danh sách sản phẩm tồn từ 3 trở xuống.
