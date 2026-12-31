"""Build the two web deployments. Requires Node.js and esbuild (npm ci).

The first few KB offer text routes while the rest of the document streams.
The interactive route renders even if every secondary request is blocked.
"""
from base64 import b64encode
from search_index import index
from hashlib import sha256
from pathlib import Path
import re
from shutil import copy2, copytree, which
import subprocess
import sys

root = Path(__file__).resolve().parents[1]


def build(dest):
    if dest == root or root in dest.parents or (dest.exists() and any(dest.iterdir())):
        raise SystemExit("Choose a new or empty directory outside the source tree.")
    dest.mkdir(parents=True, exist_ok=True)
    html = (root / "index.html").read_text(encoding="utf8")
    subprocess.run(["node", str(root / "scripts/quick.cjs"), str(dest)], check=True)
    html = html.replace('href="https://soulsilver-wiki.netlify.app/fast/', 'href="./fast/')
    # Keep one page for GitHub Pages and both mirrors. Only fast routes use
    # the build step, so the source page points to their public Netlify URL.
    about = (root / "about/index.html").read_text(encoding="utf8")
    (dest / "about").mkdir()
    (dest / "about/index.html").write_text(
        about.replace('href="https://soulsilver-wiki.netlify.app/fast/"', 'href="../fast/"'),
        encoding="utf8",
    )
    for name in ("assets", "vendor", "data"):
        copytree(root / name, dest / name, ignore=lambda _, files: [i for i in files if i.startswith(".")])
    # Existing HTML cached by visitors still references individual files.
    for pattern in ("*.js", "*.css"):
        for path in root.glob(pattern):
            copy2(path, dest)
    # Keep the previous file URLs valid for clients with a cached loader.
    assets = {}
    for kind, pattern, separator in (
        ("css", r'<link rel="stylesheet" media="print" href="\./([\w./-]+\.css)(?:\?[^"]*)?">', "\n"),
        ("js", r'<script defer src="\./([\w./-]+\.js)(?:\?[^"]*)?"></script>', "\n;\n"),
    ):
        matches = list(re.finditer(pattern, html))
        if len(matches) < 2:
            raise SystemExit(f"Review the {kind} entry points in index.html")
        body = separator.join((dest / m[1]).read_text(encoding="utf8") for m in matches)
        name = f"wiki-{sha256(body.encode()).hexdigest()[:12]}.{kind}"
        (dest / name).write_text(body, encoding="utf8")
        html = re.sub(pattern, "", html)
        assets[kind] = body

    esbuild = which("esbuild", path=str(root / "node_modules/.bin")) or which("esbuild")
    if not esbuild or subprocess.check_output([esbuild, "--version"], text=True).strip() != "0.28.2":
        raise SystemExit("Run npm ci in the repository before building the website.")
    # Keep the individual 80 px sprite available even if the shared sheet stalls.
    staravia = b64encode((dest / "assets/staravia.png").read_bytes()).decode("ascii")
    assets["js"] = assets["js"].replace("./assets/staravia.png", "data:image/png;base64," + staravia)
    compiled = subprocess.run(
        [esbuild, "--target=es2018", "--format=iife", "--tree-shaking=false",
         "--legal-comments=inline", "--charset=utf8", "--sourcefile=wiki.js"],
        input=assets["js"] + "\n;window.ssLaunch(render);\n",
        text=True, stdout=subprocess.PIPE, check=True,
    ).stdout
    if re.search(r"</script|<!--", compiled, re.I) or re.search(r"</style", assets["css"], re.I):
        raise SystemExit("Unexpected HTML delimiter in bundled source.")
    # The visible text links must precede large inline blocks. Main data is
    # independent of the image CDN, preload support and third-party cookies.
    # A single embedded sheet keeps item icons usable on partial connections.
    icons = b64encode((dest / "assets/items.png").read_bytes()).decode("ascii")
    assets["css"] = assets["css"].replace("url(./assets/items.png)", f"url(data:image/png;base64,{icons})")
    inline = f'<style>{assets["css"]}</style>\n<script>\n{compiled}\n</script>'
    html = re.sub(r"\n{3,}", "\n\n", html).replace("</body>", inline + "\n</body>")
    (dest / "_headers").write_text("/wiki-*\n  Access-Control-Allow-Origin: *\n", encoding="utf8")
    (dest / "index.html").write_text(html, encoding="utf8")
    index(dest)
    # Only publish public ownership proofs on the primary host. They are
    # not content pages and do not belong in the player-facing sitemap.
    for proof in (root / 'scripts/verification').glob('google*.html'):
        if not re.fullmatch(r'google[a-f0-9]+\.html', proof.name) or (
            proof.read_bytes().strip() != ('google-site-verification: '+proof.name).encode()
        ):
            raise ValueError('Check Google Search Console verification file')
        copy2(proof, dest / proof.name)
    print("Interactive HTML:", len(html.encode()), "bytes")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/build_web.py <new-deploy-directory>")
    build(Path(sys.argv[1]).resolve())
