import importlib.util, sys
spec = importlib.util.spec_from_file_location("m", r"G:\Desktop\Industrial Genesis\.ig-tmp\sim3d.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
TYPES, RHO, CAP = m.TYPES, m.RHO, m.CAP
TIX = {t:i for i,t in enumerate(TYPES)}

def vpass(cells):
    snap=[dict(c) for c in cells]; new=[dict(c) for c in cells]
    A={t:sum(abs(RHO[u]-RHO[t]) for u in TYPES) for t in TYPES}; changed=set()
    for k in (2,1):
        for x in range(3):
            for y in range(3):
                u=m.idx(x,y,k); l=m.idx(x,y,k-1)
                ku,kl=dict(snap[u]),dict(snap[l]); du={t:0 for t in TYPES}; dl={t:0 for t in TYPES}
                for t in TYPES:
                    for b in TYPES:
                        if RHO[t]<=RHO[b]: continue
                        d=int(min(abs(RHO[t]-RHO[b])/A[t]*ku[t], abs(RHO[t]-RHO[b])/A[b]*kl[b])+0.5)
                        if d<=0: continue
                        d=min(d,ku[t],kl[b])
                        if d<=0: continue
                        ku[t]-=d; ku[b]+=d; kl[t]+=d; kl[b]-=d
                        du[t]-=d; du[b]+=d; dl[t]+=d; dl[b]-=d
                for t in TYPES: new[u][t]+=du[t]; new[l][t]+=dl[t]
                if any(du[t] or dl[t] for t in TYPES): changed.add(u); changed.add(l)
    return new, changed

def hn(i):
    x,y,k=i//9,(i//3)%3,i%3; out=[]
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
        nx,ny=x+dx,y+dy
        if 0<=nx<3 and 0<=ny<3: out.append(m.idx(nx,ny,k))
    return out

def smooth(cells, targets):
    """对称平均 + 精确守恒：逐组分 floor 后，按每格缺口/每组分盈余做整数补给。"""
    snap=[dict(c) for c in cells]
    tgt={i:{t:0 for t in TYPES} for i in targets}
    for i in targets:
        nb=[i]+hn(i)
        for t in TYPES:
            tgt[i][t]=sum(snap[j][t] for j in nb)/len(nb)
    new=[dict(c) for c in cells]
    deficit={}; surplus={t:0 for t in TYPES}
    for i in targets:
        for t in TYPES:
            v=int(tgt[i][t]); new[i][t]=v
            surplus[t]+=tgt[i][t]-v
    for i in targets:
        deficit[i]=CAP-sum(new[i].values())
    # 补给：每格缺口按该格分数部分从大到小；每组分盈余上限
    order=sorted(targets, key=lambda i:(-deficit[i]))
    left={t:int(round(surplus[t])) for t in TYPES}
    for i in order:
        room=deficit[i]
        fr=sorted(TYPES,key=lambda t:(tgt[i][t]-int(tgt[i][t])),reverse=True)
        for t in fr:
            if room<=0: break
            if left[t]<=0: continue
            new[i][t]+=1; left[t]-=1; room-=1
        if room>0:  # 兜底：按总量比例补
            for t in TYPES:
                if room<=0: break
                if left[t]>0: new[i][t]+=1; left[t]-=1; room-=1
    return new, {t:left[t] for t in TYPES}

def run(horiz, start=3):
    cells=[dict(a=CAP,b=0,c=0,d=0) for _ in range(27)]
    S=m.idx(1,1,2); cells[S]=dict(a=0,b=0,c=0,d=CAP)
    dirty=set(); p=0; lefts=[]
    while p<200:
        p+=1
        new,d=vpass(cells)
        if horiz and p>=start and dirty:
            new,l=smooth(new,dirty); lefts.append(l)
        if new==cells: break
        cells=new; dirty=d
    return p, cells, lefts

p0,c0,_=run(False)
p1,c1,lefts=run(True)
print('passes vertical', p0, 'horizontal', p1)
vert=c0
def rot90(cells):
    out=[None]*27
    for x in range(3):
        for y in range(3):
            for k in range(3):
                out[m.idx(y,2-x,k)]=cells[m.idx(x,y,k)]
    return out
print('对称:', rot90(c1)==c1)
tot=sum(sum(c[t] for c in c1) for t in TYPES)
print('总量', tot, '应=27*54000=',27*CAP)
print('每格总量分布:', sorted(set(sum(c.tolist() if hasattr(c,"tolist") else c.values()) for c in c1)))
# 第二拍一致性
stv=[]; stm=[]
cells=[dict(a=CAP,b=0,c=0,d=0) for _ in range(27)]; cells[m.idx(1,1,2)]=dict(a=0,b=0,c=0,d=CAP)
dirty=set(); stv.append([dict(c) for c in cells])
for p in range(1,5):
    new,d=vpass(cells)
    if p>=3 and dirty:
        new,_=smooth(new,dirty)
    stv.append([dict(c) for c in new]); cells=new; dirty=d
print('第2拍与竖直版相同:', stv[2]==stv[1] if False else '见下')
# 独立跑竖直前5拍
cells=[dict(a=CAP,b=0,c=0,d=0) for _ in range(27)]; cells[m.idx(1,1,2)]=dict(a=0,b=0,c=0,d=CAP)
vv=[[dict(c) for c in cells]]
for p in range(1,5):
    new,d=vpass(cells); vv.append(new); cells=new
print('第2拍相同:', stv[2]==vv[2], '第3拍相同:', stv[3]==vv[3])
for i,c in enumerate(c1):
    if c['d'] or c['b'] or c['c']:
        print(i//9,(i//3)%3,i%3,c)
