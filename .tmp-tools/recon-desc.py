import io, os, re, json, sys

TEX = r'G:\Desktop\Industrial Genesis\kubejs-word\kubejs.tex'
MDROOT = r'G:\Desktop\Industrial Genesis\.minecraft\versions\Industrial Genesis\local\kubejs\event_groups'

lines = io.open(TEX, encoding='utf-8').read().split('\n')
lines = [l[:-1] if l.endswith('\r') else l for l in lines]
print('tex lines: %d' % len(lines))

# locate event part
part_event = part_java = -1
for i, l in enumerate(lines):
    if part_event < 0 and re.match(r'^\\part\{事件\}', l):
        part_event = i
    elif part_event >= 0 and re.match(r'^\\part\{java', l):
        part_java = i
        break
print('event part: L%d .. L%d' % (part_event + 1, part_java + 1))

# walk subsections in the event part, record what follows the folder line
sect = None
subs = []
for i in range(part_event, part_java):
    l = lines[i]
    m = re.match(r'^\\section\{(.+)\}', l)
    if m:
        sect = m.group(1)
        continue
    m = re.match(r'^\\subsection\{(.+)\}', l)
    if m:
        subs.append(dict(sect=sect, sub=m.group(1), line=i + 1, folder=lines[i + 1] if i + 1 < len(lines) else '', after=lines[i + 2] if i + 2 < len(lines) else ''))
print('subsections: %d' % len(subs))

no_desc = [s for s in subs if s['after'].strip() == '']
has_desc = [s for s in subs if s['after'].strip() != '']
print('  第 3 行(介绍位置)为空 : %d' % len(no_desc))
print('  已有介绍             : %d' % len(has_desc))
print('  已有介绍样例:')
for s in has_desc[:5]:
    print('    %s/%s -> %r' % (s['sect'], s['sub'], s['after'][:60]))
print('  缺介绍样例:')
for s in no_desc[:5]:
    print('    %s/%s' % (s['sect'], s['sub']))

# probe descriptions from the md docs
def md_desc(path):
    try:
        t = io.open(path, encoding='utf-8').read()
    except Exception:
        return None
    m = re.search(r'^```\n(.*?)\n```', t, re.S | re.M)
    return m.group(1).strip() if m else None

desc_map = {}
missing_md = []
for s in subs:
    p = os.path.join(MDROOT, s['sect'], s['sub'] + '.md')
    d = md_desc(p)
    if d:
        desc_map['%s/%s' % (s['sect'], s['sub'])] = d
    else:
        missing_md.append('%s/%s' % (s['sect'], s['sub']))
print('\nmd 里有说明的事件: %d' % len(desc_map))
print('md 里没有说明的事件: %d %s' % (len(missing_md), missing_md[:6]))
uniq = sorted(set(desc_map.values()))
print('不同说明条数(去重): %d' % len(uniq))
for u in uniq[:8]:
    print('   %s' % u)

# short vs long
lens = sorted((len(v), k) for k, v in desc_map.items())
print('\n最短 3 条:')
for n, k in lens[:3]:
    print('   %s : %s' % (k, desc_map[k]))
print('最长 3 条:')
for n, k in lens[-3:]:
    print('   %s : %s' % (k, desc_map[k]))

json.dump(desc_map, io.open(r'G:\Desktop\Industrial Genesis\.tmp-tools\event-desc-en.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\nwrote .tmp-tools/event-desc-en.json')

# 一句话定位 count
n = sum(1 for l in lines if '\\textbf{一句话定位}' in l)
print('\n\\textbf{一句话定位} 出现次数: %d' % n)
for l in lines:
    if '\\textbf{一句话定位}' in l:
        print('   %s' % l[:150])
        break
