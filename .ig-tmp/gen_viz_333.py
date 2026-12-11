"""生成 3x3x3 指数递减交换（alpha=0.2）逐帧数据的 HTML 可视化。"""
import json

CAP = 54000
TYPES = ['a','b','c','d']
RHO = {'a':1,'b':2,'c':3,'d':4}
LAYERS = ['L0','L1','L2']
COLS = [f'c{i}' for i in range(1,10)]
CELLS = [(l,c) for l in LAYERS for c in COLS]
DEN = {t: sum(abs(RHO[u]-RHO[t]) for u in TYPES) for t in TYPES}
ALPHA = 0.2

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

def diffuse(x, y, alpha=ALPHA):
    d = {}
    for t in TYPES:
        v = alpha * (y[t] - x[t])
        d[t] = int(v + 0.5) if v >= 0 else -int(-v + 0.5)
    S = sum(d.values())
    if S != 0:
        tmax = max(TYPES, key=lambda t: abs(d[t]))
        d[tmax] -= S
    for t in TYPES:
        x[t] += d[t]; y[t] -= d[t]

def run(max_frames=200):
    cells = {c: {t: (CAP if t=='a' else 0) for t in TYPES} for c in CELLS}
    cells[('L2','c5')] = {t: (CAP if t=='d' else 0) for t in TYPES}
    A = {c: False for c in CELLS}
    dirty = {('L2','c5')}
    frames = []
    for f in range(1, max_frames+1):
        snap = {c: dict(cells[c]) for c in CELLS}
        frames.append([snap[c] for c in CELLS])
        nxt = set()
        for c in CELLS:
            if c not in dirty: continue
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
                    x, y = cells[c], cells[n]
                    before = (dict(x), dict(y))
                    diffuse(x, y)
                    if (x, y) != before:
                        nxt.add(n); nxt.add(c)
            A[c] = not A[c]
        if not nxt:
            frames.append([dict(cells[c]) for c in CELLS])
            break
        dirty = nxt
    return frames

frames = run()
print('frames:', len(frames))
# 层序：L2(顶层) 在前，方便直观
order = [(l, c) for l in ['L2','L1','L0'] for c in COLS]
idx = {c: i for i, c in enumerate(CELLS)}
data = []
for fr in frames:
    data.append([{k: fr[idx[c]][k] for k in TYPES} for c in order])

html = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>IGF 3×3×3 流体更新 · α=0.2</title>
<style>
:root{--a:#4d8df2;--b:#f0a028;--c:#d94fd0;--d:#2fbf7a;--bg:#12151c;--card:#1a1f29;--txt:#dfe4ee;--dim:#8b93a3}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--txt);font:14px/1.5 "Microsoft YaHei",system-ui,sans-serif}
header{padding:14px 22px;border-bottom:1px solid #262c38;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
h1{font-size:16px;margin:0;font-weight:600}
.sub{color:var(--dim);font-size:12px}
main{padding:18px 22px 40px;display:flex;gap:26px;flex-wrap:wrap;align-items:flex-start}
.layers{display:flex;gap:22px;flex-wrap:wrap}
.layer h2{font-size:13px;margin:0 0 8px;color:var(--dim);font-weight:500;letter-spacing:.5px}
.grid{display:grid;grid-template-columns:repeat(3,86px);gap:6px}
.cell{position:relative;height:86px;background:#202634;border-radius:6px;overflow:hidden;border:1px solid #2b3345}
.bar{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column-reverse}
.seg{width:100%}
.cell .lbl{position:absolute;left:5px;top:4px;font-size:10px;color:#cfd6e4;opacity:.8}
.cell .dval{position:absolute;right:5px;bottom:4px;font-size:10px;color:#fff;font-weight:600;text-shadow:0 1px 2px #000}
.panel{min-width:270px;max-width:340px;background:var(--card);border:1px solid #262c38;border-radius:10px;padding:16px}
.panel h3{font-size:13px;margin:0 0 10px;color:var(--dim);font-weight:500}
.row{display:flex;justify-content:space-between;font-size:12px;padding:3px 0;color:var(--txt)}
.row span:first-child{color:var(--dim)}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--dim);margin-top:10px}
.dot{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px}
input[type=range]{width:100%;margin:10px 0 4px}
.btns{display:flex;gap:8px;margin-top:8px}
button{background:#2a3244;color:var(--txt);border:1px solid #39445c;border-radius:6px;padding:6px 12px;cursor:pointer;font-size:12px}
button:hover{background:#354059}
.foot{margin-top:12px;font-size:11px;color:var(--dim);line-height:1.6}
</style></head><body>
<header><h1>IGF 流体更新可视化 · 3×3×3</h1>
<span class="sub">α=0.2 指数递减交换 · 顶层中心注入 d · 每格 54000 u</span></header>
<main>
 <div class="layers" id="layers"></div>
 <div class="panel">
  <h3>帧控制</h3>
  <div class="row"><span>当前帧</span><b id="fnum">1</b></div>
  <div class="row"><span>更新格数</span><b id="fupd">—</b></div>
  <div class="row"><span>总 d</span><b id="ftot">54000</b></div>
  <input type="range" id="slider" min="1" max="1" value="1">
  <div class="btns"><button id="play">播放</button><button id="reset">回到第 1 帧</button></div>
  <div class="legend">
   <span><i class="dot" style="background:var(--a)"></i>a ρ=1</span>
   <span><i class="dot" style="background:var(--b)"></i>b ρ=2</span>
   <span><i class="dot" style="background:var(--c)"></i>c ρ=3</span>
   <span><i class="dot" style="background:var(--d)"></i>d ρ=4</span>
  </div>
  <div class="foot">竖直：R17 重下轻上，上下邻格都结算；<br>水平：每对邻格每帧交换差值 0.2 倍；<br>零更新 = 一帧内没有任何交换（稳定帧）。</div>
 </div>
</main>
<script>
const DATA = __DATA__;
const TYPES = ['a','b','c','d'];
const COLORS = {a:'var(--a)', b:'var(--b)', c:'var(--c)', d:'var(--d)'};
const layersEl = document.getElementById('layers');
const order = [];
for (const l of ['L2','L1','L0']) {
  const wrap = document.createElement('div'); wrap.className='layer';
  wrap.innerHTML = '<h2>' + l + (l==='L2'?'（顶层）':l==='L0'?'（底层）':'（中层）') + '</h2>';
  const g = document.createElement('div'); g.className='grid';
  for (let i=0;i<9;i++) {
    const cell = document.createElement('div'); cell.className='cell';
    cell.innerHTML = '<div class="lbl">c'+(i+1)+'</div><div class="bar"></div><div class="dval"></div>';
    g.appendChild(cell);
  }
  wrap.appendChild(g); layersEl.appendChild(wrap); order.push(wrap);
}
const bars = [...document.querySelectorAll('.cell .bar')];
const dvals = [...document.querySelectorAll('.cell .dval')];
const totalCells = 27;
function render(f) {
  const fr = DATA[f-1] || [];
  for (let i=0;i<totalCells;i++) {
    const c = fr[i]; const bar = bars[i];
    bar.innerHTML = '';
    for (const t of TYPES) {
      if (!c[t]) continue;
      const seg = document.createElement('div');
      seg.className = 'seg';
      seg.style.height = (100*c[t]/54000) + '%';
      seg.style.background = COLORS[t];
      bar.appendChild(seg);
    }
    dvals[i].textContent = c.d ? Math.round(c.d) : '';
  }
  document.getElementById('fnum').textContent = f + ' / ' + DATA.length;
  let up = 0;
  if (f > 1) {
    for (let i=0;i<totalCells;i++) if (JSON.stringify(DATA[f-1][i]) !== JSON.stringify(DATA[f-2][i])) up++;
  }
  document.getElementById('fupd').textContent = f===1 ? '1（注入）' : up + ' 格';
  const d = DATA[f-1].reduce((s,c)=>s+(c.d||0),0);
  document.getElementById('ftot').textContent = Math.round(d);
}
const slider = document.getElementById('slider');
slider.max = DATA.length; slider.value = 1;
slider.oninput = () => render(+slider.value);
let timer = null;
const playBtn = document.getElementById('play');
playBtn.onclick = () => {
  if (timer) { clearInterval(timer); timer=null; playBtn.textContent='播放'; return; }
  playBtn.textContent='暂停';
  timer = setInterval(() => {
    let f = +slider.value + 1;
    if (f > DATA.length) { clearInterval(timer); timer=null; playBtn.textContent='播放'; return; }
    slider.value = f; render(f);
  }, 420);
};
document.getElementById('reset').onclick = () => { slider.value = 1; render(1); };
render(1);
</script></body></html>"""
html = html.replace('__DATA__', json.dumps(data, ensure_ascii=False))
import io, os
out = r'G:\Desktop\Industrial Genesis\igfluids-update-333-viz.html'
with io.open(out, 'w', encoding='utf-8') as fh:
    fh.write(html)
print('written', out, os.path.getsize(out), 'bytes')
