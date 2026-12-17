/* Optional wider subject taxonomy. Existing module IDs and renderers stay intact. */
(() => {
  const originalHome = Lab.home;
  const areas = [
    {id:'theory', title:'Teoretická elektrotechnika', intro:'Co prozradí časový průběh proudu o přeneseném náboji a ohřevu vodiče? Z čeho se skládá signál a jak se v měřicí cívce sčítají magnetické toky?', groups:['obvody'], topics:'Elektrický výkon · střední a efektivní hodnota · fázory a Parkova transformace · Fourierův rozklad (FFT) · spřažený magnetický tok'},
    {id:'electricity', title:'Elektřina a magnetismus', intro:'Od základních zákonů k elektrickému a magnetickému poli.', groups:['electrostatics','electromagnetism','materials'], topics:'Elektrostatika · elektromagnetická indukce · materiály'},
    {id:'machines', title:'Elektrické stroje', intro:'Využití elektromagnetických principů v transformátorech, motorech a generátorech.', groups:['transformer','common','induction','sync','dc'], topics:'Transformátory · vinutí · motory · generátory'},
    {id:'drives', title:'Pohony a výkonová elektronika', intro:'Od spínání polovodičů k napájení motoru a pohybu vozidla.', groups:['converters','drive'], topics:'Usměrňovače · pulzní měniče · střídače · pohony'},
    {id:'measurements', title:'Elektrická měření', intro:'Měření elektrických veličin a ověřování vlastností elektrických strojů.', groups:['measurement-machines'], topics:'Elektrické stroje'},
    {id:'plasma', title:'Jaderná fúze a tokamaky', intro:'Od částic a fúzních reakcí k magnetickému udržení a tokamaku.', groups:['fusion'], topics:'Plazma a fúzní reakce · magnetické udržení · tokamak'}
  ];
  const groupTitles = {electrostatics:'Elektrostatika',electromagnetism:'Základní elektromagnetické principy',materials:'Materiály',transformer:'Transformátory',common:'Vinutí',induction:'Asynchronní stroje',sync:'Synchronní stroje',dc:'Stejnosměrné stroje',converters:'Výkonové měniče',drive:'Elektrické pohony vozidel',fusion:'Jaderná fúze a tokamaky'};
  groupTitles.obvody='Výkon, časové průběhy, transformace a magnetický tok';
  groupTitles['measurement-machines']='Elektrické stroje';
  const aronArt = `<svg class="topic-heading-art" data-plain-svg viewBox="0 0 112 80" aria-hidden="true" focusable="false">
    <rect x="3" y="4" width="106" height="72" rx="13" fill="#eff8f8" stroke="#b6d2d4"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 18H39 M63 18H99 M13 40H99 M13 62H39 M63 62H99" stroke="#264c57" stroke-width="2.5"/>
      <path d="M27 18V28H45 M27 62V52H45 M51 30V50" stroke="#168477" stroke-width="2"/>
      <circle cx="51" cy="18" r="12" fill="#fff" stroke="#264c57" stroke-width="2"/>
      <circle cx="51" cy="62" r="12" fill="#fff" stroke="#264c57" stroke-width="2"/>
    </g>
    <g fill="#168477"><circle cx="27" cy="18" r="2.7"/><circle cx="51" cy="40" r="2.7"/><circle cx="27" cy="62" r="2.7"/></g>
    <g fill="#264c57" font-family="system-ui,sans-serif" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central"><text x="51" y="18">W</text><text x="51" y="62">W</text></g>
  </svg>`;
  Lab.groupArt['measurement-machines'] = aronArt;
  const converterAuthors = 'Jiří Fořt a Martin Pittermann';
  Lab.directory = {areas, groupTitles, converterAuthors};
  const areaForGroup = group => areas.find(a => a.groups.includes(group)) || areas.find(a=>a.id==='electricity');
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function context() {
    const id = location.hash.slice(1);
    const module = Lab.catalog.find(m => m.id === id);
    const group = module?.group || (id.startsWith('group-') && !id.startsWith('group-area-') ? id.slice(6) : null);
    const area = areas.find(a => id === 'group-area-' + a.id) || (group ? areaForGroup(group) : null);
    return {module,group,area};
  }
  function navigation({module,group,area}) {
    return `<nav class="physics-navigation" aria-label="Navigace laboratoře"><div class="physics-breadcrumb"><a href="#">Laboratoř</a>${area ? `<span aria-hidden="true">/</span><a href="#group-area-${area.id}" ${!group?'aria-current="page"':''}>${area.title}</a>` : ''}${group ? `<span aria-hidden="true">/</span><a href="#group-${esc(group)}" ${!module?'aria-current="page"':''}>${esc(groupTitles[group] || group)}</a>` : ''}${module ? `<span aria-hidden="true">/</span><span aria-current="page">${esc(module.title)}</span>` : ''}</div><div class="physics-shortcuts"><span class="physics-switch-label">Přejít do oblasti:</span>${areas.map(a => `<a href="#group-area-${a.id}" ${a===area?'aria-current="true"':''}>${a.title}</a>`).join('')}</div></nav>`;
  }
  Lab.home = function () {
    const template = document.createElement('template');
    template.innerHTML = originalHome.call(this);
    const home = template.content.querySelector('.home');
    home.classList.add('physics-home');
    const current = context();
    home.dataset.physicsArea = current.area?.id || '';
    home.insertAdjacentHTML('afterbegin', navigation(current));
    home.querySelector('.hero h1').textContent = 'Virtuální laboratoř fyziky';
    home.querySelector('.eyebrow').textContent = 'Interaktivní principy a technické aplikace';
    home.querySelector('.hero p').textContent = 'Objevujte fyzikální zákony a jejich využití. Měňte parametry, sledujte děje a propojujte základní principy s technikou.';
    if (current.area) {
      home.querySelector('.hero h1').textContent = current.area.title;
      home.querySelector('.hero p').textContent = current.area.intro;
      home.querySelector('.eyebrow').textContent = 'Virtuální laboratoř fyziky';
      home.querySelector('.hero').classList.add('physics-section-hero');
    } else {
      home.querySelector('.hero p').insertAdjacentHTML('afterend', '<div class="hero-video"><a class="card-video-link hero-video-channel" href="https://www.youtube.com/channel/UCkNwExhEPXFb9V0hknC2vcA" target="_blank" rel="noopener noreferrer"><span class="card-video-label">Hi! Fyziko na YouTube</span></a></div>');
    }
    home.querySelector('.group-nav')?.remove();
    const nav = document.createElement('nav');
    nav.className = 'physics-areas';
    nav.setAttribute('aria-label', 'Oblasti fyziky');
    nav.innerHTML = areas.map(area => `<a class="physics-area-link area-${area.id}" href="#group-area-${area.id}"><span class="eyebrow">${area.id === 'measurements' && !Lab.catalog.some(m => area.groups.includes(m.group)) ? 'V přípravě' : 'Dostupné moduly'}</span><h2>${area.title}</h2><p>${area.topics}</p>${area.id === 'drives' ? '<p>Spoluautoři výkonových měničů: ' + converterAuthors + '</p>' : ''}<strong>Prozkoumat oblast →</strong></a>`).join('');
    home.querySelector('.hero').after(nav);
    nav.hidden = !!current.area;
    if (current.area) {
      home.querySelector('.hero').insertAdjacentHTML('afterend', '<nav class="physics-level-navigation" aria-label="Návrat do hlavního rozcestníku"><a class="physics-up physics-up-primary" href="#"><span aria-hidden="true">↑</span> O úroveň výš</a></nav>');
    }
    home.querySelector('.sectionline h2').textContent = 'Témata a moduly';
    const groups = [...home.querySelectorAll('.topic-group')];
    const footer = home.querySelector('.homefooter');
    for (const area of areas) {
      const section = document.createElement('section');
      section.className = 'physics-area area-' + area.id;
      section.hidden = current.area !== area;
      section.id = 'group-area-' + area.id;
      section.setAttribute('aria-labelledby', 'heading-' + area.id);
      section.innerHTML = `<header class="physics-area-heading"><div><h2 id="heading-${area.id}">${area.title}</h2><p>${area.intro}</p></div><a href="#">↑ Všechny oblasti</a></header>`;
      if(area.id==='theory'){
        const topic=document.createElement('details');
        topic.id='group-obvody';topic.name='home-topic';topic.className='group-block topic-group';
        const count=Lab.catalog.filter(m=>m.group==='obvody').length;
        topic.innerHTML='<summary class="group-banner"><h2>'+groupTitles.obvody+'</h2><span class="topic-count">'+count+' modulů</span></summary><div class="cards"></div>';
        section.append(topic);
      }
      if(area.id==='drives'){
        const converters=document.createElement('details');
        converters.id='group-converters';converters.className='group-block topic-group';converters.name='home-topic';
        converters.open=current.group==='converters'||(!current.group&&current.area===area);
        converters.innerHTML='<summary class="group-banner"><svg class="topic-heading-art" viewBox="0 0 112 80" aria-hidden="true" focusable="false"><rect x="11" y="11" width="90" height="58" rx="12" fill="#fff8eb" stroke="#dfc69e"/><path d="M21 40c6-17 12-17 18 0s12 17 18 0" fill="none" stroke="#ac6525" stroke-width="3" stroke-linecap="round"/><path d="M62 50V31h12v19h12V31h5" fill="none" stroke="#286d62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><div><h2>Výkonové měniče</h2><p>Spoluautoři: '+converterAuthors+'</p></div><span class="topic-count"></span></summary><div class="cards"></div>';
        const count=Lab.catalog.filter(m=>m.group==='converters').length;
        converters.querySelector('.topic-count').textContent=count+(count===1?' modul':count<5?' moduly':' modulů');
        section.append(converters);
      }
      for (const group of groups) {
        const id = group.id.replace(/^group-/, '');
        // Unknown future groups remain visible in the fundamentals area.
        const known = areas.some(a => a.groups.includes(id));
        if (area.groups.includes(id) || (!known && area.id === 'electricity')) section.append(group);
      }
      if (area.id === 'measurements' && !section.querySelector('#group-measurement-machines .card')) {
        const pending = document.createElement('section');
        pending.id = 'group-measurement-machines';
        pending.className = 'group-block topic-group measurement-topic-pending';
        pending.innerHTML = `<header class="group-banner">${aronArt}<div><h2>${groupTitles['measurement-machines']}</h2></div><span class="topic-count">Modul v přípravě</span></header>`;
        section.querySelector('#group-measurement-machines')?.remove();
        section.append(pending);
      }
       if (area.id === 'machines') section.insertAdjacentHTML('beforeend', '<p class="physics-connection">Potřebujete si připomenout principy? <a href="#group-electromagnetism">Přejít k základům elektromagnetismu →</a></p>');
      if (area.id === 'plasma') section.insertAdjacentHTML('beforeend', '<div class="physics-proposals"><article class="physics-proposal"><h3>Tepelný oběh fúzní elektrárny</h3><p>Přenos tepla z blanketu chladivem do parního oběhu a pohon turbíny.</p></article></div>');
      footer.before(section);
    }
    footer.innerHTML = 'Zkušební verze 1.8.0-fyzika-preview · Interaktivní výuka v češtině · Dostupná také offline<br>Číselné modely jsou výukové idealizace. <a href="../../aktualni/web/index.html">Otevřít původní laboratoř elektrických strojů →</a>';
    home.querySelector('.sectionline h2').textContent = current.area ? 'Témata oblasti' : 'Vyberte oblast';
    // Keep only the selected area's groups in its topic view.
    if (current.area) for (const section of home.querySelectorAll('.physics-area')) if (section.hidden) section.remove();
    // A previously open <details name="home-topic"> in another area would
    // close this group on insertion. Open it after the other areas are gone.
    if (current.area?.id === 'theory') home.querySelector('#group-obvody').open = true;
    if (current.area?.id === 'measurements') {
      const topics = home.querySelectorAll('.physics-area .topic-group');
      if (topics.length === 1 && topics[0].matches('details')) topics[0].open = true;
    }
    return template.innerHTML;
  };
  const route = Lab.route;
  Lab.route = function () {
    route.call(this);
    if (document.readyState === 'loading') return;
    const current = context();
    document.title = (current.module?.title || current.area?.title || '') + (current.area ? ' · ' : '') + 'Virtuální laboratoř fyziky';
    if (current.module && current.group) {
      for (const back of document.querySelectorAll('#app .modulehead a.back, #app .error a')) {
        back.setAttribute('href', '#group-' + current.group);
        back.textContent = '← ' + (groupTitles[current.group] || current.group);
      }
    }
    // Fullscreen group links are maintained by the original shell.
  };
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const up = event.target.closest?.('a.physics-up-primary');
    if (!up) return;

    const oldURL = location.href;
    const nextURL = new URL(oldURL);
    nextURL.hash = up.hash;
    event.preventDefault();
    if (nextURL.href === oldURL) {
      Lab.route();
      return;
    }
    // An area fragment also identifies an element below the heading. Let the
    // router set the scroll position without native fragment scrolling.
    history.pushState(null, '', nextURL.href);
    window.dispatchEvent(new HashChangeEvent('hashchange', {oldURL, newURL:nextURL.href}));
  });
  Lab.route();
})();
