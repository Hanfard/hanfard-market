// 1. Data produk: ubah atau tambahkan produk di dalam array ini.
const products = [
  { id: 1, name: "Canva Social Media Kit", category: "Template Canva", price: 25000, desc: "Template konten media sosial yang mudah diedit.", cover: "pink", label: "BEST SELLER", art: "Social Media Kit" },
  { id: 2, name: "E-book Belajar Produktif", category: "E-book", price: 18000, desc: "Panduan membangun kebiasaan belajar yang konsisten.", cover: "blue", label: "E-BOOK", art: "Productive Life" },
  { id: 3, name: "Minimalist Presentation", category: "Template PPT", price: 30000, desc: "Template presentasi minimalis untuk tugas dan bisnis.", cover: "lilac", label: "PRESENTATION", art: "Make It Clear" },
  { id: 4, name: "Student Digital Planner", category: "Planner", price: 22000, desc: "Planner digital untuk mengatur jadwal dan target.", cover: "mint", label: "PLANNER", art: "Plan Your Day" },
  { id: 5, name: "Canva CV & Portfolio", category: "Template Canva", price: 20000, desc: "Template CV dan portofolio yang rapi.", cover: "yellow", label: "CAREER", art: "Your Next Step" },
  { id: 6, name: "E-book Dasar Desain", category: "E-book", price: 15000, desc: "Pengenalan prinsip desain untuk pemula.", cover: "peach", label: "LEARN", art: "Design Basics" },
  { id: 7, name: "Business Pitch Deck", category: "Template PPT", price: 35000, desc: "Slide presentasi ide bisnis yang siap dikustomisasi.", cover: "blue", label: "BUSINESS", art: "Pitch Your Idea" },
  { id: 8, name: "Monthly Budget Planner", category: "Planner", price: 17000, desc: "Template pencatatan anggaran bulanan.", cover: "lilac", label: "FINANCE", art: "Manage Money" }
];

// 2. Ambil keranjang yang tersimpan di browser.
let cart = JSON.parse(localStorage.getItem("hm_cart") || "{}");

// 3. Format angka menjadi Rupiah.
function rupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0
  }).format(amount);
}

// 4. Simpan keranjang dan perbarui jumlah produk di ikon keranjang.
function saveCart() {
  localStorage.setItem("hm_cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

// 5. Tampilkan produk berdasarkan pencarian dan kategori.
function renderProducts() {
  const keyword = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("category").value;
  const filtered = products.filter(product => {
    const matchesCategory = category === "Semua" || product.category === category;
    const matchesKeyword = product.name.toLowerCase().includes(keyword) || product.desc.toLowerCase().includes(keyword);
    return matchesCategory && matchesKeyword;
  });

  const container = document.getElementById("products");
  if (filtered.length === 0) {
    container.innerHTML = '<p class="empty">Produk tidak ditemukan.</p>';
    return;
  }

  container.innerHTML = filtered.map(product => `
    <article class="product">
      <div class="cover ${product.cover}">
        <small>${product.label}</small><strong>${product.art}</strong>
      </div>
      <div class="product-info">
        <span class="tag">${product.category}</span>
        <h3>${product.name}</h3>
        <p>${product.desc}</p>
        <div class="product-bottom">
          <span class="price">${rupiah(product.price)}</span>
          <button class="add" onclick="addToCart(${product.id})">+ Tambah</button>
        </div>
      </div>
    </article>
  `).join("");
}

// 6. Tambahkan produk ke keranjang.
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

function getTotal() {
  return Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    return sum + (product ? product.price * quantity : 0);
  }, 0);
}

// 7. Tampilkan isi keranjang.
function openCart() {
  renderCart();
  showModal("cartModal");
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const container = document.getElementById("cartItems");
  const checkoutButton = document.getElementById("checkoutBtn");

  if (entries.length === 0) {
    container.innerHTML = '<p class="empty">Keranjang masih kosong.</p>';
    checkoutButton.disabled = true;
  } else {
    checkoutButton.disabled = false;
    container.innerHTML = entries.map(([id, quantity]) => {
      const product = products.find(item => item.id === Number(id));
      return `
        <div class="cart-line">
          <div><strong>${product.name}</strong><small>${rupiah(product.price)} per item</small></div>
          <div class="quantity">
            <button onclick="changeQuantity(${id}, -1)">−</button>
            <span>${quantity}</span>
            <button onclick="changeQuantity(${id}, 1)">+</button>
          </div>
        </div>`;
    }).join("");
  }
  document.getElementById("cartTotal").textContent = rupiah(getTotal());
}

function changeQuantity(id, change) {
  cart[id] = (cart[id] || 0) + change;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

// 8. Fungsi untuk membuka dan menutup modal.
function showModal(id) { document.getElementById(id).classList.add("show"); }
function closeModal(id) { document.getElementById(id).classList.remove("show"); }
function backdropClose(event, id) {
  if (event.target.id === id) closeModal(id);
}

function openCheckout() {
  if (getTotal() === 0) return;
  closeModal("cartModal");
  showModal("checkoutModal");
}

// 9. Tampilkan catatan sesuai metode pembayaran yang dipilih.
document.getElementById("paymentMethod").addEventListener("change", event => {
  const note = document.getElementById("paymentNote");
  note.textContent = event.target.value === "QRIS"
    ? "QRIS belum terhubung. Admin harus memberikan QRIS resmi untuk pembayaran."
    : "Informasi rekening resmi akan diberikan admin setelah pesanan diperiksa.";
});

// 10. Buat pesanan demonstrasi dan simpan di browser.
document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.target);
  const order = {
    number: "HM-" + Date.now().toString().slice(-8),
    date: new Date().toISOString(),
    customer: form.get("name"),
    email: form.get("email"),
    payment: form.get("payment"),
    items: Object.entries(cart).map(([id, quantity]) => ({
      product: products.find(item => item.id === Number(id)).name,
      quantity
    })),
    total: getTotal(),
    status: "Menunggu konfirmasi pembayaran"
  };

  const orders = JSON.parse(localStorage.getItem("hm_orders") || "[]");
  orders.push(order);
  localStorage.setItem("hm_orders", JSON.stringify(orders));

  document.getElementById("successText").textContent =
    `Nomor pesanan ${order.number}. Total ${rupiah(order.total)}. Pesanan tersimpan di browser ini.`;
  document.getElementById("successPayment").textContent = order.payment === "QRIS"
    ? "QRIS belum terintegrasi. Hubungi admin untuk instruksi pembayaran resmi."
    : "Transfer bank dipilih. Hubungi admin untuk mendapatkan rekening resmi.";

  cart = {};
  saveCart();
  event.target.reset();
  closeModal("checkoutModal");
  showModal("successModal");
});

// 11. Jalankan fungsi awal saat halaman selesai dimuat.
document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
updateCartCount();
