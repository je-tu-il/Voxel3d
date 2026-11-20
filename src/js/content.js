// ========================================
// 🎨 EDITABLE SITE CONTENT
// ========================================
// Change ANY text, price, or settings here!
// After editing, run: npm run dev
// ========================================

export const SITE = {
    name: 'VoxelPrint',
    tagline: 'Impressions 3D Sur Mesure',
    logo: '🎲',  // Replace with <img> tag when you have a logo file
    email: 'contact@voxelprint.fr',
    copyright: `© ${new Date().getFullYear()} VoxelPrint. Tous droits réservés.`,
    currency: '€',
    discountPercent: 10,
    adminPassword: '@19283746', // ⚠️ Change this!
};

// ========================================
// HERO (Landing page)
// ========================================
export const HERO = {
    title: "L'Art de la<br>Création <span class='gradient-text'>3D</span>",
    subtitle: "Des sculptures uniques imprimées en 3D : illusions optiques, cartes en relief de vos lieux préférés, et vos parcours GPX immortalisés.",
    cta1: { text: 'Découvrir nos créations', href: '/products.html' },
    cta2: { text: 'Comment ça marche ?', href: '/#how-it-works' },
};

// ========================================
// STATS (Landing page counters)
// ========================================
export const STATS = [
    { value: 500, suffix: '+', label: 'Créations livrées' },
    { value: 50, suffix: '+', label: 'Modèles uniques' },
    { value: 98, suffix: '%', label: 'Clients satisfaits' },
    { value: 48, suffix: 'h', label: 'Délai de livraison' },
];

// ========================================
// HOW IT WORKS
// ========================================
export const STEPS = [
    { number: '1', title: 'Choisissez votre produit', desc: "Sélectionnez parmi nos créations : illusion dual texte, carte 3D de lieu ou map GPX." },
    { number: '2', title: 'Personnalisez', desc: "Envoyez vos textes, votre adresse ou votre fichier GPX. Demandez une démo gratuite !" },
    { number: '3', title: 'Recevez votre création', desc: "Nous imprimons et livrons votre pièce unique dans les 48h après validation." },
];

// ========================================
// PRODUCTS
// ========================================
export const PRODUCTS = [
    {
        id: 'dual-text',
        name: 'Dual Texte Illusion 3D',
        slug: 'product-dual-text',
        category: 'Illusion Optique',
        description: "Une sculpture 3D qui affiche deux mots différents selon l'angle de vue. Un effet bluffant qui surprend à chaque regard. Parfait comme cadeau personnalisé ou décoration unique.",
        shortDesc: "Deux textes, une sculpture. L'illusion parfaite.",
        price: 29.99,
        icon: '🔤',
        emoji: '✨',
        features: [
            'Personnalisation totale des 2 textes',
            'Impression PLA haute qualité',
            'Plusieurs tailles disponibles',
            'Livraison partout en France',
            'Effet garanti à 100%'
        ],
        demoFields: ['text1', 'text2', 'email'],
        options: [
            { label: 'Petite (10cm)', price: 29.99 },
            { label: 'Moyenne (15cm)', price: 39.99 },
            { label: 'Grande (20cm)', price: 49.99 }
        ],
        // Subtle CRO: urgency + social proof
        badge: '⭐ Best-seller',
        socialProof: '127 commandes ce mois',
        urgency: '',
    },
    {
        id: '3d-map',
        name: 'Map 3D de Lieu',
        slug: 'product-3d-map',
        category: 'Cartographie 3D',
        description: "Transformez n'importe quel lieu en une magnifique carte 3D imprimée. Votre quartier, votre ville, un lieu qui vous est cher... immortalisé en relief.",
        shortDesc: 'Votre lieu préféré en relief 3D.',
        price: 49.99,
        icon: '🗺️',
        emoji: '🏔️',
        features: [
            "N'importe quel lieu dans le monde",
            'Relief topographique précis',
            'Noms de rues en relief',
            'Cadre inclus (optionnel)',
            "Haute résolution d'impression"
        ],
        demoFields: ['location', 'email'],
        options: [
            { label: 'Standard (15x15cm)', price: 49.99 },
            { label: 'Large (20x20cm)', price: 69.99 },
            { label: 'XL (30x30cm)', price: 89.99 }
        ],
        badge: '🎁 Idée cadeau',
        socialProof: '89 commandes ce mois',
        urgency: '',
    },
    {
        id: 'gpx-map',
        name: 'Map 3D depuis GPX',
        slug: 'product-gpx-map',
        category: 'Cartographie 3D',
        description: "Envoyez votre fichier GPX (randonnée, vélo, course...) et recevez une magnifique carte 3D de votre parcours avec le tracé en relief. Le souvenir parfait de vos aventures.",
        shortDesc: 'Votre parcours GPX en sculpture 3D.',
        price: 59.99,
        icon: '📍',
        emoji: '🚴',
        features: [
            'Compatible tous fichiers GPX',
            'Parcours mis en relief',
            "Données d'altitude intégrées",
            'Personnalisation des couleurs',
            'Cadre et socle inclus'
        ],
        demoFields: ['gpx', 'email'],
        options: [
            { label: 'Standard (15x15cm)', price: 59.99 },
            { label: 'Large (20x20cm)', price: 79.99 },
            { label: 'XL (30x30cm)', price: 99.99 }
        ],
        badge: '🏃 Sportifs',
        socialProof: '64 commandes ce mois',
        urgency: '',
    }
];

// ========================================
// DISCOUNT POPUP
// ========================================
export const DISCOUNT_POPUP = {
    title: '🎉 Offre spéciale !',
    text: `Inscrivez-vous et obtenez <strong>-${10}%</strong> sur votre première commande.`,
    delayMs: 20000, // Show after 20s
    placeholder: 'votre@email.com',
    buttonText: 'Obtenir -10%',
};

// ========================================
// NEWSLETTER (Landing page)
// ========================================
export const NEWSLETTER = {
    title: `🎁 -${10}% sur votre 1ère commande`,
    subtitle: "Inscrivez votre email et recevez immédiatement votre code promo de réduction.",
    placeholder: 'votre@email.com',
    buttonText: "Obtenir mon code",
};

// ========================================
// API KEYS (Replace with yours)
// ========================================
export const KEYS = {
    emailjsServiceId: 'YOUR_SERVICE_ID',
    emailjsTemplateId: 'YOUR_TEMPLATE_ID',
    emailjsPublicKey: 'YOUR_PUBLIC_KEY',
    stripePublicKey: 'pk_test_XXXX',
};

// ========================================
// Helpers
// ========================================
export function getProductById(id) {
    return PRODUCTS.find(p => p.id === id);
}
export function getProductBySlug(slug) {
    return PRODUCTS.find(p => p.slug === slug);
}
