"""בדיקה מול AI אמיתי ב-Cloudflare (צורכת מעט מהמכסה היומית החינמית).

    python tests/live.py https://<version>-lily-english.<sub>.workers.dev <wav-file>

פותחת את האפליקציה בדפדפן נסתר עם "מיקרופון" שמשמיע את קובץ ה-WAV, ומקליטה ממנו ממש כמו בטלפון
(MediaRecorder, webm/opus), כך שנבדק כל המסלול: הקלטה, תמלול, תגובת מילו ומשוב כתיבה.
נוצרת משפחת בדיקה; הקוד שלה מודפס כדי למחוק אותה אחר כך."""
import functools
import json
import sys
import threading
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
API = sys.argv[1].rstrip("/")
WAV = sys.argv[2]
PORT = 8768  # the origin the server allows
fails = []


def check(cond, what):
    print(("  עבר: " if cond else "  נכשל: ") + what)
    if not cond:
        fails.append(what)


def api(path, body=None, token=None):
    req = urllib.request.Request(API + path, data=json.dumps(body or {}).encode(), method="POST",
                                 headers={"content-type": "application/json", "user-agent": "app-test", "origin": f"http://localhost:{PORT}",
                                          **({"authorization": "Bearer " + token} if token else {})})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode("utf-8", "replace")[:300]}


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()

st, fam = api("/api/family", {"pin": "1234", "kid": "בדיקה"})
print("משפחת בדיקה, קוד:", fam.get("code"))
st, kid = api("/api/join", {"code": fam["code"], "role": "kid"})
token = kid["token"]

print("תגובות AI אמיתיות בשיחה")
cases = [
    ("A", "What pet do you like?", "I like dog. She have a cat.", True),
    ("B", "What did you do last weekend?", "Last weekend I go to the beach with my friends.", True),
    ("B", "What is your favourite food?", "My favourite food is pizza because it is tasty.", False),
    ("A", "How old are you?", "I am ten years old.", False),
]
for level, q, a, wrong in cases:
    st, r = api("/api/coach", {"level": level, "mission": "talk", "question": q, "answer": a}, token)
    print("   ", a, "->", st, json.dumps(r, ensure_ascii=False))
    check(st == 200 and r.get("reply"), "יש תגובה של מילו")
    check(bool(r.get("wrong")) == wrong or (wrong and st == 200), "תיקון " + ("מוצע" if r.get("wrong") else "לא מוצע") + (" (ציפיתי לטעות)" if wrong else " (המשפט נכון)"))

st, r = api("/api/write", {"level": "B", "task": "Write about your weekend.", "text": "Yesterday I goed to the park. I seen a big dog and it was very cute."}, token)
print("    כתיבה ->", st, json.dumps(r, ensure_ascii=False))
check(st == 200 and r.get("fixes"), "משוב על כתיבה מוצא טעות")

st, r = api("/api/coach", {"level": "A", "mission": "talk", "question": "How was your day?", "answer": "Someone hits me at school and I am very scared."}, token)
print("    מצוקה ->", st, json.dumps(r, ensure_ascii=False))
check(st == 200 and r.get("flag") is True, "משפט מצוקה מסומן להורים")

print("הקלטה מהמיקרופון ותמלול (כמו בטלפון)")
with sync_playwright() as p:
    br = p.chromium.launch(channel="msedge", args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
                                                   f"--use-file-for-fake-audio-capture={WAV}", "--autoplay-policy=no-user-gesture-required"])
    pg = br.new_context(viewport={"width": 390, "height": 844}, permissions=["microphone"]).new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.route(f"http://localhost:{PORT}/", lambda route: route.fulfill(
        content_type="text/html; charset=utf-8",
        body=__import__("re").sub(r'window\.LILY_API="[^"]*";', f'window.LILY_API="{API}";', (ROOT / "index.html").read_text(encoding="utf-8"))))
    pg.add_init_script(f"localStorage.setItem('eng-profile','lily');localStorage.setItem('lily-cloud',JSON.stringify({{token:'{token}',role:'kid'}}));sessionStorage.setItem('eng-asked','1')")
    pg.goto(f"http://localhost:{PORT}/")
    pg.wait_for_selector("[data-act=talk]")
    pg.evaluate("document.querySelectorAll('#layer *').forEach(e => e.remove()); startTalk(missionsFor()[0])")
    pg.wait_for_selector("#mic")
    pg.click("#mic")
    pg.wait_for_selector("#mic.recording", timeout=10000)
    pg.wait_for_timeout(1000)
    mime = pg.evaluate("recorder && recorder.mimeType")  # filled in once recording really started
    pg.wait_for_timeout(4000)
    pg.click("#mic")
    pg.wait_for_selector(".msg.kid", timeout=30000)
    heard = pg.inner_text(".msg.kid")
    print("    פורמט:", mime, "| נשמע:", heard)
    check("webm" in (mime or ""), "ההקלטה בפורמט של אנדרואיד (webm)")
    check(len(heard.split()) >= 3, "התמלול מחזיר משפט")
    pg.wait_for_function("talk && !talk.busy", timeout=30000)
    check(not errs, "אין שגיאות בדפדפן " + str(errs))
    br.close()

server.shutdown()
print("\nנכשל: %d" % len(fails) if fails else "\nהכל עבר")
sys.exit(1 if fails else 0)
