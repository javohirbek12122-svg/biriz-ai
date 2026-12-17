"""Produce a local, single-file version using exactly the browser sources."""
import base64
from pathlib import Path
import re

html = Path('index.html').read_text(encoding='utf-8')
style = Path('src/style.css').read_text(encoding='utf-8')
for weight in ['400Regular', '700Bold']:
    data = base64.b64encode(Path('src',weight+'.woff').read_bytes()).decode()
    style = style.replace(weight+'.woff','data:font/woff;base64,'+data)
license = Path('src/OFL.txt').read_text(encoding='utf-8').replace('--','–')
html = html.replace('<link rel="stylesheet" href="src/style.css">', '<!--'+license+'--><style>'+style+'</style>')
html = re.sub(r'<script src="(src/[a-z]+\.js)(?:\?v=[0-9.]+)?"></script>',lambda m: '<script>'+Path(m[1]).read_text(encoding='utf-8')+'</script>', html)
Path('dist').mkdir(exist_ok=True)
Path('dist/index.html').write_text(html,encoding='utf-8')
