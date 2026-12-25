'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dir = path.resolve(__dirname,'../versions/vyvoj/m_files/menice');
const ConverterModel = require(path.join(dir,'model.js'));
const {simulate} = ConverterModel;
// Exercise the real record window and load variants independently of the UI.
for(const mode of ['six','pwm','unipolar'])for(const load of ['r','rl','motor']){
  for(const refHz of [0,1,50,100]){
    const state=simulate('jednofazovy',{mode,load,refHz,resistance:5,inductance:80,
      depth:80,carrier:500,recordFactor:4,startup:true});
    assert(state.samples.length>1&&Number.isFinite(state.result)&&state.period>0&&
      Number.isFinite(state.period)&&state.samples.every(s=>s.values.every(Number.isFinite)),
      [mode,load,refHz].join(' '));
  }
}
// One complete 1 Hz cycle, including both commutations and the closing sample.
for(const load of ['r','rl','motor']){
  const square=refHz=>simulate('jednofazovy',{mode:'six',load,refHz,periods:2,recordFactor:25,startup:true});
  const cycle=square(1);
  assert.equal(cycle.period,1);
  assert.equal(cycle.samples.length,2401);
  assert.equal(cycle.result,0);
  cycle.samples.forEach(({values},i)=>{
    assert(values.every(Number.isFinite));
    assert.equal(Math.sign(values[3]),i<1200||i===2400?1:-1);
  });
  for(const hz of [0,-5,0.5,'0','1'])assert.deepEqual(square(hz),cycle);
}
const bridge=(refHz,mode='six')=>simulate('jednofazovy',{mode,refHz,load:'rl',startup:true});
for(const hz of [NaN,Infinity,-Infinity,undefined,null,'','abc'])assert.deepEqual(bridge(hz),bridge(50));
for(const hz of [101,1e9,'100'])assert.deepEqual(bridge(hz),bridge(100));
for(const mode of ['pwm','unipolar'])assert.notDeepEqual(bridge(0,mode),bridge(1,mode));
const katex = require(path.join(dir,'../fusion/particles/vendor/katex.js'));
const lessons = vm.runInNewContext(fs.readFileSync(path.join(dir,'lessons.js'),'utf8')+';ConverterLessons');
const pages=fs.readdirSync(dir).filter(name=>name.endsWith('.html')).sort();
const expected=['diody','jednofazovy','pulzni','pwm','stridavy','tyristory'];
assert.deepEqual(Object.keys(lessons).sort(),expected);
assert.deepEqual(pages,expected.map(id=>id+'.html'));
assert.deepEqual(require('../config/project-files.json').webFiles.filter(f=>/^menice\/.*\.html$/.test(f)).sort(),pages.map(f=>'menice/'+f));
const Inverter=require(path.join(dir,'../stridac/model.js'));
const diagram = vm.runInNewContext(fs.readFileSync(path.join(dir,'diagram.js'),'utf8')+';ConverterDiagram',{katex,Inverter,ConverterModel});
const near = (a,b,tolerance) => assert.ok(Math.abs(a-b)<tolerance, a+' vs '+b);
for(const [id,lesson] of Object.entries(lessons)){
  const p=Object.fromEntries(lesson.controls.map(c=>[c.key,c.items?c.items[0][0]:c.value]));
  assert.ok(lesson.theory && lesson.task && lesson.assumptions && (lesson.source || lesson.recording),id);
  if(lesson.formula)katex.renderToString(lesson.formula);
  for(const mode of lesson.controls.find(c=>c.key==='mode')?.items || [[undefined]]){
    const params={...p,mode:mode[0]};
    const result=simulate(id,params);
    assert.ok(result.samples.every(s=>s.values.length===lesson.signals.length && s.values.every((v,k)=>
      Number.isFinite(v)||(['diody','tyristory'].includes(id)&&params.mode!=='star'&&s.state[0]===-1&&k===7&&v===null))),id);
    for(const sample of result.samples.filter((_,i)=>i%61===0)){
      const svg=diagram.draw(id,sample.state,params);
      assert.ok(svg.includes('<path'),id);
      assert.match(svg,/<g class="junction-layer" pointer-events="none">(?:<circle [^>]+\/>)+<\/g>$/,id);
    }
  }
}
for(const mode of ['star','three','single']){
  const state=[0,1], params={mode,load:'r'};
  const ideal=diagram.draw('diody',state,params);
  const withDrop=diagram.draw('diody',state,{...params,diodeDrop:true});
  assert.ok(!ideal.includes('diode-drop-annotation'));
  assert.ok(withDrop.includes('diode-drop-annotation'));
}
const mean = (id,p) => simulate(id,p).result;
for(const duty of [10,25,50,90]) {
  near(mean('pwm',{mode:'fixed',carrier:500,duty}),30*duty/100,.12);
  near(mean('pulzni',{mode:'buck',duty}),24*duty/100,.05);
  const boost=simulate('pulzni',{mode:'boost',duty,load:'r',resistance:10});
  for(const s of boost.samples){
    near(s.metric,400,1e-10);
    near(s.values[3],s.state[0]?0:s.feedback,1e-10);
    near(s.inputL,s.state[0]?24:s.feedback>0?24-s.metric:0,1e-10);
  }
}
for(const controlMode of ['pwm','hyst']){
  for(const load of ['rl','motor']){
    const r=10,l=.005,emf=load==='motor'?80:0;
    const model=simulate('pulzni',{mode:'boost',controlMode,load,emf,resistance:r,inductance:l*1000,
      setpoint:32.05,band:2.01,supply:'drive',periods:2});
    const dt=model.period/(model.samples.length-1);
    for(let n=0;n<model.samples.length-1;n++){
      const s=model.samples[n];
      near(s.metric,400,1e-10);
      near(s.values[3],s.state[0]?0:s.feedback,1e-10);
      near(model.samples[n+1].feedback,Math.max(0,s.feedback+dt*s.inputL/l),1e-8);
    }
  }
}
const ud0=36*Math.sqrt(3)/Math.PI;
for(const angle of [0,45,90,150])near(mean('tyristory',{angle,load:'motor',emf:-24,inductance:100}),ud0*Math.cos(angle*Math.PI/180),.05);
near(mean('diody',{mode:'three'}),2*ud0,.001);
near(mean('diody',{mode:'single'}),48/Math.PI,.001);
for(const supply of ['bench','drive']){
  for(const [mode,drop] of [['star',.7],['three',1.4],['single',1.4]]){
    const params={mode,supply,load:'r',resistance:10};
    const ideal=simulate('diody',params);
    const withDrop=simulate('diody',{...params,diodeDrop:true});
    withDrop.samples.forEach(({values,state},k)=>{
      const expected=Math.max(0,ideal.samples[k].values[3]-drop);
      near(values[3],expected,1e-8);
      near(values[4],expected/10,1e-8);
      if(!expected)assert.deepEqual(state,[-1,-1]);
    });
  }
}
for(const [mode,coefficient] of [['star',3*Math.sqrt(3)/(2*Math.PI)],
                                  ['three',3*Math.sqrt(3)/Math.PI],['single',2/Math.PI]]){
  const p={mode,load:'r',inputVoltage:12,resistance:10};
  const ideal=simulate('diody',p);
  const twice=simulate('diody',{...p,periods:2});
  assert.equal(twice.samples.length,4801);
  near(twice.period,.04,1e-12);
  near(ideal.result,coefficient*Math.SQRT2*p.inputVoltage,2e-5);
  near(twice.result,ideal.result,1e-12);
  near(twice.meanCurrent,ideal.result/p.resistance,1e-12);
  const {upper,lower}=ConverterModel.diodeGroups[mode];
  for(const [numbers,stateIndex] of [[upper,0],[lower,1]]){
    for(const selectedDiode of numbers){
      const m=simulate('diody',{...p,selectedDiode,diodeDrop:true});
      for(const {values,state} of m.samples){
        const [u,i]=values.slice(-2);
        const conducts=state[0]>=0&&state[stateIndex]===numbers.indexOf(selectedDiode);
        near(i,conducts?values[4]:0,1e-12);
        if(conducts)near(u,.7,1e-12);
        else if(state[0]<0&&lower.length)assert.equal(u,null);
        else assert.ok(u<=.7+1e-10);
      }
    }
  }
}
const cutoff=simulate('diody',{mode:'single',load:'r',inputVoltage:.5,diodeDrop:true});
assert.equal(cutoff.result,0);
assert.equal(cutoff.meanCurrent,0);
assert.ok(cutoff.samples.every(s=>s.values.at(-2)===null&&s.values.at(-1)===0));
const diodeLesson=lessons.diody;
// Check controlled commutation, including blocked loads and inversion at the upper stop.
for(const [mode,factor] of [['star',3*Math.sqrt(3)/2],['three',3*Math.sqrt(3)],['single',2]]){
  for(const angle of [0,45,90,120,150,165]){
    const settings={mode,angle,resistance:5,inductance:100};
    const continuous=simulate('tyristory',{...settings,load:'motor',emf:-100});
    near(continuous.result,factor*24/Math.PI*Math.cos(angle*Math.PI/180),.08);
    for(const load of ['r','rl','motor']){
      const m=simulate('tyristory',{...settings,load,emf:30,conductionDrops:true});
      assert(m.samples.every(({values,state})=>values[4]>=0&&values.every((v,k)=>
        Number.isFinite(v)||(v===null&&k===7&&state[0]<0&&mode!=='star'))));
    }
    const ohmic=simulate('tyristory',{...settings,load:'r'});
    if(mode==='single')near(ohmic.result,24/Math.PI*(1+Math.cos(angle*Math.PI/180)),.04);
    else if(angle===165)assert(ohmic.samples.every(s=>s.state[0]===-1&&s.values[4]===0));
  }
}
const limitCases=diodeLesson.controls.filter(c=>['inputVoltage','emf','resistance','inductance'].includes(c.key));
let settingsCases=[{}];
for(const {key,min,max} of limitCases)
  settingsCases=settingsCases.flatMap(settings=>[min,max].map(value=>({...settings,[key]:value})));
for(const {key,items} of diodeLesson.controls.filter(c=>['mode','load'].includes(c.key)))
  settingsCases=settingsCases.flatMap(settings=>items.map(([value])=>({...settings,[key]:value})));
for(const settings of settingsCases){
  for(const conductionDrops of [false,true]){
    const m=simulate('diody',{...settings,conductionDrops});
    for(const {values} of m.samples){
      for(const [k,[,,band]] of diodeLesson.signals.entries()){
        const [low,high]=diodeLesson.axisLimits[band],v=values[k];
        if(v!==null&&!(v>=low&&v<=high))assert.fail(JSON.stringify({settings,k,v,low,high}));
      }
    }
  }
}
near(mean('pwm',{mode:'fixed',supply:'drive',duty:50,carrier:500}),162.5,.01);
near(mean('stridavy',{angle:90,load:'r'}),12,.03);
{
  const rms=samples=>Math.sqrt(samples.reduce((sum,{values})=>sum+values[1]**2,0)/samples.length);
  const p={angle:90,resistance:10,inductance:50};
  const rl=simulate('stridavy',{...p,load:'rl'});
  const samples=rl.samples.slice(0,-1);
  near(rl.result,rms(samples),1e-9);
  assert(rl.result>12.5);
  assert(samples.some(({values:[us,u,i]})=>us<0 && u<0 && i>0));
  const thyristor=simulate('tyristory',{angle:120,load:'r',resistance:10});
  const period=thyristor.samples.slice(0,-1);
  assert(period.some(({values})=>values[4]===0));
  near(thyristor.result,period.reduce((sum,s)=>sum+s.values[3],0)/period.length,1e-10);
  assert(ud0*Math.cos(120*Math.PI/180)<0 && thyristor.result>=0);
  console.log('PASS RL RMS from sampled voltage and interrupted thyristor conduction.',rl.result,thyristor.result);
}

const params={mode:'fixed',load:'motor',duty:30,carrier:500,resistance:10,inductance:25,emf:14};
const pwm=simulate('pwm',params);
const toothCount=m=>m.samples.slice(1).filter((sample,n)=>sample.values[1]<m.samples[n].values[1]-.5).length;
for(const mode of ['fixed','sine']){
  for(const carrier of [250,500,1000]){
    const wave=simulate('pwm',{...params,mode,carrier});
    near(wave.period,.02,1e-8);
    assert.equal(toothCount(wave),carrier*.02);
  }
}
for(const duty of [10,90]){
  const wave=simulate('pwm',{...params,carrier:2000,duty});
  const gates=wave.samples.map(s=>s.values[2]);
  assert.ok(gates.length-1>=40*256);
  assert.equal(gates.slice(1).filter((v,i)=>v>gates[i]).length,40);
  near(wave.result,30*duty/100,30/256);
}
for(const carrier of [2010,20000,99500,100000]){
  for(const mode of ['fixed','sine']){
    const wave=simulate('pwm',{...params,carrier,mode,duty:10,depth:100});
    const samples=wave.samples;
    assert.equal(samples[0].time,0);
    assert.equal(samples.at(-1).time,.02);
    assert.ok(samples.every((s,i)=>s.values.every(Number.isFinite)&&(!i||s.time>=samples[i-1].time)));
    let area=0;
    for(let i=1;i<samples.length;i++)area+=samples[i-1].values[3]*(samples[i].time-samples[i-1].time);
    near(area/.02,wave.result,1e-8);
    if(mode==='fixed'&&carrier===100000){
      near(wave.result,3,1e-8);
      near(samples.find(s=>s.values[2]===0).time,1e-6,1e-13);
      assert.equal(samples.filter((s,i)=>i&&s.values[2]>samples[i-1].values[2]).length,2000);
    }
  }
}
const averageCurrent=series=>series.samples.slice(0,-1).reduce((n,s)=>n+s.values[4],0)/(series.samples.length-1);
near(averageCurrent(pwm),(9-14)/10,.008);
near(averageCurrent(simulate('pwm',{...params,resistance:20})),(9-14)/20,.008);
const ripple=m=>Math.max(...m.samples.map(s=>s.values[4]))-Math.min(...m.samples.map(s=>s.values[4]));
assert.ok(ripple(simulate('pwm',{...params,inductance:75}))<ripple(pwm));
assert.ok(pwm.samples.some(s=>s.state[1]<0));
const compared=simulate('pwm',{...params,supply:'drive',carrier:500,duty:50,emf:100}).samples.slice(0,-1);
for(const [channel,expected] of [[3,162.5],[4,6.25],[5,100],[6,16.25]]){
  const average=compared.reduce((sum,s)=>sum+s.values[channel],0)/compared.length;
  near(average,expected,.001);
}
for(const id of ['diody','tyristory']){
  const m=simulate(id,{mode:'star',load:'motor',emf:24});
  assert.ok(m.samples.every(s=>s.values[4]===0&&s.state[0]===-1));
}
for(const [resistance,inductance,supply] of [[5,2,'bench'],[10,5,'bench'],[40,100,'drive']]){
  const settings={mode:'six',load:'rl',resistance,inductance,supply};
  const wave=simulate('jednofazovy',settings);
  const last=wave.samples.length-1, half=last/2;
  const voltage=30*(supply==='drive'?325/30:1);
  const peak=voltage/resistance*Math.tanh(.005*resistance/(inductance/1000));
  const ohmic=simulate('jednofazovy',{...settings,load:'r'});
  for(const [index,sign] of [[0,1],[half,-1],[last,1]]){
    near(wave.samples[index].values[3],sign*voltage,1e-10);
    near(wave.samples[index].values[4],-sign*peak,1e-10);
    near(ohmic.samples[index].values[4],sign*voltage/resistance,1e-10);
  }
  near(wave.result,0,1e-12);
}

const dropSettings={load:'r',resistance:10,inductance:5,angle:45,carrier:500,duty:50,emf:0};
for(const [id,mode] of [['diody','three'],['tyristory',''],['stridavy',''],['pulzni','buck'],
                       ['pulzni','boost'],['pwm','fixed'],['jednofazovy','six'],['jednofazovy','pwm']]){
  const p={...dropSettings,mode};
  const ideal=simulate(id,p), lossy=simulate(id,{...p,conductionDrops:true});
  assert.ok(lossy.samples.every(s=>s.values.every(Number.isFinite)),id);
  assert.ok(lossy.samples.some((s,j)=>s.values.some((v,k)=>Math.abs(v-ideal.samples[j].values[k])>1e-8)),id);
}
const idealThyristor=simulate('tyristory',{...dropSettings,load:'motor',emf:-24,inductance:100});
const lossyThyristor=simulate('tyristory',{...dropSettings,load:'motor',emf:-24,inductance:100,conductionDrops:true});
near(idealThyristor.result-lossyThyristor.result,.9,1e-8);
const lossyPwm=simulate('pwm',{...dropSettings,mode:'fixed',carrier:100000,conductionDrops:true});
near(lossyPwm.result,15*10/10.1,1e-8);
const lossyBridge=simulate('jednofazovy',{...dropSettings,mode:'six',conductionDrops:true});
near(lossyBridge.samples[0].values[4],30/10.2,1e-12);
near(lossyBridge.samples[0].values[3],10*lossyBridge.samples[0].values[4],1e-12);
console.log('PASS converter lessons, circuit states, PWM, rectifier mean voltages, AC RMS and input power.');

for(const level of [-80,0,80]){
  const r=simulate('pwm',{mode:'bridge',wave:'constant',level,carrier:500,load:'r'});
  near(r.result,30*level/100,.18);
}
const triangle=simulate('pwm',{mode:'bridge',wave:'triangle',depth:80,carrier:500,load:'r'});
near(triangle.samples[(triangle.samples.length-1)/8].values[0],.7,1e-8);

{
  const parameters={mode:'pwm',supply:'drive',carrier:500,depth:70,load:'rl',resistance:12,inductance:8,periods:2,conductionDrops:true};
  const probes=ConverterModel.componentVoltages('jednofazovy');
  const model=simulate('jednofazovy',parameters);
  for(const sample of model.samples.filter((_,k)=>k%53===0)){
    const read=symbol=>probes.find(p=>p.symbol===symbol).read(sample,parameters);
    assert(Math.abs(read('u_R')+read('u_L')-sample.values[3])<1e-8);
    assert(Math.abs(read('u_{V1}')+read('u_{V4}')-read('U_d'))<1e-8);
    assert.equal(read('u_{D1}'),-read('u_{V1}'));
  }
  for(const id of ['diody','tyristory','pwm','pulzni','jednofazovy','stridavy']){
    const p={...parameters,mode:({pulzni:'boost',diody:'three',pwm:'bridge'})[id]??parameters.mode,view:'overview'};
    const m=simulate(id,p), channels=ConverterModel.componentVoltages(id).filter(c=>c.available(p));
    for(const n of [0,Math.floor(m.samples.length/3),m.samples.length-1]){
      const sample=m.samples[n],t=sample.time??m.period*n/(m.samples.length-1);
      for(const channel of channels)assert(Number.isFinite(channel.read(sample,p,t)),id+' '+channel.symbol);
    }
  }
  console.log('PASS component voltage channels, R-L sum, bridge rail sum and antiparallel polarity.');
}
for(const mode of ['pwm','unipolar']){
  const options={mode,refHz:37,afterHz:12,depth:84,afterDepth:46,frequencyStep:true,stepMs:31,recordFactor:4,carrier:800,load:'rl',startup:true};
  const {period,samples}=simulate('jednofazovy',options);
  for(const time of [.019,.031,.047]){
    const index=Math.round(time/period*(samples.length-1));
    const t=index*period/(samples.length-1);
    const phase=2*Math.PI*(37*Math.min(t,.031)+12*Math.max(0,t-.031));
    near(samples[index].values[0],.5+.5*(t>=.031?.46:.84)*Math.sin(phase),1e-8);
  }
}
