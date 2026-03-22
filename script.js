// --- 1. DATA STORAGE & STATE ---
let cart = JSON.parse(localStorage.getItem('PROTECH_CART')) || [];

const products = [
     { id: 5, name: "AirPods Max", brand: "APPLE", price: 799.00, image: "images/1234.webp", rating: "4.9" },
    { id: 1, name: "Coffee Machine", brand: "SMEG", price: 985.99, image: "images/cot.png", rating: "5.0" },
    { id: 2, name: "iPhone 16 Pro 128GB", brand: "APPLE", price: 1130.00, image: "images/16pro.png", rating: "4.8" },
    { id: 3, name: "Microwave Oven", brand: "SMEG", price: 129.00, image: "images/mic.png", rating: "4.9" },
    { id: 4, name: "Electric Kettle", brand: "SMEG", price: 141.99, image: "images/kett.png", rating: "5.0" }
   
];

// --- 2. CORE UTILITY FUNCTIONS ---

function updateCartUI() {
    const cartBadge = document.getElementById('cart-count');
    if (cartBadge) {
        cartBadge.innerText = cart.length;
        cartBadge.classList.add('bump');
        setTimeout(() => cartBadge.classList.remove('bump'), 300);
    }
    localStorage.setItem('PROTECH_CART', JSON.stringify(cart));
}

// Global Add to Cart Function
window.addToCart = function(id) {
    const productData = products.find(p => p.id === id);
    if (productData) {
        // Create a unique instance for the cart
        const cartItem = { ...productData, cartId: Date.now() };
        cart.push(cartItem);
        updateCartUI();
        // Optional: renderCart if on cart page
        if (document.getElementById('cart-list')) renderCart();
    }
};

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    updateCartUI();
    renderCart();
};
// --- 2. RENDERING ENGINES ---

// For Catalog Grid - Updated to include Click-to-View functionality
function renderProducts(productsToDisplay = products) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = productsToDisplay.map(product => `
    <div class="product-card-v2">
        <div class="card-img-container" onclick="viewProduct(${product.id})" style="cursor: pointer;">
            <!-- Badge removed for a cleaner look -->
            <button class="wishlist-heart" onclick="event.stopPropagation();">
                <i class="far fa-heart"></i>
            </button>
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="card-info-v2">
            <div class="brand-row">
                <span>${product.brand}</span>
                <span class="rating"><i class="fas fa-star"></i> ${product.rating}</span>
            </div>
            <div class="price-row-v2">
                <span class="current">$${product.price.toFixed(2)}</span>
                <span class="old">$${(product.price * 1.15).toFixed(0)}.00</span>
            </div>
            <p class="item-name-v2" onclick="viewProduct(${product.id})" style="cursor: pointer;">
                ${product.name}
            </p>
            <button class="btn-add-cart-v2" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    </div>
`).join('');
}

// --- NEW: PRODUCT DETAILS LOGIC ---

// 1. Saves product to memory and redirects
window.viewProduct = function(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        localStorage.setItem('SELECTED_PRODUCT', JSON.stringify(product));
        window.location.href = 'product-details.html';
    }
};

// 2. Loads the data onto the product-details.html page
function loadProductDetails() {
    const data = JSON.parse(localStorage.getItem('SELECTED_PRODUCT'));
    // Only run if we are on the details page
    if (!data || !document.getElementById('p-product-name')) return;

    document.getElementById('p-product-name').innerText = data.name;
    document.getElementById('p-brand-name').innerText = data.brand;
    document.getElementById('p-price').innerText = `$${data.price.toFixed(2)}`;
    document.getElementById('p-rating').innerText = data.rating;
    document.getElementById('main-product-img').src = data.image;
    
    // Set page title dynamically
    document.title = `Protech | ${data.name}`;
}

// 3. Special Add to Cart for the detail page
window.addCurrentToCart = function() {
    const data = JSON.parse(localStorage.getItem('SELECTED_PRODUCT'));
    if (data) {
        addToCart(data.id);
        alert('Added to cart!');
    }
};

// --- 5. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    handleNavigationHighlight();
    updateCartUI();
    
    // Check which page we are on and run the right code
    if (document.getElementById('product-grid')) {
        renderProducts();
        setupFilters();
    }

    if (document.getElementById('p-product-name')) {
        loadProductDetails();
    }

    if (document.getElementById('cart-list')) {
        renderCart();
    }
});

// --- 3. RENDERING ENGINES ---

/* For Catalog Grid
function renderProducts(productsToDisplay = products) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = productsToDisplay.map(product => `
        <div class="product-card-v2">
            <div class="card-img-container">
                <span class="sale-badge-yellow">Sale 15%</span>
                <button class="wishlist-heart"><i class="far fa-heart"></i></button>
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="card-info-v2">
                <div class="brand-row">
                    <span>${product.brand}</span>
                    <span class="rating"><i class="fas fa-star"></i> ${product.rating}</span>
                </div>
                <div class="price-row-v2">
                    <span class="current">$${product.price.toFixed(2)}</span>
                    <span class="old">$${(product.price * 1.15).toFixed(0)}.00</span>
                </div>
                <p class="item-name-v2">${product.name}</p>
                <button class="btn-add-cart-v2" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
} */

// For My Cart Page
function renderCart() {
    const cartList = document.getElementById('cart-list');
    const summaryTotal = document.getElementById('final-total');
    if (!cartList) return;

    if (cart.length === 0) {
        cartList.innerHTML = `<h2 style="color: #fff; font-weight: 400; padding: 40px 0;">Your cart is empty</h2>`;
        if (summaryTotal) summaryTotal.innerText = "$0.00";
        return;
    }

    let total = 0;
    cartList.innerHTML = cart.map((item, index) => {
        total += item.price;
        return `
            <div class="cart-item">
                <div class="item-img"><img src="${item.image}" alt=""></div>
                <div class="item-details">
                    <p class="brand">${item.brand}</p>
                    <h3>${item.name}</h3>
                </div>
                <div class="quantity-pill">
                    <button class="qty-btn" onclick="removeFromCart(${index})"><i class="fas fa-trash-alt"></i></button>
                    <span style="font-weight: 600; color: #fff;">1</span>
                    <button class="qty-btn"><i class="fas fa-plus"></i></button>
                </div>
                <div class="item-price">$${item.price.toFixed(2)}</div>
            </div>`;
    }).join('');

    if (summaryTotal) summaryTotal.innerText = `$${total.toFixed(2)}`;
}

// --- 4. NAVIGATION & FILTERS ---

function setupFilters() {
    const searchInput = document.getElementById('search-input');
    const brandCheckboxes = document.querySelectorAll('.brand-item input');
    const resetBtn = document.getElementById('reset-filters');

    function applyFilters() {
        const query = searchInput ? searchInput.value.toLowerCase() : "";
        const activeBrands = Array.from(brandCheckboxes)
            .filter(box => box.checked)
            .map(box => box.value.toUpperCase());

        const filtered = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query);
            const matchesBrand = activeBrands.length === 0 || activeBrands.includes(p.brand.toUpperCase());
            return matchesSearch && matchesBrand;
        });

        renderProducts(filtered);
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    brandCheckboxes.forEach(box => box.addEventListener('change', applyFilters));
    
    if (resetBtn) {
        resetBtn.onclick = () => {
            if (searchInput) searchInput.value = "";
            brandCheckboxes.forEach(box => box.checked = false);
            renderProducts(products);
        };
    }
}

function handleNavigationHighlight() {
    let currentFile = window.location.pathname.split("/").pop() || "index.html";
    const navLinks = document.querySelectorAll('.nav-links .nav-item');

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentFile) {
            link.classList.add('active');
        }
    });
}
/*
// --- 5. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    handleNavigationHighlight();
    updateCartUI();
    
    // Only run these if the relevant elements exist on the current page
    if (document.getElementById('product-grid')) {
        renderProducts();
        setupFilters();
    }

    if (document.getElementById('cart-list')) {
        renderCart();
    }

    // Checkout Logic
    const confirmBtn = document.querySelector('.btn-confirm');
    if (confirmBtn) {
        confirmBtn.onclick = () => {
            alert('Protech: Order Confirmed!');
            localStorage.removeItem('PROTECH_CART');
            window.location.href = 'index.html';
        };
    }
}); */

function renderCheckoutSummary() {
    const container = document.getElementById('summary-items');
    const meta = document.getElementById('summary-meta');
    const subtotalEl = document.getElementById('subtotal-amount');
    const finalTotalEl = document.getElementById('final-checkout-total');

    if (!container) return; // Only runs on checkout page

    let total = 0;
    container.innerHTML = cart.map(item => {
        total += item.price;
        return `
            <div class="mini-item">
                <img src="${item.image}" alt="">
                <div class="mini-item-info">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)}</p>
                </div>
            </div>`;
    }).join('');

    // Update Totals and Metadata
    const totalWeight = (cart.length * 1.4).toFixed(1); // Assuming 1.4kg avg per tech item
    meta.innerText = `${cart.length} ITEMS • ${totalWeight} KG`;
    subtotalEl.innerText = `$${total.toFixed(2)}`;
    finalTotalEl.innerText = `$${total.toFixed(2)}`;
}

// Add to your initialization block
document.addEventListener('DOMContentLoaded', () => {
    renderCheckoutSummary();
});