/* Reference positions for continuous ranges. Snap during pointer input only. */
(() => {
  const watched = new WeakMap();
  const selector = 'input[type="range"]';
  const radius = 5;

  function referenceValues(input, lo, hi, settings) {
    if (input.list || input.hasAttribute('data-range-anchors') || input.matches('#controlB,.parameter-slider input') ||
        input.closest('[data-story-step],.angle-lab,[data-foundation-module="hf-skin-proximity"]')) return [];
    const explicit = input.dataset.rangeStops;
    if (explicit !== undefined) return explicit.trim().split(/\s+/).filter(Boolean).map(Number);
    const keys = [input.id,input.getAttribute('aria-label'),input.labels?.[0]?.textContent?.trim()];
    const key = settings && keys.find(name => name && Object.hasOwn(settings,name));
    if (key) return settings[key];
    if (input.ownerDocument.defaultView?.getComputedStyle(input).appearance === 'none') return [];
    const label = Array.from(input.labels || [], node => node.textContent).join(' ');
    const name = input.id+' '+(input.getAttribute('aria-label') || '')+' '+label;
    // The authored starting point is a reproducible reference for the experiment.
    const values = input.hasAttribute('value') ? [Number(input.defaultValue)] : [];
    if (lo < 0 && hi > 0) values.push(0);
    if (/úhel|fázový posun|\b(?:phase|angle)\b|\[°\]|(?:ω|omeg).*t/i.test(name) && hi-lo >= 90) {
      values.push(-270,-180,-90,0,90,180,270);
    }
    if (/(?:^|\W)(?:amplituda|amplitude|zesílení|poměr)(?:\W|$)/i.test(name) && lo <= 1 && hi >= 1 && hi-lo <= 10) {
      values.push(.5,1);
    }
    return values;
  }

  function watch(doc, settings) {
    if (!doc?.documentElement) return;
    const known = watched.get(doc);
    if (known) {
      if (settings !== undefined && settings !== known.settings) {
        known.settings = settings;
        known.refresh();
      }
      return;
    }
    const state = {settings,refresh:() => doc.querySelectorAll(selector).forEach(setup)};
    watched.set(doc,state);
    function setup(input) {
      if (!input.matches?.(selector)) return [];
      const lo = input.min === '' ? 0 : Number(input.min);
      const hi = input.max === '' ? 100 : Number(input.max);
      const step = input.step === 'any' ? 0 : Number(input.step || 1);
      const values = hi > lo ? [...new Set(referenceValues(input,lo,hi,state.settings))].filter(reference =>
        Number.isFinite(reference) && reference > lo && reference < hi &&
        (!step || Math.abs(lo+Math.round((reference-lo)/step)*step-reference)<1e-8)) : [];
      const signature = values.join(',');
      const drawing = signature+'/'+lo+'/'+hi;
      if (values.length && input.dataset.rangeStopDrawing !== drawing) {
        input.dataset.rangeStopDrawing = drawing;
        input.dataset.lessonDetents = signature;
        if (input.hasAttribute('data-range-ticks')) {
          input.parentElement.style.setProperty('--range-ticks', values.map(value =>
            'linear-gradient(#456e69 0 0) '+(100*(value-lo)/(hi-lo))+'% bottom / 2px 7px no-repeat'
          ).join(','));
        } else input.style.setProperty('--lesson-detent-ink', values.map(value =>
          'radial-gradient(circle,#698c83 1px,transparent 1.7px) '+(100*(value-lo)/(hi-lo))+'% calc(100% - 1px) / 4px 4px no-repeat'
        ).join(','));
      } else if (!values.length && input.dataset.rangeStopDrawing) {
        delete input.dataset.rangeStopDrawing;
        delete input.dataset.lessonDetents;
        input.style.removeProperty('--lesson-detent-ink');
        if (input.hasAttribute('data-range-ticks')) input.parentElement.style.removeProperty('--range-ticks');
      }
      return values;
    }
    let active = null, held = null, touch = false;
    doc.addEventListener('focusin',event=>setup(event.target),true);
    doc.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0 && setup(event.target).length) {
        active = event.target;
        touch = event.pointerType === 'touch';
        held = Number(active.value);
      }
    }, true);
    const release = () => { active = null; held = null; };
    doc.addEventListener('pointerup', release, true);
    doc.addEventListener('pointercancel', release, true);
    doc.addEventListener('lostpointercapture', release, true);
    doc.addEventListener('pointermove',event=>{if(active&&event.pointerType==='mouse'&&event.buttons===0)release()},true);
    doc.defaultView?.addEventListener('blur', release);
    doc.addEventListener('input', event => {
      const input = event.target;
      if (input !== active || !event.isTrusted) return;
      const lo = input.min === '' ? 0 : Number(input.min);
      const hi = input.max === '' ? 100 : Number(input.max);
      const step = input.step === 'any' ? 0 : Number(input.step || 1);
      const frame = doc.defaultView?.frameElement;
      const scale = frame?.clientWidth ? frame.getBoundingClientRect().width / frame.clientWidth : 1;
      const width = input.getBoundingClientRect().width * scale;
      if (!(hi > lo) || width < 24) return;
      const value = Number(input.value);
      if (value === lo || value === hi) { held = null; return; }
      if (input.hasAttribute('data-range-ticks')) {
        // Přichycení a uvolnění mají různé prahy, aby se jezdec u rysky nechvěl.
        // Zachovat mezipolohy i na krátké dráze a mezi blízkými ryskami.
        const stops = setup(input);
        if (!stops.length) return;
        const nearest = stops.reduce((a,b) => Math.abs(value-a) <= Math.abs(value-b) ? a : b);
        const gap = Math.min(nearest-lo, hi-nearest, ...stops.filter(s => s!==nearest).map(s => Math.abs(s-nearest)));
        const locked = held === nearest;
        const pixels = touch ? (locked ? 24 : 16) : (locked ? 19 : 12);
        const reach = Math.min(gap * (locked ? .46 : .36), Math.max(step, pixels * (hi-lo) / Math.max(1,width-16*scale)));
        held = Math.abs(value-nearest) <= reach ? nearest : null;
        if (held !== null && value !== held) input.value = String(held);
        return;
      }
      if (step / (hi-lo) * width >= radius) return;
      let closest = value;
      let distance = Math.min(radius * (hi-lo) / width, (hi-lo) * .03);
      for (const reference of setup(input)) {
        if (Math.abs(value-reference) >= distance) continue;
        closest = reference;
        distance = Math.abs(value-reference);
      }
      if (closest !== value) input.value = String(closest);
    }, true);
    const Observer = doc.defaultView?.MutationObserver;
    if (doc.body && Observer) {
      new Observer(records => {
        for (const {addedNodes} of records) for (const node of addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(selector)) setup(node);
          else if (node.matches('svg,canvas') || node.closest('svg,.katex,.pl-canvas-math')) continue;
          else node.querySelectorAll(selector).forEach(setup);
        }
      }).observe(doc.body,{childList:true,subtree:true});
    }
    state.refresh();
  }

  window.PowerLabRangeStops = {watch};
  watch(document);
})();
