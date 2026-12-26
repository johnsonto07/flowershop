import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// The Corner Florist is a static app in public/shop/. Static hosts serve
// /shop/ as /shop/index.html; Vite's dev and preview servers would hand it
// to the React app instead, so rewrite it there too.
const rewriteShop: Connect.NextHandleFunction = (req, res, next) => {
  const [path, query] = (req.url ?? '').split('?');
  const suffix = query === undefined ? '' : '?' + query;
  if (path === '/shop') {
    // Relative asset paths need the trailing slash, as static hosts redirect.
    res.writeHead(301, { Location: '/shop/' + suffix }).end();
    return;
  }
  if (path === '/shop/') req.url = '/shop/index.html' + suffix;
  next();
};
const shopIndex: Plugin = {
  name: 'corner-florist-index',
  configureServer: (server) => void server.middlewares.use(rewriteShop),
  configurePreviewServer: (server) => void server.middlewares.use(rewriteShop),
};

// base './' so the production build loads from file:// inside Electron.
export default defineConfig({
  base: './',
  plugins: [shopIndex, react()],
  server: { host: '127.0.0.1', port: 5173 },
  build: { chunkSizeWarningLimit: 1500 },
});
