const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const collides=(x,z,b,r=.167)=>b.some(([l,h,a,c])=>(x-clamp(x,l,h))**2+(z-clamp(z,a,c))**2<r*r)
