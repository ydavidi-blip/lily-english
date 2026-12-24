// בדיקת השרת בלי Cloudflare: מסד SQLite בזיכרון במקום D1, ו-AI מדומה.
//   node test.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./src/index.js";
import { cleanFix } from "./src/ai.js";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const DB = {
  prepare(sql) {
    const make = args => ({
      bind: (...a) => make(a),
      first: async () => db.prepare(sql).get(...args) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...args) }),
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
    });
    return make([]);
  },
};
let aiAnswer = {};
const env = { DB, ALLOWED: "http://x", VAPID_PUBLIC: "k", AI: { run: async (model) => (model.includes("whisper") ? { text: " I like cats. " } : { response: aiAnswer }) } };
let fails = 0;
const check = (cond, what) => { console.log((cond ? "  עבר: " : "  נכשל: ") + what); if (!cond) fails++; };
const req = async (path, body, token, method = "POST") => {
  const r = await worker.fetch(new Request("http://s" + path, { method, headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) }, body: method === "GET" ? undefined : JSON.stringify(body || {}) }), env);
  return { status: r.status, ...(await r.json()) };
};
const inbox = () => db.prepare("SELECT title,body,tag FROM inbox ORDER BY id").all();

const fam = await req("/api/family", { pin: "1234", kid: "טיה" });
const parent = fam.token, kid = (await req("/api/join", { code: fam.code, role: "kid" })).token;

check((await req("/api/coach", { answer: "x" })).status === 401, "בלי חיבור אין AI");
aiAnswer = { reply: "Nice! 🦊 שלום", ok: true, wrong: "I has", right: "I have", type: "verb", flag: false };
let r = await req("/api/coach", { level: "A", mission: "pets", question: "q", answer: "I has a dog" }, kid);
check(r.reply === "Nice!" && r.wrong === "I has" && r.right === "I have" && r.why.length > 3, "תגובה נקייה מאימוג'י ומעברית, ותיקון עם הסבר קבוע בעברית");
aiAnswer = { reply: "ok", ok: true, wrong: "she goed", right: "she went", type: "verb", flag: false };
r = await req("/api/coach", { answer: "I like cats" }, kid);
check(r.wrong === "" && r.right === "", "תיקון על מילים שלא נאמרו נזרק");
check(cleanFix({ wrong: "cats", right: "Cats." }, "I like cats") === null, "הבדל של פיסוק ואות גדולה אינו טעות");
check(cleanFix({ wrong: "She have a cat", right: "I have a cat" }, "She have a cat.") === null, "תיקון שמחליף את הנושא נזרק");
check(cleanFix({ wrong: "She have a cat", right: "She has a cat" }, "She have a cat.")?.right === "She has a cat", "תיקון ששומר על הנושא מתקבל");
aiAnswer = JSON.stringify({ fixes: [{ wrong: "a apple", right: "an apple", type: "article" }], praise: "Good job", flag: false });
r = await req("/api/write", { task: "t", text: "I eat a apple." }, kid);
check(r.fixes.length === 1 && r.praise === "Good job", "משוב על כתיבה, גם כשהמודל מחזיר טקסט JSON");
check((await req("/api/stt", { audio: "A".repeat(2000) }, kid)).text === "I like cats.", "תמלול");
check((await req("/api/stt", { audio: "x" }, kid)).status === 400, "הקלטה ריקה נדחית");

aiAnswer = { reply: "Please tell Mom or Dad.", ok: true, flag: true };
await req("/api/coach", { answer: "something sad" }, kid);
await req("/api/coach", { answer: "something sad" }, kid);
check(inbox().filter(m => m.tag === "flag").length === 1, "התראת מצוקה להורה, פעם אחת ביום");

db.prepare("UPDATE usage SET n=150").run();
check((await req("/api/coach", { answer: "hi" }, kid)).status === 429, "תקרה יומית לקריאות AI");

const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
await req("/api/state", { state: { updatedAt: 1 }, summary: { days: { [day]: { q: 20, c: 17, sec: 700 } }, topics: {}, mast: {}, mistakes: [] } }, kid, "PUT");
const long = Array.from({ length: 60 }, () => ({ q: "Q".repeat(100), a: "A".repeat(150), ok: 1, r: "" }));
await req("/api/event", { type: "talk", title: "היכרות", n: 5, good: 4, turns: long }, kid);
const sync = await req("/api/sync", null, parent, "GET");
check(sync.status === 200 && sync.events[0].turns.length > 0 && sync.events[0].turns.length < 60, "תמלול ארוך נשמר כ-JSON תקין, ולוח ההורה נטען");
await req("/api/event", { type: "writing", words: 12, clean: true, text: "x" }, kid);
await req("/api/event", { type: "plan_done" }, kid);
const daily = inbox().filter(m => m.tag === "daily");
check(daily.length === 1 && daily[0].title.includes("טיה") && daily[0].body.includes("12 דק׳") && daily[0].body.includes("85%") && daily[0].body.includes("5 משפטים"), "דוח יומי אחד כשהשיעור הושלם: " + (daily[0]?.body || "אין"));
await req("/api/event", { type: "plan_done" }, kid);
check(inbox().filter(m => m.tag === "daily").length === 1, "הדוח היומי לא נשלח פעמיים");
let pending; await worker.scheduled({}, env, { waitUntil: p => (pending = p) }); await pending;
check(true, "סבב התזמון רץ בלי שגיאה");

// one family per child, and guards on a public address
db.prepare("DELETE FROM usage").run();
const tia = await req("/api/family", { pin: "5678", kid: "טיה", profile: "tia" });
r = await req("/api/join", { code: tia.code, role: "kid", profile: "lily" });
check(r.status === 409 && r.profile === "tia", "לילי לא יכולה להתחבר לחשבון של טיה");
check((await req("/api/join", { code: tia.code, role: "kid", profile: "tia" })).status === 200, "טיה מתחברת לחשבון שלה");
check((await req("/api/join", { code: fam.code, role: "kid", profile: "tia" })).status === 409, "חשבון קיים בלי סימון נחשב של לילי");
let last; for (let i = 0; i < 10; i++) last = await req("/api/join", { code: tia.code, role: "parent", pin: "0000" });
check(last.status === 429 && (await req("/api/join", { code: tia.code, role: "parent", pin: "5678" })).status === 429, "ניחושי קוד הורה ננעלים");
for (let i = 0; i < 6; i++) last = await req("/api/family", { pin: "1234" });
check(last.status === 429, "אי אפשר ליצור חשבונות בלי סוף");

process.exit(fails ? 1 : 0);
