#!/usr/bin/env python3
"""index.html -> src/ klasoru: her <script> ve <style> blogu ayri dosya, aradaki HTML parcalari ayri dosya.
Sonra `python3 tools/build.py` ile ayni index.html geri uretilir (birebir ayni)."""
import re, os, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
s = open('index.html', encoding='utf-8').read()
parts, pos = [], 0
for m in re.finditer(r'<(script|style)>(.*?)</\1>', s, flags=re.S):
    a, b = m.start(2), m.end(2)
    parts.append(('h', s[pos:a]))       # ...<script>
    parts.append(('j' if m.group(1) == 'script' else 'c', s[a:b]))
    pos = b
parts.append(('h', s[pos:]))
shutil.rmtree('src', ignore_errors=True)
os.makedirs('src')
def slugify(t):
    t = t.lower().translate(str.maketrans('çğıöşüâî', 'cgiosuai'))
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:40] or 'blok'

def adlandir(text):
    t = re.search(r'^// ---- ([^\n]+)', text, flags=re.M) or re.search(r'^//\s*([^\n]+)', text, flags=re.M)
    if t: return slugify(t.group(1))
    f = re.search(r'function\s+([A-Za-z0-9_]+)', text) or re.search(r'var\s+([A-Za-z0-9_]+)', text)
    return slugify(f.group(1)) if f else 'blok'

man, n = [], 0
for kind, text in parts:
    # kod bloklari "// ---- Baslik" satirlarindan bolunur (birlestirince birebir ayni)
    pieces = [text] if kind == 'h' else re.split(r'(?m)(?=^// ---- )', text)
    for piece in pieces:
        if piece == '' : continue
        n += 1
        name = '%03d-html.html' % n if kind == 'h' else '%03d-%s.%s' % (n, adlandir(piece), 'js' if kind == 'j' else 'css')
        open(os.path.join('src', name), 'w', encoding='utf-8', newline='').write(piece)
        man.append(name)
open('src/MANIFEST.txt', 'w', encoding='utf-8').write('\n'.join(man) + '\n')
print(len(man), 'dosya yazildi: src/')
