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
  nitro: { preset: 'cloudflare_module' },
  runtimeConfig: {
    public: {
      siteUrl: '',
      nombreLocal: 'Cafetería',
      apiUrl: '',
      supabaseUrl: '',
      supabaseKey: '',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'Cafetería',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    },
  },
});
