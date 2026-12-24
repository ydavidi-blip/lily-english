"""אורז את האפליקציה לקובץ HTML אחד להתנסות: python lily-english/tools/single.py
בקובץ הזה אין חיבור לשרת (אין AI, אין דוחות), והוא לא נוגע בהתקדמות שבאתר."""
import base64
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', "", html)
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>" + (ROOT / "style.css").read_text(encoding="utf-8") + "</style>")
html = re.sub(r'window\.LILY_API="[^"]*";', 'window.LILY_API="";', html)
html = re.sub(r'<script src="(js/[\w.]+)"></script>', lambda m: "<script>\n" + (ROOT / m.group(1)).read_text(encoding="utf-8").replace("</script", "<\\/script") + "\n</script>", html)
html = html.replace('location.protocol!=="file:"', "false")  # בלי service worker
assert 'src="js/' not in html and "LILY_API=\"https" not in html
out = ROOT / "dist" / "lily-english-preview.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} ({out.stat().st_size // 1024} KB)")
