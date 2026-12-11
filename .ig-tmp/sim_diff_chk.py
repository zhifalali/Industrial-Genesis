"""水平=对称扩散版：竖直仍用 R17 式子（重下轻上），水平对每对邻格做"差的一半"扩散。
- 每帧每对只结算一次（按字典序规范对去重）。
- diff：对每个组分 t，δ = (x_t − y_t)//2（整数、精确守恒、符号镜像对称），x'=x−δ, y'=y+δ。
- A 处理完翻；被更新格下一帧处理；F 竖直优先，T 水平优先。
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

def diffuse(x, y, alpha=0.1):
    """指数递减交换：每次只交换差值的 alpha 倍（默认 0.1），差值按 (1-alpha)^k 衰减；
    每对组分做整数近似后修正残差，保证两格总量都不变、且组分守恒。"""
    d = {}
    for t in TYPES:
        v = alpha * (y[t] - x[t])
        d[t] = int(v + 0.5) if v >= 0 else -int(-v + 0.5)
    S = sum(d.values())
    if S != 0:
        tmax = max(TYPES, key=lambda t: abs(d[t]))
        d[tmax] -= S
    for t in TYPES:
        x[t] += d[t]
        y[t] -= d[t]

def run(max_frames=200):
    cells = {c: {t: (CAP if t=='a' else 0) for t in TYPES} for c in CELLS}
    cells[('L2','c5')] = {t: (CAP if t=='d' else 0) for t in TYPES}
    A = {c: False for c in CELLS}
    dirty = {('L2','c5')}
    log = []
    for f in range(1, max_frames+1):
        nxt = set(); seen = set(); saw = 0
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
                    du, dl = exchange(up, lo, dict(cells[up]), dict(cells[lo]))
                    for t in TYPES:
                        cells[up][t] += du[t]; cells[lo][t] += dl[t]
                    nxt.add(lo if c is up else up)
            else:
                for n in chosen:
                    pair = tuple(sorted([c, n]))
                    if pair in seen: continue
                    seen.add(pair)
                    x, y = cells[c], cells[n]
                    before = (dict(x), dict(y))
                    diffuse(x, y)
                    if (x, y) != before:
                        nxt.add(n); nxt.add(c)
            A[c] = not A[c]
            for cc in CELLS:
                if sum(cells[cc].values()) != CAP or any(v<0 for v in cells[cc].values()):
                    print('VIOLATION f', f, cc, cells[cc]); raise SystemExit(0)
        total = sum(sum(v.values()) for v in cells.values())
        log.append((f, saw, len(nxt), total))
        if not nxt:
            return log, 'stable', cells
        dirty = nxt
    return log, 'cap', cells

log, outcome, cells = run()
print('outcome:', outcome, 'frames:', len(log))
print('frame processed newdirty total')
for row in log[:14]:
    print(row)
print()
for l in LAYERS:
    print(l, 'd:', ['%d' % cells[(l,c)]['d'] for c in COLS])
neg = [(l, c, t, cells[(l,c)][t]) for l in LAYERS for c in COLS for t in TYPES if cells[(l,c)][t] < 0]
print('negatives:', neg)
for a, b in [(('L0','c1'),('L0','c3')),(('L0','c4'),('L0','c6')),(('L0','c2'),('L0','c8'))]:
    print(a, cells[a], b, cells[b], 'eq' if cells[a] == cells[b] else 'DIFF')
