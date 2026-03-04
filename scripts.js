// Datos de productos (basado en el HTML)
const products = [
    { id: 1, name: 'Perfume Floral', price: 50 },
    { id: 2, name: 'Colonia Cítrica', price: 40 },
    { id: 3, name: 'Eau de Toilette', price: 60 },
    { id: 4, name: 'Perfume Oriental', price: 70 },
    { id: 5, name: 'Colonia Fresca', price: 45 },
    { id: 6, name: 'Perfume Nocturno', price: 80 }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Función para agregar al carrito
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    renderCart();
    updateBadge();
    showNotification(`${product.name} agregado al carrito`);
}

// Función para remover del carrito
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    updateBadge();
}

// Función para cambiar cantidad
function changeQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
            updateBadge();
        }
    }
}

// Guardar carrito en localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Actualizar badge del carrito
function updateBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cartBadge');
    badge.textContent = totalItems;
    if (totalItems > 0) {
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Renderizar carrito
function renderCart() {
    const cartItems = document.querySelector('.cart__items');
    const cartTotal = document.querySelector('.cart__total');

    cartItems.innerHTML = cart.map(item => `
        <div class="cart__item">
            <div>
                <span>${item.name}</span>
                <div class="quantity-controls">
                    <button onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <span>$${item.price * item.quantity}</span>
            <button onclick="removeFromCart(${item.id})" class="remove-btn"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.textContent = `Total: $${total}`;

    // Agregar botón de WhatsApp si hay items
    let whatsappBtn = document.querySelector('.whatsapp-btn');
    if (cart.length > 0) {
        if (!whatsappBtn) {
            whatsappBtn = document.createElement('button');
            whatsappBtn.className = 'whatsapp-btn';
            whatsappBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Enviar Pedido por WhatsApp';
            whatsappBtn.onclick = sendWhatsApp;
            cartTotal.parentNode.appendChild(whatsappBtn);
        }
    } else {
        if (whatsappBtn) whatsappBtn.remove();
    }
}

// Generar mensaje para WhatsApp
function sendWhatsApp() {
    const message = cart.map(item => `${item.name} x${item.quantity} - $${item.price * item.quantity}`).join('\n');
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const fullMessage = `Pedido de Perfumería Elegante:\n${message}\nTotal: $${total}`;
    const phoneNumber = '1234567890'; // Reemplaza con el número real
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(fullMessage)}`;
    window.open(url, '_blank');
}

// Mostrar notificación
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Agregar event listeners a los botones de productos
document.addEventListener('DOMContentLoaded', () => {
    const productBtns = document.querySelectorAll('.product__btn');
    productBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => addToCart(products[index].id));
    });
    updateBadge();
    renderCart();
});
