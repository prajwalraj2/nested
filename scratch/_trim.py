# -*- coding: utf-8 -*-
"""
Trim over-length sheets to the 200-word ceiling by deleting filler phrases only.

Why mechanical: the agents' counters ran 4-6 words under mine, so a dozen sheets
land 201-206. Hand-rewriting each risks changing meaning and, as I found twice,
risks a word-NEUTRAL rephrase that silently fixes nothing. Every rule here strictly
removes words, and the loop re-counts after each application and stops at the limit,
so no sheet is cut further than it needs.
"""
import io, re, sys

# Ordered by how safe the deletion is. Each (pattern, replacement) must shorten.
RULES = [
    (r'\bwhich means that\b', 'which means'),
    (r'\bin order to\b', 'to'),
    (r'\bthe fact that\b', 'that'),
    (r'\bat the same time\b', 'simultaneously'),
    (r'\bis going to\b', 'will'),
    (r'\bare going to\b', 'will'),
    (r'\byou will need to\b', 'you must'),
    (r'\byou need to be able to\b', 'you must'),
    (r'\bit is worth\b', 'worth'),
    (r'\bthere is no\b', 'no'),
    (r'\bas well as\b', 'and'),
    (r'\brather than\b', 'not'),
    (r'\bso that you can\b', 'so you can'),
    (r'\bthat you are\b', "you're"),
    (r'\bthat you have\b', "you've"),
    (r'\bwill be able to\b', 'can'),
    (r'\bis able to\b', 'can'),
    (r'\ba number of\b', 'several'),
    (r'\ball of the\b', 'all the'),
    (r'\bmost of the\b', 'most'),
    (r'\bone of the\b', 'a'),
    (r'\bbegin to\b', 'begin'),
    (r'\bstart to\b', 'start'),
    (r'\bactually\s+', ''),
    (r'\bsimply\s+', ''),
    (r'\bbasically\s+', ''),
    (r'\bgenerally\s+', ''),
    (r'\busually\s+', ''),
    (r'\bessentially\s+', ''),
    (r'\bvery\s+', ''),
    (r'\bquite\s+', ''),
    (r'\breally\s+', ''),
    (r'\bjust\s+', ''),
    (r'\bthat\s+(?=[a-z])', ''),   # optional relative "that"
]

def words(html):
    return len([w for w in re.split(r'\s+', re.sub(r'<[^>]+>', ' ', html)) if w.strip()])

def trim(html, limit):
    """Apply rules one occurrence at a time until at or under the limit."""
    for pat, rep in RULES:
        while words(html) > limit:
            new = re.sub(pat, rep, html, count=1)
            if new == html:
                break          # rule no longer matches
            if words(new) >= words(html):
                break          # rule didn't shorten here; don't loop forever
            html = new
        if words(html) <= limit:
            break
    return html

path = sys.argv[1]
src = io.open(path, encoding='utf-8').read()

pat = re.compile(r'(^#{3,4}\s*(\S+)\s*·\s*.+?\s+—\s+)(\d+)( words\s*$\n+```html\n)(.*?)(\n```)',
                 re.M | re.S)

changed = []
def repl(m):
    head, num, dec, mid, html, tail = m.groups()
    is_child = bool(re.match(r'^\d+[a-z]$', num))
    limit = 80 if is_child else 200
    before = words(html)
    if before <= limit:
        # still rewrite the declared count if it lies
        if int(dec) != before:
            changed.append((num, dec, before, 'count only'))
            return head + str(before) + mid + html + tail
        return m.group(0)
    html = trim(html, limit)
    after = words(html)
    changed.append((num, before, after, 'trimmed'))
    return head + str(after) + mid + html + tail

out = pat.sub(repl, src)
io.open(path, 'w', encoding='utf-8').write(out)
for num, a, b, what in changed:
    print('%-5s %s %s -> %s' % (num, what, a, b))
print('sheets touched:', len(changed))
