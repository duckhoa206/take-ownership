# Hướng dẫn làm việc trong repo

## 1. Mục tiêu và luồng sử dụng

Take Ownership là web shop bán thiết bị tân trang, chạy cục bộ trên máy của chủ shop.

- **Khách mua:** Tìm, lọc và xem tình trạng, pin, tồn kho → sửa giỏ → đặt hàng → nhận mã đơn và tổng tiền. Đầu trang đếm từng món trong giỏ. Đặt hàng không qua thanh toán trực tuyến.
- **Chủ shop:** Thêm, sửa sản phẩm và xem đơn mới nhất trước, kèm mã đơn, khách, tổng tiền và trạng thái. [Yêu cầu gốc](docs/requirements.md) · [Steering sản phẩm](.kiro/steering/product.md)

## 2. Stack, cấu trúc và lệnh chuẩn

- `frontend/` là npm workspace dùng Node.js ≥ 22.12, TypeScript, React và Vite. Đặt trang, component và API client trong `frontend/src/`, test Vitest trong `frontend/tests/`.
- `backend/app/` dùng Python 3.12, uv, FastAPI và SQLAlchemy Core với một tệp SQLite. Phục vụ API JSON và ảnh `seed/images/`. Đặt `pyproject.toml`, `uv.lock`, `package.json` ở gốc, pytest trong `backend/tests/`, Playwright trong `e2e/`. Dùng `uv run` và `uv add`. [Stack](docs/TECH_STACK.md) · [Steering kỹ thuật](.kiro/steering/tech.md) · [Cấu trúc](.kiro/steering/structure.md)

| Lệnh ở gốc repo | Kết quả |
| --- | --- |
| `npm install` | Cài phụ thuộc frontend và chạy `uv sync` qua `postinstall`. |
| `npm run dev` | Chạy frontend và backend cùng lúc. |
| `npm run seed` | Khôi phục sản phẩm mẫu và xóa toàn bộ đơn. |
| `npm test` | Chạy Vitest, pytest và Playwright, trả mã lỗi nếu bất kỳ test nào thất bại. |

Thụt 4 dấu cách cho Python, 2 cho TypeScript theo mặc định. Dùng `snake_case` cho mô-đun Python, `PascalCase` cho component React. Giữ tệp ngắn, tên rõ nghĩa.

## 3. Quy tắc nghiệp vụ

- Lưu tiền bằng số nguyên VND, định dạng ở frontend như `190.000 ₫`. Backend tính tiền hàng theo giá hiện hành, cộng ship 30.000 ₫ nếu dưới 500.000 ₫. Từ 500.000 ₫, miễn phí ship.
- Backend từ chối đơn thiếu họ tên, điện thoại, email, địa chỉ, hoặc có hàng hết hay vượt tồn. Lưu đơn và trừ tồn cùng giao dịch. Đơn gồm mã, thông tin khách, dòng hàng với số lượng và đơn giá lúc mua, phí ship, tổng, trạng thái `New` và thời điểm tạo.
- Dùng badge riêng cho A, B, C và Parts. Laptop, điện thoại và máy tính bảng có pin nguyên từ 0 đến 100, phụ kiện lưu `null`. SQLite mới tự nạp đủ 10 sản phẩm mẫu. Giữ nguyên tên và mô tả tiếng Việt. [Quy tắc](docs/requirements.md#rules) · [Dữ liệu mẫu](seed/seed-products.json)

## 4. Nghiệm thu

1. Chạy `npm install` rồi `npm run dev`. Đối chiếu 10 sản phẩm, ảnh, giá, hạng và pin dạng số nếu có. Thử tìm tên không phân biệt hoa thường, lọc theo loại và hạng.
2. Đổi số lượng rồi mua hai sạc USB-C mẫu. Kiểm tra tổng 410.000 ₫, mã đơn, tồn 30 → 28 và đơn trong quản trị. Xác nhận thiếu trường, Dell XPS 13 hết hàng và mua vượt tồn đều bị từ chối, đơn và tồn giữ nguyên. Dùng pytest kiểm tra ship ngay dưới và đúng 500.000 ₫.
3. Thêm sản phẩm, sửa hạng và pin, kiểm tra cửa hàng cập nhật. Khởi động lại, kiểm tra sản phẩm, tồn và đơn còn nguyên. Dùng dữ liệu kiểm tra để xác nhận `npm run seed` nạp lại mẫu và xóa đơn.
4. Chạy `npm test` với database riêng. Tên test mẫu lần lượt là `cart.test.ts`, `test_stock.py`, `checkout.spec.ts`. Test đặt hàng tự khởi động app bằng Chrome đã cài. Kiểm tra console trình duyệt sạch lỗi và giao diện đúng brand. [Tiêu chí gốc](docs/requirements.md#success-criteria) · [Brand](docs/BRAND.md)

## 5. Ưu tiên, AgentWorks và nộp bài

- Giữ nguyên `docs/`, `seed/`, ảnh và ghi công. Làm khung đủ bốn lệnh → cửa hàng → giỏ → đặt hàng → quản trị → Extras. Nếu thiếu giờ, ưu tiên tiêu chí 1, 3, 4, 5 trong đề. [Ghi công ảnh](seed/images/CREDITS.md) · [Đề tiếng Việt](README.vi.md) · [Đề tiếng Anh](README.md)
- Cài Kiro, Kiro Crew, Chrome và AgentWorks ghim `813b56e` trước giờ. Khi xây app, đề gợi ý Lean, tắt addon, một đơn vị công việc. Theo Workspace Scan → Requirements Analysis → Delivery Planning → Implementation → Build and Verify, duyệt theo từng mốc. Đọc `agentworks-docs/state.md` khi nối phiên và ghi nhật ký trong `audit.md`. [Cài đặt](SETUP.vi.md) · [Coreflow](.kiro/steering/agentworks/coreflow.md) · [Tổng quan AgentWorks](.kiro/agentworks/common/workflow-overview.md)
- Thi 90 phút, nhóm từ hai người. Tạo ít nhất năm commit trong giờ thi, trải tối thiểu 45 phút, giữ từng commit. Dùng tiêu đề ngắn như `Build: thêm giỏ hàng`. Nếu dùng PR, ghi thay đổi, kết quả test, issue liên quan và ảnh giao diện.
- Commit `.kiro/` và `agentworks-docs/`, gồm `requirements.md`, `execution-plan.md` và `audit.md`. Ghi thành viên, URL chạy app, Extras, phần chưa xong và bước cài thêm vào `SUBMISSION.md` ở gốc. Push lên GitHub công khai, một thành viên nộp form. [Quy định](README.vi.md#quy-định)

## 6. Điểm cần làm rõ với BTC

- **URL nộp bài.** Đề yêu cầu chạy cục bộ và nộp URL mở app. Xác nhận URL localhost có dùng được khi chấm. [Quy định](README.vi.md#quy-định) · [Phạm vi chạy](docs/requirements.md#constraints)
- **Vị trí tệp AgentWorks.** README nêu tên tệp. Xác nhận bộ chấm chấp nhận cấu trúc mặc định trong `agentworks-docs/` gồm `define/requirements/requirements.md`, `define/plans/execution-plan.md` và `audit.md`. [Quy định](README.vi.md#quy-định) · [Requirements Analysis](.kiro/agentworks/define/requirements-analysis.md) · [Delivery Planning](.kiro/agentworks/define/delivery-planning.md)
- **Pin phụ kiện.** Steering nói mọi thiết bị hiện phần trăm pin. Đề và seed quy định phụ kiện giữ `null` và để ngỏ cách hiển thị. [Steering](.kiro/steering/product.md) · [Quy tắc](docs/requirements.md#rules) · [Dữ liệu mẫu](seed/seed-products.json)
- **Chấm điểm.** Đề nêu điểm thưởng cho Extras. Quy định hiện hành để ngỏ trọng số và cách xử lý đồng điểm. [Extras](docs/requirements.md#extras-if-theres-time) · [Quy định hiện hành](README.vi.md#quy-định)
