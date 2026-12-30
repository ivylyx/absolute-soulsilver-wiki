"""Prepare a directory for Cloudflare Pages and Netlify direct uploads.

Preserve the script order from index.html. Content-addressed URLs give both
origins the same cache entries on each release. No third party tools required.
"""
from hashlib import sha256
from pathlib import Path
import re
from shutil import copy2, copytree
import sys

root = Path(__file__).resolve().parents[1]


def build(dest):
    if dest == root or root in dest.parents or (dest.exists() and any(dest.iterdir())):
        raise SystemExit("Choose a new or empty directory outside the source tree.")
    dest.mkdir(parents=True, exist_ok=True)
    html = (root / "index.html").read_text(encoding="utf8")
    for name in ("assets", "vendor", "data"):
        copytree(root / name, dest / name, ignore=lambda _, files: [i for i in files if i.startswith(".")])
    # Existing HTML cached by visitors still references individual files.
    for pattern in ("*.js", "*.css"):
        for path in root.glob(pattern):
            copy2(path, dest)
    for kind, pattern, tag, separator in (
        ("css", r'<link rel="stylesheet" href="\./([\w./-]+\.css)(?:\?[^"]*)?">', '<link rel="stylesheet" href="./{}">', "\n"),
        ("js", r'<script defer src="\./([\w./-]+\.js)(?:\?[^"]*)?"></script>', '<script defer src="./{}"></script>', "\n;\n"),
    ):
        matches = list(re.finditer(pattern, html))
        if len(matches) < 2:
            raise SystemExit(f"Review the {kind} entry points in index.html")
        body = separator.join((dest / m[1]).read_text(encoding="utf8") for m in matches).encode()
        name = f"wiki-{sha256(body).hexdigest()[:12]}.{kind}"
        (dest / name).write_bytes(body)
        html = re.sub(pattern, lambda m: tag.format(name) if m.start() == matches[0].start() else "", html)
        print(len(matches), "files ->", name, len(body), "bytes")
    (dest / "index.html").write_text(re.sub(r"\n{3,}", "\n\n", html), encoding="utf8")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/build_web.py <new-deploy-directory>")
    build(Path(sys.argv[1]).resolve())
