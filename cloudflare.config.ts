import { bindings, defineConfig, exports, triggers } from 'cf/config';
import * as entrypoint from './src/index.js' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'lord-licorice',
    entrypoint,
    compatibilityDate: '2026-12-17',
    workersDev: true,
    observability: { enabled: true, logs: { enabled: true } },
    triggers: [triggers.scheduled({ schedule: '*/5 * * * *' })],
    exports: { Gateway: exports.durableObject({ storage: 'sqlite' }) },
    env: {
      DISCORD_TOKEN: bindings.secret(),
      DISCORD_PUBLIC_KEY: bindings.secret(),
      // One stupid question per person, per server, every 10 seconds.
      COOLDOWN: bindings.rateLimit({ namespace: '7301', simple: { limit: 1, period: 10 } }),
    },
  },
});
