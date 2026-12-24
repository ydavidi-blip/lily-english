/* Service worker: offline app shell + payload-less push (messages are pulled from the server inbox). */
const SHELL = "lily-shell-v6";
const FILES = ["./", "index.html", "style.css", ...["version", "profiles","app", "content8", "vocab8", "content10", "why", "check", "missions", "tutor", "coach", "write", "cloud", "boot"].map(n => "js/" + n + ".js"), "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("lily-shell") && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

// network first (so updates arrive), cache as offline fallback; only for this app's own files
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.endsWith("version.json")) return;
  /* "no-cache" asks the site if the file changed, so a new version is never mixed with old files */
  e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(SHELL).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});

async function auth() { try { const c = await caches.open("lily-auth"); const r = await c.match("/__auth"); return r ? await r.json() : null; } catch (e) { return null; } }

self.addEventListener("push", e => {
  e.waitUntil((async () => {
    const a = await auth();
    let msgs = [];
    for (const token of (a && a.api && (a.tokens || (a.token ? [a.token] : []))) || []) {
      try { const r = await fetch(a.api + "/api/inbox", { headers: { authorization: "Bearer " + token } }); if (r.ok) msgs.push(...((await r.json()).messages || [])); } catch (err) { }
    }
    if (!msgs.length) msgs = [{ title: "לילי מלכת האנגלית 👑", body: "יש משהו חדש באפליקציה", tag: "lily" }];
    for (const m of msgs) await self.registration.showNotification(m.title, { body: m.body, tag: m.tag + "-" + (m.id || Date.now()), icon: "icon-192.png", badge: "icon-192.png", lang: "he", dir: "rtl", data: { url: "./" } });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => { const w = ws.find(x => x.url.includes("lily-english") || x.url.includes("localhost")); return w ? w.focus() : self.clients.openWindow("./"); }));
});
