# CellphoneS Web Demo (Trang Khách hàng & Trang Admin tách biệt)

Website tĩnh minh họa mô hình bán lẻ đa kênh (Omni-channel) của **CellphoneS**, tách riêng hoàn toàn các phân hệ:
- **`index.html` — Trang Khách hàng:** Banner slider tự động chuyển slide (4 giây/lần) kèm link động chọn nhanh danh mục, tìm kiếm, lọc sản phẩm, giỏ hàng áp dụng **S-Student (-5%)**, đặt hàng đa kênh và tra cứu đơn hàng. **Không hiển thị link tới trang Admin.**
- **`slides.html` — Trang Trình chiếu Slide Online (20 slides):** Trình chiếu trực tiếp 20 slide thuyết trình trên trình duyệt với hiệu ứng chuyển slide, chế độ tự động chuyển, thanh mục lục động nhảy tới từng phần, ghi chú thuyết trình và link động `#slide=1..20`.
- **`admin.html` — Trang Quản trị riêng:** Truy cập bằng đường dẫn riêng `/admin.html`, đăng nhập riêng (không lộ gợi ý mật khẩu trên giao diện), quản lý KPI, sản phẩm (CRUD) và đơn hàng.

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
