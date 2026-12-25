Deno.serve(() => new Response(JSON.stringify({ error: "bootstrap_disabled" }), {
  status: 410,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
}));

