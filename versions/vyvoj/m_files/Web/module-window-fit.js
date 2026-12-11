
(()=>{
  const app=document.getElementById('app');
  const desktop=matchMedia('(min-width:851px)');
  const DESIGN_WIDTH=1600,DESIGN_HEIGHT=1000;
  // UI text follows one machine-sized reference viewport, not each lesson's
  // different drawing dimensions. Keep the scene's independent fit intact.
  function moduleTextGrowth(){
    if(!Number.isFinite(window.innerWidth)||!Number.isFinite(window.innerHeight))return 1;
    const credit=document.getElementById('app-project-credit')?.getBoundingClientRect().height||0;
    return Math.max(1,Math.min((window.innerWidth-20)/DESIGN_WIDTH,(window.innerHeight-credit-60)/DESIGN_HEIGHT));
  }
  window.moduleTextGrowth=moduleTextGrowth;

  // Laptop profile: one displayed width and UI scale across all host families.
  // Compute it from the real browser viewport, not a child or a fitted box.
  const LAPTOP_LOGICAL_WIDTH=1800;
  function compactModuleFrame(){
    if(!desktop.matches||innerWidth>1440||innerHeight>650)return null;
    const credit=document.getElementById('app-project-credit')?.getBoundingClientRect().height||26;
    const scale=boundedScale(innerWidth-20,DESIGN_HEIGHT,innerHeight-credit-60,LAPTOP_LOGICAL_WIDTH);
    return {width:LAPTOP_LOGICAL_WIDTH,scale,pixels:LAPTOP_LOGICAL_WIDTH*scale};
  }
  window.compactModuleFrame=compactModuleFrame;
  function compactHeight(profile,heading,fallback){
    const header=measureHeading(heading,profile.width,profile.scale);
    return Math.max(1,Math.floor((availableHeight(heading||fallback)-header)/profile.scale));
  }
  function fitCompactImported(frame,doc,content,host,profile){
    const height=compactHeight(profile,host.querySelector(':scope > .modulehead'),frame);
    expandedFrameWidths.delete(frame);
    frameWidths.set(frame,profile.width);
    frame.style.width=profile.width+'px';
    frame.style.height=height+'px';
    content.style.setProperty('width','100%','important');
    content.style.setProperty('max-width','100%','important');
    doc.documentElement.style.setProperty('--module-host-height',height+'px');
    doc.documentElement.dataset.laptopFrame='true';
    setModuleTextScale(content,profile.scale);
    // Tick groups mark charts with space for legible labels. SVG CTM is
    // measured in the child document; the host supplies the final scale.
    for(const group of content.querySelectorAll('[data-plot-ticks]')){
      const m=group.getScreenCTM(),units=m&&Math.hypot(m.a,m.b)*profile.scale;
      if(units>0)group.style.setProperty('--plot-tick-font',11.5/units+'px');
    }
    return height;
  }
  // The transformer section shares one outer width across native and embedded
  // lessons. Reserve the same space for the heading, gutters and credit.
  function transformerWidth(element){
    const available=widthOf(element);
    if(!Number.isFinite(window.innerWidth))return available;
    const credit=document.getElementById('app-project-credit')?.getBoundingClientRect().height||0;
    const height=innerHeight-credit-60;
    return Math.max(1,Math.floor(Math.min(available,innerWidth-20,height*DESIGN_WIDTH/DESIGN_HEIGHT)));
  }
  // Shared by native workspaces and iframe lessons; round down to stay in bounds.
  function compactViewport(){return window.innerWidth<=1440 || window.innerHeight<=800;}
  function setModuleTextScale(content,scale){
    const style=content?.style;
    const compact=compactViewport();
    content?.ownerDocument?.documentElement?.toggleAttribute?.('data-compact-lesson',compact);
    style?.setProperty('--lesson-screen-growth',String(moduleTextGrowth()));
    if(style&&style.getPropertyValue('--module-scene-scale')!==String(scale)){
      style.setProperty('--module-scene-scale',String(scale));
    }
  }
  function boundedScale(width,height,available,designWidth=DESIGN_WIDTH){
    return Math.max(.0001,Math.floor(Math.min(width/designWidth,Math.max(1,available)/height)*10000)/10000);
  }
  // Headers use one screen size, independent of a lesson's scene dimensions.
  function measureHeading(heading,width,sceneScale){
    if(!heading)return 0;
    const zoom=1;
    heading.style.width=(width*sceneScale/zoom)+'px';
    heading.style.zoom=String(zoom);
    fitLaptopHeading(heading,width*sceneScale);
    const style=getComputedStyle(heading);
    const height=heading.offsetHeight+(parseFloat(style.marginTop)||0)+(parseFloat(style.marginBottom)||0);
    return height*zoom;
  }
  function fillHeight(heading,logicalWidth,availableWidth,headingWidth=logicalWidth){
    const widthScale=availableWidth/logicalWidth;
    const headingHeight=measureHeading(heading,headingWidth,widthScale);
    return Math.max(DESIGN_HEIGHT,Math.floor((availableHeight(heading)-headingHeight)/widthScale));
  }
  function layoutScale(width,height,available,heading,designWidth=DESIGN_WIDTH,headingWidth=designWidth){
    let scale=boundedScale(width,height,available,designWidth);
    if(!heading)return {scale,headingHeight:0};
    let headingHeight=measureHeading(heading,headingWidth,scale);
    while(scale>.0001&&height*scale+headingHeight>available+.001){
      // A narrower row can wrap. Remeasure using its displayed width before accepting.
      const next=(available-headingHeight)/height;
      scale=Math.max(.0001,Math.floor(Math.min(scale-.0001,next)*10000+1e-8)/10000);
      headingHeight=measureHeading(heading,headingWidth,scale);
    }
    return {scale,headingHeight};
  }

  // Title and controls are a single row in notebook windows. Allocate the
  // controls their intrinsic width before choosing a title size; no CSS ellipsis.
  function fitLaptopHeading(heading,screenWidth){
    if(!heading.dataset||!heading.querySelector)return;
    const title=heading.querySelector(':scope > h1');
    if(!title?.style)return;
    const enabled=!!compactModuleFrame()&&screenWidth>=810;
    const short=location.hash==='#dc19-vinuti-komutace'?'Smyčkové vinutí a komutace':null;
    if(short&&title.childNodes.length===1&&title.firstChild?.nodeType===3){
      if(enabled&&!title.dataset.fullLaptopTitle&&title.textContent!==short){
        title.dataset.fullLaptopTitle=title.textContent;title.setAttribute('aria-label',title.textContent);title.title=title.textContent;title.firstChild.data=short;
      }else if(!enabled&&title.dataset.fullLaptopTitle){
        title.firstChild.data=title.dataset.fullLaptopTitle;delete title.dataset.fullLaptopTitle;title.removeAttribute('aria-label');title.removeAttribute('title');
      }
    }
    if(!enabled){
      if(heading.dataset.laptopHeaderRow){
        delete heading.dataset.laptopHeaderRow;
        title.style.removeProperty('--laptop-header-title');
      }
      return;
    }
    heading.dataset.laptopHeaderRow='true';
    const style=title.style;
    if(style.getPropertyValue('--laptop-header-title'))style.removeProperty('--laptop-header-title');
    const base=parseFloat(getComputedStyle(title).fontSize);
    if(!Number.isFinite(base)||!title.clientWidth||title.scrollWidth<=title.clientWidth)return;
    const size=Math.max(15,Math.floor(base*(title.clientWidth-1)/title.scrollWidth*10)/10);
    style.setProperty('--laptop-header-title',size+'px');
    if(title.scrollWidth>title.clientWidth+1){
      heading.dataset.laptopHeaderRow='flow';
      style.removeProperty('--laptop-header-title');
    }
  }
  const lifted=new WeakMap();
  const viewportStyles=new WeakMap();
  const frameWidths=new WeakMap();
  const expandedFrameWidths=new WeakMap();
  const nativeHeadings=new WeakMap();
  const fullscreenButtons=new WeakSet();
  const expandedPanels=new Map();
  function positionExpandedPanels(){
    let changed=false;
    for(const [panel,saved]of expandedPanels){
      if(!panel.isConnected){expandedPanels.delete(panel);continue;}
      if(panel.classList.contains('expanded'))continue;
      saved.placeholder.replaceWith(panel);panel.classList.remove('module-window-expanded');
      if(!saved.nativeRefresh)panel.classList.remove('native-refresh');
      expandedPanels.delete(panel);changed=true;
    }
    for(const panel of app.querySelectorAll?.('.plotcard.expanded')||[]){
      if(expandedPanels.has(panel))continue;
      const placeholder=panel.cloneNode(false);placeholder.removeAttribute('id');
      placeholder.classList.remove('expanded');placeholder.setAttribute('aria-hidden','true');placeholder.inert=true;
      const nativeRefresh=panel.classList.contains('native-refresh');
      panel.before(placeholder);
      if(app.moveBefore)app.moveBefore(panel,null);else app.append(panel);
      panel.classList.add('module-window-expanded','native-refresh');
      expandedPanels.set(panel,{placeholder,nativeRefresh});changed=true;
    }
    if(changed)window.dispatchEvent(new Event('resize'));
  }
  const preparedDetails=new WeakSet(),detailLocations=new WeakMap(),explanationDocuments=new WeakSet();
  function flowRect(element){
    const details=element.matches('details')?element:element.closest('details');
    return (detailLocations.get(details)?.placeholder||element).getBoundingClientRect();
  }
  function closeExplanation(details){
    const saved=detailLocations.get(details);
    if(!saved)return;
    details.open=false;
    saved.placeholder.replaceWith(details);
    detailLocations.delete(details);
    saved.summary.focus({preventScroll:true});
  }
  function prepareExplanations(content){
    window.ModuleGuide?.collect(content);
    for(const details of content.querySelectorAll('details:not([data-window-placeholder])')){
      if(details.hasAttribute?.('data-guide-source'))continue;
      if(preparedDetails.has(details))continue;
      const summary=details.querySelector(':scope > summary');
      if(!summary)continue;
      preparedDetails.add(details);details.dataset.windowExplanation='true';
      summary.addEventListener('click',event=>{
        // A lesson with its own modal explanation already handled this click.
        if(event.defaultPrevented)return;
        event.preventDefault();
        if(details.open){closeExplanation(details);return;}
        const placeholder=details.cloneNode(false);
        placeholder.removeAttribute('id');placeholder.removeAttribute('data-window-explanation');
        placeholder.dataset.windowPlaceholder='true';placeholder.setAttribute('aria-hidden','true');placeholder.inert=true;
        const style=getComputedStyle(details);
        const extra=style.boxSizing==='border-box'?0:['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((n,key)=>n+(parseFloat(style[key])||0),0);
        placeholder.style.setProperty('height',(parseFloat(style.height)+extra)+'px','important');
        details.before(placeholder);detailLocations.set(details,{placeholder,summary});
        if(content.moveBefore)content.moveBefore(details,null);else content.append(details);
        details.open=true;
      });
      details.addEventListener('toggle',()=>{if(!details.open)closeExplanation(details);});
    }
    const doc=content.ownerDocument;
    if(doc&&!explanationDocuments.has(doc)){
      explanationDocuments.add(doc);
      doc.defaultView.moduleWindowFlowRect=flowRect;
      doc.addEventListener('keydown',event=>{
        if(event.key!=='Escape')return;
        const opened=doc.querySelector('details[data-window-explanation][open]');
        if(!opened)return;
        event.preventDefault();event.stopImmediatePropagation();closeExplanation(opened);
      },true);
    }
  }
  function prepareHeading(heading){
    if(!heading)return;
    const title=heading.querySelector(':scope > h1');
    const firstText=title?.firstChild;
    const prefix=firstText?.nodeType===3?firstText.data.match(/^\s*(\d{1,2})\s*\/\s+/):null;
    if(title&&!heading.querySelector(':scope > .num')){
      const catalogNumber=window.Lab?.catalog?.find(entry=>entry.id===location.hash.slice(1))?.num;
      const moduleNumber=catalogNumber||prefix?.[1];
      if(moduleNumber){
        const number=title.ownerDocument.createElement('span');
        number.className='num';number.textContent=moduleNumber;
        title.before(number);
      }
    }
    if(prefix)firstText.deleteData(0,prefix[0].length);
    const candidates=Array.from(heading.querySelectorAll('button')).filter(el=>el.dataset.moduleFullscreen||/cel[áéou]+\s*(obrazovk|okn)|fullscreen|(?:^|\s)fs(?:\s|$)/i.test([el.textContent,el.title,el.getAttribute('aria-label'),el.id].join(' ').replace(/\s+/g,' ')));
    let button=candidates.find(el=>!el.dataset.windowFullscreenCreated)||candidates[0];
    for(const duplicate of candidates)if(duplicate!==button&&duplicate.dataset.windowFullscreenCreated)duplicate.remove();
    if(!button){
      let actions=heading.querySelector('.actions');
      if(!actions){actions=document.createElement('div');actions.className='actions';heading.append(actions);}
      button=document.createElement('button');button.type='button';button.textContent='Celá obrazovka';
      button.dataset.windowFullscreenCreated='true';
      actions.append(button);
    }
    button.dataset.moduleFullscreen='true';
    window.ModuleGuide?.prepareHeading(heading,button);
    if(!fullscreenButtons.has(button)){
      fullscreenButtons.add(button);
      button.addEventListener('click',event=>{
        event.preventDefault();event.stopImmediatePropagation();
        const active=document.fullscreenElement||document.body.classList.contains('fullscreen')||document.querySelector('.plotcard.expanded');
        if(active){
          document.body.classList.remove('fullscreen');
          document.querySelectorAll('.plotcard.expanded').forEach(panel=>panel.classList.remove('expanded'));
          if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
        }else{
          document.body.classList.add('fullscreen');
          document.documentElement.requestFullscreen?.().catch(()=>{});
        }
        window.dispatchEvent(new Event('resize'));
      },true);
    }
  }
  const currentScale=element=>Number(element.style.zoom)||1;
  const isStage=element=>element?.classList?.contains('module-frame-stage')||element?.classList?.contains('machine-frame-stage');
  const frameHost=frame=>isStage(frame.parentElement)?frame.parentElement.parentElement:frame.parentElement;
  window.prepareModuleFrame=frame=>{
    if(isStage(frame.parentElement))return;
    const stage=document.createElement('div');
    stage.className='module-frame-stage';
    stage.style.cssText='position:relative;width:100%;min-width:0';
    frame.before(stage);
    if(stage.moveBefore)stage.moveBefore(frame,null);else stage.append(frame);
    frame.style.position='absolute';frame.style.top='0px';frame.style.width=DESIGN_WIDTH+'px';
    prepareHeading(frameHost(frame).querySelector(':scope > .modulehead'));
  };
  window.prepareMachineFrame=window.prepareModuleFrame;

  // The iframe is an output of fitting, never the viewport input for its content.
  // Pin viewport-dependent CSS to the host window before measuring the document.
  window.prepareImportedViewport=(frame,doc,hostHeight)=>{
    const main=doc.querySelector?.('main');
    if(main)prepareExplanations(main);
    if(main?.classList?.contains('uniform-module-layout')&&!isStage(frame.parentElement)){
      window.prepareModuleFrame(frame);
    }
    const standard=main?.classList?.contains('uniform-module-layout');
    const host=frameHost(frame);
    const available=Math.max(1,Math.floor(main?.dataset?.transformerLesson?transformerWidth(host):widthOf(host)));
    const profile=standard&&compactModuleFrame();
    if(!profile)delete doc.documentElement.dataset.laptopFrame;
    let minimumWidth=DESIGN_WIDTH;
    if(standard){
      // Measure text at the frame's expected screen scale. A fixed .8 scale
      // inflated controls on 4K, leaving a tall empty iframe after text shrank.
      const heading=host.querySelector(':scope > .modulehead');
      const expected=layoutScale(available,DESIGN_HEIGHT,availableHeight(heading||frame),heading).scale;
      setModuleTextScale(main,expected);
      // Compact layouts can use the unused width at the same text and scene scale.
      if(getComputedStyle(main).getPropertyValue?.('--module-compact-fill-width')?.trim()==='1'){
        minimumWidth=Math.max(DESIGN_WIDTH,Math.floor(widthOf(host)/expected));
      }
    }
    const expanded=expandedFrameWidths.get(frame);
    const sameWindow=expanded?.width===window.innerWidth&&expanded?.height===window.innerHeight&&expanded?.main===main;
    const width=standard?(sameWindow&&expanded?Math.max(expanded.logical,minimumWidth):minimumWidth):main?naturalWidth(main,available):available;
    frameWidths.set(frame,width);
    if(frame.style.width!==width+'px')frame.style.width=width+'px';
    if(frame.style.zoom)frame.style.removeProperty('zoom');
    let height=standard?1000:Math.max(1,Math.round(hostHeight));
    if(main&&getComputedStyle(main).getPropertyValue?.('--module-flexible-height').trim()==='1'){
      // Give a width-limited lesson the remaining window height as well. Derive
      // it from the host, never from the previously fitted child viewport.
      const heading=frameHost(frame).querySelector(':scope > .modulehead');
      if(heading){
        height=fillHeight(heading,standard?DESIGN_WIDTH:width,available);
      }
    }
    if(profile)height=fitCompactImported(frame,doc,main,host,profile);
    const root=doc.documentElement.style;
    if(root.getPropertyValue('--module-host-height')!==height+'px')root.setProperty('--module-host-height',height+'px');
    for(const style of doc.querySelectorAll('style')){
      let saved=viewportStyles.get(style);
      if(saved&&style.textContent===saved.output&&saved.height===height)continue;
      if(!saved||style.textContent!==saved.output)saved={source:style.textContent};
      // Resolve only height conditions; width breakpoints remain native CSS.
      const tokens=[];
      const source=saved.source.replace(/url\([^)]*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
        value=>'__pl_css_'+(tokens.push(value)-1)+'__');
      const pinned=source.replace(/\((min|max)-height\s*:\s*([\d.]+)px\s*\)/g,
        (_,bound,value)=>((bound==='min'?height>=+value:height<=+value)?'(min-width:0px)':'(min-width:1000000px)'))
        .replace(/(-?(?:\d*\.)?\d+)(?:d|s|l)?vh\b/g,(_,value)=>'calc(var(--module-host-height) * '+(+value/100)+')')
        .replace(/__pl_css_(\d+)__/g,(_,index)=>tokens[index]);
      saved.output=pinned;saved.height=height;viewportStyles.set(style,saved);
      if(style.textContent!==pinned)style.textContent=pinned;
    }
  };

  function widthOf(element){
    const style=getComputedStyle(element);
    // A scrollbar created by the PREVIOUS fitted layout must not narrow the
    // next viewport input. Window CSS pixels already account for browser/OS zoom.
    if(Number.isFinite(window.innerWidth)&&(element===app||element.parentElement===app)){
      const inset=el=>{const s=getComputedStyle(el);return ['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth','marginLeft','marginRight'].reduce((n,k)=>n+(parseFloat(s[k])||0),0);};
      return Math.max(1,window.innerWidth-inset(document.body)-inset(app)-(element===app?0:inset(element)));
    }
    return element.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  }

  // Derive an unscaled layout width from CSS constraints, not the last fitted
  // bounding box. Thus enlarging a module cannot change the next measurement.
  function naturalWidth(content,available){
    if(content.classList?.contains('uniform-module-layout'))return 1600;
    const style=getComputedStyle(content),limit=parseFloat(style.maxWidth);
    if(!Number.isFinite(limit)||!/^\d+(?:\.\d+)?px$/.test(style.maxWidth||''))return available;
    const extra=style.boxSizing==='border-box'?0:
      ['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((sum,key)=>sum+(parseFloat(style[key])||0),0);
    return Math.max(1,Math.min(available,Math.ceil(limit+extra)));
  }

  function collapsedHeight(content,height,scale){
    for(const section of content.querySelectorAll(':scope > details[open]')){
      if(['absolute','fixed'].includes(getComputedStyle(section).position))continue;
      const summary=section.querySelector(':scope > summary');
      if(summary)height-=(section.getBoundingClientRect().height-summary.getBoundingClientRect().height)/scale;
    }
    return height;
  }

  function positionSummaries(content,visibleHeight,scale){
    const saved=lifted.get(content)??[];
    if(visibleHeight===Infinity){
      for(const {marker,section} of saved)marker.replaceWith(section);
      lifted.delete(content);
      return;
    }
    const top=content.getBoundingClientRect().top;
    const stage=Array.from(content.children).find(row=>row.tagName!=='DETAILS'&&
      Array.from(row.querySelectorAll('svg,canvas')).some(figure=>{
        const bounds=figure.getBoundingClientRect();
        return bounds.width/scale>=160&&bounds.height/scale>=120;
      }));
    if(!stage)return;
    for(const section of content.querySelectorAll(':scope > details:not([open])')){
      const summary=section.querySelector(':scope > summary');
      if(!summary||!summary.getClientRects().length||saved.some(item=>item.section===section))continue;
      if((summary.getBoundingClientRect().bottom-top)/scale<=visibleHeight)continue;
      const marker=content.ownerDocument.createComment('Original section position');
      section.before(marker);
      stage.before(section);
      saved.push({marker,section});
    }
    if(saved.length)lifted.set(content,saved);
  }

  function fit(element,content,naturalHeight,available,width,layoutZoom){
    if(!desktop.matches&&!content.classList?.contains('uniform-module-layout')){
      element.style.removeProperty('zoom');
      element.style.removeProperty('width');
      element.style.removeProperty('transform');
      element.style.removeProperty('transform-origin');
      element.style.removeProperty('left');
      element.style.removeProperty('position');
      element.style.removeProperty('margin-bottom');
      element.style.removeProperty('margin-left');
      element.style.removeProperty('margin-right');
      element.classList.remove('module-window-fit');
      positionSummaries(content,Infinity,1);
      return;
    }
    const standard=content.classList?.contains('uniform-module-layout');
    const innerScale=element===content?currentScale(element):1;
    const closedHeight=collapsedHeight(content,naturalHeight,innerScale);
    const fittedWidth=element===content?naturalWidth(content,width):(frameWidths.get(element)||naturalWidth(content,width));
    // The viewport is a hard bound in BOTH dimensions, for every module.
    // A width-only scale (or a minimum zoom floor) can push most of a tall lesson off screen.
    const scale=layoutZoom??Math.min(width/Math.max(1,fittedWidth),Math.max(1,available)/Math.max(1,closedHeight));
    const topOffset=element===content?0:content.getBoundingClientRect().top;
    positionSummaries(content,closedHeight*scale<=available+(lifted.has(content)?-12:.5)?Infinity:available/scale-topOffset,innerScale);
    if(standard&&!(element.contentDocument&&layoutZoom!==undefined))setModuleTextScale(content,scale);
    element.classList.add('module-window-fit');
    if(element.style.width!==fittedWidth+'px')element.style.width=fittedWidth+'px';
    if(element===content&&content.dataset.windingViewport){
      // CSS zoom changes layout dimensions too; transformed overflow does not.
      element.style.zoom=String(Math.floor(scale*10000)/10000);
      element.style.removeProperty('transform');
      element.style.removeProperty('left');
      element.style.removeProperty('position');
      element.style.removeProperty('margin-bottom');
    }else if(element===content){
      const zoom=String(Math.round(scale*10000)/10000);
      if(element.style.zoom!==zoom)element.style.zoom=zoom;
    }else if(isStage(element.parentElement)){
      // The stage reserves exactly the displayed height. Keep the unzoomed
      // iframe viewport independent of browser zoom and rounded device pixels.
      const zoom=Math.floor((scale+1e-10)*10000)/10000;
      element.style.removeProperty('zoom');
      element.style.position='absolute';
      element.style.top='0px';
      element.style.left='50%';
      element.style.transform='translateX(-50%) scale('+zoom+')';
      element.style.transformOrigin='top center';
      element.style.margin='0px';
      element.parentElement.style.height=(naturalHeight*zoom)+'px';
      const heading=frameHost(element)?.querySelector?.(':scope > .modulehead');
      if(heading){
        for(const property of ['transform','left','position'])heading.style.removeProperty(property);
        heading.style.marginLeft='auto';
        heading.style.marginRight='auto';
        measureHeading(heading,fittedWidth,zoom);
      }
    }else{
      // CSS transforms do not resize the child viewport, unlike CSS zoom.
      element.style.removeProperty('zoom');
      const zoom=Math.floor((scale+1e-10)*10000)/10000;
      const transform='translateX(-50%) scale('+zoom+')';
      element.style.position='relative';
      element.style.left='50%';
      if(element.style.transform!==transform)element.style.transform=transform;
      element.style.transformOrigin='top center';
      // The host heading follows the actual fitted module edge, not the page gutter.
      const heading=element.parentElement?.querySelector?.(':scope > .modulehead');
      if(heading){
        heading.style.position='relative';
        heading.style.left='50%';
        heading.style.transform='translateX(-50%)';
        heading.style.marginLeft='0px';
        heading.style.marginRight='0px';
        measureHeading(heading,fittedWidth,zoom);
      }

      element.style.marginLeft='0px';
      element.style.marginRight='0px';
      const margin=-(naturalHeight*(1-zoom))+'px';
      if(element.style.marginBottom!==margin)element.style.marginBottom=margin;
    }
  }

  function availableHeight(element){
    const footer=document.getElementById('app-project-credit');
    const footerBounds=footer?.getBoundingClientRect();
    // Fixed footer POSITION is affected by a transient horizontal scrollbar.
    // Its reserved height and the window viewport remain stable inputs.
    let edge=Number.isFinite(footerBounds?.height)?innerHeight-footerBounds.height-(desktop.matches?0:12):Math.min(innerHeight,footerBounds?.top??innerHeight);
    const bottomInset=el=>{const s=getComputedStyle(el);return (parseFloat(s.paddingBottom)||0)+(parseFloat(s.borderBottomWidth)||0);};
    const container=element.parentElement;
    if(container===app)edge-=bottomInset(app);
    else if(container?.parentElement===app)edge-=bottomInset(app)+bottomInset(container);
    const top=element.getBoundingClientRect().top+(window.scrollY||0);
    return Math.max(1,edge-Math.max(0,top)-4);
  }

  window.fitImportedModule=(frame,content,naturalHeight)=>{
    const host=frameHost(frame);
    const heading=host.querySelector(':scope > .modulehead');
    const profile=content.classList.contains('uniform-module-layout')&&compactModuleFrame();
    if(profile&&frame.contentDocument){
      const height=fitCompactImported(frame,frame.contentDocument,content,host,profile);
      fit(frame,content,height,height*profile.scale,widthOf(host),profile.scale);
      return;
    }
    const width=content.dataset?.transformerLesson?transformerWidth(host):widthOf(host);
    // Synchronous lessons can grow horizontally after KaTeX or a mode switch.
    // Measure on the logical viewport prepared above, never on the scaled frame.
    // Enlarge the CHILD viewport before shrinking the complete visible extent;
    // shrinking a 1600px iframe alone would still clip its overflowing right edge.
    if(content.classList?.contains('uniform-module-layout')){
      const logical=frameWidths.get(frame)||DESIGN_WIDTH;
      const extent=Math.ceil(Math.max(logical,(content.scrollWidth||logical)+(content.offsetLeft||0)));
      frameWidths.set(frame,extent);
    }
    let height=Math.max(1,naturalHeight);
    let designWidth=frameWidths.get(frame)||naturalWidth(content,width);
    let availableWidth=width;
    const available=availableHeight(heading||frame);
    let {scale}=layoutScale(width,height,available,heading,designWidth);
    const doc=frame.contentDocument;
    if(doc&&compactViewport()&&content.dataset?.machineViewport==='am04-trakcni'){
      // Traction already has flexible content tracks. Feeding the minimum SVG
      // size back into the frame expands it and makes all drawn labels tiny.
      const fixed=layoutScale(width,DESIGN_HEIGHT,available,heading);
      const logical=Math.max(DESIGN_WIDTH,Math.floor(width/fixed.scale));
      frameWidths.set(frame,logical);
      setModuleTextScale(content,fixed.scale);
      frame.style.width=logical+'px';
      frame.style.height=DESIGN_HEIGHT+'px';
      content.style.setProperty('width','100%','important');
      content.style.setProperty('max-width','100%','important');
      doc.documentElement.style.setProperty('--module-host-height',DESIGN_HEIGHT+'px');
      fit(frame,content,DESIGN_HEIGHT,DESIGN_HEIGHT*fixed.scale,width,fixed.scale);
      return;
    }
    if(doc&&content.classList.contains('uniform-module-layout')){
      // Typography was resolved in prepareImportedViewport. Enlarging it again
      // after measuring changes line breaks and invalidates the measured height.
      const textScale=Number(content.style.getPropertyValue('--module-scene-scale'))||scale;
      availableWidth=widthOf(host);
      if(height>DESIGN_HEIGHT+2||designWidth>DESIGN_WIDTH){
        designWidth=Math.max(designWidth,Math.floor(availableWidth/textScale));
      }
      const root=doc.documentElement;
      const body=doc.body;
      let measuredScale=textScale;
      for(let pass=0;pass<6;pass++){
        frame.style.width=designWidth+'px';
        frame.style.height=height+'px';
        content.style.setProperty('width','100%','important');
        content.style.setProperty('max-width','100%','important');
        const rect=content.getBoundingClientRect();
        height=Math.ceil(Math.max(rect.bottom,rect.top+content.scrollHeight,body.offsetHeight)+(doc.defaultView.scrollY||0));
        if(root.scrollHeight>root.clientHeight)height=Math.max(height,root.scrollHeight);
        height+=Math.max(0,frame.clientHeight-root.clientHeight);
        scale=layoutScale(availableWidth,height,available,heading,designWidth).scale;
        // A tall panel must reflow at the final text size. Use available horizontal
        // space before shrinking the diagram, and remeasure whenever type changes.
        if(!root.style||pass===5||scale>=measuredScale*.98||scale<.12)break;
        measuredScale=scale;
        setModuleTextScale(content,measuredScale);
        designWidth=Math.max(DESIGN_WIDTH,Math.floor(availableWidth/measuredScale));
        const header=measureHeading(heading,designWidth,measuredScale);
        root.style.setProperty('--module-host-height',Math.max(DESIGN_HEIGHT,Math.floor((available-header)/measuredScale))+'px');
      }
      frameWidths.set(frame,designWidth);
      expandedFrameWidths.set(frame,{width:window.innerWidth,height:window.innerHeight,logical:designWidth,main:content});
    }
    frame.style.height=height+'px';
    fit(frame,content,height,height*scale,availableWidth,heading?scale:undefined);
  };


  // Give an instrument only domain-relevant stops. Synthetic indexes and
  // transport clocks stay smooth unless their own lesson declares a phase.
  const lessonStops={
    '01-drazky':{angle:[0,90,180,270,360]},
    '03-pohyb':{time:[0,90,180,270,360]},'05-drazkove':{time:[0,90,180,270,360]},
    '06-casoprostor':{time:[0,90,180,270,360]},'07-vinuti':{time:[0,90,180,270,360]},
    '10-asynchronni':{'Frekvence [Hz]':[25,50,60],'Násobek U/f':[1],'Rotorový odpor ×':[1]},
    '11-transformator':{angle:[0,90,180,270,360]},'12-krok':{time:[0,90,180,270,360]},
    'tocive-pole':{time:[0,90,180,270,360]},
    'em01-indukovane-napeti':{freq:[0,50,60,100,500,1000],offset:[0,90,180,270,360]},
    'em01-pohybove-napeti':{'rod-field-speed':[0],offset:[0,90,180]},
    'em02-vzajemna-indukcnost':{I:[0],angle:[0,90,180]},
    'sm01-princip':{load:[0],excitationLevel:[0,1]},
    'sm02-schema':{beta:[-90,0,90]},'sm03-torque':{beta:[-90,0,90]},'sm06-torque-origin':{beta:[-90,0,90]},
    'sm04-transients':{angle:[0,30,60,90]},'sm05-isolated':{phi:[0,30,60,90],speed:[1]},
    'sm07-dq':{angle:[-180,-90,0,90,180],amplitude:[0,1]},
    'sm08-rotor-dq':{theta:[-180,-90,0,90,180],rho:[-180,-90,0,90,180],amp:[0,1]},
    // The PMSM angle lesson computes its MTPA stop from the rotor and current.
    'sm10-pmsm-drive':{speed:[0,1500,3000,6000,9000]},
    'sm12-synchronizing':{frequency:[50],angle:[-180,-90,0,90,180]},
    'am01-princip':{frequency:[0,50,60]},'am04-trakcni':{frequency:[25,50,60,100]},
    'tr01-matematicky':{f:[50,60],phase:[0,90,180,270,360],u1:[230]},
    'tr02-magnetizacni':{freq:[50,60],phase:[0,90,180,270,360],u:[230],gap:[0,.5,1]},
    'tr04-pricna-vetev':{phase:[0,90,180,270,360]},'tr05-rozptylova-reaktance':{phase:[0,90,180,270,360]},
    'tr08-zkratovy-proud':{sn:[250,400,630,1000,1600],un:[230,400,690],uk:[4,6],xr:[1,5,10,25],alpha:[0,90,180,270,360],cursor:[0]},
    '08-zesikmeni':{'Zešikmení v drážkových roztečích':[0,1,2]},
    'dc01-princip':{'dc-position':[0,.25,.5,.75,1],'dc-amount':[0],'dc-flux':[0]},
    'dc16-bldc-poloha':{'dc-position':[0,.25,.5,.75,1]},
    'dc15-bldc':{'bc-angle':[0,60,120,180,240,300],'bc-voltage':[0,1]},
    'em04-premena':{'ee-field':[0]},'em05-reluktance':{'ee-current':[0]},
    'mat-derivace':{'range-h':[0],'range-x0':[0],'range-speed':[1]},
    'mat-slozky':{'range-p':[-180,-120,-90,0,90,120,180],'range-q':[-180,-120,-90,0,90,120,180],'range-r':[-180,-120,-90,0,90,120,180]},
    'em22-tok':{currentA:[0],currentB:[0],currentC:[0]},
    'em10-tyristory':{'Řídicí úhel':[0,30,60,90,120,150]},
    'em14-stridavy':{'Řídicí úhel':[0,30,60,90,120,150]},
    'em11-pwm':{'Kmitočet spínání':[500,1000,2000]},
    'em12-pulzni':{duty:[25,50,75],carrier:[500,1000,2000]},
    'em16-aktivni':{'Žádaný proud v ose q':[0],'Změna žádaného proudu v ose d':[0]}
  };
  const detentDocuments=new WeakMap();
  function installLessonDetents(doc,id){
    if(!doc?.querySelectorAll)return;
    if(!Object.hasOwn(lessonStops,id)){const prior=detentDocuments.get(doc);prior?.cancel?.();detentDocuments.delete(doc);return;}
    if(detentDocuments.get(doc)?.id===id)return;
    const prev=detentDocuments.get(doc);prev?.cancel?.();
    const settings=lessonStops[id],seen=new WeakMap(),active=new Map();
    const abort=new AbortController(),opts={capture:true,signal:abort.signal};
    detentDocuments.set(doc,{id,cancel:()=>abort.abort()});
    const range=e=>e?.matches?.('input[type=range]');
    function setup(el){
      if(!range(el)||el.hasAttribute('data-range-anchors'))return [];
      const names=[el.id,el.getAttribute('aria-label'),el.labels?.[0]?.textContent?.trim()];
      const chosen=names.find(name=>name&&Object.hasOwn(settings,name));
      if(!chosen)return [];
      const lo=Number(el.min),hi=Number(el.max);
      if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)return [];
      const key=[chosen,lo,hi,el.step].join('/');
      if(seen.get(el)?.key===key)return seen.get(el).values;
      const step=Number(el.step)||0;
      const values=settings[chosen].filter(v=>v>=lo&&v<=hi&&(!step||Math.abs((v-lo)/step-Math.round((v-lo)/step))<.00001));
      if(values.length){
        el.dataset.lessonDetents=values.join(',');
        el.style.setProperty('--lesson-detent-ink',values.map(v=>'radial-gradient(circle,#698c83 1px,transparent 1.7px) '+(100*(v-lo)/(hi-lo))+'% calc(100% - 1px) / 4px 4px no-repeat').join(','));
      }else if(el.dataset.lessonDetents){
        delete el.dataset.lessonDetents;el.style.removeProperty('--lesson-detent-ink');
      }
      seen.set(el,{key,values});return values;
    }
    const refresh=()=>{for(const element of doc.querySelectorAll('input[type=range]'))setup(element);};
    doc.addEventListener('pointerover',e=>setup(e.target),opts);
    doc.addEventListener('focusin',e=>setup(e.target),opts);
    doc.addEventListener('pointerdown',e=>{if(setup(e.target).length)active.set(e.pointerId,e.target);},opts);
    for(const event of ['pointerup','pointercancel'])doc.addEventListener(event,e=>active.delete(e.pointerId),opts);
    doc.addEventListener('input',e=>{
      const el=e.target;if(![...active.values()].includes(el))return;
      const values=setup(el),val=Number(el.value);
      if(!values.length||val===Number(el.min)||val===Number(el.max))return;
      const span=Number(el.max)-Number(el.min),width=el.getBoundingClientRect().width;
      const frame=doc===document?null:doc.defaultView?.frameElement;
      const zoom=frame&&frame.clientWidth?frame.getBoundingClientRect().width/frame.clientWidth:1;
      const tolerance=Math.min(.04,4/Math.max(1,width*zoom))*span+(Number(el.step)||0)/2;
      const best=values.reduce((a,b)=>Math.abs(a-val)<=Math.abs(b-val)?a:b);
      if(Math.abs(best-val)<=tolerance)el.value=String(best);
    },opts);
    refresh();
  }

  let native=null,pending=false,observedHeading=null;
  const observer=new ResizeObserver(schedule);
  const headingObserver=new MutationObserver(schedule);
  function update(){
    document.documentElement?.toggleAttribute?.('data-compact-lesson',compactViewport());
    const route=location.hash.slice(1);
    installLessonDetents(document,route);
    for(const frame of app.querySelectorAll?.('iframe')||[]){
      frame.contentDocument?.documentElement?.toggleAttribute?.('data-compact-lesson',compactViewport());
      if(frame.contentDocument)installLessonDetents(frame.contentDocument,route);
    }
    pending=false;
    positionExpandedPanels();
    const child=Array.from(app.children||[]).find(el=>!el.classList.contains('module-window-heading'))||app.firstElementChild;
    const module=location.hash&&!location.hash.startsWith('#group-')&&child&&!child.classList.contains('imported-workspace')?child:null;
    if(module!==native){
      observer.disconnect();
      headingObserver.disconnect();observedHeading=null;
      native=module;
      if(native)observer.observe(native);
    }
    const winding=!!native&&!!window.Lab?.catalog?.some(m=>m.id===location.hash.slice(1)&&['common','induction','sync'].includes(m.group));
    app.classList.toggle('winding-window-host',winding);
    app.classList.toggle('module-window-host',!!native);
    if(!native)return;
    native.classList.add('workspace','uniform-module-layout');
    // Native lessons need the same screen-scale estimate as embedded lessons.
    // Inflating text before measurement can add wrapping/overflow that later
    // disappears, leaving a narrower canvas and an unused strip at the bottom.
    const initialHeading=nativeHeadings.get(native)||native.querySelector?.(':scope > .modulehead');
    const expectedScale=layoutScale(widthOf(app),DESIGN_HEIGHT,availableHeight(initialHeading||native),initialHeading).scale;
    setModuleTextScale(native,expectedScale);
    native.dataset.nativeViewport='true';
    prepareExplanations(native);
    let heading=nativeHeadings.get(native)||native.querySelector?.(':scope > .modulehead');
    if(heading){
      prepareHeading(heading);
      nativeHeadings.set(native,heading);
      if(heading.parentElement===native){heading.classList.add('module-window-heading');native.before(heading);}
      heading.style.removeProperty('zoom');
      if(observedHeading!==heading){headingObserver.disconnect();headingObserver.observe(heading,{childList:true,subtree:true});observedHeading=heading;}
    }
    if(window.Lab?.catalog?.some(m=>m.id===location.hash.slice(1)&&['common','induction','sync'].includes(m.group))){
      native.dataset.windingViewport='true';
      native.dataset.module=location.hash.slice(1);
      native.classList.add('native-refresh');
    }
    // Keep native chart viewport units independent of the fitted CSS zoom.
    const viewportHeight='1000px';
    if(!native.style.getPropertyValue('--native-viewport-height')){
      native.style.setProperty('--native-viewport-height',viewportHeight);
    }
    const transformer=!!native.querySelector?.(':scope > .gridplots.transformer');
    const width=transformer?transformerWidth(app):widthOf(app);
    const available=availableHeight(native);
    if(heading){
      // Native and embedded lessons use the same heading size and scene fitting.
      // The lesson remains a direct app child so its renderers and CSS keep working.
      native.style.zoom='1';
      const fill=winding||['energy-workspace','dc-workspace','sp-transition'].some(name=>native.classList.contains(name))||!!native.querySelector(':scope > .gridplots');
      native.toggleAttribute('data-native-fill',fill);
      const profile=compactModuleFrame();
      if(profile){
        const height=compactHeight(profile,heading,native);
        native.style.setProperty('width',profile.width+'px','important');
        native.style.setProperty('min-width',profile.width+'px','important');
        native.style.setProperty('max-width',profile.width+'px','important');
        native.style.setProperty('--native-compact-width',profile.width+'px');
        native.style.setProperty('--native-viewport-height',height+'px');
        native.style.setProperty('height',height+'px','important');
        native.style.zoom=String(profile.scale);
        native.dataset.compactFrame='true';
        setModuleTextScale(native,profile.scale);
        heading.style.marginLeft='auto';
        heading.style.marginRight='auto';
        return;
      }
      if(native.dataset.compactFrame){
        delete native.dataset.compactFrame;
        for(const key of ['width','min-width','max-width','height','--native-viewport-height'])native.style.removeProperty(key);
        native.style.setProperty('--native-viewport-height',viewportHeight);
      }
      if(compactViewport()&&getComputedStyle(native).getPropertyValue?.('--module-compact-fill-width')?.trim()==='1'){
        native.style.setProperty('--native-compact-width',Math.max(DESIGN_WIDTH,Math.floor(width/expectedScale))+'px');
      }else native.style.removeProperty('--native-compact-width');
      const naturalWidth=Math.max(1,native.offsetWidth);
      const style=getComputedStyle(native);
      const inset=(parseFloat(style.paddingLeft)||0)+(parseFloat(style.paddingRight)||0);
      if(fill){
        const logicalHeight=fillHeight(heading,naturalWidth,width,naturalWidth-inset);
        native.style.setProperty('height',logicalHeight+'px','important');
        native.style.setProperty('--native-viewport-height',logicalHeight+'px');
      }else native.style.removeProperty('height');
      // The winding stage already has a viewport-derived height. A changing
      // legend or readout must not feed scroll overflow back into its scale.
      const naturalHeight=fill&&winding?native.offsetHeight:Math.max(native.offsetHeight,native.scrollHeight);
      const result=layoutScale(width,naturalHeight,availableHeight(heading),heading,naturalWidth,naturalWidth-inset);
      native.style.zoom=String(result.scale);
      setModuleTextScale(native,result.scale);
      heading.style.marginLeft='auto';heading.style.marginRight='auto';
      return;
    }
    // Measure at natural zoom. CSS zoom can change viewport units, wrapping and
    // scroll overflow, so measuring the fitted box feeds its output back in.
    if(winding){
      // Same contract as imported lessons: 1600 x 1000 content plus a
      // heading at the same scale. Keep the DOM intact for module handlers.
      const heading=native.querySelector(':scope > .modulehead');
      native.style.zoom='1';
      if(heading)heading.style.zoom='1';
      const {scale,headingHeight}=layoutScale(width,DESIGN_HEIGHT,available,heading);
      native.style.setProperty('height',(1000+headingHeight)+'px','important');
      native.style.zoom=String(scale);
      setModuleTextScale(native,scale);
      if(heading)heading.style.zoom='1';
      return;
    }
    const fittedZoom=native.style.zoom;
    if(desktop.matches||native.dataset.windingViewport)native.style.zoom='1';
    const naturalHeight=Math.max(native.offsetHeight,native.scrollHeight);
    native.style.zoom=fittedZoom;
    fit(native,native,naturalHeight,available,width);
  }
  // Route calls this synchronously after mount, before the browser can paint.
  window.fitWindingModule=update;
  document.fonts?.ready.then(schedule);
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  const bodyObserver=new MutationObserver(schedule);
  bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  app.addEventListener?.('load',event=>{if(event.target.tagName==='IFRAME')schedule();},true);
  window.addEventListener('hashchange',schedule);
  window.addEventListener('resize',schedule);
  // Moving between displays may change pixel density without changing CSS dimensions.
  function watchDisplayDensity(){
    window.matchMedia?.('(resolution: '+window.devicePixelRatio+'dppx)').addEventListener?.('change',()=>{
      watchDisplayDensity();
      window.dispatchEvent(new Event('resize'));
    },{once:true});
  }
  watchDisplayDensity();
  for(const event of ['input','change','click','toggle'])app.addEventListener?.(event,schedule,true);
  let browserFullscreen=false;
  document.addEventListener('fullscreenchange',()=>{
    if(document.fullscreenElement)browserFullscreen=true;
    else if(browserFullscreen){browserFullscreen=false;document.body.classList.remove('fullscreen');}
    schedule();
  });
  schedule();
})();
