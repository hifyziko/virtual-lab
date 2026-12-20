# Run explicitly in AEDT 2024 R2 IronPython. Fresh non-graphical session.
import sys,os,traceback,math,tempfile
ROOT=os.getenv('ANSYSEM_ROOT242',r'C:\Program Files\AnsysEM\v242\Win64')
sys.path.extend([ROOT,os.path.join(ROOT,'PythonFiles','DesktopPlugin')])
import ScriptEnv
base=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../../../../tmp'))
out=tempfile.mkdtemp(prefix='maxwell-verify-',dir=base)
def log(s):
    with open(os.path.join(out,'run.log'),'a') as f:f.write(str(s)+'\n')
    print(s)
def solve(mag):
    name=('AxialMagnet' if mag else 'CircularCapacitor')+'_'+out[-6:]
    mode='Magnetostatic' if mag else 'Electrostatic'
    p=oDesktop.NewProject()
    p.SaveAs(os.path.join(out,name+'.aedt'),True)
    p.InsertDesign('Maxwell 2D',name,mode,'')
    d=p.SetActiveDesign(name)
    d.SetSolutionType(mode,'about Z')
    ed=d.SetActiveEditor('3D Modeler')
    ed.SetModelUnits(['NAME:Units Parameter','Units:=','mm','Rescale:=',False])
    def rect(label,r,z,dr,dz,mat):
        ed.CreateRectangle(['NAME:RectangleParameters','IsCovered:=',True,'XStart:=',str(r)+'mm','YStart:=','0mm','ZStart:=',str(z)+'mm','Width:=',str(dz)+'mm','Height:=',str(dr)+'mm','WhichAxis:=','Y'],['NAME:Attributes','Name:=',label,'Flags:=','','Color:=','(126 164 203)','Transparency:=',0,'PartCoordinateSystem:=','Global','MaterialValue:=','"'+mat+'"','SolveInside:=',mat!='copper'])
        xyz=[list(map(float,ed.GetVertexPosition(int(v)))) for v in ed.GetVertexIDsFromObject(label)]
        log((label,xyz))
        assert abs(max(v[0] for v in xyz)-r-dr)<1e-5 and abs(max(v[2] for v in xyz)-z-dz)<1e-5
    bc=d.GetModule('BoundarySetup')
    if mag:
        p.GetDefinitionManager().AddMaterial(['NAME:UniformMagnet','CoordinateSystemType:=','Cartesian','BulkOrSurfaceType:=',1,['NAME:PhysicsTypes','set:=',['Electromagnetic']],'permeability:=','1','conductivity:=','0',['NAME:magnetic_coercivity','property_type:=','VectorProperty','Magnitude:=','-16800A_per_meter','DirComp1:=','0','DirComp2:=','0','DirComp3:=','1']])
        rect('Magnet',0,-30,13.5,60,'UniformMagnet')
        objects=['Magnet']
    else:
        rect('Upper',0,12.3,34.5,2.4,'copper')
        rect('Lower',0,-14.7,34.5,2.4,'copper')
        objects=['Upper','Lower']
    def subtract(blank,parts):
        ed.Subtract(['NAME:Selections','Blank Parts:=',blank,'Tool Parts:=',','.join(parts)],['NAME:SubtractParameters','KeepOriginals:=',True])
    rect('NearAir',0,-125,100,250,'vacuum')
    subtract('NearAir',objects)
    rect('Air',0,-600,600,1200,'vacuum')
    subtract('Air',objects+['NearAir'])
    edges=[]
    for edge in ed.GetEdgeIDsFromObject('Air'):
        verts=[list(map(float,ed.GetVertexPosition(int(v)))) for v in ed.GetVertexIDsFromEdge(int(edge))]
        if all(v[0]>599 for v in verts) or all(v[2]>599 for v in verts) or all(v[2]<-599 for v in verts):edges.append(int(edge))
    log(edges)
    if mag:bc.AssignVectorPotential(['NAME:Far','Edges:=',edges,'Value:=','0'])
    else:
        for i,obj in enumerate(objects):bc.AssignVoltage(['NAME:V'+obj,'Objects:=',[obj],'Value:=',('-0.5V' if i==0 else '0.5V')])
        bc.AssignVoltage(['NAME:Far','Edges:=',edges,'Value:=','0V'])
    mesh=d.GetModule('MeshSetup')
    mesh.AssignLengthOp(['NAME:Mesh','RefineInside:=',True,'Enabled:=',True,'Objects:=',['NearAir']+(['Magnet'] if mag else []),'RestrictElem:=',False,'NumMaxElem:=','100000','RestrictLength:=',True,'MaxLength:=','1.2mm'])
    d.GetModule('AnalysisSetup').InsertSetup(mode,['NAME:Check','Enabled:=',True,'MaximumPasses:=',10,'MinimumPasses:=',3,'MinimumConvergedPasses:=',2,'PercentRefinement:=',25,'PercentError:=',.05,'SolveFieldOnly:=',True])
    p.Save()
    if not mag:
        project=open(os.path.join(out,name+'.aedt'),'rb').read()
        if "Value='0.5V'" not in project or "Value='-0.5V'" not in project:raise ValueError('Check voltage assignment')
    log('Analyzing '+name)
    d.Analyze('Check');p.Save()
    log(list(oDesktop.GetMessages(name,name,0))[-8:])
    f=d.GetModule('FieldsReporter')
    pts=os.path.join(out,name+'.pts')
    with open(pts,'w') as stream:
        for z in ([0,40,50,69,85,100] if mag else [0,6,10]):
            for i in range(401):
                stream.write('%.10g 0 %.10g\n'%((.00001 if i==0 else i*.0002),z*.001))
    f.CalcStack('clear');f.EnterQty('B' if mag else 'E')
    f.ExportToFile(os.path.join(out,name+'.fld'),pts,'Check : LastAdaptive',[],['NAME:ExportOption','IncludePtInOutput:=',True,'RefCSName:=','Global','PtInSI:=',True,'FieldInRefCS:=',False])
    log('Exported '+name)
    oDesktop.CloseProject(name)
log(out)
ScriptEnv.Initialize('Ansoft.ElectronicsDesktop.2024.2')
prior=oDesktop.GetActiveProject()
active=prior.GetName() if prior else None

try:
    log(oDesktop.GetVersion())
    for mag in ([False] if 'capacitor' in sys.argv else [True,False]):
        try: solve(mag)
        except:
            log(traceback.format_exc())
            log(list(oDesktop.GetMessages('','',0))[-8:])
finally:
    if active and active in list(oDesktop.GetProjectList()):oDesktop.SetActiveProject(active)
    ScriptEnv.Release()

