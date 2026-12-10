// WhatsApp da Planeta Animal Agropet (substitua pelo número real com DDI + DDD)
const WHATSAPP_NUMBER = "5555999999999";

// Credenciais do Painel Administrador
const ADMIN_USER = "admin";
const ADMIN_PASS = "123456";

const STORAGE_PRODUCTS_KEY = "planetaanimal_products_v1";

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Ração Premium Cães Adultos 15kg",
        category: "racoes",
        categoryLabel: "Rações & Petiscos",
        price: 179.90,
        image: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 2,
        name: "Ração Gatos Castrados Salmão 3kg",
        category: "racoes",
        categoryLabel: "Rações & Petiscos",
        price: 78.90,
        image: "https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 3,
        name: "Petisco Natural Bifinho Carne 250g",
        category: "racoes",
        categoryLabel: "Rações & Petiscos",
        price: 21.50,
        image: "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 4,
        name: "Shampoo Neutro Suave Pet 500ml",
        category: "higiene",
        categoryLabel: "Higiene & Saúde",
        price: 37.90,
        image: "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 5,
        name: "Tapete Higiênico Absorvente (30 un)",
        category: "higiene",
        categoryLabel: "Higiene & Saúde",
        price: 63.90,
        image: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 6,
        name: "Coleira Peitoral & Guia Confort",
        category: "acessorios",
        categoryLabel: "Acessórios & Agro",
        price: 54.90,
        image: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 7,
        name: "Brinquedo Mordedor Corda Resistente",
        category: "acessorios",
        categoryLabel: "Acessórios & Agro",
        price: 29.90,
        image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 8,
        name: "Cama Pet Almofadada Tamanho M",
        category: "acessorios",
        categoryLabel: "Acessórios & Agro",
        price: 124.90,
        image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=500&q=80"
    }
];

function getCategoryLabel(category) {
    const map = {
        racoes: "Rações & Petiscos",
        higiene: "Higiene & Saúde",
        acessorios: "Acessórios & Agro"
    };
    return map[category] || "Produtos";
}

function loadProducts() {
    const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            return [...DEFAULT_PRODUCTS];
        }
    }
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
}

let products = loadProducts();
let cart = [];
let activeCategory = "todos";
let isAdminLoggedIn = false;

function saveProductsToStorage() {
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
}

// Elementos do DOM - Loja e Carrinho
const productsGrid = document.getElementById("products-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const cartSidebar = document.getElementById("cart-sidebar");
const cartOverlay = document.getElementById("cart-overlay");
const openCartBtn = document.getElementById("open-cart");
const closeCartBtn = document.getElementById("close-cart");
const cartItemsContainer = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");
const mobileToggle = document.getElementById("mobile-toggle");
const navMenu = document.getElementById("nav-menu");

// Elementos do DOM - Painel Admin
const openAdminBtn = document.getElementById("open-admin-btn");
const adminModal = document.getElementById("admin-modal");
const closeAdminModalBtn = document.getElementById("close-admin-modal");
const adminLoginForm = document.getElementById("admin-login-form");
const adminUserInput = document.getElementById("admin-user");
const adminPassInput = document.getElementById("admin-pass");
const loginErrorEl = document.getElementById("login-error");
const adminDashboard = document.getElementById("admin-dashboard");
const logoutAdminBtn = document.getElementById("logout-admin-btn");
const resetProductsBtn = document.getElementById("reset-products-btn");
const productForm = document.getElementById("product-form");
const productFormTitle = document.getElementById("product-form-title");
const editProductIdInput = document.getElementById("edit-product-id");
const prodNameInput = document.getElementById("prod-name");
const prodPriceInput = document.getElementById("prod-price");
const prodCategoryInput = document.getElementById("prod-category");
const prodImageInput = document.getElementById("prod-image");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const adminProductsList = document.getElementById("admin-products-list");
const adminProdCountEl = document.getElementById("admin-prod-count");

function formatPrice(value) {
    return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Direcionamento dos serviços para o WhatsApp
document.querySelectorAll(".whatsapp-service-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const servico = btn.dataset.servico;
        const message = `Olá, *Planeta Animal Agropet*! Vim pelo site e gostaria de falar sobre: *${servico}*.`;
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
    });
});

// Renderizar produtos na loja
function renderProducts(category = activeCategory) {
    activeCategory = category;
    productsGrid.innerHTML = "";

    const filtered = category === "todos"
        ? products
        : products.filter(item => item.category === category);

    if (filtered.length === 0) {
        productsGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">Nenhum produto nesta categoria no momento.</p>`;
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=500&q=80'">
            <div class="product-info">
                <span class="product-cat">${product.categoryLabel || getCategoryLabel(product.category)}</span>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">${formatPrice(product.price)}</div>
                <button class="btn btn-primary" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus"></i> Adicionar
                </button>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Filtros
filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts(btn.dataset.category);
    });
});

// Carrinho
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    updateCartUI();
    openCart();
}

function changeQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }

    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    cartCountEl.textContent = totalItems;
    cartTotalEl.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Sua sacola está vazia.</p>`;
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=500&q=80'">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <span>${formatPrice(item.price * item.qty)}</span>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart(${item.id})" title="Remover">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join("");
}

function openCart() {
    cartSidebar.classList.add("active");
    cartOverlay.classList.add("active");
}

function closeCart() {
    cartSidebar.classList.remove("active");
    cartOverlay.classList.remove("active");
}

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Adicione pelo menos um produto à sacola antes de finalizar!");
        return;
    }

    let message = "Olá, *Planeta Animal Agropet*! Gostaria de fazer este pedido pelo site:\n\n";
    cart.forEach(item => {
        message += `• ${item.qty}x ${item.name} (${formatPrice(item.price * item.qty)})\n`;
    });

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    message += `\n*Total:* ${formatPrice(total)}`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
});

// Painel Administrador
function openAdminModal() {
    adminModal.classList.add("active");
    loginErrorEl.textContent = "";
    if (isAdminLoggedIn) {
        adminLoginForm.style.display = "none";
        adminDashboard.style.display = "block";
        renderAdminProducts();
    } else {
        adminLoginForm.style.display = "block";
        adminDashboard.style.display = "none";
    }
}

function closeAdminModal() {
    adminModal.classList.remove("active");
    resetProductForm();
}

openAdminBtn.addEventListener("click", openAdminModal);
closeAdminModalBtn.addEventListener("click", closeAdminModal);
adminModal.addEventListener("click", (e) => {
    if (e.target === adminModal) closeAdminModal();
});

adminLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = adminUserInput.value.trim();
    const pass = adminPassInput.value.trim();

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
        isAdminLoggedIn = true;
        loginErrorEl.textContent = "";
        adminLoginForm.reset();
        adminLoginForm.style.display = "none";
        adminDashboard.style.display = "block";
        renderAdminProducts();
    } else {
        loginErrorEl.textContent = "Usuário ou senha inválidos.";
    }
});

logoutAdminBtn.addEventListener("click", () => {
    isAdminLoggedIn = false;
    resetProductForm();
    adminDashboard.style.display = "none";
    adminLoginForm.style.display = "block";
});

resetProductsBtn.addEventListener("click", () => {
    if (confirm("Deseja restaurar os produtos iniciais da loja?")) {
        products = [...DEFAULT_PRODUCTS];
        saveProductsToStorage();
        renderProducts();
        renderAdminProducts();
        resetProductForm();
    }
});

function resetProductForm() {
    productForm.reset();
    editProductIdInput.value = "";
    productFormTitle.innerHTML = `<i class="fas fa-plus-circle"></i> Adicionar Novo Produto`;
    cancelEditBtn.style.display = "none";
}

cancelEditBtn.addEventListener("click", resetProductForm);

// Adicionar ou Editar Produto
productForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = prodNameInput.value.trim();
    const price = parseFloat(prodPriceInput.value);
    const category = prodCategoryInput.value;
    const image = prodImageInput.value.trim();
    const editId = editProductIdInput.value;

    if (!name || isNaN(price) || price <= 0 || !image) return;

    if (editId) {
        const idx = products.findIndex(p => String(p.id) === String(editId));
        if (idx !== -1) {
            products[idx] = {
                ...products[idx],
                name,
                price,
                category,
                categoryLabel: getCategoryLabel(category),
                image
            };
        }
    } else {
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({
            id: newId,
            name,
            price,
            category,
            categoryLabel: getCategoryLabel(category),
            image
        });
    }

    saveProductsToStorage();
    renderProducts();
    renderAdminProducts();
    resetProductForm();
});

function startEditProduct(id) {
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    editProductIdInput.value = prod.id;
    prodNameInput.value = prod.name;
    prodPriceInput.value = prod.price;
    prodCategoryInput.value = prod.category;
    prodImageInput.value = prod.image;
    productFormTitle.innerHTML = `<i class="fas fa-edit"></i> Editando: ${prod.name}`;
    cancelEditBtn.style.display = "inline-flex";
}

function deleteAdminProduct(id) {
    if (!confirm("Tem certeza que deseja excluir este produto da loja?")) return;

    products = products.filter(p => p.id !== id);
    cart = cart.filter(c => c.id !== id);

    if (editProductIdInput.value === String(id)) {
        resetProductForm();
    }

    saveProductsToStorage();
    renderProducts();
    renderAdminProducts();
    updateCartUI();
}

function renderAdminProducts() {
    adminProdCountEl.textContent = products.length;

    if (products.length === 0) {
        adminProductsList.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem;">Nenhum produto cadastrado.</p>`;
        return;
    }

    adminProductsList.innerHTML = products.map(prod => `
        <div class="admin-prod-row">
            <div class="admin-prod-left">
                <img src="${prod.image}" alt="${prod.name}" onerror="this.src='https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=200&q=80'">
                <div>
                    <strong>${prod.name}</strong>
                    <span>${getCategoryLabel(prod.category)} • ${formatPrice(prod.price)}</span>
                </div>
            </div>
            <div class="admin-prod-actions">
                <button type="button" class="btn-edit-prod" onclick="startEditProduct(${prod.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button type="button" class="btn-del-prod" onclick="deleteAdminProduct(${prod.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </div>
        </div>
    `).join("");
}

// Menu Mobile
mobileToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
});

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => navMenu.classList.remove("active"));
});

// Inicialização
renderProducts();
updateCartUI();