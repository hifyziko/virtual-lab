/* Presentation-only experiment: the lesson renderers and physics stay intact. */
(() => {
  const home = Lab.home;
  Lab.exerciseLinks = /*EXERCISE_LINKS*/[];
  // The area sets the background; scientific colours remain unchanged.
  function applyAreaPalette(){
    const id=location.hash.slice(1),group=Lab.catalog.find(m=>m.id===id)?.group||(id.startsWith('group-')?id.slice(6):'');
    const machines=['transformer','common','induction','sync','dc'];
    const area=id==='group-area-measurements'||group==='measurement-machines'?'measurements':id==='group-area-drives'||group==='drive'||group==='converters'?'drives':id==='group-area-machines'||machines.includes(group)?'machines':id==='group-area-plasma'||group==='fusion'?'plasma':'electricity';
    const palettes={drives:['#936024','#faf0df','#faf6ed','#563e25','#e8d7bd'],electricity:['#176659','#e9f3ed','#f5f7f2','#173f3a','#cbded4'],machines:['#285da2','#eaf1fb','#f1f4fa','#203b60','#cdd9eb'],measurements:['#23616a','#e9f4f4','#f2f7f7','#203f47','#c9dee0'],plasma:['#725198','#f1ebf8','#f7f3fa','#49355c','#ded2e8']};
    const root=document.documentElement;if(id)root.dataset.tone='area';else delete root.dataset.tone;root.dataset.physicsArea=area;
    ['accent','wash','paper','ink','line'].forEach((key,i)=>root.style.setProperty('--tone-'+key,palettes[area][i]));
  }
  applyAreaPalette();window.addEventListener('hashchange',applyAreaPalette);
  const fieldArt = () => `<svg data-plain-svg viewBox="0 0 600 440" aria-hidden="true"><defs><radialGradient id="wow-field-glow"><stop stop-color="#b8f4dd"/><stop offset="1" stop-color="#b8f4dd" stop-opacity="0"/></radialGradient></defs><circle cx="300" cy="220" r="215" fill="url(#wow-field-glow)"/><g class="wow-orbits" fill="none" stroke="#138f86" stroke-width="1.4">${Array.from({length:11},(_,i)=>`<ellipse cx="300" cy="220" rx="${65+i*14}" ry="${30+i*8}" transform="rotate(${i*16} 300 220)" opacity="${.35+i*.05}"/>`).join('')}</g><g fill="#11786f"><circle cx="300" cy="220" r="20"/><circle cx="300" cy="220" r="32" fill="none" stroke="#11786f" opacity=".25"/><circle class="wow-particle" cx="465" cy="220" r="7"/></g><circle cx="300" cy="220" r="8" fill="#edfff6"/></svg>`;
  function driveArt(){
    const legs=[156,278,400].map((x,k)=>{
      const valves=[0,1].map(j=>{
        const y=j?157:85;
        return `<g transform="translate(${x} ${y})">
          <path d="M0 -24h21v15m0 16v17H0M15 -8h12m-12 15h12l-6 -14z" stroke="#78654c" stroke-width="2" fill="none"/>
          <g class="drive-valve ${j?'lower':'upper'}" style="animation-delay:${[0,-4,-2][k]}s" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
            <path d="M0 -36v22l-9 6m0 -8v32m0 -9l9 7v22m-14 -45v18m-9 -9h9"/>
            <path d="M0 14l-7 -1 3 -4z" fill="currentColor" stroke="none"/>
          </g></g>`;
      }).join('');
      return `<rect x="${x-33}" y="56" width="72" height="130" rx="8" fill="#fffdf5" stroke="#bda783"/><g fill="#15384a"><circle cx="${x}" cy="49" r="3.4"/><circle cx="${x}" cy="193" r="3.4"/></g>${valves}
        <path d="M${x} 121h46" stroke="#18394c" stroke-width="3.6"/><circle cx="${x}" cy="121" r="3.6" fill="#18394c"/><circle cx="${x+47}" cy="121" r="4" fill="white" stroke="#18394c" stroke-width="2"/>`;
    }).join('');
    return `<svg data-plain-svg class="drive-card-art" viewBox="39 29 434 261" aria-hidden="true">
      <g fill="none" stroke="#15384a" stroke-width="4"><path d="M400 49H69v53m0 38v53h331"/><circle cx="69" cy="121" r="19" fill="#fff7e1"/><path d="M63 114h12m-6 -6v12m-6 10h12" stroke-width="2"/></g>
      ${legs}<rect x="64" y="211" width="390" height="66" rx="8" fill="#142f40" stroke="#102736"/>
      <path d="M76 244h366M137 215v58m61 -58v58m61 -58v58m61 -58v58m61 -58v58" stroke="#375262" fill="none"/><path d="M76 233h61v-11h61v11h61v22h61v11h61v-11h61" stroke="#73f1c9" stroke-width="4" fill="none" stroke-linejoin="round"/>
      <g class="drive-sweep"><path d="M76 215v58" stroke="#ffc56b" stroke-dasharray="3 4"/><g class="drive-sample"><circle cx="76" cy="233" r="5.6" fill="#ffbd4e" stroke="#142f40" stroke-width="1.5"/></g></g></svg>`;
  }
  function theoryArt(){
    const trace=(mid,height,squared)=>Array.from({length:161},(_,i)=>{
      const v=Math.sin(i*Math.PI/40);
      return (i?'L':'M')+(70+2*i)+' '+(mid-height*(squared?v*v:v)).toFixed(2);
    }).join(' ');
    return `<svg class="theory-scope" data-plain-svg viewBox="15 18 450 264" aria-hidden="true"><rect x="35" y="35" width="405" height="214" rx="19" fill="#cfdfdf" stroke="#76949d" stroke-width="3"/><rect x="52" y="52" width="355" height="177" rx="10" fill="#193d4c"/>
    <path d="M65 107h332M65 206h332 M110 58v162m40 -162v162m40 -162v162m40 -162v162m40 -162v162m40 -162v162m40 -162v162" stroke="#365b65" fill="none"/>
    <path d="${trace(107,39,false)}" fill="none" stroke="#7ee6db" stroke-width="4"/><path d="${trace(206,48,true)} L390 206H70Z" fill="#f7ba5a" fill-opacity=".2" stroke="#edb464" stroke-width="3"/>
    <path class="theory-cursor" d="M70 60v158" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/><circle cx="423" cy="78" r="7" fill="#739298"/><circle cx="423" cy="103" r="7" fill="#739298"/><path d="M75 250v7h46v-7m231 0v7h46v-7" fill="#59727e"/></svg>`;
  }
  function measurementArt(){
    return `<svg data-plain-svg viewBox="0 0 360 205" aria-hidden="true" focusable="false">
      <g fill="none" stroke-linecap="round">
        <path d="M146 145v16c0 26-30 30-58 21-23-8-34-27-48-47" stroke="#b97a36" stroke-width="6"/>
        <path d="M214 145v16c0 26 30 30 58 21 23-8 34-27 48-47" stroke="#24776f" stroke-width="6"/>
        <path d="m40 135-7-10m287 10 7-10" stroke="#274b57" stroke-width="5"/>
      </g>
      <rect x="99" y="23" width="162" height="133" rx="19" fill="#d5e5e6" stroke="#87a6ad" stroke-width="2"/>
      <rect x="113" y="37" width="134" height="87" rx="11" fill="#173b48"/>
      <path d="M130 94a60 60 0 0 1 100 0" fill="none" stroke="#9fcecc" stroke-width="2"/>
      <path d="m135 89 7 6m5-18 6 7m9-14 3 8m15-11v8m18-5-3 8m18-1-6 7m18 5-7 6" fill="none" stroke="#b3e1dd" stroke-width="2" stroke-linecap="round"/>
      <path class="measurement-needle" d="M177 111 180 68 183 111Z" fill="#f2bd6d"/>
      <circle cx="180" cy="110" r="5" fill="#f2bd6d"/>
      <circle cx="146" cy="141" r="7" fill="#b97a36" stroke="#f2f8f8" stroke-width="2"/>
      <circle cx="214" cy="141" r="7" fill="#24776f" stroke="#f2f8f8" stroke-width="2"/>
    </svg>`;
  }
  // One application-level preference listener. Never retain a previous card.
  const iterMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const iterImage = () => iterMotion.matches ? 'shared/fusion/iter-card-still.webp' : 'shared/fusion/iter-card-motion.webp';
  iterMotion.addEventListener('change', () => {
    document.querySelectorAll('.iter-card-scene picture img').forEach(image => {
      image.src = iterImage();
    });
  });
  const tokamakCardArt = () => `<div class="iter-card-scene" aria-hidden="true">
    <picture>
      <img src="${iterImage()}" alt="" width="720" height="492" loading="lazy">
    </picture>
    <canvas hidden></canvas>
  </div>`;
  // Complete four-pole interior-PM section generated by SyncMachineArt.
  const machineArt = () => {
    const t=document.createElement('template');
    t.innerHTML='<div class="wow-machine-art"><svg data-plain-svg viewBox="0 0 600 440" role="img" aria-label="Úplný řez IPMSM: pevný stator s vinutím a rotor se zapuštěnými magnety"><g transform="translate(300 220) scale(.86) translate(-280 -267)">'+"<defs><clipPath id=\"directory-pmsm-iron\"><circle r=\"147\"/></clipPath></defs><circle cx=\"280\" cy=\"267\" r=\"211\" fill=\"#e7eeec\" stroke=\"#8caaa3\" stroke-width=\"2\"/><circle cx=\"280\" cy=\"267\" r=\"153\" fill=\"#fafcfb\" stroke=\"#c4d3ce\"/><circle cx=\"280\" cy=\"267\" r=\"207\" fill=\"none\" stroke=\"#becfc9\" stroke-width=\".6\"/><path transform=\"translate(280 267) rotate(0)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-14.999999999999998)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-29.999999999999996)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-45)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-59.99999999999999)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-75)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-90)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-105)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-119.99999999999999)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-135)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-150)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-165)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-180)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-195)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-210)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-224.99999999999997)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-239.99999999999997)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-255.00000000000003)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-270)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-285)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-300)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-315)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-330)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><path transform=\"translate(280 267) rotate(-344.99999999999994)\" d=\"M153 -3L179 -3L179 -8Q179 -10 182 -10L199 -10Q202 -10 202 -7L202 7Q202 10 199 10L182 10Q179 10 179 8L179 3L153 3\" fill=\"#f8faf9\" stroke=\"#a9bdb6\" stroke-width=\"1\"/><g transform=\"translate(280 267) rotate(0)\"><g fill=\"#f3eee3\" stroke=\"#b9781c\" stroke-width=\"2\"><circle r=\"147\"/></g><g clip-path=\"url(#directory-pmsm-iron)\" stroke=\"#d4c5a6\" stroke-width=\".4\" opacity=\".28\"><path d=\"M-150 -144H150\"/><path d=\"M-150 -138H150\"/><path d=\"M-150 -132H150\"/><path d=\"M-150 -126H150\"/><path d=\"M-150 -120H150\"/><path d=\"M-150 -114H150\"/><path d=\"M-150 -108H150\"/><path d=\"M-150 -102H150\"/><path d=\"M-150 -96H150\"/><path d=\"M-150 -90H150\"/><path d=\"M-150 -84H150\"/><path d=\"M-150 -78H150\"/><path d=\"M-150 -72H150\"/><path d=\"M-150 -66H150\"/><path d=\"M-150 -60H150\"/><path d=\"M-150 -54H150\"/><path d=\"M-150 -48H150\"/><path d=\"M-150 -42H150\"/><path d=\"M-150 -36H150\"/><path d=\"M-150 -30H150\"/><path d=\"M-150 -24H150\"/><path d=\"M-150 -18H150\"/><path d=\"M-150 -12H150\"/><path d=\"M-150 -6H150\"/><path d=\"M-150 0H150\"/><path d=\"M-150 6H150\"/><path d=\"M-150 12H150\"/><path d=\"M-150 18H150\"/><path d=\"M-150 24H150\"/><path d=\"M-150 30H150\"/><path d=\"M-150 36H150\"/><path d=\"M-150 42H150\"/><path d=\"M-150 48H150\"/><path d=\"M-150 54H150\"/><path d=\"M-150 60H150\"/><path d=\"M-150 66H150\"/><path d=\"M-150 72H150\"/><path d=\"M-150 78H150\"/><path d=\"M-150 84H150\"/><path d=\"M-150 90H150\"/><path d=\"M-150 96H150\"/><path d=\"M-150 102H150\"/><path d=\"M-150 108H150\"/><path d=\"M-150 114H150\"/><path d=\"M-150 120H150\"/><path d=\"M-150 126H150\"/><path d=\"M-150 132H150\"/><path d=\"M-150 138H150\"/><path d=\"M-150 144H150\"/></g></g><g class=\"native-ipm-cavities\" transform=\"translate(280 267) rotate(0)\"><path d=\"M116.53,62.18L119.06,68.75L121.59,75.31L126.49,65.92L131.38,56.52L120.49,28.26L109.61,-0.00L120.49,-28.26L131.38,-56.52L126.49,-65.92L121.59,-75.31L119.06,-68.75L116.53,-62.18L114.68,-62.89L112.83,-63.61L101.95,-35.38L91.08,-7.16L92.93,-6.45L94.78,-5.73L94.06,-3.86L93.34,-1.99L93.34,-0.00L93.34,1.99L94.06,3.86L94.78,5.73L92.93,6.45L91.08,7.16L101.95,35.38L112.83,63.61L114.68,62.89Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M96.80,88.31L96.82,88.36L96.83,88.41L101.05,92.62L105.26,96.83L109.33,92.00L113.39,87.17L96.60,43.59L79.80,-0.00L96.60,-43.59L113.39,-87.17L109.33,-92.00L105.26,-96.83L101.05,-92.62L96.83,-88.41L96.82,-88.36L96.80,-88.31L94.94,-89.03L93.09,-89.74L77.18,-48.45L61.27,-7.16L63.13,-6.45L64.98,-5.73L64.26,-3.86L63.54,-1.99L63.54,-0.00L63.54,1.99L64.26,3.86L64.98,5.73L63.13,6.45L61.27,7.16L77.18,48.45L93.09,89.74L94.94,89.03Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M62.18,-116.53L68.75,-119.06L75.31,-121.59L65.92,-126.49L56.52,-131.38L28.26,-120.49L0.00,-109.61L-28.26,-120.49L-56.52,-131.38L-65.92,-126.49L-75.31,-121.59L-68.75,-119.06L-62.18,-116.53L-62.89,-114.68L-63.61,-112.83L-35.38,-101.95L-7.16,-91.08L-6.45,-92.93L-5.73,-94.78L-3.86,-94.06L-1.99,-93.34L0.00,-93.34L1.99,-93.34L3.86,-94.06L5.73,-94.78L6.45,-92.93L7.16,-91.08L35.38,-101.95L63.61,-112.83L62.89,-114.68Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M88.31,-96.80L88.36,-96.82L88.41,-96.83L92.62,-101.05L96.83,-105.26L92.00,-109.33L87.17,-113.39L43.59,-96.60L0.00,-79.80L-43.59,-96.60L-87.17,-113.39L-92.00,-109.33L-96.83,-105.26L-92.62,-101.05L-88.41,-96.83L-88.36,-96.82L-88.31,-96.80L-89.03,-94.94L-89.74,-93.09L-48.45,-77.18L-7.16,-61.27L-6.45,-63.13L-5.73,-64.98L-3.86,-64.26L-1.99,-63.54L0.00,-63.54L1.99,-63.54L3.86,-64.26L5.73,-64.98L6.45,-63.13L7.16,-61.27L48.45,-77.18L89.74,-93.09L89.03,-94.94Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M-116.53,-62.18L-119.06,-68.75L-121.59,-75.31L-126.49,-65.92L-131.38,-56.52L-120.49,-28.26L-109.61,-0.00L-120.49,28.26L-131.38,56.52L-126.49,65.92L-121.59,75.31L-119.06,68.75L-116.53,62.18L-114.68,62.89L-112.83,63.61L-101.95,35.38L-91.08,7.16L-92.93,6.45L-94.78,5.73L-94.06,3.86L-93.34,1.99L-93.34,-0.00L-93.34,-1.99L-94.06,-3.86L-94.78,-5.73L-92.93,-6.45L-91.08,-7.16L-101.95,-35.38L-112.83,-63.61L-114.68,-62.89Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M-96.80,-88.31L-96.82,-88.36L-96.83,-88.41L-101.05,-92.62L-105.26,-96.83L-109.33,-92.00L-113.39,-87.17L-96.60,-43.59L-79.80,-0.00L-96.60,43.59L-113.39,87.17L-109.33,92.00L-105.26,96.83L-101.05,92.62L-96.83,88.41L-96.82,88.36L-96.80,88.31L-94.94,89.03L-93.09,89.74L-77.18,48.45L-61.27,7.16L-63.13,6.45L-64.98,5.73L-64.26,3.86L-63.54,1.99L-63.54,-0.00L-63.54,-1.99L-64.26,-3.86L-64.98,-5.73L-63.13,-6.45L-61.27,-7.16L-77.18,-48.45L-93.09,-89.74L-94.94,-89.03Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M-62.18,116.53L-68.75,119.06L-75.31,121.59L-65.92,126.49L-56.52,131.38L-28.26,120.49L-0.00,109.61L28.26,120.49L56.52,131.38L65.92,126.49L75.31,121.59L68.75,119.06L62.18,116.53L62.89,114.68L63.61,112.83L35.38,101.95L7.16,91.08L6.45,92.93L5.73,94.78L3.86,94.06L1.99,93.34L-0.00,93.34L-1.99,93.34L-3.86,94.06L-5.73,94.78L-6.45,92.93L-7.16,91.08L-35.38,101.95L-63.61,112.83L-62.89,114.68Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/><path d=\"M-88.31,96.80L-88.36,96.82L-88.41,96.83L-92.62,101.05L-96.83,105.26L-92.00,109.33L-87.17,113.39L-43.59,96.60L-0.00,79.80L43.59,96.60L87.17,113.39L92.00,109.33L96.83,105.26L92.62,101.05L88.41,96.83L88.36,96.82L88.31,96.80L89.03,94.94L89.74,93.09L48.45,77.18L7.16,61.27L6.45,63.13L5.73,64.98L3.86,64.26L1.99,63.54L-0.00,63.54L-1.99,63.54L-3.86,64.26L-5.73,64.98L-6.45,63.13L-7.16,61.27L-48.45,77.18L-89.74,93.09L-89.03,94.94Z\" fill=\"#fafcfb\" stroke=\"#b2bdb5\" stroke-width=\".8\"/></g><g transform=\"translate(280 267) rotate(0)\"></g><g transform=\"translate(471 267) rotate(0)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(464.49183282121203 217.56556238541853) rotate(-14.999999999999998)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(445.4108521228278 171.5) rotate(-29.999999999999996)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(415.0573952066306 131.94260479336944) rotate(-45)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(375.5 101.58914787717222) rotate(-59.99999999999999)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(329.43443761458144 82.50816717878794) rotate(-75)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(280 76) rotate(-90)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(230.56556238541856 82.50816717878794) rotate(-105)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(184.50000000000006 101.5891478771722) rotate(-119.99999999999999)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(144.94260479336944 131.9426047933694) rotate(-135)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(114.5891478771722 171.5) rotate(-150)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(95.50816717878797 217.5655623854185) rotate(-165)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(89 267) rotate(-180)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(95.50816717878794 316.4344376145815) rotate(-195)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(114.5891478771722 362.49999999999994) rotate(-210)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(144.94260479336936 402.05739520663053) rotate(-224.99999999999997)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(184.49999999999991 432.41085212282775) rotate(-239.99999999999997)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(230.56556238541856 451.49183282121203) rotate(-255.00000000000003)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#527fb8\" fill-opacity=\".24\" stroke=\"#527fb8\" stroke-width=\".9\"/></g><g transform=\"translate(279.99999999999994 458) rotate(-270)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(329.4344376145814 451.49183282121203) rotate(-285)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(375.5 432.4108521228278) rotate(-300)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(415.05739520663053 402.05739520663064) rotate(-315)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#aba044\" fill-opacity=\".24\" stroke=\"#aba044\" stroke-width=\".9\"/></g><g transform=\"translate(445.4108521228277 362.5000000000001) rotate(-330)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(464.49183282121203 316.4344376145816) rotate(-344.99999999999994)\"><rect x=\"-8\" y=\"-6\" width=\"16\" height=\"12\" rx=\"3\" fill=\"#cf5d4c\" fill-opacity=\".24\" stroke=\"#cf5d4c\" stroke-width=\".9\"/></g><g transform=\"translate(280 267) rotate(0)\"><g class=\"native-ipm-magnet\"><path d=\"M102.36,-86.17L93.09,-89.74L77.18,-48.45L61.27,-7.16L70.54,-3.59L70.54,-3.59Z\" fill=\"#527fb8\"/><path d=\"M102.36,-86.17L102.36,-86.17L70.54,-3.59L79.81,-0.02L95.72,-41.31L111.63,-82.60Z\" fill=\"#cf5d4c\"/><path d=\"M102.36,-86.17L93.09,-89.74L77.18,-48.45L61.27,-7.16L70.54,-3.59L79.81,-0.02L95.72,-41.31L111.63,-82.60Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M70.54,3.59L70.54,3.59L61.27,7.16L77.18,48.45L93.09,89.74L102.36,86.17Z\" fill=\"#527fb8\"/><path d=\"M111.63,82.60L95.72,41.31L79.81,0.02L70.54,3.59L102.36,86.17L102.36,86.17Z\" fill=\"#cf5d4c\"/><path d=\"M111.63,82.60L95.72,41.31L79.81,0.02L70.54,3.59L61.27,7.16L77.18,48.45L93.09,89.74L102.36,86.17Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M122.09,-60.04L112.83,-63.61L101.95,-35.38L91.08,-7.16L100.34,-3.59L122.09,-60.04Z\" fill=\"#527fb8\"/><path d=\"M100.34,-3.59L100.34,-3.59L109.61,-0.02L120.49,-28.24L131.36,-56.47L122.09,-60.04Z\" fill=\"#cf5d4c\"/><path d=\"M122.09,-60.04L112.83,-63.61L101.95,-35.38L91.08,-7.16L100.34,-3.59L109.61,-0.02L120.49,-28.24L131.36,-56.47Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M100.34,3.59L91.08,7.16L101.95,35.38L112.83,63.61L122.09,60.04L122.09,60.04Z\" fill=\"#527fb8\"/><path d=\"M131.36,56.47L120.49,28.24L109.61,0.02L100.34,3.59L100.34,3.59L122.09,60.04Z\" fill=\"#cf5d4c\"/><path d=\"M131.36,56.47L120.49,28.24L109.61,0.02L100.34,3.59L91.08,7.16L101.95,35.38L112.83,63.61L122.09,60.04Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-86.17,-102.36L-86.17,-102.36L-3.59,-70.54L-0.02,-79.81L-41.31,-95.72L-82.60,-111.63Z\" fill=\"#527fb8\"/><path d=\"M-86.17,-102.36L-89.74,-93.09L-48.45,-77.18L-7.16,-61.27L-3.59,-70.54L-3.59,-70.54Z\" fill=\"#cf5d4c\"/><path d=\"M-86.17,-102.36L-89.74,-93.09L-48.45,-77.18L-7.16,-61.27L-3.59,-70.54L-0.02,-79.81L-41.31,-95.72L-82.60,-111.63Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M82.60,-111.63L41.31,-95.72L0.02,-79.81L3.59,-70.54L86.17,-102.36L86.17,-102.36Z\" fill=\"#527fb8\"/><path d=\"M3.59,-70.54L3.59,-70.54L7.16,-61.27L48.45,-77.18L89.74,-93.09L86.17,-102.36Z\" fill=\"#cf5d4c\"/><path d=\"M82.60,-111.63L41.31,-95.72L0.02,-79.81L3.59,-70.54L7.16,-61.27L48.45,-77.18L89.74,-93.09L86.17,-102.36Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-3.59,-100.34L-3.59,-100.34L-0.02,-109.61L-28.24,-120.49L-56.47,-131.36L-60.04,-122.09Z\" fill=\"#527fb8\"/><path d=\"M-60.04,-122.09L-63.61,-112.83L-35.38,-101.95L-7.16,-91.08L-3.59,-100.34L-60.04,-122.09Z\" fill=\"#cf5d4c\"/><path d=\"M-60.04,-122.09L-63.61,-112.83L-35.38,-101.95L-7.16,-91.08L-3.59,-100.34L-0.02,-109.61L-28.24,-120.49L-56.47,-131.36Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M56.47,-131.36L28.24,-120.49L0.02,-109.61L3.59,-100.34L3.59,-100.34L60.04,-122.09Z\" fill=\"#527fb8\"/><path d=\"M3.59,-100.34L7.16,-91.08L35.38,-101.95L63.61,-112.83L60.04,-122.09L60.04,-122.09Z\" fill=\"#cf5d4c\"/><path d=\"M56.47,-131.36L28.24,-120.49L0.02,-109.61L3.59,-100.34L7.16,-91.08L35.38,-101.95L63.61,-112.83L60.04,-122.09Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-102.36,86.17L-93.09,89.74L-77.18,48.45L-61.27,7.16L-70.54,3.59L-70.54,3.59Z\" fill=\"#527fb8\"/><path d=\"M-102.36,86.17L-102.36,86.17L-70.54,3.59L-79.81,0.02L-95.72,41.31L-111.63,82.60Z\" fill=\"#cf5d4c\"/><path d=\"M-102.36,86.17L-93.09,89.74L-77.18,48.45L-61.27,7.16L-70.54,3.59L-79.81,0.02L-95.72,41.31L-111.63,82.60Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-70.54,-3.59L-70.54,-3.59L-61.27,-7.16L-77.18,-48.45L-93.09,-89.74L-102.36,-86.17Z\" fill=\"#527fb8\"/><path d=\"M-111.63,-82.60L-95.72,-41.31L-79.81,-0.02L-70.54,-3.59L-102.36,-86.17L-102.36,-86.17Z\" fill=\"#cf5d4c\"/><path d=\"M-111.63,-82.60L-95.72,-41.31L-79.81,-0.02L-70.54,-3.59L-61.27,-7.16L-77.18,-48.45L-93.09,-89.74L-102.36,-86.17Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-122.09,60.04L-112.83,63.61L-101.95,35.38L-91.08,7.16L-100.34,3.59L-122.09,60.04Z\" fill=\"#527fb8\"/><path d=\"M-100.34,3.59L-100.34,3.59L-109.61,0.02L-120.49,28.24L-131.36,56.47L-122.09,60.04Z\" fill=\"#cf5d4c\"/><path d=\"M-122.09,60.04L-112.83,63.61L-101.95,35.38L-91.08,7.16L-100.34,3.59L-109.61,0.02L-120.49,28.24L-131.36,56.47Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-100.34,-3.59L-91.08,-7.16L-101.95,-35.38L-112.83,-63.61L-122.09,-60.04L-122.09,-60.04Z\" fill=\"#527fb8\"/><path d=\"M-131.36,-56.47L-120.49,-28.24L-109.61,-0.02L-100.34,-3.59L-100.34,-3.59L-122.09,-60.04Z\" fill=\"#cf5d4c\"/><path d=\"M-131.36,-56.47L-120.49,-28.24L-109.61,-0.02L-100.34,-3.59L-91.08,-7.16L-101.95,-35.38L-112.83,-63.61L-122.09,-60.04Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M86.17,102.36L86.17,102.36L3.59,70.54L0.02,79.81L41.31,95.72L82.60,111.63Z\" fill=\"#527fb8\"/><path d=\"M86.17,102.36L89.74,93.09L48.45,77.18L7.16,61.27L3.59,70.54L3.59,70.54Z\" fill=\"#cf5d4c\"/><path d=\"M86.17,102.36L89.74,93.09L48.45,77.18L7.16,61.27L3.59,70.54L0.02,79.81L41.31,95.72L82.60,111.63Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-82.60,111.63L-41.31,95.72L-0.02,79.81L-3.59,70.54L-86.17,102.36L-86.17,102.36Z\" fill=\"#527fb8\"/><path d=\"M-3.59,70.54L-3.59,70.54L-7.16,61.27L-48.45,77.18L-89.74,93.09L-86.17,102.36Z\" fill=\"#cf5d4c\"/><path d=\"M-82.60,111.63L-41.31,95.72L-0.02,79.81L-3.59,70.54L-7.16,61.27L-48.45,77.18L-89.74,93.09L-86.17,102.36Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M3.59,100.34L3.59,100.34L0.02,109.61L28.24,120.49L56.47,131.36L60.04,122.09Z\" fill=\"#527fb8\"/><path d=\"M60.04,122.09L63.61,112.83L35.38,101.95L7.16,91.08L3.59,100.34L60.04,122.09Z\" fill=\"#cf5d4c\"/><path d=\"M60.04,122.09L63.61,112.83L35.38,101.95L7.16,91.08L3.59,100.34L0.02,109.61L28.24,120.49L56.47,131.36Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g><g class=\"native-ipm-magnet\"><path d=\"M-56.47,131.36L-28.24,120.49L-0.02,109.61L-3.59,100.34L-3.59,100.34L-60.04,122.09Z\" fill=\"#527fb8\"/><path d=\"M-3.59,100.34L-7.16,91.08L-35.38,101.95L-63.61,112.83L-60.04,122.09L-60.04,122.09Z\" fill=\"#cf5d4c\"/><path d=\"M-56.47,131.36L-28.24,120.49L-0.02,109.61L-3.59,100.34L-7.16,91.08L-35.38,101.95L-63.61,112.83L-60.04,122.09Z\" fill=\"none\" stroke=\"#7c7165\" stroke-width=\".7\"/></g></g><circle cx=\"401\" cy=\"267\" r=\"10\" fill=\"#fffaf0\" fill-opacity=\".94\"/><text x=\"401\" y=\"271\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"600\" style=\"fill:#976318\">S</text><circle cx=\"280\" cy=\"146\" r=\"10\" fill=\"#fffaf0\" fill-opacity=\".94\"/><text x=\"280\" y=\"150\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"600\" style=\"fill:#976318\">J</text><circle cx=\"159\" cy=\"267\" r=\"10\" fill=\"#fffaf0\" fill-opacity=\".94\"/><text x=\"159\" y=\"271\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"600\" style=\"fill:#976318\">S</text><circle cx=\"280\" cy=\"388\" r=\"10\" fill=\"#fffaf0\" fill-opacity=\".94\"/><text x=\"280\" y=\"392\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"600\" style=\"fill:#976318\">J</text><circle cx=\"280\" cy=\"267\" r=\"51.648648648648646\" fill=\"#d6dedb\" stroke=\"#8caaa3\"/><circle cx=\"280\" cy=\"267\" r=\"8\" fill=\"#fff\"/><path d=\"M276 245h8v8h-8Z\" fill=\"#b9c9c3\"/>"+'</g></svg></div>';
    const section=t.content.querySelector('svg>g');
    // Bring slot bodies and their conductors toward the bore; retain the shared
    // renderer's tooth openings and leave a substantial outer stator yoke.
    for(const slot of section.querySelectorAll(':scope > path')){
      if((slot.getAttribute('d')||'').startsWith('M153 -3'))slot.setAttribute('d','M153 -3L157 -3L157 -8Q157 -10 160 -10L177 -10Q180 -10 180 -7L180 7Q180 10 177 10L160 10Q157 10 157 8L157 3L153 3');
    }
    for(const winding of section.querySelectorAll(':scope > g')){
      if(!winding.querySelector(':scope > rect[width="16"][height="12"]'))continue;
      const transform=winding.getAttribute('transform')||'';
      winding.setAttribute('transform',transform.replace(/translate\(([-\d.]+) ([-\d.]+)\)/,(_,x,y)=>'translate('+(280+(Number(x)-280)*169/191)+' '+(267+(Number(y)-267)*169/191)+')'));
    }
    const rotating=[...section.children].filter(e=>(e.tagName==='g'&&(e.getAttribute('transform')||'').startsWith('translate(280 267) rotate('))||(e.tagName==='circle'&&e.getAttribute('r')==='10')||(e.tagName==='text'&&/^[SJ]$/.test(e.textContent)));
    for(const e of rotating){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.classList.add('wow-pmsm-rotor');e.before(g);g.append(e);}
    return t.innerHTML;
  };
  const onlineGames = 'https://hifyziko.github.io/escape-games/';
  const covers = ['U995/hra/docs/rozcestnik.jpg', 'Dabing/documentation/hra/unikovka/strojovna-tg2.jpg', 'Dabing/documentation/stola.jpg'];
  // Lab.home vrací HTML. Událost zachytíme až na skutečné dlaždici po vykreslení.
  document.addEventListener('error', event => {
    const image = event.target;
    if (!image.matches?.('.hry-card > img') || !image.src.startsWith('file:')) return;
    image.parentElement.href = onlineGames;
    image.src = onlineGames + covers[0];
  }, true);
  document.addEventListener('load', event => {
    const first = event.target;
    if (!first.matches?.('.hry-card > img') || first.dataset.slide) return;
    const card = first.parentElement;
    const base = first.src.startsWith('file:') ? 'hry/' : onlineGames;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, current = first;
    async function rotate() {
      if (!card.isConnected) return;
      if (!document.hidden && !motion.matches && card.getBoundingClientRect().bottom > 0) {
        index = (index + 1) % covers.length;
        const next = new Image();
        next.alt = '';
        next.dataset.slide = String(index);
        next.src = base + covers[index];
        try {
          await next.decode();
          if (!card.isConnected) return;
          current.after(next);
          await next.animate([{opacity: 0}, {opacity: 1}], {duration: 950, easing: 'ease-in-out'}).finished;
          current.remove();
          current = next;
        } catch {
          next.remove(); // Při výpadku zůstane poslední načtený snímek.
        }
      }
      setTimeout(rotate, 5000);
    }
    setTimeout(rotate, 5000);
  }, true);
  Lab.home = function () {
    const t = document.createElement('template');
    t.innerHTML = home.call(this);
    const root = t.content.querySelector('.physics-home');
    root.classList.add('wow-home');
    const area = root.dataset.physicsArea;
    const hero = root.querySelector('.hero');
    const branding = hero.querySelector('.home-brand');
    if (branding) {
      branding.className = 'wow-partners';
      branding.setAttribute('aria-label', 'Hi! Fyziko a RICE PowerLab');
      // A quiet signature beneath the introduction, retaining original logos.
      branding.querySelector(':scope > span')?.remove();
      const logo = branding.querySelector(':scope > .home-logo');
      if (logo) {
        const frame = document.createElement('div');
        frame.className = 'wow-hi-frame';
        logo.before(frame);
        frame.append(logo);
      }
      hero.querySelector('h1').parentElement.append(branding);
    }
    const art = id => id === 'theory' ? theoryArt() : id === 'plasma' ? tokamakCardArt() : id === 'drives' ? driveArt() : id === 'machines' ? machineArt() : id === 'measurements' ? measurementArt() : fieldArt();
    const scene = document.createElement('div');
    scene.className = 'wow-scene';
    scene.innerHTML = art(area || 'electricity') + '<span class="wow-scene-caption">POZOROVAT · ZKOUMAT · POROZUMĚT</span>';
    hero.append(scene);
    if (!area) {
      root.querySelector('.physics-navigation').remove();
      hero.querySelector('.eyebrow').textContent = 'VIRTUÁLNÍ LABORATOŘ FYZIKY';
      hero.querySelector('h1').innerHTML = 'Fyzika, kterou <em>rozhýbete.</em>';
      hero.querySelector('p').textContent = 'Zkoumejte fyzikální jevy, objevujte souvislosti a porozumějte jejich podstatě.';
      const video = hero.querySelector('.hero-video');
      if (video && branding) {
        const links = document.createElement('div');
        links.className = 'wow-hero-links';
        video.before(links);
        links.append(video, branding);
      }
      const label = document.createElement('div');
      label.className = 'wow-worlds-heading';
      const localGames = location.protocol === 'file:';
      label.innerHTML = `<h2>Oblasti laboratoře</h2>
        <a class="hry-card" href="${localGames ? 'hry/index.html' : onlineGames}">
          <img src="${localGames ? 'hry/' : onlineGames}${covers[0]}" alt="" decoding="async">
          <span class="hry-copy"><span class="hry-info">3 PŘÍBĚHY · ČESKÝ DABING</span>
          <span class="hry-title">Únikové hry</span><span class="hry-link">Vyberte si příběh</span></span>
          <span class="hry-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3.8Q5 1.8 6.9 2.8L21 11Q22.8 12 21 13L6.9 21.2Q5 22.2 5 20.2Z"/></svg></span>
        </a>`;
      root.querySelector('.physics-areas').before(label);
    }
    for (const card of root.querySelectorAll('.physics-area-link')) {
      const id = card.getAttribute('href').slice('#group-area-'.length);
      const visual = document.createElement('div');
      visual.className = 'wow-card-art';
      // Unique IDs prevent gradient collisions between the hero and cards.
      visual.innerHTML = art(id).replaceAll('wow-field-glow','wow-card-field-glow');
      card.prepend(visual);
      card.querySelector('strong').innerHTML = 'Vstoupit do oblasti <span aria-hidden="true">↗</span>';
    }
    if (!area) {
      const exercises = document.createElement('a');
      exercises.className = 'physics-area-link area-cviceni';
      exercises.href = 'cviceni.html';
      exercises.innerHTML = "__EXERCISE_CARD__";
      const grid = root.querySelector('.physics-areas');
      const measurements = grid.querySelector('.area-measurements');
      const divider = document.createElement('hr');
      divider.className = 'practice-divider';
      const gallery = document.createElement('a');
      gallery.className = 'physics-area-link area-machine-gallery';
      gallery.href = 'konstrukce/index.html';
      gallery.innerHTML = '<div class="wow-card-art"><img src="konstrukce/obrazy/hero.webp" alt="" loading="lazy" decoding="async"></div><span class="eyebrow">KONSTRUKCE STROJŮ</span><h2>3D prohlídky</h2><p>Prohlédněte si konstrukci motorů, generátorů a transformátorů.</p><strong>Otevřít galerii <span aria-hidden="true">↗</span></strong>';
      grid.prepend(measurements, exercises, gallery, divider);
    }
    const comparison = document.createElement('p');
    comparison.className = 'wow-comparison';
    comparison.innerHTML = 'Vizuální experiment · <a href="../../1.8.0-fyzika-preview/web/index.html">Porovnat s předchozím rozcestníkem</a>';
    root.querySelector('.homefooter').prepend(comparison);
    return t.innerHTML;
  };
  Lab.route();
})();

// Embedded lessons share the surrounding area surface, including legacy pages.
(()=>{
 const seen=new WeakSet();
 function clearSurface(frame){
  try{const doc=frame.contentDocument;if(!doc?.head||doc.getElementById('transparent-lesson-surface'))return;
   const style=doc.createElement('style');style.id='transparent-lesson-surface';
   style.textContent='html,body,body>main,body>.workspace{background:transparent!important}'+"html:not(:has(body[data-fusion-page])) body>main,html:not(:has(body[data-fusion-page])) body>.workspace{position:relative;isolation:isolate;background:transparent!important}html:not(:has(body[data-fusion-page])) body>main::before,html:not(:has(body[data-fusion-page])) body>.workspace::before{content:\"\";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:28px;background:#e9f3ed;mask-image:linear-gradient(to right,transparent,#000 24px,#000 calc(100% - 24px),transparent),linear-gradient(to bottom,transparent,#000 24px,#000 calc(100% - 24px),transparent);mask-composite:intersect}";if(doc.body?.hasAttribute('data-fusion-page'))style.textContent='html,body,body>main{background:transparent!important}';doc.head.append(style);
  }catch(error){/* External frames retain their own origin and presentation. */}
 }
 function scan(){for(const frame of document.querySelectorAll('#app iframe')){if(!seen.has(frame)){seen.add(frame);frame.addEventListener('load',()=>clearSurface(frame));}clearSurface(frame);}}
 const app=document.getElementById('app');if(app)new MutationObserver(scan).observe(app,{childList:true,subtree:true});scan();
})();

// Navigation shared by the hub and modules.
(()=>{
 const toggle=document.createElement('button');toggle.className='lab-tree-toggle';toggle.textContent='☰ Moduly';toggle.type='button';toggle.setAttribute('aria-haspopup','dialog');
 const dialog=document.createElement('dialog');dialog.className='lab-tree-dialog';dialog.setAttribute('aria-label','Navigace mezi moduly');dialog.innerHTML='<header><h2>Moduly</h2><button type="button" aria-label="Zavřít navigaci">×</button></header><nav aria-label="Strom modulů"></nav>';document.body.append(toggle,dialog);
 const nav=dialog.querySelector('nav');let opened='';
 const {areas,groupTitles}=Lab.directory;
 const titles={...groupTitles,electromagnetism:'Elektromagnetické principy',drive:'Elektrické pohony',obvody:'Výkon, časové průběhy a magnetický tok'};
 function render(){nav.replaceChildren();const home=document.createElement('a');home.href='#';home.textContent='⌂ Hlavní rozcestník';home.className='lab-tree-home';home.title='Přejít na nejvyšší úroveň laboratoře';home.onclick=()=>dialog.close();nav.append(home);const id=location.hash.slice(1);let found=0;
  const available=(Lab.catalog||[]).filter(m=>Lab.modules.has(m.id));const selected=available.find(m=>m.id===id)?.group||opened;
  for(const area of areas){const section=document.createElement('section'),heading=document.createElement('h3');heading.textContent=area.title;section.append(heading);let count=0;for(const group of area.groups){const items=available.filter(m=>m.group===group);if(!items.length)continue;const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=titles[group]||group;details.append(summary);details.name='module-tree-topic';details.open=group===selected;details.addEventListener('toggle',()=>{if(details.open){for(const other of nav.querySelectorAll('details'))if(other!==details)other.open=false;opened=group;}else if(opened===group)opened='';});for(const m of items){const link=document.createElement('a');link.href='#'+m.id;link.textContent=m.title;if(m.id===id)link.setAttribute('aria-current','page');link.onclick=()=>dialog.close();details.append(link);}section.append(details);count+=items.length;}
   if(!count&&area.id==='measurements'){
    const link=document.createElement('a');link.href='#group-area-measurements';link.textContent=titles['measurement-machines'];link.onclick=()=>dialog.close();section.append(link);
   }
   if(count||area.id==='measurements'){nav.append(section);found+=count;}
  }
  if(!found){const p=document.createElement('p');p.textContent='Žádný dostupný modul.';nav.append(p);}
  const exercises=document.createElement('a');
  exercises.href='cviceni.html';exercises.className='lab-tree-exercises';
  exercises.textContent='Cvičení · Rozpracováno';
  exercises.onclick=()=>dialog.close();nav.append(exercises);
 }
 toggle.onclick=()=>{render();dialog.showModal();dialog.querySelector('button').focus();};dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX>dialog.getBoundingClientRect().right)dialog.close();});dialog.addEventListener('close',()=>toggle.focus());
 function update(){
  const moduleOpen=Lab.modules.has(location.hash.slice(1));
  const footer=document.getElementById('app-project-credit');
  const id=location.hash.slice(1);
  const converter=id==='group-converters'||Lab.catalog.some(item=>item.id===id&&item.group==='converters');
  const credit=footer?.querySelector('.credit-name');
  if(credit&&converter&&!credit.querySelector('.converter-authors')){
   const authors=document.createElement('span');authors.className='converter-authors';
   authors.textContent=' · Spoluautoři: '+Lab.directory.converterAuthors;credit.append(authors);
  }else if(!converter){credit?.querySelector('.converter-authors')?.remove();}
  if(moduleOpen&&footer){if(toggle.parentElement!==footer)footer.prepend(toggle);}
  else if(toggle.parentElement!==document.body)document.body.append(toggle);
  if(dialog.open)dialog.close();
 }
 window.addEventListener('hashchange',update);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});
 update();
})();
