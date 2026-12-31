"""Package a compact secondary site for Pages dashboard uploads."""
from pathlib import Path
import re
import sys
from zipfile import ZipFile, ZIP_DEFLATED
from urllib.parse import urljoin, urlsplit
from search_index import SITE


def mirror(root, target):
    omitted = re.compile('fast/(pokemon|move|battle|item)-[0-9]+/index.html')
    # Detail URLs lead to primary pages. Alternate links there open this app's
    # interactive route directly. No collection or user data crosses domains.
    def rewrite(m):
        return 'href="'+SITE+'fast/'+m[1]+'"'
    with ZipFile(target, 'w', compression=ZIP_DEFLATED) as z:
        for f in sorted(root.rglob('*')):
            if not f.is_file():
                continue
            name = f.relative_to(root).as_posix()
            if (omitted.fullmatch(name) or name=='sitemap.xml'
                    or re.fullmatch(r'[a-z0-9]{32}\.txt|google[a-f0-9]+\.html',name)):
                continue
            if name.endswith('.html') and name.startswith('fast/'):
                body = re.sub(r'href="(?:\.\./)?((?:pokemon|move|battle|item)-[0-9]+/)"',rewrite,f.read_text())
                z.writestr(name,body)
            else:
                z.write(f,name)
    with ZipFile(target) as z:
        names=set(z.namelist())
        assert len(names)<=1000
        for name in names:
            if not name.endswith('index.html'):
                continue
            text=re.sub('<script.*?</script>','',z.read(name).decode(),flags=re.S)
            for ref in re.findall(r'<a [^>]*href="([^"]+)"',text):
                url=urlsplit(urljoin('https://soulsilver-wiki.pages.dev/'+name,ref))
                if url.netloc=='soulsilver-wiki.pages.dev' and url.path.endswith('/'):
                    assert url.path[1:]+'index.html' in names,(name,ref)
        print('Mirror files:',len(names))


if __name__=='__main__':
    mirror(Path(sys.argv[1]),Path(sys.argv[2]))
