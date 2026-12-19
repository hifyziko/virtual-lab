"""Visual diagnostics from tr10_fem.py and tr10_campaign.py; no web dependencies."""
from tr10_campaign import Field,OUT,DEPTH,stats,error,GROUPS
from scipy.sparse.linalg import spsolve
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from pathlib import Path
import csv,sys
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.spines.top':False,
                     'axes.spines.right':False,'axes.labelcolor':'#253c4b',
                     'text.color':'#193746','axes.titleweight':'bold','axes.titlepad':11,
                     'axes.titlesize':12,'axes.titlelocation':'left','axes.grid':True,
                     'grid.alpha':.22,'lines.linewidth':1.8})
colors=['#135f9e','#bc4b20','#00826b']
def fieldplot():
    m=Field(step=3)
    pts,tri,inner,core,area,grad,C=m.geom
    L=DEPTH*C.T@spsolve(m.K,C)
    print('inductance mH',1000*L[:3,:3])
    fig,axes=plt.subplots(1,2,figsize=(12,5))
    fig.suptitle('Kudy se uzavírá magnetický tok?',fontsize=18,weight='bold',y=.97)
    for ax,vec,title in zip(axes,([1,-.5,-.5],[1,1,1]),
                            ('Součet proudů je nulový','Souhlasné proudy ve všech sloupcích')):
        i=np.array(vec)/np.linalg.norm(vec)*.2
        a=spsolve(m.K,C[:,:3]@i)
        full=np.zeros(len(pts))
        full[inner]=a
        energy=DEPTH*a@(m.K@a)*.5
        share=DEPTH*sum(area[~core]@((g@a)[~core]**2) for g in grad)/(2*4e-7*np.pi*energy)
        print(title,energy,share)
        for x,y,w,h in [(-80,40,160,20),(-80,-60,160,20)]+[(k,-40,20,80) for k in (-80,-10,60)]:
            ax.add_patch(Rectangle((x,y),w,h,facecolor='#d1dce3',edgecolor='none'))
        for x in (-70,0,70):
            for d in (-20,14):
                ax.add_patch(Rectangle((x+d,-32),6,64,facecolor='#de8c52',edgecolor='none'))
        levels=np.linspace(full.min(),full.max(),30)[1:-1]
        ax.tricontour(pts[:,0],pts[:,1],tri,full,levels=levels,colors='#155d76',linewidths=.85,linestyles='solid')
        ax.set(xlim=(-160,160),ylim=(-104,104),aspect='equal',xlabel='x [mm]',ylabel='y [mm]')
        ax.set_title(title+'\nEnergie mimo železo '+f'{100*share:.1f}'.replace('.',',')+' %')
        ax.grid(False)
    fig.subplots_adjust(left=.06,right=.985,top=.81,bottom=.15,wspace=.18)
    fig.text(.05,.035,'Lineární 2D FEM  ·  stejná norma proudů 0,2 A  ·  jádro 160 × 120 mm  ·  hustota čar je normována zvlášť pro každý obrázek.')
    fig.savefig(OUT/'tok.png',dpi=135)
def waves():
    fig,axes=plt.subplots(2,2,figsize=(12,7.8))
    def data(g,h=1):
        return np.load(OUT/f'{g}-h{h}.npz')['x'][-96:]
    x=data('Yy')
    time=(np.arange(192)+1)/4.8
    for j in range(3):
        axes[0,0].plot(time,np.tile(x[:,j],2),color=colors[j],label='UVW'[j])
    axes[0,0].plot(time,np.tile(x[:,:3].sum(1),2),color='#313e44',label='součet',ls='--',lw=1)
    axes[0,0].set_title('Yy bez N  ·  proudy v přívodech')
    axes[0,0].set_ylabel('i [A]')
    axes[0,0].legend(ncol=4,fontsize=9,loc='upper right')
    axes[0,0].set_ylim(-.73,.93)
    for j,(g,col,lab) in enumerate([('Yy',None,'Yy · součet přívodů'),('YNy',None,'YNy · proud N'),('Yd',6,'Yd · proud v d')]):
        a=data(g)
        v=a[:,col] if col else a[:,:3].sum(1)
        axes[0,1].plot(time,np.tile(v,2)*1000,color=colors[j],label=lab)
    axes[0,1].set_title('Střední vodič a uzavřený trojúhelník')
    axes[0,1].set_ylabel('i [mA]')
    axes[0,1].legend(ncol=3,fontsize=8,loc='upper right')
    axes[0,1].set_ylim(-70,95)
    for ax in axes[0]:
        ax.set(xlabel='t [ms]',xlim=(0,40))
    for j,h in enumerate([1,0]):
        a=data('Yy',h)
        axes[1,0].plot(np.r_[a[:,18],a[0,18]],np.r_[a[:,15],a[0,15]],color=colors[j],
                       label=['s hysterezí','bez hystereze'][j])
    axes[1,0].set(xlabel='Hᵧ [A/m]',ylabel='Bᵧ [T]')
    axes[1,0].set_title('Sloupek U  ·  místní smyčka')
    axes[1,0].legend()
    s=np.fft.rfft(x[:,:3],axis=0)*np.sqrt(2)/96
    for j in range(3):
        axes[1,1].bar(np.arange(4)+.24*(j-1),abs(s[[3,5,7,9],j])*1000,.22,color=colors[j],label='UVW'[j])
    axes[1,1].set_xticks(range(4),[3,5,7,9])
    axes[1,1].set(xlabel='Řád časové harmonické μ',ylabel='I [mA]')
    axes[1,1].set_title('Yy  ·  efektivní hodnoty harmonických')
    axes[1,1].legend(ncol=3,fontsize=9)
    fig.suptitle('Třísloupkový transformátor  /  periodický stav při 50 Hz',fontsize=17,weight='bold')
    fig.subplots_adjust(left=.08,right=.975,bottom=.13,top=.885,wspace=.23,hspace=.48)
    fig.text(.06,.025,'Redukovaný 2D FEM, 36 režimů  ·  100 % buzení  ·  jedna perioda zobrazena dvakrát  ·  orientační materiálové parametry')
    fig.savefig(OUT/'proudy.png',dpi=125)
def verify():
    with (OUT/'steady_validation.csv').open('w',newline='') as f:
        out=csv.writer(f)
        out.writerow(['group','relI','relE','relPeak','relPeriod','I3_U_A','I3_V_A','I3_W_A','sumI3_A','loop3_A','sumE23_V'])
        for g in GROUPS:
            y=np.load(Path('tmp')/f'fem-{g}.npz')['x']
            x=np.load(OUT/f'{g}-h1.npz')['x']
            harm=np.fft.rfft(y[-96:,:3],axis=0)[3]*np.sqrt(2)/96
            row=[g,error(x[:,:3],y[:,:3]),error(x[:,12:15],y[:,12:15]),
                 abs(abs(x[:,:3]).max()/abs(y[:,:3]).max()-1),error(y[96:,:3],y[:96,:3]),
                 *abs(harm),*stats(y,96)[-3:]]
            out.writerow(row)
            print(row)
def peaks():
    def load(name):
        with (OUT/name).open() as f:
            return {(r['group'],r['supply'],float(r['level']),int(r['angle'])):float(r['peak_A'])
                    for r in csv.DictReader(f)}
    rom,circuit=load('switching.csv'),load('switching_lumped.csv')
    assert len(rom)==960 and rom.keys()==circuit.keys()
    errors={k:100*abs(circuit[k]/v-1) for k,v in rom.items()}
    with (OUT/'peaks.csv').open('w',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['group','supply','level','angle','ROM_A','circuit_A','abs_diff_percent'])
        for k,v in rom.items(): writer.writerow([*k,v,circuit[k],errors[k]])
    print('median p95 max',np.percentile(list(errors.values()),[50,95,100]))
    print('worst',max(errors,key=errors.get))
    fig,axes=plt.subplots(2,3,figsize=(12,7))
    for ax,g in zip(axes.flat,GROUPS):
        keys=[k for k in rom if k[0]==g]
        x=[rom[k] for k in keys]
        y=[circuit[k] for k in keys]
        lim=max(x+y)*1.05
        ax.plot([0,lim],[0,lim],color='#647684',ls='--',linewidth=1)
        for mode,lab,c in zip(['3f','delayed','2f','1f'],['3f','3f se zpožděním','2f','1f'],colors+['#8342a1']):
            sel=[k for k in keys if k[1]==mode]
            ax.scatter([rom[k] for k in sel],[circuit[k] for k in sel],s=13,color=c,alpha=.72,label=lab)
        ax.set(xlim=(0,lim),ylim=(0,lim))
        p95=np.percentile([errors[k] for k in keys],95)
        ax.set_title(g+'   ·   95. percentil '+f'{p95:.1f}'.replace('.',',')+' %')
    fig.suptitle('Špička přívodního proudu v první periodě  /  960 sepnutí',fontsize=17,weight='bold')
    fig.supylabel('Doladěný obvodový model [A]',fontsize=12)
    fig.supxlabel('Redukovaný FEM [A]',fontsize=12,y=.094)
    fig.subplots_adjust(left=.077,right=.98,bottom=.18,top=.855,wspace=.25,hspace=.41)
    fig.legend(*axes[0,1].get_legend_handles_labels(),loc='lower center',ncol=4,frameon=False,bbox_to_anchor=(.5,.008))
    fig.savefig(OUT/'spicky.png',dpi=120)
def parallel_summary():
    with (OUT/'parallel.csv').open() as f:
        rows=list(csv.DictReader(f))
    data=np.load(OUT/'full_fem_960.npz')['x']
    assert data.shape==(960,80,21) and np.isfinite(data).all()
    assert [int(r['index']) for r in rows]==list(range(len(data)))
    assert len({(r['group'],r['supply'],r['angle'],r['level']) for r in rows})==960
    assert np.allclose(abs(data[:,:,:3]).max(axis=(1,2)),[float(r['FEM_A']) for r in rows])
    assert np.allclose(abs(data[:,:,:3].sum(2)).max(1),[float(r['maxSum_A']) for r in rows])
    assert np.allclose(abs(data[:,:,6]).max(1),[float(r['maxLoop_A']) for r in rows])
    fig,axes=plt.subplots(2,3,figsize=(12,7.3))
    with (OUT/'parallel-summary.csv').open('w',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['group','model','quantity','n','median_pct','p95_pct','max_pct','worst_index'])
        for i,(model,title) in enumerate([('ROM','Redukovaný FEM'),('circuit','Doladěný obvod')]):
            for j,(key,label) in enumerate([('I','průběh proudu'),('E','indukované napětí'),('peak','špička proudu')]):
                ax=axes[i,j]
                metric=model+'_'+key+'_pct'
                values=np.array([float(r[metric]) for r in rows])
                assert np.isfinite(values).all()
                for pos,g in enumerate((*GROUPS,'all')):
                    ids=[k for k,r in enumerate(rows) if g=='all' or r['group']==g]
                    q=values[ids]
                    med,p95,peak=np.percentile(q,[50,95,100])
                    writer.writerow([g,model,key,len(ids),med,p95,peak,ids[q.argmax()]])
                    if g=='all':
                        print(metric,med,p95,peak,ids[q.argmax()])
                        continue
                    ax.plot([pos,pos],[med,peak],color='#92aab5',zorder=1)
                    for v,c,marker,legend in zip([med,p95,peak],colors,['o','s','^'],['medián','95. percentil','maximum']):
                        ax.scatter(pos,v,s=28,color=c,marker=marker,label=legend if not pos else None,zorder=2)
                ax.set_xticks(np.arange(len(GROUPS)),GROUPS)
                ax.set_title(title+'\n'+label)
                ax.set_xlim(-.5,len(GROUPS)-.5)
                ax.set_ylim(bottom=0)
                if j==0: ax.set_ylabel('Relativní odchylka [%]')
                ax.yaxis.set_major_formatter(lambda v,_: f'{v:.4g}'.replace('.',','))
    fig.suptitle('Srovnání s plným 2D FEM  /  960 sepnutí',fontsize=17,weight='bold')
    fig.subplots_adjust(left=.09,right=.98,bottom=.15,top=.835,wspace=.31,hspace=.6)
    fig.legend(*axes[0,0].get_legend_handles_labels(),loc='lower center',ncol=3,frameon=False,bbox_to_anchor=(.5,.047))
    fig.text(.09,.022,'Každý graf má vlastní měřítko. Průběhy všech tří fází jsou porovnány za první periodu při shodném kroku 0,25 ms.')
    fig.savefig(OUT/'parallel.png',dpi=120)

if __name__=='__main__':
    for op in sys.argv[1:]:
        {'field':fieldplot,'waves':waves,'verify':verify,'peaks':peaks,'parallel':parallel_summary}[op]()
