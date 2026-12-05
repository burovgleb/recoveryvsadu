import { defineConfig } from 'astro/config';

const site = new URL(process.env.SITE_URL || 'http://localhost:4321/');
export default defineConfig({
  site: site.origin,
  base: site.pathname,
  // The original Tilda links omit the final slash. Generated site links use directory URLs.
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
});
