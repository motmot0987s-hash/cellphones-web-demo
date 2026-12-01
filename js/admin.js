const ADMIN_AUTH_HASH = "826fa9dffc3e576edcc574c5f1aa3c862ae3fb0aaee5b3b021b12f0083f5d31d";

document.addEventListener("DOMContentLoaded", () => {
  Store.init();
  checkAuth();
  bindAdminEvents();
});

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function checkAuth() {
  const isLogged = sessionStorage.getItem(STORE_KEYS.ADMIN_SESSION) === "true";
  document.getElementById("loginView").style.display = isLogged ? "none" : "grid";
  document.getElementById("dashboardView").style.display = isLogged ? "block" : "none";
  document.getElementById("logoutBtn").style.display = isLogged ? "inline-flex" : "none";
  const storeLink = document.getElementById("storeLinkBtn");
  if (storeLink) storeLink.style.display = isLogged ? "inline-flex" : "none";

  if (isLogged) {
    renderDashboard();
  }
}

function bindAdminEvents() {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();
    const hash = await sha256Hex(`${user}:${pass}`);
    if (hash === ADMIN_AUTH_HASH) {
      sessionStorage.setItem(STORE_KEYS.ADMIN_SESSION, "true");
      e.target.reset();
      checkAuth();
      showToast("Đăng nhập quản trị thành công!");
    } else {
      showToast("Sai tài khoản hoặc mật khẩu quản trị!");
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
    checkAuth();
    showToast("Đã đăng xuất");
  });

  document.querySelectorAll(".pill[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill[data-tab]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.tab;
      document.getElementById("tabProducts").style.display = target === "products" ? "block" : "none";
      document.getElementById("tabOrders").style.display = target === "orders" ? "block" : "none";
    });
  });

  document.getElementById("openAddProductBtn").addEventListener("click", () => openProductModal(null));
  document.getElementById("closeProductModalBtn").addEventListener("click", () => {
    document.getElementById("productModal").classList.remove("open");
  });
  document.getElementById("productForm").addEventListener("submit", saveProductForm);
  document.getElementById("orderFilter").addEventListener("change", renderOrdersTable);

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Khôi phục toàn bộ sản phẩm và đơn hàng về dữ liệu mẫu ban đầu?")) {
      Store.resetAll();
      renderDashboard();
      showToast("Đã khôi phục dữ liệu mẫu!");
    }
  });

  document.getElementById("productModal").addEventListener("click", (e) => {
    if (e.target.id === "productModal") e.target.classList.remove("open");
  });
}

function renderDashboard() {
  renderKPIs();
  renderProductsTable();
  renderOrdersTable();
}

function renderKPIs() {
  const products = Store.getProducts();
  const orders = Store.getOrders();

  const validOrders = orders.filter((o) => o.status !== "Đã hủy");
  const revenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const pendingCount = orders.filter((o) => o.status === "Chờ xác nhận").length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  document.getElementById("kpiRevenue").textContent = Store.formatVND(revenue);
  document.getElementById("kpiOrders").textContent = `${orders.length} (${pendingCount} chờ)`;
  document.getElementById("kpiProducts").textContent = products.length;
  document.getElementById("kpiLowStock").textContent = lowStockCount;
}

function renderProductsTable() {
  const products = Store.getProducts();
  const tbody = document.getElementById("adminProductTbody");

  tbody.innerHTML = products
    .map(
      (p) => `
      <tr>
        <td><strong>${escapeHTML(p.id)}</strong></td>
        <td>
          <strong>${escapeHTML(p.name)}</strong>
          <div style="font-size:0.8rem;color:var(--cps-muted);">${escapeHTML(p.desc)}</div>
        </td>
        <td>${escapeHTML(p.category)}</td>
        <td style="color:var(--cps-red);font-weight:700;">${Store.formatVND(p.price)}</td>
        <td>
          <span class="status-chip ${p.stock <= 0 ? "st-cancel" : p.stock <= 5 ? "st-pending" : "st-done"}">
            ${p.stock} sp
          </span>
        </td>
        <td>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-outline btn-sm" onclick="openProductModal('${p.id}')">Sửa</button>
            <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">Xóa</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function openProductModal(productId) {
  const form = document.getElementById("productForm");
  form.reset();

  if (productId) {
    const p = Store.getProducts().find((x) => x.id === productId);
    if (!p) return;
    document.getElementById("productModalTitle").textContent = `Chỉnh sửa sản phẩm (${p.id})`;
    document.getElementById("prodEditId").value = p.id;
    document.getElementById("prodName").value = p.name;
    document.getElementById("prodCat").value = p.category;
    document.getElementById("prodPrice").value = p.price;
    document.getElementById("prodOldPrice").value = p.oldPrice;
    document.getElementById("prodStock").value = p.stock;
    document.getElementById("prodDesc").value = p.desc;
  } else {
    document.getElementById("productModalTitle").textContent = "Thêm sản phẩm mới";
    document.getElementById("prodEditId").value = "";
  }

  document.getElementById("productModal").classList.add("open");
}

function saveProductForm(e) {
  e.preventDefault();
  const editId = document.getElementById("prodEditId").value;
  const name = document.getElementById("prodName").value.trim();
  const category = document.getElementById("prodCat").value;
  const price = Number(document.getElementById("prodPrice").value);
  const oldPrice = Number(document.getElementById("prodOldPrice").value) || price;
  const stock = Number(document.getElementById("prodStock").value);
  const desc = document.getElementById("prodDesc").value.trim();

  const products = Store.getProducts();
  if (editId) {
    const idx = products.findIndex((p) => p.id === editId);
    if (idx !== -1) {
      products[idx] = { ...products[idx], name, category, price, oldPrice, stock, desc };
    }
    showToast(`Đã cập nhật "${name}"`);
  } else {
    const nextId = "SP" + String(products.length + 1).padStart(2, "0") + Math.floor(Math.random() * 90 + 10);
    products.unshift({ id: nextId, name, category, price, oldPrice, stock, desc });
    showToast(`Đã thêm sản phẩm "${name}"`);
  }

  Store.saveProducts(products);
  document.getElementById("productModal").classList.remove("open");
  renderDashboard();
}

function deleteProduct(id) {
  const products = Store.getProducts();
  const p = products.find((x) => x.id === id);
  if (!p || !confirm(`Bạn muốn xóa sản phẩm "${p.name}"?`)) return;
  Store.saveProducts(products.filter((x) => x.id !== id));
  renderDashboard();
  showToast("Đã xóa sản phẩm");
}

function renderOrdersTable() {
  const filterStatus = document.getElementById("orderFilter").value;
  const orders = Store.getOrders().filter((o) => filterStatus === "Tất cả" || o.status === filterStatus);
  const tbody = document.getElementById("adminOrderTbody");

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--cps-muted);">Chưa có đơn hàng nào ở trạng thái này.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders
    .map((o) => {
      const itemsSummary = o.items.map((i) => `${i.name} (x${i.qty})`).join("<br>");
      return `
      <tr>
        <td>
          <strong>${escapeHTML(o.id)}</strong>
          <div style="font-size:0.78rem;color:var(--cps-muted);">${escapeHTML(o.createdAt)}</div>
        </td>
        <td>
          <strong>${escapeHTML(o.customerName)}</strong>
          <div style="font-size:0.82rem;color:var(--cps-muted);">${escapeHTML(o.phone)}</div>
        </td>
        <td style="font-size:0.84rem;">${itemsSummary}</td>
        <td style="font-size:0.84rem;">
          ${escapeHTML(o.channel)}
          ${o.isStudent ? `<div style="color:var(--cps-teal);font-weight:600;">Áp dụng S-Student (-5%)</div>` : ""}
        </td>
        <td style="color:var(--cps-red);font-weight:700;">${Store.formatVND(o.total)}</td>
        <td>
          <select class="select-control" onchange="updateOrderStatus('${o.id}', this.value)">
            ${["Chờ xác nhận", "Đang xử lý / Giao hàng", "Hoàn thành", "Đã hủy"]
              .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`)
              .join("")}
          </select>
        </td>
      </tr>`;
    })
    .join("");
}

function updateOrderStatus(orderId, newStatus) {
  const orders = Store.getOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return;
  orders[idx].status = newStatus;
  Store.saveOrders(orders);
  renderKPIs();
  showToast(`Đơn ${orderId} → ${newStatus}`);
}
