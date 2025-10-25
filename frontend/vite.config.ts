import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Plugin to strip version suffix from imports during code transform
const stripVersionImports = {
  name: 'strip-version-imports',
  enforce: 'pre',
  transform(code) {
    // Replace "pkg@1.2.3" inside import strings with "pkg"
    return code.replace(/(["'])((?:@?[^'"\\]+?))@\d+(?:\.\d+)*\1/g, (_m, q, pkg) => {
      return `${q}${pkg}${q}`
    })
  },
};

export default defineConfig({
  plugins: [react(), stripVersionImports],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'lucide-react',
      'recharts',
      'motion/react',
      'sonner',
      'socket.io-client',
    ],
  },
  server: {
    port: 5173,
    host: true,
  },
});
