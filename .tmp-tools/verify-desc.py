import io, re

TEX = r'G:\Desktop\Industrial Genesis\kubejs-word\kubejs.tex'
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
with_desc = []
without = []
dupes = []
for i in range(pe, pj):
    m = re.match(r'^\\section\{(.+)\}', lines[i])
    if m:
        sect = m.group(1)
        continue
    m = re.match(r'^\\subsection\{(.+)\}', lines[i])
    if not m:
        continue
    key = '%s/%s' % (sect, m.group(1))
    end = None
    for j in range(i + 2, min(i + 14, len(lines))):
        if lines[j].strip().startswith('结构'):
            end = j
            break
    if end is None:
        end = min(i + 6, len(lines))
    desc = [lines[j].strip() for j in range(i + 2, end)
            if lines[j].strip() and not lines[j].strip().startswith('\\')]
    if len(desc) > 1:
        dupes.append((key, desc))
    if desc:
        with_desc.append((key, desc[0]))
    else:
        without.append(key)

print('event subsections      : %d' % (len(with_desc) + len(without)))
print('  with a description   : %d' % len(with_desc))
print('  still without        : %d' % len(without))
print('  duplicated prose     : %d' % len(dupes))
for k, d in dupes:
    print('    DUP %s -> %s' % (k, ' | '.join(x[:40] for x in d)))
print()
print('--- 新插入的样例(前 6) ---')
for k, d in with_desc[:6]:
    print('   %-38s %s' % (k, d[:70]))
print()
print('--- 仍无介绍的事件(前 12) ---')
for k in without[:12]:
    print('   %s' % k)
print()
print('剩余 一句话定位 标签: %d' % sum(1 for l in lines if '\\textbf{一句话定位}' in l))
