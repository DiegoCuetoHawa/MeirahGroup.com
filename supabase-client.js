/* Browser-safe Supabase configuration. Publishable keys are expected to be public.
   Never place a secret/service-role key in this file. */
(() => {
  const createClient = window.supabase?.createClient;
  if (typeof createClient !== "function") {
    window.meirahSupabase = null;
    console.error("Supabase JS did not load. Shared data features are unavailable.");
    return;
  }

  const url = "https://nlyootrzkcoaudewzeaa.supabase.co";
  const publishableKey = "sb_publishable_nsvT1v1H-Qt02uW8eeLBoA_6-fQBMVs";
  window.meirahSupabase = createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
      storage: window.sessionStorage,
    },
  });
})();

