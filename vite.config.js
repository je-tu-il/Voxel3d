import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  base: './',
  server: {
    fs: {
      strict: false
    }
  },
  resolve: {
    preserveSymlinks: false
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        lp: resolve(__dirname, 'lp.html'),
        merci: resolve(__dirname, 'merci.html'),
        products: resolve(__dirname, 'products.html'),
        'product-dual-text': resolve(__dirname, 'product-dual-text.html'),
        'product-3d-map': resolve(__dirname, 'product-3d-map.html'),
        'product-gpx-map': resolve(__dirname, 'product-gpx-map.html'),
        cart: resolve(__dirname, 'cart.html'),
        checkout: resolve(__dirname, 'checkout.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
})
