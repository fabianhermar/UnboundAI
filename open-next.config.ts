import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig({
  // Stateless zero-retention deployment: no R2/KV incremental cache required
});
