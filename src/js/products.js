// ========================================
// Product Data & Configuration
// Re-exports from content.js for backward compat
// ========================================
import { PRODUCTS, SITE, KEYS, getProductById, getProductBySlug } from './content.js';

export { PRODUCTS, getProductById, getProductBySlug };

export const CONFIG = {
    siteName: SITE.name,
    siteTagline: SITE.tagline,
    currency: SITE.currency,
    discountPercent: SITE.discountPercent,
    adminPassword: SITE.adminPassword,
    emailjsServiceId: KEYS.emailjsServiceId,
    emailjsTemplateId: KEYS.emailjsTemplateId,
    emailjsPublicKey: KEYS.emailjsPublicKey,
    stripePublicKey: KEYS.stripePublicKey,
};
