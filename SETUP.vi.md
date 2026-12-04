# Cài đặt: chuẩn bị trước giờ bắt đầu

English version: [`SETUP.md`](SETUP.md). Quay lại đề thi: [`README.vi.md`](README.vi.md).

Làm xong phần này trước khi bấm giờ, thời gian cài đặt không tính vào 90 phút. Trên Windows, các lệnh dưới đây chạy trong PowerShell.

## 1. Cài công cụ

1. **Git**: kiểm tra bằng `git --version`. Nếu chưa có:
   - Windows: `winget install --id Git.Git -e --source winget`
   - Mac: chạy `git --version`, máy sẽ đề nghị cài Command Line Tools, có kèm Git. Bấm **Install**.
2. **Node.js**: kiểm tra bằng `node --version`, cần v22.12 trở lên. Nếu chưa có:
   - Windows: `winget install OpenJS.NodeJS.LTS`
   - Mac: tải bản LTS ở https://nodejs.org và cài
3. **uv** (uv tự tải Python 3.12 khi cần):
   - Windows: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - Mac và Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
4. **Google Chrome**: test end-to-end chạy trên Chrome. Chưa có thì cài ở https://www.google.com/chrome

## 2. Cài Kiro

1. Tải Kiro ở https://kiro.dev/downloads, chọn đúng hệ điều hành (Mac Apple Silicon hoặc Intel, Windows, Linux), rồi cài như ứng dụng bình thường. Trên Linux, Kiro cần glibc 2.39 trở lên.
2. Mở Kiro và đăng nhập bằng Google, GitHub, AWS Builder ID hoặc tài khoản tổ chức. Việc đăng nhập hoàn tất trên trình duyệt.
   Kiểm tra số credit trong phần cài đặt tài khoản của Kiro: làm trọn đề này tốn khá nhiều credit của gói miễn phí, nên nạp thêm trước ngày thi nếu còn ít.
3. Nếu Kiro hỏi có nhập cài đặt từ VS Code không, chọn tuỳ ý.
4. Mở terminal trong Kiro từ menu **Terminal**, chọn **New Terminal**, và kiểm tra:

   ```
   git --version
   node --version
   npm --version
   uv --version
   ```

   Trên Windows, nếu `npm --version` báo không được chạy script, chạy `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` rồi thử lại.

### Cài Kiro Crew

Mỗi thành viên trong nhóm cài thêm [Kiro Crew](https://kiro.dev/crew/), workspace agent của Kiro có app desktop và web dashboard.

1. Ở https://kiro.dev/crew/, chọn **Download Kiro Crew** và cài bản cho Windows, macOS hoặc Linux. App desktop đã kèm Kiro CLI. Trên Linux, app cần glibc 2.34 trở lên.
2. Mở Kiro Crew và đăng nhập bằng đúng tài khoản Kiro ở trên. Kiro Crew dùng credit của gói Kiro đó, không tính phí riêng.
3. Sau bước 3 bên dưới, thử mở thư mục `take-ownership` trong Kiro Crew và chạy một yêu cầu nhỏ để chắc mọi thứ hoạt động.

## 3. Clone repo này và thêm AgentWorks

[AgentWorks](https://github.com/the-khiem7/AgentWorks) là một thư mục `.kiro/` gồm steering và quy tắc, giúp Kiro làm việc như một đội phát triển: hỏi, viết yêu cầu, lập kế hoạch, thiết kế rồi mới code, và lưu mọi tài liệu trong `agentworks-docs/`.

```
git clone https://github.com/kenzy-tran/take-ownership-challenge.git take-ownership
git clone https://github.com/the-khiem7/AgentWorks.git agentworks
git -C agentworks checkout 813b56e
```

Lệnh `checkout` ghim đúng phiên bản AgentWorks mà đề này đã chạy thử. Copy thư mục `.kiro/` của AgentWorks vào dự án. Steering có sẵn trong `take-ownership/.kiro/steering/` vẫn được giữ.

- Mac và Linux: `cp -R agentworks/.kiro/. take-ownership/.kiro/`
- Windows: `Copy-Item -Recurse -Force agentworks\.kiro\* take-ownership\.kiro\`

Nếu máy này chưa từng commit bằng Git, khai báo tên và email:

```
git config --global user.name "Tên của bạn"
git config --global user.email "ban@example.com"
```

Tạo một repo **public** trống trên GitHub, trỏ bản clone về đó rồi push. Nếu `git push` hỏi mật khẩu, dùng [personal access token](https://github.com/settings/tokens) của GitHub, hoặc đăng nhập một lần bằng `gh auth login` của [GitHub CLI](https://cli.github.com). Hãy push thành công lần đầu này trước ngày thi, vì cuối giờ bạn còn phải push lại.

```
cd take-ownership
git remote set-url origin https://github.com/<you>/take-ownership.git
git add .
git commit -m "Setup: AgentWorks"
git push -u origin main
```

Trong Kiro, chọn **File**, **Open Folder**, chọn thư mục `take-ownership` (không phải `agentworks`), và đồng ý tin cậy (trust) thư mục khi được hỏi.

Nếu chưa dùng AgentWorks bao giờ, hãy thử trước một yêu cầu nhỏ ở thư mục khác để quen với cách nó hỏi và xin duyệt.
