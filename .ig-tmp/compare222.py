"""对照用户 15 帧表，试几种 A 翻转/优先级变体。"""
USER = """FFTF,FFFF
FFFF,FFTF
FFTF,FFFF
TFFT,FFFF
FFTF,FFFF
FFFF,FFTF
FFFF,TFFT
FFFF,FTTF
FTTF,FFFF
TFFT,FTFF
FFTF,TFFT
FFFF,FTTF
FTFF,TFFT
FFFF,FTTF
FTTF,FFFF""".split()

H = {'1-3', '3-4', "1'-3'", "3'-4'", "1'-2'", "2'-4'"}
V = {"2-2'", "3-3'"}
cells = [('L1', str(i)) for i in (1,2,3,4)] + [('L2', str(i)) for i in (1,2,3,4)]

def key(s):
    layer = 'L1' if not s.endswith("'") else 'L2'
    return (layer, s.rstrip("'"))

def parse_set(ss): return {tuple(sorted([key(e.split('-')[0]), key(e.split('-')[1])])) for e in ss}

Hset, Vset = parse_set(H), parse_set(V)
def nbs(c, vert):
    return [ (e[0] if e[1]==c else e[1]) for e in (Vset if vert else Hset) if c in e ]

def run(flip_before=False, only_if_thrown=False, maxf=15):
    A = {c: False for c in cells}
    dirty = {('L1','3')}
    rows = []
    for f in range(maxf):
        if not dirty: break
        rows.append(frozenset(dirty))
        nxt = set()
        for c in list(dirty):
            if flip_before: A[c] = not A[c]
            dirs = [False, True] if not A[c] else [True, False]  # False=竖 True=横
            chosen = next((d for d in dirs if nbs(c, d)), None)
            if chosen is None: continue
            for n in nbs(c, chosen): nxt.add(n)
            if not flip_before and (not only_if_thrown or chosen is not None): A[c] = not A[c]
        dirty = nxt
    return rows

def match(rows):
    ok = 0
    for i, r in enumerate(rows):
        chars = ''.join('T' if c in r else 'F' for c in cells)
        got = chars[:4] + ',' + chars[4:]
        if i < len(USER) and got == USER[i]: ok += 1
        elif i < len(USER): print('  差异帧', i+1, '我', got, '你', USER[i])
    return ok

for fb in (False, True):
    for oit in (False, True):
        print('变体 flip_before=%s only_if_thrown=%s' % (fb, oit))
        print(' ', match(run(fb, oit)), '/15')
