import importlib.util, json, io, os

spec = importlib.util.spec_from_file_location("sim", r"G:\Desktop\Industrial Genesis\.ig-tmp\sim3d.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
TYPES, RHO, CAP = m.TYPES, m.RHO, m.CAP


def mean(c):
    return sum(RHO[t] * c[t] for t in TYPES) / CAP


def vertical_pass(cells):
    snap = [dict(c) for c in cells]
    new = [dict(c) for c in cells]
    flows = []
    A = {t: sum(abs(RHO[u] - RHO[t]) for u in TYPES) for t in TYPES}
    for k in (2, 1):
        for x in range(3):
            for y in range(3):
                u = m.idx(x, y, k); l = m.idx(x, y, k - 1)
                ku, kl = dict(snap[u]), dict(snap[l])
                du = {t: 0 for t in TYPES}; dl = {t: 0 for t in TYPES}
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
                        flows.append([x, y, k, t, b, d])
                for t in TYPES:
                    new[u][t] += du[t]
                    new[l][t] += dl[t]
    changed = sum(1 for i in range(27) if new[i] != cells[i])
    for c in new:
        assert sum(c.values()) == CAP
    return new, flows, changed


def horiz_avg_pair(a, b):
    da = {t: 0 for t in TYPES}; db = {t: 0 for t in TYPES}
    for t in TYPES:
        s = a[t] + b[t]; avg = s // 2
        da[t] = avg - a[t]; db[t] = s - avg - b[t]
    d = CAP - (sum(a.values()) + sum(da.values()))
    if d:
        tgt = max(TYPES, key=lambda t: a[t])
        da[tgt] += d; db[tgt] -= d
    return da, db


def full_pass(cells, horiz):
    new, flows, changed = vertical_pass(cells)
    mixed = 0
    if horiz:
        pairs = []
        for x in range(3):
            for y in range(3):
                for k in range(3):
                    if x < 2: pairs.append((m.idx(x, y, k), m.idx(x + 1, y, k)))
                    if y < 2: pairs.append((m.idx(x, y, k), m.idx(x, y + 1, k)))
        for i, j in pairs:
            if new[i] != new[j]:
                da, db = horiz_avg_pair(new[i], new[j])
                for t in TYPES:
                    new[i][t] += da[t]; new[j][t] += db[t]
                mixed += 1
        changed = sum(1 for i in range(27) if new[i] != cells[i])
    return new, flows, changed, mixed


def run(horiz, limit=5000):
    cells = [dict(a=CAP, b=0, c=0, d=0) for _ in range(27)]
    S = m.idx(1, 1, 2)
    cells[S] = dict(a=0, b=0, c=0, d=CAP)
    states = [cells]
    meta = [{'flows': [], 'changed': 0, 'mixed': 0}]
    for p in range(1, limit):
        new, flows, changed, mixed = full_pass(cells, horiz)
        if new == cells:
            break
        states.append(new)
        meta.append({'flows': flows, 'changed': changed, 'mixed': mixed})
        cells = new
    return states, meta


def enc(states, meta):
    return {
        'passes': len(states) - 1,
        'states': [[[c[t] for t in TYPES] for c in st] for st in states],
        'meta': meta,
    }


data = {'vertical': enc(*run(False)), 'both': enc(*run(True))}

html = '''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>IG-Fluids · 3×3×3 竖直沉降逐拍可视化</title>
<style>
:root{--a:#4a9eff;--b:#39d98a;--c:#f2c94c;--d:#eb5757;--bg:#0f1216;--panel:#181d24;--line:#2a323d;--txt:#dfe6ee;--dim:#8b98a8}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--txt);font:14px/1.5 "Segoe UI","Microsoft YaHei",sans-serif;display:flex;flex-direction:column;height:100vh}
header{padding:14px 20px;border-bottom:1px solid var(--line);display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{font-size:16px;margin:0;font-weight:600;letter-spacing:.5px}
.ctrl{display:flex;gap:8px;align-items:center}
button{background:#222a34;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:6px 12px;cursor:pointer}
button:hover{border-color:#3d4a5a}
button.primary{background:#1d4ed8;border-color:#1d4ed8}
select{background:#222a34;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:6px}
input[type=range]{width:320px;accent-color:#4a9eff}
.wrap{display:grid;grid-template-columns:minmax(520px,1fr) 360px;gap:16px;padding:16px;flex:1;min-height:0}
.layers{display:flex;flex-direction:column;gap:14px}
.layer{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.layer h3{margin:0 0 8px;font-size:13px;color:var(--dim);font-weight:500;display:flex;justify-content:space-between}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.cell{position:relative;height:86px;border-radius:8px;overflow:hidden;background:#0b0e12;border:1px solid #1f2630;display:flex;align-items:flex-end}
.cell.pulse{outline:2px solid #ffd166;outline-offset:-2px}
.stack{width:100%;display:flex;flex-direction:column-reverse;height:100%}
.seg{width:100%;transition:height .18s ease}
.lbl{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:11px;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;gap:2px}
.lbl b{font-size:12px}
.side{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;min-height:0}
.side h2{font-size:13px;color:var(--dim);margin:0;font-weight:500}
.stat{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.stat div{background:#0f141a;border:1px solid #232c37;border-radius:8px;padding:8px 10px}
.stat span{display:block;font-size:11px;color:var(--dim)}
.stat b{font-size:18px}
.events{font-size:12px;color:var(--dim);overflow:auto;flex:1;min-height:0}
.events div{padding:4px 0;border-bottom:1px dashed #232c37;color:#c7d2df}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--dim)}
.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px}
footer{padding:0 20px 10px;color:var(--dim);font-size:12px}
</style></head><body>
<header>
  <h1>3×3×3 竖直沉降 · 逐拍</h1>
  <div class="ctrl">
    <select id="variant">
      <option value="vertical">仅竖直（20 次更新 + 1 拍确认 = 21 拍 · 567 格次）</option>
      <option value="both">竖直 + 水平平均（17 次更新 + 1 拍确认 = 18 拍 · 486 格次）</option>
    </select>
    <button id="prev">◀ 上一拍</button>
    <button id="play" class="primary">▶ 播放</button>
    <button id="next">下一拍 ▶</button>
    <input type="range" id="slider" min="0" max="21" value="0">
    <span id="passLabel">第 0 / 21 拍</span>
  </div>
  <div class="legend">
    <span><i style="background:var(--a)"></i>a ρ=1</span>
    <span><i style="background:var(--b)"></i>b ρ=2</span>
    <span><i style="background:var(--c)"></i>c ρ=3</span>
    <span><i style="background:var(--d)"></i>d ρ=4</span>
  </div>
</header>
<div class="wrap">
  <div class="layers" id="layers"></div>
  <aside class="side">
    <h2>本拍发生的事</h2>
    <div class="stat">
      <div><span>拍号</span><b id="s_pass">0</b></div>
      <div><span>交换流</span><b id="s_flows">0</b></div>
      <div><span>变更格</span><b id="s_changed">0</b></div>
      <div><span>水平混合对</span><b id="s_mixed">0</b></div>
    </div>
    <h2>交换明细</h2>
    <div class="events" id="events"></div>
  </aside>
</div>
<footer>每格满 54,000 u；拍 = 一次整网格更新；停止条件 = 整轮零更新。数据由 .ig-tmp 离线模拟生成；水平平均变体只统计混合对数，不列逐对明细。</footer>
<script>
const DATA = __DATA__;
const TYPES = ['a','b','c','d'];
const COLORS = {a:'#4a9eff', b:'#39d98a', c:'#f2c94c', d:'#eb5757'};
const idx = (x,y,k) => x*9 + y*3 + k;
let variant = 'vertical';
let cur = 0;
let timer = null;

function dataset(){ return DATA[variant]; }

function renderLayers(st){
  const wrap = document.getElementById('layers');
  wrap.innerHTML = '';
  for (const k of [2,1,0]){
    const div = document.createElement('div');
    div.className = 'layer';
    div.innerHTML = `<h3><span>k = ${k} · ${k===2?'顶层 (60–90 px)':k===1?'中层 (30–60 px)':'底层 (0–30 px)'}</span></h3>`;
    const grid = document.createElement('div');
    grid.className = 'grid';
    for (let y=0;y<3;y++){
      for (let x=0;x<3;x++){
        const i = idx(x,y,k);
        const c = st[i];
        const total = c.reduce((p,q)=>p+q,0);
        const cell = document.createElement('div');
        cell.className = 'cell' + (x===1&&y===1&&k===2 ? ' pulse':'');
        let segs = '';
        for (let t=0;t<4;t++){
          if (c[t] > 0){
            const h = c[t]/540;
            segs += `<div class="seg" style="height:${h}%;background:${COLORS[TYPES[t]]}"></div>`;
          }
        }
        cell.title = c.map((v,t)=>`${TYPES[t]} = ${v} u`).join('  ');
        cell.innerHTML = `<div class="stack">${segs}</div>
          <div class="lbl">${c.map((v,t)=>v>0?`<span>${TYPES[t]} ${(v/540).toFixed(1)}%</span>`:'').join('')}</div>`;
        grid.appendChild(cell);
      }
    }
    div.appendChild(grid);
    wrap.appendChild(div);
  }
}

function renderMeta(p){
  const d = dataset();
  const m = d.meta[p] || {flows:[], changed:0, mixed:0};
  document.getElementById('s_pass').textContent = p;
  document.getElementById('s_flows').textContent = m.flows.length;
  document.getElementById('s_changed').textContent = m.changed;
  document.getElementById('s_mixed').textContent = m.mixed;
  const ev = document.getElementById('events');
  ev.innerHTML = '';
  for (const f of m.flows){
    const [x,y,k,t,b,amt] = f;
    const div = document.createElement('div');
    div.textContent = `k${k} (${x},${y}) ↓：${t} ${amt} ⟶ k${k-1} (${x},${y})  ·  ${b} ${amt} ↑`;
    ev.appendChild(div);
  }
  if (m.flows.length === 0 && p > 0){
    const div = document.createElement('div');
    div.textContent = '本拍没有发生任何交换（数值不再变化 → 停止）。';
    ev.appendChild(div);
  }
}

function go(p){
  const d = dataset();
  cur = Math.max(0, Math.min(p, d.passes));
  renderLayers(d.states[cur]);
  renderMeta(cur);
  const sl = document.getElementById('slider');
  sl.max = d.passes;
  sl.value = cur;
  document.getElementById('passLabel').textContent = `第 ${cur} / ${d.passes} 拍`;
}

function reset(){
  go(0);
}

document.getElementById('slider').addEventListener('input', e => go(+e.target.value));
document.getElementById('prev').addEventListener('click', () => go(cur-1));
document.getElementById('next').addEventListener('click', () => go(cur+1));
document.getElementById('variant').addEventListener('change', e => { variant = e.target.value; reset(); });
document.getElementById('play').addEventListener('click', () => {
  if (timer){ clearInterval(timer); timer = null; document.getElementById('play').textContent = '▶ 播放'; return; }
  document.getElementById('play').textContent = '⏸ 暂停';
  timer = setInterval(() => {
    const d = dataset();
    if (cur >= d.passes){ clearInterval(timer); timer=null; document.getElementById('play').textContent='▶ 播放'; return; }
    go(cur+1);
  }, 700);
});
reset();
</script></body></html>'''

html = html.replace('__DATA__', json.dumps(data, ensure_ascii=False))
out = r'G:\Desktop\Industrial Genesis\igfluids-pulse-viz.html'
with io.open(out, 'w', encoding='utf8') as f:
    f.write(html)
print('wrote', out, len(html), 'chars')
print('vertical passes', data['vertical']['passes'], 'both passes', data['both']['passes'])
