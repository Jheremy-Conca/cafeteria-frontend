export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/ui', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  routeRules: {
    '/admin/**': { ssr: false },
    '/mesero/**': { ssr: false },
    '/barra/**': { ssr: false },
    '/login': { ssr: false },
  },
  spaLoadingTemplate: 'spa-loading-template.html',
  nitro: { preset: 'cloudflare_module' },
  runtimeConfig: {
    public: {
      // Valores públicos: se toman al compilar y NUXT_PUBLIC_* puede sobrescribirlos al ejecutar.
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? '',
      yapeNumero: process.env.NUXT_PUBLIC_YAPE_NUMERO ?? '987485261',
      nombreLocal: process.env.NUXT_PUBLIC_NOMBRE_LOCAL ?? 'Café Central',
      apiUrl: process.env.NUXT_PUBLIC_API_URL ?? '',
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL ?? '',
      supabaseKey: process.env.NUXT_PUBLIC_SUPABASE_KEY ?? '',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'Café Central',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#d6246e' },
      ],
    },
  },
});
