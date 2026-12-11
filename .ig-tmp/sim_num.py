"""3x3x3 数值版（校准后的按格 F/T 协议 + R17 竖直式子 + 水平同一式子）。
- 每格 A（初始 F）；F=先竖直，竖直无邻（墙）才水平；T=先水平，水平无邻才竖直。
- 处理完 A 取反；被更新格下一帧处理；帧内固定顺序 L0c1..L2c9。
- 竖直：对上/下格按 R17 式子（重下轻上）。
- 水平：对 4 邻边用同一式子，约定"发起格当上格、邻格当下格"（方向性，暂定）。
- 注入：顶层中心 L2c5 整格 d，其余全 a。
"""
import sys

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

def run(max_frames=60):
    cells = {c: {t: (CAP if t=='a' else 0) for t in TYPES} for c in CELLS}
    cells[('L2','c5')] = {t: (CAP if t=='d' else 0) for t in TYPES}
    A = {c: False for c in CELLS}
    dirty = {('L2','c5')}
    log = []
    for f in range(1, max_frames+1):
        if not dirty: return log, 'stable'
        before = {c: dict(cells[c]) for c in CELLS}
        nxt = set()
        for c in CELLS:
            if c not in dirty: continue
            chosen = None; name = None
            if not A[c]:
                if v_neighbors(c): chosen, name = v_neighbors(c), 'v'
                elif h_neighbors(c): chosen, name = h_neighbors(c), 'h'
            else:
                if h_neighbors(c): chosen, name = h_neighbors(c), 'h'
                elif v_neighbors(c): chosen, name = v_neighbors(c), 'v'
            if chosen is None: continue
            if name == 'v':
                for n in chosen:
                    if LAYERS.index(n[0]) > LAYERS.index(c[0]): up, lo = n, c
                    else: up, lo = c, n
                    du, dl = exchange(up, lo, dict(cells[up]), dict(cells[lo]))
                    for t in TYPES:
                        cells[up][t] += du[t]; cells[lo][t] += dl[t]
                    nxt.add(lo if c is up else up)
            else:
                for n in chosen:
                    du, dl = exchange(c, n, dict(cells[c]), dict(cells[n]))
                    for t in TYPES:
                        cells[c][t] += du[t]; cells[n][t] += dl[t]
                    nxt.add(n)
            A[c] = not A[c]
        changed = sum(1 for c in CELLS if cells[c] != before[c])
        dsnap = {c: cells[c]['d'] for c in CELLS if cells[c]['d'] > 0}
        log.append((f, name, changed, len(dirty), sum(sum(v.values()) for v in cells.values()), dsnap))
        if changed == 0:
            return log, 'zero-update', cells
        dirty = nxt
    return log, 'cap', cells

log, outcome, cells = run()
print('outcome:', outcome, 'frames:', len(log))
print('frame dir changed dirty total  d分布(前12帧)')
for row in log[:12]:
    f, name, changed, dirtyn, total, dsnap = row
    items = ' '.join('%s%d=%d' % (c[0][1:], int(c[1][1:]), v) for c, v in sorted(dsnap.items()))
    print('%2d %s %3d %3d %d  %s' % (f, name, changed, dirtyn, total, items))
print()
for l in LAYERS:
    print(l, 'd:', ['%d' % cells[(l,c)]['d'] for c in COLS])
print('L0 cells a:', ['%d' % cells[('L0',c)]['a'] for c in COLS])

