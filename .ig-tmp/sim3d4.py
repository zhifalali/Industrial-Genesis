import importlib.util, copy, itertools

spec = importlib.util.spec_from_file_location("sim", r"G:\Desktop\Industrial Genesis\.ig-tmp\sim3d.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
TYPES, RHO, CAP = m.TYPES, m.RHO, m.CAP


def mean(c):
    return sum(RHO[t] * c[t] for t in TYPES) / CAP


def pass_vertical(cells, guard=True):
    """按 R17 写法的竖直更新：y 轴从高到低，快照式同时更新。返回 (新格, 交换流数, 变更格数)。"""
    snap = [dict(c) for c in cells]
    new = [dict(c) for c in cells]
    flows = 0
    A = {t: sum(abs(RHO[u] - RHO[t]) for u in TYPES) for t in TYPES}
    for k in (2, 1):  # 从高到低
        for x in range(3):
            for y in range(3):
                u = m.idx(x, y, k)
                l = m.idx(x, y, k - 1)
                if guard and mean(snap[u]) <= mean(snap[l]):
                    continue
                ku, kl = dict(snap[u]), dict(snap[l])
                du = {t: 0 for t in TYPES}
                dl = {t: 0 for t in TYPES}
                for t in TYPES:
                    for b in TYPES:
                        if RHO[t] <= RHO[b]:
                            continue
                        d = int(min(abs(RHO[t] - RHO[b]) / A[t] * ku[t],
                                    abs(RHO[t] - RHO[b]) / A[b] * kl[b]) + 0.5)
                        if d <= 0:
                            continue
                        d = min(d, ku[t], kl[b])
                        if d <= 0:
                            continue
                        ku[t] -= d; ku[b] += d
                        kl[t] += d; kl[b] -= d
                        du[t] -= d; du[b] += d
                        dl[t] += d; dl[b] -= d
                        flows += 1
                for t in TYPES:
                    new[u][t] += du[t]
                    new[l][t] += dl[t]
    changed = sum(1 for i in range(27) if new[i] != cells[i])
    for c in new:
        assert sum(c.values()) == CAP and min(c.values()) >= 0, c
    return new, flows, changed


def run_pulse(guard):
    cells = [dict(a=CAP, b=0, c=0, d=0) for _ in range(27)]
    S = m.idx(1, 1, 2)
    cells[S] = dict(a=0, b=0, c=0, d=CAP)
    seen = {tuple(tuple(c[t] for t in TYPES) for c in cells)}
    passes = 0; flows_total = 0; changed_total = 0
    for p in range(1, 5000):
        new, f, ch = pass_vertical(cells, guard)
        flows_total += f; changed_total += ch
        key = tuple(tuple(c[t] for t in TYPES) for c in new)
        if new == cells or key in seen:
            return p, flows_total, changed_total, cells, ('cycle' if new != cells else 'stable'), new
        seen.add(key)
        cells = new
    return 5000, flows_total, changed_total, cells, 'limit', cells


for guard in (True, False):
    p, ft, ct, cells, state, last = run_pulse(guard)
    print(f'guard={guard}: 状态={state} 拍数={p} 交换流总数={ft} 变更格数总和={ct}')
    cells = last
    for k in (2, 1, 0):
        print(f'  k={k}: ' + ' | '.join(
            '/'.join(f'{t}{cells[m.idx(x, y, k)][t]}' for t in TYPES) for y in range(3) for x in range(3)))
