#!/usr/bin/env python3
"""Generate src/styles-dark.css from src/styles.css.

Every rule that paints a light background, dark text or a light border is
repeated under html[data-theme=dark] with the colour's lightness flipped
(hue kept), so all sections follow the dark theme without hand-written
overrides. Areas that are already dark by design (sidebar, heroes, the
today card) and print-only rules are skipped. Re-run after editing styles.css:

    python3 scripts/gen-dark-css.py
"""
import colorsys
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'styles.css'
OUT = ROOT / 'src' / 'styles-dark.css'

SKIP = ['.sidebar', '.side-', '.topbar', '.result-hero', '.hero-', '.fact', '.today-', '.intro-', '.feature-',
        '.sage-', '.thunai', '.rx-hero', '.rx-sym', '.rx-count', '.rx-fab', '.chart-panel', '.south-chart', '.rp-',
        '#report-root', 'print-', '.pop-bar', '.pop-close', '.section-dock', '.dock-', '.menu-btn', '.theme-toggle', '.tt-',
        '.live-dot', '.logo', 'header', '.brand', ':root', 'html', 'body', '::selection', '::-webkit-scrollbar',
        '.topbar-theme', '.chip', '.eyebrow', '.side', '.report', 'nav button', 'nav{', '#toast']

COLOR_RE = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b')


def parse(c):
    if c in ('white', 'black'):
        return (1, 1, 1, 1) if c == 'white' else (0, 0, 0, 1)
    if c.startswith('#'):
        h = c[1:]
        if len(h) in (3, 4):
            h = ''.join(x * 2 for x in h)
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
        return r, g, b, a
    n = [float(x) for x in re.findall(r'[\d.]+', c)]
    return n[0] / 255, n[1] / 255, n[2] / 255, (n[3] if len(n) > 3 else 1)


def fmt(r, g, b, a):
    s = '#%02x%02x%02x' % tuple(round(max(0, min(1, x)) * 255) for x in (r, g, b))
    return s if a >= 0.999 else s + '%02x' % round(a * 255)


def lum(r, g, b):
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def to_dark_bg(c):
    r, g, b, a = parse(c)
    if lum(r, g, b) < 0.62:
        return None
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    l2 = 0.1 + (1 - l) * 0.9           # white -> 10 %, light tint -> a little lighter
    s2 = min(s, 0.55)
    if s < 0.12:                       # neutral white / grey -> deep indigo surface
        h, s2 = 0.69, 0.42
    r2, g2, b2 = colorsys.hls_to_rgb(h, l2, s2)
    return fmt(r2, g2, b2, a)


def to_dark_text(c):
    r, g, b, a = parse(c)
    if lum(r, g, b) > 0.5:
        return None
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    l2 = 0.9 - l * 0.4                 # near-black -> 90 %, mid colours -> ~75-80 %
    s2 = min(1, s * 1.05)
    if s < 0.12:
        h, s2 = 0.69, 0.3
    r2, g2, b2 = colorsys.hls_to_rgb(h, l2, s2)
    return fmt(r2, g2, b2, a)


def to_dark_border(c):
    r, g, b, a = parse(c)
    if lum(r, g, b) < 0.6:
        return None
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.12:
        h, s = 0.69, 0.35
    r2, g2, b2 = colorsys.hls_to_rgb(h, 0.2 + (1 - l) * 0.5, min(s, 0.5))
    return fmt(r2, g2, b2, a)


def convert_decl(prop, val):
    p = prop.strip().lower()
    if 'var(' in val and not COLOR_RE.search(val):
        return None
    if p in ('color', '-webkit-text-fill-color'):
        fn = to_dark_text
    elif p in ('background', 'background-color', 'background-image'):
        fn = to_dark_bg
    elif p.startswith('border') or p in ('outline', 'outline-color'):
        fn = to_dark_border
    else:
        return None
    if p == 'background' and 'url(' in val and not COLOR_RE.search(val.split('url(')[0]):
        return None
    changed = False

    def rep(m):
        nonlocal changed
        out = fn(m.group(0))
        if out:
            changed = True
            return out
        return m.group(0)
    new = COLOR_RE.sub(rep, val)
    if p == 'background' and 'url(' in new:
        # keep the image (select arrows); only recolour the base colour
        col = COLOR_RE.search(new)
        if not col:
            return None
        return ('background-color', col.group(0) + (' !important' if '!important' in val else '')) if changed else None
    return (prop.strip(), new.strip()) if changed else None


def split_decls(body):
    out, depth, cur = [], 0, ''
    for ch in body:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ';' and depth == 0:
            out.append(cur)
            cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur)
    return out


def rules(css):
    """Yield (media, selector, body) for every plain rule; media is '' or the @media prelude."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    i, n = 0, len(css)
    stack = []
    while i < n:
        j = css.find('{', i)
        k = css.find('}', i)
        if j == -1 and k == -1:
            break
        if k != -1 and (j == -1 or k < j):
            if stack:
                stack.pop()
            i = k + 1
            continue
        prelude = css[i:j].strip()
        if prelude.startswith('@'):
            stack.append(prelude)
            i = j + 1
            continue
        end = css.find('}', j)
        yield (stack[-1] if stack else ''), prelude, css[j + 1:end]
        i = end + 1


def main():
    css = SRC.read_text(encoding='utf-8')
    out = ['/* Generated by scripts/gen-dark-css.py from styles.css – do not edit by hand. */']
    groups = {}
    for media, sel, body in rules(css):
        if media and ('print' in media or 'keyframes' in media or 'supports' in media or 'reduced-motion' in media):
            continue
        if 'data-theme' in sel or not sel:
            continue
        parts = [s.strip() for s in sel.split(',') if s.strip()]
        parts = [s for s in parts if not any(x in s for x in SKIP)]
        if not parts:
            continue
        decls = []
        for d in split_decls(body):
            if ':' not in d:
                continue
            prop, val = d.split(':', 1)
            r = convert_decl(prop, val)
            if r:
                decls.append(f'{r[0]}:{r[1]}')
        if not decls:
            continue
        pref = ','.join(f'html[data-theme=dark] {s}' for s in parts)
        groups.setdefault(media, []).append(f'{pref}{{{";".join(decls)}}}')
    # base (no media) first, then each media block, all screen-only so print stays light
    out.append('@media screen{')
    out.extend(groups.pop('', []))
    out.append('}')
    for media, items in groups.items():
        cond = media[len('@media'):].strip()
        out.append(f'@media screen and {cond}{{' if not cond.startswith('screen') else f'@media {cond}{{')
        out.extend(items)
        out.append('}')
    OUT.write_text('\n'.join(out) + '\n', encoding='utf-8')
    print(f'{OUT.relative_to(ROOT)}: {sum(1 for line in out if line.startswith("html"))} rules')


if __name__ == '__main__':
    main()
