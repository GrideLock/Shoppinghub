const menuToggle = document.getElementById("menu-toggle");
const navbar = document.getElementById("navbar");

if (menuToggle && navbar) {
    menuToggle.addEventListener("click", function () {
        const isOpen = navbar.classList.toggle("active");
        menuToggle.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    document.querySelectorAll(".navbar .nav-link").forEach(link => {
        link.addEventListener("click", () => {
            navbar.classList.remove("active");
            menuToggle.classList.remove("active");
        });
    });
}


const searchItem = document.getElementById("product-search");
const bxSearch = document.getElementById("select-input"); // the icon
const allCategory = document.getElementById("all-category");
const cartInfo = document.querySelector(".cart-info");

// --- 1. STATE MANAGEMENT ---
// This array will hold the items added to the cart
let cart = [];

// --- 2. DOM ELEMENTS ---
const searchInput = document.getElementById('product-search');
const categorySelect = document.getElementById('all-category');
const productCards = document.querySelectorAll('.container-grid');
const cartCheckoutDiv = document.querySelector('.cart-checkout');

// --- 3. SEARCH AND FILTER FUNCTION ---
function filterProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categorySelect.value.toLowerCase();

    productCards.forEach(card => {
        // Get product name
        const productName = card.querySelector('h3').textContent.toLowerCase();
        
        // Get category text from the span
        const categorySpan = card.querySelector('.category');
        const productCategory = categorySpan.textContent.toLowerCase().trim();

        // Check if text matches
        const matchesSearch = productName.includes(searchText);
        
        // Check if category matches dropdown selection
        // "all" matches everything. "bags" handles your template variation.
        let matchesCategory = false;
        if (selectedCategory === 'all') {
            matchesCategory = true;
        } else if (selectedCategory === 'bags' && productCategory === 'bags') {
            matchesCategory = true;
        } else {
            matchesCategory = productCategory.startsWith(selectedCategory);
        }

        // Hide or show card based on filter results
        if (matchesSearch && matchesCategory) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Listen for typing and dropdown changes
searchInput.addEventListener('input', filterProducts);
categorySelect.addEventListener('change', filterProducts);


// --- 4. CART OPERATIONS ---

// Add to Cart Click Handler
document.querySelector('.container').addEventListener('click', function(e) {
    // Find the closest anchor tag if a cart icon inside it was clicked
    const addBtn = e.target.closest('a[href="#shop"]');
    if (!addBtn) return;
    
    e.preventDefault(); // Stop page jump

    // Find the product card element
    const card = addBtn.closest('.container-grid');
    
    // Extract product details
    const name = card.querySelector('h3').textContent;
    const priceText = card.querySelector('.item-cost').textContent;
    const price = parseFloat(priceText.replace('$', ''));
    const imgSrc = card.querySelector('img').src;

    // Check if item is already in the cart
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            imgSrc: imgSrc,
            quantity: 1
        });
    }

    renderCart();
});

// Render Cart to the Screen
function renderCart() {
    // Calculate totals
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Start building the HTML structure
    let cartHTML = `
        <h4>Your cart <span>(${totalItems})</span></h4>
    `;

    // Loop through each cart item and build its layout
    cart.forEach((item, index) => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        cartHTML += `
            <div class="cart-card" data-index="${index}">
                <div class="cart-img">
                    <img src="${item.imgSrc}" alt="${item.name}">
                </div>
                <div class="cart-info">
                    <h3>${item.name}</h3>
                    <p class="item-cost">$${item.price.toFixed(2)}</p>
                    <div class="quantity-selector">
                        <i class='bx bx-minus decrease-qty'></i>
                        <span class="quantity">${item.quantity}</span>
                        <i class='bx bx-plus increase-qty'></i>
                    </div>
                </div>
                <div class="cart-actions">
                    <i class='bx bx-trash delete-item'></i>
                    <h3 class="total-price">$${itemTotal}</h3>
                </div>
            </div>
        `;
    });

    // Add a final summary box if items exist
    if (cart.length > 0) {
        cartHTML += `
            <div class="cart-summary" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                <h3>Total Order:</h3>
                <h2 style="color: #333;">$${totalPrice.toFixed(2)}</h2>
            </div>
        `;
    } else {
        cartHTML += `<p style="color: #666; margin-top: 10px;">Your cart is empty.</p>`;
    }

    // Insert into the DOM
    cartCheckoutDiv.innerHTML = cartHTML;
}

// Handle Cart Actions (Plus, Minus, Delete Buttons)
cartCheckoutDiv.addEventListener('click', function(e) {
    const cartCard = e.target.closest('.cart-card');
    if (!cartCard) return;

    const itemIndex = parseInt(cartCard.getAttribute('data-index'));

    // If Plus button is clicked
    if (e.target.classList.contains('increase-qty')) {
        cart[itemIndex].quantity += 1;
        renderCart();
    }
    
    // If Minus button is clicked
    if (e.target.classList.contains('decrease-qty')) {
        if (cart[itemIndex].quantity > 1) {
            cart[itemIndex].quantity -= 1;
        } else {
            cart.splice(itemIndex, 1); // Remove item if quantity goes to 0
        }
        renderCart();
    }

    // If Trash icon is clicked
    if (e.target.classList.contains('delete-item')) {
        cart.splice(itemIndex, 1);
        renderCart();
    }
});

// Initial call to clear static template items and set empty state
renderCart();
