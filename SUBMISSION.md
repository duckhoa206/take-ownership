# Take Ownership — Nộp bài

## Thành viên

- Phạm Đức Khoa

## Repo GitHub

[duckhoa206/take-ownership-pham-duc-khoa](https://github.com/duckhoa206/take-ownership-pham-duc-khoa)

## URL chạy app

```
http://localhost:5173/
```

**Lưu ý:** Đề yêu cầu chạy cục bộ và nộp URL mở app. Cần xác nhận với BTC xem URL localhost có được chấp nhận khi chấm hay không.

## Hướng dẫn chạy

```bash
npm install     # Cài phụ thuộc frontend và backend
npm run dev     # Khởi động frontend (5173) và backend (8000)
npm run seed    # Khôi phục 10 sản phẩm mẫu, xóa toàn bộ đơn
npm test        # Chạy 30 test: Vitest, pytest, Playwright
```

## Tính năng đã hoàn thành

### Store (Khách hàng)

- [X] Trang chủ hiển thị 10 sản phẩm mẫu với ảnh, giá, badge hạng và pin dạng số
- [X] Tìm theo tên (không phân biệt hoa thường), lọc theo loại và hạng
- [X] Trang chi tiết sản phẩm với mô tả, giá, hạng, thanh pin, tồn kho
- [X] Giỏ hàng đếm số món trong header, đổi số lượng, xóa dòng, xem tạm tính
- [X] Đặt hàng với 4 trường bắt buộc (họ tên, điện thoại, email, địa chỉ)
- [X] Trang xác nhận hiển thị mã đơn và tổng tiền

### Admin (Chủ shop)

- [X] Bảng sản phẩm với hạng, pin, giá, tồn kho
- [X] Thêm sản phẩm mới (có thể không ảnh hoặc dùng ảnh có sẵn)
- [X] Sửa sản phẩm: đổi hạng, pin (0-100 cho Laptop/Phone/Tablet), giá, tồn
- [X] Bảng đơn hàng: mới nhất trước, kèm mã đơn, khách, tổng tiền, trạng thái

### Quy tắc nghiệp vụ

- [X] Phí ship 30.000 ₫ dưới 500.000 ₫, miễn phí từ 500.000 ₫
- [X] Hết hàng hoặc vượt tồn không thể mua
- [X] Đặt hàng trừ tồn cùng giao dịch lưu đơn
- [X] Đơn mới có trạng thái "Mới đặt", lưu mã, khách, dòng hàng, phí ship, tổng

### Kiểm thử

- [X] 11 test Vitest (API client, giỏ hàng, phí ship)
- [X] 18 test pytest (catalog, phí ship, tồn kho, định dạng liên hệ, tra cứu và vòng đời đơn)
- [X] 1 test Playwright (giỏ qua reload, đặt, tra cứu và hủy đơn trên Chrome)

### Extras

- [X] **Hiệu ứng parallax khi cuộn**: HeroSection có 3 layer chuyển động độc lập (background, ảnh sản phẩm, tag giá) tạo chiều sâu khi cuộn trang
- [X] **Cuộn ngang theo cuộn dọc**: Dải thiết bị nổi bật trượt ngang theo tiến trình cuộn, có bố cục tĩnh khi bật giảm chuyển động
- [X] Sắp xếp theo giá hoặc pin theo hai chiều
- [X] Giữ giỏ hàng khi tải lại trang
- [X] Kiểm tra số điện thoại gồm 10 số và bắt đầu bằng 0, cùng định dạng email ở checkout và backend
- [X] Xóa sản phẩm khỏi danh mục sau khi xác nhận, giữ lịch sử đơn
- [X] Đổi trạng thái đơn hàng, hoàn tồn khi hủy và kiểm tra lại tồn khi mở lại đơn
- [X] Tra cứu mã, ngày và trạng thái đơn theo số điện thoại
- [X] Tổng quan quản trị có doanh thu gồm phí ship của đơn chưa hủy, số đơn và danh sách sản phẩm tồn từ 3 trở xuống

## Cấu trúc file chính

```
backend/app/
  main.py          FastAPI app, routes
  shop.py          Logic shipping, stock, orders
  database.py      SQLAlchemy tables
  schemas.py       Pydantic models

frontend/src/
  App.tsx          State chính, điều hướng store/admin
  api.ts           Gọi backend JSON API
  components/
    Header.tsx            Navigation, cart count
    HeroSection.tsx       Parallax scroll effect
    CatalogSection.tsx    Tìm, lọc sản phẩm
    ProductCard.tsx       Badge hạng, pin, giá
    ProductDetailModal.tsx Chi tiết, thêm giỏ
    CartDrawer.tsx        Giỏ hàng
    CheckoutModal.tsx     Form đặt hàng, xác nhận
    AdminDashboard.tsx    Quản trị sản phẩm & đơn
    AdminOverview.tsx     Doanh thu, số đơn và tồn thấp
    OrderLookup.tsx       Tra cứu đơn theo số điện thoại
  data/cart.ts     Lưu giỏ trong trình duyệt
  utils/format.ts   formatVND, shipping fee

e2e/checkout.spec.ts   Playwright test
backend/tests/test_shop.py  pytest tests
frontend/tests/api.test.ts  Vitest tests
```

## Ghi chú

- Dữ liệu mẫu giữ nguyên id, tên tiếng Việt, mô tả từ `seed/seed-products.json`
- Badge hạng A (xanh lá), B (xanh lam nhạt), C (hổ phách), Parts (đỏ)
- Phụ kiện có pin `null`, hiển thị "—" trong admin
- Giao diện tuân thủ BRAND.md: màu, font, tone trung tính
