import random, statistics, sys

CAP = 54000
TYPES = ['a', 'b', 'c', 'd']
RHO = {'a': 1, 'b': 2, 'c': 3, 'd': 4}
DSET = [1, 2, 3, 4]
SUMABS = {t: sum(abs(x - RHO[t]) for x in DSET) for t in TYPES}

def rnd(x):
    return int(x + 0.5) if x >= 0 else -int(-x + 0.5)

def make_cells(seed):
    rng = random.Random(seed)
    return [dict(a=0, b=0, c=0, d=0) | {rng.choice(TYPES): CAP} for _ in range(27)]

def idx(x, y, k):
    return x * 9 + y * 3 + k

def vertical(cells):
    snap = [dict(c) for c in cells]
    delta = [dict(a=0, b=0, c=0, d=0) for _ in range(27)]
    rem = [dict(c) for c in cells]
    for x in range(3):
        for y in range(3):
            for k in range(2):
                ui, di = idx(x, y, k + 1), idx(x, y, k)
                for h in TYPES:
                    if snap[ui][h] <= 0:
                        continue
                    for l in TYPES:
                        if RHO[l] >= RHO[h] or snap[di][l] <= 0:
                            continue
                        dr = abs(RHO[h] - RHO[l])
                        sh = dr / SUMABS[h] * snap[ui][h]
                        sl = dr / SUMABS[l] * snap[di][l]
                        d = rnd(min(sh, sl))
                        if d <= 0:
                            continue
                        d = min(d, rem[ui][h], rem[di][l])
                        if d <= 0:
                            continue
                        rem[ui][h] -= d
                        rem[di][l] -= d
                        delta[ui][h] -= d
                        delta[ui][l] += d
                        delta[di][h] += d
                        delta[di][l] -= d
    return [{t: snap[i][t] + delta[i][t] for t in TYPES} for i in range(27)]

def horizontal(cells):
    snap = [dict(c) for c in cells]
    delta = [dict(a=0, b=0, c=0, d=0) for _ in range(27)]
    rem = [dict(c) for c in cells]
    pairs = []
    for x in range(3):
        for y in range(3):
            for k in range(3):
                if x < 2:
                    pairs.append((idx(x, y, k), idx(x + 1, y, k)))
                if y < 2:
                    pairs.append((idx(x, y, k), idx(x, y + 1, k)))
    for i, j in pairs:
        for t in TYPES:
            if snap[i][t] >= snap[j][t]:
                L, S = i, j
            else:
                L, S = j, i
            d = (snap[L][t] - snap[S][t]) // 2
            if d <= 0:
                continue
            d = min(d, rem[L][t])
            if d <= 0:
                continue
            rem[L][t] -= d
            delta[L][t] -= d
            delta[S][t] += d
    return [{t: snap[i][t] + delta[i][t] for t in TYPES} for i in range(27)]

def step(cells, mode):
    cells = vertical(cells)
    if mode == 1:
        cells = horizontal(cells)
    return cells

def run(seed, mode, max_rounds=4000):
    cells = make_cells(seed)
    seen = {}
    for rnd_no in range(1, max_rounds + 1):
        nxt = step(cells, mode)
        key = tuple(nxt[i][t] for i in range(27) for t in TYPES)
        if nxt == cells:
            return rnd_no, 'stable', cells
        if key in seen:
            return rnd_no, f'cycle({rnd_no - seen[key]})', cells
        seen[key] = rnd_no
        cells = nxt
    return max_rounds, 'maxround', cells

def show(cells):
    out = []
    for k in (2, 1, 0):
        out.append(f'  层 k={k} (高度 {k*30}-{(k+1)*30} px):')
        for y in range(3):
            row = []
            for x in range(3):
                c = cells[idx(x, y, k)]
                parts = [f'{t}{RHO[t]}:{100.0*c[t]/CAP:.1f}%' for t in TYPES if c[t] > 0]
                row.append('[' + ' + '.join(parts) + ']')
            out.append('    ' + '  '.join(row))
    return '\n'.join(out)

if __name__ == '__main__':
    mode = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    seeds = range(1, 21)
    rounds = []
    cycles = 0
    for s in seeds:
        r, status, cells = run(s, mode)
        rounds.append(r)
        if not status.startswith('stable'):
            cycles += 1
        tot = sum(c[t] for c in cells for t in TYPES)
        assert tot == CAP * 27, (s, tot)
    print(f'mode={mode} seeds=1..20')
    print(f'稳定所需拍数: min={min(rounds)} median={statistics.median(rounds)} max={max(rounds)}')
    print(f'全部: {sorted(rounds)}  非稳定={cycles}')


