// =========================
// SCRIPT.JS - TOKO SPAREPART HP
// Data produk, pencarian, filter, keranjang, total, dan checkout
// =========================

// 1. DATA DELAPAN PRODUK
const products = [
  { id: 1, name: "LCD Samsung A12", category: "Layar", price: 150000, icon: "📱" },
  { id: 2, name: "LCD iPhone 11", category: "Layar", price: 900000, icon: "📱" },
  { id: 3, name: "Baterai Redmi Note 10", category: "Baterai", price: 132000, icon: "🔋" },
  { id: 4, name: "Baterai Oppo A16", category: "Baterai", price: 100000, icon: "🔋" },
  { id: 5, name: "Charger Fast Charging", category: "Aksesori", price: 85000, icon: "🔌" },
  { id: 6, name: "Kabel Data USB Type-C", category: "Aksesori", price: 45000, icon: "🔗" },
  { id: 7, name: "Speaker Internal HP", category: "Audio", price: 70000, icon: "🔊" },
  { id: 8, name: "Konektor Charger HP", category: "Komponen", price: 65000, icon: "⚙️" }
];

// 2. VARIABEL KERANJANG DAN FUNGSI BANTU
let cart = [];
const $ = (id) => document.getElementById(id);

function formatRupiah(number) {
  return "Rp" + number.toLocaleString("id-ID");
}

// 3. MENAMPILKAN PRODUK KE HALAMAN (DOM)
function renderProducts() {
  const keyword = $("searchInput").value.toLowerCase().trim();
  const category = $("categoryFilter").value;
  const sort = $("sortFilter").value;

  let filteredProducts = products.filter((product) => {
    const matchesName = product.name.toLowerCase().includes(keyword);
    const matchesCategory = category === "Semua" || product.category === category;
    return matchesName && matchesCategory;
  });

  if (sort === "low") filteredProducts.sort((a, b) => a.price - b.price);
  if (sort === "high") filteredProducts.sort((a, b) => b.price - a.price);
  if (sort === "name") filteredProducts.sort((a, b) => a.name.localeCompare(b.name));

  $("productTotal").textContent = filteredProducts.length + " produk ditemukan";
  $("emptyState").hidden = filteredProducts.length !== 0;

  $("productGrid").innerHTML = filteredProducts.map((product) => `
    <article class="product-card">
      <div class="product-image" aria-hidden="true">${product.icon}</div>
      <span class="category">${product.category}</span>
      <h3>${product.name}</h3>
      <div class="price">${formatRupiah(product.price)}</div>
      <button class="add-button" data-add="${product.id}">+ Tambah ke keranjang</button>
    </article>
  `).join("");
}

// 4. MENAMBAHKAN PRODUK KE KERANJANG
function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const cartItem = cart.find((item) => item.id === id);

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
  showToast("Produk berhasil ditambahkan ke keranjang.");
}

// 5. MENGUBAH JUMLAH DAN MENGHAPUS PRODUK
function changeQuantity(id, change) {
  const item = cart.find((product) => product.id === id);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    cart = cart.filter((product) => product.id !== id);
  }
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((product) => product.id !== id);
  renderCart();
}

// 6. MENGHITUNG TOTAL PEMBAYARAN
function calculateTotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

// 7. MENAMPILKAN ISI KERANJANG
function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("cartCount").textContent = totalItems;
  $("cartSubtotal").textContent = formatRupiah(calculateTotal());

  if (cart.length === 0) {
    $("cartItems").innerHTML = "<p>Keranjang masih kosong. Silakan pilih produk terlebih dahulu.</p>";
    return;
  }

  $("cartItems").innerHTML = cart.map((item) => `
    <div class="cart-row">
      <div>
        <b>${item.name}</b>
        <small>${formatRupiah(item.price)} × ${item.quantity} = ${formatRupiah(item.price * item.quantity)}</small>
        <div class="qty-controls">
          <button data-minus="${item.id}" aria-label="Kurangi jumlah">−</button>
          <span>${item.quantity}</span>
          <button data-plus="${item.id}" aria-label="Tambah jumlah">+</button>
          <button class="remove-button" data-remove="${item.id}">Hapus</button>
        </div>
      </div>
    </div>
  `).join("");
}

// 8. MEMBUKA DAN MENUTUP PANEL KERANJANG
function openCart() {
  $("cartDrawer").classList.add("open");
  $("drawerBackdrop").classList.add("show");
  $("cartDrawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  $("cartDrawer").classList.remove("open");
  $("drawerBackdrop").classList.remove("show");
  $("cartDrawer").setAttribute("aria-hidden", "true");
}

// 9. PROSES CHECKOUT DAN RINGKASAN PESANAN
function openCheckout() {
  if (cart.length === 0) {
    showToast("Keranjang masih kosong.");
    return;
  }

  closeCart();
  $("checkoutItems").innerHTML = cart.map((item) => `
    <div class="preview-item">
      <span>${item.name} × ${item.quantity}</span>
      <b>${formatRupiah(item.price * item.quantity)}</b>
    </div>
  `).join("");

  $("checkoutTotal").textContent = formatRupiah(calculateTotal());
  $("formError").textContent = "";
  $("checkoutModal").classList.add("show");
}

function closeCheckout() {
  $("checkoutModal").classList.remove("show");
}

// 10. VALIDASI FORMULIR CHECKOUT
function submitCheckout(event) {
  event.preventDefault();

  const name = $("customerName").value.trim();
  const email = $("customerEmail").value.trim();
  const phone = $("customerPhone").value.trim();
  const address = $("customerAddress").value.trim();
  const payment = $("paymentMethod").value;
  const error = $("formError");

  error.textContent = "";

  if (cart.length === 0) {
    error.textContent = "Keranjang masih kosong.";
    return;
  }
  if (!name || !email || !phone || !address || !payment) {
    error.textContent = "Semua kolom wajib diisi.";
    return;
  }
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    error.textContent = "Format email belum benar.";
    return;
  }
  if (!/^[0-9+\\-\\s]{10,16}$/.test(phone)) {
    error.textContent = "Nomor WhatsApp harus berisi 10–16 karakter angka.";
    return;
  }

  const orderTotal = calculateTotal();
  alert(
    "Pesanan berhasil dibuat!\\n" +
    "Nama: " + name + "\\n" +
    "Total: " + formatRupiah(orderTotal) + "\\n" +
    "Pembayaran: " + payment + "\\n\\n" +
    "Ini hanya simulasi checkout."
  );

  cart = [];
  renderCart();
  $("checkoutForm").reset();
  closeCheckout();
}

// 11. NOTIFIKASI SEDERHANA
let toastTimer;
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}

// 12. EVENT LISTENER
$("searchInput").addEventListener("input", renderProducts);
$("categoryFilter").addEventListener("change", renderProducts);
$("sortFilter").addEventListener("change", renderProducts);

$("productGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

$("cartItems").addEventListener("click", (event) => {
  const minus = event.target.closest("[data-minus]");
  const plus = event.target.closest("[data-plus]");
  const remove = event.target.closest("[data-remove]");

  if (minus) changeQuantity(Number(minus.dataset.minus), -1);
  if (plus) changeQuantity(Number(plus.dataset.plus), 1);
  if (remove) removeFromCart(Number(remove.dataset.remove));
});

$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("drawerBackdrop").addEventListener("click", closeCart);
$("checkoutButton").addEventListener("click", openCheckout);
$("closeCheckout").addEventListener("click", closeCheckout);
$("checkoutModal").addEventListener("click", (event) => {
  if (event.target === $("checkoutModal")) closeCheckout();
});
$("checkoutForm").addEventListener("submit", submitCheckout);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeCheckout();
  }
});

// 13. TAMPILKAN DATA SAAT HALAMAN PERTAMA DIBUKA
renderProducts();
renderCart();
