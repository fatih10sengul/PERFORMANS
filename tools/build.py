#!/usr/bin/env python3
"""src/ klasorundeki parcalari MANIFEST sirasiyla birlestirip index.html uretir.
--check: index.html src ile ayni mi diye sadece bakar (degistirmez)."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
names = [l.strip() for l in open('src/MANIFEST.txt', encoding='utf-8') if l.strip()]
out = ''.join(open('src/' + n, encoding='utf-8', newline='').read() for n in names)
if '--check' in sys.argv:
    cur = open('index.html', encoding='utf-8', newline='').read()
    print('AYNI' if cur == out else 'FARKLI: index.html ile src uyusmuyor')
    sys.exit(0 if cur == out else 1)
open('index.html', 'w', encoding='utf-8', newline='').write(out)
print('index.html uretildi,', len(out), 'karakter')
