"""Build the standalone website from the editable Aura web sources."""

from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
source = root / "aura-companion"
html = (source / "index.html").read_text(encoding="utf-8")
css = (source / "style.css").read_text(encoding="utf-8")
icon = b64encode((source / "icons/aura-192.png").read_bytes()).decode("ascii")

html = html.replace('<link rel="manifest" href="manifest.webmanifest">', "")
html = html.replace(
    '<link rel="icon" href="icons/aura-192.png">',
    f'<link rel="icon" href="data:image/png;base64,{icon}">',
)
html = html.replace('<link rel="apple-touch-icon" href="icons/aura-192.png">', "")
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")

for filename in ("platform.js", "app.js", "companion.js", "health-link.js"):
    script = (source / filename).read_text(encoding="utf-8")
    if filename == "app.js":
        script = "\n".join(
            line.rstrip() for line in script.splitlines()
            if "navigator.serviceWorker.register('./sw.js')" not in line
        )
    if filename == "platform.js":
        script = script.replace("defaultEndpoint:android?'':location.origin+'/api/reply'", "defaultEndpoint:''")
    script = script.replace("</script", "<\\/script")
    html = html.replace(f'<script src="{filename}"></script>', f"<script>\n{script}\n</script>")

(root / "index.html").write_text(html, encoding="utf-8")
