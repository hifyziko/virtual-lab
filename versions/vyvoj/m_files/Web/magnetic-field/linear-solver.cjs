// Finite-volume magnetostatic system, diagonal-preconditioned conjugate gradients.
module.exports=function solveLinear({N,h,nu,rhs}){const size=N*N;const type='linear';
 const e=new Float64Array(size),w=new Float64Array(size),n=new Float64Array(size),s=new Float64Array(size),diag=new Float64Array(size);
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;const face=l=>2*nu[k]*nu[l]/(nu[k]+nu[l]);e[k]=face(k+1);w[k]=face(k-1);n[k]=face(k+N);s[k]=face(k-N);diag[k]=e[k]+w[k]+n[k]+s[k];}
 function mul(a,out){for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;out[k]=diag[k]*a[k]-e[k]*a[k+1]-w[k]*a[k-1]-n[k]*a[k+N]-s[k]*a[k-N];}}
 const stats=[];const fields=rhs.map((b,index)=>{const x=new Float64Array(size),r=new Float64Array(size),z=new Float64Array(size),p=new Float64Array(size),ap=new Float64Array(size);let rz=0,b2=0;
 for(let k=0;k<size;k++){b[k]*=h*h;r[k]=b[k];z[k]=diag[k]?r[k]/diag[k]:0;p[k]=z[k];rz+=r[k]*z[k];b2+=b[k]*b[k];}
 let iter=0,res=1;for(;iter<5000&&res>1e-8;iter++){mul(p,ap);let pap=0;for(let k=0;k<size;k++)pap+=p[k]*ap[k];const a=rz/pap;let rr=0,next=0;for(let k=0;k<size;k++){x[k]+=a*p[k];r[k]-=a*ap[k];z[k]=diag[k]?r[k]/diag[k]:0;rr+=r[k]*r[k];next+=r[k]*z[k];}res=Math.sqrt(rr/b2);const beta=next/rz;for(let k=0;k<size;k++)p[k]=z[k]+beta*p[k];rz=next;}
 if(res>1e-7)throw Error('Field did not converge: '+type+' '+index+' '+res);stats.push({index,iterations:iter,residual:res});return x;});
return {fields,stats};
};
