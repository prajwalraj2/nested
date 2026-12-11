# -*- coding: utf-8 -*-
"""
Verify drafted sheet content against the project's authoring rules.

Checks, per sheet:
  1. Guide violations — anything that can inject script, set a colour, or use a
     class/style. Nothing downstream sanitises htmlContent, so this is the safety gate.
  2. Word count in range — steps 100-200, children 60-80. Markup is stripped first,
     so the count is prose only, matching how the counts in the headings are stated.
  3. Declared count vs actual — the heading says "— NNN words"; does it tell the truth?
  4. Link prefix — sheet <a href> must start /domain/datascience/ (tree arrows omit
     /domain; the sheets must add it, and that asymmetry is easy to get wrong).
"""
import io, re, sys

# Patterns that must never appear. Colour is banned outright (guide §3); style and
# class are banned because Tailwind doesn't apply here and inline style invites colour.
BANNED = re.compile(
    r'<script|on\w+\s*=|javascript:|<iframe|<form|style\s*=|class\s*=|colou?r\s*:',
    re.I)

def strip_markup(html):
    """Remove tags and collapse whitespace so we count prose words only."""
    txt = re.sub(r'<[^>]+>', ' ', html)
    return [w for w in re.split(r'\s+', txt) if w.strip()]

problems = 0
grand = 0

for path in sys.argv[1:]:
    src = io.open(path, encoding='utf-8').read()

    # Each file's header carries its own URL, e.g. **URL:** `/domain/smm/roadmap`.
    # Derive the expected sheet-link prefix from it so one verifier covers every domain.
    # Allow hyphens in the domain slug (gen-ai) and capture a second path segment
    # for hierarchical domains, whose sheet links carry it (gen-ai/genaiwithcode/...).
    # Falling back to a bare '/domain/' would silently pass every link unchecked,
    # so assert we actually matched something more specific.
    mdom = re.search(r'\*\*URL:\*\*\s*`(/domain/[a-z0-9-]+(?:/[a-z0-9-]+)?)/roadmap', src)
    assert mdom, 'could not derive link prefix from URL header in ' + path
    prefix = mdom.group(1) + '/'

    # Only look at the sheet-content section, not the tree above it.
    idx = src.find('## SHEET CONTENT')
    if idx < 0:
        print('NO SHEET SECTION  ' + path)
        problems += 1
        continue
    body = src[idx:]

    # A sheet = a heading line carrying "— NNN words", then the next ```html block.
    pat = re.compile(
        r'^(#{3,4})\s*(\S+)\s*·\s*(.+?)\s+—\s+(\d+)\s+words\s*$\n+```html\n(.*?)\n```',
        re.M | re.S)

    found = pat.findall(body)
    counts = []
    for hashes, num, title, declared, html in found:
        grand += 1
        # A child sheet is identified by its NUMBER carrying a trailing letter
        # (3a, 20d), not by heading depth. Earlier batches wrote children as
        # '####' and later ones as '###'; the number is the reliable signal and
        # depth is not. Getting this wrong applies the 100-200 step range to
        # 60-80 word children and reports every child as a violation.
        is_child = bool(re.match(r'^\d+[a-z]$', num))
        lo, hi = (60, 80) if is_child else (100, 200)
        actual = len(strip_markup(html))
        counts.append(actual)

        bad = BANNED.findall(html)
        if bad:
            print('GUIDE  %-26s %-5s %s' % (path.split('/')[-1], num, sorted(set(bad))))
            problems += 1

        if not (lo <= actual <= hi):
            print('WORDS  %-26s %-5s actual=%d allowed=%d-%d' %
                  (path.split('/')[-1], num, actual, lo, hi))
            problems += 1

        # Declared count should be close to actual; tolerate small drift in how
        # punctuation is tokenised, but flag anything clearly misstated.
        if abs(int(declared) - actual) > 12:
            print('DECL   %-26s %-5s declared=%s actual=%d' %
                  (path.split('/')[-1], num, declared, actual))
            problems += 1

        for href in re.findall(r'<a href="([^"]+)"', html):
            if not href.startswith(prefix):
                print('HREF   %-26s %-5s %s' % (path.split('/')[-1], num, href))
                problems += 1
        if is_child and '<a href' in html:
            print('KIDLNK %-26s %-5s child sheet carries links' %
                  (path.split('/')[-1], num))
            problems += 1

    rng = ('%d-%d' % (min(counts), max(counts))) if counts else 'n/a'
    print('%-28s sheets=%-4d words=%s' % (path.split('/')[-1], len(found), rng))

print('\ntotal sheets: %d · problems: %d' % (grand, problems))
