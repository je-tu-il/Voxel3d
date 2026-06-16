// ========================================
// Checkout Module
// ========================================
import { cart, updateCartBadge } from './cart.js';
import { showToast } from './toast.js';
import { addToTunnel } from './demo.js';

export function initCheckout() {
    const form = document.getElementById('checkout-form');
    if (!form) return;

    renderCheckoutSummary();

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const firstName = form.querySelector('#checkout-firstname').value.trim();
        const lastName = form.querySelector('#checkout-lastname').value.trim();
        const email = form.querySelector('#checkout-email').value.trim();
        const phone = form.querySelector('#checkout-phone')?.value.trim() || '';
        const address = form.querySelector('#checkout-address')?.value.trim() || '';

        if (!firstName || !lastName || !email) {
            showToast('Veuillez remplir les champs obligatoires.', 'error');
            return;
        }

        if (cart.items.length === 0) {
            showToast('Votre panier est vide.', 'error');
            return;
        }

        // Create order
        const order = {
            id: 'ORD-' + Date.now(),
            date: new Date().toISOString(),
            customer: { firstName, lastName, email, phone, address },
            items: [...cart.items],
            subtotal: cart.getSubtotal(),
            discount: cart.getDiscountAmount(),
            total: cart.getTotal(),
            status: 'pending',
            paymentMethod: 'pending'
        };

        // Save order to localStorage (admin)
        saveOrder(order);

        // Add to tunnel
        addToTunnel(email, 'order_placed', `Commande ${order.id} - ${order.total.toFixed(2)}€ - ${order.items.map(i => i.name).join(', ')}`);

        // Try Stripe if available
        const stripeBtn = document.getElementById('stripe-pay-btn');
        if (stripeBtn) {
            // In production, this would create a Stripe checkout session via Netlify function
            showToast('🔒 Redirection vers le paiement sécurisé...', 'info', 3000);

            // Simulate - in production replace with actual Stripe call
            setTimeout(() => {
                order.status = 'paid';
                order.paymentMethod = 'stripe_simulated';
                saveOrder(order, true);
                addToTunnel(email, 'payment_received', `Paiement reçu pour ${order.id} - ${order.total.toFixed(2)}€`);

                cart.clear();
                updateCartBadge();

                showSuccess(order);
            }, 2000);
        } else {
            // No Stripe - mark as reservation
            order.status = 'reserved';
            order.paymentMethod = 'reservation';
            saveOrder(order, true);
            addToTunnel(email, 'reservation', `Réservation ${order.id} - ${order.total.toFixed(2)}€`);

            cart.clear();
            updateCartBadge();

            showSuccess(order);
        }
    });
}

function saveOrder(order, update = false) {
    const key = 'obj3d_admin_orders';
    try {
        let orders = JSON.parse(localStorage.getItem(key)) || [];
        if (update) {
            orders = orders.filter(o => o.id !== order.id);
        }
        orders.push(order);
        localStorage.setItem(key, JSON.stringify(orders));
    } catch {
        localStorage.setItem(key, JSON.stringify([order]));
    }
}

function showSuccess(order) {
    const main = document.querySelector('.checkout-container .container');
    if (main) {
        main.innerHTML = `
      <div class="text-center" style="padding: var(--space-20) 0;">
        <div style="font-size: 5rem; margin-bottom: var(--space-6);">🎉</div>
        <h1>Commande Confirmée !</h1>
        <p style="font-size: var(--text-lg); margin: var(--space-4) 0;">
          Votre commande <strong style="color: var(--color-accent-cyan);">${order.id}</strong> a été enregistrée.
        </p>
        <p>Un email de confirmation sera envoyé à <strong>${order.customer.email}</strong></p>
        <div style="margin-top: var(--space-8);">
          <a href="/products.html" class="btn btn-primary btn-lg">Continuer mes achats</a>
        </div>
      </div>
    `;
    }
}

function renderCheckoutSummary() {
    const container = document.getElementById('checkout-summary-items');
    if (!container) return;

    if (cart.items.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: var(--space-6);">Votre panier est vide.</p>';
        return;
    }

    container.innerHTML = cart.items.map(item => `
    <div style="display: flex; justify-content: space-between; padding: var(--space-3) 0; border-bottom: var(--border-subtle);">
      <div>
        <span style="margin-right: var(--space-2);">${item.icon}</span>
        <strong>${item.name}</strong>
        <span style="color: var(--color-text-muted);"> × ${item.quantity}</span>
        <br><small style="color: var(--color-text-muted);">${item.optionLabel}</small>
      </div>
      <span style="font-weight: 700; color: var(--color-accent-cyan);">${(item.price * item.quantity).toFixed(2)}€</span>
    </div>
  `).join('');

    // Totals
    const totalsDiv = document.getElementById('checkout-totals');
    if (totalsDiv) {
        let html = `
      <div class="summary-row">
        <span>Sous-total</span>
        <span>${cart.getSubtotal().toFixed(2)}€</span>
      </div>
    `;
        if (cart.discount) {
            html += `
        <div class="summary-row" style="color: var(--color-accent-green);">
          <span>Réduction (${cart.discount.percent}%)</span>
          <span>-${cart.getDiscountAmount().toFixed(2)}€</span>
        </div>
      `;
        }
        html += `
      <div class="summary-row total">
        <span>Total</span>
        <span class="amount">${cart.getTotal().toFixed(2)}€</span>
      </div>
    `;
        totalsDiv.innerHTML = html;
    }
}
