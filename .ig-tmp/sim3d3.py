import importlib.util, collections

spec = importlib.util.spec_from_file_location("sim", r"G:\Desktop\Industrial Genesis\.ig-tmp\sim3d.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)

TYPES, RHO, CAP = m.TYPES, m.RHO, m.CAP

def pos(i):
    return (i // 9, (i // 3) % 3, i % 3)


def mean_density(c):
    return sum(RHO[t] * c[t] for t in TYPES) / CAP


def delta_vertical(up, low):
    """上格发起（仅当平均密度更大）：重侧下沉交换。返回 (du, dl, 事件数)。"""
    if mean_density(up) <= mean_density(low):
        return None
    du = {t: 0 for t in TYPES}
    dl = {t: 0 for t in TYPES}
    remain_u = dict(up); remain_l = dict(low)
    events = 0
    A = {t: sum(abs(RHO[u] - RHO[t]) for u in TYPES) for t in TYPES}
    for t in TYPES:
        for b in TYPES:
            if RHO[t] <= RHO[b]:
                continue
            d = int(min(abs(RHO[t] - RHO[b]) / A[t] * up[t],
                        abs(RHO[t] - RHO[b]) / A[b] * low[b]) + 0.5)
            if d <= 0:
                continue
            d = min(d, remain_u[t], remain_l[b])
            if d <= 0:
                continue
            remain_u[t] -= d; remain_u[b] += d
            remain_l[t] += d; remain_l[b] -= d
            du[t] -= d; du[b] += d
            dl[t] += d; dl[b] -= d
            events += 1
    if events == 0:
        return None
    return du, dl, events


def delta_horizontal(a, b):
    """水平：逐组分取平均（floor），成对和守恒；返回 (da, db)。"""
    da = {t: 0 for t in TYPES}
    db = {t: 0 for t in TYPES}
    for t in TYPES:
        s = a[t] + b[t]
        avg = s // 2
        da[t] = avg - a[t]
        db[t] = s - avg - b[t]
    # 修正每格总量：floor 求和会丢 1~2 u，从 b 挪回 a（成对总量本来就守恒）
    d = CAP - (sum(a.values()) + sum(da.values()))
    if d:
        tgt = max(TYPES, key=lambda t: a[t])
        da[tgt] += d; db[tgt] -= d
    assert 0 <= min(a[t] + da[t] for t in TYPES)
    assert 0 <= min(b[t] + db[t] for t in TYPES)
    return da, db


def run_pulse(with_horiz=True, max_ticks=100000):
    cells = [dict(a=CAP, b=0, c=0, d=0) for _ in range(27)]
    S = m.idx(1, 1, 2)
    cells[S] = dict(a=0, b=0, c=0, d=CAP)  # 顶层中部改为 d
    active = {S}
    msgs = []          # (receiver, delta)
    n_msg = n_ev = n_throw = tick = 0
    last = None
    for tick in range(1, max_ticks + 1):
        if tick % 2 == 0:  # 偶数 tick：本拍网格完整更新（先应用来件，再抛出）
            n_throw += len(active)
            ordered = sorted(active)
            active = set()
            for i in ordered:
                x, y, k = pos(i)
                # 竖直：上格发起（k 越大越靠上；本格是上方时对下格发起）
                if k > 0:
                    j = m.idx(x, y, k - 1)
                    r = delta_vertical(cells[i], cells[j])
                    if r:
                        du, dl, ev = r
                        for t in TYPES:
                            cells[i][t] += du[t]; cells[j][t] += dl[t]
                        n_ev += ev; n_msg += 1; active.add(j)
                if with_horiz:
                    for dx, dy in ((1, 0), (0, 1)):
                        nx, ny = x + dx, y + dy
                        if nx < 3 and ny < 3 and i < m.idx(nx, ny, k):
                            j = m.idx(nx, ny, k)
                            if cells[i] != cells[j]:
                                da, db = delta_horizontal(cells[i], cells[j])
                                for t in TYPES:
                                    cells[i][t] += da[t]; cells[j][t] += db[t]
                                n_msg += 1; active.add(j)
                for t in TYPES:
                    assert cells[i][t] >= 0
                assert sum(cells[i].values()) == CAP, (i, cells[i])
        else:  # 奇数 tick：应用收到的数据（这里已在偶数 tick 原子应用，检验守恒）
            pass
        if not active:
            break
    return tick, n_throw, n_msg, n_ev, cells


if __name__ == '__main__':
    for hz in (True, False):
        tick, n_throw, n_msg, n_ev, cells = run_pulse(with_horiz=hz)
        total = sum(sum(c.values()) for c in cells)
        print(f'水平平均={hz}: tick={tick} 抛出格次={n_throw} 消息={n_msg} 交换事件={n_ev} 总量={total}')
        for k in (2, 1, 0):
            print(f'  k={k}: ' + ' | '.join(
                '/'.join(f'{t}{cells[m.idx(x, y, k)][t]}' for t in TYPES) for y in range(3) for x in range(3)))
