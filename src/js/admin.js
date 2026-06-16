// ========================================
// Admin Panel Module
// ========================================
import { CONFIG } from './products.js';

const ADMIN_AUTH_KEY = 'obj3d_admin_auth';

export function initAdmin() {
    const loginForm = document.getElementById('admin-login-form');
    const loginSection = document.querySelector('.admin-login');
    const adminContainer = document.querySelector('.admin-container');

    if (!loginForm || !loginSection || !adminContainer) return;

    // Check if already authenticated
    if (sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true') {
        showAdmin(loginSection, adminContainer);
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pwd = loginForm.querySelector('#admin-password').value;

        if (pwd === CONFIG.adminPassword) {
            sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
            showAdmin(loginSection, adminContainer);
        } else {
            const error = loginForm.querySelector('.login-error');
            if (error) {
                error.textContent = 'Mot de passe incorrect.';
                error.style.display = 'block';
            }
        }
    });

    // Tabs
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
            const panel = document.getElementById(tab.dataset.panel);
            if (panel) panel.classList.add('active');
        });
    });

    // Logout
    const logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem(ADMIN_AUTH_KEY);
            loginSection.style.display = 'flex';
            adminContainer.classList.remove('active');
        });
    }
}

function showAdmin(loginSection, adminContainer) {
    loginSection.style.display = 'none';
    adminContainer.classList.add('active');
    loadAdminData();
}

function loadAdminData() {
    loadStats();
    loadOrders();
    loadDemos();
    loadEmails();
    loadTunnel();
}

function loadStats() {
    const orders = getData('orders');
    const demos = getData('demos');
    const emails = getData('registrations');
    const tunnel = getData('tunnel');

    setStatValue('stat-orders', orders.length);
    setStatValue('stat-demos', demos.length);
    setStatValue('stat-emails', emails.length);
    setStatValue('stat-revenue', orders.reduce((sum, o) => sum + (o.total || 0), 0).toFixed(2) + '€');
}

function loadOrders() {
    const container = document.getElementById('orders-list');
    if (!container) return;

    const orders = getData('orders');

    if (orders.length === 0) {
        container.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: var(--space-8);">Aucune commande pour le moment.</td></tr>';
        return;
    }

    container.innerHTML = orders.reverse().map(order => `
    <tr>
      <td><strong style="color: var(--color-accent-cyan);">${order.id}</strong></td>
      <td>${new Date(order.date).toLocaleDateString('fr-FR')}</td>
      <td>${order.customer.firstName} ${order.customer.lastName}<br>
        <small style="color: var(--color-text-muted);">${order.customer.email}</small>
      </td>
      <td>${order.items.map(i => `${i.icon} ${i.name} ×${i.quantity}`).join('<br>')}</td>
      <td><strong>${order.total.toFixed(2)}€</strong></td>
      <td><span class="badge ${order.status === 'paid' ? 'badge-success' : 'badge-warning'}">${getStatusLabel(order.status)}</span></td>
    </tr>
  `).join('');
}

function loadDemos() {
    const container = document.getElementById('demos-list');
    if (!container) return;

    const demos = getData('demos');

    if (demos.length === 0) {
        container.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: var(--space-8);">Aucune demande de démo.</td></tr>';
        return;
    }

    container.innerHTML = demos.reverse().map(demo => `
    <tr>
      <td>${new Date(demo.date).toLocaleDateString('fr-FR')}</td>
      <td><span class="badge">${demo.productName}</span></td>
      <td>${demo.email}</td>
      <td>${formatDemoDetails(demo.details)}</td>
      <td><span class="badge ${demo.status === 'pending' ? 'badge-warning' : 'badge-success'}">${demo.status === 'pending' ? 'En attente' : 'Traité'}</span></td>
    </tr>
  `).join('');
}

function loadEmails() {
    const container = document.getElementById('emails-list');
    if (!container) return;

    const emails = getData('registrations');

    if (emails.length === 0) {
        container.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: var(--space-8);">Aucun email inscrit.</td></tr>';
        return;
    }

    container.innerHTML = emails.reverse().map(reg => `
    <tr>
      <td>${reg.email}</td>
      <td>${new Date(reg.date).toLocaleDateString('fr-FR')}</td>
      <td><code style="color: var(--color-accent-green);">${reg.code || reg.discountCode || 'N/A'}</code></td>
    </tr>
  `).join('');
}

function loadTunnel() {
    const container = document.getElementById('tunnel-timeline');
    if (!container) return;

    const tunnel = getData('tunnel');

    if (tunnel.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: var(--space-8); color: var(--color-text-muted);">Aucune activité enregistrée.</p>';
        return;
    }

    container.innerHTML = tunnel.reverse().map(event => `
    <div class="tunnel-event">
      <div class="event-time">${new Date(event.date).toLocaleString('fr-FR')}</div>
      <div class="event-title">${getEventIcon(event.type)} ${getEventLabel(event.type)}</div>
      <div class="event-desc">${event.description}</div>
      <div style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">📧 ${event.email}</div>
    </div>
  `).join('');
}

// Helpers
function getData(type) {
    try {
        return JSON.parse(localStorage.getItem(`obj3d_admin_${type}`)) || [];
    } catch {
        return [];
    }
}

function setStatValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function getStatusLabel(status) {
    const labels = {
        'pending': 'En attente',
        'paid': 'Payé',
        'reserved': 'Réservé',
        'shipped': 'Expédié',
        'completed': 'Terminé'
    };
    return labels[status] || status;
}

function getEventIcon(type) {
    const icons = {
        'demo_request': '🔍',
        'order_placed': '🛒',
        'payment_received': '💰',
        'reservation': '📋',
        'registration': '📧'
    };
    return icons[type] || '📌';
}

function getEventLabel(type) {
    const labels = {
        'demo_request': 'Demande de démo',
        'order_placed': 'Nouvelle commande',
        'payment_received': 'Paiement reçu',
        'reservation': 'Réservation',
        'registration': 'Inscription'
    };
    return labels[type] || type;
}

function formatDemoDetails(details) {
    if (!details) return 'N/A';

    const parts = [];
    if (details.text1) parts.push(`Texte 1: <strong>"${details.text1}"</strong>`);
    if (details.text2) parts.push(`Texte 2: <strong>"${details.text2}"</strong>`);
    if (details.location) parts.push(`Lieu: <strong>"${details.location}"</strong>`);
    if (details.fileName) parts.push(`Fichier: <strong>${details.fileName}</strong>`);
    if (details.notes) parts.push(`Notes: ${details.notes}`);

    return parts.join('<br>') || 'N/A';
}
