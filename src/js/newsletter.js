// ========================================
// Newsletter & Discount Module
// ========================================
import { CONFIG } from './products.js';
import { showToast } from './toast.js';

const REGISTERED_KEY = 'obj3d_registered_emails';
const DISCOUNT_CODE_KEY = 'obj3d_discount_code';

function generateDiscountCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'OBJ3D-';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

export function registerEmail(email) {
    if (!email || !email.includes('@')) {
        showToast('Veuillez entrer un email valide.', 'error');
        return null;
    }

    const emails = getRegisteredEmails();

    if (emails.find(e => e.email === email)) {
        showToast('Cet email est déjà inscrit !', 'warning');
        return null;
    }

    const code = generateDiscountCode();

    emails.push({
        email,
        date: new Date().toISOString(),
        discountCode: code
    });

    localStorage.setItem(REGISTERED_KEY, JSON.stringify(emails));
    localStorage.setItem(DISCOUNT_CODE_KEY, code);

    // Save to admin data
    saveToAdmin('registrations', { email, date: new Date().toISOString(), code });

    showToast(`🎉 Code promo: ${code} (-${CONFIG.discountPercent}%)`, 'success', 6000);
    return code;
}

export function getRegisteredEmails() {
    try {
        return JSON.parse(localStorage.getItem(REGISTERED_KEY)) || [];
    } catch {
        return [];
    }
}

// Save data to admin storage
function saveToAdmin(type, data) {
    const key = `obj3d_admin_${type}`;
    try {
        const existing = JSON.parse(localStorage.getItem(key)) || [];
        existing.push(data);
        localStorage.setItem(key, JSON.stringify(existing));
    } catch {
        localStorage.setItem(key, JSON.stringify([data]));
    }
}

// Init discount popup
export function initDiscountPopup() {
    const popup = document.querySelector('.discount-popup');
    if (!popup) return;

    // Check if already registered/dismissed
    const dismissed = sessionStorage.getItem('obj3d_popup_dismissed');
    const emails = getRegisteredEmails();
    if (dismissed || emails.length > 0) return;

    // Show after 25 seconds
    setTimeout(() => {
        popup.classList.add('active');
    }, 25000);

    // Close button
    const closeBtn = popup.querySelector('.discount-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            popup.classList.remove('active');
            sessionStorage.setItem('obj3d_popup_dismissed', 'true');
        });
    }

    // Form submit
    const form = popup.querySelector('.discount-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input[type="email"]');
            if (input) {
                const code = registerEmail(input.value);
                if (code) {
                    popup.classList.remove('active');
                    sessionStorage.setItem('obj3d_popup_dismissed', 'true');
                }
            }
        });
    }
}
