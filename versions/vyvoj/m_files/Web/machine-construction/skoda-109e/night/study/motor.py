"""Blender 4.4, dimensions in metres. Run headless from night/. 
The outer frame is a reconstruction from the ML4550 K/6 workshop photo.
"""
import bpy,bmesh,math,struct,base64,json
from math import sin,cos,pi
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path(__file__).parent
colors={'enamel':'384954','rim':'283337','steel':'a7acaa','bolt':'59646a','black':'151b20','red':'88412c','cast':'727e83','seal':'262622','bright':'ccd0c9','brass':'bca374'}
mats={}
for k,v in colors.items():
 m=bpy.data.materials.new(k)
 m.diffuse_color=[(int(v[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
 mats[k]=m
def xyz(p):return (p[0],-p[2],p[1])
def mesh(label,mat,verts,faces,bevel=0):
 me=bpy.data.meshes.new(label)
 me.from_pydata([xyz(v) for v in verts],[],faces)
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 if bevel:
  edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.41]
  bmesh.ops.bevel(bm,geom=edges,offset=bevel,segments=2,affect='EDGES',clamp_overlap=True)
 for f in bm.faces:f.smooth=True
 for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle()<.6
 bm.to_mesh(me);bm.free();me.update()
 ob=bpy.data.objects.new(label,me);bpy.context.collection.objects.link(ob);me.materials.append(mats[mat]);return ob
def lathe(name,m,profile,n=80,y=0,z=0):
 verts=[(x,y+r*cos(2*pi*i/n),z+r*sin(2*pi*i/n)) for x,r in profile for i in range(n)]
 faces=[]
 for j in range(len(profile)):
  for i in range(n):
   a=j*n;b=(j+1)%len(profile)*n;k=(i+1)%n
   faces.append((a+i,a+k,b+k,b+i))
 return mesh(name,m,verts,faces)
def prism(name,m,x,X,outline,b=0):
 n=len(outline)
 return mesh(name,m,[(a,y,z) for a in [x,X] for y,z in outline],[list(range(n)),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],b)
def box(name,m,x,y,z,w,h,d,b=.002):
 return prism(name,m,x-w/2,x+w/2,[(y+h*a/2,z+d*c/2) for a,c in [(-1,-1),(1,-1),(1,1),(-1,1)]],b)
def stud(x,y,z,r,sign=1,mat='bolt'):
 def disc(m,x0,x1,R,n):
  return prism('Fastener',m,x+sign*x0,x+sign*x1,[(y+R*cos(i*2*pi/n),z+R*sin(i*2*pi/n)) for i in range(n)])
 disc('black',-.001,.002,r*1.52,12)
 disc('cast',.002,.004,r*1.31,12)
 disc(mat,.004,.004+r*.74,r,6)
def arc(r,a,b,n):
 return [(r*cos(a+i*(b-a)/n),r*sin(a+i*(b-a)/n)) for i in range(n+1)]
lathe('Barrel','enamel',[(-.344,.39),(-.344,.399),(-.331,.404),(.329,.404),(.344,.398),(.344,.39)],128)
for s in [-1,1]:
 before=set(bpy.context.scene.objects)
 def ring(name,m,profile):
  return lathe(name,m,[(s*x,r) for x,r in profile],112)
 ring('End casting','rim',[(.318,.291),(.318,.407),(.326,.422),(.356,.422),(.364,.415),(.364,.295)])
 ring('Machined seat','steel',[(.345,.115),(.345,.339),(.365,.339),(.369,.328),(.369,.218),(.376,.206),(.39,.202),(.394,.196),(.394,.115)])
 ring('Bearing cover','red',[(.392,.083),(.392,.191),(.399,.194),(.405,.19),(.405,.105),(.41,.1),(.41,.083)])
 ring('Bearing lip','cast',[(.405,.072),(.405,.099),(.414,.103),(.422,.096),(.422,.072)])
 ring('Seal','black',[(.42,.062),(.42,.088),(.425,.084),(.425,.062)])
 ring('Collar','cast',[(.416,.002),(.416,.075),(.46,.075),(.46,.002)])
 for i in range(24):
  a=i*2*pi/24
  if not 1.49<a<2.56:
   stud(s*.364,.388*cos(a),.388*sin(a),.012,s,'rim')
   lathe('Recess','bolt',[(s*.368,.001),(s*.368,.012),(s*.37,.012),(s*.372,.009),(s*.37,.001)],12,.303*cos(a),.303*sin(a))
  stud(s*.405,.172*cos(a),.172*sin(a),.006,s,'steel')
 # Offset crescent at the lower mounting lug
 prism('Casting rib','rim',s*.347,s*.378,arc(.42,1.47,2.65,28)+arc(.244,2.65,1.47,24),.004)
 for j in range(5):
  a=1.61+j*.22
  stud(s*.379,.355*cos(a),.355*sin(a),.015,s,'black')
 for obj in set(bpy.context.scene.objects)-before: obj['shield']='shieldL' if s<0 else 'shieldR'
 for side in [-1,1]:
  box('Sole','cast',s*.1685,-.284,side*.294,.337,.13,.115,.016)
  box('Base flange','rim',s*.1765,-.353,side*.281,.353,.021,.153,.004)
# Curved screen with recessed open cells and a reinforced lip.
for s in [-1,1]:
 x0,x1=sorted((s*.106,s*.307))
 for side in [-1,1]:
  a,b=(.29,1.29) if side==1 else (-1.29,-.29)
  def band(x,X,r,R,u,v,n,mat):
   prism('Grille',mat,x,X,arc(R,u,v,n)+arc(r,v,u,n))
  band(x0,x1,.405,.407,a,b,28,'black')
  for j in range(23):
   t=a+(b-a)*j/22
   band(x0,x1,.407,.411,t-.005,t+.005,1,'cast')
  for j in range(13):
   x=x0+(x1-x0)*j/12
   band(x-.002,x+.002,.407,.412,a,b,26,'cast')
  for x in [x0,x1]:band(x-.006,x+.006,.403,.416,a,b,32,'enamel')
  for t in [a,b]:band(x0+.006,x1-.006,.403,.415,t-.018,t+.018,2,'enamel')
# Terminal enclosure, mounting rails, gussets and inspection lid.
box('Terminal enclosure','enamel',-.087,.402,0,.368,.171,.29,.012)
box('Lid gasket','black',-.087,.489,0,.38,.008,.304)
box('Folded lid','cast',-.087,.498,0,.389,.012,.311)
for j in range(6):
 x=-.23+.055*j
 box('Terminal plug','bright',x,.445,.148,.037,.036,.012,.006)
for s in [-1,1]:
 prism('Mounting ear','rim',-.324,-.271,[(.06,.39*s),(.37,.382*s),(.449,.289*s),(.449,.163*s),(.283,.148*s)],.009)
 stud(-.269,.378,s*.272,.032)
 box('Suspension bracket','enamel',-.244,.102,s*.433,.147,.48,.099,.009)
 box('Mounting face','steel',-.16,.118,s*.435,.026,.419,.107,.005)
 for y in [-.042,.022,.261,.303]:stud(-.145,y,.434*s,.012)
 box('Cable box','enamel',-.021,.075,s*.412,.119,.201,.066,.007)
 box('Cover','rim',-.021,.075,s*.45,.129,.21,.014,.003)
 for y in [-.007,.152]:
  for x in [-.07,.03]:box('Lid bolt','steel',x,y,s*.461,.011,.011,.01,.002)
box('Connector','cast',.247,.433,.076,.134,.078,.115,.009)
box('Foot','rim',.247,.395,.076,.155,.037,.147,.005)
lathe('Gland','bolt',[(.15,.011),(.15,.024),(.195,.024),(.195,.011)],8,.437,.102)
# Keep flex entirely on the solid central web below the upper junction.
points=[(.163,.437,.102),(.132,.437,.102),(.119,.44,.144),(.086,.435,.194),(.013,.404,.21),(-.022,.348,.268),(-.022,.288,.308),(-.022,.217,.364),(-.022,.174,.412)]
cu=bpy.data.curves.new('Flexible conduit','CURVE');cu.dimensions='3D';cu.resolution_u=8;cu.bevel_depth=.0105;cu.bevel_resolution=3
sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
for pt,v in zip(sp.bezier_points,points):
 pt.co=xyz(v);pt.handle_left_type=pt.handle_right_type='AUTO'
ob=bpy.data.objects.new('Conduit',cu);bpy.context.collection.objects.link(ob);cu.materials.append(mats['black'])
box('Saddle','enamel',-.022,.295,.303,.064,.03,.042,.004)
box('Cable gland','bolt',-.022,.179,.412,.045,.033,.044,.006)
# Pinion with relieved roots, flanks, tip lands and bevelled ends.
gear=[]
for j in range(18):
 for t,r in [(-.5,.092),(-.367,.092),(-.29,.096),(-.204,.111),(-.113,.124),(.113,.124),(.204,.111),(.29,.096),(.367,.092)]:
  a=(j+t)*pi/9;gear.append((r*cos(a),r*sin(a)))
prism('Pinion','steel',.445,.59,gear,.002)
lathe('Pinion boss','bright',[(.588,.001),(.588,.091),(.599,.091),(.604,.084),(.604,.001)])
for i in range(4):stud(.604,.057*cos(i*pi/2+.4),.057*sin(i*pi/2+.4),.014,1,'rim')

bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
groups={};grilles=[];wire=[]
for ob in bpy.context.scene.objects:
 ev=ob.evaluated_get(deps);me=ev.to_mesh();me.calc_loop_triangles()
 if ob.name.startswith('Grille'):grilles.append(BVHTree.FromObject(ob,deps))
 if ob.name=='Conduit':
  wire=[v.co.copy() for v in me.vertices]
  wireTree=BVHTree.FromObject(ob,deps)
 pin=ob.name.startswith('Pinion') or (ob.name.startswith('Fastener') and min(v.co.x for v in me.vertices)>.58)
 key=('gear' if pin else ob.get('shield','lid' if ob.name in ('Folded lid','Lid gasket') else 'body'),me.materials[0].name)
 if ob.name.startswith('Grille'):
  if key[1]=='black':key=('body','screen')
  if key[1]=='cast':key=('body','bars')
 def collect(me,key):
  me.calc_loop_triangles()
  verts,idx=groups.setdefault(key,({},[]))
  for tri in me.loop_triangles:
   for i in tri.loops:
    l=me.loops[i];v=me.vertices[l.vertex_index].co;n=me.corner_normals[i].vector
    row=tuple(round(x*30000) for x in (v.x,v.z,-v.y,n.x,n.z,-n.y))
    idx.append(verts.setdefault(row,len(verts)))
 collect(me,key)
 if not pin and min(v.co.z for v in me.vertices)<-1e-5 and not ob.name.startswith('Collar'):
  if max(v.co.z for v in me.vertices)<0:
   collect(me,('half',key[1]))
  else:
   bm=bmesh.new();bm.from_mesh(me)
   cut=bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.000001,plane_co=(0,0,0),plane_no=(0,0,1),clear_outer=True)
   edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge) and e.is_valid and e.is_boundary]
   if edges:bmesh.ops.triangle_fill(bm,edges=edges,use_beauty=True)
   bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
   half=bpy.data.meshes.new('Section');bm.to_mesh(half);bm.free();half.update()
   collect(half,('half',key[1]))
   bpy.data.meshes.remove(half)
 ev.to_mesh_clear()
distance=min(t.find_nearest(v)[3] for t in grilles for v in wire)
print('WIRE TO GRILLE mm:',distance*1000)
assert distance>.015
hits=sum(len(t.overlap(wireTree)) for t in grilles)
print('WIRE/GRILLE intersecting triangle pairs:',hits)
assert hits==0
def encode(rows):
 return base64.b64encode(rows).decode()
result=[]
for (section,mat),(verts,idx) in groups.items():
 result.append([section,mat,encode(b''.join(struct.pack('<6h',*v) for v in verts)),encode(struct.pack('<%dI'%len(idx),*idx))])
print('Triangles:',sum(len(i)//3 for v,i in groups.values()))
(out/'motorMesh.js').write_text('export const colors='+json.dumps(colors)+'\nexport const mesh='+json.dumps(result)+'\n')

