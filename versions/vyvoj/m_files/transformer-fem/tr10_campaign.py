"""Independent full vs reduced field comparisons. Run from repository root.
python tr10_campaign.py train
python tr10_campaign.py validate
python tr10_campaign.py sweep
"""
import os
import sys
if __name__ == '__mp_main__' or 'parallel' in sys.argv:
    for lib in ('OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS','BLIS_NUM_THREADS'):
        os.environ[lib]='1'
from tr10_fem import Field, stats, DEPTH, F, circuit
from scipy.sparse.linalg import spsolve
import numpy as np
from pathlib import Path
import csv, time

OUT = Path('tmp/tr10-study')
OUT.mkdir(parents=True,exist_ok=True)
GROUPS = ('Yy','YNy','Yd','YNd','Dy','Dd')
METRICS = ['peak_A','I1_A','I3_A','I5_A','I7_A','sumI3_A','loop3_A','sumE23_V']
def train():
    field = Field()
    print('nodes',len(field.C),'iron triangles',len(field.w),flush=True)
    # First six generalized field coordinates: unit current in each winding.
    static = spsolve(field.K,field.C)
    Q = static@np.linalg.inv(np.linalg.cholesky(static.T@field.K@static).T)
    snapshots = []
    for group,angle in [('Yy',0),('YNy',60),('Dy',30),('Yd',90),('YNd',120),('Dd',0)]:
        x,a = field.run(group,angle=angle,steps=48,cycles=1,save=True)
        snapshots.append(a.T)
        print(group,angle,field.iterations,stats(x,48)[0],flush=True)
    # Proper orthogonal decomposition in the linear energy metric.
    A = np.hstack(snapshots)
    A -= Q@(Q.T@(field.K@A))
    v,U = np.linalg.eigh(A.T@(field.K@A))
    order = np.where(v>1e-12*v.max())[0][::-1][:90]
    basis = np.column_stack((Q,A@(U[:,order]/np.sqrt(v[order]))))
    np.save(OUT/'basis.npy',basis)
    print('modes',basis.shape,'orthogonality',abs(basis.T@field.K@basis-np.eye(basis.shape[1])).max())
def reduced(n):
    return Field(basis=np.load(OUT/'basis.npy')[:,:n])
def error(y,ref):
    return np.linalg.norm(y-ref)/max(np.linalg.norm(ref),1e-10)
def validate():
    basis = np.load(OUT/'basis.npy')
    models = [(n,Field(basis=basis[:,:n])) for n in (6,18,36,60)]
    full=Field()
    with (OUT/'validation.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','level','angle','delays','modes','relI','relE','relPeak','tFEM','tROM'])
        for j,g in enumerate(GROUPS):
            for level,ang,d in [(.8,17,[0,0,0]),(1.05,43,[0,1.25,2.5])]:
                args=dict(group=g,level=level,angle=ang,delays=d,steps=80,cycles=1)
                start=time.perf_counter()
                ref,_=full.run(**args)
                tf=time.perf_counter()-start
                for n,m in models:
                    start=time.perf_counter()
                    x,_=m.run(**args)
                    tx=time.perf_counter()-start
                    out.writerow([g,level,ang,str(d),n,error(x[:,:3],ref[:,:3]),error(x[:,12:15],ref[:,12:15]),
                                  abs(abs(x[:,:3]).max()/abs(ref[:,:3]).max()-1),tf,tx])
                f.flush()
                print(g,level,round(tf,2),round(tx,2),error(x[:,:3],ref[:,:3]),flush=True)
def lumped():
    # Six winding coordinates, one nonlinear branch per limb and two
    # horizontal yoke paths. Retain the full linear mutual/leakage matrix.
    m=reduced(6)
    points,tri,inner,core,area,grad,C=m.geom
    x,y=points[tri[core]].mean(1).T
    gx,gy=np.split(m.G,2)
    rows=[]
    weights=[]
    for cx in (-70,0,70):
        ids=(abs(x-cx)<10)&(abs(y)<40)
        rows.append(np.average(gy[ids],axis=0,weights=m.w[ids]))
        weights.append(.02*.10)
    for cx in (-35,35):
        ids=(abs(x-cx)<25)&(y>40)
        rows.append(np.average(gx[ids],axis=0,weights=m.w[ids]))
        weights.append(2*.02*.07)
    m.w=np.array(weights)
    m.G=np.vstack([np.zeros_like(rows),rows])
    m.tap=[0,1,2]
    m.zero()
    return m

def fit_circuit():
    # Identify only on distinct training inputs. Do not use the test waveforms.
    from scipy.optimize import least_squares
    c=lumped()
    full=Field()
    cases=[dict(group=g,steps=48,level=u,angle=a,cycles=1)
           for g,u,a in [('Yy',.95,30),('YNy',1.,75),('Dy',.7,0)]]
    target=[full.run(**opt)[0][:,:3] for opt in cases]
    def residual(p):
        c.saturation,c.exponent=p
        return np.concatenate([((c.run(**opt)[0][:,:3]-y)/np.linalg.norm(y)).ravel()
                               for opt,y in zip(cases,target)])
    fit=least_squares(residual,[180.,6.],bounds=([10.,2.],[600.,10.]),
                      diff_step=.0001,max_nfev=12,ftol=1e-5)
    if not fit.success: raise RuntimeError(fit.message)
    print(fit.x,fit.cost,flush=True)
    np.savetxt(OUT/'lumped_fit.txt',fit.x)

def compare_circuit(fitted=False):
    model=lumped()
    reference=reduced(36)
    if fitted: model.saturation,model.exponent=np.loadtxt(OUT/'lumped_fit.txt')
    with (OUT/('fitted.csv' if fitted else 'circuit.csv')).open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','kind','level','angle','relI','relE','relPeak','I3_A','sumI3_A','loop3_A'])
        for g in GROUPS:
            for steady,level,angle in [(True,1.,0),(False,.8,17),(False,1.05,43)]:
                options=dict(group=g,steps=96 if steady else 80,cycles=2 if steady else 1,
                             steady=steady,level=level,angle=angle,delays=[0,1.25,2.5] if angle==43 else [0]*3)
                y=np.load(Path('tmp')/f'fem-{g}.npz')['x'] if steady else reference.run(**options)[0]
                x,_=model.run(**options)
                out.writerow([g,'periodic' if steady else 'transient',level,angle,
                              error(x[:,:3],y[:,:3]),error(x[:,12:15],y[:,12:15]),
                              abs(abs(x[:,:3]).max()/abs(y[:,:3]).max()-1),
                              *(stats(x,96)[[2,5,6]] if steady else ['']*3)])
                f.flush()
                print(g,steady,error(x[:,:3],y[:,:3]),flush=True)

def partial():
    full=Field()
    rom=reduced(36)
    with (OUT/'partial.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','phases','angle','relI','relE','relPeak'])
        for g in GROUPS:
            for count in ([1,2] if g.startswith('YN') else [2]):
                for angle in [7,98]:
                    args=dict(group=g,level=.93,angle=angle,steps=80,cycles=1,
                              mask=np.arange(3)<count)
                    y,_=full.run(**args)
                    x,_=rom.run(**args)
                    assert abs(y[:,:3]).max()>.01
                    assert abs(y[:,count:3]).max()<1e-8
                    out.writerow([g,count,angle,error(x[:,:3],y[:,:3]),error(x[:,12:15],y[:,12:15]),
                                  abs(abs(x[:,:3]).max()/abs(y[:,:3]).max()-1)])
                    f.flush()
                    print(g,count,angle,error(x[:,:3],y[:,:3]),flush=True)

def periodic():
    m=reduced(36)
    with (OUT/'periodic.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','level','hyst','repeat_error','sum_A','loop_A','loop_area_Jm3']+METRICS)
        for g in GROUPS:
            for h,level in [(1,.6),(1,.85),(1,1.),(1,1.1),(0,1.)]:
                m.hyst=h
                x,a=m.run(g,level,steady=True,steps=96,save=True)
                diff=error(x[-96:,:3],x[:96,:3])
                b=x[-96:,15:18]
                H=x[-96:,18:21]
                area=np.sum((H+np.roll(H,1,axis=0))*(b-np.roll(b,1,axis=0))*.5,axis=0)
                out.writerow([g,level,h,diff,abs(x[:,:3].sum(1)).max(),abs(x[:,6]).max(),area.mean(),*stats(x,96)])
                f.flush()
                if level==1: np.savez_compressed(OUT/f'{g}-h{h}.npz',x=x,a=a)
                print(g,h,level,diff,area.mean(),flush=True)

def sweep(fitted=False):
    m = lumped() if fitted else reduced(36)
    if fitted: m.saturation,m.exponent=np.loadtxt(OUT/'lumped_fit.txt')
    with (OUT/('switching_lumped.csv' if fitted else 'switching.csv')).open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','level','angle','supply','peak_A','max_sum_A','max_loop_A','max_gap_V','residual'])
        for g in GROUPS:
            for name,mask,delay in [
                ('3f',[1,1,1],[0,0,0]),('delayed',[1,1,1],[0,2.5,5]),
                ('2f',[1,1,0],[0,0,0]),('1f',[1,0,0],[0,0,0])]:
                if name=='1f' and not g.startswith('YN'): continue
                for level in (.6,.85,1.,1.1):
                    for angle in range(0,180,15):
                        x,_=m.run(g,level,angle,steps=80,cycles=1,mask=mask,delays=delay)
                        net=abs(x[:,:3].sum(1)).max()
                        assert abs(x[:,:3]).max()>.01
                        assert np.max(abs(x[:,np.where(np.logical_not(mask))[0]]),initial=0)<1e-8
                        if not g.startswith('YN'): assert net<1e-8
                        assert np.max(abs(x[:,6:9]-x[:,6:7]))<1e-8
                        if g[-1]=='d':
                            assert abs(x[:,12:15].sum(1)+1.5*x[:,6]).max()<1e-6
                        else: assert abs(x[:,6]).max()==0
                        out.writerow([g,level,angle,name,abs(x[:,:3]).max(),net,
                                      abs(x[:,6]).max(),abs(x[:,12:15].sum(1)).max(),m.residual])
                f.flush()
                print(g,name,flush=True)

def worst():
    # Recheck the largest discrepancies directly with FEM on the same
    # time grid and again on a finer spatial and temporal discretisation.
    with (OUT/'peaks.csv').open() as f:
        rows=list(csv.DictReader(f))
    with (OUT/'worst.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','supply','level','angle','ROM_A','circuit_A','FEM_A','fineFEM_A'])
        for g in GROUPS:
            row=max((r for r in rows if r['group']==g),key=lambda r:float(r['abs_diff_percent']))
            name=row['supply']
            delay=[0,2.5,5] if name=='delayed' else [0]*3
            mask=np.arange(3)<{'1f':1,'2f':2}.get(name,3)
            peaks=[]
            for step,n in [(6,80),(4,160)]:
                x,_=Field(step).run(g,float(row['level']),float(row['angle']),n,cycles=1,
                                     mask=mask,delays=delay)
                peaks.append(abs(x[:,:3]).max())
            out.writerow([g,name,row['level'],row['angle'],row['ROM_A'],row['circuit_A'],*peaks])
            print(g,peaks,flush=True)
            f.flush()

def convergence():
    with (OUT/'mesh.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['step_mm','domain','steps','group','angle','nodes','triangles','peak_A','sumIpeak_A','maxE2_V'])
        for step,outer,n in [(8,1,96),(6,1,96),(4,1,96),(3,1,96),(6,2,96),(6,1,192)]:
            m=Field(step,outer)
            for g,angle in [('Yy',0),('YNd',47)]:
                x,_=m.run(g,1,angle,n,cycles=1)
                out.writerow([step,outer,n,g,angle,len(m.C),len(m.geom[1]),
                              abs(x[:,:3]).max(),abs(x[:,:3].sum(1)).max(),abs(x[:,12:15]).max()])
                print(step,outer,n,g,abs(x[:,:3]).max(),flush=True)
                f.flush()

def init_parallel():
    global full_field, reduced_field, fitted_field
    full_field = Field(6)
    reduced_field = reduced(36)
    fitted_field = lumped()
    fitted_field.saturation,fitted_field.exponent=np.loadtxt(OUT/'lumped_fit.txt')

def parallel_case(row):
    g,name=row['group'],row['supply']
    mask=np.arange(3)<{'1f':1,'2f':2}.get(name,3)
    args=dict(group=g,level=float(row['level']),angle=float(row['angle']),
              steps=80,cycles=1,mask=mask,delays=[0,2.5,5] if name=='delayed' else [0]*3)
    y,x,c=(m.run(**args)[0] for m in (full_field,reduced_field,fitted_field))
    peaks=[abs(v[:,:3]).max() for v in (y,x,c)]
    if not np.allclose(peaks[1:],[float(row['ROM_A']),float(row['circuit_A'])],rtol=1e-8,atol=1e-10):
        raise ValueError(f'Serial mismatch {row} {peaks}')
    if not np.isfinite(y).all() or peaks[0]<.01: raise ValueError(row)
    net=abs(y[:,:3].sum(1)).max()
    if not g.startswith('YN') and net>1e-8: raise ValueError(row)
    if np.max(abs(y[:,:3][:,~mask]),initial=0)>1e-8: raise ValueError(row)
    if abs(y[:,6:9]-y[:,6:7]).max()>1e-8: raise ValueError(row)
    if g[-1]=='d' and abs(y[:,12:15].sum(1)+1.5*y[:,6]).max()>1e-6: raise ValueError(row)
    if g[-1]=='y' and abs(y[:,6]).max()>1e-8: raise ValueError(row)
    metrics=[g,name,row['level'],row['angle'],*peaks,net,abs(y[:,6]).max(),full_field.residual]
    for v,p in zip([x,c],peaks[1:]):
        metrics.extend([100*error(v[:,:3],y[:,:3]),100*error(v[:,12:15],y[:,12:15]),100*abs(p/peaks[0]-1)])
    return os.getpid(),metrics,y

def parallel(workers):
    from concurrent.futures import ProcessPoolExecutor,as_completed
    with (OUT/'peaks.csv').open() as f: rows=list(csv.DictReader(f))
    if len(rows)!=960: raise ValueError('Expected 960 reference cases')
    start=time.perf_counter()
    data=np.empty((len(rows),80,21))
    results=[None]*len(rows)
    pids=set()
    header=['index','group','supply','level','angle','FEM_A','ROM_A','circuit_A','maxSum_A','maxLoop_A','residual']
    header += [a+'_'+b+'_pct' for a in ('ROM','circuit') for b in ('I','E','peak')]
    with ProcessPoolExecutor(max_workers=workers,initializer=init_parallel) as pool, (OUT/'parallel-progress.csv').open('w',newline='') as f:
        jobs={pool.submit(parallel_case,r):j for j,r in enumerate(rows)}
        writer=csv.writer(f)
        writer.writerow(header)
        for n,job in enumerate(as_completed(jobs),1):
            j=jobs[job]
            pid,result,data[j]=job.result()
            pids.add(pid)
            results[j]=[j,*result]
            writer.writerow(results[j])
            f.flush()
            if n==1 or n%60==0: print(n,len(pids),round(time.perf_counter()-start,1),flush=True)
    with (OUT/'parallel.csv').open('w',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(header)
        writer.writerows(results)
    np.savez_compressed(OUT/'full_fem_960.npz',x=data)
    print('completed',len(results),'workers',len(pids),'seconds',time.perf_counter()-start)

if __name__=='__main__':
    if sys.argv[1]=='parallel': parallel(int(sys.argv[2]) if len(sys.argv)>2 else min(12,os.cpu_count() or 1))
    if sys.argv[1]=='train': train()
    if sys.argv[1]=='validate': validate()
    if sys.argv[1]=='sweep': sweep()
    if sys.argv[1]=='lumped_sweep': sweep(True)
    if sys.argv[1]=='worst': worst()
    if sys.argv[1]=='mesh': convergence()
    if sys.argv[1]=='partial': partial()
    if sys.argv[1]=='periodic': periodic()
    if sys.argv[1]=='circuit': compare_circuit()
    if sys.argv[1]=='fit':
        fit_circuit()
        compare_circuit(True)
