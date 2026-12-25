# Subset the library's faces to the characters its sites use, as woff2 in src/fonts/.
#   python3 scripts/fonts.py            all of them
#   python3 scripts/fonts.py mark       only the ones named
# Display faces keep only the letters that are set in them; text faces keep the letters of all the copy at the weights in use.
import os, re, sys
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
NM = os.path.join(ROOT, 'node_modules')
OUT = os.path.join(ROOT, 'src', 'fonts')
os.makedirs(OUT, exist_ok=True)

def copy(key):
    """every character a site's HTML shows, plus its name"""
    path = os.path.join(ROOT, 'src', 'sites', key + '.ts')
    if not os.path.exists(path): return ''
    src = open(path, encoding='utf8').read()
    html = ''.join(re.findall(r'/\* html \*/ `(.*?)`', src, re.S))
    html = re.sub(r'<svg.*?</svg>', '', html, flags=re.S)
    extra = ''.join(re.findall(r'/\* glyphs: (.*?) \*/', src))
    return re.sub(r'<[^>]+>', ' ', html) + ' ' + extra

BASE = ' .,’‘'
VAR, STA = '@fontsource-variable/%s/files/%s', '@fontsource/%s/files/%s'
# out name, source, axis limits, site key, display
JOBS = [
    ('kiln-d', STA % ('caprasimo', 'caprasimo-latin-400-normal.woff2'), None, 'kiln', 'Kiln'),
    ('kiln-t', VAR % ('familjen-grotesk', 'familjen-grotesk-latin-wght-normal.woff2'), {'wght': (400, 600)}, 'kiln', None),
    ('tideline-d', VAR % ('libre-caslon-condensed', 'libre-caslon-condensed-latin-wght-normal.woff2'), {'wght': 400}, 'tideline', 'Tideline'),
    ('tideline-t', VAR % ('hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2'), {'wght': 450}, 'tideline', None),
    ('signal-d', STA % ('dela-gothic-one', 'dela-gothic-one-latin-400-normal.woff2'), None, 'signal', 'Signal'),
    ('signal-t', VAR % ('rethink-sans', 'rethink-sans-latin-wght-normal.woff2'), {'wght': 600}, 'signal', None),
    ('atrium-d', STA % ('tenor-sans', 'tenor-sans-latin-400-normal.woff2'), None, 'atrium', 'Atrium'),
    ('atrium-t', VAR % ('figtree', 'figtree-latin-wght-normal.woff2'), {'wght': 400}, 'atrium', None),
    ('orchard-d', STA % ('shrikhand', 'shrikhand-latin-400-normal.woff2'), None, 'orchard', 'Orchard'),
    ('orchard-t', VAR % ('karla', 'karla-latin-wght-normal.woff2'), {'wght': (400, 700)}, 'orchard', None),
    ('brass-d', VAR % ('bodoni-moda', 'bodoni-moda-latin-opsz-normal.woff2'), {'opsz': 'max', 'wght': 400}, 'brass', 'Brass'),
    ('brass-i', VAR % ('bodoni-moda', 'bodoni-moda-latin-opsz-italic.woff2'), {'opsz': 'max', 'wght': 400}, 'brass', 'Brass'),
    ('nonprofits-d', STA % ('bowlby-one', 'bowlby-one-latin-400-normal.woff2'), None, 'nonprofits', 'Nonprofits'),
    ('mark', VAR % ('big-shoulders-display', 'big-shoulders-display-latin-wght-normal.woff2'), {'wght': 900}, 'mark', 'HUDMETALIBRY'),
    ('brass-t', VAR % ('albert-sans', 'albert-sans-latin-wght-normal.woff2'), {'wght': 420}, 'brass', None),
]
total = 0
for out, src, limits, key, display in JOBS:
    if sys.argv[1:] and out not in sys.argv[1:]: continue
    f = TTFont(os.path.join(NM, src))
    text = copy(key) + BASE
    if display: text += display
    if limits:
        lim = {}
        for k, v in limits.items():
            ax = next(a for a in f['fvar'].axes if a.axisTag == k)
            if v == 'max': v = ax.maxValue
            if isinstance(v, tuple): v = (max(v[0], ax.minValue), min(v[1], ax.maxValue))
            else: v = min(max(v, ax.minValue), ax.maxValue)
            lim[k] = v
        f = instantiateVariableFont(f, lim)
        if 'gvar' in f:   # glyphs with no variation left are dropped from the table; the subsetter expects every name
            v = f['gvar'].variations
            f['gvar'].variations = {g: (v[g] if g in v else []) for g in f.getGlyphOrder()}
    o = Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'mark', 'ccmp', 'locl']; o.hinting = False; o.desubroutinize = True; o.name_IDs = [1, 2]; o.notdef_outline = True
    s = Subsetter(o); s.populate(text=''.join(sorted(set(text + text.upper() if key == 'signal' else text)))); s.subset(f)
    f.flavor = 'woff2'
    p = os.path.join(OUT, out + '.woff2'); f.save(p)
    n = os.path.getsize(p); total += n
    print(f'{out:12s} {n/1024:6.1f} kB  {len(set(text))} characters')
print(f'total {total/1024:.1f} kB')
