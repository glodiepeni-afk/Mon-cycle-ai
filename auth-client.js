/* Mon Cycle AI — inscription, connexion, conditions et synchronisation chiffrée.
   Les données du navigateur sont chiffrées avant leur envoi à D1. */
(() => {
  "use strict";
  const API = (window.MCNative?.Capacitor?.isNativePlatform?.() || window.Capacitor?.isNativePlatform?.()) ? "https://mon-cycle-v11.glodiepeni.workers.dev/api" : "/api";
  let sessionToken = null;
  const TERMS_KEY = "mon-cycle-terms-accepted-v1";
  const TERMS_VERSION = "1.0";
  const EXCLUDED = new Set(["mon-cycle-account-api","mon-cycle-assistant-api","mon-cycle-support-anon"]);
  let user = null, syncKey = null, legacySyncKey = null, syncing = false, syncTimer = null, ready = false;

  const style = document.createElement("style");
  style.textContent = `
    body:not(.mc-auth-ready)>:not(#mcAuthGate){visibility:hidden}
    #mcAuthGate{position:fixed;inset:0;z-index:100000;background:linear-gradient(145deg,#fff5fa,#f1edff);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}
    #mcAuthGate[hidden]{display:none}
    .mc-auth-card{width:min(100%,420px);background:#fff;border:1px solid #efd9e4;border-radius:26px;padding:24px;box-shadow:0 20px 60px #71324d20;color:#302432}
    .mc-auth-logo{width:58px;height:58px;border-radius:20px;display:grid;place-items:center;margin:0 auto 14px;background:linear-gradient(135deg,#ad4779,#d879a2);color:white;font-size:28px}
    .mc-auth-card h1{text-align:center;font-size:23px;margin:0 0 6px}.mc-auth-sub{text-align:center;color:#806f7b;font-size:13px;line-height:1.5;margin:0 0 20px}
    .mc-auth-card label{display:block;font-size:12px;font-weight:700;color:#65515f;margin:12px 0 5px}
    .mc-auth-card input{width:100%;box-sizing:border-box;border:1px solid #efd9e4;border-radius:13px;padding:13px;font:inherit;font-size:16px;color:#302432;background:#fff}
    .mc-password-wrap{position:relative;display:flex;align-items:center}.mc-password-wrap input{padding-right:54px!important}.mc-password-eye{position:absolute;right:7px;top:50%;transform:translateY(-50%);width:42px;height:40px;border:0;border-radius:10px;background:#fff0f6;color:#ad4779;font-size:18px;display:grid;place-items:center;cursor:pointer}.mc-password-eye:focus-visible{outline:2px solid #ad4779;outline-offset:2px}
    .mc-auth-primary{width:100%;border:0;border-radius:14px;padding:14px;background:linear-gradient(110deg,#ad4779,#d879a2);color:#fff;font-weight:800;font-size:15px;margin-top:18px;min-height:48px}
    .mc-auth-switch{width:100%;border:0;background:transparent;color:#ad4779;font-weight:700;padding:14px 8px}
    .mc-auth-error{background:#fff1f1;color:#9b3444;border-radius:12px;padding:10px;font-size:13px;margin-top:12px;display:none}
    .mc-auth-note{font-size:11px;line-height:1.5;color:#8a7884;text-align:center;margin:10px 0 0}
    #mcLogoutBtn{position:fixed;top:10px;right:10px;z-index:9000;border:1px solid #efd9e4;background:#fff;color:#ad4779;border-radius:99px;padding:8px 12px;font-size:11px;font-weight:800;box-shadow:0 4px 16px #71324d18}
    @media(max-width:380px){.mc-auth-card{padding:20px}.mc-auth-card h1{font-size:21px}}
  `;
  document.head.appendChild(style);

  // Conserver la clé de chiffrement non exportable entre les ouvertures de l'application.
  const KEY_DB = "mon-cycle-ai-secure-session";
  function keyStore(mode, value, key = "syncKey") {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(KEY_DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore("session");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result, tx = db.transaction("session", mode);
        const store = tx.objectStore("session");
        const req = mode === "readonly" ? store.get(key) : store.put(value, key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
      };
    });
  }
  async function clearStoredKey() {
    try { await keyStore("readwrite", null, "syncKey"); await keyStore("readwrite", null, "sessionToken"); } catch(e) {}
    try {
      const request = indexedDB.open(KEY_DB, 1);
      request.onsuccess = () => {
        const db=request.result,tx=db.transaction("session","readwrite");
        tx.objectStore("session").delete("syncKey");tx.objectStore("session").delete("sessionToken");tx.oncomplete=()=>db.close();
      };
    } catch(e) {}
  }

  // Bouton œil sur les champs de mot de passe et de code PIN.
  function addPasswordEyes(root=document) {
    root.querySelectorAll('input[type="password"]').forEach(input => {
      if (input.dataset.eyeReady === "1" || !input.parentNode) return;
      input.dataset.eyeReady = "1";
      const wrap = document.createElement("span");
      wrap.className = "mc-password-wrap";
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      const eye = document.createElement("button");
      eye.type = "button"; eye.className = "mc-password-eye";
      eye.textContent = "👁"; eye.setAttribute("aria-label", "Afficher le code saisi");
      eye.setAttribute("aria-pressed", "false");
      eye.addEventListener("click", () => {
        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        eye.textContent = visible ? "🙈" : "👁";
        eye.setAttribute("aria-label", visible ? "Masquer le code saisi" : "Afficher le code saisi");
        eye.setAttribute("aria-pressed", String(visible));
        input.focus();
      });
      wrap.appendChild(eye);
    });
  }
  addPasswordEyes();
  new MutationObserver(() => addPasswordEyes()).observe(document.documentElement, {childList:true,subtree:true});

  const gate = document.createElement("div");
  gate.id = "mcAuthGate";
  gate.hidden = true;
  gate.innerHTML = `
    <div class="mc-auth-card">
      <div class="mc-auth-logo">✦</div>
      <h1>Mon Cycle AI</h1>
      <p class="mc-auth-sub" id="mcAuthSubtitle">Connecte-toi pour retrouver tes informations sur tous tes appareils.</p>
      <form id="mcAuthForm">
        <div id="mcNameField"><label for="mcAuthName">Ton nom</label><input id="mcAuthName" name="displayName" autocomplete="name" maxlength="80" placeholder="Ton nom" /></div>
        <label for="mcAuthEmail">Adresse e-mail</label><input id="mcAuthEmail" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="exemple@email.com" />
        <label for="mcAuthPassword">Mot de passe</label><input id="mcAuthPassword" name="password" type="password" autocomplete="current-password" required minlength="10" maxlength="200" placeholder="10 caractères minimum" />
        <button class="mc-auth-primary" id="mcAuthSubmit" type="submit">Se connecter</button>
      </form>
      <button class="mc-auth-switch" id="mcAuthSwitch" type="button">Créer un nouveau compte</button>
      <div class="mc-auth-error" id="mcAuthError" role="alert"></div>
      <p class="mc-auth-note">Tes données synchronisées sont chiffrées dans ton navigateur avant leur sauvegarde.</p>
    </div>`;
  document.body.appendChild(gate);
  const $ = id => document.getElementById(id);
  let registering = false;

  function showGate(message = "") {
    document.body.classList.add("mc-auth-ready");
    gate.hidden = false;
    document.body.style.overflow = "hidden";
    $("mcAuthError").textContent = message;
    $("mcAuthError").style.display = message ? "block" : "none";
    $("mcAuthSubtitle").textContent = registering
      ? "Crée ton compte pour protéger et retrouver tes informations."
      : "Connecte-toi pour retrouver tes informations sur tous tes appareils.";
    $("mcNameField").style.display = registering ? "block" : "none";
    $("mcAuthPassword").setAttribute("autocomplete", registering ? "new-password" : "current-password");
    $("mcAuthSubmit").textContent = registering ? "Créer mon compte" : "Se connecter";
    $("mcAuthSwitch").textContent = registering ? "J’ai déjà un compte" : "Créer un nouveau compte";
    $("mcAuthName").required = registering;
  }
  function hideGate() { document.body.classList.add("mc-auth-ready"); gate.hidden = true; document.body.style.overflow = ""; }

  async function api(path, options = {}) {
    const response = await fetch(API + path, {
      credentials: API.startsWith("/") ? "same-origin" : "omit",
      ...options,
      headers: { "content-type": "application/json", ...(sessionToken ? { authorization: "Bearer " + sessionToken } : {}), ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || (response.status === 404
      ? "Le nouveau serveur n’est pas encore déployé."
      : "Impossible de contacter le serveur."));
    return data;
  }

  async function deriveKey(password, userId, iterations = 100000) {
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: new TextEncoder().encode("mon-cycle-ai-sync:" + userId), iterations, hash: "SHA-256" },
      material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
  }
  function toB64(bytes) {
    let s = ""; new Uint8Array(bytes).forEach(b => s += String.fromCharCode(b));
    return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
  }
  function fromB64(s) {
    s = s.replace(/-/g,"+").replace(/_/g,"/");
    const raw = atob(s + "=".repeat((4-s.length%4)%4));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  }
  function localSnapshot() {
    const data = {};
    for (let i=0;i<localStorage.length;i++) {
      const key = localStorage.key(i);
      if (key && !key.startsWith("mc-auth-") && !EXCLUDED.has(key)) data[key] = localStorage.getItem(key);
    }
    return data;
  }
  async function encryptSnapshot(snapshot) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = new TextEncoder().encode(JSON.stringify(snapshot));
    const cipher = await crypto.subtle.encrypt({name:"AES-GCM",iv},syncKey,plain);
    return toB64(iv) + "." + toB64(cipher);
  }
  async function decryptSnapshot(payload, key = syncKey) {
    const [ivText, cipherText] = String(payload).split(".");
    if (!ivText || !cipherText) throw new Error("Sauvegarde chiffrée invalide.");
    const plain = await crypto.subtle.decrypt({name:"AES-GCM",iv:fromB64(ivText)},key,fromB64(cipherText));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  async function syncNow() {
    if (!user || !syncKey || syncing) return;
    syncing = true;
    try {
      const remote = await api("/data");
      if (remote.payload) {
        let saved, migrated = false;
        try {
          saved = await decryptSnapshot(remote.payload, syncKey);
        } catch (primaryError) {
          if (!legacySyncKey) throw new Error("Cette sauvegarde a été créée avec une ancienne clé. Connecte-toi d'abord depuis ton téléphone habituel pour effectuer la mise à niveau sécurisée.");
          saved = await decryptSnapshot(remote.payload, legacySyncKey);
          migrated = true;
        }
        Object.entries(saved).forEach(([k,v]) => {
          if (!k.startsWith("mc-auth-") && !EXCLUDED.has(k)) localStorage.setItem(k, String(v));
        });
        if (migrated) {
          const upgradedPayload = await encryptSnapshot(saved);
          await api("/data", {method:"PUT",body:JSON.stringify({payload:upgradedPayload})});
        }
      } else {
        const payload = await encryptSnapshot(localSnapshot());
        await api("/data", {method:"PUT",body:JSON.stringify({payload})});
      }
      ready = true;
    } catch (error) {
      console.error("Mon Cycle AI sync:", error);
      showToast("Synchronisation non terminée : " + error.message);
    } finally { syncing = false; }
  }
  function scheduleSync() {
    if (!ready || !user || !syncKey) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      try {
        const payload = await encryptSnapshot(localSnapshot());
        await api("/data", {method:"PUT",body:JSON.stringify({payload})});
      } catch (error) { console.error("Sauvegarde Mon Cycle AI:", error); }
    }, 1600);
  }
  function showToast(message) {
    const toast = document.querySelector(".toast");
    if (toast) { toast.textContent = message; toast.classList.add("show"); setTimeout(()=>toast.classList.remove("show"),5000); }
  }
  function installStorageSync() {
    if (window.__mcStorageSyncInstalled) return;
    window.__mcStorageSyncInstalled = true;
    const originalSet = Storage.prototype.setItem;
    const originalRemove = Storage.prototype.removeItem;
    const originalClear = Storage.prototype.clear;
    Storage.prototype.setItem = function(k,v) { const result=originalSet.call(this,k,v); if(this===localStorage)scheduleSync(); return result; };
    Storage.prototype.removeItem = function(k) { const result=originalRemove.call(this,k); if(this===localStorage)scheduleSync(); return result; };
    Storage.prototype.clear = function() { const result=originalClear.call(this); if(this===localStorage)scheduleSync(); return result; };
  }
  async function acceptTermsIfNeeded() {
    const terms = $("mcTermsOverlay"), accept = $("mcTermsAccept");
    if (!user || user.termsAccepted || !terms || !accept) return;
    terms.classList.add("open");
    document.body.classList.add("mc-terms-locked");
    const handler = async event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const check = $("mcTermsCheck");
      if (!check || !check.checked) return;
      accept.disabled = true;
      try {
        await api("/terms/accept", {method:"POST",body:"{}"});
        user.termsAccepted = true;
        try { localStorage.setItem(TERMS_KEY, TERMS_VERSION); } catch(e) {}
        accept.removeEventListener("click", handler, true);
        accept.disabled = false;
        accept.click();
      } catch (error) {
        $("mcTermsMessage").textContent = "Impossible d’enregistrer ton acceptation : " + error.message;
        accept.disabled = false;
      }
    };
    accept.addEventListener("click", handler, true);
  }
  async function deleteMyAccount() {
    if (!user) { showGate("Connecte-toi pour gérer ton compte."); return; }
    if (!confirm("Supprimer définitivement ton compte Mon Cycle et les données synchronisées ? Cette action est irréversible.")) return;
    if (!confirm("Dernière confirmation : toutes les données de ce compte stockées sur le serveur seront supprimées.")) return;
    try {
      await api("/account/delete", { method: "POST", body: "{}" });
      user = null; syncKey = null; sessionToken = null; ready = false;
      await clearStoredKey();
      try { localStorage.clear(); } catch(e) {}
      alert("Ton compte et les données synchronisées ont été supprimés.");
      window.location.reload();
    } catch (error) {
      alert("La suppression du compte a échoué : " + error.message);
    }
  }
  window.deleteMyAccount = deleteMyAccount;

  function addLogout() {
    if ($("mcLogoutBtn")) return;
    const b = document.createElement("button");
    b.id = "mcLogoutBtn"; b.type = "button"; b.textContent = "Déconnexion";
    b.addEventListener("click", async () => {
      if (!confirm("Veux-tu vraiment te déconnecter ?")) return;
      try { await api("/logout", {method:"POST",body:"{}"}); } catch(e) {}
      user = null; syncKey = null; sessionToken = null; ready = false;
      await clearStoredKey();
      b.remove(); showGate();
    });
    document.body.appendChild(b);
  }

  $("mcAuthSwitch").addEventListener("click", () => { registering = !registering; showGate(); });
  $("mcAuthForm").addEventListener("submit", async event => {
    event.preventDefault();
    const password = $("mcAuthPassword").value;
    const payload = {
      displayName: $("mcAuthName").value.trim(),
      email: $("mcAuthEmail").value.trim(),
      password
    };
    $("mcAuthSubmit").disabled = true;
    $("mcAuthSubmit").textContent = "Connexion sécurisée…";
    try {
      const result = await api(registering ? "/register" : "/login", {method:"POST",body:JSON.stringify(payload)});
      user = result.user;
      sessionToken = result.sessionToken || null;
      syncKey = await deriveKey(password, user.id, 100000);
      try { await keyStore("readwrite", syncKey); if (sessionToken) await keyStore("readwrite", sessionToken, "sessionToken"); } catch(e) { console.warn("Clé de session non persistée :", e); }
      try { legacySyncKey = await deriveKey(password, user.id, 310000); }
      catch (legacyError) { legacySyncKey = null; }
      $("mcAuthPassword").value = "";
      hideGate();
      if (!user.termsAccepted) await acceptTermsIfNeeded();
      if (user.termsAccepted) {
        await syncNow();
        ready = true;
        installStorageSync();
      } else {
        const accept = $("mcTermsAccept");
        if (accept) {
          const done = () => { if(user && user.termsAccepted){syncNow().then(()=>{ready=true;installStorageSync()});addLogout();} };
          accept.addEventListener("click", done, {once:true});
        }
      }
      addLogout();
    } catch (error) {
      showGate(error.message);
    } finally {
      $("mcAuthSubmit").disabled = false;
      $("mcAuthSubmit").textContent = registering ? "Créer mon compte" : "Se connecter";
    }
  });

  // Restaurer automatiquement la session serveur et la clé locale au retour dans l'application.
  async function restoreSession() {
    try {
      sessionToken = await keyStore("readonly", undefined, "sessionToken");
      const response = await fetch(API + "/me", {credentials: API.startsWith("/") ? "same-origin" : "omit",cache:"no-store",headers: sessionToken ? {authorization:"Bearer "+sessionToken} : {}});
      if (!response.ok) { showGate(); return; }
      const result = await response.json();
      if (!result.user) { showGate(); return; }
      const storedKey = await keyStore("readonly");
      if (!storedKey) {
        showGate("Pour protéger tes données chiffrées, reconnecte-toi une fois sur cet appareil.");
        return;
      }
      user = result.user;
      syncKey = storedKey;
      hideGate();
      if (!user.termsAccepted) await acceptTermsIfNeeded();
      if (user.termsAccepted) {
        await syncNow();
        ready = true;
        installStorageSync();
      }
      addLogout();
    } catch (error) {
      console.warn("Restauration de session impossible :", error);
      showGate("Connexion au compte impossible. Vérifie Internet puis réessaie.");
    }
  }
  // Vérifier la session avant de rendre visible l’écran de connexion.
  restoreSession();
})();
