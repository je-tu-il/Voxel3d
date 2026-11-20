# 🧊 VoxelPrint (Voxel3d) — Studio & Configurateur d'Objets 3D Personnalisés

[![Deploy to GitHub Pages](https://github.com/je-tu-il/Voxel3d/actions/workflows/deploy.yml/badge.svg)](https://github.com/je-tu-il/Voxel3d/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)

> **VoxelPrint** est une plateforme e-commerce et un studio de configuration 3D temps réel pour l'impression 3D sur-mesure. Créez des illusions typographiques double-texte, générez des cartes topographiques en relief ou visualisez des tracés GPX en 3D.

---

## 🌟 Configurateurs & Produits 3D

- 🔤 **Illusion Typographique Double-Texte (`product-dual-text.html`)** :
  - Tapez deux mots (ex: deux prénoms ou un message secret).
  - Visualisez en direct l'illusion anamorphique en 3D : sous un angle on lit le mot A, sous un autre on lit le mot B !
- 🗺️ **Carte Topographique Relief 3D (`product-3d-map.html`)** :
  - Choisissez n'importe quelle région, massif ou sommet mondial.
  - Génération de maillage de relief 3D prêt pour l'impression avec socle personnalisé.
- 🚴 **Visualiseur de Traces GPX en Relief (`product-gpx-map.html`)** :
  - Importez votre fichier GPX (randonnée, trail, course cycliste).
  - Rendu de votre tracé 3D illuminé sur le relief topographique réel.
- 🛒 **Tunnel E-Commerce Complet** :
  - Panier interactif (`cart.html`), passage de commande (`checkout.html`) et panneau de gestion des commandes (`admin.html`).

---

## 🛠️ Stack Technique

- **Frontend** : Vanilla JS moderne, CSS3 responsive, Three.js / WebGL
- **Bundler** : Vite 5 (configuration multi-pages Rollup)
- **CI/CD** : GitHub Actions (compilation et hébergement GitHub Pages)

---

## 💻 Développement Local

```bash
# Cloner le dépôt
git clone https://github.com/je-tu-il/Voxel3d.git
cd Voxel3d

# Installer les dépendances
npm install

# Lancer le serveur local
npm run dev

# Compiler pour la production
npm run build
```

---

## 📄 Licence

Ce projet est sous licence **MIT**. Voir le fichier [LICENSE](LICENSE) pour plus de détails.
