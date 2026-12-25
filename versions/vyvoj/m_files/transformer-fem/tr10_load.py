"""Independent loaded periodic reference, full P1 mesh and nodal load incidence."""
from tr10_fem import Field, F, UPEAK, circuit
from scipy.linalg import null_space
import numpy as np
from pathlib import Path
import sys
import json

def solve(group, resistance, gap=2, n=240):
    field = Field()
    # B maps the six coil currents to the secondary terminal injections.
    # Last node is the star point or the loose end of a broken delta.
    B = np.zeros((4, 6))
    for j in range(3):
        B[j, j+3] = 1
        end = 3 if group[-1]=='y' or (group[-1]=='o' and j==gap) else (j+1)%3
        B[end, j+3] = -1
    D,primary = circuit(group[:-1]+'y', np.ones(3, dtype=bool))
    secondary = null_space(B[3:,3:])
    T = np.zeros((6,primary.shape[1]+secondary.shape[1]))
    T[:,:primary.shape[1]] = primary
    T[3:,primary.shape[1]:] = secondary
    # Floating three-wire resistor bank. Include Joule losses via B^T R B.
    load = resistance * B[:3].T @ B[:3]
    def step(k):
        u = UPEAK*np.sinc(1/n)*np.sin(2*np.pi*((k+.5)/n-np.arange(3)/3))
        if group[0]=='D':
            u /= np.sqrt(3)
        i,e,_ = field.advance(1/(n*F),np.r_[D.T@u,np.zeros(3)],T,load)
        return np.r_[D@i[:3],i[:3],i[3:],-B[:3]@i,e[3:]]
    for it in range(35):
        old = field.a,field.b,field.z
        for k in range(n//2):
            step(k)
        err = max(abs(field.b+old[1]).max(), abs(field.z+old[2]).max())
        field.a,field.b,field.z = [(x-y)/2 for x,y in zip(old,(field.a,field.b,field.z))]
        if err<1e-5:
            break
    else:
        raise RuntimeError(err)
    y = np.array([step(k) for k in range(n)])
    assert abs(y[:,9:12].sum(axis=1)).max()<1e-9
    path = Path('tmp/tr10-study')
    path.mkdir(exist_ok=True,parents=True)
    (path/f'load-{group}-{resistance}.json').write_text(json.dumps(y.tolist()))
    print(group,resistance,it,err,field.residual,flush=True)

if __name__=='__main__':
    solve(sys.argv[1],int(sys.argv[2]))
