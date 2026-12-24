/* ===================== Milo, the talking teacher =====================
   The mission gives the structure (level, order, length). The AI, when the server is connected, only reacts
   to one answer at a time. The rule checker is always first, and without a server Milo still works. */
const MILO_HATS = [
  { id: "none", he: "בלי", price: 0, svg: "" },
  { id: "cap", he: "כובע", price: 40, svg: '<path d="M42 38q28-26 56 0z" fill="#2E7DF6"/><path d="M88 37h28q2 7-6 7H86z" fill="#1C5BC0"/>' },
  { id: "glasses", he: "משקפיים", price: 50, svg: '<g fill="none" stroke="#2A1640" stroke-width="3.5"><circle cx="55" cy="66" r="11"/><circle cx="87" cy="66" r="11"/><path d="M66 66h10"/></g>' },
  { id: "bow", he: "פפיון", price: 60, svg: '<path d="M70 110l-18-9v18zM70 110l18-9v18z" fill="#FF4FA0"/><circle cx="70" cy="110" r="5" fill="#C92B75"/>' },
  { id: "crown", he: "כתר", price: 120, svg: '<path d="M50 34l8 8 12-18 12 18 8-8-4 22H54z" fill="#FFC53D" stroke="#E39A00" stroke-width="2"/>' },
  { id: "phones", he: "אוזניות", price: 90, svg: '<path d="M34 66q0-42 36-42t36 42" fill="none" stroke="#7C5CFF" stroke-width="6"/><rect x="24" y="58" width="16" height="24" rx="7" fill="#7C5CFF"/><rect x="100" y="58" width="16" height="24" rx="7" fill="#7C5CFF"/>' },
];
const coachState = () => (state.coach = state.coach || { done: {}, hat: "none", hats: ["none"], talks: [], words: {} });
const miloSvg = (mood) => {
  const hat = MILO_HATS.find(h => h.id === coachState().hat) || MILO_HATS[0];
  return `<svg class="milo ${mood || ""}" viewBox="0 0 140 130" role="img" aria-label="Milo">
  <path d="M26 58L20 12l34 26zM114 58l6-46-34 26z" fill="#F2782F"/><path d="M30 44L27 23l17 14zM110 44l3-21-17 14z" fill="#FFD9C2"/>
  <path d="M70 28c32 0 48 20 48 44 0 28-24 46-48 46S22 100 22 72c0-24 16-44 48-44z" fill="#FF8C42"/>
  <path d="M22 74c14 0 30 6 48 22 18-16 34-22 48-22-1 27-23 44-48 44S23 101 22 74z" fill="#FFF6EE"/>
  <g class="eyes"><ellipse cx="55" cy="66" rx="5.5" ry="7" fill="#2A1640"/><ellipse cx="87" cy="66" rx="5.5" ry="7" fill="#2A1640"/><circle cx="57" cy="63" r="2" fill="#fff"/><circle cx="89" cy="63" r="2" fill="#fff"/></g>
  <ellipse cx="70" cy="86" rx="7" ry="5" fill="#2A1640"/>
  <path class="mouth shut" d="M59 98q11 9 22 0" fill="none" stroke="#2A1640" stroke-width="3" stroke-linecap="round"/>
  <ellipse class="mouth open" cx="70" cy="101" rx="9" ry="8" fill="#7A1F2B"/>
  ${hat.svg}</svg>`;
};

/* ---- voice ---- */
let enVoice = null;
function pickVoice() { try { const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); enVoice = vs.find(v => /en[-_]US/i.test(v.lang) && /female|samantha|google/i.test(v.name)) || vs.find(v => /en[-_]US/i.test(v.lang)) || vs[0] || null; } catch (e) { } }
if (canSpeak) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { } }
function miloSay(text, slow) {
  if (!canSpeak || !soundOn) return;
  try {
    speechSynthesis.cancel();
    const parts = String(text).match(/[^.!?]+[.!?]*/g) || [text];
    parts.forEach(p => {
      const u = new SpeechSynthesisUtterance(p.trim()); u.lang = "en-US"; u.rate = slow ? .7 : PROFILE.level === "A" ? .82 : .95; if (enVoice) u.voice = enVoice;
      u.onstart = () => document.querySelectorAll(".milo").forEach(m => m.classList.add("talking"));
      u.onend = u.onerror = () => { if (!speechSynthesis.speaking || !speechSynthesis.pending) document.querySelectorAll(".milo").forEach(m => m.classList.remove("talking")); };
      speechSynthesis.speak(u);
    });
  } catch (e) { }
}

/* ---- listening: record and let Whisper transcribe; fall back to the phone's recogniser ---- */
let recorder = null;
const canRecord = () => !!(navigator.mediaDevices && window.MediaRecorder && paired());
async function recordStart(onText, onFail, wanted) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    /* she may have left the screen while the permission question was open */
    if (wanted && !wanted()) { stream.getTracks().forEach(t => t.stop()); return false; }
    const chunks = [], rec = new MediaRecorder(stream);
    const stopAll = () => stream.getTracks().forEach(t => t.stop());
    const cap = setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 20000);
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearTimeout(cap); stopAll(); recorder = null;
      try {
        const blob = new Blob(chunks, { type: rec.mimeType });
        const b64 = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1] || ""); f.onerror = rej; f.readAsDataURL(blob); });
        const j = await call("/api/stt", "POST", { audio: b64 });
        if (j.text) onText(j.text); else onFail("לא שמעתי מילים. נסי שוב, קרוב יותר לטלפון");
      } catch (e) { onFail(e.status === 429 ? "נגמרה מכסת ההקשבה להיום. אפשר להקליד" : "ההקשבה לא זמינה כרגע. אפשר להקליד"); }
    };
    recorder = rec; rec.start();
    return true;
  } catch (e) { onFail("צריך לאשר גישה למיקרופון"); return false; }
}
function browserListen(onText, onFail) {
  try {
    const r = new SR(); r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 1;
    let got = false;
    r.onresult = e => { got = true; onText(e.results[0][0].transcript); };
    r.onerror = e => { got = true; onFail(e.error === "not-allowed" ? "צריך לאשר גישה למיקרופון" : "לא שמעתי. נסי שוב"); };
    r.onend = () => { if (!got) onFail("לא שמעתי. נסי שוב"); };
    r.start(); return true;
  } catch (e) { onFail("זיהוי הדיבור לא זמין. אפשר להקליד"); return false; }
}

/* ---- the talk ---- */
let talk = null;
const PRAISE_EN = ["Great!", "Nice one!", "Well done!", "I like that!", "Cool!", "Super!", "Good sentence!"];
function startTalk(mission, step) {
  const m = mission || missionOfTheDay();
  talk = { m, i: 0, log: [], msgs: [], fixes: [], tries: 0, busy: false, mic: "idle", step: step || "talk", t0: Date.now(), done: false, showHe: PROFILE.level === "A", ai: null };
  miloPush(m.turns[0].q, m.turns[0].he);
  go("talk");
  setTimeout(() => miloSay(m.turns[0].q), 250);
}
const miloPush = (en, he, kind) => talk.msgs.push({ who: "milo", en, he, kind });
function renderTalk() {
  if (!talk) { go("home"); return; }
  const m = talk.m, n = m.turns.length, turn = m.turns[Math.min(talk.i, n - 1)];
  const bubbles = talk.msgs.map((x, idx) => x.who === "kid"
    ? `<div class="msg kid"><bdi class="en">${esc(x.en)}</bdi></div>`
    : x.kind === "care"
      ? `<div class="msg fix"><b>❤️ ${esc(x.he)}</b><div class="en big">${esc(x.en)}</div></div>`
    : x.kind === "fix"
      ? `<div class="msg fix"><b>💡 ${bidi(x.he)}</b>${x.en ? `<div class="en big">${esc(x.en)}</div>` : ""}</div>`
      : `<div class="msg milo-msg" dir="ltr"><button class="saybtn" data-i="${idx}" aria-label="השמעה">${SPK}</button><div><div class="en">${esc(x.en)}</div>${talk.showHe && x.he ? `<small>${esc(x.he)}</small>` : ""}</div></div>`).join("");
  const micLabel = talk.mic === "rec" ? "⏹️ סיימתי לדבר" : talk.mic === "busy" ? "מקשיב…" : talk.mic === "starting" ? "רגע…" : "🎤 לחצי ודברי";
  app.innerHTML = `
  <div class="qhead"><button class="iconbtn" id="quit" aria-label="יציאה">${XICON}</button><div class="prog"><i style="width:${Math.round((talk.done ? n : talk.i) / n * 100)}%"></i></div>
    <button class="linkbtn" id="he">${talk.showHe ? "בלי תרגום" : "תרגום"}</button></div>
  <div class="talkhead">${miloSvg()}<div><b>${esc(m.pic + " " + m.title)}</b><br><small class="muted">${esc(m.goal)}</small></div></div>
  <div class="chips">${m.words.map(([en, he]) => `<button class="vchip" data-w="${esc(en)}"><bdi class="en">${esc(en)}</bdi> <small>${esc(he)}</small></button>`).join("")}</div>
  <div class="chat">${bubbles}${talk.busy ? `<div class="msg milo-msg typing">…</div>` : ""}</div>
  ${talk.done ? `<div class="actions"><button class="btn" id="fin">${talk.stopped ? "סיום" : "לסיכום השיחה"}</button></div>` : `
  <div class="talkbar">
    <button class="btn wide ${talk.mic === "rec" ? "recording" : ""}" id="mic" ${talk.busy || talk.mic === "busy" || talk.mic === "starting" ? "disabled" : ""}>${micLabel}</button>
    <div class="row" style="gap:8px"><input id="say" class="inp ltr-in" dir="ltr" placeholder="or type here…" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn" id="send" ${talk.busy ? "disabled" : ""}>שליחה</button></div>
    <div class="row" style="justify-content:space-between"><button class="linkbtn" id="help">💬 איך עונים?</button><button class="linkbtn" id="slow">🐢 לאט</button></div>
  </div>`}`;
  document.getElementById("quit").onclick = () => { endTalk(talk.done && !talk.stopped); go("home"); };
  document.getElementById("he").onclick = () => { talk.showHe = !talk.showHe; renderTalk(); };
  app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => miloSay(talk.msgs[+b.dataset.i].en));
  app.querySelectorAll("[data-w]").forEach(b => b.onclick = () => miloSay(b.dataset.w, true));
  const fin = document.getElementById("fin"); if (fin) fin.onclick = () => { endTalk(!talk.stopped); go(talk.stopped ? "home" : "talksum"); };
  if (talk.done) return;
  const inp = document.getElementById("say");
  const send = () => { const v = inp.value.trim(); if (v) answer(v, false); };
  document.getElementById("send").onclick = send;
  inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); send(); } };
  document.getElementById("help").onclick = () => { miloPush(turn.say, "אפשר לענות בערך ככה. שני את הפרטים כך שיתאימו לך:", "fix"); renderTalk(); miloSay(turn.say, true); };
  document.getElementById("slow").onclick = () => miloSay(turn.q, true);
  document.getElementById("mic").onclick = () => {
    if (talk.mic === "rec") { talk.mic = "busy"; renderTalk(); if (recorder) recorder.stop(); return; }
    /* what is heard belongs to this talk and this question only */
    const me = talk, i = talk.i, still = () => talk === me && !me.saved && !me.done && me.i === i && view.name === "talk";
    const onText = txt => { me.mic = "idle"; if (still()) answer(txt, true); };
    const onFail = msg => { me.mic = "idle"; if (still()) { toast(msg); renderTalk(); } };
    try { speechSynthesis.cancel(); } catch (e) { }
    if (canRecord()) { me.mic = "starting"; renderTalk(); recordStart(onText, onFail, still).then(ok => { if (ok) { me.mic = "rec"; renderTalk(); } }); }
    else if (SR) { talk.mic = "busy"; renderTalk(); browserListen(onText, onFail); }
    else toast("המכשיר לא מאפשר הקלטה. אפשר להקליד");
  };
  const chat = app.querySelector(".chat"); if (chat.lastElementChild) chat.lastElementChild.scrollIntoView({ block: "nearest" });
}
async function askAI(turn, text) {
  if (!paired() || isParentDevice()) return null;
  try { return await Promise.race([call("/api/coach", "POST", { level: PROFILE.level, mission: talk.m.goal + " / " + talk.m.id, question: turn.q, answer: text }), new Promise(r => setTimeout(() => r(null), 9000))]); }
  catch (e) { return null; }
}
async function answer(text, spoken) {
  if (!talk || talk.busy || talk.done) return;
  text = String(text).replace(/[’‘]/g, "'"); /* phones type curly apostrophes */
  const me = talk, turn = me.m.turns[me.i];
  me.msgs.push({ who: "kid", en: text }); me.busy = true; renderTalk();
  const rules = CHECK.run(text, false);
  const ai = await askAI(turn, text);
  if (talk !== me || me.done || me.saved || view.name !== "talk") return;
  me.busy = false; if (ai) me.ai = true;
  if (ai && ai.flag) { /* something worrying was said: no grammar now, the talk stops and a parent is pointed to */
    me.done = me.stopped = true;
    me.log.push({ q: turn.q, a: text, ok: false, spoken, fixed: false, fix: null });
    miloPush("Thank you for telling me. Please talk to Mom or Dad about it today.", "טוב שסיפרת. חשוב לדבר על זה היום עם אבא או אמא.", "care");
    renderTalk(); miloSay("Thank you for telling me. Please talk to Mom or Dad about it today."); return;
  }
  const shaped = turn.ok.test(text) || (ai && ai.ok === true);
  const fix = rules[0] || (ai && ai.wrong && ai.right ? { wrong: ai.wrong, right: ai.right, why: ai.why || "כך אומרים את זה באנגלית.", ai: true } : null);
  /* first a prompt to fix it herself, only then the model answer */
  if ((fix || !shaped) && me.tries === 0) {
    me.tries = 1;
    if (fix) { me.firstFix = fix; miloPush(fix.wrong, `כמעט! ${fix.why}${fix.ai ? " (הצעה של AI)" : ""} יש משהו לתקן בחלק הזה. נסי להגיד שוב את כל המשפט:`, "fix"); miloSay("Almost! Try again."); }
    else { const start = turn.say.split(" ").slice(0, 2).join(" "); miloPush(`${start} …`, "נסי שוב במשפט שלם. אפשר להתחיל ככה:", "fix"); miloSay("Try a full sentence. " + start); }
    renderTalk(); return;
  }
  const firstFix = me.firstFix || fix;
  const solved = shaped && !fix;
  me.log.push({ q: turn.q, a: text, ok: solved, spoken, fixed: me.tries > 0 && solved, fix: firstFix ? { wrong: firstFix.wrong, right: firstFix.right, why: firstFix.why } : null });
  if (!solved) {
    const applied = fix ? CHECK.apply(text, [fix]) : turn.say;
    const better = applied === text ? turn.say : applied; /* never present her own mistake as the model */
    miloPush(better, "ככה אומרים. הקשיבי ואמרי בקול:", "fix");
    me.fixes.push({ said: text, better });
  } else if (me.tries > 0 && firstFix) me.fixes.push({ said: firstFix.wrong, better: text });
  me.tries = 0; me.firstFix = null; me.i++;
  const react = ai && ai.reply ? ai.reply : solved ? pick(PRAISE_EN) : "Good try!";
  if (solved) sfx("ok");
  if (me.i >= me.m.turns.length) {
    me.done = true; const bye = `${react} You did it! That was a great talk. Bye!`; miloPush(bye, "כל הכבוד! השיחה הסתיימה.");
    renderTalk(); miloSay(bye); return;
  }
  const nx = me.m.turns[me.i];
  miloPush(`${react} ${nx.q}`, nx.he);
  renderTalk(); miloSay(solved ? `${react} ${nx.q}` : `Listen: ${me.fixes[me.fixes.length - 1].better}. ${nx.q}`);
}
/* save the talk, turn each correction into a review card, report to the parents */
function endTalk(complete) {
  if (!talk || talk.saved) return; talk.saved = true;
  try { speechSynthesis.cancel(); } catch (e) { }
  if (recorder) { try { recorder.onstop = null; recorder.stream.getTracks().forEach(t => t.stop()); } catch (e) { } recorder = null; }
  if (!talk.log.length) return;
  const c = coachState(), good = talk.log.filter(l => l.ok).length, mins = Math.max(1, Math.round((Date.now() - talk.t0) / 60000));
  talk.fixes.forEach(f => {
    const words = f.better.replace(/[.!?]+$/, "").split(/\s+/);
    if (words.length < 3 || words.length > 12) return;
    const item = normItem({ k: "talk", t: "order", ask: "מהשיחה עם מילו: סדרי את המשפט הנכון", chips: words, end: /\?\s*$/.test(f.better) ? "?" : ".", ex: `אמרת: ${E(f.said)}` });
    if (!state.mistakes.some(x => x.item.id === item.id)) state.mistakes.push({ item, given: f.said, n: 0, box: 0, due: addDays(1), ts: Date.now() });
  });
  c.talks.push({ day: today(), id: talk.m.id, title: talk.m.title, n: talk.log.length, good, spoken: talk.log.filter(l => l.spoken).length });
  if (c.talks.length > 40) c.talks.shift();
  talk.gems = good * 2 + (complete ? 5 : 0);
  state.gems += talk.gems; state.xp += good * 8; const d = dayRec(); d.q += talk.log.length; d.c += good; d.xp += good * 8;
  d.sec = (d.sec || 0) + Math.min(Math.round((Date.now() - talk.t0) / 1000), talk.log.length * 90); d.talk = (d.talk || 0) + talk.log.length;
  if (complete) { c.done[talk.m.id] = today(); markStep(talk.step); }
  checkBadges(); touch();
  sendEvent({ type: "talk", title: talk.m.title, n: talk.log.length, good, mins, done: complete, turns: talk.log.map(l => ({ q: l.q.slice(0, 120), a: l.a.slice(0, 200), ok: l.ok ? 1 : 0, r: l.fix ? l.fix.right.slice(0, 80) : "" })) });
}
function renderTalkSum() {
  if (!talk) { go("home"); return; }
  const good = talk.log.filter(l => l.ok).length;
  app.innerHTML = `
  <div class="stack" style="padding-top:12px">
    <div class="card stack" style="align-items:center;text-align:center;gap:8px">${miloSvg()}<span class="stamp" style="color:var(--good)">${good === talk.log.length ? "מדהים!" : "יפה מאוד!"}</span>
      <div><b class="ltr">${good}/${talk.log.length}</b> משפטים נכונים</div><div class="row">${GEM}<span class="ltr">+${talk.gems || 0}</span></div></div>
    <div class="card stack" style="gap:8px"><b>המשפטים שלך. לחצי, שמעי, ואמרי שוב בקול</b>
      ${talk.log.map((l, i) => `<button class="ex" data-r="${i}"><span class="en">${esc(l.ok ? l.a : (l.fix ? CHECK.apply(l.a, [l.fix]) : talk.m.turns[i].say))}</span><span class="he">${l.ok ? "✓ שלך" : "💡 כך אומרים"}</span></button>`).join("")}</div>
  </div>
  <div class="actions"><button class="btn" id="home">סיום</button><button class="btn ghost" id="again">עוד משימה</button></div>`;
  app.querySelectorAll("[data-r]").forEach(b => b.onclick = () => miloSay(b.querySelector(".en").textContent, true));
  document.getElementById("home").onclick = () => go("home");
  document.getElementById("again").onclick = () => go("missions");
  confetti(80, .3);
}
function renderMissions() {
  const c = coachState();
  app.innerHTML = `
  <div class="top"><button class="iconbtn" id="back" aria-label="חזרה">${BACK}</button><h1>שיחות עם מילו</h1><span></span></div>
  <div class="stack">
    <div class="talkhead">${miloSvg()}<div class="bubble">${esc("Hi " + (PROFILE.id === "tia" ? "Tia" : "Lily") + "! Pick a mission.")}<br><small class="muted">בחרי משימה. מדברים באנגלית, אני עוזר.</small></div></div>
    <div class="tiles">${missionsFor().map(m => `<button class="tile" style="--c:${c.done[m.id] ? "var(--mint)" : "var(--accent-2)"}" data-m="${m.id}"><b>${esc(m.pic + " " + m.title)}</b><small>${esc(m.goal)}${c.done[m.id] ? " ✓" : ""}</small></button>`).join("")}</div>
    <h3>להלביש את מילו</h3>
    <div class="skins">${MILO_HATS.map(h => { const own = c.hats.includes(h.id), on = c.hat === h.id;
      return `<button class="skin${on ? " on" : ""}" data-h="${h.id}" ${!own && state.gems < h.price ? "disabled" : ""}><b>${esc(h.he)}</b><span class="muted">${on ? "לבוש" : own ? "להלביש" : `${GEM} ${h.price}`}</span></button>`; }).join("")}</div>
    <p class="muted">${paired() ? "מילו עונה בעזרת AI. הוא יכול לטעות, וההורים רואים את השיחות." : "מצב בלי חיבור: מילו בודק לפי כללים. חיבור להורים מפעיל גם AI והקשבה טובה יותר."}</p>
  </div>`;
  document.getElementById("back").onclick = () => go("home");
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => startTalk(missionsFor().find(m => m.id === b.dataset.m), "talk"));
  app.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { const h = MILO_HATS.find(x => x.id === b.dataset.h); if (!c.hats.includes(h.id)) { if (state.gems < h.price) return; state.gems -= h.price; c.hats.push(h.id); sfx("badge"); confetti(70, .4); } c.hat = h.id; touch(); renderMissions(); });
}
