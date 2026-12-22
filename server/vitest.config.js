import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    env: {
      // Use the MongoDB binary saved by `npm run install:all` (same folder as src/config/db.js).
      MONGOMS_DOWNLOAD_DIR: fileURLToPath(
        new URL('../node_modules/.cache/mongodb-memory-server', import.meta.url),
      ),
    },
    // Test files share one in-memory database, so run them one at a time.
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 60000,
  },
});
