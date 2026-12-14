'use strict';
// Volitelný test z reálného rozcestníku. Spouští se po sestavení, vyžaduje Playwright.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({channel:process.env.LAB_BROWSER||'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(7500);
  const base=pathToFileURL(path.resolve(process.argv[2]||'versions/aktualni/web/index.html')).href;
  await page.goto(base);
  const card=page.locator('.physics-areas .area-cviceni');
  await card.waitFor();
  assert.equal(await card.locator('svg').count(),1);
  await card.click();
  const url=new URL('cviceni.html',base).href;
  await page.waitForURL(url);
  const surface=page.locator('.surface:visible'),canvas=surface.locator('canvas').first(),bar=surface.locator('.ex-tools');
  const ok=async expected=>assert.equal(await page.locator('#statusLine').getAttribute('data-done'),String(expected),await page.locator('#msg').innerText());
  const btn=label=>bar.getByRole('button',{name:label,exact:true}).click();
  const adjust=v=>bar.locator('input[type="range"]').evaluate((x,v)=>{x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))},v);
  const painted=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  async function dragPath(points){
   await page.mouse.move(points[0].x,points[0].y);await page.mouse.down();
   for(const p of points.slice(1))await page.mouse.move(p.x,p.y,{steps:points.length===2?7:1});
   await page.mouse.up();await painted();
  }
  const move=async (x,y,u,z)=>{
   const a=await canvas.boundingBox();
   await dragPath([{x:a.x+x,y:a.y+y},{x:a.x+u,y:a.y+z}]);
  };
  const jump=async id=>{
   if(await page.locator('#contents').isVisible())await page.locator('a[href="#'+id+'"]').click();
   else await page.selectOption('#jump',id);
   await page.waitForSelector('.surface[data-lesson="'+id+'"]:visible');await painted();
  };
  async function checkLayout(){
   await painted();
   const problems=await page.evaluate(()=>{
    const parts=document.querySelectorAll('html,#lab,#labHeader,#taskBar,#statusLine,.surface,.surface div:not(.pl-canvas-math)');
    return [...parts].filter(n=>n.clientWidth&&n.clientHeight&&(n.scrollWidth>n.clientWidth+3||n.scrollHeight>n.clientHeight+3)&&!n.closest('.katex,.pl-canvas-math'))
      .map(n=>n.id||n.className||n.tagName);
   });
   assert.deepEqual(problems,[],'Přesah v '+page.url()+' '+page.viewportSize().width+' px '+problems.join(', '));
  }
  const topics=await page.evaluate(()=>suite.map(s=>[s.id,s.source,s.topic]));
  assert.equal(topics.length,8);
  assert.equal(await page.evaluate(()=>suite.reduce((n,s)=>n+s.variants,0)),34);
  assert(await page.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>300)));
  const directory=await browser.newPage({viewport:{width:1080,height:720}});
  directory.setDefaultTimeout(7500);
  directory.on('pageerror',err=>errors.push(err.message));
  const titles=new Map();
  async function checkTheory(theory,source,title){
   const before=page.url();
   assert(await theory.isVisible());
   assert.equal(await theory.locator('span').innerText(),title);
   assert.equal(await theory.getAttribute('href'),'index.html#'+source);
   const [tab]=await Promise.all([page.waitForEvent('popup'),theory.click()]);
   await tab.waitForURL(base+'#'+source);
   await tab.close();
   assert.equal(page.url(),before);
  }
  async function fromDirectory(id,source,route=id){
   await directory.goto(base);
   const {group,title}=await directory.evaluate(source=>{
    const {group,title}=Lab.catalog.find(m=>m.id===source);return {group,title};
   },source);
   titles.set(source,title);
   await directory.goto(base+'#group-'+group);
   await directory.waitForSelector('#group-'+group+'[open] .card-with-exercise');
   const pair=directory.locator('.card-with-exercise').filter({has:directory.locator('a[href="#'+source+'"]')});
   await pair.evaluate(tile=>tile.scrollIntoView({block:'center',behavior:'instant'}));
   const lessonAction=pair.locator('.cardfoot:last-child');
   assert(await lessonAction.evaluate(foot=>{
    const button=foot.closest('.card-with-exercise').querySelector('.practice-link').getBoundingClientRect();
    return [...foot.children].every(label=>label.getBoundingClientRect().right<=button.left);
   }),'Overlapping links '+source);
   await pair.locator('.practice-link').click();
   await directory.waitForURL(url+'#'+route);
   await directory.waitForSelector('.surface[data-lesson="'+id+'"]:visible');
   assert.equal(await directory.locator('#sourceLink').getAttribute('href'),'index.html#'+source);
  }
  for(const [id,source,title] of topics){
   const lesson=page.locator('.lessonCard').filter({has:page.locator('a[href="#'+id+'"]')});
   await checkTheory(lesson.locator('.theoryLink[href="index.html#'+source+'"]'),source,title);
   await fromDirectory(id,source);
  }
  await fromDirectory('motory','sm03-torque','motory-sm');
  assert.equal(titles.size,9);
  await directory.close();
  for(const [width,height,columns] of [[1080,720,3],[1920,1080,6],[1366,768,4]]){
   await page.setViewportSize({width,height});await checkLayout();
   const previews=await page.locator('#contents .lessonCard').evaluateAll(cards=>cards.map(card=>{
    const box=card.getBoundingClientRect(),thumb=card.querySelector('.thumb').getBoundingClientRect();
    return {top:box.top,left:thumb.left,y:thumb.top,bottom:thumb.bottom};
   }));
   assert.equal(previews.length,topics.length);
   assert.equal(previews.filter(p=>Math.abs(p.top-previews[0].top)<1).length,columns,'Sloupce galerie při '+width+' px');
   for(const [i,p] of previews.entries()){
    const row=previews[i-i%columns],column=previews[i%columns];
    assert(p.bottom>p.y&&Math.abs(p.y-row.y)<1&&Math.abs(p.bottom-row.bottom)<1&&Math.abs(p.left-column.left)<1,
     'Nezarovnaný náhled '+topics[i][0]+' při '+width+' px');
   }
   for(const [id,source,title] of topics){
    await jump(id);await checkLayout();
    assert(await page.locator('.draft').isVisible());
    assert.equal(await page.locator('#sourceLink').getAttribute('href'),'index.html#'+source);
    assert.equal(await page.locator('#sourceLink span').innerText(),title);
   }
   await page.click('#back');await page.waitForSelector('#contents:visible');
  }
  async function checkGuide(){
   await page.click('#explain');await page.waitForSelector('#guide[open]');
   assert.equal(await page.locator('#guide .katex-error').count(),0);
   await page.click('#closeHelp');await painted();
  }
  async function variant(n){
   if(n)await page.click('#variant');
   await painted();await ok(false);await checkGuide();
   const {width:w,height:h}=await canvas.boundingBox();
   return {w,h,f:Math.max(16,Math.min(24,Math.round(Math.min(w/75,h/26))))};
  }
  let solved=0;
  async function done(){await ok(true);await checkLayout();solved++}

  await jump('jizda');
  const trips=[[2,3,4,4,2,0],[2,3,2,3,3,0],[3,3,4,2,2,0],[2,2,2,3,3,0]];
  for(const [n,speeds] of trips.entries()){
   const {w,h}=await variant(n);
   const f=Math.max(16,Math.min(22,Math.round(Math.min(w/72,h/26))));
   for(const [i,v] of speeds.entries()){
    await canvas.click({position:{x:3.45*f+(w-6.9*f)*(i+1)/6,y:h-9.2*f-(h-12.25*f)*v/4}});
   }
   await done();
  }
  await jump('fft');
  const signals=[[[7],[3,11],[13,5,9]],[[5],[7,13],[9,3,11]],[[9],[5,11],[3,7,13]],[[3],[5,9],[7,3,13]],[[11],[3,7],[5,9,13]]];
  for(const [n,levels] of signals.entries()){
   await variant(n);
   for(const [i,bins] of levels.entries()){
    for(const k of bins)await surface.locator('.lf-bar[data-mu="'+k+'"]').click();
    if(i<2)await surface.locator('.lf-next').click();
   }
   await done();
  }
  await jump('sit');
  const syncInput=bar.locator('input[type="range"]');
  const damper=surface.getByRole('checkbox',{name:'Tlumicí klec',exact:true});
  const dampingOverlay=surface.getByRole('checkbox',{name:'Porovnat tlumení',exact:true});
  const machine=surface.locator('svg.sync-exercise-machine');
  const syncButton=name=>bar.getByRole('button',{name,exact:true});
  const previousAttempt=syncButton('Minulý pokus');
  const graphAngles=async(ticks=false)=>{
   const {x,y,width,height}=await canvas.boundingBox();
   const f=await canvas.evaluate(c=>Math.min(24,Math.max(16,Math.round(Math.min(c.clientWidth/75,c.clientHeight/26))))*c.getBoundingClientRect().width/c.clientWidth);
   const left=x+width*.355,right=x+width*.36+4*f;
   return surface.locator('.pl-canvas-math .pl-math[aria-label$="°"]:visible').evaluateAll((nodes,{left,right,mid,ticks})=>
    nodes.filter(el=>{
     const box=el.getBoundingClientRect();
     return ticks?box.right>left&&box.right<right&&box.top>mid:box.left>=right
    }).sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left)
     .map(el=>parseFloat(el.getAttribute('aria-label').replace('−','-').replace(',','.'))),{left,right,mid:y+height/2,ticks});
  };
  const rotorAngle=()=>machine.locator('g[transform^="translate(280 267) rotate("]').first().evaluate(g=>
   -90-parseFloat(g.getAttribute('transform').split('rotate(')[1]));
  const syncReadings=()=>surface.locator('.pl-canvas-math .pl-math:visible').evaluateAll(nodes=>
   nodes.map(node=>node.getAttribute('aria-label')).filter(label=>label&&!/ (ms|s)$/.test(label)));
  async function filmAdvances(){
   const before=Number(await syncInput.inputValue());
   await page.waitForFunction(t=>Number(document.querySelector('.surface[data-lesson="sit"] .ex-tools input[type="range"]').value)>t,before);
  }
  for(const [n,[u,d]] of [[335,5],[465,-10],[350,8],[440,-4]].entries()){
   const {w,h,f}=await variant(n),mid=(h+.7*f)/2,A=(h-8.9*f)/2,Y=v=>mid-v*Math.sqrt(2/3)*A/420;
   const atMatch=async deviation=>{
    await adjust(deviation);
    await canvas.click({position:{x:w*.179,y:h*.235}});await painted();
    assert(await syncButton('Pokračovat').isVisible(),'Uchopení ručky musí pozastavit děj');
    assert.equal(Number(await syncInput.inputValue()),deviation);
   };
   await move(w*.55,Y(u),w*.55,Y(400));
   assert.match(await page.locator('#steps').innerText(),/2\s*\//);
   assert.equal(await bar.getByRole('button',{name:/Potvrdit napětí|Spustit/}).count(),0);
   assert(await syncButton('Sepnout').isEnabled());
   assert.deepEqual(await syncInput.evaluate(a=>[+a.min,+a.max,+a.step]),[-500,500,1]);
   if(!n){
    assert(await damper.isChecked(),'Tlumicí klec je ve výchozím stavu zapnutá');
    const needle=surface.locator('.pl-canvas-math>span:visible').filter({hasText:'Fázový rozdíl'});
    const reading=()=>needle.textContent();
    await adjust(0);await painted();
    const steady=await reading();await painted();assert.equal(await reading(),steady);
    await adjust(-500);assert.equal(await syncInput.getAttribute('aria-valuetext'),'45,00 Hz');
    await adjust(500);assert.equal(await syncInput.getAttribute('aria-valuetext'),'55,00 Hz');
    await adjust(50);await painted();
    const moving=await reading();await painted();assert.notEqual(await reading(),moving);
    await btn('Pozastavit');await painted();
    const held=await reading();
    await adjust(d-1);await btn('Zvýšit frekvenci o 0,01 Hz');
    assert.equal(await syncInput.inputValue(),String(d));
    await btn('Snížit frekvenci o 0,01 Hz');
    assert.equal(await syncInput.inputValue(),String(d-1));
    await move(w*.8,h*.5,w*.7,h*.5);
    assert(Number(await syncInput.inputValue())>d);
    assert.equal(await reading(),held,'Ladění při zastavení nesmí posouvat ručku');
    await checkLayout();
    await damper.uncheck();
    await btn('Pokračovat');await atMatch(11);
    await btn('Sepnout');await machine.waitFor();await ok(false);
    assert(!await damper.isChecked(),'Sepnutí musí zachovat vypnutou klec');
    assert.equal(await previousAttempt.count(),0);
    assert(await dampingOverlay.isChecked(),'Po prvním sepnutí má být porovnání tlumení zapnuté i při vypnuté kleci');
    await filmAdvances();await btn('Pozastavit');await painted();
    const initialAngles=await graphAngles();
    await dampingOverlay.uncheck();await painted();
    assert.equal(initialAngles.length,(await graphAngles()).length+2,'Po sepnutí mají být rovnou vidět oba odečty úhlu');
    const stopped=await syncInput.inputValue();
    await painted();assert.equal(await syncInput.inputValue(),stopped);
    await btn('Pokračovat');await filmAdvances();await ok(false);
    await btn('Zpět k ladění');await painted();
    assert(!await machine.isVisible());
    assert(await syncButton('Sepnout').isEnabled());
    assert(!await damper.isChecked(),'Návrat k ladění musí zachovat vypnutou klec');
    await damper.check();
   }else if(n===3){
    const phase=-170*Math.PI/180,r=h*.235;
    await adjust(0);
    await canvas.click({position:{x:w*.179-r*Math.sin(phase),y:h*.47-r*Math.cos(phase)}});
    await btn('Sepnout');await machine.waitFor();await ok(false);
    await adjust(2000);await painted();
    const label=await surface.locator('.pl-canvas-math>span:visible').filter({hasText:'Poloha rotoru'}).locator('.pl-math[aria-label$="°"]').getAttribute('aria-label');
    const angle=parseFloat(label.replace('−','-').replace(',','.'));
    assert(Math.abs(angle)<3,'Po ustálení má být údaj pod rotorem poblíž 0°, získáno '+label);
    const slipping=await graphAngles();
    const wideTicks=await graphAngles(true);
    assert(slipping.some(value=>value<-3000),'Dolní graf má zahrnout celé otáčky po prokluzu');
    assert(Math.min(...wideTicks)<Math.min(...slipping)&&wideTicks.includes(0),'Stupnice musí obsáhnout prokluz i nulu');
    await dampingOverlay.uncheck();await painted();
    assert(Math.min(...await graphAngles(true))>-1000,'Skrytý průběh bez klece nemá roztahovat stupnici');
    await dampingOverlay.check();await painted();
    assert.deepEqual(await graphAngles(true),wideTicks,'Porovnání musí obnovit společnou stupnici');
    await btn('Špička');await painted();
    assert(Math.min(...await graphAngles(true))>-1000,'Stupnice detailu má odpovídat jeho časovému oknu');
    await btn('Přehled');await adjust(2000);await painted();
    assert.deepEqual(await graphAngles(true),wideTicks,'Přehled musí obnovit stupnici celého záznamu');
    await damper.uncheck();await painted();
    assert.deepEqual(await graphAngles(true),wideTicks,'Přepnutí klece musí zachovat stupnici při porovnání');
    assert.deepEqual(await syncInput.evaluate(a=>[+a.min,+a.max,+a.step,+a.value]),[0,2000,.5,2000],
     'Vypnutí klece po prokluzu musí zachovat rozsah i konec záznamu');
    await adjust(330);await painted();
    assert.equal(await syncInput.inputValue(),'330');
    await btn('Pokračovat');
    await page.waitForFunction(()=>Number(document.querySelector('.surface[data-lesson="sit"] .ex-tools input[type="range"]').value)>400);
    assert(await syncButton('Pozastavit').isVisible(),'Přehrávání musí pokračovat i po prokluzu');
    assert.match(await page.locator('#msg').innerText(),/prokluz/i);
    await btn('Pozastavit');await damper.check();await painted();
    assert(await damper.isChecked());
    await btn('Zpět k ladění');await painted();
   }
   await atMatch(d);
   if(!n){await canvas.focus();await page.keyboard.press('Space')}
   else await btn('Sepnout');
   await machine.waitFor();await filmAdvances();await done();
   if(n)assert(await dampingOverlay.isChecked(),'V novém zadání má být porovnání tlumení opět zapnuté');
   assert.deepEqual(await syncInput.evaluate(a=>[+a.min,+a.max,+a.step]),[0,2000,.5]);
   await adjust(0);await painted();
   assert(await syncButton('Pokračovat').isVisible());
   assert(Math.abs(await rotorAngle())<.01,'Ručka byla před sepnutím v nulové poloze');
   await adjust(80);await painted();
   const firstSwing=await rotorAngle(),firstReadings=await syncReadings();
   assert.equal(await syncInput.inputValue(),'80','Tažení časem nezastavilo film');
   await adjust(260);await painted();
   const secondSwing=await rotorAngle();
   assert(firstSwing*d>0&&secondSwing*d<0&&Math.abs(secondSwing)<Math.abs(firstSwing),'Rotor se musí tlumeně vychýlit na obě strany');
   assert.notDeepEqual(await syncReadings(),firstReadings,'Při kývání se musí měnit i odečty');
   if(!n){
    assert(await damper.isChecked());
    assert(!await dampingOverlay.isChecked(),'Návrat k ladění a další sepnutí musí zachovat ruční vypnutí porovnání');
    assert.equal(await previousAttempt.getAttribute('aria-pressed'),'false');
    const solo=await graphAngles();
    const stillPaused=async()=>{
     await painted();
     assert.equal(await syncInput.inputValue(),'260','Přepnutí porovnání nesmí změnit čas');
     assert(await syncButton('Pokračovat').isVisible());
    };
    await dampingOverlay.check();await stillPaused();
    const paired=await graphAngles();
    assert.equal(paired.length,solo.length+2,'V grafu chybí odečty úhlu s klecí a bez ní');
    assert(paired.some(v=>Math.abs(v-secondSwing)<.051),'Chybí úhel při zapnuté kleci');
    await checkLayout();
    await damper.uncheck();await painted();
    assert.equal(await syncInput.inputValue(),'260','Vypnutí klece musí zachovat okamžik filmu');
    assert(await syncButton('Pokračovat').isVisible());
    const withoutCage=await rotorAngle();
    assert(Math.abs(withoutCage)>Math.abs(secondSwing)+.1,'Bez klece má být druhá výchylka větší');
    assert(paired.some(v=>Math.abs(v-withoutCage)<.051),'Chybí úhel při vypnuté kleci');
    assert(await dampingOverlay.isChecked());
    assert.deepEqual(await graphAngles(),paired,'Přepnutí klece musí zachovat hodnoty a pořadí obou odečtů');
    await damper.check();await painted();
    assert.equal(await syncInput.inputValue(),'260','Zapnutí klece musí zachovat okamžik filmu');
    assert(await syncButton('Pokračovat').isVisible());
    assert(Math.abs(await rotorAngle()-secondSwing)<1e-6,'Opětovné zapnutí klece musí obnovit původní úhel');
    assert.deepEqual(await graphAngles(),paired);
    await previousAttempt.click();await stillPaused();
    assert.equal(await previousAttempt.getAttribute('aria-pressed'),'true');
    assert(!await dampingOverlay.isChecked(),'Minulý pokus musí vypnout porovnání tlumení');
    await dampingOverlay.check();await stillPaused();
    assert.equal(await previousAttempt.getAttribute('aria-pressed'),'false','Porovnání tlumení musí vypnout minulý pokus');
    assert.deepEqual(await graphAngles(),paired);
    await dampingOverlay.uncheck();await stillPaused();
    assert.deepEqual(await graphAngles(),solo);
    await ok(true);
    const sharedTimes=async spanMs=>{
     const L=w*.36+4*f,R=w-2.25*f,seen=new Map();
     for(const [x,y] of [[.37,.25],[.72,.75],[.37,.75],[.72,.25],[.37,.25]]){
      await canvas.click({position:{x:L+x*(R-L),y:h*y}});
      await painted();
      const time=Number(await syncInput.inputValue());
      assert(Math.abs(time-x*spanMs)<=2*spanMs/(R-L)+.5,'Chybná časová osa v rozsahu '+spanMs+' ms');
      if(seen.has(x))assert.equal(time,seen.get(x),'Stejné místo v obou grafech musí vždy vrátit stejný čas');
      seen.set(x,time);
     }
    };
    await sharedTimes(2000);
    await btn('Pokračovat');await filmAdvances();
    await btn('Špička');await painted();
    const peakTime=Number(await syncInput.inputValue());
    assert(peakTime>=65&&peakTime<=95,'Špička vyrovnávacího proudu při rozdílu 0,05 Hz');
    assert(await syncButton('Pokračovat').isVisible());
    assert(await syncButton('Přehled').isVisible());
    await previousAttempt.click();await ok(true);await checkLayout();
    assert.equal(await previousAttempt.getAttribute('aria-pressed'),'true');
    assert.equal(Number(await syncInput.inputValue()),peakTime,'Porovnání musí zachovat okamžik špičky');
    await sharedTimes(120);
    await btn('Přehled');await painted();
    assert(await syncButton('Špička').isVisible());
    await sharedTimes(2000);
    await previousAttempt.click();await ok(true);
    assert.equal(await previousAttempt.getAttribute('aria-pressed'),'false');
    await adjust(2000);await painted();
    await bar.getByRole('button',{name:/^(Přehrát znovu|Pokračovat)$/}).click();
    await filmAdvances();await btn('Pozastavit');await ok(true);
   }
  }
  await jump('vodice');
  for(const [n,[i,j,target]] of [[48,96,8],[42,21,-8],[60,90,6],[48,80,0]].entries()){
   const {w,h,f}=await variant(n),X=x=>4.3*f+(w-6.7*f)*(x+28.4)/56.8;
   await move(X(0)+7,h*.145,X(24*(i-j)/(i+j))+7,h*.19);
   await btn('Potvrdit polohu');await ok(false);
   const Y=v=>h-2.55*f-(h-5.95*f-Math.round(.274*h))*(v*.2/(24-target))/1.6;
   await move(X(target),Y(j)+3,X(target),Y(i*(24-target)/(24+target))+3);await done();
  }
  async function phasorPlot(n,limit=20){
   const {w,h}=await variant(n),f=Math.min(21,Math.max(16,Math.round(w/80)));
   const split=Math.round(Math.max(w*.36,Math.min(w*.425,h+.5*f)));
   const cx=split*.5+f*.65,cy=(h-f*1.35)/2,k=Math.min(cy-2.2*f,split/2-2.95*f)/limit;
   const x0=split+3.45*f,span=w-x0-1.6*f,x=t=>x0+t*span/2,y=v=>cy-v*k;
   return {cx,k,x,y};
  }
  await jump('fazory');
  for(const [n,[amp,phase]] of [[15,45],[12.5,-45],[17.5,135],[10,-135],[15,-90]].entries()){
   const {cx,k,x,y}=await phasorPlot(n);
   const a=phase*Math.PI/180;
   if(n%2)await move(x(.25),y(7.5),x(.25),y(amp));
   else await move(cx+7.5*k,y(0),cx+amp*k,y(0));
   if(n%2)await move(cx+amp*k,y(0),cx+amp*k*Math.cos(a),y(amp*Math.sin(a)));
   else await move(x(1.5),y(0),x(1.5-phase/360),y(0));
   if(n%2)await move(cx+amp*k*Math.cos(a),y(amp*Math.sin(a)),cx,y(amp));
   else await move(x(0),y(amp*Math.sin(a)),x((1.25-phase/360)%1),y(amp));
   await done();
  }
  await page.click('#difficulty');
  for(const [n,[ax,ay,sx,sy]] of [[6,8,12,-5],[-8,6,9,12],[4,-4,-12,-9]].entries()){
   const {cx,k,x,y}=await phasorPlot(n,30);
   assert.equal(await surface.locator('.ph-key .ph-part:visible').count(),2,'V legendě chybí dílčí sinusovky');
   await move(cx+(ax+8)*k,y(ay),cx+sx*k,y(sy));
   await ok(false);
   assert.match(await page.locator('#steps').innerText(),/2\s*\/\s*2/);
   const t=(1-Math.atan2(sy,sx)/(2*Math.PI))%1;
   await canvas.click({position:{x:x(t+1),y:y(0)}});
   await painted();await ok(false);
   await move(x(t+1),y(0),x(t),y(0));
   await done();
  }
  await page.click('#difficulty');await painted();await ok(false);
  assert.match(await page.locator('#steps').innerText(),/1\s*\/\s*3/);
  await jump('krok');
  for(const [n,order] of [5,7,11,13].entries()){
   const m=2*order;
   const {w,h,f}=await variant(n),X=j=>3.3*f+j*(w-6.6*f)/m;
   assert((await page.locator('#task').innerText()).includes(order+'. harmonické'));
   const offset=bar.locator('input[type="range"]');
   const save=bar.getByRole('button',{name:'Ulož zkrácení kroku',exact:true});
   assert.deepEqual(await offset.evaluate(a=>[+a.min,+a.max,+a.step]),[0,m,.01]);
   async function readings(j,left,right,sum){
    await painted();
    assert.equal(Number(await offset.inputValue()),j,'Posun pole v roztečích');
    const volts=await surface.locator('.pl-canvas-math .pl-math[aria-label$=" V"]:visible').evaluateAll(nodes=>
     nodes.map(node=>node.getAttribute('aria-label')).filter(s=>/^[−-]?\d+,\d{2} V$/.test(s))
      .map(s=>parseFloat(s.replace('−','-').replace(',','.'))));
    assert.deepEqual(volts,[left,right,sum],'Napětí stran a cívky v čase '+5*j+' ms');
   }
   await readings(1,1,1,2);
   await canvas.click({position:{x:X(2)+1,y:h*.8}});
   await readings(2,0,0,0);
   assert(await save.isDisabled(),'Okamžitá nula nestačí k vyrušení harmonické');
   await ok(false);
   await move(X(2),h*.8,X(3),h*.8);
   await readings(3,-1,-1,-2);
   await move(X(3),h*.8,X(1),h*.8);
   await readings(1,1,1,2);
   await move(X(m)-12,h*.2,X(4)-12,h*.2);
   await readings(1,1,-1,0);
   await save.click();
   await readings(1,1,1,2);
   await btn('Zpět k 1. úkolu');await readings(1,1,-1,0);
   await save.click();await readings(1,1,1,2);
   await canvas.click({position:{x:X(m-1),y:h*.2}});await ok(false);
   await btn('▶ Pohyb pole');await painted();
   await move(X(m-1),h*.2,X(m-2),h*.2);await done();
   assert(await bar.getByRole('button',{name:'▶ Pohyb pole',exact:true}).isVisible(),'Tažení cívkou musí zastavit přehrávání');
   const held=await offset.inputValue();await painted();assert.equal(await offset.inputValue(),held);
   const plot=await canvas.boundingBox();
   const shortened=await surface.locator('.pl-canvas-math .pl-math[aria-label="2"]:visible').evaluateAll((nodes,cutoff)=>
    nodes.some(node=>node.getBoundingClientRect().top<cutoff),plot.y+.08*h);
   assert(shortened,'V horním odečtu má být zkrácení o dvě rozteče');
   await btn('▶ Pohyb pole');await painted();await ok(true);await btn('Ⅱ Zastavit');
  }
  await jump('posuv');
  const selectors=surface.locator('.rlc-select button'),vectors=surface.locator('#rlc-vectors');
  const delta=(to,from)=>((to-from+540)%360+360)%360-180;
  const phase=()=>vectors.evaluate(svg=>svg.geometry.p);
  async function chooseElement(i){
   await selectors.nth(i).click();await painted();return phase();
  }
  async function phaseState(){
   const state=[];
   for(let i=0;i<3;i++)state.push(await chooseElement(i));
   return state;
  }
  async function dragPhase(which,target){
   const a=await phase(),turn=delta(target,a);
   const points=await surface.locator('#rlc-'+which).evaluate((svg,[a,turn])=>{
    const g=svg.geometry,m=svg.getScreenCTM(),bounds=svg.getBoundingClientRect();
    const screen=(x,y)=>{
     const p=new DOMPoint(x,y).matrixTransform(m);
     if(p.x<bounds.left||p.x>bounds.right||p.y<bounds.top||p.y>bounds.bottom)throw Error('Mimo graf '+svg.id);
     return {x:p.x,y:p.y};
    };
    if(svg.id==='rlc-vectors'){
     const n=Math.max(6,Math.ceil(Math.abs(turn)/12));
     return Array.from({length:n+1},(_,i)=>{
      const b=(a+turn*i/n)*Math.PI/180;
      return screen(g.x+g.r*Math.cos(b),g.y-g.r*Math.sin(b));
     });
    }
    // A positive phase shift moves the 50 Hz current waveform to the left.
    const dx=-turn*20*g.k/360,w=svg.viewBox.baseVal.width;
    const room=p=>Math.min(p.x,p.x+dx,w-p.x,w-p.x-dx);
    const hit=[...g.hits].sort((a,b)=>room(b)-room(a))[0];
    if(!hit)throw Error('Chybí vrchol proudu');
    return [screen(hit.x,hit.y),screen(hit.x+dx,hit.y)];
   },[a,turn]);
   await dragPath(points);
   const actual=await phase();
   assert(Math.abs(delta(target,actual))<=4,which+' – očekávaný úhel '+target+'°, odečteno '+actual+'°');
  }
  assert.equal(await selectors.count(),3);
  assert(await page.locator('#variant').isHidden());
  await ok(false);
  const shading=surface.locator('#rlc-waves [data-chart-underlight]');
  assert.equal(await shading.count(),2,'Podsvícení napětí i proudu');
  for(const light of await shading.all()){
   assert.equal(await light.locator('feGaussianBlur').count(),1);
   assert.equal(await light.locator('g[clip-path] path[filter]').count(),1,'Jeden měkký stín na straně osy');
  }
  const initialPhases=await phaseState(),targets=[0,-90,90];
  for(const [i,target] of targets.entries()){
   const start=await chooseElement(i);
   await checkGuide();
   const offset=delta(start,target)<0?36:-36;
   await dragPhase(i===1?'waves':'vectors',target+offset);await ok(false);
   const partial=await phase();
   await chooseElement((i+1)%3);
   assert(Math.abs(delta(partial,await chooseElement(i)))<.01,'Přepnutí prvku změnilo jeho úhel');
   if(i===2){
    // Přejeď přes správný úhel bez puštění. Teprve poloha po puštění rozhoduje o splnění.
    const [start,exact,away]=await vectors.evaluate(svg=>{
     const g=svg.geometry;
     return [g.p,90,120].map(a=>{
      const r=a*Math.PI/180;
      const p=new DOMPoint(g.x+g.r*Math.cos(r),g.y-g.r*Math.sin(r)).matrixTransform(svg.getScreenCTM());
      return [p.x,p.y];
     });
    });
    await page.mouse.move(...start);await page.mouse.down();await page.mouse.move(...exact);
    await painted();assert.equal(await phase(),90);await ok(false);
    await page.mouse.move(...away);await page.mouse.up();await painted();await ok(false);
    assert(!await page.evaluate(()=>JSON.parse(localStorage.getItem('vl-cviceni-pokusy-v1')||'[]').includes('posuv')));
   }
   await dragPhase(i===1?'vectors':'waves',target);
   await ok(i===2);await checkLayout();solved++;
   const actual=await surface.evaluate(node=>{
    const v=node.querySelector('#rlc-vectors').geometry;
    const g=node.querySelector('#rlc-waves').geometry;
    const peak=Math.max(...g.hits.map(h=>Math.abs(g.y-h.y)/g.u));
    const atZero=peak*Math.sin(v.p*Math.PI/180);
    const marker=node.querySelector('.rlc-dynamic > circle:last-child');
    return [peak,atZero,(g.y-Number(marker.getAttribute('cy')))/g.u];
   });
   const I=[12/8,12/(100*Math.PI*.02),12*100*Math.PI*.00068][i];
   assert(Math.abs(actual[0]-I)<1e-8);
   for(const atZero of actual.slice(1))assert(Math.abs(atZero-[0,-I,I][i])<1e-8,'Chybný proud při průchodu napětí nulou');
  }
  for(const [i,value] of (await phaseState()).entries())assert(Math.abs(delta(value,targets[i]))<=4);
  await ok(true);await page.click('#again');await painted();await ok(false);
  assert.deepEqual(await phaseState(),initialPhases,'Znovu musí obnovit všechny tři úhly R, L, C');

  await jump('motory');
  const marker=i=>surface.locator('button[data-marker="'+'ABC'[i]+'"]');
  const marks=()=>canvas.evaluate(c=>JSON.parse(c.dataset.marks));
  async function emptyMotors(){
   await ok(false);assert.deepEqual(await marks(),[null,null,null]);
   for(let i=0;i<3;i++)assert.equal(await marker(i).getAttribute('data-correct'),'false');
  }
  async function place(i,value,correct){
   const button=await marker(i).boundingBox(),box=await canvas.boundingBox();
   const {left,right,top,bottom,lo,hi}=await canvas.evaluate(c=>JSON.parse(c.dataset.plot));
   const x=left+(value-lo)*(right-left)/(hi-lo);
   await dragPath([{x:button.x+button.width/2,y:button.y+button.height/2},
    {x:box.x+x,y:box.y+(top+bottom)/2}]);
   const mark=(await marks())[i];
   assert.notEqual(mark,null);
   assert(Math.abs(mark-value)<=2*(hi-lo)/(right-left)+.001,'Poloha značky '+'ABC'[i]+' = '+mark+', očekáváno '+value);
   assert.equal(await marker(i).getAttribute('data-correct'),String(correct));
  }
  for(const [n,[source,route,answers,wrong]] of [
   ['am02-momentova-charakteristika','motory',[0,1186.4016,1382.7010],661.5954],
   ['sm03-torque','motory-sm',[-143.1301,-90,-36.8699],-143.1301]
  ].entries()){
   await variant(n);await emptyMotors();
   assert.equal(page.url(),url+'#'+route);
   await checkTheory(page.locator('#sourceLink'),source,titles.get(source));
   await place(2,wrong,false);await ok(false);
   await place(0,answers[0],true);await ok(false);
   await place(1,answers[1],true);await ok(false);
   const b=await marker(2).boundingBox(),box=await canvas.boundingBox();
   const {left,right,top,bottom,lo,hi}=await canvas.evaluate(c=>JSON.parse(c.dataset.plot));
   const cross=x=>page.mouse.move(box.x+left+(x-lo)*(right-left)/(hi-lo),box.y+(bottom+top)/2);
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
   await cross(answers[2]);await painted();await ok(false);
   assert.equal(await marker(2).getAttribute('data-correct'),'true');
   await cross(wrong);await page.mouse.up();await painted();await ok(false);
   assert(!await page.evaluate(id=>JSON.parse(localStorage.getItem('vl-cviceni-pokusy-v1')||'[]').includes(id),route));
   await place(2,answers[2],true);await done();
   const placed=await marks();
   await page.click('#variant');await painted();await emptyMotors();
   await page.click('#variant');await painted();await ok(true);
   assert.deepEqual(await marks(),placed,'Při přepnutí motoru se změnily dříve umístěné značky');
   await page.click('#again');await painted();await emptyMotors();
   assert.equal(page.url(),url+'#'+route);
   assert.equal(await page.locator('#sourceLink').getAttribute('href'),'index.html#'+source);
  }
  assert.equal(solved,34);
  await page.click('#back');await page.waitForSelector('#contents:visible');
  assert.equal(await page.locator('.doneFlag').filter({hasText:'Splněno'}).count(),8);
  await jump('jizda');await ok(true);await page.click('#again');await ok(false);
  await page.click('#full');await page.waitForFunction(()=>!!document.fullscreenElement);await checkLayout();await page.click('#full');
  await page.goto(url);await page.reload();assert.equal(await page.locator('.doneFlag').filter({hasText:'Splněno'}).count(),8);
  await page.click('#back');await card.waitFor();await page.click('.lab-tree-toggle');await page.click('.lab-tree-exercises');
  await page.waitForSelector('#contents:visible');await jump('fazory');await page.reload();
  await page.waitForSelector('.surface[data-lesson="fazory"]:visible');await canvas.focus();
  for(const n of [15,9,10])for(let i=0;i<n;i++)await page.keyboard.press('ArrowUp');
  await ok(true);
  assert.deepEqual(errors,[]);
  console.log('PASS: 8 topics, 9 bidirectional links, 34 solutions, guides, gallery alignment at 3 viewports, keyboard, full screen, navigation, progress and reset.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
