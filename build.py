"""Produce a local, single-file version using exactly the browser sources."""
import base64
from pathlib import Path
import re

def embed(filename, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(Path(filename).read_bytes()).decode()

def styles(match):
    css = Path(match[1]).read_text(encoding='utf-8')
    css = re.sub(r'url\((\w+\.woff)\)', lambda m: 'url('+embed('src/'+m[1], 'font/woff')+')', css)
    css = re.sub(r'url\((\w+\.woff2)\)', lambda m: 'url('+embed('src/'+m[1], 'font/woff2')+')', css)
    return '<style>'+css.replace('../assets/', 'assets/')+'</style>'

html = Path('index.html').read_text(encoding='utf-8')
license = '\n'.join(file.read_text(encoding='utf-8') for file in sorted(Path('src').glob('*OFL.txt'))).replace('--','–')
html = html.replace('</head>', '<!--'+license+'--></head>')
html = re.sub(r'<link rel="stylesheet" href="(src/[a-z]+\.css)(?:\?v=[0-9.]+)?">', styles, html)
html = re.sub(r'<script src="(src/[a-z]+\.js)(?:\?v=[0-9.]+)?"></script>',lambda m: '<script>'+Path(m[1]).read_text(encoding='utf-8')+'</script>', html)
html = re.sub(r'assets/[a-z]+\.webp', lambda m: embed(m[0], 'image/webp'), html)
Path('dist').mkdir(exist_ok=True)
Path('dist/index.html').write_text(html,encoding='utf-8')
