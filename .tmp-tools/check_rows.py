import io, re, os
ROOT = r'G:\Desktop\Industrial Genesis\.tmp-tools'
for f in ['java-part.tex', 'java-used-part.tex']:
    path = os.path.join(ROOT, f)
    L = io.open(path, encoding='utf-8').read().split('\n')
    L = [l[:-1] if l.endswith('\r') else l for l in L]
    rows = [l for l in L if l.startswith('\\verb|')]
    bad = [l for l in rows if len(re.findall(r'(?<!\\)&', l)) != 1]
    noend = [l for l in rows if not l.endswith('\\\\')]
    print('===== %s' % f)
    print('  table rows=%d  bad-separator=%d  missing-end=%d' % (len(rows), len(bad), len(noend)))
    for b in bad[:4]:
        print('    BAD  ', b[:110])
    for b in noend[:4]:
        print('    NOEND', b[:110])
    # & outside table rows, outside verbatim
    inv = False
    amp_lines = []
    for i, l in enumerate(L):
        if re.match(r'^\s*\\begin\{(minted|verbatim)\}', l):
            inv = True
            continue
        if re.match(r'^\s*\\end\{(minted|verbatim)\}', l):
            inv = False
            continue
        if inv:
            continue
        if l.startswith('\\verb|'):
            continue
        if '&' in l:
            amp_lines.append((i + 1, l))
    print('  & outside table rows (non-verbatim): %d' % len(amp_lines))
    for ln, l in amp_lines[:6]:
        print('    L%d: %s' % (ln, l[:120]))
    print()
