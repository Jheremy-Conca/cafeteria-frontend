export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return;
  const { data } = await useSupabase().auth.getSession();
  if (!data.session) return navigateTo('/login');
});
