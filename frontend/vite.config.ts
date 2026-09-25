import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import https from 'node:https'
import url from 'node:url'

function ttsProxyPlugin(): Plugin {
  return {
    name: 'tts-proxy',
    configureServer(server) {
      server.middlewares.use('/api/tts/voice', (req, res) => {
        const reqUrl = url.parse(req.url || '', true);
        const text = (reqUrl.query.text as string) || '';
        const lang = (reqUrl.query.lang as string) || 'bn';

        if (!text) {
          res.statusCode = 400;
          res.end('Missing text query parameter');
          return;
        }

        let tl = 'en';
        const l = lang.toLowerCase();
        if (l.startsWith('hi')) tl = 'hi';
        else if (l.startsWith('bn')) tl = 'bn';
        else if (l.startsWith('pa')) tl = 'pa';
        else if (l.startsWith('te')) tl = 'te';
        else if (l.startsWith('or')) tl = 'or';
        else if (l.startsWith('as')) tl = 'bn'; // Assamese phonetics align with Bengali
        else if (l.startsWith('en')) tl = 'en';

        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${tl}&client=tw-ob`;

        const proxyReq = https.get(
          ttsUrl,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 200, {
              'Content-Type': 'audio/mpeg',
              'Cache-Control': 'public, max-age=86400',
              'Access-Control-Allow-Origin': '*'
            });
            proxyRes.pipe(res);
          }
        );

        proxyReq.on('error', (err) => {
          res.statusCode = 502;
          res.end(err.message);
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), ttsProxyPlugin()],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          leaflet: ['leaflet'],
          icons: ['lucide-react']
        }
      }
    }
  }
})

