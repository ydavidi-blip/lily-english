/* ===================== writing studio: write → hint → rewrite ===================== */
const WRITE_A = [
  ["הכלב, החתול או החיה שאת אוהבת. 3 משפטים.", "Write about an animal you like.", ["I like ___.", "It is ___.", "It can ___."]],
  ["החדר שלך. 3 משפטים.", "Write about your room.", ["In my room there is ___.", "My bed is ___.", "I like my room because ___."]],
  ["המשפחה שלך. 3 משפטים.", "Write about your family.", ["I have ___.", "My sister is ___.", "We like to ___."]],
  ["מה את עושה כל בוקר. 3 משפטים.", "Write about your morning.", ["I wake up at ___.", "I eat ___.", "Then I ___."]],
  ["האוכל שאת הכי אוהבת. 3 משפטים.", "Write about your favorite food.", ["My favorite food is ___.", "It is ___.", "I eat it ___."]],
  ["מה את יודעת לעשות. 3 משפטים.", "What can you do?", ["I can ___.", "I can't ___.", "I want to learn to ___."]],
  ["הזמנה למסיבת יום הולדת.", "Write a birthday invitation.", ["Dear ___,", "Please come to ___.", "It is on ___."]],
];
const WRITE_B = [
  ["מה עשית בסוף השבוע. 4 משפטים בעבר.", "Write about your last weekend.", ["Last weekend I ___.", "Then ___.", "It was ___ because ___."]],
  ["חברה טובה שלך. 4 משפטים.", "Describe a good friend.", ["My friend ___ is ___.", "She likes ___.", "We have known each other since ___."]],
  ["הודעה לחברה: קבעי להיפגש. 3–4 משפטים.", "Write a message to invite a friend.", ["Hi ___, would you like to ___?", "We can meet at ___.", "If it rains, we will ___."]],
  ["מה דעתך: צריך שיעורי בית? 4 משפטים עם because.", "Should students have homework? Give your opinion.", ["In my opinion, ___.", "First, ___ because ___.", "However, ___."]],
  ["מקום שתרצי לבקר בו. 4 משפטים.", "Write about a place you would like to visit.", ["I would like to visit ___.", "I have heard that ___.", "When I get there, I will ___."]],
  ["דבר חדש שלמדת לאחרונה. 4 משפטים.", "Write about something you learned recently.", ["I have recently learned ___.", "At first ___.", "Now I can ___."]],
  ["מייל למורה: לא תוכלי להגיע לשיעור. 3–4 משפטים.", "Write a polite email to your teacher.", ["Dear ___,", "I am sorry, but ___.", "Could you please ___?"]],
  ["סיפור קצר שמתחיל ב: Suddenly the lights went out.", "Continue the story.", ["Suddenly the lights went out.", "I was ___ when ___.", "Finally ___."]],
];
let wr = null;
function writingOfTheDay() {
  const list = PROFILE.level === "A" ? WRITE_A : WRITE_B, done = (state.writings || []).filter(w => w.ok).length;
  return done % list.length;
}
function startWriting(step) {
  const i = writingOfTheDay(), [he, en, frame] = (PROFILE.level === "A" ? WRITE_A : WRITE_B)[i];
  wr = { i, he, en, frame, text: "", tries: 0, fixes: null, ai: null, busy: false, done: false, step: step || "write", first: "", t0: Date.now() };
  go("write");
}
function renderWrite() {
  if (!wr) { go("home"); return; }
  const min = PROFILE.level === "A" ? 2 : 3;
  app.innerHTML = `
  <div class="qhead"><button class="iconbtn" id="back" aria-label="חזרה">${XICON}</button><div class="prog"><i style="width:${wr.done ? 100 : wr.tries * 25}%"></i></div><span></span></div>
  <div class="stack">
    <div class="qcard"><div class="ask">✍️ ${esc(wr.he)}</div><div class="sentence" style="font-size:19px">${esc(wr.en)}</div>
      <details${wr.tries ? "" : " open"}><summary><small>פתיחי משפט לעזרה</small></summary>${wr.frame.map(f => `<div class="en" style="text-align:left">${esc(f)}</div>`).join("")}</details>
      <textarea id="wt" class="ans" rows="6" dir="ltr" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Write here…" ${wr.done ? "disabled" : ""}>${esc(wr.text)}</textarea>
    </div>
    ${wr.busy ? `<div class="card">בודק…</div>` : ""}
    ${wr.fixes && wr.fixes.length && !wr.done ? `<div class="feedback retry"><span class="head">${wr.fixes.length === 1 ? "דבר אחד לתקן" : "שני דברים לתקן"}</span>
      ${wr.fixes.map(f => `<div class="diag">💡 ב־<bdi class="en">${esc(f.wrong)}</bdi>: ${bidi(f.why)}${f.ai ? " <small>(הצעה של AI)</small>" : ""}${wr.tries >= 2 ? `<br>נכון: <bdi class="en">${esc(f.right)}</bdi>` : ""}</div>`).join("")}
      <div>תקני בעצמך ושלחי שוב.</div></div>` : ""}
    ${wr.done ? `<div class="feedback ok"><span class="head">${wr.care ? "❤️ טוב שכתבת את זה" : "כל הכבוד!"}</span><div>${wr.care ? "חשוב לדבר על זה היום עם אבא או אמא." : esc(wr.praise || "הטקסט שלך נקי.")}</div><div class="full">${esc(wr.text)}</div>${canSpeak ? `<button class="speak" id="say">${SPK} השמעה</button>` : ""}</div>` : ""}
  </div>
  <div class="actions">${wr.done ? `<button class="btn good" id="fin">סיום</button>` : `<button class="btn" id="chk" ${wr.busy ? "disabled" : ""}>${wr.tries ? "בדיקה שוב" : "בדיקה"}</button>`}</div>`;
  document.getElementById("back").onclick = () => go("home");
  const ta = document.getElementById("wt"); ta.oninput = () => wr.text = ta.value;
  const fin = document.getElementById("fin"); if (fin) fin.onclick = () => go("home");
  const say = document.getElementById("say"); if (say) say.onclick = () => miloSay(wr.text);
  const chk = document.getElementById("chk");
  if (chk) chk.onclick = async () => {
    const text = wr.text.trim(), me = wr;
    if (text.split(/\s+/).length < min * 3) { toast(`כתבי לפחות ${min} משפטים`); return; }
    if (/___|[א-ת]/.test(text)) { toast("כתבי באנגלית והשלימי את הקווים"); return; }
    me.busy = true; me.first = me.first || text; renderWrite();
    let fixes = CHECK.run(text, true).slice(0, 2);
    if (paired() && !isParentDevice() && me.tries < 3) { /* asked even when the rules found something, so a worrying text is noticed at once */
      try { const j = await Promise.race([call("/api/write", "POST", { level: PROFILE.level, task: me.en, text }), new Promise(r => setTimeout(() => r(null), 12000))]);
        if (j) { if (j.flag) { me.care = true; fixes = []; } else if (!fixes.length) fixes = (j.fixes || []).slice(0, 2).map(f => ({ ...f, ai: true })); me.praise = j.praise; me.ai = true; } } catch (e) { }
    }
    if (wr !== me || view.name !== "write") { me.busy = false; return; }
    me.busy = false; me.fixes = fixes; me.tries++;
    if (!fixes.length || me.tries >= 4) finishWriting(); else sfx("no");
    renderWrite();
  };
}
function finishWriting() {
  wr.done = true; sfx("ok"); confetti(70, .5);
  const clean = !wr.fixes.length, words = wr.text.trim().split(/\s+/).length;
  state.writings = state.writings || []; state.writings.push({ day: today(), i: wr.i, text: wr.text.slice(0, 600), tries: wr.tries, ok: 1, clean });
  if (state.writings.length > 30) state.writings.shift();
  const xp = clean ? 30 : 15; state.xp += xp; state.gems += 8; const d = dayRec(); d.q++; if (clean) d.c++; d.xp += xp;
  d.sec = (d.sec || 0) + Math.min(Math.round((Date.now() - wr.t0) / 1000), 300);
  markStep(wr.step); checkBadges(); touch();
  sendEvent({ type: "writing", task: wr.en, text: wr.text.slice(0, 600), first: wr.first.slice(0, 600), tries: wr.tries, words, clean });
}
