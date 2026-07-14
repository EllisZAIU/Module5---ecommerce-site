/* ============================================================
   SimpleShop — script.js
   A beginner-friendly e-commerce demo.

   What this file does, in order:
   1. Fetches product data from products.json
   2. Renders product cards onto the page
   3. Lets the user filter products by category
   4. Lets the user add/remove items from a shopping cart
   5. Updates the cart total and item count

   Note for students: the cart lives only in memory (a plain
   JavaScript array). Refreshing the page clears it. That keeps
   this example simple — no localStorage or backend needed.
   ============================================================ */

// This array holds every product loaded from products.json
let allProducts = [];

// This array holds what's currently in the cart.
// Each entry looks like: { id, name, price, quantity }
let cart = [];

// Grab references to the DOM elements we'll need to update
const productGrid = document.getElementById("productGrid");
const categorySelect = document.getElementById("categorySelect");
const searchInput = document.getElementById("searchInput");
const cartButton = document.getElementById("cartButton");
const closeCartButton = document.getElementById("closeCartButton");
const cartOverlay = document.getElementById("cartOverlay");
const cartItemsContainer = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");
const checkoutButton = document.getElementById("checkoutButton");

/* ------------------------------------------------------------
   1. Load products from the JSON file
   ------------------------------------------------------------ */
function loadProducts() {
  fetch("products.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Could not load products.json");
      }
      return response.json();
    })
    .then(function (data) {
      allProducts = data;
      populateCategoryDropdown(allProducts);
      renderProducts(allProducts);
    })
    .catch(function (error) {
      productGrid.innerHTML =
        "<p>Sorry, something went wrong loading the products.</p>";
      console.error(error);
    });
}

/* ------------------------------------------------------------
   2. Build the category dropdown from the product list
   ------------------------------------------------------------ */
function populateCategoryDropdown(products) {
  // Use a Set to get each category name only once
  const categories = new Set(products.map(function (p) {
    return p.category;
  }));

  categories.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });
}

/* ------------------------------------------------------------
   3. Render product cards onto the page
   ------------------------------------------------------------ */
function renderProducts(products) {
  productGrid.innerHTML = "";
  
  if (products.length === 0) {
    productGrid.innerHTML = "<p>No products found in this category.</p>";
    return;
  }

  products.forEach(function (product) {
    const card = document.createElement("div");
    card.className = "product-card";

    const inStock = product.stock > 0;

    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <p class="product-name">${product.name}</p>
      <p class="product-category">${product.category}</p>
      <p class="product-description">${product.description}</p>
      <p class="product-price">$${product.price.toFixed(2)}</p>
      ${inStock
        ? ""
        : '<p class="out-of-stock-label">Out of stock</p>'}
      <button class="add-to-cart-button" data-id="${product.id}" ${
        inStock ? "" : "disabled"
      }>
        ${inStock ? "Add to Cart" : "Unavailable"}
      </button>
    `;

    productGrid.appendChild(card);
  });
}

/* ------------------------------------------------------------
   4. Category filter + search box
      Both controls call the same applyFilters() function so
      they work together (e.g. "Electronics" + "ear").
   ------------------------------------------------------------ */
function applyFilters() {
  const selectedCategory = categorySelect.value;
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filtered = allProducts.filter(function (product) {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    const matchesSearch =
      searchTerm === "" ||
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  renderProducts(filtered);
}

categorySelect.addEventListener("change", applyFilters);
searchInput.addEventListener("input", applyFilters);

/* ------------------------------------------------------------
   5. Adding items to the cart
      We use "event delegation": one listener on the whole grid
      instead of one listener per button. This works even for
      buttons that get re-created after filtering.
   ------------------------------------------------------------ */
productGrid.addEventListener("click", function (event) {
  if (!event.target.classList.contains("add-to-cart-button")) {
    return;
  }

  const productId = Number(event.target.dataset.id);
  const product = allProducts.find(function (p) {
    return p.id === productId;
  });

  if (!product) return;

  addToCart(product);
});

function addToCart(product) {
  const existingItem = cart.find(function (item) {
    return item.id === product.id;
  });

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }

  renderCart();
}

/* ------------------------------------------------------------
   6. Rendering the cart panel
   ------------------------------------------------------------ */
function renderCart() {
  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="empty-cart-message">Your cart is empty.</p>';
  }

  let total = 0;
  let totalItems = 0;

  cart.forEach(function (item) {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    totalItems += item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-meta">$${item.price.toFixed(2)} x ${item.quantity} = $${lineTotal.toFixed(2)}</p>
        <div class="quantity-controls">
          <button class="decrease-button" data-id="${item.id}">-</button>
          <span>${item.quantity}</span>
          <button class="increase-button" data-id="${item.id}">+</button>
        </div>
      </div>
      <button class="remove-item-button" data-id="${item.id}">Remove</button>
    `;
    cartItemsContainer.appendChild(row);
  });

  cartTotalEl.textContent = total.toFixed(2);
  cartCountEl.textContent = totalItems;
}

/* ------------------------------------------------------------
   7. Increase / decrease / remove buttons inside the cart
      Again using event delegation on the cart container.
   ------------------------------------------------------------ */
cartItemsContainer.addEventListener("click", function (event) {
  const target = event.target;
  const productId = Number(target.dataset.id);

  if (target.classList.contains("increase-button")) {
    const item = cart.find(function (i) { return i.id === productId; });
    if (item) item.quantity += 1;
  }

  if (target.classList.contains("decrease-button")) {
    const item = cart.find(function (i) { return i.id === productId; });
    if (item) {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        cart = cart.filter(function (i) { return i.id !== productId; });
      }
    }
  }

  if (target.classList.contains("remove-item-button")) {
    cart = cart.filter(function (i) { return i.id !== productId; });
  }

  renderCart();
});

/* ------------------------------------------------------------
   8. Opening and closing the cart panel
   ------------------------------------------------------------ */
cartButton.addEventListener("click", function () {
  cartOverlay.classList.remove("hidden");
});

closeCartButton.addEventListener("click", function () {
  cartOverlay.classList.add("hidden");
});

// Also close the cart if the student clicks the dark overlay background
cartOverlay.addEventListener("click", function (event) {
  if (event.target === cartOverlay) {
    cartOverlay.classList.add("hidden");
  }
});

/* ------------------------------------------------------------
   9. Fake checkout — just for demo purposes
   ------------------------------------------------------------ */
checkoutButton.addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  alert("Thanks for your order! (This is a demo — no real payment was made.)");
  cart = [];
  renderCart();
  cartOverlay.classList.add("hidden");
});

/* ------------------------------------------------------------
   10. Kick everything off
   ------------------------------------------------------------ */
loadProducts();
