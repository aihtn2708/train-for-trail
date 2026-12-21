"""Build public/index.html from src/ (run: python3 build.py)."""
from pathlib import Path
root = Path(__file__).resolve().parent
src = root / 'src'
page = (src / 'page.html').read_text(encoding='utf-8')
engine = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['engine.js', 'poses.js', 'render.js', 'content.js', 'voice.js'])
page = page.replace('/*ENGINE*/', engine).replace('/*APP*/', (src / 'app.js').read_text(encoding='utf-8'))
(root / 'public' / 'index.html').write_text(page, encoding='utf-8')
import hashlib
v = hashlib.sha1(page.encode()).hexdigest()[:10]
(root / 'public' / 'sw.js').write_text((src / 'sw.js').read_text(encoding='utf-8').replace('__V__', v), encoding='utf-8')
print('built public/index.html', len(page), 'bytes; sw', v)
