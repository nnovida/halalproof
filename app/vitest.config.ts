import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

// The tests run against the same aliases as the app, in Node.
export default mergeConfig(viteConfig, defineConfig({ test: { environment: 'node' } }));
