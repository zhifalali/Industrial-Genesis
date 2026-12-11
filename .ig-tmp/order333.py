"""3x3x3 纯更新顺序（校准后的 F/T 协议）：
- 每格 A（布尔，初始 F）；F=先竖直、竖直有墙才水平；T=先水平、水平有墙才竖。
- 处理完该格 A 取反；被更新格下一帧处理。
- 无墙（四周开放）；注入：顶面中心格被更新。
- 输出每帧脏格表（每层 9 格，c1..c9），并检测状态循环。
"""
import sys

LAYERS = ['L0', 'L1', 'L2']
COLS = [f'c{i}' for i in range(1, 10)]
CELLS = [(l, c) for l in LAYERS for c in COLS]
# 水平只认四个正交邻边（同层 3x3 上下左右）；竖直同列上下连通
def h_neighbors(cell):
    l, c = cell
    i = int(c[1:]) - 1
    r, col = divmod(i, 3)
    out = []
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        rr, cc = r + dr, col + dc
        if 0 <= rr < 3 and 0 <= cc < 3:
            out.append((l, 'c%d' % (rr * 3 + cc + 1)))
    return out
def v_neighbors(cell):
    l, c = cell
    out = []
    i = LAYERS.index(l)
    if i > 0: out.append((LAYERS[i-1], c))
    if i < 2: out.append((LAYERS[i+1], c))
    return out

def run(max_frames=200):
    A = {c: False for c in CELLS}
    dirty = {('L2', 'c5')}
    seen = {}
    frames = []
    visits = []
    for f in range(max_frames):
        if not dirty:
            return frames, visits, 'stable', None
        state_key = (frozenset(dirty), frozenset(c for c in CELLS if A[c]))
        if state_key in seen:
            return frames, visits, 'cycle', f - seen[state_key]
        seen[state_key] = f
        frames.append(set(dirty))
        nxt = set()
        for cell in CELLS:  # 固定顺序：每层 c1..c9
            if cell not in dirty: continue
            visits.append(cell)
            dirs = [v_neighbors, h_neighbors] if not A[cell] else [h_neighbors, v_neighbors]
            chosen = None
            for fn in dirs:
                nbs = fn(cell)
                if nbs:
                    chosen = nbs; break
            if chosen is None:  # 无厚度格（不存在）— 不会发生
                continue
            for n in chosen: nxt.add(n)
            A[cell] = not A[cell]
        dirty = nxt
    return frames, visits, 'timeout', None

frames, visits, outcome, extra = run()
print('outcome:', outcome, 'frames:', len(frames))
if outcome == 'cycle': print('cycle length:', extra)
print('first 12 frames (each layer 9 chars c1..c9):')
for i, f in enumerate(frames[:12]):
    rows = [''.join('T' if (l, c) in f else 'F' for c in COLS) for l in LAYERS]
    print('%2d %s | %s | %s' % (i+1, rows[0], rows[1], rows[2]))
print('...')
print('total cell-updates:', len(visits))
# 每格的更新次数（前 60 帧）
from collections import Counter
cnt = Counter(visits)
print('update counts per cell (all frames):')
for l in LAYERS:
    print(' ', l, [cnt[(l, c)] for c in COLS])
