// ========================================
// Obj3D — Universal Entry Point
// Handles all pages via pathname detection
// ========================================
import './style.css';
import { initCartBadge, cart, updateCartBadge } from './js/cart.js';
import { initAllAnimations } from './js/animations.js';
import { initDiscountPopup, registerEmail } from './js/newsletter.js';
import { showToast } from './js/toast.js';
import { getProductById } from './js/products.js';
import { initDualTextDemo, initMapDemo, initGpxDemo } from './js/demo.js';
import { initCheckout } from './js/checkout.js';
import { initAdmin } from './js/admin.js';

// ========================================
// Common init (every page)
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCartBadge();
    initAllAnimations();
    initDiscountPopup();
    document.body.classList.add('page-enter');

    // Route per-page logic
    const path = window.location.pathname;

    if (path === '/' || path === '/index.html' || path.endsWith('/index.html') || path === '') {
        initHomePage();
    } else if (path.includes('product-dual-text')) {
        initProductPage('dual-text');
        initDualTextDemo();
    } else if (path.includes('product-3d-map')) {
        initProductPage('3d-map');
        initMapDemo();
    } else if (path.includes('product-gpx-map')) {
        initProductPage('gpx-map');
        initGpxDemo();
    } else if (path.includes('cart')) {
        initCartPage();
    } else if (path.includes('checkout')) {
        initCheckout();
    } else if (path.includes('admin')) {
        initAdmin();
    }
    // products.html => no extra init needed
});

// ========================================
// Navigation
// ========================================
function initNavigation() {
    const nav = document.querySelector('.nav');
    const toggle = document.querySelector('.nav-mobile-toggle');
    const links = document.querySelector('.nav-links');

    if (nav) {
        window.addEventListener('scroll', () => {
            nav.classList.toggle('scrolled', window.scrollY > 50);
        }, { passive: true });
        if (window.scrollY > 50) nav.classList.add('scrolled');
    }
    if (toggle && links) {
        toggle.addEventListener('click', () => {
            links.classList.toggle('active');
            toggle.classList.toggle('active');
        });
        links.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                links.classList.remove('active');
                toggle.classList.remove('active');
            });
        });
    }
}

// ========================================
// HOME PAGE
// ========================================
function initHomePage() {
    const form = document.getElementById('newsletter-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input[type="email"]');
            if (input && input.value) {
                registerEmail(input.value);
                input.value = '';
            }
        });
    }
}

// ========================================
// PRODUCT DETAIL PAGES
// ========================================
function initProductPage(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const optionSelect = document.getElementById('product-option');
    const priceDisplay = document.querySelector('.card-price');

    if (optionSelect) {
        optionSelect.addEventListener('change', () => {
            const option = product.options[optionSelect.value];
            if (priceDisplay) priceDisplay.textContent = option.price.toFixed(2) + '€';
        });
    }

    const addBtn = document.getElementById('add-to-cart-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const optionIndex = parseInt(optionSelect?.value || '0');
            cart.addItem(product, optionIndex);
            updateCartBadge();
            showToast(`${product.icon} "${product.name}" ajouté au panier !`, 'success');
        });
    }
}

// ========================================
// CART PAGE
// ========================================
function initCartPage() {
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-content');
    if (!container) return;

    if (cart.items.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <div class="empty-icon">🛒</div>
                <h2>Votre panier est vide</h2>
                <p style="margin-bottom: var(--space-8);">Découvrez nos créations 3D uniques et personnalisables.</p>
                <a href="/products.html" class="btn btn-primary btn-lg">Découvrir nos produits</a>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="cart-layout">
            <div class="cart-items">
                ${cart.items.map((item, index) => `
                    <div class="cart-item" style="animation: fade-in 0.3s ease ${index * 80}ms both;">
                        <div class="cart-item-image">${item.icon}</div>
                        <div class="cart-item-info">
                            <h4>${item.name}</h4>
                            <p>${item.optionLabel}</p>
                        </div>
                        <div class="quantity-controls">
                            <button data-action="qty" data-idx="${index}" data-q="${item.quantity - 1}">−</button>
                            <span>${item.quantity}</span>
                            <button data-action="qty" data-idx="${index}" data-q="${item.quantity + 1}">+</button>
                        </div>
                        <div class="cart-item-price">${(item.price * item.quantity).toFixed(2)}€</div>
                        <span class="cart-item-remove" data-action="del" data-idx="${index}">✕</span>
                    </div>
                `).join('')}
            </div>

            <div class="cart-summary">
                <h3>Résumé</h3>
                <div class="summary-row">
                    <span>Sous-total</span>
                    <span>${cart.getSubtotal().toFixed(2)}€</span>
                </div>
                ${cart.discount ? `
                    <div class="summary-row" style="color: var(--color-accent-green);">
                        <span>Réduction (${cart.discount.percent}%)</span>
                        <span>-${cart.getDiscountAmount().toFixed(2)}€</span>
                    </div>
                ` : ''}
                <div class="discount-input-wrap">
                    <input type="text" id="discount-code-input" placeholder="Code promo" value="${cart.discount?.code || ''}">
                    <button class="btn btn-secondary btn-sm" id="apply-discount-btn">Appliquer</button>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span class="amount">${cart.getTotal().toFixed(2)}€</span>
                </div>
                <a href="/checkout.html" class="btn btn-primary btn-lg" style="width: 100%; margin-top: var(--space-4);">
                    Passer commande →
                </a>
                <a href="/products.html" class="btn btn-secondary btn-sm" style="width: 100%; margin-top: var(--space-2);">
                    ← Continuer mes achats
                </a>
            </div>
        </div>
    `;

    // Event delegation
    container.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const idx = parseInt(target.dataset.idx);

        if (target.dataset.action === 'qty') {
            cart.updateQuantity(idx, parseInt(target.dataset.q));
            updateCartBadge();
            renderCart();
        } else if (target.dataset.action === 'del') {
            const name = cart.items[idx]?.name;
            cart.removeItem(idx);
            updateCartBadge();
            renderCart();
            showToast(`"${name}" retiré du panier.`, 'info');
        }
    });

    // Discount
    document.getElementById('apply-discount-btn')?.addEventListener('click', () => {
        const code = document.getElementById('discount-code-input')?.value;
        if (code) {
            if (cart.applyDiscount(code)) {
                showToast('🎉 Code promo appliqué !', 'success');
                renderCart();
            } else {
                showToast('❌ Code promo invalide.', 'error');
            }
        }
    });
}
