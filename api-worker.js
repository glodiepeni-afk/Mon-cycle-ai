/* Mon Cycle AI — API d'authentification et de synchronisation D1.
   Les données personnelles synchronisées doivent être chiffrées dans le navigateur. */
const SESSION_COOKIE = "__Host-moncycle_session";
const SESSION_DAYS = 30;
const PASSWORD_ITERATIONS = 100000;
const encoder = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
function b64(bytes) {
  let s = "";
  for (const byte of new Uint8Array(bytes)) s += String.fromCharCode(byte);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function unb64(value) {
  const s = String(value).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(s + "=".repeat((4 - s.length % 4) % 4));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function randomToken(bytes = 32) {
  const data = new Uint8Array(bytes);
  crypto.getRandomValues(data);
  return b64(data);
}
async function digest(value) {
  return b64(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: unb64(salt), iterations: PASSWORD_ITERATIONS },
    key, 256
  );
  return b64(bits);
}
function cookie(value, maxAge) {
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function clearCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const entry = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  return entry ? entry.slice(name.length + 1) : "";
}
async function body(request, max = 1024 * 1024) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > max) throw new Error("Données trop volumineuses.");
  const value = await request.json();
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Requête invalide.");
  return value;
}
async function currentUser(request, env) {
  const authorization = request.headers.get('Authorization') || '';
  const bearer = authorization.match(/^Bearer\s+(.+)$/i);
  const token = bearer ? bearer[1].trim() : readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await digest(token);
  const row = await env["MON-CYCLE-DB"].prepare(
    "SELECT u.id, u.email, u.display_name, u.terms_accepted_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?"
  ).bind(tokenHash, new Date().toISOString()).first();
  return row || null;
}
async function startSession(userId, env) {
  const token = randomToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
  await env["MON-CYCLE-DB"].prepare("INSERT INTO sessions (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)")
    .bind(await digest(token), userId, expires.toISOString(), now.toISOString()).run();
  return { token, cookie: cookie(token, SESSION_DAYS * 86400) };
}
function publicUser(user) {
  return { id: user.id, email: user.email, displayName: user.display_name, termsAccepted: !!user.terms_accepted_at };
}
async function api(request, env) {
  if (!env["MON-CYCLE-DB"]) return json({ error: "La base D1 n'est pas encore reliée au Worker (liaison DB)." }, 503);
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "POST" && path === "/api/register") {
    const data = await body(request, 12000);
    const displayName = String(data.displayName || "").trim().slice(0, 80);
    const email = String(data.email || "").trim().toLowerCase();
    const password = String(data.password || "");
    if (displayName.length < 2) return json({ error: "Saisis un nom d'au moins 2 caractères." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "Adresse e-mail invalide." }, 400);
    if (password.length < 10 || password.length > 200) return json({ error: "Le mot de passe doit contenir au moins 10 caractères." }, 400);
    const salt = randomToken(16);
    const hash = await passwordHash(password, salt);
    const id = randomToken(18);
    const now = new Date().toISOString();
    try {
      await env["MON-CYCLE-DB"].prepare("INSERT INTO users (id,email,display_name,password_salt,password_hash,created_at,updated_at) VALUES (?,?,?,?,?,?,?)")
        .bind(id, email, displayName, salt, hash, now, now).run();
    } catch (error) {
      if (String(error).toLowerCase().includes("unique")) return json({ error: "Cette adresse e-mail possède déjà un compte. Connecte-toi." }, 409);
      throw error;
    }
    const session = await startSession(id, env);
    return json({ user: { id, email, displayName, termsAccepted: false }, sessionToken: session.token }, 201, { "set-cookie": session.cookie });
  }
  if (request.method === "POST" && path === "/api/login") {
    const data = await body(request, 12000);
    const email = String(data.email || "").trim().toLowerCase();
    const password = String(data.password || "");
    const user = await env["MON-CYCLE-DB"].prepare("SELECT * FROM users WHERE email=?").bind(email).first();
    const candidateHash = user ? await passwordHash(password, user.password_salt) : "";
    if (!user || candidateHash !== user.password_hash) {
      return json({ error: "Adresse e-mail ou mot de passe incorrect." }, 401);
    }
    const session = await startSession(user.id, env);
    return json({ user: publicUser(user), sessionToken: session.token }, 200, { "set-cookie": session.cookie });
  }
  if (request.method === "POST" && path === "/api/logout") {
    const authorization = request.headers.get('Authorization') || '';
    const bearer = authorization.match(/^Bearer\s+(.+)$/i);
    const token = bearer ? bearer[1].trim() : readCookie(request, SESSION_COOKIE);
    if (token) await env["MON-CYCLE-DB"].prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
    return json({ ok: true }, 200, { "set-cookie": clearCookie() });
  }
  const user = await currentUser(request, env);
  if (request.method === "GET" && path === "/api/me") {
    return user ? json({ user: publicUser(user) }) : json({ user: null }, 401);
  }
  if (!user) return json({ error: "Connexion requise." }, 401);
  if (request.method === "POST" && path === "/api/account/delete") {
    await env["MON-CYCLE-DB"].prepare("DELETE FROM user_data WHERE user_id=?").bind(user.id).run();
    await env["MON-CYCLE-DB"].prepare("DELETE FROM sessions WHERE user_id=?").bind(user.id).run();
    await env["MON-CYCLE-DB"].prepare("DELETE FROM users WHERE id=?").bind(user.id).run();
    return json({ ok: true, accountDeleted: true }, 200, { "set-cookie": clearCookie() });
  }
  if (request.method === "POST" && path === "/api/terms/accept") {
    const now = new Date().toISOString();
    await env["MON-CYCLE-DB"].prepare("UPDATE users SET terms_accepted_at=?,updated_at=? WHERE id=?").bind(now, now, user.id).run();
    return json({ ok: true, termsAccepted: true });
  }
  if (!user.terms_accepted_at) return json({ error: "Tu dois accepter les conditions d'utilisation.", code: "TERMS_REQUIRED" }, 403);
  if (request.method === "GET" && path === "/api/data") {
    const row = await env["MON-CYCLE-DB"].prepare("SELECT encrypted_payload,updated_at FROM user_data WHERE user_id=?").bind(user.id).first();
    return json({ payload: row?.encrypted_payload || null, updatedAt: row?.updated_at || null });
  }
  if (request.method === "PUT" && path === "/api/data") {
    const data = await body(request, 2 * 1024 * 1024);
    const payload = String(data.payload || "");
    if (!payload || payload.length > 1800000) return json({ error: "Sauvegarde invalide ou trop volumineuse." }, 400);
    const now = new Date().toISOString();
    await env["MON-CYCLE-DB"].prepare("INSERT INTO user_data (user_id,encrypted_payload,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET encrypted_payload=excluded.encrypted_payload,updated_at=excluded.updated_at")
      .bind(user.id, payload, now).run();
    return json({ ok: true, updatedAt: now });
  }
  return json({ error: "Route introuvable." }, 404);
}
/* Proxy du corpus conversationnel OpenAssistant OASST1 (Apache-2.0). */
async function conversationLibrary(request) {
  if (request.method !== "GET") return json({ error: "Méthode non autorisée." }, 405);
  const cache = caches.default;
  const cacheKey = new Request(new URL("/__glodi_cache/oasst1-ready-messages.jsonl.gz", request.url).toString());
  try { const cached = await cache.match(cacheKey); if (cached) return cached; } catch (_) {}
  const source = "https://huggingface.co/datasets/OpenAssistant/oasst1/resolve/main/2023-04-12_oasst_ready.messages.jsonl.gz";
  const upstream = await fetch(source, { headers: { "Accept": "application/octet-stream" } });
  if (!upstream.ok) return json({ error: "Corpus OpenAssistant momentanément inaccessible." }, 502);
  const headers = new Headers(upstream.headers);
  headers.set("Content-Type", "application/gzip");
  headers.set("Content-Disposition", "inline; filename=oasst1-ready.messages.jsonl.gz");
  headers.set("Cache-Control", "public, max-age=604800");
  headers.set("X-Glodi-Reference-Source", "OpenAssistant OASST1");
  headers.set("X-Glodi-Reference-License", "Apache-2.0");
  const response = new Response(upstream.body, { status: 200, headers });
  try { await cache.put(cacheKey, response.clone()); } catch (error) { console.warn("OASST1 edge cache:", error); }
  return response;
}

/* Proxy et cache de la base de référence MedlinePlus (>24 Mo). */
async function referenceLibrary(request) {
  if (request.method !== "GET") return json({ error: "Méthode non autorisée." }, 405);
  const cache = caches.default;
  const cacheKey = new Request(new URL("/__glodi_cache/medlineplus-health-topics.xml", request.url).toString());
  try {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  } catch (_) {}
  const indexResponse = await fetch("https://medlineplus.gov/xml.html", {
    headers: { "Accept": "text/html" },
    cf: { cacheTtl: 3600, cacheEverything: true }
  });
  if (!indexResponse.ok) return json({ error: "Catalogue MedlinePlus momentanément inaccessible." }, 502);
  const indexHtml = await indexResponse.text();
  const match = indexHtml.match(/href=["']([^"']*mplus_topics_\d{4}-\d{2}-\d{2}\.xml)["']/i);
  if (!match) return json({ error: "Fichier quotidien MedlinePlus introuvable." }, 502);
  const sourceUrl = new URL(match[1], "https://medlineplus.gov").toString();
  const upstream = await fetch(sourceUrl, { headers: { "Accept": "application/xml,text/xml" } });
  if (!upstream.ok) return json({ error: "Téléchargement MedlinePlus impossible." }, 502);
  const headers = new Headers(upstream.headers);
  headers.set("Content-Type", "application/xml; charset=utf-8");
  headers.set("Cache-Control", "public, max-age=604800");
  headers.set("X-Glodi-Reference-Source", "MedlinePlus / U.S. National Library of Medicine");
  headers.set("X-Glodi-Reference-Updated", (sourceUrl.match(/mplus_topics_(\d{4}-\d{2}-\d{2})\.xml/) || [])[1] || "");
  const response = new Response(upstream.body, { status: 200, headers });
  try { await cache.put(cacheKey, response.clone()); } catch (error) { console.warn("MedlinePlus edge cache:", error); }
  return response;
}

const NATIVE_ORIGINS = new Set(["https://localhost", "http://localhost", "capacitor://localhost"]);
function withCors(response, origin) {
  if (!NATIVE_ORIGINS.has(origin)) return response;
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  headers.set("Access-Control-Max-Age", "86400");
  headers.append("Vary", "Origin");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const origin = request.headers.get("Origin") || "";
      if (origin && !NATIVE_ORIGINS.has(origin) && origin !== url.origin) {
        return json({ error: "Origine non autorisée." }, 403);
      }
      if (request.method === "OPTIONS") {
        if (!NATIVE_ORIGINS.has(origin)) return new Response(null, { status: 403 });
        return withCors(new Response(null, { status: 204 }), origin);
      }
      try {
        if (url.pathname === "/api/knowledge/conversations") {\n          return withCors(await conversationLibrary(request), origin);\n        }\n        if (url.pathname === "/api/knowledge/medlineplus") {
          return withCors(await referenceLibrary(request), origin);
        }
        return withCors(await api(request, env), origin);
      } catch (error) {
        console.error("Mon Cycle AI API error:", error);
        return withCors(json({ error: "Erreur serveur. Réessaie plus tard." }, 500), origin);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
