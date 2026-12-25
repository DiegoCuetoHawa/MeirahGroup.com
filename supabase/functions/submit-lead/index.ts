import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const allowedOrigins = new Set([
  "https://meirahgroup.com",
  "https://www.meirahgroup.com",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
]);
const requests = new Map();
const maxPerWindow = 5;
const windowMs = 60_000;

function response(origin, status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Content-Type": "application/json; charset=utf-8",
      "Vary": "Origin",
      "Cache-Control": "no-store",
    },
  });
}

function limited(ip) {
  const now = Date.now();
  const current = requests.get(ip);
  if (!current || current.expiresAt <= now) {
    requests.set(ip, { count: 1, expiresAt: now + windowMs });
    return false;
  }
  current.count += 1;
  return current.count > maxPerWindow;
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  if (!allowedOrigins.has(origin)) return new Response("Forbidden origin", { status: 403 });
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Vary": "Origin",
      },
    });
  }
  if (request.method !== "POST") return response(origin, 405, { error: "method_not_allowed" });

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12_000) return response(origin, 413, { error: "request_too_large" });

  const ip = (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim().slice(0, 80);
  if (limited(ip)) return response(origin, 429, { error: "rate_limited" });

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 12_000) return response(origin, 413, { error: "request_too_large" });
    body = JSON.parse(raw);
  } catch {
    return response(origin, 400, { error: "invalid_json" });
  }

  // Quietly accept bots that fill the visually hidden field without persisting their data.
  if (String(body.website ?? "").trim()) return response(origin, 202, { ok: true });
  const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
  const phone = String(body.phone ?? "").trim();
  const digits = phone.replace(/\D/g, "");
  const email = String(body.email ?? "").trim().toLowerCase();
  const interest = String(body.interest ?? "").trim();
  const message = String(body.message ?? "").trim();
  const submissionId = String(body.submissionId ?? "");
  const emailValid = !email || (email.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  if (
    body.consent !== true ||
    name.length < 1 || name.length > 200 ||
    digits.length < 7 || digits.length > 15 || !/^[+0-9().\s-]+$/.test(phone) ||
    !emailValid || interest.length < 1 || interest.length > 160 || message.length > 5_000 ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)
  ) return response(origin, 400, { error: "invalid_submission" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  let serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  try {
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    serviceKey = secretKeys.default || serviceKey;
  } catch {
    // Fall back to the legacy injected service-role variable when present.
  }
  if (!supabaseUrl || !serviceKey) {
    console.error("Supabase Edge Function service configuration is missing.");
    return response(origin, 503, { error: "service_unavailable" });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await admin.from("leads").insert({
    submission_id: submissionId,
    name,
    phone,
    email: email || null,
    interest,
    message,
    consent_at: new Date().toISOString(),
    consent_source: "contact_form",
  });

  if (error?.code === "23505") return response(origin, 200, { ok: true, duplicate: true });
  if (error) {
    console.error("Lead insert failed:", error.code);
    return response(origin, 503, { error: "save_failed" });
  }
  return response(origin, 201, { ok: true });
});

