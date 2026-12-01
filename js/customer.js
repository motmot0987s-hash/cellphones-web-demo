let activeCategory = "Tất cả";
let searchQuery = "";
let sortBy = "default";
let currentSlide = 0;
let sliderTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  Store.init();
  initHeroSlider();
  bindEvents();
  renderProducts();
  updateCartBadge();
});

function initHeroSlider() {
  const track = document.getElementById("slidesTrack");
  const dotsWrap = document.getElementById("sliderDots");
  const slider = document.getElementById("heroSlider");
  if (!track || !dotsWrap || !slider) return;

  const totalSlides = track.children.length;
  dotsWrap.innerHTML = Array.from({ length: totalSlides }, (_, idx) =>
    `<button class="slider-dot ${idx === 0 ? "active" : ""}" type="button" aria-label="Slide ${idx + 1}" onclick="goToSlide(${idx})"></button>`
  ).join("");

  document.getElementById("prevSlideBtn").addEventListener("click", () => goToSlide(currentSlide - 1));
  document.getElementById("nextSlideBtn").addEventListener("click", () => goToSlide(currentSlide + 1));

  slider.addEventListener("mouseenter", stopSliderAuto);
  slider.addEventListener("mouseleave", startSliderAuto);
  startSliderAuto();
}

function goToSlide(index) {
  const track = document.getElementById("slidesTrack");
  if (!track) return;
  const totalSlides = track.children.length;
  currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;

  document.querySelectorAll("#sliderDots .slider-dot").forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentSlide);
  });
}

function startSliderAuto() {
  stopSliderAuto();
  sliderTimer = setInterval(() => goToSlide(currentSlide + 1), 4000);
}

function stopSliderAuto() {
  if (sliderTimer) {
    clearInterval(sliderTimer);
    sliderTimer = null;
  }
}

function goToCategoryFromSlide(category) {
  activeCategory = category;
  document.querySelectorAll(".pill[data-cat]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === category);
  });
  renderProducts();
}

function bindEvents() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderProducts();
  });

  document.querySelectorAll(".pill[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill[data-cat]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      renderProducts();
    });
  });

  document.getElementById("openCartBtn").addEventListener("click", openCartModal);
  document.getElementById("closeCartBtn").addEventListener("click", () => toggleModal("cartModal", false));
  document.getElementById("openTrackBtn").addEventListener("click", openTrackModal);
  document.getElementById("closeTrackBtn").addEventListener("click", () => toggleModal("trackModal", false));
  document.getElementById("closeDetailBtn").addEventListener("click", () => toggleModal("detailModal", false));

  document.getElementById("studentDiscountCheck").addEventListener("change", renderCartModal);
  document.getElementById("checkoutForm").addEventListener("submit", handleCheckout);
  document.getElementById("trackBtn").addEventListener("click", renderTrackResults);

  // Đóng modal khi bấm nền tối bên ngoài
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.classList.remove("open");
    });
  });
}

function toggleModal(id, show) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle("open", show);
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  let list = Store.getProducts().filter((p) => {
    const matchCat = activeCategory === "Tất cả" || p.category === activeCategory;
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery) ||
      p.category.toLowerCase().includes(searchQuery) ||
      p.desc.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);

  document.getElementById("resultCount").textContent = `Hiển thị ${list.length} sản phẩm`;

  if (list.length === 0) {
    grid.innerHTML = `<div class="admin-panel" style="grid-column:1/-1;text-align:center;">
      <p>Không tìm thấy sản phẩm phù hợp với từ khóa "<strong>${escapeHTML(searchQuery)}</strong>".</p>
    </div>`;
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const discount = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
      const stockClass = p.stock <= 0 ? "out" : p.stock <= 5 ? "low" : "";
      const stockText = p.stock <= 0 ? "Hết hàng" : p.stock <= 5 ? `Còn ${p.stock}` : `Sẵn ${p.stock}`;
      const studentPrice = Math.round(p.price * 0.95);

      return `
      <article class="product-card">
        ${discount > 0 ? `<span class="discount-badge">Giảm ${discount}%</span>` : ""}
        <span class="stock-badge ${stockClass}">${stockText}</span>
        <div class="product-thumb">${Store.getCategorySVG(p.category)}</div>
        <span class="product-cat">${escapeHTML(p.category)}</span>
        <h3 class="product-title">${escapeHTML(p.name)}</h3>
        <p class="product-desc">${escapeHTML(p.desc)}</p>
        <div class="price-row">
          <span class="price-now">${Store.formatVND(p.price)}</span>
          ${p.oldPrice > p.price ? `<span class="price-old">${Store.formatVND(p.oldPrice)}</span>` : ""}
        </div>
        <div class="student-note">S-Student (-5%): ${Store.formatVND(studentPrice)}</div>
        <div class="card-actions">
          <button class="btn btn-primary btn-sm" ${p.stock <= 0 ? "disabled" : ""} onclick="addToCart('${p.id}')">
            ${p.stock <= 0 ? "Tạm hết hàng" : "+ Thêm vào giỏ"}
          </button>
          <button class="btn btn-outline btn-sm" onclick="openDetail('${p.id}')">Chi tiết</button>
        </div>
      </article>`;
    })
    .join("");
}

function openDetail(productId) {
  const p = Store.getProducts().find((x) => x.id === productId);
  if (!p) return;
  const studentPrice = Math.round(p.price * 0.95);
  document.getElementById("detailBody").innerHTML = `
    <div style="display:grid;grid-template-columns:160px 1fr;gap:18px;align-items:center;">
      <div class="product-thumb" style="margin:0;height:150px;">${Store.getCategorySVG(p.category)}</div>
      <div>
        <span class="product-cat">${escapeHTML(p.category)} • Mã: ${escapeHTML(p.id)}</span>
        <h3 style="margin:6px 0 8px;font-size:1.2rem;">${escapeHTML(p.name)}</h3>
        <p style="color:var(--cps-muted);font-size:0.92rem;margin-bottom:10px;">${escapeHTML(p.desc)}</p>
        <div class="price-row">
          <span class="price-now">${Store.formatVND(p.price)}</span>
          ${p.oldPrice > p.price ? `<span class="price-old">${Store.formatVND(p.oldPrice)}</span>` : ""}
        </div>
        <div class="student-note">Giá ưu đãi S-Student (-5%): ${Store.formatVND(studentPrice)}</div>
        <p style="font-size:0.86rem;margin-bottom:14px;">Tồn kho hiện tại: <strong>${p.stock}</strong> sản phẩm • Bảo hành chính hãng & hỗ trợ Điện Thoại Vui.</p>
        <button class="btn btn-primary" ${p.stock <= 0 ? "disabled" : ""} onclick="addToCart('${p.id}'); toggleModal('detailModal', false);">
          ${p.stock <= 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
        </button>
      </div>
    </div>
  `;
  toggleModal("detailModal", true);
}

function addToCart(productId) {
  const products = Store.getProducts();
  const product = products.find((p) => p.id === productId);
  if (!product || product.stock <= 0) {
    showToast("Sản phẩm đã hết hàng!");
    return;
  }

  const cart = Store.getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      showToast(`Chỉ còn tối đa ${product.stock} sản phẩm trong kho!`);
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  Store.saveCart(cart);
  updateCartBadge();
  showToast(`Đã thêm "${product.name}" vào giỏ`);
}

function updateCartBadge() {
  const totalQty = Store.getCart().reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = totalQty;
}

function openCartModal() {
  renderCartModal();
  toggleModal("cartModal", true);
}

function renderCartModal() {
  const cart = Store.getCart();
  const listEl = document.getElementById("cartItemsList");
  const isStudent = document.getElementById("studentDiscountCheck").checked;
  const checkoutBtn = document.getElementById("checkoutSubmitBtn");

  if (cart.length === 0) {
    listEl.innerHTML = `<p style="text-align:center;color:var(--cps-muted);padding:16px 0;">Giỏ hàng đang trống. Hãy chọn sản phẩm để đặt thử!</p>`;
    document.getElementById("cartSubtotal").textContent = "0₫";
    document.getElementById("cartDiscount").textContent = "0₫";
    document.getElementById("cartTotal").textContent = "0₫";
    checkoutBtn.disabled = true;
    return;
  }

  checkoutBtn.disabled = false;
  listEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <strong style="font-size:0.94rem;">${escapeHTML(item.name)}</strong>
          <div style="font-size:0.84rem;color:var(--cps-red);font-weight:700;">${Store.formatVND(item.price)}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" onclick="changeCartQty('${item.id}', -1)">-</button>
          <span style="min-width:22px;text-align:center;font-weight:700;">${item.qty}</span>
          <button type="button" class="qty-btn" onclick="changeCartQty('${item.id}', 1)">+</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="removeCartItem('${item.id}')">Xóa</button>
        </div>
      </div>`
    )
    .join("");

  const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
  const discount = isStudent ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal - discount;

  document.getElementById("cartSubtotal").textContent = Store.formatVND(subtotal);
  document.getElementById("cartDiscount").textContent = discount > 0 ? "-" + Store.formatVND(discount) : "0₫";
  document.getElementById("cartTotal").textContent = Store.formatVND(total);
}

function changeCartQty(id, delta) {
  const products = Store.getProducts();
  const product = products.find((p) => p.id === id);
  let cart = Store.getCart();
  const item = cart.find((x) => x.id === id);
  if (!item) return;

  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    cart = cart.filter((x) => x.id !== id);
  } else if (product && nextQty > product.stock) {
    showToast(`Kho chỉ còn ${product.stock} sản phẩm!`);
    return;
  } else {
    item.qty = nextQty;
  }

  Store.saveCart(cart);
  updateCartBadge();
  renderCartModal();
}

function removeCartItem(id) {
  const cart = Store.getCart().filter((x) => x.id !== id);
  Store.saveCart(cart);
  updateCartBadge();
  renderCartModal();
}

function handleCheckout(e) {
  e.preventDefault();
  const cart = Store.getCart();
  if (cart.length === 0) return;

  const customerName = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const channel = document.getElementById("custChannel").value;
  const isStudent = document.getElementById("studentDiscountCheck").checked;

  // Kiểm tra và trừ tồn kho
  const products = Store.getProducts();
  for (const item of cart) {
    const p = products.find((prod) => prod.id === item.id);
    if (!p || p.stock < item.qty) {
      showToast(`Sản phẩm "${item.name}" không đủ tồn kho!`);
      return;
    }
  }
  for (const item of cart) {
    const p = products.find((prod) => prod.id === item.id);
    p.stock -= item.qty;
  }
  Store.saveProducts(products);

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = isStudent ? subtotal - Math.round(subtotal * 0.05) : subtotal;

  const orders = Store.getOrders();
  const nextNum = 1001 + orders.length;
  const now = new Date();
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const newOrder = {
    id: `CPS-${nextNum}`,
    customerName,
    phone,
    channel,
    isStudent,
    items: cart,
    total,
    status: "Chờ xác nhận",
    createdAt: timeStr
  };

  orders.unshift(newOrder);
  Store.saveOrders(orders);
  Store.saveCart([]);

  e.target.reset();
  updateCartBadge();
  renderProducts();
  toggleModal("cartModal", false);
  showToast(`Đặt hàng thành công! Mã đơn: ${newOrder.id}`);
}

function openTrackModal() {
  renderTrackResults();
  toggleModal("trackModal", true);
}

function renderTrackResults() {
  const kw = document.getElementById("trackInput").value.trim().toLowerCase();
  const orders = Store.getOrders().filter(
    (o) => !kw || o.id.toLowerCase().includes(kw) || o.phone.toLowerCase().includes(kw) || o.customerName.toLowerCase().includes(kw)
  );
  const box = document.getElementById("trackResults");
  if (orders.length === 0) {
    box.innerHTML = `<p style="color:var(--cps-muted);text-align:center;padding:14px 0;">Không tìm thấy đơn hàng nào phù hợp.</p>`;
    return;
  }

  box.innerHTML = orders
    .slice(0, 8)
    .map((o) => {
      const cls =
        o.status === "Hoàn thành"
          ? "st-done"
          : o.status === "Đang xử lý / Giao hàng"
          ? "st-shipping"
          : o.status === "Đã hủy"
          ? "st-cancel"
          : "st-pending";
      const itemText = o.items.map((i) => `${i.name} (x${i.qty})`).join(", ");
      return `
      <div class="cart-item" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong>${escapeHTML(o.id)} • ${escapeHTML(o.customerName)}</strong>
          <span class="status-chip ${cls}">${escapeHTML(o.status)}</span>
        </div>
        <div style="font-size:0.84rem;color:var(--cps-muted);">${escapeHTML(itemText)}</div>
        <div style="display:flex;justify-content:space-between;font-size:0.85rem;">
          <span>${escapeHTML(o.channel)} • ${escapeHTML(o.createdAt)}</span>
          <strong style="color:var(--cps-red);">${Store.formatVND(o.total)}</strong>
        </div>
      </div>`;
    })
    .join("");
}
