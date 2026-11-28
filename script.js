
const money = n =>
  'Rp' + Number(n).toLocaleString('id-ID');

const starter = [
  {
    id: 1,
    name: 'Buket Mawar Pink',
    price: 125000,
    variants: ['Pink', 'Putih'],
    stock: 20,
    emoji: '🌸'
  },
  {
    id: 2,
    name: 'Mawar Merah',
    price: 150000,
    variants: ['Merah', 'Merah-Putih'],
    stock: 15,
    emoji: '🌹'
  },
  {
    id: 3,
    name: 'Buket Matahari',
    price: 130000,
    variants: ['Kuning', 'Orange'],
    stock: 12,
    emoji: '🌻'
  },
  {
    id: 4,
    name: 'Baby Breath',
    price: 100000,
    variants: ['Putih', 'Pink'],
    stock: 18,
    emoji: '💐'
  },
  {
    id: 5,
    name: 'Buket Mix Flower',
    price: 160000,
    variants: ['Pastel', 'Cerah'],
    stock: 10,
    emoji: '💐'
  }
];

// PENYIMPANAN DATA

let products = JSON.parse(
  localStorage.getItem('amelia_products') || 'null'
) || starter;

let cart = JSON.parse(
  localStorage.getItem('amelia_cart') || '[]'
);

let orders = JSON.parse(
  localStorage.getItem('amelia_orders') || '[]'
);

let currentUser = JSON.parse(
  sessionStorage.getItem('amelia_user') || 'null'
);

function save() {
  localStorage.setItem(
    'amelia_products',
    JSON.stringify(products)
  );

  localStorage.setItem(
    'amelia_cart',
    JSON.stringify(cart)
  );

  localStorage.setItem(
    'amelia_orders',
    JSON.stringify(orders)
  );
}

// NAVIGASI HALAMAN

function showPage(id) {
  if (id === 'admin' &&
      currentUser?.role !== 'admin') {
    alert('Silakan login sebagai admin.');
    id = 'login';
  }

  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  document.getElementById(id).classList.add('active');

  if (id === 'cart') renderCart();
  if (id === 'admin') renderAdmin();
  if (id === 'checkout') renderCheckout();

  window.scrollTo(0, 0);
}

// NAVIGASI AKUN

function updateNav() {
  document.getElementById('cartCount').textContent =
    cart.reduce((a, b) => a + b.qty, 0);

  document.getElementById('accountBtn').textContent =
    currentUser ? currentUser.username : 'Login';
}

// KEAMANAN TAMPILAN TEKS

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

// MENAMPILKAN PRODUK

function productCard(p) {
  return `
    <article class="product-card">

      <div class="flower-pic">
        ${esc(p.emoji)}
      </div>

      <h3>${esc(p.name)}</h3>

      <div class="muted">
        Varian: ${p.variants.map(esc).join(', ')}
      </div>

      <p class="price">
        ${money(p.price)}
      </p>

      <p class="muted">
        Stok: ${p.stock}
      </p>

      <button
        onclick="addCart(${p.id})"
        ${p.stock < 1 ? 'disabled' : ''}>
        ＋ Keranjang
      </button>

    </article>
  `;
}

function renderProducts() {
  const search = document.getElementById('searchBox');

  const q = search
    ? search.value.toLowerCase()
    : '';

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(q)
  );

  document.getElementById('catalogProducts').innerHTML =
    filtered.map(productCard).join('') ||
    '<p class="empty">Produk tidak ditemukan.</p>';

  document.getElementById('homeProducts').innerHTML =
    products.slice(0, 4).map(productCard).join('');
}

// MENAMBAHKAN KERANJANG

function addCart(id) {
  const p = products.find(x => x.id === id);

  if (!p || p.stock < 1) {
    return alert('Stok bunga habis.');
  }

  const c = cart.find(x => x.id === id);

  if (c) {
    if (c.qty >= p.stock) {
      return alert('Jumlah melebihi stok.');
    }

    c.qty++;
  } else {
    cart.push({
      id: id,
      qty: 1,
      variant: p.variants[0]
    });
  }

  save();
  updateNav();

  alert('Bunga berhasil ditambahkan ke keranjang!');
}

// TOTAL KERANJANG

function cartTotal() {
  return cart.reduce((sum, c) => {
    const p = products.find(x => x.id === c.id);

    return sum + (p ? p.price * c.qty : 0);
  }, 0);
}

// MENAMPILKAN KERANJANG

function renderCart() {
  const el = document.getElementById('cartContent');

  if (!cart.length) {
    el.innerHTML = `
      <div class="panel empty">
        <h2>Keranjang masih kosong 🌷</h2>

        <button class="primary"
          onclick="showPage('catalog')">
          Mulai Belanja
        </button>
      </div>
    `;

    return;
  }

  const rows = cart.map(c => {
    const p = products.find(x => x.id === c.id);

    if (!p) return '';

    return `
      <tr>

        <td>
          ${esc(p.emoji)}
          ${esc(p.name)}

          <br>

          <select onchange="setVariant(${p.id}, this.value)">
            ${p.variants.map(v => `
              <option ${v === c.variant ? 'selected' : ''}>
                ${esc(v)}
              </option>
            `).join('')}
          </select>
        </td>

        <td>${money(p.price)}</td>

        <td>
          <div class="qty">
            <button onclick="changeQty(${p.id}, -1)">−</button>

            ${c.qty}

            <button onclick="changeQty(${p.id}, 1)">+</button>
          </div>
        </td>

        <td>${money(p.price * c.qty)}</td>

        <td>
          <button onclick="removeCart(${p.id})">
            🗑
          </button>
        </td>

      </tr>
    `;
  }).join('');

  el.innerHTML = `
    <div class="panel">

      <table class="cart-table">

        <thead>
          <tr>
            <th>Produk</th>
            <th>Harga</th>
            <th>Jumlah</th>
            <th>Subtotal</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>

      </table>

      <div class="total">
        Total Belanja:
        <span class="price">${money(cartTotal())}</span>
      </div>

      <button class="outline"
        onclick="showPage('catalog')">
        ← Lanjut Belanja
      </button>

      <button class="primary"
        onclick="showPage('checkout')">
        Lanjut Checkout →
      </button>

    </div>
  `;
}

// MENGUBAH JUMLAH

function changeQty(id, n) {
  const c = cart.find(x => x.id === id);
  const p = products.find(x => x.id === id);

  if (!c || !p) return;

  c.qty = Math.max(
    1,
    Math.min(p.stock, c.qty + n)
  );

  save();
  renderCart();
  updateNav();
}

// MENGHAPUS KERANJANG

function removeCart(id) {
  cart = cart.filter(c => c.id !== id);

  save();
  renderCart();
  updateNav();
}

// MEMILIH VARIAN

function setVariant(id, variant) {
  const c = cart.find(x => x.id === id);

  if (c) {
    c.variant = variant;
    save();
  }
}

// CHECKOUT

function renderCheckout() {
  document.getElementById('checkoutSummary').innerHTML = `
    <div class="total">
      Total Pembayaran:
      <span class="price">${money(cartTotal())}</span>
    </div>
  `;
}

document.getElementById('checkoutForm')
  .addEventListener('submit', function(e) {

    e.preventDefault();

    if (!cart.length) {
      return alert('Keranjang masih kosong.');
    }

    for (const c of cart) {
      const p = products.find(x => x.id === c.id);

      if (!p || p.stock < c.qty) {
        return alert('Stok bunga tidak mencukupi.');
      }
    }

    const order = {
      id: Date.now(),

      name: document.getElementById('buyerName').value,

      phone: document.getElementById('buyerPhone').value,

      address: document.getElementById('buyerAddress').value,

      payment: document.getElementById('payment').value,

      items: cart.map(c => {
        const p = products.find(x => x.id === c.id);

        return {
          ...c,
          product: p.name,
          price: p.price
        };
      }),

      total: cartTotal(),

      status: 'Menunggu',

      date: new Date().toLocaleString('id-ID')
    };

    cart.forEach(c => {
      products.find(p => p.id === c.id).stock -= c.qty;
    });

    orders.unshift(order);

    cart = [];

    save();
    updateNav();

    this.reset();

    showPage('success');
  });

// LOGIN ADMIN DAN PELANGGAN

document.getElementById('loginForm')
  .addEventListener('submit', function(e) {

    e.preventDefault();

    const role = document.getElementById('loginRole').value;
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value;

    const valid =
      role === 'admin'
        ? username === 'admin' && password === 'amelia123'
        : username === 'pelanggan' && password === 'bunga123';

    if (!valid) {
      return alert('Username atau password salah.');
    }

    currentUser = {
      username: username,
      role: role
    };

    sessionStorage.setItem(
      'amelia_user',
      JSON.stringify(currentUser)
    );

    updateNav();

    if (role === 'admin') {
      showPage('admin');
    } else {
      showPage('catalog');
    }
  });

// LOGOUT

function logout() {
  currentUser = null;

  sessionStorage.removeItem('amelia_user');

  updateNav();

  showPage('home');
}

// FORM PRODUK ADMIN

document.getElementById('productForm')
  .addEventListener('submit', function(e) {

    e.preventDefault();

    if (currentUser?.role !== 'admin') {
      return alert('Khusus admin.');
    }

    const id = Number(document.getElementById('editId').value);

    const data = {
      name: document.getElementById('pName').value.trim(),

      price: Number(document.getElementById('pPrice').value),

      variants: document.getElementById('pVariants')
        .value.split(',')
        .map(x => x.trim())
        .filter(Boolean),

      stock: Number(document.getElementById('pStock').value),

      emoji: document.getElementById('pEmoji').value || '💐'
    };

    if (
      !data.name ||
      !data.variants.length ||
      data.price <= 0 ||
      data.stock < 0
    ) {
      return alert('Periksa kembali data produk.');
    }

    if (id) {
      const product = products.find(p => p.id === id);

      if (product) {
        Object.assign(product, data);
      }
    } else {
      products.push({
        id: Date.now(),
        ...data
      });
    }

    save();

    resetProductForm();
    renderAdmin();
    renderProducts();

    alert('Data produk berhasil disimpan!');
  });

// RESET FORM

function resetProductForm() {
  document.getElementById('productForm').reset();

  document.getElementById('editId').value = '';

  document.getElementById('pStock').value = 10;

  document.getElementById('pEmoji').value = '💐';
}

// EDIT PRODUK

function editProduct(id) {
  if (currentUser?.role !== 'admin') return;

  const p = products.find(x => x.id === id);

  if (!p) return;

  document.getElementById('editId').value = p.id;
  document.getElementById('pName').value = p.name;
  document.getElementById('pPrice').value = p.price;

  document.getElementById('pVariants').value =
    p.variants.join(', ');

  document.getElementById('pStock').value = p.stock;
  document.getElementById('pEmoji').value = p.emoji;

  document.getElementById('productForm')
    .scrollIntoView({ behavior: 'smooth' });
}

// HAPUS PRODUK

function deleteProduct(id) {
  if (currentUser?.role !== 'admin') return;

  if (confirm('Hapus produk ini?')) {

    products = products.filter(p => p.id !== id);

    cart = cart.filter(c => c.id !== id);

    save();

    renderAdmin();
    renderProducts();
    updateNav();
  }
}

// STATUS PESANAN

function updateStatus(id, status) {
  if (currentUser?.role !== 'admin') return;

  const order = orders.find(o => o.id === id);

  if (order) {
    order.status = status;
    save();
    renderAdmin();
  }
}

// DASHBOARD ADMIN

function renderAdmin() {
  if (currentUser?.role !== 'admin') return;

  document.getElementById('statProducts').textContent =
    products.length;

  document.getElementById('statOrders').textContent =
    orders.length;

  document.getElementById('statRevenue').textContent =
    money(orders
      .filter(o => o.status !== 'Dibatalkan')
      .reduce((s, o) => s + o.total, 0));

  document.getElementById('adminProducts').innerHTML = `
    <table class="admin-list">

      <tr>
        <th>Bunga</th>
        <th>Harga</th>
        <th>Varian</th>
        <th>Stok</th>
        <th>Aksi</th>
      </tr>

      ${products.map(p => `
        <tr>
          <td>${esc(p.emoji)} ${esc(p.name)}</td>
          <td>${money(p.price)}</td>
          <td>${p.variants.map(esc).join(', ')}</td>
          <td>${p.stock}</td>

          <td>
            <button class="mini-btn"
              onclick="editProduct(${p.id})">
              Edit
            </button>

            <button class="mini-btn"
              onclick="deleteProduct(${p.id})">
              Hapus
            </button>
          </td>
        </tr>
      `).join('')}

    </table>
  `;

  document.getElementById('adminOrders').innerHTML =
    orders.length
      ? orders.map(o => `
        <div class="panel" style="margin:10px 0">

          <b>${esc(o.name)}</b>
          · ${money(o.total)}

          <p class="muted">
            ${esc(o.date)}
            · ${esc(o.payment)}
            · ${esc(o.status)}
          </p>

          <select onchange="updateStatus(${o.id}, this.value)">
            ${['Menunggu','Diproses','Dikirim','Selesai','Dibatalkan']
              .map(s => `
                <option ${s === o.status ? 'selected' : ''}>
                  ${s}
                </option>
              `).join('')}
          </select>

          <details>
            <summary>Detail Pesanan</summary>

            ${o.items.map(i => `
              ${esc(i.product)}
              (${esc(i.variant)}) × ${i.qty}
            `).join('<br>')}

            <p>
              ${esc(o.address)}
              · ${esc(o.phone)}
            </p>
          </details>

        </div>
      `).join('')
      : '<p class="muted">Belum ada pesanan.</p>';
}

// MENJALANKAN APLIKASI

updateNav();
renderProducts();

if (currentUser?.role === 'admin') {
  showPage('admin');
}
