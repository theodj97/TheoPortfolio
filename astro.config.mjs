import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set SITE_URL at build time (https://…) to emit canonical, hreflang and Open Graph URLs.
  site: process.env.SITE_URL || undefined,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es', 'fr'],
    routing: { prefixDefaultLocale: false },
  },
  devToolbar: { enabled: false },
});
