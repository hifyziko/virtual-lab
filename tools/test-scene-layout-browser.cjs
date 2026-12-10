// Optional rendered regression. Run against the stable build with PLAYWRIGHT_MODULE set.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const entry = pathToFileURL(path.resolve(__dirname, '../versions/aktualni/web/index.html')).href;
const cases = [
  ['mag03-hysterezni-ztraty', '#phase', '#phase'],
  ['em01-indukovane-napeti', '#phase', '#amp'],
  ['mag04-virive-proudy', '#frequency', '#compChart'],
  ['tr02-magnetizacni', '#phase', '#phase'],
  ['01-drazky', '#pitch', '#angle'],
  ['07-vinuti', '#time', '#time'],
  ['08-vozidla', '#time', '#time'],
  ['fu11-rekonexe', '#timeline', '#timeline'],
  ['em11-pwm', '#slow', '#cursor'],
];

async function findControl(page, selector) {
  for (const frame of page.frames()) {
    const input = frame.locator(selector).first();
    if (await input.isVisible()) return {frame, input};
  }
  throw Error('Missing visible control ' + selector + ' in ' + page.url());
}

async function measure(page, id, selector, target) {
  await page.goto(entry + '#' + id);
  await page.waitForFunction(() => !document.querySelector('#app .lab-loading, #app .fusion-module-loading'));
  await page.waitForFunction(s => {
    const docs = [document, ...Array.from(document.querySelectorAll('iframe'), f => f.contentDocument).filter(Boolean)];
    return docs.some(d => d.querySelector(s)?.getBoundingClientRect().width > 0);
  }, selector);
  const {frame, input} = await findControl(page, selector);
  await frame.evaluate(() => document.fonts.ready.then(() => true));
  const result = await input.evaluate(async (control, targetSelector) => {
    const element = document.querySelector(targetSelector);
    const box = () => {
      const {x,y,width,height} = element.getBoundingClientRect();
      return [x,y,width,height];
    };
    const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const original = control.value;
    const set = value => {
      control.value = value;
      control.dispatchEvent(new Event('input', {bubbles:true}));
    };
    try {
      set(control.min);
      await settle();
      const before = box();
      set(control.max);
      await settle();
      return [before, box()];
    } finally { set(original); }
  }, target);
  let hostScale = 1;
  for (let f = frame; f.parentFrame(); f = f.parentFrame()) {
    const host = await f.frameElement();
    hostScale *= await host.evaluate(e => e.getBoundingClientRect().width / e.offsetWidth);
  }
  const [a,b] = result;
  assert(a[2] > 0 && a[3] > 0 && b[2] > 0 && b[3] > 0, id + ' collapsed ' + target);
  const delta = Math.max(...a.map((v,i) => Math.abs(v-b[i]))) * hostScale;
  assert(delta < 2, id + ' ' + target + ' moved ' + delta.toFixed(2) + ' screen CSS pixels');
}

async function verifyInitialDiodeSignals(root){
  const traces=root.locator('#plot .trace');
  await traces.first().waitFor();
  assert.equal(await traces.count(),5);
}

async function verifyConverterScope(page){
  let referenceFont;
  for(const name of ['diody','tyristory','pwm','pulzni','jednofazovy','stridac','stridavy','kmitocet','aktivni']){
    const threePhase=name==='stridac';
    await page.goto(new URL(threePhase?'stridac/index.html':'menice/'+name+'.html',entry).href);
    if(name==='diody')await verifyInitialDiodeSignals(page);
    const dots=page.locator('.curve-marker'),dot=dots.first();
    await dot.waitFor({state:'visible'});
    if(threePhase){
      assert.equal(await page.locator('input[data-channel^="transistorUpperV"],input[data-channel^="transistorLowerV"]').count(),6);
      assert.equal(await page.locator('input[data-channel^="diodeUpperV"],input[data-channel^="diodeLowerV"]').count(),0);
      const collisions=await page.locator('#circuit').evaluate(async svg=>{
        await document.fonts.ready;
        const scale=svg.getScreenCTM().a;
        const voltageArrows=svg.querySelectorAll('.transistor-voltage .reference-arrow');
        if(voltageArrows.length!==6)return ['Incomplete transistor bridge'];
        for(const [index,arrow] of Array.from(voltageArrows).entries()){
          const key=String(Math.floor(index/2))+String(index%2);
          const edge=arrow.getBoundingClientRect().right+scale;
          const symbol=svg.querySelector('[data-transistor-symbol="'+key+'"]');
          const number=[[1,4],[3,6],[5,2]][Math.floor(index/2)][index%2];
          const label=Array.from(svg.querySelectorAll('foreignObject')).find(el=>el.textContent.replace(/[^A-Z0-9]/g,'')==='V'+number && el.textContent.trim().startsWith('V'));
          if(!label)return ['Missing label V'+number];
          for(const glyph of label.querySelectorAll('.katex-html span:not(:has(span))')){
            if(!glyph.textContent.trim())continue;
            const r=glyph.getBoundingClientRect();
            for(const path of symbol.querySelectorAll('path')){
              const p=path.getBoundingClientRect(),gap=4*scale;
              if(r.right+gap>p.left&&r.left-gap<p.right&&r.bottom+gap>p.top&&r.top-gap<p.bottom)return ['Label touches transistor V'+number];
            }
          }
          // The permanent drawing includes the gate lead, even for an inactive switch.
          if(symbol.getBoundingClientRect().left-2*scale-edge<5*scale)return ['Insufficient clearance at transistor '+key];
        }
        const arrows=Array.from(svg.querySelectorAll('.transistor-voltage > path,.reference-arrow path,[id^="direction"] path'),e=>e.getBoundingClientRect()).filter(r=>r.height>0);
        const labels=svg.querySelectorAll('foreignObject .katex-html span:not(:has(span))');
        return Array.from(labels).filter(el=>{
          if(!el.textContent.trim())return false;
          const r=el.getBoundingClientRect();
          return arrows.some(a=>r.left<a.right+.6&&r.right>a.left-.6&&r.top<a.bottom+.6&&r.bottom>a.top-.6);
        }).map(el=>el.closest('foreignObject').textContent);
      });
      assert.deepEqual(collisions,[],'Three-phase circuit labels touch an arrow');
    }
    const rows=await page.locator('.switching-row-label').evaluateAll(labels=>labels.map(el=>{
      const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};
    }));
    for(const [i,a] of rows.entries())for(const b of rows.slice(i+1))
      assert(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'Switching diagram labels overlap');
    const font=await page.locator('#scopeZero').evaluate(el=>{
      const scale=Number(getComputedStyle(el).getPropertyValue('--lesson-ui-scale'))||1;
      return parseFloat(getComputedStyle(el).fontSize)*scale;
    });
    referenceFont??=font;
    assert(Math.abs(font-referenceFont)<.5,'Reference font mismatch');
    const bands=page.locator(threePhase?'#graph rect.graticule':'#plot .graticule');
    const segments=await page.locator(threePhase?'#marker path':'#marker').getAttribute('d');
    const stripHeight=await page.locator('.conduction-strip').evaluateAll(nodes=>nodes[0]?.dataset.height);
    const expected=(stripHeight?'M0 0v'+stripHeight:'')+await bands.evaluateAll(nodes=>nodes.map(el=>'M0 '+el.getAttribute('y')+'v'+el.getAttribute('height')).join(''));
    assert.equal(segments,expected,'Cursor must stop at every plot border');
    const before=await dot.getAttribute('cx');
    await page.locator('#cursor').fill('600');
    assert.notEqual(await dot.getAttribute('cx'),before);
    const x=await dot.getAttribute('cx');
    await page.locator('#play').click();
    await page.waitForFunction(value=>document.querySelector('.curve-marker').getAttribute('cx')!==value,x);
    await page.locator('#play').click();
    const previousCount=await dots.count();
    await page.locator(threePhase?'#channels summary':'#channelMenu summary').click();
    await page.locator(threePhase?'#channelList input:checked:not(:disabled)':'#signals input:checked:not(:disabled)').first().uncheck();
    assert.equal(await dots.count(),previousCount-1);
    await page.locator('#closeChannels').click();
    await page.locator('#scopeFixed').click();
    await page.locator('#scopeScale').click();
    await page.selectOption('#scopeZero','center');
    for(const select of await page.locator('select:visible:enabled').all()){
      const id=await select.getAttribute('id');
      await select.click();
      const option=select.locator('option').first();
      await option.waitFor({state:'visible'});
      assert.equal(await option.evaluate(el=>getComputedStyle(el).fontSize),'20px',name+' '+id);
      const textHeight=await option.evaluate(el=>{
        const range=document.createRange();range.selectNodeContents(el);
        return range.getBoundingClientRect().height;
      });
      assert(textHeight>=19,'Opened '+id+' text too small: '+textHeight);
      assert((await option.boundingBox()).height>=32,'Opened '+id+' row too small');
      await select.locator('option:checked').click();
    }
    if(name==='kmitocet'){
      assert.equal(await page.inputValue('#bridgeView'),'flow');
      for(const [view,param,value,key] of [['flow','linkC','2200','1'],['scalar','freq','40','amplitude']]){
        await page.selectOption('#bridgeView',view);
        const reading=page.locator('#diagram [data-value="'+key+'"]');
        const prior=await reading.textContent();
        await page.locator('#'+param).fill(value);
        assert.notEqual(await reading.textContent(),prior);
        assert.equal(await page.locator('#diagram image').count(),0);
      }
    }
    if(name==='aktivni'){
      await page.selectOption('#bridgeView','control');
      assert.equal(await page.locator('#diagram image').count(),0);
      const vector=page.locator('[data-vector-tip]');
      await page.locator('#cursor').fill('900');
      const original=await vector.getAttribute('cx');
      await page.locator('#cursor').fill('950');
      assert.notEqual(await vector.getAttribute('cx'),original);
      const d=page.locator('[data-regulator="d"]'),initial=await d.boundingBox();
      for(const [block,key,value] of [['d','dStep','2'],['q','qStep','-8'],['voltage','voltageStep','70']]){
        await page.locator('[data-regulator="'+block+'"]').click();
        const dialog=page.locator('#regulatorDialog');
        await dialog.locator('input').first().fill(value);
        assert.equal(await page.inputValue('#'+key),value);
        await dialog.getByRole('button',{name:'Zavřít'}).click();
        const box=await d.boundingBox();
        assert(Math.abs(box.x-initial.x)<2&&Math.abs(box.y-initial.y)<2,'Regulator moved after a setting changed');
      }
    }
    if(name==='pwm'){
      for(const shape of ['constant','triangle','sine'])await page.selectOption('#wave',shape);
      await page.locator('#scopeScale').click();
      await page.selectOption('#scopeZero','center');
    }
  }
}

async function verifyConverterTheory(page){
  const cases=[
    ['em08-stridac','plovoucí uzel'],['em09-diody','uzlové spojení'],
    ['em10-tyristory','přerušovaném vedení'],['em11-pwm','kladnou polaritou'],
    ['em12-pulzni','dvouhodnotovém řízení'],['em13-jednofazovy','20 ms'],['em14-stridavy','tepelný výkon']
  ];
  for(const [route,needle] of cases){
    await page.goto(entry+'#'+route);
    const frame=page.frameLocator('iframe').last(),inverter=route.startsWith('em08');
    if(route==='em09-diody')await verifyInitialDiodeSignals(frame);
    await frame.locator('.curve-marker').first().waitFor();
    const chart=frame.locator(inverter?'#graph':'#plot');
    const paths=()=>chart.evaluate(el=>Array.from(el.querySelectorAll('path')).map(p=>p.getAttribute('d')));
    const before=await paths();
    await frame.locator(inverter?'#help':'#guide').click();
    const guide=frame.locator('dialog[open]');
    await guide.waitFor();assert((await guide.innerText()).includes(needle),route+' theory text');
    assert(await guide.locator('.katex').count()>0);assert.equal(await guide.locator('.katex-error').count(),0);
    await guide.press('Escape');
    assert.deepEqual(await paths(),before,route+' waveforms changed while viewing theory');
    if(route==='em09-diody'||route==='em11-pwm'){
      await frame.locator('input[name="load"][value="r"]').check();
      const diode=route==='em09-diody';
      if(diode){
        await frame.locator('#mode').selectOption('three');
        await frame.locator('#inputVoltage').fill('230');
      }else{
        await frame.locator('#wave').selectOption('step');
        await frame.locator('#carrier').fill('500');
        await frame.locator('#level').fill('50');
        await frame.locator('#levelAfter').fill('50');
      }
      const displayed=(await frame.locator('#readings').textContent()).replace(/\s/g,'');
      assert(displayed.includes(diode?'537,99':'162,5'),route+' '+displayed);
      console.log('PASS approved readout',route,displayed);
    }
    console.log('PASS hub theory',route,page.viewportSize().width);
  }
}

async function verifyTeachingControls(page){
  let reference;
  for(const [id,name] of [['em09','diody'],['em15','kmitocet'],['em16','aktivni']]){
    const embedded=name==='diody';
    await page.goto(embedded?entry+'#'+id+'-'+name:new URL('menice/'+name+'.html',entry).href);
    const f=embedded?page.frameLocator('iframe').last():page, svg=f.locator('#diagram');
    if(embedded)await verifyInitialDiodeSignals(f);
    await f.locator('.curve-marker').first().waitFor();
    const measure=()=>svg.evaluate(el=>{
      const d=el.ownerDocument;
      const boxes=['.circuit','.scope','#diagram','#plot'].map(s=>{
        const {x,y,width,height}=d.querySelector(s).getBoundingClientRect();
        return [x,y,width,height].map(Math.round);
      });
      const bands=[...d.querySelectorAll('#plot .graticule')].map(g=>g.getBoundingClientRect());
      const first=bands[0],last=bands.at(-1);
      boxes.push([first.x,first.y,first.width,last.bottom-first.top].map(Math.round));
      return boxes;
    });
    let maxShift=0;
    const stable=(a,b)=>a.forEach((box,i)=>box.forEach((v,j)=>{
      maxShift=Math.max(maxShift,Math.abs(v-b[i][j]));
      assert(maxShift<=2,'Layout moved '+JSON.stringify({name,a,b}));
    }));
    const menu=f.locator('#scopeZero');await menu.click();
    const typography=await menu.locator('option').first().evaluate(el=>{
      const d=el.ownerDocument;
      return [getComputedStyle(el).fontSize,el.getBoundingClientRect().height,...['.plotLegend','.axis'].map(s=>getComputedStyle(d.querySelector(s)).fontSize),getComputedStyle(d.querySelector('#readings')||d.querySelector('.native-reading')).fontSize];
    });
    await menu.locator('option:checked').click();
    reference??=typography;
    assert.deepEqual(typography,reference);
    const checkPlot=async()=>{
      const state=await svg.evaluate(el=>{
        const d=el.ownerDocument,all=s=>Array.from(d.querySelectorAll(s));
        return {curves:all('#plot .trace').map(x=>x.getAttribute('stroke')),markers:all('.curve-marker').map(x=>x.getAttribute('fill')),
          cursor:d.querySelector('#marker').getAttribute('d'),expected:(d.querySelector('.conduction-strip')?'M0 0v'+d.querySelector('.conduction-strip').dataset.height:'')+all('#plot .graticule').map(x=>'M0 '+x.getAttribute('y')+'v'+x.getAttribute('height')).join(''),
          nodes:[...el.querySelectorAll('.junction-layer')].every(x=>!x.nextElementSibling)};
      });
      assert.deepEqual(state.curves,state.markers);assert.equal(state.cursor,state.expected);assert(state.nodes);
    };
    const baseline=await measure();await checkPlot();
    console.log(page.viewportSize().width,id,JSON.stringify({typography,baseline}));
    if(id==='em09'){
      for(const topology of ['star','three','single']){
        await f.locator('#mode').selectOption(topology);
        const picker=f.locator('#selectedDiode');
        const options=await picker.locator('option').evaluateAll(nodes=>nodes.map(el=>el.value));
        for(const number of options){
          await picker.evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('change'));},number);
          const probe=svg.locator('.diode-voltage-polarity');
          assert.equal(await probe.count(),options.length);
          assert((await probe.allTextContents()).some(label=>label.includes(number)));
          const overlaps=await svg.evaluate(el=>{
            const boxes=Array.from(el.querySelectorAll('foreignObject .katex-html .base'),e=>e.getBoundingClientRect());
            return boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
          });
          assert(!overlaps,'Diode labels overlap in '+topology+' for V'+number);
        }
      }
      continue;
    }
    const reading=k=>svg.locator('[data-value="'+k+'"]').first().textContent();
    // Observe intermediate paints as well as settled geometry.
    const startFrames=()=>svg.evaluate(el=>{
      const d=el.ownerDocument,selectors=['.circuit','.scope','#diagram','#plot'];
      function boxes(){
        const rects=selectors.map(s=>d.querySelector(s).getBoundingClientRect());
        const bands=[...d.querySelectorAll('#plot .graticule')].map(g=>g.getBoundingClientRect());
        const a=bands[0],b=bands.at(-1);
        return [...rects.map(r=>[r.x,r.y,r.width,r.height]),[a.x,a.y,a.width,b.bottom-a.top]].flat();
      }
      const base=boxes(),state={frames:0,peak:0};
      function sample(){
        boxes().forEach((v,i)=>state.peak=Math.max(state.peak,Math.abs(v-base[i])));
        state.frames++;state.handle=requestAnimationFrame(sample);
      }
      el.frameAudit=state;sample();
    });
    const stopFrames=async(action)=>{
      const sample=await svg.evaluate(async el=>{
        await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
        const {frames,peak,handle}=el.frameAudit;cancelAnimationFrame(handle);delete el.frameAudit;
        return {frames,peak};
      });
      console.log(id,action,sample);assert(sample.frames>=2 && sample.peak<=2);
    };
    const capture=async(step,key)=>{
      if(!process.env.HIFYZIKO_CAPTURE_CONTROLS || page.viewportSize().width!==1536)return;
      await svg.locator('[data-edit="'+key+'"]').first().click();
      await f.locator('main').screenshot({path:path.resolve('tmp',id+'-'+step+'.png')});
      await f.locator('.component-editor input').press('Escape');
    };
    const set=async(key,value)=>{
      const old=await measure(),btn=svg.locator('[data-edit="'+key+'"]').first();
      const bounds=await svg.boundingBox(),hit=await btn.boundingBox();
      assert(hit.x>=bounds.x && hit.x+hit.width<=bounds.x+bounds.width,key+' clipped');
      await btn.click();await f.locator('.component-editor input').press('Escape');
      await btn.focus();await btn.press('Enter');
      const input=f.locator('.component-editor input');await input.press('ArrowRight');await input.fill(String(value));
      assert.equal(await f.locator('#'+key).inputValue(),String(value));
      await input.press('Escape');stable(old,await measure());await checkPlot();
    };
    const view=async v=>{
      await startFrames();await f.locator('#bridgeView').selectOption(v);
      await stopFrames('view '+v);stable(baseline,await measure());await checkPlot();
    };
    const trace=()=>f.locator('.trace').evaluateAll(a=>a.map(p=>p.getAttribute('d')).join(''));
    const pair=async(key,a,b,k)=>{
      await set(key,a);const before=await reading(k),path=await trace();
      const audit=key==='linkR'||key==='loadPower';
      if(audit){await capture('pred',key);await startFrames();}
      await set(key,b);const after=await reading(k);
      if(audit){await stopFrames(key);await capture('po',key);}
      assert.notEqual(before,after,key+' reading');assert.notEqual(await trace(),path,key+' graph');
      console.log(id,key,a,b,before,after);
    };
    if(id==='em15'){
      const rippleText=()=>f.locator('#readings').textContent();
      await pair('linkL',2,60,'5');await pair('linkR',20,40,'5');await set('linkR',20);
      const ripple=()=>svg.evaluate(el=>{
        const input=el.ownerDocument.querySelector('#cursor'),out=el.querySelector('[data-value="1"]');
        let lo=Infinity,hi=-Infinity;
        for(let i=0;i<=400;i+=2){input.value=i;input.dispatchEvent(new Event('input'));const v=parseFloat(out.textContent.replace(',','.'));lo=Math.min(lo,v);hi=Math.max(hi,v);}
        return hi-lo;
      });
      await set('linkC',100);const low=await ripple(),lowDisplay=await rippleText();await set('linkC',2200);const high=await ripple();console.log(id,lowDisplay,await rippleText());
      console.log(id,'C ripple',low,high);assert(Math.abs(low-66.1)<1&&Math.abs(high-12.3)<1);
      await view('scalar');await pair('freq',5,30,'amplitude');await set('freq',5);
      await pair('boost',5,25,'amplitude');await set('freq',70);await pair('ceiling',50,100,'amplitude');
      await set('freq',5);
      const amplitudes=[];
      for(const mode of ['fixed','vf','boosted']){
        await f.locator('#mode').selectOption(mode);amplitudes.push(await reading('amplitude'));await checkPlot();
      }
      assert.equal(new Set(amplitudes).size,3);console.log(id,'5 Hz fixed, U/f, boost',amplitudes);

      await view('overview');await view('flow');
    }else{
      await f.locator('#cursor').fill('850');
      await f.locator('#bridgeView').selectOption('power');
      const beforeToggle=await measure();
      await f.locator('#showSwitching').check();
      stable(beforeToggle,await measure());
      await f.locator('#fastHz').selectOption('2000');
      for(const [offset,upper,volts] of [[125,'1','350 V'],[126,'0','-350 V']]){
        await f.locator('#fastUs').fill(String(offset));
        const state=f.locator('#fastState tbody tr').first();
        assert.equal(await state.locator('td').nth(2).innerText(),volts);
        assert.equal(await f.locator('[data-current-path="a"]').getAttribute('data-device'),upper==='1'?'upper-transistor':'lower-diode');
        assert.equal(await f.locator('[data-pwm-switch="aH"]').getAttribute('data-on'),upper);
        assert.equal(await f.locator('[data-pwm-switch="aL"]').getAttribute('data-on'),upper==='1'?'0':'1');
      }
      await f.locator('#showSwitching').uncheck();
      assert.equal(await f.locator('[data-current-path]').count(),0);
      stable(beforeToggle,await measure());
      assert.equal(await f.locator('#fastUs').inputValue(),'126');
      await pair('gridL',1,6,'3');await pair('loadPower',600,3000,'3');
      await view('control');
      const block=async(key,index,value)=>{
        const old=await measure(),button=svg.locator('[data-regulator="'+key+'"]');
        await button.focus();await button.press('Enter');
        const dialog=f.locator('#regulatorDialog');
        await dialog.locator('input').nth(index).fill(String(value));
        await dialog.getByRole('button').click();
        stable(old,await measure());await checkPlot();
      };
      for(const [k,i,a,b,r] of [['q',0,-8,8,'8'],['d',0,-2,2,'6'],['d',1,1,12,'6'],['voltage',0,20,70,'0']]){
        await block(k,i,a);const x=await reading(r),path=await trace();await block(k,i,b);const y=await reading(r);
        assert.notEqual(x,y);assert.notEqual(path,await trace());console.log(id,k,i,a,b,x,y);
      }
      await f.locator('#cursor').fill('1500');
      await block('voltage',0,20);const lower=await reading('1');
      await block('voltage',0,70);console.log(id,'Udc at 150 ms',lower,await reading('1'));
      await view('power');await pair('busC',2200,8200,'3');
      await set('busC',2200);await set('gridL',.5);await view('control');
      await block('d',1,1);await block('d',0,-2);await block('q',0,-12);
      const warning=f.locator('#rectifierValidity');
      assert.match(await warning.innerText(),/281,5 ms/);assert(await warning.isVisible());
      await f.locator('#bridgeView').selectOption('power');
      await f.locator('#showSwitching').check();
      const motion=await f.locator('#switchDetail').evaluate(async panel=>{
        const selectors='#diagram,#fastPlot,#fastTime,#fastState>strong,#fastState>b,#fastState td,#fastState th,#readings,#rectifierValidity';
        const boxes=()=>Array.from(document.querySelectorAll(selectors),el=>{
          const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height];
        }).flat();
        const baseline=boxes(), warnings=new Set();let peak=0;
        for(const [slow,fast] of [[1500,125],[1501,126],[2814,124],[2815,125],[3500,127],[4980,250],[1500,125]]){
          for(const [id,value] of [['cursor',slow],['fastUs',fast]]){
            const slider=document.getElementById(id);
            slider.value=value;slider.dispatchEvent(new Event('input',{bubbles:true}));
            await new Promise(requestAnimationFrame);
            peak=Math.max(peak,...boxes().map((v,j)=>Math.abs(v-baseline[j])));
            warnings.add(panel.querySelector('.fast-warning').style.visibility);
          }
        }
        return {peak,warningStates:warnings.size};
      });
      console.log('em16 individual labels, cells, scope and diagram',motion);
      assert.equal(motion.warningStates,2);assert(motion.peak<=1);
      await f.locator('#bridgeView').selectOption('control');
      await block('d',0,0);assert(!await warning.evaluate(el=>el.classList.contains('infeasible')));
    }
    await f.locator('#guide').click();await f.locator('#story').waitFor({state:'visible'});
    const equations=f.locator('#story .model-equation');
    assert(await equations.count()>=7);
    assert.equal(await equations.locator('.katex-error').count(),0);
    for(const eq of await equations.all()){
      await eq.scrollIntoViewIfNeeded();
      assert(await eq.locator('.katex').isVisible());
      assert(await eq.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    assert(await f.locator('#story h4').first().isVisible());
    if(id==='em16'){
      const video=f.locator('#story a').filter({hasText:'Laboratorní měření KEV ve videu'});
      assert.equal(await video.getAttribute('href'),'https://www.youtube.com/watch?v=R8O4yQL7RK4&t=1040s');
      assert.equal(await f.locator('#story img').count(),0);
    }
    console.log(id,'theory equations',await equations.count(),'maximum layout change (rounded CSS px)',maxShift);
  }
}

(async () => {
  const browser = await chromium.launch({channel:process.env.HIFYZIKO_BROWSER_CHANNEL || 'msedge', headless:true});
  try {
    for (const [width,height,deviceScaleFactor] of [[1536,864,1.25],[2560,1440,1.5]]) {
      const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor});
      await verifyConverterTheory(page);
      await verifyTeachingControls(page);
      await verifyConverterScope(page);
      for (const args of cases) await measure(page, ...args);
      await page.goto(entry + '#sm07-dq');
      const step = page.frameLocator('#transformer-frame').locator('button[data-step="3"]');
      await step.waitFor();
      assert.equal(await step.evaluate(button => {
        button.click();
        return button.closest('main').dataset.teachingStep;
      }), '3', 'The selected step and the rendered scene must agree immediately');
      await page.close();
      console.log('PASS', width, height, cases.length, 'scene and control comparisons');
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
