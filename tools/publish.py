"""פרסום גרסה חדשה בפקודה אחת. הטלפונים של לילי וטיה מתעדכנים לבד בפתיחה הבאה.

    python lily-english/tools/publish.py "מה השתנה"            האתר בלבד
    python lily-english/tools/publish.py "מה השתנה" --server   גם השרת (Cloudflare, בתוכנית החינמית)

קודם רצות הבדיקות; אם משהו נכשל, לא מתפרסם כלום.
כשמריצים מתוך Claude Code, הסקריפט לא עושה commit ו-push בעצמו אלא מדפיס אותם."""
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SITE = "https://ydavidi-blip.github.io/lily-english/"
NODE = Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "node-portable" / "node-v26.13.1-win-x64"
WRANGLER = "wrangler@4.177.0"


def run(args, cwd=ROOT, env=None):
    print(">", " ".join(str(a) for a in args))
    if subprocess.run(args, cwd=cwd, env=env).returncode:
        sys.exit("עצרתי: הפקודה נכשלה. לא פורסם כלום מעבר למה שכבר הודפס.")


def main():
    notes = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not notes:
        sys.exit(__doc__)
    env = {**os.environ, "PATH": f"{NODE}{os.pathsep}{os.environ['PATH']}", "CI": "1"}

    run([sys.executable, "tests/e2e.py", tempfile.mkdtemp(prefix="eng-shots-")])
    run([str(NODE / "node.exe"), "worker/test.mjs"])

    old = json.loads((ROOT / "version.json").read_text(encoding="utf-8"))["v"]
    major, minor = old.split(".")
    new = f"{major}.{int(minor) + 1}"
    (ROOT / "version.json").write_text(json.dumps({"v": new}) + "\n", encoding="utf-8")
    (ROOT / "js" / "version.js").write_text(f'/* written by tools/publish.py, together with version.json */\nconst APP_VERSION = "{new}";\n', encoding="utf-8")
    sw = ROOT / "sw.js"
    sw.write_text(re.sub(r'const SHELL = "[^"]+";', f'const SHELL = "lily-shell-v{new}";', sw.read_text(encoding="utf-8")), encoding="utf-8")

    if "--server" in sys.argv:
        npx = str(NODE / "npx.cmd")
        run([npx, "--yes", WRANGLER, "d1", "execute", "lily-english", "--remote", "--file", "schema.sql"], ROOT / "worker", env)
        run([npx, "--yes", WRANGLER, "deploy"], ROOT / "worker", env)

    commands = [["git", "add", "-A", "--", "."], ["git", "commit", "-m", f"v{new}: {notes[0]}"], ["git", "push", "origin", "main"]]
    if os.environ.get("CLAUDECODE"):
        # inside Claude Code, commit and push must stay separate commands so their approval rules apply
        print(f"גרסה {new} מוכנה. להריץ עכשיו, כל פקודה בנפרד, מתוך lily-english:")
        for c in commands:
            print("   ", subprocess.list2cmdline(c))
        return
    for c in commands:
        run(c)

    print(f"ממתין שהאתר יציג את גרסה {new}...")
    for _ in range(40):
        try:
            with urllib.request.urlopen(f"{SITE}version.json?t={time.time()}", timeout=15) as r:
                if json.load(r)["v"] == new:
                    print(f"גרסה {new} באוויר: {SITE}")
                    return
        except Exception:
            pass
        time.sleep(10)
    sys.exit("הקוד נשלח, אבל האתר עוד לא מציג את הגרסה החדשה. לבדוק שוב בעוד כמה דקות.")


main()
