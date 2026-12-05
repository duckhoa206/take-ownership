# Thử thách: web shop Take Ownership trong 90 phút với Kiro

![Take Ownership Build Challenge, 90 minutes with Kiro, Watch & Build Party Ho Chi Minh City](assets/cover.jpg)

Take Ownership là một shop bán laptop, điện thoại và máy tính bảng tân trang. Trong thử thách này, bạn dùng **Kiro** cùng quy trình **AgentWorks** để xây web shop cho họ, trong **tối đa 90 phút**. Hãy clone repo này về và code ngay trong đó.

English version: [`README.md`](README.md). Các tài liệu trong `docs/` và `.kiro/steering/` chỉ có tiếng Anh.

## Trong repo này

### Chạy trợ lý tư vấn

Chạy `npm run dev` từ thư mục gốc rồi bấm **Tư vấn sản phẩm**. Trợ lý dùng
danh mục hiện tại để trả lời về shop, sản phẩm và đặt hàng ngay cả khi chạy offline.

### Tài liệu và dữ liệu

| Đường dẫn | Nội dung |
|---|---|
| [`docs/requirements.md`](docs/requirements.md) | Yêu cầu: vấn đề, sản phẩm cần xây, quy tắc, tiêu chí thành công |
| [`docs/TECH_STACK.md`](docs/TECH_STACK.md) | Stack bắt buộc và bốn lệnh `npm` |
| [`docs/BRAND.md`](docs/BRAND.md) | Màu, font và giọng văn của Take Ownership |
| [`seed/seed-products.json`](seed/seed-products.json) | 10 thiết bị mẫu, dùng nguyên văn |
| [`seed/images/`](seed/images/) | Ảnh thiết bị và phần ghi công `CREDITS.md` |
| [`SETUP.vi.md`](SETUP.vi.md) | Cài đặt trước giờ bắt đầu: công cụ, Kiro, clone repo và AgentWorks |
| [`.kiro/steering/`](.kiro/steering/) | Steering viết sẵn: `product.md`, `tech.md`, `structure.md`. Dùng luôn hoặc sửa tuỳ ý |

## Chuẩn bị trước giờ bắt đầu

Cài công cụ và Kiro, clone repo này và thêm AgentWorks, tất cả trước giờ bắt đầu; thời gian cài đặt không tính vào 90 phút. Các bước nằm trong [`SETUP.vi.md`](SETUP.vi.md).

## Quy định

1. Thi theo nhóm, mỗi nhóm ít nhất 2 người. Mỗi nhóm làm chung một repo, một thành viên nộp form cho cả nhóm; ghi họ tên mọi thành viên trong `SUBMISSION.md`.
2. Ban tổ chức ghi giờ bắt đầu và giờ kết thúc. Chỉ commit trong khoảng đó được tính.
3. Làm trong bản clone của repo này, có thêm AgentWorks như trong [`SETUP.vi.md`](SETUP.vi.md). Không sửa `docs/` và `seed/`.
4. Dùng Kiro với AgentWorks, commit cả `.kiro/` và `agentworks-docs/`. Trong `agentworks-docs/` phải có ít nhất `requirements.md`, `execution-plan.md` và `audit.md`.
5. Dùng đúng stack và bốn lệnh trong `docs/TECH_STACK.md`. Commit dần trong lúc làm: ít nhất 5 commit trong giờ thi, trải ra ít nhất 45 phút, không squash.
6. Ghi `SUBMISSION.md` ở thư mục gốc: URL mở app, phần làm thêm đã làm, những gì chưa xong, và bước cài thêm nếu có.
7. Push lên repo GitHub **public**, rồi nộp qua [form của ban tổ chức](https://docs.google.com/forms/d/e/1FAIpQLSc9nHcleXMuvne-1UfOLJXP7ECCPv_GO8MjmdObtv5CjUPy7Q/viewform): họ tên, email, link repo và link bài đăng LinkedIn về thử thách. Nộp lại nhiều lần thì lấy lần cuối.

## Nộp bài

**Form nộp bài:** https://docs.google.com/forms/d/e/1FAIpQLSc9nHcleXMuvne-1UfOLJXP7ECCPv_GO8MjmdObtv5CjUPy7Q/viewform

Điền họ tên, email, link repo và link bài đăng LinkedIn về thử thách.

## Cách làm gợi ý: AgentWorks trong 90 phút

AgentWorks chạy hai pha **Define** và **Deliver**, và chờ bạn duyệt sau mỗi bước. Để vừa 90 phút, hãy giữ mọi thứ gọn và trả lời nhanh.

| Phút | Bước của AgentWorks | Bạn làm | Commit |
|---|---|---|---|
| 0 - 15 | Workspace Scan, Requirements Analysis, Delivery Planning | Trả lời câu hỏi bằng một chữ cái, chọn **Lean**, tắt addon, bỏ các bước tuỳ chọn. Kiểm tra đã có `requirements.md` và `execution-plan.md` | `Define: requirements and plan` |
| 15 - 25 | Solution Design hoặc Functional Design, nếu nó đề xuất | Kiểm tra mô hình dữ liệu và API khớp `docs/TECH_STACK.md` | `Define: design` |
| 25 - 70 | Implementation | Duyệt kế hoạch rồi để nó build: cửa hàng, giỏ hàng, thanh toán, rồi quản trị | `Build: <phần vừa xong>` sau mỗi phần chạy được |
| 70 - 82 | Build and Verify | Chạy `npm test`, dùng thử app theo success criteria | `Test: <phần vừa sửa>` |
| 82 - 90 | | Làm thêm nếu còn giờ, `SUBMISSION.md`, push | `Deploy: submission` |

### Prompt gợi ý

Dán vào chat của Kiro, sửa lại theo ý bạn.

**Bắt đầu.**

```text
Xây web shop Take Ownership mô tả trong docs/requirements.md,
dùng stack trong docs/TECH_STACK.md, brand trong docs/BRAND.md
và dữ liệu mẫu trong seed/seed-products.json.

Tổng thời gian chỉ có 90 phút, nên:
- dùng mức chi tiết Lean và tắt các addon,
- chạy Requirements Analysis và Delivery Planning để agentworks-docs/ có
  requirements.md và execution-plan.md, ngoài ra chỉ chạy những bước thật cần,
  gộp thành một unit of work,
- làm phần bắt buộc trước, để mục "Extras, if there's time" ngoài phạm vi.
```

**Ở bước Delivery Planning**, nếu kế hoạch dài hơn thời gian bạn có:

```text
Bỏ qua User Stories, Non-Functional Requirements và Infrastructure Design.
Stack đã cố định trong docs/TECH_STACK.md.
```

**Ở bước Implementation.**

```text
Sắp kế hoạch theo thứ tự: khung dự án với đủ bốn lệnh npm chạy được, trang chủ,
trang chi tiết, giỏ hàng, thanh toán, quản trị sản phẩm, quản trị đơn hàng.
Viết test pytest cho phí vận chuyển và tồn kho cùng lúc với code của chúng.
```

**Ở bước Build and Verify.**

```text
Chạy npm test và sửa đến khi pass hết.
Sau đó đi lần lượt từng success criteria trong docs/requirements.md
và báo cho mình tiêu chí nào đạt, tiêu chí nào chưa và vì sao.
```

**Cuối giờ.**

```text
Viết SUBMISSION.md ở thư mục gốc gồm: URL mở app, các mục Extras đã làm,
những gì chưa xong, và bước cài thêm nếu có.
```

Hết giờ mà chưa xong thì ưu tiên success criteria 1, 3, 4 và 5.

## Bản quyền

Ảnh thiết bị lấy từ Wikimedia Commons, mỗi ảnh giữ giấy phép riêng ghi trong [`seed/images/CREDITS.md`](seed/images/CREDITS.md). Ảnh bìa tạo bằng AI. AgentWorks thuộc về tác giả của nó tại https://github.com/the-khiem7/AgentWorks.
