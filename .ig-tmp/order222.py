"""2x2x2 更新顺序复现：8 格 (L1 c1..c4, L2 c1..c4)，使用用户的墙/连通图。
规则：F=先竖直（无竖直则水平），T=先水平（无水平则竖直）；处理完 A 取反；被更新的格下一帧处理。
"""
# 连通（按用户"能通向"描述，先按无向）
H = {  # 水平无向边
    '1-3', '3-4',           # L1
    "1'-3'", "3'-4'", "1'-2'", "2'-4'",  # L2
}
V = {"2-2'", "3-3'"}
def parse(e):
    a, b = e.split('-')
    return tuple(sorted([('L1' if not a.endswith("'") else 'L2', a.rstrip("'")),
                         ('L1' if not b.endswith("'") else 'L2', b.rstrip("'"))]))
Hset = {parse(e) for e in H}
Vset = {parse(e) for e in V}
cells = [('L1', str(i)) for i in (1,2,3,4)] + [('L2', str(i)) for i in (1,2,3,4)]

def neighbors(c, vert):
    s = Vset if vert else Hset
    out = []
    for e in s:
        if c in e:
            out.append(e[0] if e[1] == c else e[1])
    return out

def run(target_rows=None, max_frames=40):
    A = {c: False for c in cells}  # False=F(竖), True=T(横)
    dirty = {('L1','3')}
    rows = []
    for f in range(1, max_frames + 1):
        if not dirty: break
        rows.append(dirty)
        nxt = set()
        for c in list(dirty):
            if not A[c]:
                dirs = [True, False]   # 先竖直
            else:
                dirs = [False, True]   # 先水平
            chosen = None
            for vert in dirs:
                if neighbors(c, vert):
                    chosen = vert; break
            if chosen is None: continue
            for n in neighbors(c, chosen): nxt.add(n)
            A[c] = not A[c]
        dirty = nxt
    return rows

rows = run()
print('frames:', len(rows))
for i, r in enumerate(rows[:15], 1):
    chars = ''.join('T' if c in r else 'F' for c in cells)
    print(i, chars[:4] + ',' + chars[4:])
