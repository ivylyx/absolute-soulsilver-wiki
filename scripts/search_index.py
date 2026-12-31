"""Build the primary host's sitemap from the actual HTML, failing on broken links."""
from collections import Counter
from datetime import date
from functools import lru_cache
from html import unescape
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree as ET
import json
import re
import sys

SITE = 'https://soulsilver-wiki.netlify.app/'
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
URL = re.compile(r'<(?:a|link|img|script)\b[^>]*?\s(?:href|src)="([^"]+)"')
META = re.compile('<meta name="description" content="([^"]+)"')
CANON = re.compile('<link rel="canonical" href="([^"]+)"')
SCHEMA = re.compile('<script type="application/ld\\+json">(.*?)</script>', re.S)


@lru_cache(maxsize=50000)
def target(prefix, ref):
    url = urljoin(prefix, ref)
    if not url.startswith(SITE):
        return None
    return urlsplit(url).path[1:]


def index(root):
    files = {p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file()}
    paths = sorted(p[:-10] for p in files if p.endswith('index.html'))
    graph, titles, descriptions = {}, {}, {}
    for path in paths:
        url = SITE + path
        doc = (root / path / 'index.html').read_text(encoding='utf-8')
        head, body = doc.split('</head>', 1)
        if CANON.findall(head) != [url] or 'noindex' in head.lower():
            raise ValueError('Check canonical and robots at '+url)
        data = json.loads(SCHEMA.search(head)[1])['@graph']
        text = re.sub(r'<script\b.*?</script>', '', body, flags=re.S)
        if len(re.findall(r'<h1\b', text)) != 1 or re.search(r'\b(undefined|NaN)\b|&lt;a href=|\[object Object\]', text):
            raise ValueError('Check heading and page text at '+url)
        title = unescape(re.search('<title>(.+?)</title>',head)[1])
        updated = re.findall(r'<meta name="dateUpdate" content="([^"]+)">', head)
        if len(updated) != 1 or date.fromisoformat(updated[0]).isoformat() != updated[0]:
            raise ValueError('Check content update date at '+url)
        if len(title) > 32 or f'<meta property="og:title" content="{title}">' not in unescape(head):
            raise ValueError('Check search and sharing titles at '+url)
        description = unescape(META.search(head)[1])
        for pool, value in [(titles, title),(descriptions, description)]:
            if not value or value in pool:
                raise ValueError(f'Duplicate or empty metadata {path}, {pool.get(value)}: {value}')
            pool[value] = path
        if not any(n.get('url')==url and n.get('name')==title and n.get('description')==description for n in data):
            raise ValueError('Check structured data at '+url)
        if path.startswith('fast/'):
            crumbs = data[-1]['itemListElement']
            if crumbs[-1]['item']!=url or any(c['item'][len(SITE):] not in paths for c in crumbs):
                raise ValueError('Broken breadcrumbs at '+url)
        edges = graph[path] = set()
        for raw in URL.findall(head+text):
            ref = unescape(raw)
            if ref.startswith(('#','data:')):
                continue
            dest = target(url, ref)
            if dest is None:
                continue
            if dest+'index.html' in files:
                edges.add(dest)
            elif dest not in files:
                raise ValueError(f'{url} -> {ref} missing')
    seen, queue = set(), ['']
    while queue:
        path = queue.pop()
        if path not in seen:
            seen.add(path)
            queue.extend(graph[path]-seen)
    if seen != set(paths):
        raise ValueError('Unreachable: '+str(sorted(set(paths)-seen)[:8]))
    counts=Counter(p.split('-')[0] for p in paths)
    for kind,n in [('pokemon',493),('move',467),('battle',50),('stage',27),('place',95)]:
        if counts['fast/'+kind]!=n:
            raise ValueError('Incomplete '+kind)
    tree = ET.Element('urlset',xmlns=NS)
    for path in paths:
        ET.SubElement(ET.SubElement(tree,'url'),'loc').text = SITE+path
    ET.indent(tree)
    ET.ElementTree(tree).write(root/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    (root/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+SITE+'sitemap.xml\n',encoding='utf-8')
    # IndexNow verifies a public text file at the site root. No account credentials.
    key = Path(__file__).with_name('indexnow.txt').read_text().strip()
    if not re.fullmatch('[a-z0-9]{32}',key):
        raise ValueError('Malformed public IndexNow verification file')
    (root/(key+'.txt')).write_text(key,encoding='utf-8')
    print(f'Search index OK: {len(paths)} pages · {counts["fast/item"]} items · {sum(map(len,graph.values()))} page links')


if __name__ == '__main__':
    index(Path(sys.argv[1]))
