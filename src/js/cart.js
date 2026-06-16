// ========================================
// Shopping Cart Module
// ========================================
import { CONFIG } from './products.js';

const CART_KEY = 'obj3d_cart';
const DISCOUNT_KEY = 'obj3d_discount';

class Cart {
    constructor() {
        this.items = this.load();
        this.discount = this.loadDiscount();
        this.listeners = [];
    }

    load() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch {
            return [];
        }
    }

    save() {
        localStorage.setItem(CART_KEY, JSON.stringify(this.items));
        this.notify();
    }

    loadDiscount() {
        try {
            return JSON.parse(localStorage.getItem(DISCOUNT_KEY)) || null;
        } catch {
            return null;
        }
    }

    saveDiscount() {
        localStorage.setItem(DISCOUNT_KEY, JSON.stringify(this.discount));
    }

    addItem(product, optionIndex = 0, customData = {}) {
        const option = product.options[optionIndex];
        const existing = this.items.find(
            i => i.productId === product.id && i.optionIndex === optionIndex
        );

        if (existing) {
            existing.quantity += 1;
        } else {
            this.items.push({
                productId: product.id,
                name: product.name,
                optionLabel: option.label,
                optionIndex,
                price: option.price,
                quantity: 1,
                icon: product.icon,
                customData
            });
        }

        this.save();
        return true;
    }

    removeItem(index) {
        this.items.splice(index, 1);
        this.save();
    }

    updateQuantity(index, quantity) {
        if (quantity <= 0) {
            this.removeItem(index);
            return;
        }
        this.items[index].quantity = quantity;
        this.save();
    }

    clear() {
        this.items = [];
        this.save();
    }

    getItemCount() {
        return this.items.reduce((sum, i) => sum + i.quantity, 0);
    }

    getSubtotal() {
        return this.items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    }

    getDiscountAmount() {
        if (!this.discount) return 0;
        return this.getSubtotal() * (this.discount.percent / 100);
    }

    getTotal() {
        return this.getSubtotal() - this.getDiscountAmount();
    }

    applyDiscount(code) {
        const stored = localStorage.getItem('obj3d_discount_code');
        if (stored && code.toUpperCase() === stored.toUpperCase()) {
            this.discount = { code, percent: CONFIG.discountPercent };
            this.saveDiscount();
            this.notify();
            return true;
        }
        return false;
    }

    removeDiscount() {
        this.discount = null;
        this.saveDiscount();
        this.notify();
    }

    onChange(fn) {
        this.listeners.push(fn);
    }

    notify() {
        this.listeners.forEach(fn => fn(this));
    }
}

// Singleton
export const cart = new Cart();

// Update cart badge in nav
export function updateCartBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = cart.getItemCount();
    badges.forEach(badge => {
        badge.textContent = count;
        if (count > 0) {
            badge.classList.add('active');
        } else {
            badge.classList.remove('active');
        }
    });
}

// Initialize cart badge on page load
export function initCartBadge() {
    updateCartBadge();
    cart.onChange(() => updateCartBadge());
}
