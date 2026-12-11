import random, statistics, importlib.util

spec = importlib.util.spec_from_file_location("sim", r"G:\Desktop\Industrial Genesis\.ig-tmp\sim3d.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

TYPES, RHO, CAP = m.TYPES, m.RHO, m.CAP

def horizontal_avg(cells):
    """水平：相邻两格逐组分取平均（floor），再用一次微调把每格总量精确拉回 54000。
    顺序处理，总量逐对守恒。"""
    w = [dict(c) for c in cells]
    pairs = []
    for x in range(3):
        for y in range(3):
            for k in range(3):
                if x < 2: pairs.append((m.idx(x, y, k), m.idx(x + 1, y, k)))
                if y < 2: pairs.append((m.idx(x, y, k), m.idx(x, y + 1, k)))
    for i, j in pairs:
        for t in TYPES:
            a, b = w[i][t], w[j][t]
            avg = (a + b) // 2
            w[i][t] = avg
            w[j][t] = a + b - avg
        ti = sum(w[i].values())
        d = CAP - ti
        if d > 0:
            tgt = max(TYPES, key=lambda t: w[j][t])
            w[i][tgt] += d; w[j][tgt] -= d
        elif d < 0:
            tgt = max(TYPES, key=lambda t: w[i][t])
            w[i][tgt] += d; w[j][tgt] -= d
        for c in (w[i], w[j]):
            assert 0 <= min(c.values()) and sum(c.values()) == CAP
    return w

def step2(cells):
    cells = m.vertical(cells)
    return horizontal_avg(cells)

def run(seed, mode, max_rounds=4000):
    cells = m.make_cells(seed)
    events = 0
    for r in range(1, max_rounds + 1):
        nxt = step2(cells) if mode == 2 else m.step(cells, 0)
        for c in nxt:
            assert 0 <= min(c.values()) and sum(c.values()) == CAP
        if nxt == cells:
            return r, 'stable', cells
        cells = nxt
    return max_rounds, 'maxround', cells

if __name__ == '__main__':
    for mode in (0, 2):
        rs = []
        for s in range(1, 51):
            r, st, c = run(s, mode)
            rs.append((r, st))
        rr = [r for r, st in rs]
        print(f'mode={mode}: 拍数 min={min(rr)} median={statistics.median(rr)} max={max(rr)} 全部稳定={all(st=="stable" for _,st in rs)}')
        print('  ', sorted(rr))
