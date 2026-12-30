"""Prepare a directory for Cloudflare Pages and Netlify direct uploads.

Preserve the script order from index.html. Content-addressed URLs give both
origins the same cache entries on each release. Python 3 and Node.js are required. No extra packages.
"""
from base64 import b64encode
from hashlib import sha256, sha384
from pathlib import Path
import re
from shutil import copy2, copytree
import sys
import subprocess

root = Path(__file__).resolve().parents[1]


def build(dest):
    if dest == root or root in dest.parents or (dest.exists() and any(dest.iterdir())):
        raise SystemExit("Choose a new or empty directory outside the source tree.")
    dest.mkdir(parents=True, exist_ok=True)
    html = (root / "index.html").read_text(encoding="utf8")
    subprocess.run(["node", str(root / "scripts/quick.cjs"), str(dest)], check=True)
    html = html.replace('href="https://soulsilver-wiki.netlify.app/fast/', 'href="./fast/')
    for name in ("assets", "vendor", "data"):
        copytree(root / name, dest / name, ignore=lambda _, files: [i for i in files if i.startswith(".")])
    # Existing HTML cached by visitors still references individual files.
    for pattern in ("*.js", "*.css"):
        for path in root.glob(pattern):
            copy2(path, dest)
    for kind, pattern, tag, separator in (
        ("css", r'<link rel="stylesheet" media="print" href="\./([\w./-]+\.css)(?:\?[^"]*)?">', '<meta data-bundle="{}" {}>', "\n"),
        ("js", r'<script defer src="\./([\w./-]+\.js)(?:\?[^"]*)?"></script>', '<meta data-js data-bundle="{}" {}>', "\n;\n"),
    ):
        matches = list(re.finditer(pattern, html))
        if len(matches) < 2:
            raise SystemExit(f"Review the {kind} entry points in index.html")
        body = separator.join((dest / m[1]).read_text(encoding="utf8") for m in matches).encode()
        name = f"wiki-{sha256(body).hexdigest()[:12]}.{kind}"
        (dest / name).write_bytes(body)
        digest = b64encode(sha384(body).digest()).decode()
        attrs = f'data-digest="sha384-{digest}"'
        html = re.sub(pattern, lambda m: tag.format(name, attrs) if m.start() == matches[0].start() else "", html)
        print(len(matches), "files ->", name, len(body), "bytes")
    bundle = re.search(r'<meta data-js data-bundle="[^"]+" [^>]+>', html)[0]
    html = html.replace(bundle, "").replace("</head>", bundle + "\n</head>")
    (dest / "_headers").write_text("/wiki-*\n  Access-Control-Allow-Origin: *\n", encoding="utf8")
    (dest / "index.html").write_text(re.sub(r"\n{3,}", "\n\n", html), encoding="utf8")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/build_web.py <new-deploy-directory>")
    build(Path(sys.argv[1]).resolve())
