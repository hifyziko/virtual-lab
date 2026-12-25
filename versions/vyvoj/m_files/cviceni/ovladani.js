(()=>{
const $=s=>document.getElementById(s);
const link='index.html';
const total=suite.reduce((sum,s)=>sum+s.variants,0);
const repo=new Map(),progress=new Set(),key='vl-cviceni-pokusy-v1';
try{for(const n of JSON.parse(localStorage.getItem(key))||[])if(suite.some(c=>c.id===n||c.alternate?.id===n))progress.add(n)}catch{}
const completed=s=>progress.has(s.id)&&(!s.alternate||progress.has(s.alternate.id));
const number=i=>String(i+1).padStart(2,'0');
let active=null,visible=null;
const apply=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
const math=s=>s.replace(/\$([^$]+)\$/g,(_,src)=>katex.renderToString(src,{throwOnError:false}));
const swap=()=>{if(visible){visible.root.hidden=true;visible=null}};
suite.forEach((s,i)=>$('jump').add(new Option(number(i)+'  '+s.title,s.id)));
function theoryLink(anchor,s){
 anchor.href=link+'#'+s.source;
 anchor.title='Otevřít výklad v nové kartě · '+s.topic;
 anchor.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>Výklad<span></span>↗';
 anchor.querySelector('span').textContent=s.topic;
 anchor.setAttribute('aria-label','Výklad k tématu '+s.topic+' (nová karta)');
}
function gallery(){
 swap();active=null;$('jump').hidden=true;$('doneCount').hidden=false;
 $('back').href=link;apply('back','← Laboratoř');$('workbench').hidden=true;$('contents').hidden=false;
 apply('name','Cvičení');$('no').hidden=true;document.title='Cvičení · Virtuální laboratoř';document.body.classList.remove('machine');
 const score=Array.from({length:7},(_,i)=>{try{return !!localStorage.getItem('vl-vector-'+i)}catch{return false}}).filter(Boolean).length;
 const complete=suite.filter(completed).length+Number(score===7);
 apply('doneCount',complete?'Splněno '+complete+' z '+(suite.length+1):(suite.length+1)+' témat · '+(total+7)+' zadání');
 $('contents').innerHTML=suite.map((s,i)=>{
  const flag=completed(s)?'✓ Splněno':s.alternate&&(progress.has(s.id)||progress.has(s.alternate.id))?'1 ze 2':s.variants+(s.variants>=5?' variant':' varianty');
  return '<article class="lessonCard">'+
    '<div class="upper"><span class="num">'+number(i)+'</span><h2><a class="lessonLink" href="#'+s.id+'">'+(s.cardTitle||s.title)+'</a></h2>'+
    '<span class="doneFlag">'+flag+'</span></div>'+
    '<a class="theoryLink" target="_blank" rel="noopener"></a>'+
    '<img class="thumb" alt="" src="'+pictures[s.id]+'">'+
    '<div class="short"><span>'+s.intro+'</span><i aria-hidden="true">→</i></div></article>';
 }).join('');
 $('contents').querySelectorAll('.theoryLink').forEach((anchor,i)=>theoryLink(anchor,suite[i]));
 const rays=Array.from({length:12},(_,i)=>'<path transform="rotate('+30*i+')" d="M32 -2H65V-7L80 0 65 7V2H32Z"/>').join('');
 $('contents').insertAdjacentHTML('beforeend','<article class="lessonCard"><div class="upper"><span class="num">'+number(suite.length)+'</span><h2><a class="lessonLink" href="index.html?cviceni=1#mat-vektorove-pole">Vektorové pole <small>· Rozpracováno</small></a></h2><span class="doneFlag">'+(score===7?'✓ Splněno':score+' ze 7')+'</span></div><a class="theoryLink" target="_blank" rel="noopener"></a><svg class="thumb" viewBox="-110 -85 220 170" aria-hidden="true"><circle r="26" fill="#ffebbc" stroke="#b57825" stroke-width="2"/><path d="M-12 0H12M0 -12V12" stroke="#965116" stroke-width="5"/><g fill="#205878">'+rays+'</g><circle r="51" fill="none" stroke="#00806a" stroke-dasharray="5 4" stroke-width="2"/></svg><div class="short"><span>Porovnejte pole v bodě s tokem plochou a integrálem po křivce.</span><i aria-hidden="true">→</i></div></article>');
 theoryLink($('contents').lastElementChild.querySelector('.theoryLink'),{source:'mat-vektorove-pole',topic:'Vektorové pole'});
}
function update(p){
 if(p!==visible)return;
 apply('steps',active.variantLabels?.[p.variant]||((active.inlineVariants?'Správně ':'Krok ')+p.n+' / '+p.total));apply('task',p.task);
 apply('msg',p.message);apply('sign',p.ok?'✓':'→');
 $('statusLine').dataset.done=String(p.ok);
 $('next').classList.toggle('primary',p.ok);
 if(p.ok&&!progress.has(p.id)){progress.add(p.id);try{localStorage.setItem(key,JSON.stringify([...progress]))}catch{}}
}
function open(s,reset=false,change=false,requested){
 if(!s){gallery();return}
 swap();active=s;const i=suite.indexOf(s);
 document.body.classList.toggle('machine',['sit','krok','motory'].includes(s.id));
 $('contents').hidden=true;$('workbench').hidden=false;$('back').href='#';apply('back','← Cvičení');apply('no',number(i));$('no').hidden=false;
 $('jump').hidden=false;$('doneCount').hidden=true;$('jump').value='';apply('name',s.title);
 document.title=s.title+' · Cvičení';
 apply('next',i===suite.length-1?'Všechna cvičení':'Další cvičení →');
 const route=requested===1&&s.alternate?s.alternate:s;
 theoryLink($('sourceLink'),route);
 const old=repo.get(route.id),variant=requested??((old?.variant||0)+(change?1:0))%s.variants;
 $('difficulty').hidden=!s.advancedFrom;
 if(s.advancedFrom)apply('difficulty',variant>=s.advancedFrom?'Základní zadání':'Těžší zadání');
 $('variant').hidden=!!s.inlineVariants;
 apply('variant',s.variantLabels?(variant?'← '+s.variantLabels[0]:s.variantLabels[1]+' →'):'Jiné zadání');
 $('variant').title=s.variantLabels?'Přejít na druhý motor':'Zadání '+(variant+1)+' z '+s.variants+'. Kliknutím vybereš další variantu.';
 if(old&&!reset){visible=old;old.root.hidden=false;update(old);window.dispatchEvent(new Event('resize'));return}
 if(old){if(typeof old.stop==='function')old.stop();old.root.remove();repo.delete(route.id)}
 const root=document.createElement('div');root.className='surface';root.dataset.lesson=s.id;$('stage').append(root);
 const p={id:route.id,root,variant,task:'',message:'',ok:false,n:1,total:1};visible=p;repo.set(route.id,p);
 p.stop=s.mount({root,variant,step:(n,total,task)=>{Object.assign(p,{n,total,task});update(p)},feedback:(ok,message)=>{
  if(p.ok===!!ok&&p.message===message)return;
  Object.assign(p,{ok:!!ok,message});update(p)
 }});
 update(p)
}
function route(){
 if($('guide').open)$('guide').close();
 const id=location.hash.slice(1),s=suite.find(t=>t.id===id||t.alternate?.id===id);
 open(s,false,false,s?.alternate?Number(id===s.alternate.id):undefined);
 window.scrollTo(0,0);
}
$('jump').onchange=e=>location.hash=e.target.value;
$('again').onclick=()=>open(active,true,false,visible.variant);
$('difficulty').onclick=()=>open(active,true,false,visible.variant>=active.advancedFrom?0:active.advancedFrom);
$('variant').onclick=()=>{
 if(active.alternate)location.hash=visible.variant?active.id:active.alternate.id;
 else open(active,true,true);
};
$('next').onclick=()=>location.hash=suite[suite.indexOf(active)+1]?.id||'';
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};
document.addEventListener('fullscreenchange',()=>apply('full',document.fullscreenElement?'Ukončit celou obrazovku':'Celá obrazovka'));
$('explain').onclick=()=>{
 apply('modalTitle',active?active.title:'Cvičení');
 $('bodyHelp').innerHTML=active?math(typeof active.help==='function'?active.help(visible.variant):active.help):'<p>Vyber pokus a postupuj po jednom kroku. První řádek říká, co máš udělat. Pod grafem vidíš výsledek svého zásahu. Přes nabídku nahoře můžeš kdykoliv přejít k jinému cvičení.</p><p>Tlačítko <b>Znovu</b> obnoví stejné zadání. Tlačítko <b>Jiné zadání</b> změní vstupní hodnoty. U každého pokusu najdeš v této nabídce nápovědu, postup řešení a námět pro výuku.</p><p>Rozpracované úlohy si stránka pamatuje do zavření. Splněná témata se ukládají do tohoto prohlížeče, pokud máš povolené místní ukládání.</p>';
 $('guide').showModal();$('guide').scrollTop=0
};
$('closeHelp').onclick=()=>$('guide').close();
$('guide').onclick=e=>{if(e.target===$('guide')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
window.addEventListener('hashchange',route);route();
})();
