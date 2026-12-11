import io, re, json

def parse(fname):
    t = io.open(f'Roadmap/content/{fname}.md', encoding='utf-8').read()
    title = t.split('\n')[0].lstrip('# ').strip()
    tree = re.search(r'```\n(1\..*?)```', t, re.S).group(1)
    sheets = {}
    for mm in re.finditer(r'^#{3,4} (\d+[a-z]?) · (.+?)\s+—\s+(\d+) words\s*\n+```html\n(.*?)```',
                          t, re.S | re.M):
        sheets[mm.group(1)] = {'words': int(mm.group(3)), 'html': mm.group(4).strip()}
    nodes, cur = [], None
    for raw in tree.split('\n'):
        if not raw.strip(): continue
        m = re.match(r'^(\d+)\.\s+(.+?)\s*(?:\((group|right)\))?\s*(?:\[(.+?)\])?\s*$', raw)
        if m:
            cur = {'num': m.group(1), 'title': m.group(2).strip(),
                   'connector': m.group(3) or 'branch', 'badge': m.group(4),
                   'children': [], 'topics': [], 'links': []}
            nodes.append(cur); continue
        s = raw.strip()

        # Batch 5 wrote branch children as numbered labels ('3a. Resolve · detail')
        # instead of the tree-entry glyphs ('├── Resolve — detail') used by batches
        # 1-4. Both are valid in the drafted files, so detect either. The numbered
        # form is unambiguous: a step number plus a letter, then a dot.
        mnum = re.match(r'^(\d+)([a-z])\.\s+(.+)$', s)
        if mnum and cur is not None and cur['num'] == mnum.group(1):
            rest = mnum.group(3).strip()
            href = None
            if '→' in rest:
                rest, href = [x.strip() for x in rest.split('→', 1)]
            # Separator is ' · ' (middle dot) in this notation, not an em dash.
            parts = re.split(r'\s+·\s+', rest, maxsplit=1)
            cur['children'].append({'label': parts[0].strip(), 'href': href,
                                    'detail': parts[1].strip() if len(parts) > 1 else ''})
            continue

        entry = s.startswith('├──') or s.startswith('└──')
        body = s[3:].strip() if entry else s
        if body.startswith('→'):
            cur['links'] = [x.strip() for x in body[1:].split('·') if x.strip()]
            continue
        # A real branch child is a tree entry under a group/right step. Distinguish it from
        # the '└── topic · topic · topic' summary line: a child has an em-dash detail, an
        # arrow link, or is a short bare label. The summary line has neither and is long.
        # Any tree entry under a group/right step is a child. The only thing that is NOT a
        # child is the '└── topic · topic · topic' summary line, which is identified by
        # carrying '·' separators with no em-dash detail and no arrow link.
        has_dash = ' — ' in body
        is_summary = ('·' in body and not has_dash and '→' not in body)
        # In the batch-5 notation the real children are the numbered lines handled
        # above, so a '└──' entry under such a step is ALWAYS the summary line,
        # even when it carries no '·' separators (Videography 23 is one sentence).
        # Without this, that sentence is counted as a phantom extra child.
        uses_numbered = any(re.match(r'^\s*' + re.escape(cur['num']) + r'[a-z]\.\s',
                                     l) for l in tree.splitlines())
        is_child = (entry and cur['connector'] in ('group','right')
                    and not is_summary and not uses_numbered)
        if is_child:
            # Peel a trailing '→ /path' link off the whole line first, so a label that
            # carries both an em-dash detail AND a link keeps both.
            href = None
            rest = body
            if '→' in rest:
                rest, href = [x.strip() for x in rest.split('→', 1)]
            parts = re.split(r'\s+—\s+', rest, maxsplit=1)
            lab = parts[0].strip()
            detail = parts[1].strip() if len(parts) > 1 else ''
            cur['children'].append({'label': lab, 'href': href, 'detail': detail})
        else:
            cur['topics'].append(body)
    for n in nodes:
        s = sheets.get(n['num'])
        if s: n['sheet']=s['html']; n['words']=s['words']
        for i,c in enumerate(n['children']):
            cs = sheets.get(f"{n['num']}{chr(97+i)}")
            if cs: c['sheet']=cs['html']; c['words']=cs['words']
    return {'title': title, 'nodes': nodes}

data = {}
for f in ['gdesign','logodesigning','uiux-uiuxdesign','uiux-productdesign','contentwriting','copywriting','webdev-frontend','webdev-backend','webdev-fullstack','gamedev','appdev-android','appdev-ios','appdev-crossplatform','ds-dataanalyst','ds-dataengineer','ds-datascientist','ds-mlengineer','cyber-redteam','cyber-blueteam','dm-seo','dm-paidads','dm-contentlifecycle','socialmediamarketing','smm-management','affiliatemarketing','devops','genai','aimldl','arvr','blockchain','videoediting','animation','vfx','videography','youtuber','photography','podcasting']:
    data[f] = v = parse(f)
    nb = [n for n in v['nodes'] if n['children']]
    miss = [f"{n['num']}{chr(97+i)}" for n in nb for i,c in enumerate(n['children']) if not c.get('sheet')]
    print(f"{f:<22} steps={len(v['nodes']):>2} branches={len(nb)} "
          f"children={sum(len(n['children']) for n in nb):>2} missing={miss or 'none'}")
io.open('scratch/roadmap-data.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False))
tot = sum(1 for v in data.values() for n in v['nodes'] if n.get('sheet')) + \
      sum(1 for v in data.values() for n in v['nodes'] for c in n['children'] if c.get('sheet'))
print('total sheets:', tot)
