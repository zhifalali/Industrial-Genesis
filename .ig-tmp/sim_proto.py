"""F/T 协议模拟：A 为全局 F/T 选择器；每系统单位=2t（应用 + 计算抛出各一拍）。
规则（按用户定义）：每拍先"将数据全部更新"（应用收件箱），再按优先级判断"可更新"并计算抛出。
可更新：收到更新的格子（脏格），且该方向存在液体邻格；水平额外要求四个水平面未全被固体填满。
"""
import importlib.util
spec = importlib.util.spec_from_file_location("m", r"G:\Desktop\Industrial Genesis\.ig-tmp\sim3d.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
TYPES, RHO, CAP = m.TYPES, m.RHO, m.CAP
A_DEN = {t: sum(abs(RHO[u]-RHO[t]) for u in TYPES) for t in TYPES}

def nb(i, d):
    x, y, k = i // 9, (i // 3) % 3, i % 3
    nx, ny, nk = x + d[0], y + d[1], k + d[2]
    if 0 <= nx < 3 and 0 <= ny < 3 and 0 <= nk < 3: return m.idx(nx, ny, nk)
    return None

DIRS = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
V = [(0,0,1),(0,0,-1)]
H = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0)]

def has_fluid_dir(i, dirs):
    return any(nb(i,d) is not None for d in dirs)

def vdelta(up, lo, cu, cl):
    du = {t:0 for t in TYPES}; dl = {t:0 for t in TYPES}
    ku, kl = dict(cu), dict(cl)
    for t in TYPES:
        for b in TYPES:
            if RHO[t] <= RHO[b]: continue
            d = int(min(abs(RHO[t]-RHO[b])/A_DEN[t]*ku[t], abs(RHO[t]-RHO[b])/A_DEN[b]*kl[b]) + 0.5)
            d = min(d, ku[t], kl[b])
            if d <= 0: continue
            ku[t] -= d; ku[b] += d; kl[t] += d; kl[b] -= d
            du[t] -= d; du[b] += d; dl[t] += d; dl[b] -= d
    return du, dl

def hdelta(i, j, ci, cj):
    """发起格 i 给邻格 j 的平均增量：j 收到 (平均-j)，i 同拍得到相反数。"""
    d = {}
    for t in TYPES:
        avg = (ci[t] + cj[t]) / 2.0
        d[t] = int(round(avg - cj[t]))
    return d

def run(use_h, pulse=(1,1,2)):
    cells = [dict(a=CAP,b=0,c=0,d=0) for _ in range(27)]
    cells[m.idx(*pulse)] = dict(a=0,b=0,c=0,d=CAP)
    inbox = [None]*27
    dirty = {m.idx(*pulse)}
    A = False  # False=F(竖直优先), True=T(水平优先)
    units = 0; log = []
    while dirty:
        units += 1
        # 1) 将数据全部更新
        changed = set()
        for i in range(27):
            if inbox[i]:
                for t in TYPES: cells[i][t] += inbox[i].get(t, 0)
                inbox[i] = None; changed.add(i)
        if units > 1: dirty = changed
        if not dirty: break
        # 2) 按优先级判断方向
        want_v = any(has_fluid_dir(i, V) for i in dirty)
        want_h = any(has_fluid_dir(i, H) for i in dirty)
        if use_h:
            first, second = ('v','h') if not A else ('h','v')
            dir_ok = {'v': want_v, 'h': want_h}
            choice = first if dir_ok[first] else second
        else:
            choice = 'v'
        # 3) 计算并抛出
        sent = 0
        if choice == 'v':
            for i in sorted(dirty, key=lambda i: -((i % 3))):
                j = nb(i, (0,0,-1))
                if j is None: continue
                du, dl = vdelta(i, j, dict(cells[i]), dict(cells[j]))
                if any(du[t] or dl[t] for t in TYPES):
                    inbox[i] = inbox[i] or {}; inbox[j] = inbox[j] or {}
                    for t in TYPES:
                        inbox[i][t] = inbox[i].get(t,0) + du[t]
                        inbox[j][t] = inbox[j].get(t,0) + dl[t]
                    sent += 1
        else:
            for i in sorted(dirty):
                ci = dict(cells[i])
                for d in H:
                    j = nb(i, d)
                    if j is None: continue
                    if i > j: continue  # 每对只抛一次
                    dd = hdelta(i, j, ci, dict(cells[j]))
                    if any(dd[t] for t in TYPES):
                        inbox[i] = inbox[i] or {}; inbox[j] = inbox[j] or {}
                        for t in TYPES:
                            inbox[i][t] = inbox[i].get(t,0) - dd[t]
                            inbox[j][t] = inbox[j].get(t,0) + dd[t]
                        sent += 1
        # 4) A 取反
        A = not A
        log.append((units, 'F' if not A else 'T', choice, len(dirty), sent))
        if units > 500: break
    return units, cells, log, A

for hz in (False, True):
    u, cs, lg, A = run(hz)
    print('水平', hz, '单位数', u, '已稳定', u < 500)
    for row in lg[:6]: print(row)
    if hz:
        # 纯竖直对照前 3 拍
        u2, cs2, lg2, _ = run(False)
        # 重跑对照到相同单位数比较
        cells = [dict(a=CAP,b=0,c=0,d=0) for _ in range(27)]
        cells[m.idx(1,1,2)] = dict(a=0,b=0,c=0,d=CAP)
        print('前3单位日志对照:')
        for row in lg2[:3]: print(row)
print('纯竖直单位数', run(False)[0])
