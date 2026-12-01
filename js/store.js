// Kho dữ liệu dùng chung giữa Trang Khách hàng (index.html) và Trang Admin (admin.html)
// Sử dụng localStorage để chạy trực tiếp trên trình duyệt / GitHub Pages không cần server.

const STORE_KEYS = {
  PRODUCTS: "cps_demo_products_v1",
  ORDERS: "cps_demo_orders_v1",
  CART: "cps_demo_cart_v1",
  ADMIN_SESSION: "cps_demo_admin_logged_in"
};

const DEFAULT_PRODUCTS = [
  {
    id: "SP01",
    name: "iPhone 16 Pro Max 256GB",
    category: "Điện thoại",
    price: 32990000,
    oldPrice: 34990000,
    stock: 14,
    desc: "Chip A18 Pro, màn hình 6.9 inch, camera 48MP, hỗ trợ thu cũ đổi mới."
  },
  {
    id: "SP02",
    name: "Samsung Galaxy S25 Ultra 512GB",
    category: "Điện thoại",
    price: 31490000,
    oldPrice: 33990000,
    stock: 9,
    desc: "Galaxy AI thế hệ mới, bút S-Pen tích hợp, khung Titan bền bỉ."
  },
  {
    id: "SP03",
    name: "MacBook Air M3 13 inch 16GB/256GB",
    category: "Laptop",
    price: 26990000,
    oldPrice: 28990000,
    stock: 7,
    desc: "Thiết kế mỏng nhẹ, pin 18 giờ, ưu đãi thêm cho sinh viên S-Student."
  },
  {
    id: "SP04",
    name: "Laptop ASUS TUF Gaming A15",
    category: "Laptop",
    price: 20490000,
    oldPrice: 23490000,
    stock: 4,
    desc: "Ryzen 7, RTX 4050, màn hình 144Hz tối ưu cho học tập và đồ họa."
  },
  {
    id: "SP05",
    name: "Tai nghe Apple AirPods Pro 2 (USB-C)",
    category: "Âm thanh & Phụ kiện",
    price: 5690000,
    oldPrice: 6190000,
    stock: 20,
    desc: "Chống ồn chủ động ANC, âm thanh không gian, sạc MagSafe USB-C."
  },
  {
    id: "SP06",
    name: "Loa Bluetooth Marshall Emberton II",
    category: "Âm thanh & Phụ kiện",
    price: 3990000,
    oldPrice: 4490000,
    stock: 5,
    desc: "Thiết kế cổ điển, chống nước IP67, thời lượng pin hơn 30 giờ."
  },
  {
    id: "SP07",
    name: "Robot hút bụi Xiaomi Vacuum X20+",
    category: "SmartHome",
    price: 9990000,
    oldPrice: 11990000,
    stock: 6,
    desc: "Tự động giặt giẻ, đổ bụi thông minh, điều khiển qua ứng dụng."
  },
  {
    id: "SP08",
    name: "Pin sạc dự phòng Anker MagGo 10.000mAh",
    category: "Âm thanh & Phụ kiện",
    price: 1290000,
    oldPrice: 1590000,
    stock: 18,
    desc: "Sạc nhanh không dây Qi2 15W nhỏ gọn, màn hình hiển thị % pin."
  }
];

const DEFAULT_ORDERS = [
  {
    id: "CPS-1001",
    customerName: "Nguyễn Minh Tuấn",
    phone: "0912345678",
    channel: "Nhận tại cửa hàng (Thái Hà - HN)",
    isStudent: true,
    items: [{ id: "SP03", name: "MacBook Air M3 13 inch 16GB/256GB", price: 26990000, qty: 1 }],
    total: 25640500,
    status: "Hoàn thành",
    createdAt: "2026-11-30 14:20"
  },
  {
    id: "CPS-1002",
    customerName: "Trần Thảo Vy",
    phone: "0987654321",
    channel: "Giao hàng tận nơi",
    isStudent: false,
    items: [{ id: "SP05", name: "Tai nghe Apple AirPods Pro 2 (USB-C)", price: 5690000, qty: 1 }],
    total: 5690000,
    status: "Chờ xác nhận",
    createdAt: "2026-12-01 09:45"
  }
];

const Store = {
  init() {
    if (!localStorage.getItem(STORE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    }
    if (!localStorage.getItem(STORE_KEYS.ORDERS)) {
      localStorage.setItem(STORE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
    }
    if (!localStorage.getItem(STORE_KEYS.CART)) {
      localStorage.setItem(STORE_KEYS.CART, JSON.stringify([]));
    }
  },

  getProducts() {
    this.init();
    return JSON.parse(localStorage.getItem(STORE_KEYS.PRODUCTS)) || [];
  },

  saveProducts(list) {
    localStorage.setItem(STORE_KEYS.PRODUCTS, JSON.stringify(list));
  },

  getOrders() {
    this.init();
    return JSON.parse(localStorage.getItem(STORE_KEYS.ORDERS)) || [];
  },

  saveOrders(list) {
    localStorage.setItem(STORE_KEYS.ORDERS, JSON.stringify(list));
  },

  getCart() {
    this.init();
    return JSON.parse(localStorage.getItem(STORE_KEYS.CART)) || [];
  },

  saveCart(list) {
    localStorage.setItem(STORE_KEYS.CART, JSON.stringify(list));
  },

  resetAll() {
    localStorage.setItem(STORE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    localStorage.setItem(STORE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
    localStorage.setItem(STORE_KEYS.CART, JSON.stringify([]));
  },

  formatVND(amount) {
    return Number(amount || 0).toLocaleString("vi-VN") + "₫";
  },

  getCategorySVG(category) {
    if (category === "Điện thoại") {
      return `<svg width="92" height="92" viewBox="0 0 96 96" fill="none">
        <rect x="26" y="8" width="44" height="80" rx="10" fill="#1A1D24"/>
        <rect x="30" y="13" width="36" height="70" rx="7" fill="#D70018"/>
        <rect x="39" y="16" width="18" height="4" rx="2" fill="#1A1D24"/>
        <circle cx="48" cy="48" r="10" fill="rgba(255,255,255,0.22)"/>
        <path d="M44 48h8M48 44v8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
    }
    if (category === "Laptop") {
      return `<svg width="96" height="92" viewBox="0 0 96 96" fill="none">
        <rect x="14" y="18" width="68" height="44" rx="6" fill="#1A1D24"/>
        <rect x="19" y="23" width="58" height="34" rx="3" fill="#EEF2FF"/>
        <path d="M26 49L40 34L52 44L62 31L71 49H26Z" fill="#D70018" opacity="0.85"/>
        <path d="M6 65H90L84 74H12L6 65Z" fill="#334155"/>
      </svg>`;
    }
    if (category === "SmartHome") {
      return `<svg width="92" height="92" viewBox="0 0 96 96" fill="none">
        <path d="M16 44L48 16L80 44V78H16V44Z" fill="#F1F5F9" stroke="#1A1D24" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="48" cy="54" r="14" fill="#D70018"/>
        <circle cx="48" cy="54" r="5" fill="#fff"/>
      </svg>`;
    }
    return `<svg width="92" height="92" viewBox="0 0 96 96" fill="none">
      <rect x="20" y="22" width="56" height="52" rx="14" fill="#1A1D24"/>
      <circle cx="48" cy="48" r="15" fill="#D70018"/>
      <circle cx="48" cy="48" r="6" fill="#fff"/>
    </svg>`;
  }
};

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function escapeHTML(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
