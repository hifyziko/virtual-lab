"""TR10. Voltage-driven planar P1 FEM with local vector stop memory.
Run from project root, e.g. python tr10_fem.py Yy YNy Yd --steady
Requires numpy, scipy. Set BLAS thread count to one for these small systems.
All units SI except geometry inputs in mm. Illustrative material, not a steel fit.
"""
import argparse
from pathlib import Path
import numpy as np
from scipy import sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.linalg import null_space

MU0 = 4e-7*np.pi
DEPTH = .06
F = 50.
CENTRES = [-70, 0, 70]
R = np.array([2.]*3 + [.5]*3)
UPEAK = 2*np.pi*F*200*.020*DEPTH*1.35

def axis(bounds, step):
    knots = sorted(set(bounds))
    return np.r_[np.concatenate([np.linspace(a,b,int(np.ceil((b-a)/step)),endpoint=False)
                                 for a,b in zip(knots,knots[1:])]),knots[-1]]

def mesh(step, outer=1):
    # Same cross-section and stranded turns as solve-3phase.py.
    xx = [c+s*w for c in CENTRES for s in [-1,1] for w in [10,14,20,23,29]]
    x = axis(xx,step)
    y = axis([-60,-40,-32,0,32,40,60],step)
    def extend(a,limit):
        extra = np.geomspace(step,limit*outer-a[-1],int(np.ceil(40/step))+2)+a[-1]
        return np.r_[-extra[::-1],a,extra]
    x,y = extend(x,240),extend(y,200)
    X,Y = np.meshgrid(x,y)
    points = np.column_stack((X.ravel(),Y.ravel()))
    n = np.arange(X.size).reshape(X.shape)
    inner = n[1:-1,1:-1].ravel()
    a,b,c,d = [v.ravel() for v in (n[:-1,:-1],n[:-1,1:],n[1:,1:],n[1:,:-1])]
    flip = np.indices(n[:-1,:-1].shape).sum(0).ravel()%2==1
    u,v,w,t = [np.where(flip,j,k) for j,k in [(b,a),(c,b),(d,c),(a,d)]]
    tri = np.vstack((np.c_[u,v,w],np.c_[u,w,t]))
    p = points[tri]
    cx,cy = p.mean(1).T
    core = (abs(cx)<80)&(abs(cy)<60)&((abs(cy)>40)|(abs(cx)<10)|(abs(cx)>60))
    p = p*.001
    edges = np.roll(p,-2,axis=1)-np.roll(p,-1,axis=1)
    area = np.abs(edges[:,0,0]*edges[:,1,1]-edges[:,0,1]*edges[:,1,0])/2
    # B = (dAz/dy, -dAz/dx). Az fixed to zero at remote boundary.
    grad = []
    for k in (0,1):
        m = sp.csr_matrix(((edges[:,:,k]/(2*area[:,None])).ravel(),tri.ravel(),
                           np.arange(0,tri.size+1,3)),shape=(len(tri),X.size))
        grad.append(m[:,inner])
    C = np.zeros((X.size,6))
    for j in range(6):
        rel = cx-CENTRES[j%3]
        mask = (abs(cy)<32)&(abs(abs(rel)-(17 if j<3 else 26))<3)
        density = np.where(mask,-np.sign(rel),0)*(200 if j<3 else 100)/(.006*.064)
        assert np.isclose(area@abs(density),400 if j<3 else 200)
        np.add.at(C[:,j],tri.ravel(),np.repeat(area*density/3,3))
    return points,tri,inner,core,area,grad,C[inner]

def circuit(group,active):
    # Primary coil currents P q. A disconnected line must carry zero.
    delta = group[0]=='D'
    D = np.eye(3)-np.roll(np.eye(3),1,axis=0) if delta else np.eye(3)
    constraints = D[~active]
    if group[:-1]=='Y':
        constraints = np.vstack((constraints,np.ones(3)))
    primary = null_space(constraints) if constraints.size else np.eye(3)
    T = np.zeros((6,primary.shape[1]+int(group[-1]=='d')))
    T[:3,:primary.shape[1]] = primary
    if group[-1]=='d':
        T[3:,-1] = 1
    return D,T

class Field:
    saturation = 180.
    exponent = 6.
    def __init__(self,step=6,outer=1,hyst=1.,basis=None):
        self.geom = mesh(step,outer)
        points,tri,inner,core,area,grad,C = self.geom
        self.hyst = hyst
        self.basis = basis
        self.w = area[core]
        self.C = C
        self.G = sp.vstack([g[core] for g in grad],format='csr')
        nu = np.where(core,1/2000,1.)/MU0
        self.K = sum(g.T@sp.diags(area*nu)@g for g in grad).tocsc()
        if basis is not None:
            self.C = basis.T@C
            self.G = self.G@basis
            self.K = basis.T@(self.K@basis)
        self.tap = [np.argmin(np.sum((points[tri[core]].mean(1)-[x,0])**2,axis=1)) for x in CENTRES]
        self.zero()

    def zero(self):
        self.a = np.zeros(len(self.C))
        self.b = np.zeros((2,len(self.w)))
        self.z = np.zeros((2,2,len(self.w)))
        self.iterations = 0
        self.residual = 0.

    def material(self,b):
        # Reversible H = B/(mu0*2000) + 180 (|B|/1.5)^12 B.
        # Two vector stop operators: implicit projection onto unit disks.
        # z is always evaluated from the last ACCEPTED state, never a Newton trial.
        q = np.sum(b*b,axis=0)/2.25
        sat = self.saturation*q**self.exponent
        h = sat*b
        t = 2*self.exponent*self.saturation*q**(self.exponent-1)/2.25
        xx,xy,yy = sat+t*b[0]**2,t*b[0]*b[1],sat+t*b[1]**2
        z = np.empty_like(self.z)
        for j,(radius,hc) in enumerate(((.06,22.),(.35,16.))):
            trial = self.z[j]+(b-self.b)/radius
            norm = np.sqrt(np.sum(trial**2,axis=0))
            fac = np.maximum(1.,norm)
            z[j] = trial/fac
            h += hc*self.hyst*z[j]
            m = hc*self.hyst/(fac*radius)
            active = (norm>1)*m
            xx += m-active*z[j,0]**2
            yy += m-active*z[j,1]**2
            xy -= active*z[j,0]*z[j,1]
        return h,z,xx,xy,yy

    def advance(self,dt,v,T,load_matrix=None):
        # K(a) a = C i ; T.T [R i + depth C.T (a-a_old)/dt - v] = 0.
        P = self.C@T
        r = (T.T*R)@T*(dt/DEPTH)
        if load_matrix is not None:
            r += T.T @ load_matrix @ T * (dt/DEPTH)
        drive = T.T@v*(dt/DEPTH)
        a = self.a.copy()
        q = np.zeros(T.shape[1])
        G,W = self.G,self.w
        sparse = self.basis is None
        for it in range(40):
            b = (G@a).reshape(2,-1)
            h,z,xx,xy,yy = self.material(b)
            res = np.r_[self.K@a+G.T@(W*h).ravel()-P@q,P.T@(a-self.a)+r@q-drive]
            err = max(abs(res[:len(a)]).max(),np.max(abs(res[len(a):]),initial=0)*1e5)
            if err<2e-7:
                break
            if sparse:
                M = sp.diags([W*xy,np.r_[W*xx,W*yy],W*xy],
                             [-len(W),0,len(W)],format='csr')
                J = sp.bmat([[self.K+G.T@M@G,-sp.csr_matrix(P)],[sp.csr_matrix(P.T),sp.csr_matrix(r)]],format='csc')
                d = spsolve(J,-res)
            else:
                x,y = np.split(G,2)
                dg = np.vstack(((W*xx)[:,None]*x+(W*xy)[:,None]*y,
                                (W*xy)[:,None]*x+(W*yy)[:,None]*y))
                J = np.block([[self.K+G.T@dg,-P],[P.T,r]])
                d = np.linalg.solve(J,-res)
            a += d[:len(a)]
            q += d[len(a):]
        else:
            raise RuntimeError(f'Newton failed, residual {err}')
        self.iterations += it
        self.residual = max(self.residual,err)
        emf = DEPTH*self.C.T@(a-self.a)/dt
        self.a,self.b,self.z = a,b,z
        return T@q,emf,b/MU0/2000+h

    def run(self,group,level=1.,angle=0.,steps=96,cycles=2,steady=False,
            delays=(0,0,0),save=False,mask=(True,True,True)):
        self.zero()
        dt = 1/(steps*F)
        assert steps%2==0 and group in ('YNy','YNd','Yy','Yd','Dy','Dd')
        theta = np.deg2rad(angle)-np.arange(3)*2*np.pi/3
        dtms = dt*1000
        cache = {}
        def step(k):
            active = tuple(np.asarray(mask,dtype=bool)&(k*dtms>=np.asarray(delays)))
            if active not in cache:
                cache[active] = circuit(group,np.array(active))
            D,T = cache[active]
            src = UPEAK*level*np.sinc(1/steps)*np.sin(theta+2*np.pi*(k+.5)/steps)
            if group[0]=='D':
                src /= np.sqrt(3)
            v = np.r_[D.T@src,np.zeros(3)]
            i,e,h = self.advance(dt,v,T)
            return np.r_[D@i[:3],i,e,self.b[1,self.tap],h[1,self.tap]]
        if steady:
            if max(delays): raise ValueError('steady run has no switching delays')
            # Solve half-wave periodic boundary condition by fixed point iteration.
            for iteration in range(30):
                old = self.a,self.b,self.z
                for k in range(steps//2): step(k)
                mismatch = np.max(abs(old[1]+self.b))
                if mismatch<2e-5 and np.max(abs(old[2]+self.z))<.001:
                    self.a,self.b,self.z = -self.a,-self.b,-self.z
                    break
                self.a,self.b,self.z = [(x-y)/2 for x,y in zip(old,(self.a,self.b,self.z))]
            else: raise RuntimeError(f'periodic solve failed {mismatch}')
        data,fields = [],[]
        for k in range(cycles*steps):
            data.append(step(k))
            if save: fields.append(self.a.copy())
        return np.array(data),np.array(fields)

def stats(x,n):
    r = x[-n:]
    harm = np.fft.rfft(r,axis=0)*np.sqrt(2)/n
    return np.r_[np.max(np.abs(x[:,:3])),np.abs(harm[[1,3,5,7],0]),
                 abs(harm[3,:3].sum()),abs(harm[3,6]),abs(harm[3,12:15].sum())]

if __name__=='__main__':
    p = argparse.ArgumentParser()
    p.add_argument('groups',nargs='+')
    p.add_argument('--step',type=float,default=6)
    p.add_argument('--steps',type=int,default=96)
    p.add_argument('--level',type=float,default=1.)
    p.add_argument('--angle',type=float,default=0.)
    p.add_argument('--steady',action='store_true')
    args=p.parse_args()
    field=Field(args.step)
    for group in args.groups:
        x,a = field.run(group,args.level,args.angle,args.steps,steady=args.steady,save=True)
        print(group,field.iterations,field.residual,stats(x,args.steps),flush=True)
        np.savez_compressed(Path('tmp')/('fem-'+group+'.npz'),x=x,a=a)
