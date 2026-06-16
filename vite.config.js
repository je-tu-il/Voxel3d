import { defineConfig } from 'vite'
import { resolve } from 'path'
import { realpathSync } from 'fs'

// Fix: resolve actual root path to handle E: <-> L: drive mapping
const root = realpathSync(process.cwd())

export default defineConfig({
  root,
  server: {
    fs: {
      strict: false,
      allow: ['E:\\', 'L:\\', root, '.']
    }
  },
  resolve: {
    // Ensure consistent path resolution
    preserveSymlinks: false
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        products: resolve(root, 'products.html'),
        'product-dual-text': resolve(root, 'product-dual-text.html'),
        'product-3d-map': resolve(root, 'product-3d-map.html'),
        'product-gpx-map': resolve(root, 'product-gpx-map.html'),
        cart: resolve(root, 'cart.html'),
        checkout: resolve(root, 'checkout.html'),
        admin: resolve(root, 'admin.html'),
      },
    },
  },
})
