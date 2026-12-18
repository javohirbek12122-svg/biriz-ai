"""Copy only application source and public media into a Sites Vinext checkout."""
from pathlib import Path
import shutil,sys
root=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1]).resolve()
assert (dest/'vite.config.ts').is_file() and (dest/'.openai/hosting.json').is_file()
for directory,pattern in [('assets','*.webp'),('src','*.css'),('src','*.js'),('src','*.woff*'),('src','*OFL.txt')]:
    for f in (root/directory).glob(pattern):
        target=dest/'public'/directory/f.name
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(f,target)
page=(root/'index.html').read_text().replace('<head>','<head>\n<meta name="biriz-cloud" content="true">')
(dest/'public/savdo.html').write_text(page)
shutil.copyfile(root/'backend/store.mjs',dest/'lib/store.mjs')
(dest/'lib/validate.mjs').write_text((root/'src/model.js').read_text().split('function seed()')[0]+'\nexport {check,blank,available,lotBy,record,cost}\n')
shutil.copyfile(root/'backend/0000_store.sql',dest/'drizzle/0000_store.sql')
shutil.copyfile(root/'backend/route.ts',dest/'app/api/store/route.ts')
shutil.copyfile(root/'backend/sales.mjs',dest/'lib/sales.mjs')
shutil.copyfile(root/'backend/0001_sales.sql',dest/'drizzle/0001_sales.sql')
