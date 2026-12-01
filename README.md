# CellphoneS Web Demo (Trang Khách hàng & Trang Admin)

Website tĩnh đơn giản minh họa mô hình bán lẻ đa kênh (Omni-channel) của **CellphoneS**, gồm:
- **`index.html` — Trang Khách hàng:** Tìm kiếm, lọc danh mục, xem chi tiết, thêm vào giỏ hàng, áp dụng ưu đãi **S-Student (-5%)**, đặt hàng (nhận tại cửa hàng hoặc giao tận nơi) và tra cứu trạng thái đơn hàng.
- **`admin.html` — Trang Quản trị Admin:** Đăng nhập (`admin` / `123456`), xem KPI doanh thu/tồn kho, thêm/sửa/xóa sản phẩm (CRUD), và cập nhật trạng thái đơn hàng do khách đặt.

> **Lưu ý kỹ thuật:** Dữ liệu được lưu bằng `localStorage` của trình duyệt nên đồng bộ tức thì giữa `index.html` và `admin.html` trên cùng trình duyệt, đồng thời chạy trực tiếp trên **GitHub Pages** mà không cần cài server hay database.

---

## Cách 1: Mở và chạy bằng Visual Studio Code
1. Mở **Visual Studio Code** → **File → Open Folder...** → chọn thư mục `cellphones-web-demo`.
2. Nhấp đúp file `index.html` (hoặc cài extension **Live Server** rồi bấm **Go Live** ở góc dưới bên phải).
3. Chuyển qua lại giữa **Trang Khách hàng** và **Trang Admin** bằng nút trên thanh menu.

---

## Cách 2: Đẩy lên GitHub & Bật GitHub Pages (Không cần cài Git)
1. Đăng nhập **GitHub.com**, bấm dấu **`+` → New repository** (đặt tên ví dụ `cellphones-web-demo`, chọn **Public**).
2. Trong repo vừa tạo, bấm **uploading an existing file** → kéo thả toàn bộ nội dung bên trong thư mục `cellphones-web-demo` (`index.html`, `admin.html`, `README.md`, thư mục `css/`, thư mục `js/`) vào → bấm **Commit changes**.
3. Vào mục **Settings → Pages**:
   - Tại **Branch**, chọn `main` và `/ (root)` → bấm **Save**.
4. Chờ 1–2 phút, GitHub sẽ cấp cho bạn link web chạy online dạng:
   - Trang khách hàng: `https://<ten-github-cua-ban>.github.io/cellphones-web-demo/`
   - Trang Admin: `https://<ten-github-cua-ban>.github.io/cellphones-web-demo/admin.html`
