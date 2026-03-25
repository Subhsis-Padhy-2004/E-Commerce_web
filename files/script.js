/* ============================================================
   ANVAYA — Premium Indian Women's Fashion
   script.js — Core Functionality
   ============================================================ */

'use strict';

/* ── Product Database (Replace with API fetch in production) ── */
const PRODUCTS = [
  {
    id: 1,
    name: "Banarasi Silk Saree",
    category: "saree",
    price: 14999,
    originalPrice: 18999,
    image: "images/products/saree-1.jpg",
    badge: "bestseller",
    description: "Handwoven pure Banarasi silk saree with intricate zari work and traditional motifs.",
    inStock: true
  },
  {
    id: 2,
    name: "Bridal Lehenga Choli",
    category: "lehenga",
    price: 45999,
    originalPrice: 52999,
    image: "images/products/lehenga-1.jpg",
    badge: "new",
    description: "Heavy embroidered bridal lehenga with mirror work and thread embroidery.",
    inStock: true
  },
  {
    id: 3,
    name: "Cotton Printed Kurti",
    category: "kurti",
    price: 2499,
    originalPrice: 3499,
    image: "images/products/kurti-1.jpg",
    badge: "sale",
    description: "Pure cotton hand-block printed kurti with floral patterns. Comfortable and stylish.",
    inStock: true
  },
  {
    id: 4,
    name: "Chanderi Silk Suit Set",
    category: "suit",
    price: 8999,
    originalPrice: 11999,
    image: "images/products/suit-1.jpg",
    badge: "",
    description: "Elegant Chanderi silk suit set with matching dupatta and embroidered yoke.",
    inStock: true
  },
  {
    id: 5,
    name: "Kanjivaram Silk Saree",
    category: "saree",
    price: 22999,
    originalPrice: 27999,
    image: "images/products/saree-2.jpg",
    badge: "bestseller",
    description: "Authentic Kanjivaram silk saree with temple border and peacock motifs.",
    inStock: true
  },
  {
    id: 6,
    name: "Anarkali Suit",
    category: "suit",
    price: 6999,
    originalPrice: 8999,
    image: "images/products/anarkali-1.jpg",
    badge: "new",
    description: "Floor-length Anarkali with heavy bottom flare and gold thread work.",
    inStock: true
  },
  {
    id: 7,
    name: "Organza Lehenga Set",
    category: "lehenga",
    price: 31999,
    originalPrice: 38999,
    image: "images/products/lehenga-2.jpg",
    badge: "",
    description: "Lightweight organza lehenga with floral embroidery, perfect for functions.",
    inStock: true
  },
  {
    id: 8,
    name: "Chikankari Kurti",
    category: "kurti",
    price: 3499,
    originalPrice: 4299,
    image: "images/products/kurti-2.jpg",
    badge: "sale",
    description: "Lucknowi chikankari embroidery on premium georgette fabric.",
    inStock: true
  }
];

/* ── Placeholder Image Colors for each category ── */
const CATEGORY_COLORS = {
  saree:   ['#8B1A2F', '#C4405A'],
  lehenga: ['#4A1942', '#7B3570'],
  kurti:   ['#1A3A4A', '#2E6B8A'],
  suit:    ['#2D4A1A', '#4E8A2E'],
  dupatta: ['#4A3A1A', '#8A6E30']
};

/* ── Cart State ── */
let cart = JSON.parse(localStorage.getItem('anvaya_cart')) || [];

/* ── Utility Functions ── */
const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`;

const saveCart = () => localStorage.setItem('anvaya_cart', JSON.stringify(cart));

const updateCartCount = () => {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'flex' : 'none';
  });
};

const showToast = (message, icon = '✓') => {
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-icon">${icon}</span>${message}`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
};

/* ── Add to Cart ── */
const addToCart = (productId) => {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart();
  updateCartCount();
  showToast(`<strong>${product.name}</strong> added to cart`);

  // Visual feedback on button
  const btns = document.querySelectorAll(`[data-product-id="${productId}"]`);
  btns.forEach(btn => {
    btn.textContent = 'Added ✓';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.classList.remove('added');
    }, 2000);
  });
};

/* ── Build Product Card HTML ── */
const buildProductCard = (product, index = 0) => {
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const badgeHtml = product.badge
    ? `<span class="product-badge ${product.badge}">${product.badge}</span>`
    : '';
  const oldPriceHtml = product.originalPrice && product.originalPrice > product.price
    ? `<span class="product-price-old">${formatPrice(product.originalPrice)}</span>`
    : '';

  /* Generate a gradient SVG placeholder if no real image */
  const colors = CATEGORY_COLORS[product.category] || ['#9B1B30', '#C4405A'];
  const placeholderStyle = `background: linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 100%); display:flex; align-items:center; justify-content:center;`;
  const categoryEmoji = { saree:'🥻', lehenga:'👗', kurti:'👚', suit:'✨', dupatta:'🎀' };

  return `
    <div class="product-card reveal reveal-delay-${(index % 4) + 1}" data-category="${product.category}">
      <div class="product-image">
        <img src="${product.image}"
             alt="${product.name}"
             onerror="this.onerror=null;this.style='${placeholderStyle}';this.alt='';this.insertAdjacentHTML('afterend','<div style=\\'font-size:3rem;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);\\'>${categoryEmoji[product.category] || '✨'}</div>')"
             loading="lazy">
        ${badgeHtml}
        <div class="product-actions">
          <button class="product-action-btn" title="Wishlist" onclick="addToWishlist(${product.id})">♡</button>
          <button class="product-action-btn" title="Quick View" onclick="quickView(${product.id})">⊕</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-pricing">
          <span class="product-price">${formatPrice(product.price)}</span>
          ${oldPriceHtml}
          ${discount > 0 ? `<span style="font-size:0.7rem;color:#1a7a4a;font-weight:600;background:#e8f7f0;padding:2px 8px;border-radius:100px;">-${discount}%</span>` : ''}
        </div>
        <button class="add-to-cart" data-product-id="${product.id}" onclick="addToCart(${product.id})">
          Add to Cart
        </button>
      </div>
    </div>
  `;
};

/* ── Render Products ── */
const renderProducts = (products, containerId) => {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (products.length === 0) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--muted);">
        <div style="font-size:3rem;margin-bottom:16px;">🔍</div>
        <h3 style="font-family:var(--font-display);font-size:1.3rem;color:var(--ink);">No products found</h3>
        <p style="margin-top:8px;font-size:0.9rem;">Try adjusting your filters</p>
      </div>`;
    return;
  }
  container.innerHTML = products.map((p, i) => buildProductCard(p, i)).join('');
  initScrollReveal(); // Re-init reveal for new cards
};

/* ── Navigation ── */
const initNavigation = () => {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  // Sticky scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  }, { passive: true });

  // Hamburger toggle
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu?.classList.toggle('open');
  });

  // Active link highlighting
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
};

/* ── Search ── */
const initSearch = () => {
  const overlay = document.getElementById('search-overlay');
  const input = document.getElementById('search-input');
  const resultsBox = document.getElementById('search-results-overlay');
  const openBtns = document.querySelectorAll('.search-open');
  const closeBtn = document.querySelector('.search-close');

  openBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      overlay?.classList.add('active');
      setTimeout(() => input?.focus(), 200);
    });
  });

  closeBtn?.addEventListener('click', () => {
    overlay?.classList.remove('active');
    if (input) input.value = '';
    if (resultsBox) resultsBox.innerHTML = '';
  });

  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeBtn?.click();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBtn?.click();
  });

  input?.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    if (!resultsBox) return;
    if (query.length < 2) { resultsBox.innerHTML = ''; return; }

    const results = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );

    if (results.length === 0) {
      resultsBox.innerHTML = `<span style="color:rgba(255,255,255,0.4);font-size:0.9rem;">No results for "${query}"</span>`;
      return;
    }

    resultsBox.innerHTML = results.map(p => `
      <div class="search-result-item" onclick="goToShop('${p.category}')">
        ${p.name} <span style="opacity:0.5;font-size:0.75rem;margin-left:6px;">${formatPrice(p.price)}</span>
      </div>
    `).join('');
  });
};

const goToShop = (category) => {
  document.getElementById('search-overlay')?.classList.remove('active');
  window.location.href = `shop.html?category=${category}`;
};

/* ── Shop Page Filters ── */
const initShopFilters = () => {
  const container = document.getElementById('shop-products');
  if (!container) return;

  let filteredProducts = [...PRODUCTS];

  // Read URL params
  const urlParams = new URLSearchParams(window.location.search);
  const urlCategory = urlParams.get('category');
  if (urlCategory) {
    const checkbox = document.querySelector(`input[name="category"][value="${urlCategory}"]`);
    if (checkbox) checkbox.checked = true;
  }

  const applyFilters = () => {
    const checkedCategories = [...document.querySelectorAll('input[name="category"]:checked')].map(el => el.value);
    const maxPrice = parseInt(document.getElementById('price-range')?.value || 100000);
    const sortVal = document.getElementById('sort-select')?.value || 'default';

    filteredProducts = PRODUCTS.filter(p => {
      const catMatch = checkedCategories.length === 0 || checkedCategories.includes(p.category);
      const priceMatch = p.price <= maxPrice;
      return catMatch && priceMatch;
    });

    // Sorting
    switch (sortVal) {
      case 'price-asc':  filteredProducts.sort((a, b) => a.price - b.price); break;
      case 'price-desc': filteredProducts.sort((a, b) => b.price - a.price); break;
      case 'name-asc':   filteredProducts.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'newest':     filteredProducts.sort((a, b) => b.id - a.id); break;
    }

    const countEl = document.getElementById('product-count');
    if (countEl) countEl.textContent = `${filteredProducts.length} Products`;
    renderProducts(filteredProducts, 'shop-products');
  };

  // Attach filter listeners
  document.querySelectorAll('input[name="category"]').forEach(cb => {
    cb.addEventListener('change', applyFilters);
  });
  document.getElementById('price-range')?.addEventListener('input', (e) => {
    const display = document.getElementById('price-max-display');
    if (display) display.textContent = formatPrice(parseInt(e.target.value));
    applyFilters();
  });
  document.getElementById('sort-select')?.addEventListener('change', applyFilters);

  applyFilters(); // Initial render
};

/* ── Cart Page ── */
const renderCart = () => {
  const container = document.getElementById('cart-items');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🛍️</div>
        <h3>Your cart is empty</h3>
        <p style="margin-bottom:28px;font-size:0.9rem;">Explore our collection and add pieces you love</p>
        <a href="shop.html" class="btn btn-primary">Continue Shopping</a>
      </div>`;
    updateCartSummary();
    return;
  }

  const itemsHtml = `
    <div class="cart-table-header">
      <span>Product</span>
      <span>Price</span>
      <span>Quantity</span>
      <span>Total</span>
      <span></span>
    </div>
    ${cart.map(item => {
      const colors = CATEGORY_COLORS[item.category] || ['#9B1B30', '#C4405A'];
      return `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-info">
          <img class="cart-item-img" src="${item.image}"
               alt="${item.name}"
               onerror="this.style='background:linear-gradient(135deg,${colors[0]},${colors[1]});';this.src=''">
          <div>
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-meta">${item.category.charAt(0).toUpperCase() + item.category.slice(1)}</div>
          </div>
        </div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
        <div class="qty-control">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
          <input class="qty-input" type="number" value="${item.quantity}" min="1"
                 onchange="setQty(${item.id}, this.value)">
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>
        <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove">✕</button>
      </div>`;
    }).join('')}`;

  container.innerHTML = itemsHtml;
  updateCartSummary();
};

const updateQty = (id, delta) => {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity = Math.max(1, item.quantity + delta);
  saveCart();
  updateCartCount();
  renderCart();
};

const setQty = (id, val) => {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity = Math.max(1, parseInt(val) || 1);
  saveCart();
  updateCartCount();
  renderCart();
};

const removeFromCart = (id) => {
  const item = cart.find(i => i.id === id);
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartCount();
  renderCart();
  if (item) showToast(`${item.name} removed from cart`, '×');
};

const updateCartSummary = () => {
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal > 5000 ? 0 : 199;
  const total = subtotal + shipping;

  const el = (id) => document.getElementById(id);
  if (el('cart-subtotal'))  el('cart-subtotal').textContent  = formatPrice(subtotal);
  if (el('cart-shipping'))  el('cart-shipping').textContent  = shipping === 0 ? 'FREE' : formatPrice(shipping);
  if (el('cart-total'))     el('cart-total').textContent     = formatPrice(total);
  if (el('item-count'))     el('item-count').textContent     = cart.reduce((s, i) => s + i.quantity, 0);
};

/* ── Wishlist (basic) ── */
const addToWishlist = (id) => {
  const product = PRODUCTS.find(p => p.id === id);
  showToast(`${product?.name || 'Item'} added to wishlist`, '♥');
};

/* ── Quick View (placeholder) ── */
const quickView = (id) => {
  const product = PRODUCTS.find(p => p.id === id);
  showToast(`Quick View: ${product?.name}`, '⊕');
};

/* ── Scroll Reveal ── */
const initScrollReveal = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
};

/* ── Newsletter ── */
const initNewsletter = () => {
  const form = document.querySelector('.nl-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (input?.value) {
      showToast('Thank you for subscribing! 🎉', '✉');
      input.value = '';
    }
  });
};

/* ── Contact Form ── */
const initContactForm = () => {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    btn.textContent = 'Sending...';
    btn.disabled = true;
    setTimeout(() => {
      form.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
      if (success) success.classList.add('show');
      showToast("Message sent successfully!", '✓');
      setTimeout(() => success?.classList.remove('show'), 5000);
    }, 1500);
  });
};

/* ── Coupon Code ── */
const applyCoupon = () => {
  const input = document.getElementById('coupon-input');
  const code = input?.value.trim().toUpperCase();
  const validCoupons = { 'ANVAYA10': 10, 'WELCOME15': 15, 'SAVE20': 20 };

  if (validCoupons[code]) {
    showToast(`Coupon applied! ${validCoupons[code]}% off 🎉`, '🏷');
    if (input) input.value = '';
  } else {
    showToast('Invalid coupon code', '✕');
  }
};

/* ── Razorpay Checkout ── */
const initiateCheckout = () => {
  if (cart.length === 0) {
    showToast('Your cart is empty', '⚠');
    return;
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal > 5000 ? 0 : 199;
  const total = (subtotal + shipping) * 100; // Razorpay expects paise

  /* ── RAZORPAY INTEGRATION ──
     1. Add this script to your HTML: <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
     2. Get your Razorpay Key ID from dashboard.razorpay.com
     3. Replace 'YOUR_RAZORPAY_KEY' below with your actual Key ID
     4. Create an order on your backend and pass the order_id here
  */

  const options = {
    key: 'YOUR_RAZORPAY_KEY',   // 👈 Replace with your Razorpay Key ID
    amount: total,
    currency: 'INR',
    name: 'Anvaya',
    description: 'Traditional Indian Clothing',
    image: 'images/logo.png',
    // order_id: 'order_xxxx',  // 👈 Generate from backend
    prefill: {
      name: '',
      email: '',
      contact: ''
    },
    theme: { color: '#9B1B30' },
    handler: function(response) {
      showToast('Payment successful! Order placed 🎉', '✓');
      cart = [];
      saveCart();
      updateCartCount();
      renderCart();
      // Redirect to success page or show order confirmation
      setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    },
    modal: {
      ondismiss: function() {
        showToast('Payment cancelled', '×');
      }
    }
  };

  /* Uncomment when Razorpay script is loaded:
  const rzp = new Razorpay(options);
  rzp.open();
  */

  // Demo mode (remove in production)
  showToast('Demo: Razorpay would open here. Add your key to enable.', '💳');
};

/* ── Featured Products on Homepage ── */
const renderFeaturedProducts = () => {
  const container = document.getElementById('featured-products');
  if (!container) return;
  const featured = PRODUCTS.slice(0, 4);
  container.innerHTML = featured.map((p, i) => buildProductCard(p, i)).join('');
  initScrollReveal();
};

/* ── Category placeholders on homepage ── */
const CATEGORIES_DATA = [
  { name: 'Saree',    slug: 'saree',   count: 48, emoji: '🥻', color: '#8B1A2F' },
  { name: 'Lehenga',  slug: 'lehenga', count: 36, emoji: '👗', color: '#4A1942' },
  { name: 'Kurti',    slug: 'kurti',   count: 72, emoji: '👚', color: '#1A3A4A' },
  { name: 'Suit Set', slug: 'suit',    count: 55, emoji: '✨', color: '#2D4A1A' },
  { name: 'Dupatta',  slug: 'dupatta', count: 24, emoji: '🎀', color: '#4A3A1A' }
];

const renderCategories = () => {
  const container = document.getElementById('categories-grid');
  if (!container) return;
  container.innerHTML = CATEGORIES_DATA.map((cat, i) => `
    <a href="shop.html?category=${cat.slug}" class="category-card reveal reveal-delay-${i + 1}">
      <div class="cat-img"
           style="background:linear-gradient(160deg,${cat.color} 0%,${cat.color}aa 100%);
                  width:100%;height:100%;display:flex;align-items:center;justify-content:center;
                  font-size:4rem;">
        ${cat.emoji}
      </div>
      <div class="cat-overlay">
        <div class="cat-name">${cat.name}</div>
        <div class="cat-count">${cat.count} styles</div>
      </div>
      <div class="cat-arrow">→</div>
    </a>
  `).join('');
  initScrollReveal();
};

/* ── Counter Animation ── */
const animateCounters = () => {
  document.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.getAttribute('data-target') || el.textContent);
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current).toLocaleString('en-IN') + (el.getAttribute('data-suffix') || '');
    }, 16);
  });
};

/* ── Marquee (auto-duplicate) ── */
const initMarquee = () => {
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  const clone = track.innerHTML;
  track.innerHTML += clone; // Duplicate for seamless loop
};

/* ── Init on DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSearch();
  initScrollReveal();
  initNewsletter();
  initContactForm();
  renderFeaturedProducts();
  renderCategories();
  initShopFilters();
  initMarquee();
  updateCartCount();
  renderCart();

  // Intersection observer for counters
  const statsSection = document.querySelector('.hero-stats');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { animateCounters(); observer.disconnect(); }
    });
    observer.observe(statsSection);
  }
});

/* ── Expose globals ── */
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQty = updateQty;
window.setQty = setQty;
window.addToWishlist = addToWishlist;
window.quickView = quickView;
window.applyCoupon = applyCoupon;
window.initiateCheckout = initiateCheckout;
window.goToShop = goToShop;
