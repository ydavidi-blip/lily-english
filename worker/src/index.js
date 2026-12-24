// Lily English — backend (Cloudflare Worker + D1).
// Sync of the kid's progress, homework/exams, Web Push (payload-less: the service worker pulls /api/inbox),
// scheduled reminders and parent reports (cron every 15 minutes), weekly email via Resend when configured.

import { coach, review, transcribe, DAILY_LIMIT } from "./ai.js";

const TZ = "Asia/Jerusalem";
const DEFAULTS = { remind1: "17:00", remind2: "20:00", quietFrom: "21:30", quietTo: "07:00", maxDay: 3, noShabbat: false,
  emails: [], weeklyDay: 5, weeklyHour: "12:00", minScore: 85, kidName: "לילי" };
const GOAL_MIN = 10, REPORT_AT = "21:00";

const TOPIC_HE = { ps:"הווה פשוט", pp:"הווה מתמשך", qn:"שאלות ושלילה", st:"פעלי מצב", nf:"עתיד קרוב", pa:"עבר פשוט", pg:"עבר מתמשך",
  fw:"עתיד will / going to", pf:"הווה מושלם", pfd:"הווה מושלם for/since", mod:"פעלים מודאליים", cmp:"השוואה", qty:"כמויות",
  adv:"תואר הפועל", rep:"דיבור עקיף", ger:"Gerund", pas:"סביל", rel:"משפטים מחוברים", voc:"אוצר מילים", read:"הבנת הנקרא", ws:"דפי העבודה",
  // Tia's track
  be:"am / is / are", hv:"have / has", there:"there is / are", plur:"אחד והרבה", prep:"מילות מקום", poss:"שלי ושלך", can:"can", ing:"מה קורה עכשיו", simple:"מה קורה תמיד", phon:"צלילים ואיות" };
// free-plan guards: the address of this server is public, so strangers must not be able to use up the daily allocation
const MAX_FAMILIES = 20, NEW_FAMILIES_PER_DAY = 4, AI_PER_DAY_ALL = 400, PIN_TRIES = 8;
async function bump(env, key, day) { return (await env.DB.prepare("INSERT INTO usage(family,day,n) VALUES(?,?,1) ON CONFLICT(family,day) DO UPDATE SET n=n+1 RETURNING n").bind(key, day).first()).n; }

// ---------- utils ----------
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const rnd = n => b64u(crypto.getRandomValues(new Uint8Array(n)));
const CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => { const b = crypto.getRandomValues(new Uint8Array(10)); return [...b].map(x => CODE_ABC[x % 32]).join(""); };
async function sha(s) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))].map(x => x.toString(16).padStart(2, "0")).join(""); }
const J = (o, st = 200, h = {}) => new Response(JSON.stringify(o), { status: st, headers: { "content-type": "application/json; charset=utf-8", ...h } });

function local(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false })
    .formatToParts(d).map(x => [x.type, x.value]));
  const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
  const hh = p.hour === "24" ? "00" : p.hour;
  return { day: `${p.year}-${p.month}-${p.day}`, hm: `${hh}:${p.minute}`, wd };
}
const dayShift = (day, n) => { const d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
function inQuiet(hm, s) { const a = s.quietFrom, b = s.quietTo; return a > b ? (hm >= a || hm < b) : (hm >= a && hm < b); }
function shabbat(l, s) { return s.noShabbat && ((l.wd === 5 && l.hm >= "16:00") || (l.wd === 6 && l.hm < "20:00")); }

// ---------- VAPID / Web Push (no payload) ----------
let vapidKey = null;
async function vapidJwt(env, aud) {
  if (!vapidKey) vapidKey = await crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_PRIVATE_JWK), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT || "https://ydavidi-blip.github.io/lily-english/" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, vapidKey, enc.encode(head + "." + body));
  return head + "." + body + "." + b64u(sig);
}
async function pushTo(env, dev) {
  if (!dev.push) return false;
  let sub; try { sub = JSON.parse(dev.push); } catch { return false; }
  const u = new URL(sub.endpoint);
  const jwt = await vapidJwt(env, u.origin);
  const r = await fetch(sub.endpoint, { method: "POST", headers: { TTL: "86400", Urgency: "high", Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC}` } });
  if (r.status === 404 || r.status === 410) { await env.DB.prepare("UPDATE device SET push_ok=0, push=NULL WHERE id=?").bind(dev.id).run(); return false; }
  return r.ok;
}
// store a message for every device of a role, then wake them with a push
async function notify(env, family, role, title, body, tag = "lily") {
  const devs = (await env.DB.prepare("SELECT * FROM device WHERE family=? AND role=?").bind(family, role).all()).results;
  let any = false;
  for (const d of devs) {
    await env.DB.prepare("INSERT INTO inbox(device,ts,title,body,tag) VALUES(?,?,?,?,?)").bind(d.id, Date.now(), title, body, tag).run();
    try { if (await pushTo(env, d)) any = true; } catch (e) { /* keep message in inbox */ }
  }
  return any;
}
async function once(env, family, day, kind) {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO sent(family,day,kind) VALUES(?,?,?)").bind(family, day, kind).run();
  return r.meta.changes === 1;
}
async function kidCountToday(env, family, day) {
  const r = await env.DB.prepare("SELECT COUNT(*) n FROM sent WHERE family=? AND day=? AND kind LIKE 'k:%'").bind(family, day).first();
  return r ? r.n : 0;
}

// ---------- auth ----------
async function auth(env, req) {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!t) return null;
  const d = await env.DB.prepare("SELECT * FROM device WHERE token=?").bind(await sha(t)).first();
  if (!d) return null;
  await env.DB.prepare("UPDATE device SET seen=? WHERE id=?").bind(Date.now(), d.id).run();
  const f = await env.DB.prepare("SELECT * FROM family WHERE id=?").bind(d.family).first();
  return { dev: d, fam: f, settings: { ...DEFAULTS, ...JSON.parse(f.settings || "{}") } };
}
async function newDevice(env, family, role) {
  const token = rnd(32), id = rnd(9);
  await env.DB.prepare("INSERT INTO device(id,family,role,token,created,seen) VALUES(?,?,?,?,?,?)").bind(id, family, role, await sha(token), Date.now(), Date.now()).run();
  return token;
}

// ---------- report helpers ----------
function summarize(st, s, fromDay, toDay) {
  const days = Object.entries(st.days || {}).filter(([d]) => d >= fromDay && d <= toDay);
  const q = days.reduce((a, [, x]) => a + (x.q || 0), 0), c = days.reduce((a, [, x]) => a + (x.c || 0), 0);
  const sec = days.reduce((a, [, x]) => a + (x.sec || 0), 0), fast = days.reduce((a, [, x]) => a + (x.fast || 0), 0);
  const active = days.filter(([, x]) => x.q).length;
  const mastered = Object.entries(st.mast || {}).filter(([, m]) => m.at && m.at >= fromDay && m.at <= toDay).map(([k]) => TOPIC_HE[k] || k);
  const weak = Object.entries(st.topics || {}).filter(([k, t]) => TOPIC_HE[k] && t.hist && t.hist.length >= 5)
    .map(([k, t]) => [k, t.hist.reduce((a, b) => a + b, 0) / t.hist.length]).filter(([, a]) => a < .75).sort((a, b) => a[1] - b[1]).slice(0, 3)
    .map(([k, a]) => `${TOPIC_HE[k]} (${Math.round(a * 100)}%)`);
  return { q, c, pct: q ? Math.round(c / q * 100) : 0, mins: Math.round(sec / 60), fast, active, mastered, weak, mistakes: (st.mistakes || []).length };
}
function lastPractice(st) { const ds = Object.entries(st.days || {}).filter(([, x]) => x.q).map(([d]) => d).sort(); return ds[ds.length - 1] || null; }

async function weekly(env, fam, s, l) {
  const row = await env.DB.prepare("SELECT sum FROM kidstate WHERE family=?").bind(fam.id).first();
  const st = row && row.sum ? JSON.parse(row.sum) : {};
  const from = dayShift(l.day, -6), w = summarize(st, s, from, l.day);
  const items = (await env.DB.prepare("SELECT kind,data FROM item WHERE family=?").bind(fam.id).all()).results.map(r => ({ kind: r.kind, ...JSON.parse(r.data) }));
  const hw = items.filter(i => i.kind === "hw" && !i.deleted && i.created >= Date.now() - 7 * 864e5);
  const hwDone = hw.filter(h => h.done).length, hwLate = hw.filter(h => !h.done && new Date(h.due) < new Date()).length;
  const exam = items.filter(i => i.kind === "exam" && !i.deleted && i.date >= l.day).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  const rec = w.active < 3 ? "המטרה לשבוע הבא: לפחות 4 ימי תרגול קצרים (10–15 דקות)." : w.weak.length ? `כדאי לחזק: ${w.weak[0]}.` : "התקדמות יפה! להמשיך בקצב.";
  const lines = [
    `ימי תרגול: ${w.active}/7 · ${w.mins} דקות`,
    `שאלות: ${w.q} · ${w.pct}% נכון`,
    w.mastered.length ? `נושאים שנכבשו השבוע: ${w.mastered.join(", ")}` : "לא נכבש נושא חדש השבוע",
    w.weak.length ? `צריך חיזוק: ${w.weak.join(", ")}` : "",
    hw.length ? `שיעורי בית: ${hwDone} הושלמו${hwLate ? `, ${hwLate} באיחור` : ""}` : "",
    w.fast >= 5 ? `⚠️ ${w.fast} תשובות מהירות מאוד (ייתכן ניחוש)` : "",
    exam ? `מבחן קרוב: ${exam.title} (${exam.date})` : "",
    `טעויות פתוחות לחזרה: ${w.mistakes}`,
    rec].filter(Boolean);
  await notify(env, fam.id, "parent", `דוח שבועי: ${s.kidName}`, lines.slice(0, 3).join(" · "), "weekly");
  if (env.RESEND_KEY && s.emails && s.emails.length) {
    const html = `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;text-align:right">
      <h2 style="color:#FF4FA0">דוח שבועי: ${s.kidName} 👑</h2><ul>${lines.map(x => `<li>${x}</li>`).join("")}</ul>
      <p style="color:#777;font-size:13px">הדוח נשלח אוטומטית מאפליקציית האנגלית. הדוח המלא באפליקציה, בלשונית ההורה.</p></div>`;
    await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env.MAIL_FROM || "Lily English <onboarding@resend.dev>", to: s.emails, subject: `דוח שבועי באנגלית: ${s.kidName}`, html }) });
  }
}

// ---------- daily report ----------
// sent when the day's lesson is done, or at 21:00 if she practised but did not finish
async function daily(env, fam, s, finished) {
  const l = local();
  const row = await env.DB.prepare("SELECT sum FROM kidstate WHERE family=?").bind(fam.id).first();
  const st = row && row.sum ? JSON.parse(row.sum) : {};
  const day = (st.days || {})[l.day] || {};
  const events = (await env.DB.prepare("SELECT type,data,ts FROM event WHERE family=? AND ts>? ORDER BY ts").bind(fam.id, Date.now() - 864e5).all()).results
    .filter(e => local(new Date(e.ts)).day === l.day).map(e => { try { return { type: e.type, ...JSON.parse(e.data) }; } catch { return null; } }).filter(Boolean);
  const mins = Math.round((day.sec || 0) / 60), talks = events.filter(e => e.type === "talk"), writings = events.filter(e => e.type === "writing");
  if (!day.q && !talks.length && !writings.length) return false;
  if (!(await once(env, fam.id, l.day, "p:daily"))) return false;
  const weak = summarize(st, s, dayShift(l.day, -6), l.day).weak;
  const lines = [
    `${mins} דק׳ · ${day.q || 0} תשובות, ${day.q ? Math.round((day.c || 0) / day.q * 100) : 0}% נכון`,
    talks.length ? `דיברה: ${talks.reduce((a, t) => a + (t.n || 0), 0)} משפטים` : "לא דיברה היום",
    writings.length ? "כתבה טקסט" : "",
    weak.length ? `לחזק: ${weak[0]}` : "",
  ].filter(Boolean);
  await notify(env, fam.id, "parent", `${finished ? "✅" : "📋"} הדוח היומי: ${s.kidName}${finished ? "" : " (חלקי)"}`, lines.join(" · "), "daily");
  return true;
}

// ---------- cron ----------
async function tick(env) {
  const l = local(), now = Date.now();
  const fams = (await env.DB.prepare("SELECT * FROM family").all()).results;
  for (const fam of fams) {
    try {
      const s = { ...DEFAULTS, ...JSON.parse(fam.settings || "{}") };
      const row = await env.DB.prepare("SELECT sum FROM kidstate WHERE family=?").bind(fam.id).first();
      const st = row && row.sum ? JSON.parse(row.sum) : {};
      const practiced = ((st.days || {})[l.day] || {}).q > 0;
      const quiet = inQuiet(l.hm, s) || shabbat(l, s);
      let left = s.maxDay - await kidCountToday(env, fam.id, l.day);
      const kidSay = async (kind, title, body) => { if (quiet || left <= 0) return; if (await once(env, fam.id, l.day, "k:" + kind)) { left--; await notify(env, fam.id, "kid", title, body, kind); } };
      // homework deadlines
      const items = (await env.DB.prepare("SELECT kind,data FROM item WHERE family=?").bind(fam.id).all()).results.map(r => ({ kind: r.kind, ...JSON.parse(r.data) }));
      for (const h of items.filter(i => i.kind === "hw" && !i.done && !i.deleted)) {
        const hrs = (new Date(h.due) - now) / 36e5;
        if (hrs <= 0) { if (await once(env, fam.id, "*", "late:" + h.id)) await notify(env, fam.id, "parent", `⏰ עבר המועד: ${h.title}`, `${s.kidName} עוד לא סיימה (הכי טוב עד עכשיו: ${h.best || 0}%, רף ${h.min}%)`, "late"); continue; }
        for (const th of [1, 3, 24]) if (hrs <= th) {
          if (!quiet && left > 0 && await once(env, fam.id, "*", `hw:${h.id}:${th}`)) { left--; await env.DB.prepare("INSERT OR IGNORE INTO sent VALUES(?,?,?)").bind(fam.id, l.day, "k:hw" + th + h.id).run();
            await notify(env, fam.id, "kid", th === 24 ? "📝 שיעורי בית למחר" : `📝 נשארו ${th === 1 ? "שעה" : "3 שעות"}!`, `${h.title}: ${h.n} שאלות, צריך ${h.min}%`, "hw"); }
          break;
        }
      }
      // daily practice reminders
      if (!practiced && l.hm >= s.remind1 && l.hm < s.remind2) await kidSay("r1", "👑 הכתר מחכה לך", `${s.kidName}, השיעור של היום לוקח 10 דקות. יאללה?`);
      if (!practiced && l.hm >= s.remind2) await kidSay("r2", "🔥 עוד לא תרגלת היום", "סבב אחד קצר ושומרים על הרצף!");
      // parent alerts (once a day, from 19:00)
      if (l.hm >= "19:00") {
        const lp = lastPractice(st);
        if (lp && lp <= dayShift(l.day, -2) && await once(env, fam.id, l.day, "p:idle")) await notify(env, fam.id, "parent", "שימו לב: אין תרגול", `${s.kidName} לא תרגלה מאז ${lp}`, "idle");
        const kids = (await env.DB.prepare("SELECT push_ok FROM device WHERE family=? AND role='kid'").bind(fam.id).all()).results;
        if (kids.length && !kids.some(k => k.push_ok) && await once(env, fam.id, l.day, "p:nopush"))
          await notify(env, fam.id, "parent", "ההתראות אצל " + s.kidName + " כבויות", "תזכורות ושיעורי בית לא יגיעו אליה. אפשר להפעיל באפליקציה: הורה ← הגדרות.", "nopush");
      }
      if (l.hm >= REPORT_AT) await daily(env, fam, s, ((st.days || {})[l.day]?.sec || 0) >= GOAL_MIN * 60);
      // weekly report
      if (l.wd === s.weeklyDay && l.hm >= s.weeklyHour && await once(env, fam.id, l.day, "p:weekly")) await weekly(env, fam, s, l);
      // housekeeping
      await env.DB.prepare("DELETE FROM inbox WHERE ts<?").bind(now - 14 * 864e5).run();
    } catch (e) { console.log("family tick failed", fam.id, e && e.message); }
  }
  await env.DB.prepare("DELETE FROM sent WHERE day<? AND day<>'*'").bind(dayShift(l.day, -10)).run();
}

// ---------- API ----------
async function api(req, env, path) {
  const m = req.method, body = m === "GET" ? {} : await req.json().catch(() => ({}));
  if (path === "/api/vapid") return J({ key: env.VAPID_PUBLIC });
  if (path === "/api/family" && m === "POST") {
    const pin = String(body.pin || ""); if (!/^\d{4,8}$/.test(pin)) return J({ error: "pin" }, 400);
    const id = rnd(9), code = newCode();
    const total = (await env.DB.prepare("SELECT COUNT(*) n FROM family").first()).n;
    if (total >= MAX_FAMILIES || (await bump(env, "*new", local().day)) > NEW_FAMILIES_PER_DAY) return J({ error: "full" }, 429);
    // one family per child: progress, homework and reports are never shared between sisters
    const settings = { ...DEFAULTS, profile: body.profile === "tia" ? "tia" : "lily", kidName: String(body.kid || "לילי").slice(0, 20),emails: (body.emails || []).filter(e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)).slice(0, 4) };
    await env.DB.prepare("INSERT INTO family(id,code,pin,kid,settings,created) VALUES(?,?,?,?,?,?)").bind(id, code, await sha(id + pin), settings.kidName, JSON.stringify(settings), Date.now()).run();
    return J({ code, token: await newDevice(env, id, "parent"), role: "parent" });
  }
  if (path === "/api/join" && m === "POST") {
    const code = String(body.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const f = await env.DB.prepare("SELECT * FROM family WHERE code=?").bind(code).first();
    if (!f) return J({ error: "code" }, 404);
    const role = body.role === "parent" ? "parent" : "kid";
    const profile = JSON.parse(f.settings || "{}").profile || "lily";
    if (body.profile && body.profile !== profile) return J({ error: "profile", profile }, 409);
    if (role === "parent" && (await sha(f.id + String(body.pin || ""))) !== f.pin) {
      if ((await bump(env, "pin:" + f.id, local().day)) > PIN_TRIES) return J({ error: "locked" }, 429);
      return J({ error: "pin" }, 403);
    }
    if (role === "parent") { const u = await env.DB.prepare("SELECT n FROM usage WHERE family=? AND day=?").bind("pin:" + f.id, local().day).first(); if (u && u.n >= PIN_TRIES) return J({ error: "locked" }, 429); }
    return J({ token: await newDevice(env, f.id, role), role });
  }
  const a = await auth(env, req); if (!a) return J({ error: "auth" }, 401);
  const F = a.fam.id, kid = a.dev.role === "kid", parent = a.dev.role === "parent";
  if (path === "/api/sync" && m === "GET") {
    const st = await env.DB.prepare("SELECT data,updated FROM kidstate WHERE family=?").bind(F).first();
    const items = (await env.DB.prepare("SELECT kind,data FROM item WHERE family=?").bind(F).all()).results.map(r => ({ kind: r.kind, ...JSON.parse(r.data) }));
    const devs = (await env.DB.prepare("SELECT role,push_ok,seen FROM device WHERE family=?").bind(F).all()).results;
    const ev = parent ? (await env.DB.prepare("SELECT ts,type,data FROM event WHERE family=? ORDER BY ts DESC LIMIT 40").bind(F).all()).results.map(e => ({ ts: e.ts, type: e.type, ...JSON.parse(e.data) })) : [];
    return J({ role: a.dev.role, code: parent ? a.fam.code : undefined, settings: a.settings, stateRaw: st ? st.data : null, updated: st ? st.updated : 0,
      hw: items.filter(i => i.kind === "hw"), exams: items.filter(i => i.kind === "exam"), devices: devs, events: ev, pushOk: !!a.dev.push_ok });
  }
  if (path === "/api/state" && m === "PUT" && kid) {
    const st = body.state; if (!st || typeof st !== "object") return J({ error: "state" }, 400);
    const s = JSON.stringify(st); if (s.length > 900000) return J({ error: "size" }, 413);
    const sum = JSON.stringify(body.summary || {}).slice(0, 60000);
    await env.DB.prepare("INSERT INTO kidstate(family,data,sum,updated) VALUES(?,?,?,?) ON CONFLICT(family) DO UPDATE SET data=excluded.data, sum=excluded.sum, updated=excluded.updated WHERE excluded.updated>=kidstate.updated")
      .bind(F, s, sum, st.updatedAt || Date.now()).run();
    return J({ ok: true });
  }
  if (path === "/api/item" && m === "POST") {
    const kind = body.kind === "exam" ? "exam" : "hw", it = body.item; if (!it || !it.id) return J({ error: "item" }, 400);
    const old = await env.DB.prepare("SELECT data FROM item WHERE family=? AND kind=? AND id=?").bind(F, kind, String(it.id)).first();
    const prev = old ? JSON.parse(old.data) : null;
    const merged = { ...(prev || {}), ...it, done: (prev && prev.done) || it.done, best: Math.max((prev && prev.best) || 0, it.best || 0), deleted: (prev && prev.deleted) || it.deleted };
    await env.DB.prepare("INSERT OR REPLACE INTO item(family,kind,id,data,updated) VALUES(?,?,?,?,?)").bind(F, kind, String(it.id), JSON.stringify(merged), Date.now()).run();
    const S = a.settings;
    if (!prev && !it.deleted) {
      if (parent) await notify(env, F, "kid", kind === "hw" ? "📝 שיעורי בית חדשים" : "📅 נוסף מבחן", kind === "hw" ? `${it.title}: עד ${new Date(it.due).toLocaleString("he-IL", { timeZone: TZ, weekday: "long", hour: "2-digit", minute: "2-digit" })}` : `${it.title} ב-${it.date}. התוכנית מוכנה באפליקציה.`, kind);
      else await notify(env, F, "parent", kind === "hw" ? `📝 ${S.kidName} הוסיפה שיעורי בית` : `📅 ${S.kidName} הוסיפה מבחן`, kind === "hw" ? it.title : `${it.title} (${it.date})`, kind);
    }
    if (kind === "hw" && merged.done && !(prev && prev.done)) await notify(env, F, "parent", `✅ ${S.kidName} סיימה שיעורי בית`, `${merged.title}: ${merged.best}%`, "hwdone");
    return J({ ok: true, item: merged });
  }
  if (path === "/api/event" && m === "POST" && kid) {
    const t = String(body.type || "").slice(0, 20); const d = { ...body }; delete d.type;
    // keep the stored row valid JSON: drop the oldest detail instead of cutting the string
    let data = JSON.stringify(d);
    while (data.length > 6000 && Array.isArray(d.turns) && d.turns.length) { d.turns.shift(); data = JSON.stringify(d); }
    if (data.length > 6000) data = "{}";
    await env.DB.prepare("INSERT INTO event(family,ts,type,data) VALUES(?,?,?,?)").bind(F, Date.now(), t, data).run();
    const S = a.settings;
    if (t === "talk" && d.n > 0) await notify(env, F, "parent", `🦊 ${S.kidName} דיברה אנגלית עם מילו`, `${d.title || ""}: ${d.good}/${d.n} משפטים נכונים. השיחה המלאה בלוח ההורה.`, "talk");
    if (t === "writing") await notify(env, F, "parent", `✍️ ${S.kidName} כתבה באנגלית`, `${d.words || 0} מילים${d.clean ? ", בלי טעויות" : ""}. הטקסט בלוח ההורה.`, "writing");
    if (t === "round" && d.n > 0) await notify(env, F, "parent", `${S.kidName} סיימה: ${d.label}`, `${d.c}/${d.n} (${d.pct}%) · ${d.mins} דק׳${d.hwDone ? " · 📝 שיעורי בית הושלמו" : ""}${d.fast >= 3 ? " · ⚠️ ענתה מהר מאוד" : ""}`, "round");
    if (t === "mastered") await notify(env, F, "parent", `👑 ${S.kidName} שולטת בנושא חדש`, d.label, "mastered");
    if (t === "plan_done" && !(await daily(env, a.fam, S, true))) await notify(env, F, "parent", `🎉 ${S.kidName} השלימה את השיעור של היום`, "כל הצעדים של היום בוצעו", "plan");
    return J({ ok: true });
  }
  // AI for the child (and for a parent who wants to try it). Capped per family per day.
  if ((path === "/api/coach" || path === "/api/write" || path === "/api/stt") && m === "POST") {
    if (!env.AI) return J({ error: "no-ai" }, 503);
    const day = local().day;
    if ((await bump(env, F, day)) > DAILY_LIMIT || (await bump(env, "*ai", day)) > AI_PER_DAY_ALL) return J({ error: "limit" }, 429);
    try {
      if (path === "/api/stt") {
        const audio = String(body.audio || "");
        if (audio.length < 500 || audio.length > 1400000) return J({ error: "audio" }, 400);
        return J({ text: await transcribe(env, audio) });
      }
      const out = path === "/api/coach" ? await coach(env, body) : await review(env, body);
      if (out.flag && kid && await once(env, F, day, "p:flag")) await notify(env, F, "parent", `❗ כדאי לדבר עם ${a.settings.kidName}`, "משהו שנאמר לאפליקציה נשמע כמו מצוקה. ייתכן שזו טעות של ה-AI, אבל כדאי לבדוק.", "flag");
      return J(out);
    } catch (e) {
      console.log("ai", path, e && e.message);
      return J({ error: "ai" }, /4006|3036|quota|neurons/i.test(String(e && e.message)) ? 429 : 502);
    }
  }
  if (path === "/api/push" && m === "POST") {
    if (!body.sub || !body.sub.endpoint) return J({ error: "sub" }, 400);
    await env.DB.prepare("UPDATE device SET push=?, push_ok=1 WHERE id=?").bind(JSON.stringify(body.sub), a.dev.id).run();
    return J({ ok: true });
  }
  if (path === "/api/push-off" && m === "POST") { await env.DB.prepare("UPDATE device SET push=NULL, push_ok=0 WHERE id=?").bind(a.dev.id).run(); return J({ ok: true }); }
  if (path === "/api/inbox" && m === "GET") {
    const r = (await env.DB.prepare("SELECT id,title,body,tag FROM inbox WHERE device=? AND seen=0 ORDER BY id LIMIT 5").bind(a.dev.id).all()).results;
    if (r.length) await env.DB.prepare(`UPDATE inbox SET seen=1 WHERE id IN (${r.map(() => "?").join(",")})`).bind(...r.map(x => x.id)).run();
    return J({ messages: r });
  }
  if (path === "/api/test-push" && m === "POST") {
    await env.DB.prepare("INSERT INTO inbox(device,ts,title,body,tag) VALUES(?,?,?,?,?)").bind(a.dev.id, Date.now(), "בדיקה 👑", "ההתראות עובדות!", "test").run();
    return J({ ok: await pushTo(env, a.dev) });
  }
  if (path === "/api/settings" && m === "POST" && parent) {
    const s = { ...a.settings };
    for (const k of ["remind1", "remind2", "quietFrom", "quietTo", "weeklyHour"]) if (/^\d\d:\d\d$/.test(body[k] || "")) s[k] = body[k];
    if (body.maxDay >= 1 && body.maxDay <= 5) s.maxDay = +body.maxDay;
    if (body.minScore >= 50 && body.minScore <= 100) s.minScore = +body.minScore;
    if (body.weeklyDay >= 0 && body.weeklyDay <= 6) s.weeklyDay = +body.weeklyDay;
    if (typeof body.noShabbat === "boolean") s.noShabbat = body.noShabbat;
    if (Array.isArray(body.emails)) s.emails = body.emails.filter(e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)).slice(0, 4);
    if (body.kidName) s.kidName = String(body.kidName).slice(0, 20);
    await env.DB.prepare("UPDATE family SET settings=? WHERE id=?").bind(JSON.stringify(s), F).run();
    return J({ ok: true, settings: s });
  }
  if (path === "/api/kid-settings" && m === "POST" && kid) { // Lily may change her own reminder times only
    const s = { ...a.settings };
    for (const k of ["remind1", "remind2"]) if (/^\d\d:\d\d$/.test(body[k] || "")) s[k] = body[k];
    await env.DB.prepare("UPDATE family SET settings=? WHERE id=?").bind(JSON.stringify(s), F).run();
    return J({ ok: true, settings: s });
  }
  if (path === "/api/report-now" && m === "POST" && parent) { await weekly(env, a.fam, a.settings, local()); return J({ ok: true, email: !!(env.RESEND_KEY && a.settings.emails.length) }); }
  return J({ error: "not found" }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("origin") || "";
    const allowed = (env.ALLOWED || "").split(",").map(s => s.trim());
    const cors = { "access-control-allow-origin": allowed.includes(origin) ? origin : allowed[0] || "*", "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET, POST, PUT, OPTIONS", "vary": "origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    let res;
    try { res = url.pathname.startsWith("/api/") ? await api(req, env, url.pathname) : J({ ok: true, app: "lily-english" }); }
    catch (e) { console.log("error", e && e.stack); res = J({ error: "server" }, 500); }
    const h = new Headers(res.headers); Object.entries(cors).forEach(([k, v]) => h.set(k, v));
    return new Response(res.body, { status: res.status, headers: h });
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(tick(env)); },
};
