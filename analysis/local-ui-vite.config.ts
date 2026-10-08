import config from '../vite.config';

// Test-only: handoff capture files must not trigger browser reloads.
export default {
  ...config,
  server: { ...config.server, watch: { ignored: ['**/analysis/**'] } },
};
