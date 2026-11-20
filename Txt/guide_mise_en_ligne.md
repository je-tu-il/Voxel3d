# 🚀 Guide Complet — Rendre VoxelPrint Opérationnel

> Ce guide couvre tout ce qu'il faut pour passer d'un site vitrine à une boutique **réellement fonctionnelle** : emails, paiement, automatisation, analytics.

---

## 📋 Vue d'ensemble des étapes

```
Étape 1 — Emails transactionnels    (EmailJS — gratuit jusqu'à 200/mois)
Étape 2 — Système de paiement       (Stripe — 1,5% + 0,25€ par transaction)
Étape 3 — Automatisations           (Make.com — 1000 opérations/mois gratuit)
Étape 4 — Liste email marketing     (Brevo — gratuit jusqu'à 300 emails/jour)
Étape 5 — Déploiement en ligne      (Netlify — gratuit)
Étape 6 — Analytics trafic          (Plausible ou Google Analytics 4)
Étape 7 — Panel Admin               (intégré au site)
```

---

## ÉTAPE 1 — Emails Transactionnels avec EmailJS

> **Objectif** : Recevoir un email à chaque demande d'aperçu, chaque inscription, chaque commande.

### 1.1 Créer un compte EmailJS

1. Rendez-vous sur **https://www.emailjs.com** → Créer un compte gratuit
2. Dans le dashboard EmailJS :
   - Cliquez **Add New Service** → choisissez **Gmail** (ou autre)
   - Connectez votre Gmail `contact@voxelprint.fr`
   - Notez le **Service ID** (ex: `service_abc123`)

### 1.2 Créer les templates d'emails

Créez **3 templates** dans EmailJS (Email Templates → Create New Template) :

#### Template 1 — Demande d'aperçu (toutes demandes démo)
```
Subject: 🎨 Nouvelle demande d'aperçu — {{product_name}}

Nouveau prospect !

Produit : {{product_name}}
Email : {{user_email}}
Détails : {{details}}
Date : {{date}}

Répondre à : {{reply_to}}
```
→ Notez le **Template ID** (ex: `template_demo_xxx`)

#### Template 2 — Confirmation client (reçu par le prospect)
```
Subject: ✅ Votre demande d'aperçu VoxelPrint est reçue !

Bonjour,

Merci pour votre intérêt ! Nous avons bien reçu votre demande pour :
**{{product_name}}**

Nous vous envoyons votre aperçu 3D sous 24h.

À très bientôt,
L'équipe VoxelPrint
```
→ Notez le **Template ID** (ex: `template_confirm_xxx`)

#### Template 3 — Nouvel inscrit newsletter
```
Subject: 📧 Nouvel inscrit newsletter — {{email}}

Email : {{email}}
Date : {{date}}
Code promo généré : {{code}}
```

### 1.3 Récupérer vos clés

Dans EmailJS → Account → **API Keys** :
- Copiez votre **Public Key** (ex: `user_xxxxxxxxxxx`)

### 1.4 Configurer dans VoxelPrint

Ouvrez `src/js/content.js` et modifiez :

```javascript
export const KEYS = {
    emailjsServiceId:  'service_VOTRE_ID',    // ← coller ici
    emailjsTemplateId: 'template_demo_XXXX',  // ← template demande aperçu
    emailjsPublicKey:  'user_VOTRE_CLE',      // ← clé publique
    stripePublicKey:   'pk_test_XXXX',        // ← voir étape 2
};
```

### 1.5 Activer EmailJS dans le code

Ajoutez dans `index.html` dans le `<head>` :

```html
<script type="text/javascript" src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
<script>emailjs.init("user_VOTRE_CLE_PUBLIQUE");</script>
```

Puis dans `src/js/demo.js`, ajoutez l'envoi EmailJS dans chaque `submitForm()` :

```javascript
// Après la sauvegarde localStorage, ajouter :
emailjs.send('service_VOTRE_ID', 'template_demo_XXXX', {
    product_name: 'Dual Texte Illusion 3D',
    user_email: formData.email,
    details: JSON.stringify(formData),
    date: new Date().toLocaleDateString('fr-FR'),
    reply_to: formData.email
});
```

> ✅ **Test** : Soumettez une demande de démo → vous devriez recevoir l'email en quelques secondes.

---

## ÉTAPE 2 — Système de Paiement avec Stripe

> **Objectif** : Accepter les paiements CB, Apple Pay, Google Pay directement sur le site.

### 2.1 Créer un compte Stripe

1. Rendez-vous sur **https://stripe.com/fr** → Créer un compte
2. Complétez votre profil (SIRET, RIB pour les virements)
3. Mode **Test** d'abord, puis **Activer les paiements en direct** après vérification

### 2.2 Récupérer les clés API

Dans Stripe Dashboard → Développeurs → Clés API :
- **Clé publiable (test)** : `pk_test_51...` → à mettre dans `content.js`
- **Clé secrète (test)** : `sk_test_51...` → à garder côté serveur uniquement

> ⚠️ **IMPORTANT** : La clé secrète ne doit JAMAIS être dans le code frontend visible.

### 2.3 Option A — Stripe Payment Links (le plus simple, recommandé pour démarrer)

Pour chaque produit/option, créez un **Payment Link** Stripe :

1. Stripe Dashboard → **Payment Links** → Créer un lien
2. Ajoutez votre produit (nom, prix, image)
3. Configurez la **page de redirection** vers `/merci.html`
4. Copiez le lien (ex: `https://buy.stripe.com/test_xxx`)

Puis dans `product-dual-text.html`, remplacez le bouton "Ajouter au panier" par :

```html
<!-- Petite 10cm -->
<a href="https://buy.stripe.com/test_xxx_small" class="btn btn-primary btn-lg">
    💳 Payer 29,99€ — Petite (10cm)
</a>
```

> ✅ **Avantage** : Zéro backend requis. Stripe gère tout (CB, Apple Pay, reçus, TVA).

### 2.4 Option B — Stripe.js intégré (plus avancé)

Si vous voulez garder le panier intégré, vous aurez besoin d'un backend minimal.

**Solution recommandée : Netlify Functions** (serverless, gratuit jusqu'à 125k appels/mois)

Créez `netlify/functions/create-checkout.js` :

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
    const { items } = JSON.parse(event.body);
    
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: items.map(item => ({
            price_data: {
                currency: 'eur',
                product_data: { name: item.name },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${process.env.SITE_URL}/merci.html`,
        cancel_url: `${process.env.SITE_URL}/cart.html`,
    });
    
    return {
        statusCode: 200,
        body: JSON.stringify({ id: session.id }),
    };
};
```

Dans `netlify.toml`, ajoutez :
```toml
[build.environment]
  STRIPE_SECRET_KEY = "sk_live_XXXX"
  SITE_URL = "https://voxelprint.netlify.app"
```

### 2.5 Configurer les webhooks (pour confirmer les paiements)

1. Stripe → Développeurs → Webhooks → Ajouter un endpoint
2. URL : `https://votre-site.netlify.app/.netlify/functions/webhook`
3. Événements à écouter : `checkout.session.completed`, `payment_intent.succeeded`

### 2.6 Tarifs Stripe France

| Type | Frais |
|---|---|
| Carte EU standard | 1,5% + 0,25€ |
| Carte non-EU | 2,5% + 0,25€ |
| Apple Pay / Google Pay | Même tarif que CB |
| Virement vers votre compte | 2 jours ouvrés |

---

## ÉTAPE 3 — Automatisations avec Make.com

> **Objectif** : Connecter tout ensemble sans code — emails → CRM → notifications → Slack.

### 3.1 Créer un compte Make.com

1. **https://make.com** → Créer un compte gratuit
2. 1000 opérations/mois gratuites (largement suffisant pour commencer)

### 3.2 Scénario 1 — Notification Telegram/Slack à chaque commande Stripe

```
Déclencheur: Stripe — Nouveau paiement reçu
→ Action 1: Telegram — Envoyer un message
  "💰 Nouvelle commande ! {{customer.name}} — {{amount}}€ — {{product}}"
→ Action 2: Gmail — Envoyer email de confirmation au client
→ Action 3: Google Sheets — Ajouter une ligne dans votre tableau de bord
```

### 3.3 Scénario 2 — Lead Magnet automatique

```
Déclencheur: Webhook (appelé depuis EmailJS lors d'une inscription)
→ Action 1: Brevo — Ajouter le contact à la liste "Prospects"
→ Action 2: Brevo — Envoyer l'email avec le PDF "Guide Cadeau 3D"
→ Action 3: Google Sheets — Logger l'email + date + source
```

### 3.4 Scénario 3 — Relance automatique des devis en attente

```
Déclencheur: Planifié — Tous les lundis à 9h00
→ Action: Google Sheets — Lire les demandes d'aperçu > 3 jours sans réponse
→ Action: Gmail — Envoyer un email de relance personnalisé
```

### 3.5 Créer un webhook Make depuis votre site

Dans Make → Créer un scénario → Webhook → Copier l'URL webhook.

Ajoutez dans `src/js/newsletter.js`, dans `registerEmail()` :

```javascript
// Appeler Make webhook
fetch('https://hook.make.com/VOTRE_WEBHOOK_ID', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, date: new Date().toISOString(), source: 'newsletter' })
});
```

---

## ÉTAPE 4 — Liste Email Marketing avec Brevo

> **Objectif** : Gérer votre liste email, envoyer des campagnes, automatiser les séquences.

### 4.1 Créer un compte Brevo (ex-Sendinblue)

1. **https://www.brevo.com/fr** → Gratuit jusqu'à 300 emails/jour
2. Validez votre domaine expéditeur (contact@voxelprint.fr)

### 4.2 Créer votre séquence de bienvenue automatique

Dans Brevo → Automations → Créer un workflow :

```
Déclencheur: Nouveau contact ajouté à la liste "Prospects"
↓ Immédiatement
Email 1: "Voici votre Guide Cadeau 3D + votre code -10%"
↓ J+2
Email 2: "Comment choisir entre nos 3 créations ?"
↓ J+5
Email 3: "Ils ont adoré leur création VoxelPrint" (témoignages)
↓ J+10 (si pas encore commandé)
Email 4: "Votre code -10% expire bientôt..."
```

### 4.3 Lier Brevo à votre site

Dans Brevo → SMTP & API → Générer une clé API.

Ajoutez dans Make.com le module Brevo pour ajouter automatiquement chaque prospect.

---

## ÉTAPE 5 — Déploiement en ligne avec Netlify

### 5.1 Créer un compte Netlify

1. **https://www.netlify.com** → Connectez votre compte GitHub
2. Poussez votre projet sur GitHub si ce n'est pas déjà fait

### 5.2 Déployer le site

```bash
# Dans votre terminal, depuis le dossier Obj3D :
git init
git add .
git commit -m "feat: VoxelPrint v2 - refonte complète"
git remote add origin https://github.com/votre-compte/voxelprint
git push -u origin main
```

Dans Netlify → New Site → Import from GitHub → Sélectionner votre repo

Configuration :
- **Build command** : `npm run build`
- **Publish directory** : `dist`
- **Node version** : 18

### 5.3 Variables d'environnement Netlify

Dans Netlify → Site Settings → Environment Variables :

```
STRIPE_SECRET_KEY = sk_live_XXXX
SITE_URL = https://voxelprint.netlify.app
```

### 5.4 Domaine personnalisé

1. Netlify → Domain Settings → Add Custom Domain
2. Entrez `voxelprint.fr` (ou votre domaine)
3. Pointez vos DNS vers Netlify (CNAME record)
4. SSL/HTTPS est automatique (Let's Encrypt)

---

## ÉTAPE 6 — Analytics Trafic

### Option A — Plausible (recommandé, RGPD-friendly, pas de cookie banner)

1. **https://plausible.io** — 9€/mois après essai gratuit
2. Ajoutez dans `<head>` de toutes vos pages :

```html
<script defer data-domain="voxelprint.fr" src="https://plausible.io/js/script.js"></script>
```

3. Vous aurez : visiteurs uniques, pages vues, sources, appareils, conversions.

### Option B — Google Analytics 4 (gratuit, plus complexe)

1. **https://analytics.google.com** → Créer une propriété
2. Récupérez votre **Measurement ID** (G-XXXXXXXXXX)
3. Ajoutez dans `<head>` :

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

4. Configurez des **événements de conversion** :
   - Formulaire démo soumis → `gtag('event', 'generate_lead')`
   - Inscription newsletter → `gtag('event', 'sign_up')`
   - Commande payée → `gtag('event', 'purchase', { value: amount })`

---

## ÉTAPE 7 — Panel Admin VoxelPrint

Le panel admin est **intégré directement dans votre site** à `/admin.html`.

### Accès

- URL : `https://voxelprint.fr/admin.html`
- Mot de passe par défaut : `admin3d2024` → **À CHANGER IMMÉDIATEMENT**

Pour changer le mot de passe, modifiez dans `src/js/content.js` :
```javascript
adminPassword: 'VotreNouveauMotDePasse2026!'
```

### Ce que le panel affiche

| Section | Données |
|---|---|
| **Vue d'ensemble** | CA total, commandes, devis, leads, taux de conversion |
| **Tunnel de vente** | Visualisation étape par étape, taux de chute |
| **Commandes** | Toutes les commandes avec statuts, actions |
| **Devis / Aperçus** | Demandes d'aperçu à traiter |
| **Leads & Emails** | Liste des inscrits, export CSV |
| **Trafic** | Pages vues, appareils, sources |
| **Paramètres** | Config, export données, réinitialisation |

### Tracking automatique

Le tracking est géré par `src/js/admin.js` — chaque visite de page, soumission de formulaire et commande est automatiquement enregistrée dans le localStorage du navigateur.

> ⚠️ **Limitation** : Le localStorage est propre à chaque appareil. Pour un vrai multi-device, il faudra connecter une base de données (Supabase gratuit ou Firebase).

---

## 🔗 Connexion Base de Données (optionnel, pour aller plus loin)

### Supabase — Base de données PostgreSQL gratuite

1. **https://supabase.com** → Créer un projet gratuit
2. Créez les tables :

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  customer_email TEXT,
  customer_name TEXT,
  items JSONB,
  total DECIMAL,
  status TEXT DEFAULT 'pending',
  stripe_session_id TEXT
);

CREATE TABLE demo_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  product TEXT,
  email TEXT,
  details JSONB,
  status TEXT DEFAULT 'pending'
);

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  email TEXT UNIQUE,
  discount_code TEXT,
  source TEXT
);
```

3. Récupérez l'**API URL** et la **clé anon** dans Settings → API

4. Installez le client Supabase :
```bash
npm install @supabase/supabase-js
```

5. Dans `src/js/content.js`, ajoutez :
```javascript
supabaseUrl: 'https://XXXX.supabase.co',
supabaseKey: 'eyJXXXX...',
```

---

## 📊 Stack Recommandée — Résumé Coûts

| Service | Usage | Coût mensuel |
|---|---|---|
| **Netlify** | Hébergement + Functions | Gratuit (starter) |
| **Stripe** | Paiements | 1,5% + 0,25€/transac |
| **EmailJS** | Emails transactionnels | Gratuit (200/mois) |
| **Make.com** | Automatisations | Gratuit (1000 ops) |
| **Brevo** | Email marketing | Gratuit (300/jour) |
| **Plausible** | Analytics | 9€/mois |
| **Supabase** | Base de données | Gratuit (500MB) |
| **Total fixe** | | ~9€/mois |

> Pour < 50 commandes/mois, **tout peut fonctionner gratuitement** (sauf Plausible → utiliser GA4 à la place).

---

## ✅ Checklist de mise en ligne

- [ ] Compte EmailJS créé + templates configurés + clés dans `content.js`
- [ ] Compte Stripe créé + Payment Links créés pour chaque produit/option
- [ ] Webhook Stripe configuré vers Netlify Function
- [ ] Compte Make.com + scénarios d'automatisation actifs
- [ ] Compte Brevo + séquence de bienvenue configurée
- [ ] Site pushé sur GitHub
- [ ] Netlify connecté au repo + variables d'env configurées
- [ ] Domaine personnalisé configuré + SSL actif
- [ ] Analytics installé (GA4 ou Plausible)
- [ ] Mot de passe admin changé dans `content.js`
- [ ] Test complet : demande de démo → email reçu ✓
- [ ] Test complet : commande → paiement Stripe → email confirmation ✓
- [ ] Test complet : inscription newsletter → guide reçu ✓
- [ ] Panel admin accessible + données visibles ✓

---

## 🆘 Support & Ressources

| Ressource | Lien |
|---|---|
| EmailJS Doc | https://www.emailjs.com/docs/ |
| Stripe Doc FR | https://stripe.com/docs/payments/accept-a-payment |
| Make.com Tutoriels | https://www.make.com/en/help |
| Netlify Functions | https://docs.netlify.com/functions/overview/ |
| Supabase Quickstart | https://supabase.com/docs/guides/getting-started |
| Brevo Automation | https://help.brevo.com/hc/fr |

> 💬 Pour toute question spécifique sur la configuration, contactez-moi directement dans le chat.
