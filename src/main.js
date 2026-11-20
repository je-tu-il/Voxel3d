// ========================================
// VoxelPrint — Universal Entry Point v2.0
// ========================================
import './style.css';
import { initCartBadge, cart, updateCartBadge } from './js/cart.js';
import { initAllAnimations } from './js/animations.js';
import { initDiscountPopup, registerEmail } from './js/newsletter.js';
import { showToast } from './js/toast.js';
import { getProductById } from './js/products.js';
import { initDualTextDemo, initMapDemo, initGpxDemo } from './js/demo.js';
import { initCheckout } from './js/checkout.js';
import { initAdmin, trackPageView } from './js/admin.js';
import { initHeroViewer, initDualTextSimulator, initReliefMapSimulator, initGpxTrackSimulator } from './js/threeViewer.js';

// ========================================
// Common init (every page)
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    trackPageView();          // ← Tracking trafic (chaque page)
    initNavigation();
    initCartBadge();
    initAllAnimations();
    initDiscountPopup();
    initFAQ();
    initTicker();
    document.body.classList.add('page-enter');

    // Route per-page logic
    const path = window.location.pathname;

    if (path === '/' || path === '/index.html' || path.endsWith('/index.html') || path === '') {
        initHomePage();
    } else if (path.includes('product-dual-text')) {
        initProductPage('dual-text');
        initDualTextDemo();
        const sim = initDualTextSimulator('#dual-text-3d-canvas');
        if (sim) {
            document.getElementById('btn-view-left')?.addEventListener('click', () => sim.viewFromLeft());
            document.getElementById('btn-view-right')?.addEventListener('click', () => sim.viewFromRight());
            const t1 = document.getElementById('demo-text1');
            const t2 = document.getElementById('demo-text2');
            const updateTexts = () => {
                if (t1 && t2) sim.updateTexts(t1.value || 'AMOUR', t2.value || 'TOUJOURS');
            };
            t1?.addEventListener('input', updateTexts);
            t2?.addEventListener('input', updateTexts);
        }
    } else if (path.includes('product-3d-map')) {
        initProductPage('3d-map');
        initMapDemo();
        const topo = initReliefMapSimulator('#map-3d-canvas');
        if (topo) {
            document.getElementById('btn-topo-rotate')?.addEventListener('click', () => topo.toggleAutoRotate());
            document.getElementById('btn-topo-relief')?.addEventListener('click', () => topo.toggleWireframe());
        }
    } else if (path.includes('product-gpx-map')) {
        initProductPage('gpx-map');
        initGpxDemo();
        const gpx = initGpxTrackSimulator('#gpx-3d-canvas');
        if (gpx) {
            document.getElementById('btn-gpx-rotate')?.addEventListener('click', () => gpx.toggleAutoRotate());
        }
    } else if (path.includes('cart')) {
        initCartPage();
    } else if (path.includes('checkout')) {
        initCheckout();
    } else if (path.includes('admin')) {
        initAdmin();
    }
    // products.html, lp.html, merci.html => no extra init needed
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
            nav.classList.toggle('scrolled', window.scrollY > 30);
        }, { passive: true });
        if (window.scrollY > 30) nav.classList.add('scrolled');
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
// TICKER — Infinite scroll social proof
// ========================================
function initTicker() {
    const track = document.getElementById('ticker');
    if (!track) return;
    // Clone all children for seamless loop
    const clone = track.innerHTML;
    track.innerHTML += clone;
}

// ========================================
// FAQ — Accordion
// ========================================
function initFAQ() {
    const items = document.querySelectorAll('.faq-item');
    items.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (!question) return;
        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');
            // Close all
            items.forEach(i => i.classList.remove('active'));
            // Toggle current
            if (!isOpen) item.classList.add('active');
        });
    });
}

// ========================================
// HOME PAGE
// ========================================
function initHomePage() {
    // 3D Procedural Hero Viewer (img2threejs)
    const heroViewer = initHeroViewer('#hero-3d-container');
    if (heroViewer) {
        document.querySelectorAll('.hud-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.hud-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                heroViewer.setTheme(btn.dataset.theme);
            });
        });

        const btnExplode = document.getElementById('btn-explode');
        if (btnExplode) {
            btnExplode.addEventListener('click', () => {
                const isExp = heroViewer.toggleExplode();
                btnExplode.classList.toggle('active', isExp);
                btnExplode.textContent = isExp ? '🧩 Recomposer' : '💥 Éclater Voxels';
            });
        }

        const btnAuto = document.getElementById('btn-autorotate');
        if (btnAuto) {
            btnAuto.addEventListener('click', () => {
                const isRot = heroViewer.toggleAutoRotate();
                btnAuto.classList.toggle('active', isRot);
            });
        }

        const btnReset = document.getElementById('btn-reset');
        if (btnReset) {
            btnReset.addEventListener('click', () => heroViewer.resetCamera());
        }
    }

    // Main optin form
    const form = document.getElementById('newsletter-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input[type="email"]') || document.getElementById('optin-email');
            if (input && input.value) {
                const code = registerEmail(input.value);
                if (code) {
                    form.innerHTML = `
                        <div style="text-align:center;padding:var(--space-6);">
                            <div style="font-size:2.5rem;margin-bottom:var(--space-3);">🎉</div>
                            <p style="font-weight:700;color:var(--color-text-primary);margin-bottom:var(--space-2);">Guide envoyé !</p>
                            <p style="font-size:var(--text-sm);">Vérifiez votre boîte email. Votre code promo <strong style="color:var(--color-accent-cyan);">${code}</strong> est dedans.</p>
                        </div>
                    `;
                }
            }
        });
    }

    // Popup form
    const popupForm = document.getElementById('popup-form');
    if (popupForm) {
        popupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = popupForm.querySelector('input[type="email"]');
            if (input && input.value) {
                registerEmail(input.value);
                document.getElementById('discount-popup')?.classList.remove('active');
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
    const priceDisplay = document.getElementById('product-price-display');

    if (optionSelect && priceDisplay) {
        optionSelect.addEventListener('change', () => {
            const option = product.options[optionSelect.value];
            if (option) priceDisplay.textContent = option.price.toFixed(2) + '€';
        });
    }

    const addBtn = document.getElementById('add-to-cart-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const optionIndex = parseInt(optionSelect?.value || '0');
            cart.addItem(product, optionIndex);
            updateCartBadge();
            showToast(`✅ "${product.name}" ajouté au panier !`, 'success');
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
                <p style="margin-bottom:var(--space-8);">Découvrez nos créations 3D uniques et personnalisables.</p>
                <a href="/products.html" class="btn btn-primary btn-lg">🎨 Découvrir nos créations</a>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="cart-layout">
            <div class="cart-items">
                ${cart.items.map((item, index) => `
                    <div class="cart-item" style="animation:fade-in 0.3s ease ${index * 80}ms both;">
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
                <h3>Résumé de commande</h3>
                <div class="summary-row">
                    <span>Sous-total</span>
                    <span>${cart.getSubtotal().toFixed(2)}€</span>
                </div>
                <div class="summary-row">
                    <span>Livraison</span>
                    <span style="color:var(--color-accent-green);">${cart.getSubtotal() >= 49 ? 'Offerte 🎉' : '4,90€'}</span>
                </div>
                ${cart.discount ? `
                    <div class="summary-row" style="color:var(--color-accent-green);">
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
                <a href="/checkout.html" class="btn btn-primary btn-lg" style="width:100%;margin-top:var(--space-4);">
                    🔒 Passer commande →
                </a>
                <a href="/products.html" class="btn btn-secondary btn-sm" style="width:100%;margin-top:var(--space-3);">
                    ← Continuer mes achats
                </a>
                <p style="font-size:var(--text-xs);color:var(--color-text-muted);text-align:center;margin-top:var(--space-3);">
                    ✅ Satisfait ou remboursé 30j · 🔒 Paiement sécurisé SSL
                </p>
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
