"""同帧快照 + 每格预算版：一帧内按固定顺序结算，每格每组分在帧内只能给出快照中的量。
其余同 sim_snap.py：A 处理完翻、竖直对上下两邻格、水平 4 邻边、发起格当上格。
"""
CAP = 54000
TYPES = ['a','b','c','d']
RHO = {'a':1,'b':2,'c':3,'d':4}
LAYERS = ['L0','L1','L2']
COLS = [f'c{i}' for i in range(1,10)]
CELLS = [(l,c) for l in LAYERS for c in COLS]
DEN = {t: sum(abs(RHO[u]-RHO[t]) for u in TYPES) for t in TYPES}

def h_neighbors(cell):
    l, c = cell
    i = int(c[1:]) - 1
    r, col = divmod(i, 3)
    out = []
    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
        rr, cc = r+dr, col+dc
        if 0 <= rr < 3 and 0 <= cc < 3: out.append((l, 'c%d' % (rr*3+cc+1)))
    return out

def v_neighbors(cell):
    l, c = cell
    i = LAYERS.index(l)
    out = []
    if i > 0: out.append((LAYERS[i-1], c))
    if i < 2: out.append((LAYERS[i+1], c))
    return out

def exchange(up, lo, cu, cl):
    du = {t:0 for t in TYPES}; dl = {t:0 for t in TYPES}
    ku, kl = dict(cu), dict(cl)
    for t in TYPES:
        for b in TYPES:
            if RHO[t] <= RHO[b]: continue
            d = int(min(abs(RHO[t]-RHO[b])/DEN[t]*ku[t], abs(RHO[t]-RHO[b])/DEN[b]*kl[b]) + 0.5)
            d = min(d, ku[t], kl[b])
            if d <= 0: continue
            ku[t] -= d; ku[b] += d; kl[t] += d; kl[b] -= d
            du[t] -= d; du[b] += d; dl[t] += d; dl[b] -= d
    return du, dl

def run(max_frames=200):
    cells = {c: {t: (CAP if t=='a' else 0) for t in TYPES} for c in CELLS}
    cells[('L2','c5')] = {t: (CAP if t=='d' else 0) for t in TYPES}
    A = {c: False for c in CELLS}
    dirty = {('L2','c5')}
    log = []
    for f in range(1, max_frames+1):
        snap = {c: dict(cells[c]) for c in CELLS}
        rem = {c: dict(snap[c]) for c in CELLS}
        delta = {c: {t:0 for t in TYPES} for c in CELLS}
        nxt = set(); saw = 0
        for c in CELLS:
            if c not in dirty: continue
            saw += 1
            if not A[c]:
                if v_neighbors(c): chosen, name = v_neighbors(c), 'v'
                elif h_neighbors(c): chosen, name = h_neighbors(c), 'h'
                else: continue
            else:
                if h_neighbors(c): chosen, name = h_neighbors(c), 'h'
                elif v_neighbors(c): chosen, name = v_neighbors(c), 'v'
                else: continue
            if name == 'v':
                for n in chosen:
                    if LAYERS.index(n[0]) > LAYERS.index(c[0]): up, lo = n, c
                    else: up, lo = c, n
                    du, dl = exchange(up, lo, rem[up], rem[lo])
                    for t in TYPES:
                        delta[up][t] += du[t]; delta[lo][t] += dl[t]
                        rem[up][t] += du[t]; rem[lo][t] += dl[t]
                    nxt.add(lo if c is up else up)
            else:
                for n in chosen:
                    if c > n: continue
                    du, dl = exchange(c, n, rem[c], rem[n])
                    for t in TYPES:
                        delta[c][t] += du[t]; delta[n][t] += dl[t]
                        rem[c][t] += du[t]; rem[n][t] += dl[t]
                    nxt.add(n)
            A[c] = not A[c]
        nonzero = 0
        for c in CELLS:
            for t in TYPES:
                if delta[c][t]:
                    cells[c][t] += delta[c][t]; nonzero += 1
        log.append((f, saw, nonzero, len(dirty)))
        if nonzero == 0:
            return log, 'zero-update', cells
        dirty = nxt
    return log, 'cap', cells

log, outcome, cells = run()
print('outcome:', outcome, 'frames:', len(log))
print('frame processed delta-entries dirty')
for row in log[:14]:
    print(row)
print()
for l in LAYERS:
    print(l, 'd:', ['%d' % cells[(l,c)]['d'] for c in COLS])
neg = [(l, c, t) for l in LAYERS for c in COLS for t in TYPES if cells[(l,c)][t] < 0]
print('negatives:', neg)
pairs = [(('L0','c1'),('L0','c3')),(('L0','c4'),('L0','c6')),(('L0','c2'),('L0','c8'))]
for a, b in pairs:
    print(a, cells[a], b, cells[b], 'eq' if cells[a] == cells[b] else 'DIFF')
