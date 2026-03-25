# 🥻 ANVAYA — Complete Developer Guide
## Premium Indian Women's Fashion E-Commerce Website

---

## 📁 FILE STRUCTURE

```
/website
├── index.html          ← Homepage
├── shop.html           ← Shop/Products page
├── cart.html           ← Shopping cart
├── contact.html        ← Contact page
│
├── css/
│   └── style.css       ← All styles (luxury cherry red theme)
│
├── js/
│   └── script.js       ← All functionality (cart, search, filters)
│
├── images/
│   ├── logo.png
│   └── products/
│       ├── saree-1.jpg
│       ├── saree-2.jpg
│       ├── lehenga-1.jpg
│       ├── lehenga-2.jpg
│       ├── kurti-1.jpg
│       ├── kurti-2.jpg
│       ├── anarkali-1.jpg
│       └── suit-1.jpg
│
└── DEVELOPER_GUIDE.md  ← This file
```

---

## 🛒 HOW TO ADD / UPDATE / DELETE PRODUCTS (Current: Static JS)

### ✅ Add a New Product
Open `js/script.js` and find the `PRODUCTS` array at the top. Add a new object:

```javascript
{
  id: 9,                              // Unique number (increment)
  name: "Patola Silk Saree",          // Product name
  category: "saree",                  // saree | lehenga | kurti | suit | dupatta
  price: 18999,                       // Selling price in ₹
  originalPrice: 24999,               // MRP (for strikethrough display)
  image: "images/products/saree-3.jpg", // Path to image
  badge: "new",                       // "" | "new" | "sale" | "bestseller"
  description: "Pure Patola silk saree with double ikat weaving from Patan, Gujarat.",
  inStock: true
}
```

### ✏️ Update a Price
Find the product by its `id` in the `PRODUCTS` array and change the `price` value.

### 🗑️ Delete a Product
Remove the entire `{ ... }` object block for that product from the `PRODUCTS` array.

### 📸 Product Image Guidelines
- **Recommended size:** 800×1067px (3:4 ratio)
- **Format:** WebP (first choice), then JPG
- **Max file size:** Under 200KB (use TinyPNG.com to compress)
- **Storage path:** `/website/images/products/`
- **Naming convention:** `category-number.jpg` (e.g., `saree-3.jpg`, `lehenga-3.jpg`)
- If an image is missing, the code automatically shows a coloured gradient placeholder with the category emoji — no broken images.

---

## 🗄️ DATABASE SETUP (Dynamic Products)

### OPTION A — MySQL (Traditional Web Hosting)

**Step 1: Create the database**
```sql
CREATE DATABASE anvaya_db;
USE anvaya_db;
```

**Step 2: Create the products table**
```sql
CREATE TABLE products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200)   NOT NULL,
  category    ENUM('saree','lehenga','kurti','suit','dupatta') NOT NULL,
  price       DECIMAL(10,2)  NOT NULL,
  original_price DECIMAL(10,2),
  image_url   VARCHAR(500),
  badge       VARCHAR(50)    DEFAULT '',
  description TEXT,
  in_stock    BOOLEAN        DEFAULT TRUE,
  created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);
```

**Step 3: Insert a product**
```sql
INSERT INTO products (name, category, price, original_price, image_url, badge, description)
VALUES (
  'Banarasi Silk Saree',
  'saree',
  14999.00,
  18999.00,
  'images/products/saree-1.jpg',
  'bestseller',
  'Handwoven pure Banarasi silk saree with intricate zari work.'
);
```

**Step 4: Create PHP API endpoint** — `api/products.php`
```php
<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$conn = new mysqli('localhost', 'root', 'YOUR_PASSWORD', 'anvaya_db');
if ($conn->connect_error) die(json_encode(['error' => 'Connection failed']));

$category = $_GET['category'] ?? '';
$sql = $category
  ? "SELECT * FROM products WHERE in_stock=1 AND category='$category' ORDER BY id DESC"
  : "SELECT * FROM products WHERE in_stock=1 ORDER BY id DESC";

$result = $conn->query($sql);
$products = [];
while ($row = $result->fetch_assoc()) {
  $products[] = $row;
}
echo json_encode($products);
$conn->close();
?>
```

**Step 5: Fetch products in `script.js`** — replace the static PRODUCTS array loading:
```javascript
// Replace the static PRODUCTS array loading with:
async function loadProducts() {
  const res = await fetch('api/products.php');
  const products = await res.json();
  renderProducts(products, 'shop-products');
}
// Call it on page load
document.addEventListener('DOMContentLoaded', loadProducts);
```

---

### OPTION B — Firebase Firestore (No-server, easiest)

**Step 1:** Go to https://console.firebase.google.com → Create project → Add Web app

**Step 2:** Enable Firestore Database (Start in test mode for development)

**Step 3:** Add Firebase SDK to each HTML file (before `</body>`):
```html
<script type="module">
  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.x.x/firebase-app.js";
  import { getFirestore, collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.x.x/firebase-firestore.js";

  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    // ... rest of your config
  };

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  // Load all products
  async function loadProducts() {
    const querySnapshot = await getDocs(collection(db, "products"));
    const products = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderProducts(products, 'shop-products');
  }

  // Add a product (from admin panel)
  async function addProduct(productData) {
    await addDoc(collection(db, "products"), productData);
  }

  document.addEventListener('DOMContentLoaded', loadProducts);
</script>
```

**Step 4: Firestore document structure** (each product document):
```json
{
  "name": "Banarasi Silk Saree",
  "category": "saree",
  "price": 14999,
  "originalPrice": 18999,
  "imageUrl": "https://your-storage.com/saree-1.jpg",
  "badge": "bestseller",
  "description": "Handwoven pure Banarasi silk...",
  "inStock": true,
  "createdAt": "timestamp"
}
```

**Image Storage with Firebase:** Use Firebase Storage to upload product images:
```javascript
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
const storage = getStorage();
const storageRef = ref(storage, `products/${file.name}`);
await uploadBytes(storageRef, file);
const url = await getDownloadURL(storageRef);
```

---

### OPTION C — MongoDB + Node.js (Full-stack)

**Step 1: Install dependencies**
```bash
npm init -y
npm install express mongoose cors dotenv
```

**Step 2: Product Schema** — `models/Product.js`
```javascript
const mongoose = require('mongoose');
const ProductSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  category:      { type: String, enum: ['saree','lehenga','kurti','suit','dupatta'] },
  price:         { type: Number, required: true },
  originalPrice: Number,
  imageUrl:      String,
  badge:         { type: String, default: '' },
  description:   String,
  inStock:       { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Product', ProductSchema);
```

**Step 3: API Routes** — `server.js`
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Product = require('./models/Product');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve your HTML files

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/anvaya');

// Get all products (with optional category filter)
app.get('/api/products', async (req, res) => {
  const filter = req.query.category ? { category: req.query.category, inStock: true } : { inStock: true };
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
});

// Add a product (for admin)
app.post('/api/products', async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

// Update product
app.put('/api/products/:id', async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(product);
});

// Delete product
app.delete('/api/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

app.listen(3000, () => console.log('Anvaya server running on http://localhost:3000'));
```

**Step 4: Start server**
```bash
node server.js
```

---

## 💳 PAYMENT INTEGRATION

### Razorpay (Recommended for India — most popular)

**Step 1:** Create account at https://dashboard.razorpay.com
→ Test mode is free and available immediately.

**Step 2:** Add script to `cart.html` (before `</body>`):
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

**Step 3:** Backend — Create Order (Node.js example):
```javascript
const Razorpay = require('razorpay');
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

app.post('/api/create-order', async (req, res) => {
  const { amount } = req.body; // amount in paise (₹1 = 100 paise)
  const order = await razorpay.orders.create({
    amount: amount,
    currency: 'INR',
    receipt: `anvaya_${Date.now()}`,
  });
  res.json(order);
});
```

**Step 4:** Frontend — Open Razorpay checkout:
```javascript
// In js/script.js — replace the initiateCheckout function:
async function initiateCheckout() {
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = (subtotal + (subtotal > 5000 ? 0 : 199)) * 100; // Convert to paise

  // Create order on backend
  const orderRes = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: total })
  });
  const order = await orderRes.json();

  // Open Razorpay modal
  const rzp = new Razorpay({
    key: 'rzp_live_YOUR_KEY_ID',    // ← Your live key from dashboard
    amount: order.amount,
    currency: 'INR',
    name: 'Anvaya',
    description: 'Indian Fashion',
    image: 'images/logo.png',
    order_id: order.id,
    prefill: { name: '', email: '', contact: '' },
    theme: { color: '#9B1B30' },
    handler: function(response) {
      // Verify payment on backend
      verifyPayment(response);
    }
  });
  rzp.open();
}
```

**Step 5:** Verify payment on backend (important for security):
```javascript
app.post('/api/verify-payment', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const crypto = require('crypto');
  const generated_signature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + '|' + razorpay_payment_id)
    .digest('hex');

  if (generated_signature === razorpay_signature) {
    // Payment verified — save order to DB
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false });
  }
});
```

---

### UPI / PhonePe / Google Pay
UPI payments are automatically handled by Razorpay — when you open the Razorpay modal, customers see UPI, PhonePe, Google Pay, Paytm options by default. No additional code needed.

For direct UPI link (simple redirect):
```javascript
const upiLink = `upi://pay?pa=your_upi_id@bank&pn=Anvaya&am=${total}&cu=INR&tn=Order`;
window.location.href = upiLink; // Opens UPI app on mobile
```

---

### Stripe (For international payments)

**Add to HTML:**
```html
<script src="https://js.stripe.com/v3/"></script>
```

**Frontend:**
```javascript
const stripe = Stripe('pk_live_YOUR_PUBLISHABLE_KEY');

// Create PaymentIntent on backend, then:
const { error } = await stripe.confirmCardPayment(clientSecret, {
  payment_method: { card: cardElement }
});
```

**Backend (Node.js):**
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
app.post('/api/stripe-payment', async (req, res) => {
  const { amount } = req.body;
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount,
    currency: 'inr', // Stripe uses lowercase
  });
  res.json({ clientSecret: paymentIntent.client_secret });
});
```

---

## ⚡ PERFORMANCE OPTIMIZATION

### Image Optimization
```bash
# Install ImageMagick (command line)
# Resize to max 800px width and convert to WebP:
convert input.jpg -resize 800x -quality 82 output.webp

# Or use online tools:
# → TinyPNG.com (free, compress PNG/JPG)
# → Squoosh.app (Google's free image optimizer)
# → Cloudinary (automatic image optimization CDN)
```

**In HTML, always use:**
```html
<img src="image.webp"
     alt="Banarasi Silk Saree"
     loading="lazy"         <!-- Don't load until near viewport -->
     decoding="async"       <!-- Don't block rendering -->
     width="800"
     height="1067">         <!-- Prevents layout shift -->
```

### CDN Setup (Cloudflare — Free Tier)
1. Sign up at cloudflare.com
2. Add your domain
3. Change nameservers at your domain registrar
4. Enable "Auto Minify" for HTML/CSS/JS
5. Enable "Rocket Loader" for JS
6. Enable caching rules: cache static assets for 30 days
7. Enable Image Optimization (Cloudflare Polish)

**Estimated improvement:** 40-70% faster load times globally.

### Cloudinary for Product Images (Free up to 25GB)
```javascript
// Upload image to Cloudinary:
// URL format for auto-optimization:
const imageUrl = `https://res.cloudinary.com/YOUR_CLOUD/image/upload/w_800,f_auto,q_auto/products/saree-1`;
// f_auto = serves WebP to Chrome, AVIF to newer browsers
// q_auto = automatic quality optimization
// w_800  = resize to 800px width
```

### Caching Headers (if using Node.js)
```javascript
// Serve static files with 30-day cache:
app.use(express.static('public', {
  maxAge: '30d',
  etag: true,
}));
```

### Critical CSS (Inline above-fold styles)
For maximum speed, move the hero/nav CSS into a `<style>` block in `<head>`, and load the rest async:
```html
<style>/* paste critical nav + hero CSS here */</style>
<link rel="preload" href="css/style.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
```

---

## 🚦 HANDLING HIGH TRAFFIC

### For Small-Medium Traffic (up to 10,000 visits/day)
- **Hosting:** Hostinger Business / SiteGround / Cloudways (₹250–₹800/month)
- **Use Cloudflare CDN** (free) to cache pages and reduce server load
- **Enable Gzip compression** on your server

### For High Traffic (10,000–1,00,000 visits/day)
```
Architecture:
[Cloudflare CDN] → [Load Balancer]
                        ↓
              [App Server 1] [App Server 2]  ← Auto-scaling EC2/DigitalOcean
                        ↓
              [Redis Cache]  ← Cache product lists
                        ↓
              [MySQL / MongoDB Database]
```

**Redis caching example (Node.js):**
```javascript
const redis = require('redis');
const client = redis.createClient();

app.get('/api/products', async (req, res) => {
  const cached = await client.get('products:all');
  if (cached) return res.json(JSON.parse(cached));

  const products = await Product.find({ inStock: true });
  await client.setEx('products:all', 300, JSON.stringify(products)); // Cache 5 min
  res.json(products);
});
```

### For Very High Traffic (E-Commerce Scale)
- **Migrate to:** AWS / Google Cloud with auto-scaling
- **Database:** Amazon RDS (MySQL) or MongoDB Atlas M10+
- **CDN:** Cloudflare Pro or AWS CloudFront
- **Images:** Store on S3 + CloudFront CDN
- **Consider:** Vercel / Netlify for the frontend (free tier handles millions of requests)

---

## 🔒 SECURITY CHECKLIST

- [ ] Never store Razorpay secret key in frontend code
- [ ] Use environment variables (`.env` file) for all API keys
- [ ] Add `.env` to `.gitignore`
- [ ] Validate all form inputs on the backend
- [ ] Use HTTPS (free via Cloudflare or Let's Encrypt)
- [ ] Set up CSP headers to prevent XSS
- [ ] Rate-limit your API endpoints
- [ ] Verify Razorpay payment signature on backend

---

## 🎨 BRAND CUSTOMIZATION

To change the primary color from Cherry Red to any other color:

1. Open `css/style.css`
2. Find the `:root` section at the top
3. Update these variables:
```css
:root {
  --cherry:        #9B1B30;   ← Change this to your color (e.g., #1a237e for navy)
  --cherry-dark:   #6D0E1F;   ← Darker shade of your color
  --cherry-light:  #C4405A;   ← Lighter shade of your color
  --gold:          #C9A84C;   ← Accent color
}
```

---

## 📱 WHATSAPP BUSINESS INTEGRATION

Add a floating WhatsApp button (paste before `</body>` in all HTML files):

```html
<a href="https://wa.me/919876543210?text=Hi!%20I'm%20interested%20in%20your%20collection."
   target="_blank" rel="noopener"
   style="position:fixed;bottom:28px;left:28px;z-index:999;
          width:54px;height:54px;background:#25D366;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 4px 20px rgba(37,211,102,0.4);
          transition:transform 0.2s;"
   onmouseover="this.style.transform='scale(1.1)'"
   onmouseout="this.style.transform='scale(1)'"
   title="Chat on WhatsApp">
  <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
  </svg>
</a>
```

---

## 🚀 QUICK LAUNCH CHECKLIST

- [ ] Replace placeholder text with your brand name
- [ ] Add real product photos to `/images/products/`
- [ ] Update product data in `PRODUCTS` array in `script.js`
- [ ] Update contact info (address, phone, email)
- [ ] Set up Razorpay account and add your Key ID
- [ ] Update social media links in footer
- [ ] Add Google Analytics tracking code
- [ ] Set up a custom domain
- [ ] Enable HTTPS (SSL certificate)
- [ ] Test on mobile devices
- [ ] Submit sitemap to Google Search Console

---

*Built with ♥ for Indian artisans and their craft*
