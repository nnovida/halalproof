import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import { fileURLToPath } from 'node:url';
import { cpSync, createReadStream, existsSync, statSync } from 'node:fs';
import { join, normalize, resolve, sep } from 'node:path';

// The contract sources live one workspace up; the demo imports the same
// simulator and Merkle helpers the tests drive.
const contractSrc = fileURLToPath(new URL('../contracts/src', import.meta.url));

// What compactc wrote: prover/verifier keys, zkir and the integrity manifest.
// On Preview, 1AM proves each call with these, fetched from /zk/halalproof/.
const zkSource = join(contractSrc, 'managed', 'halalproof');
const ZK_URL = '/zk/halalproof/';
const ZK_PARTS = ['compiler', 'keys', 'zkir'];

// Dev server: stream the artifacts straight from the compiler output.
function serveZkArtifacts(): Plugin {
  return {
    name: 'halalproof-zk-artifacts:serve',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] ?? '';
        if (!url.startsWith(ZK_URL)) return next();
        const rel = normalize(decodeURIComponent(url.slice(ZK_URL.length)));
        const file = join(zkSource, rel);
        const inside = ZK_PARTS.some((p) => file.startsWith(join(zkSource, p) + sep));
        if (!inside || !existsSync(file) || !statSync(file).isFile()) {
          res.statusCode = 404;
          res.end('not found');
          return;
        }
        res.setHeader('Content-Type', file.endsWith('.json') ? 'application/json' : 'application/octet-stream');
        res.setHeader('Content-Length', String(statSync(file).size));
        createReadStream(file).pipe(res);
      });
    },
  };
}

// Build: copy them next to the bundle. Build only, so test runs that load
// this config never copy ~240 MB anywhere.
function copyZkArtifacts(): Plugin {
  let outDir = 'dist';
  return {
    name: 'halalproof-zk-artifacts:copy',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const missing = ZK_PARTS.filter((p) => !existsSync(join(zkSource, p)));
      if (missing.length) {
        this.warn(
          `ZK artifacts missing (${missing.join(', ')}): run "npm run compile". The simulator works; Preview calls cannot be proved.`,
        );
      }
      for (const p of ZK_PARTS) {
        if (existsSync(join(zkSource, p)))
          cpSync(join(zkSource, p), join(outDir, 'zk', 'halalproof', p), { recursive: true });
      }
    },
  };
}

export default defineConfig({
  // wasm comes first: the Midnight runtime ships a wasm module. The build
  // targets esnext, so top-level await needs no plugin.
  plugins: [wasm(), react(), serveZkArtifacts(), copyZkArtifacts()],
  resolve: {
    alias: { '@contract': contractSrc },
  },
  server: {
    fs: { allow: ['..'] },
  },
  // The preview is reached through a tunnel host, which Vite blocks by default.
  preview: {
    allowedHosts: ['.trycloudflare.com', 'localhost'],
  },
  build: {
    target: 'esnext',
    // The ledger and runtime wasm glue is large by nature; the Preview code is
    // its own chunk, loaded only when someone switches to Preview.
    chunkSizeWarningLimit: 4096,
  },
  optimizeDeps: {
    esbuildOptions: { target: 'esnext' },
  },
});
