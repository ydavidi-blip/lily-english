"""
בדיקת קצה לאפליקציית האנגלית, בדפדפן Edge נסתר בגודל טלפון.
    python lily-english/tests/e2e.py [תיקיית צילומים]
השרת החי לא נקרא: כל פנייה אליו נענית כאן בתשובה מדומה.
"""
import json
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="eng-shots-"))
OUT.mkdir(parents=True, exist_ok=True)
INDEX = (ROOT / "index.html").as_uri()
API = "https://lily-english.lily-english-worker.workers.dev"
sent = []
fails = []


def check(cond, what):
    print(("  עבר: " if cond else "  נכשל: ") + what)
    if not cond:
        fails.append(what)


def fake_api(route):
    req, path = route.request, route.request.url.replace(API, "").split("?")[0]
    body = json.loads(req.post_data or "{}")
    sent.append((path, body))
    out = {"ok": True}
    if path == "/api/sync":
        out = {"role": "parent", "code": "ABCDE12345", "settings": {"kidName": "לילי"}, "stateRaw": None, "hw": [], "exams": [], "devices": [],
               "events": [{"ts": 1766600000000, "type": "talk", "title": "היכרות", "n": 2, "good": 1, "turns": [{"q": "How old are you?", "a": "I have 13 years", "ok": 0, "r": "I am 13 years old"}]},
                          {"ts": 1766600100000, "type": "writing", "task": "Write about your room.", "words": 12, "tries": 2, "clean": True, "first": "in my room there is bed.", "text": "In my room there is a bed."}]}
    if path == "/api/coach":
        out = {"reply": "Lovely!", "ok": True, "wrong": "", "right": "", "why": "", "flag": False}
    if path == "/api/write":
        out = {"fixes": [], "praise": "Nice sentences!", "flag": False}
    route.fulfill(status=200, content_type="application/json", body=json.dumps(out), headers={"access-control-allow-origin": "*"})


def page_for(browser, errs, storage=None, query="", scheme="light"):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="he-IL", color_scheme=scheme)
    ctx.route(API + "/**", fake_api)
    if storage:
        ctx.add_init_script("if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');sessionStorage.setItem('eng-asked','1');%s}" %"".join(f"localStorage.setItem({json.dumps(k)},{json.dumps(v)});" for k, v in storage.items()))
    p = ctx.new_page()
    p.on("pageerror", lambda e: errs.append(str(e)))
    p.on("console", lambda m: m.type == "error" and "ERR_" not in m.text and errs.append(m.text))
    p.goto(INDEX + query)
    p.wait_for_selector("#app > *")
    return p


def shot(p, name, full=False):
    p.wait_for_timeout(350)
    p.screenshot(path=str(OUT / f"{name}.png"), full_page=full)


def close_overlays(p):
    for _ in range(5):
        if p.evaluate("layer.innerHTML") == "":
            return
        p.evaluate("nextOverlay()")


AUTO = """async () => {
  let guard = 0;
  while (view.name === 'quiz' && guard++ < 80) {
    layer.innerHTML = ''; overlays.length = 0;
    const it = quiz.items[quiz.i];
    if (it.t === 'teach') { document.getElementById('next').click(); continue; }
    if (quiz.done) { next(); continue; }
    if (it.t === 'fill') { const inp = document.getElementById('ans'); if (!inp) return 'no input for fill: ' + it.q; quiz.given = it.a[0]; submit(); }
    else if (it.t === 'mc') { quiz.given = it.o[0]; submit(); }
    else if (it.t === 'order') { quiz.built = []; const left = it.chips.map((c, i) => i); for (const w of it.chips) { const j = left.findIndex(i => it.chips[i] === w); quiz.built.push(left.splice(j, 1)[0]); } submit(); }
    else { quiz.skipSay = true; submit(); }
    if (!quiz.done) return 'right answer rejected: ' + JSON.stringify(it);
  }
  return view.name;
}"""


def rounds(p, label):
    topics = p.evaluate("TOPICS.map(t => t.id)")
    bad = []
    for k in topics + ["mixed", "placement", "listen", "speak"]:
        p.evaluate("k => { state.days = {}; startQuiz(k) }", k)
        r = p.evaluate(AUTO)
        if r != "results":
            bad.append(f"{k}: {r}")
    check(not bad, f"{label}: כל {len(topics) + 4} סוגי הסבבים מסתיימים כשעונים נכון" + ("" if not bad else " | " + " ; ".join(bad)[:900]))
    close_overlays(p)


with sync_playwright() as pw:
    br = pw.chromium.launch(channel="msedge")
    errs = []

    print("טלפון חדש")
    p = page_for(br, errs)
    check("מי לומדת" in p.inner_text("#app"), "שואלים מי לומדת")
    shot(p, "01-who")
    p.click("[data-who=lily]")
    p.wait_for_selector("[data-act=talk]")
    check("מלכת האנגלית" in p.inner_text("#app"), "מסך הבית של לילי")
    shot(p, "02-home-lily")
    shot(p, "02b-home-lily-full", full=True)

    print("הנתונים של לילי נשמרים")
    old = json.dumps({"v": 1, "xp": 750, "gems": 44, "days": {"2026-11-20": {"q": 10, "c": 9, "xp": 90}}, "topics": {"ps": {"hist": [1] * 10, "total": 10, "correct": 10}}, "mast": {"ps": {"d": {}, "at": "2026-11-20"}}, "updatedAt": 5})
    p = page_for(br, errs, {"marker-english-v1": old})
    check(p.evaluate("state.xp === 750 && state.gems === 44 && PROFILE.id === 'lily'"), "XP ויהלומים נשארו, בלי מסך בחירה")
    check(p.evaluate("isMastered('ps') === true && isMastered('pp') === false"), "כתר שכבר הושג נשאר")

    print("שיחה עם מילו (לילי, בלי שרת)")
    p.evaluate("startTalk(MISSIONS_B[0], 'talk')")
    p.wait_for_selector("#say")
    shot(p, "03-talk-start")
    p.fill("#say", "I have 13 years")
    p.click("#send")
    p.wait_for_selector(".msg.fix")
    check("am 13 years old" not in p.inner_text(".chat") and "נסי להגיד שוב" in p.inner_text(".chat"), "טעות ראשונה: מבקשים לתקן לבד, בלי לגלות")
    shot(p, "04-talk-fix")
    for a in p.evaluate("talk.m.turns.map(t => t.say)"):
        p.fill("#say", a)
        p.click("#send")
        p.wait_for_timeout(150)
    p.wait_for_selector("#fin")
    shot(p, "05-talk-done")
    p.click("#fin")
    close_overlays(p)
    shot(p, "06-talk-summary")
    check(p.evaluate("state.coach.talks.length === 1 && state.coach.talks[0].good === 5 && state.coach.done.meet !== undefined"), "השיחה נשמרה, 5 מתוך 5")

    print("כתיבה")
    p.evaluate("go('home'); startWriting('write')")
    p.fill("#wt", "last weekend i go to the beach. it were fun and she like the sea")
    p.click("#chk")
    p.wait_for_selector(".feedback.retry")
    shot(p, "07-write-hint")
    check(p.evaluate("wr.fixes.length === 2 && !wr.done"), "שני דברים לתיקון, לא יותר")
    p.fill("#wt", "Last weekend I went to the beach. It was fun. She likes the sea.")
    p.click("#chk")
    p.wait_for_selector(".feedback.ok")
    close_overlays(p)
    check(p.evaluate("state.writings.length === 1"), "הטקסט נשמר")

    print("שיעור, איך ידעת, הקשבה")
    p.evaluate("go('topic', {k: 'pp'})")
    check("להסביר איך ידעת" in p.inner_text("#app"), "ארבע ההוכחות מוצגות בנושא")
    shot(p, "08-topic", full=True)
    p.evaluate("startQuiz('pp'); quiz.i = quiz.items.findIndex(x => x.why); prepItem(); renderQuiz()")
    check("איך ידעת" in p.inner_text("#app"), "שאלת 'איך ידעת' בתוך הסבב")
    shot(p, "09-why")
    p.evaluate("startQuiz('listen')")
    check(p.query_selector("#ans") is not None and p.query_selector("#play") is not None, "בתרגיל הקשבה יש גם השמעה וגם שדה תשובה")
    rounds(p, "לילי")
    shot(p, "10-results")

    print("הוכחת הבנה והשיעור היומי")
    r = p.evaluate("""() => { state.mast = {}; state.days = {}; state.plan = {date: '', done: []}; state.place = {};
        const key = planSteps().find(s => s.key.startsWith('learn:')).key, k = key.slice(6);
        const d = n => dkey(new Date(Date.now() - n * 864e5)), good = {q: 9, c: 9};
        state.mast[k] = {d: {[d(1)]: good, [d(0)]: good}, f: {mc: 1, fill: 1}, why: 1};
        const early = isMastered(k), moved = recommended() !== k, same = planSteps().some(s => s.key === key);
        state.mast[k].d = {[d(4)]: good, [d(0)]: good};
        return {early, moved, same, late: isMastered(k)}; }""")
    check(not r["early"] and r["late"], "כתר רק כשההצלחה נשמרת גם אחרי 3 ימים")
    check(r["moved"] and r["same"], "מחר ממשיכים לנושא הבא, ושיעור היום לא משתנה באמצע")

    print("15 דקות")
    p.evaluate("state.days = {}; dayRec().sec = 15 * 60; startQuiz('ps'); quiz.given = quiz.items[0].a ? quiz.items[0].a[0] : quiz.items[0].o[0]")
    p.evaluate("if (quiz.items[0].t === 'order') quiz.built = quiz.items[0].chips.map((c, i) => i); submit(); next()")
    check(p.evaluate("view.name === 'results'"), "אחרי 15 דקות לא נפתחת שאלה חדשה")

    print("טיה")
    p = page_for(br, errs, {"marker-english-v1": old}, query="?kid=tia")
    check(p.evaluate("PROFILE.id === 'tia' && state.xp === 0 && LS_KEY !== 'marker-english-v1'"), "לטיה שמירה נפרדת, בלי הנתונים של לילי")
    check("דפי העבודה" not in p.inner_text("#app") and "צלילים ואיות" in p.inner_text("#app"), "מסך הבית מתאים לטיה")
    shot(p, "11-home-tia", full=True)
    crash = p.evaluate("""() => { const out = []; for (const k of Object.keys(TIA.GEN10).concat('voc')) { for (let i = 0; i < 200; i++) { try { const it = normItem(GEN[k] ? GEN[k]() : genVocab());
        if (it.t === 'mc' && new Set(it.o).size !== it.o.length) out.push(k + ' dup options ' + it.o.join('|'));
        if (it.t === 'fill' && !checkFill(it, it.a[0]).ok) out.push(k + ' answer rejected ' + it.q); } catch (e) { out.push(k + ' ' + e.message); break; } } } return [...new Set(out)].slice(0, 8); }""")
    check(not crash, "200 שאלות מכל מחולל של טיה, בלי שגיאות ובלי אפשרויות כפולות " + str(crash))
    check(p.evaluate("new Set(itemsFor('phon', 8).map(x => x.h)).size === 8"), "8 מילים שונות בסבב צלילים")
    p.evaluate("startQuiz('phon')")
    shot(p, "12-phon")
    p.evaluate("startQuiz('plur')")
    shot(p, "13-plur")
    check(p.evaluate("Array.from({length: 300}, speedItem).every(it => it.t === 'mc' && it.o.length >= 3)"), "אתגר המהירות של טיה מייצר שאלות")
    check(p.evaluate("""!/quot|amp;/.test(Object.assign(document.createElement('div'), {innerHTML: bidi('כתבי "I am … years old" & עוד')}).textContent.replace('&', ''))"""), "מירכאות בתוך הסבר בעברית מוצגות כמו שצריך")
    p.evaluate("startTalk(MISSIONS_A[0], 'talk')")
    shot(p, "14-talk-tia")
    p.evaluate("endTalk(false); go('missions')")
    shot(p, "15-missions", full=True)
    rounds(p, "טיה")
    p.evaluate("go('awards')")
    p.evaluate("go('mistakes')")
    p.evaluate("go('parent')")

    print("בודק הטעויות והשיחות")
    res = p.evaluate("""() => { const out = [];
        for (const m of MISSIONS_A.concat(MISSIONS_B)) m.turns.forEach((t, i) => {
          if (!t.ok.test(t.say)) out.push(m.id + '#' + i + ' model rejected: ' + t.say);
          const f = CHECK.run(t.say, false); if (f.length) out.push(m.id + '#' + i + ' false alarm: ' + t.say + ' -> ' + f[0].right); });
        return out; }""")
    check(not res, "כל תשובות הדוגמה בשיחות מתקבלות ובלי התראות שווא " + str(res[:6]))
    cases = [("I have 10 years", "I am 10 years old"), ("She play tennis.", "She plays"), ("He don't like fish.", "He doesn't"), ("They was sleeping.", "They were"),
             ("I can to swim.", "can swim"), ("She playing now.", "She is playing"), ("I am agree.", "I agree"), ("I have two childs.", "children"),
             ("Did you went there?", "Did you go"), ("Yesterday I go home.", "I went"), ("I want a apple.", "an apple"), ("There is two chairs.", "there are two")]
    got = p.evaluate("cs => cs.map(c => CHECK.run(c, false).map(f => f.right).join(' | '))", [c[0] for c in cases])
    miss = [f"{c[0]} -> {g or 'כלום'}" for c, g in zip(cases, got) if c[1].lower() not in g.lower()]
    check(not miss, f"{len(cases)} טעויות נפוצות מזוהות " + str(miss))
    good = ["Does she play tennis?", "He can swim.", "I like swimming.", "My dog likes to run.", "Let him go.", "I am going to school.", "She doesn't like it.", "Can he read?",
            "There is a book and two pens.", "I have a new bike.", "He wants to play.", "I saw a unicorn.", "It is an hour.", "We were happy.", "I was here yesterday."]
    fa = p.evaluate("cs => cs.flatMap(c => CHECK.run(c, false).map(f => c + ' -> ' + f.right))", good)
    check(not fa, "משפטים נכונים לא מסומנים כטעות " + str(fa))

    tricky = ["My team and I are competing.", "Then he read a book.", "Has she read it?", "Did she go to school yesterday?", "I make it like my mom.",
              "What's he doing?", "I am like my sister.", "It costs a euro.", "I have an Xbox.", "Can he swim?", "I saw him run yesterday.", "What’s she doing now?"]
    bad = p.evaluate("l => l.map(s => [s, CHECK.run(s, false).map(f => f.wrong + ' > ' + f.right)]).filter(x => x[1].length)", tricky)
    check(not bad, f"משפטים נכונים ומבלבלים לא מסומנים {bad}")
    crown = p.evaluate("GRAMMAR.filter(k => { state.mast[k] = {d: {'2026-12-01': {q: 9, c: 9}, '2026-12-10': {q: 9, c: 9}}, f: {mc: 1}, why: 1}; const two = formsNeeded(k) === 2; return !two && !isMastered(k); })")
    check(not crown, f"לכל נושא יש דרך להגיע לכתר {crown}")

    p.evaluate("""() => { state.mistakes = []; startTalk(missionsFor()[0]); answer('she like music', false); }""")
    p.wait_for_function("talk && !talk.busy")
    p.evaluate("answer('she like music', false)")
    p.wait_for_function("talk && !talk.busy && talk.i === 1")
    p.evaluate("endTalk(false); go('mistakes')")
    check("מהשיחה עם מילו" in p.inner_text("#app"), "טעות מהשיחה מופיעה בלשונית הטעויות")

    print("מחובר לשרת (מדומה)")
    kid = json.dumps({"token": "t-kid", "role": "kid"})
    p = page_for(br, errs, {"marker-english-v1": old, "lily-cloud": kid})
    close_overlays(p)
    p.evaluate("startTalk(MISSIONS_B[1], 'talk')")
    p.fill("#say", "I visited my grandparents.")
    p.click("#send")
    p.wait_for_function("talk.i === 1")
    check("Lovely!" in p.inner_text(".chat"), "התגובה של ה-AI מוצגת")
    for a in p.evaluate("talk.m.turns.slice(1).map(t => t.say)"):
        p.fill("#say", a)
        p.click("#send")
        p.wait_for_timeout(150)
    p.click("#fin")
    p.wait_for_timeout(500)
    ev = [b for path, b in sent if path == "/api/event" and b.get("type") == "talk"]
    check(bool(ev) and len(ev[-1]["turns"]) == 5, "תמלול השיחה נשלח להורים")

    print("טלפון של הורה")
    p = page_for(br, errs, {"eng-profile": "lily", "lily-cloud": json.dumps({"token": "t-par", "role": "parent"})})
    p.wait_for_selector("text=שיחות באנגלית")
    close_overlays(p)
    p.click("summary >> nth=0")
    shot(p, "16-parent", full=True)
    check("I have 13 years" in p.inner_text("#app"), "ההורה רואה מה נאמר")
    check("מעבר ללוח של טיה" in p.inner_text("#app"), "ההורה יכול לעבור לטיה")

    print("מצב כהה")
    p = page_for(br, errs, {"marker-english-v1": old}, scheme="dark")
    shot(p, "17-home-dark")
    p.evaluate("startTalk(MISSIONS_B[0])")
    p.fill("#say", "I have 13 years")
    p.click("#send")
    p.wait_for_selector(".msg.fix")
    shot(p, "18-talk-dark")

    print("מי לומדת, בכל פתיחה")
    q = br.new_page(viewport={"width": 390, "height": 844})
    q.on("pageerror", lambda e: errs.append("who: " + str(e)))
    q.goto((ROOT / "index.html").as_uri())
    q.click("[data-who=tia]")
    q.wait_for_selector("[data-act=phon]")
    check(q.evaluate("PROFILE.id === 'tia'"), "אחרי בחירה נכנסים ללומדת שנבחרה, בלי לשאול שוב")
    q.reload()
    q.wait_for_selector("[data-act=phon]")
    check(q.evaluate("view.name === 'home'"), "רענון באותה פתיחה לא שואל שוב")
    q.evaluate("sessionStorage.clear()")  # like closing the app and opening it again
    q2 = q
    q2.goto((ROOT / "index.html").as_uri())
    q2.wait_for_selector("[data-who]")
    check(q2.evaluate("view.name === 'who' && PROFILE.id === 'tia'"), "פתיחה חדשה שואלת מי לומדת, והאחרונה מסומנת")
    shot(q2, "19-who-again")
    q2.click("[data-who=lily]")
    q2.wait_for_selector("[data-act=talk]")
    check(q2.evaluate("PROFILE.id === 'lily'"), "אפשר לעבור לאחות בלחיצה אחת")

    single = ROOT / "dist" / "lily-english-preview.html"
    if single.exists():
        print("קובץ ההתנסות היחיד")
        q = br.new_page(viewport={"width": 390, "height": 844})
        q.on("pageerror", lambda e: errs.append("single: " + str(e)))
        q.goto(single.as_uri())
        q.click("[data-who=tia]")
        q.wait_for_selector("[data-act=phon]")
        check(q.evaluate("PROFILE.id === 'tia' && API_BASE === ''"), "בקובץ היחיד בוחרים לומדת, ואין פנייה לשרת")

    wide = p.evaluate("document.documentElement.scrollWidth <= 390")
    check(wide, "אין גלילה לרוחב")
    check(not errs, "אין שגיאות בדפדפן " + str(errs[:5]))
    br.close()

print(f"\nצילומים: {OUT}")
if fails:
    sys.exit(f"{len(fails)} בדיקות נכשלו")
print("הכל עבר")
