#!/usr/bin/env python3
# add-event-desc.py -- insert Chinese event descriptions and drop the "一句话定位" label.
# Usage: python add-event-desc.py [--apply]
#
# 1. For every event subsection whose description slot (the line after the folder line) is blank,
#    insert the Chinese description from event-desc-zh.json.
# 2. Remove the "\textbf{一句话定位}：" prefix in the java part, keeping the sentence.
# Reports inspected counts and re-checks afterwards.
import io, os, re, json, sys

ROOT = r'G:\Desktop\Industrial Genesis'
TEX = os.path.join(ROOT, 'kubejs-word', 'kubejs.tex')
ZH = os.path.join(ROOT, '.tmp-tools', 'event-desc-zh.json')
APPLY = '--apply' in sys.argv
LABEL = '\\textbf{一句话定位}：'
BAD = set('&%$#_{}\\^~')

zh = json.load(io.open(ZH, encoding='utf-8'))
print('translations loaded: %d' % len(zh))

raw = io.open(TEX, encoding='utf-8').read()
lines = raw.split('\n')
lines = [l[:-1] if l.endswith('\r') else l for l in lines]
print('tex lines: %d' % len(lines))

# structure walk
pe = pj = -1
for i, l in enumerate(lines):
    if pe < 0 and re.match(r'^\\part\{事件\}', l):
        pe = i
    elif pe >= 0 and re.match(r'^\\part\{java', l):
        pj = i
        break

def description_slot(lines, i):
    """i = \\subsection index. Returns the line index to insert at, or None if this subsection
    already has a prose description between the folder line and 结构：.
    NOTE: hand-written subsections put the description on the 4th line (i+3), not i+2 --
    checking only i+2 caused duplicated descriptions, so scan the whole gap."""
    end = None
    for j in range(i + 2, min(i + 14, len(lines))):
        if lines[j].strip().startswith('结构'):
            end = j
            break
    if end is None:
        end = min(i + 6, len(lines))
    for j in range(i + 2, end):
        s = lines[j].strip()
        if s and not s.startswith('\\'):
            return None          # already described
    return i + 2


inserted = skipped_have = no_text = 0
insert_log = []
sect = None
for i in range(pe, pj):
    l = lines[i]
    m = re.match(r'^\\section\{(.+)\}', l)
    if m:
        sect = m.group(1)
        continue
    m = re.match(r'^\\subsection\{(.+)\}', l)
    if not m:
        continue
    key = '%s/%s' % (sect, m.group(1))
    slot = description_slot(lines, i)
    if slot is None:
        skipped_have += 1
        continue
    if key not in zh:
        no_text += 1
        continue
    text = zh[key]
    bad = sorted(set(text) & BAD)
    if bad:
        print('  !! %s contains LaTeX specials %s' % (key, bad))
        continue
    insert_log.append((slot + 1, key, text))
    if APPLY:
        lines[slot] = text
    inserted += 1

print('inserted %s : %d' % ('(applied)' if APPLY else '(planned)', inserted))
print('  slot already filled (left alone) : %d' % skipped_have)
print('  no translation available         : %d' % no_text)
print('  first 5 planned:')
for ln, k, t in insert_log[:5]:
    print('    L%d %s -> %s' % (ln, k, t[:60]))

# 2. drop the label
label_lines = [i for i, l in enumerate(lines) if LABEL in l]
print('\nlines containing the label: %d' % len(label_lines))
if APPLY:
    for i in label_lines:
        lines[i] = lines[i].replace(LABEL, '')
    print('  label removed')

if APPLY:
    io.open(TEX, 'w', encoding='utf-8', newline='').write('\r\n'.join(lines))
    print('\nWROTE %s' % TEX)

    # verify
    chk = io.open(TEX, encoding='utf-8').read().split('\n')
    chk = [l[:-1] if l.endswith('\r') else l for l in chk]
    pe2 = pj2 = -1
    for i, l in enumerate(chk):
        if pe2 < 0 and re.match(r'^\\part\{事件\}', l):
            pe2 = i
        elif pe2 >= 0 and re.match(r'^\\part\{java', l):
            pj2 = i
            break
    sect = None
    blank = filled = 0
    for i in range(pe2, pj2):
        if re.match(r'^\\section\{', chk[i]):
            sect = re.match(r'^\\section\{(.+)\}', chk[i]).group(1)
            continue
        if re.match(r'^\\subsection\{', chk[i]):
            if i + 2 < len(chk) and chk[i + 2].strip() == '':
                blank += 1
            else:
                filled += 1
    print('AFTER: 事件小节有介绍=%d  仍为空=%d' % (filled, blank))
    print('AFTER: 剩余 一句话定位 标签=%d' % sum(1 for l in chk if LABEL in l))
