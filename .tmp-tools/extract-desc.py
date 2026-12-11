import io, os, re, json

TEX = r'G:\Desktop\Industrial Genesis\kubejs-word\kubejs.tex'
MDROOT = r'G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\local\kubejs\event_groups'
OUT = r'G:\Desktop\Industrial Genesis\.tmp-tools\event-desc-en.json'

def md_event_desc(path):
    """event description = the fenced block between '- Event class:' and '### Available fields:'"""
    try:
        t = io.open(path, encoding='utf-8').read()
    except Exception:
        return None
    i = t.find('- Event class:')
    j = t.find('### Available fields:')
    if i < 0:
        return None
    seg = t[i:j] if j > i else t[i:i + 1200]
    m = re.search(r'```\n(.*?)\n```', seg, re.S)
    if not m:
        return None
    d = m.group(1).strip()
    return d if d else None

lines = io.open(TEX, encoding='utf-8').read().split('\n')
lines = [l[:-1] if l.endswith('\r') else l for l in lines]
pe = pj = -1
for i, l in enumerate(lines):
    if pe < 0 and re.match(r'^\\part\{事件\}', l):
        pe = i
    elif pe >= 0 and re.match(r'^\\part\{java', l):
        pj = i
        break

sect = None
subs = []
for i in range(pe, pj):
    l = lines[i]
    m = re.match(r'^\\section\{(.+)\}', l)
    if m:
        sect = m.group(1)
        continue
    m = re.match(r'^\\subsection\{(.+)\}', l)
    if m:
        subs.append((sect, m.group(1), i + 1))

desc = {}
nod = []
for s, sub, ln in subs:
    d = md_event_desc(os.path.join(MDROOT, s, sub + '.md'))
    if d:
        desc['%s/%s' % (s, sub)] = d
    else:
        nod.append('%s/%s' % (s, sub))

print('events: %d   with md description: %d   without: %d' % (len(subs), len(desc), len(nod)))
if nod:
    print('  no description: %s' % ', '.join(nod[:20]))
uniq = sorted(set(desc.values()))
print('distinct descriptions: %d' % len(uniq))
print()
for u in uniq:
    short = u.replace('\n', ' / ')
    print('--- %s' % short[:200])
json.dump(desc, io.open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print()
print('wrote %s' % OUT)
