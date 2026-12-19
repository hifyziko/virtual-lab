(() => {
  'use strict';
  const M = window.ChargeForces;
  const $ = id => document.getElementById(id);
  const element = (tag, parent, className) => {
    const child = document.createElement(tag);
    if (className) child.className = className;
    parent.append(child);
    return child;
  };
  function math(el, tex) {
    if (el.dataset.rendered === tex) return;
    el.dataset.rendered = tex;
    katex.render(tex, el);
  }
  function number(value, digits) {
    const rounded = Math.abs(value) < .5 * 10 ** -digits ? 0 : value;
    return rounded.toFixed(digits).replace('.', '{,}');
  }
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const planes = [[0, 1], [0, 2], [1, 2]];
  const axes = ['x', 'y', 'z'];
  const colors = ['#ec1022', '#084bff', '#ec1022'];
  const signedLabel=i=>(i===1?'-':'+')+chargeLabel(i);
  const chargeLabel = i => 'q_' + (i + 1);
  const chargeButtons = [], chargeMarkers = [], forceValues = [], coordinates = [];
  const axesMarkers = axes.slice(0, 2).map(() => element('span', $('overlay'), 'marker axis'));
  let charges, selected = 0, pointer = null, play = true;
  let steps = 0, accumulator = 0, lastFrame = 0, lastPaint = -Infinity, lastReadout = -Infinity;
  let dirty = true, frameId, lastMotion = -Infinity;
  let width = 1, height = 1, zoom = 1, viewScale = 1;
  let viewCenter = [0, 0];
  const mapCanvas = document.createElement('canvas');
  const mapContext = mapCanvas.getContext('2d');
  let pixels, mapSamples, mapHorizontal, fronts, moving, measurement;
  const readouts = [2, 3].map(i => ({ distance: $('distance' + i), arrival: $('arrival' + i) }));

  document.querySelectorAll('[data-tex]').forEach(el => math(el, el.dataset.tex));
  $('help').onclick = () => $('explanation').showModal();
  for (let i = 0; i < 3; i++) {
    const button = element('button', $('chargeList'));
    button.style.setProperty('--charge-color', colors[i]);
    math(button, signedLabel(i));
    button.onclick = () => select(i);
    chargeButtons.push(button);
    const marker = element('span', $('overlay'), 'marker charge');
    math(marker, signedLabel(i));
    chargeMarkers.push(marker);
    forceValues.push($('force' + (i + 1)));
  }
  for (const [axis, name] of axes.entries()) {
    const label = element('label', $('coordinates'));
    math(element('span', label), name);
    const input = element('input', label);
    Object.assign(input, { type: 'range', min: -1.65, max: 1.65, step: .01 });
    input.setAttribute('aria-label', 'Cílová souřadnice ' + name);
    const output = element('output', label);
    input.oninput = () => {
      charges[selected].target[axis] = Number(input.value);
      updateCoordinates();
      dirty = true;
    };
    coordinates.push({ input, output });
  }

  function updateCoordinates() {
    charges[selected].target.forEach((value, i) => {
      coordinates[i].input.value = value;
      math(coordinates[i].output, number(value, 2));
    });
  }

  function select(i) {
    selected = i;
    chargeButtons.forEach((button, index) => button.setAttribute('aria-pressed', i === index));
    updateCoordinates();
    dirty = true;
  }

  function reset(measure = false) {
    charges = [
      M.makeCharge(1, [-1.35, 0, 0]),
      M.makeCharge(-1, [.45, .68, 0]),
      M.makeCharge(1, [1.38, -.63, 0])
    ];
    steps = 0;
    lastMotion = -Infinity;
    fronts = [];
    moving = charges.map(() => false);
    accumulator = 0;
    pointer = null;
    measurement = measure ? { start: null, samples: M.prepareMeasurement(charges), distances: charges.slice(1).map(charge =>
      M.magnitude(charge.current.p.map((value, i) => value - charges[0].current.p[i]))) } : null;
    $('prepare').setAttribute('aria-pressed', measure);
    chargeButtons.slice(1).forEach(button => { button.disabled = measure; });
    readouts.forEach(({ distance, arrival }, index) => {
      delete distance.dataset.rendered;
      delete arrival.dataset.rendered;
      arrival.classList.remove('arrived');
      arrival.textContent = '—';
      if (measurement) math(distance, number(measurement.distances[index], 2));
      else distance.textContent = '—';
    });
    if (measure) {
      $('plane').value = '0';
      resetView();
      setPlaying(true);
    }
    select(0);
  }

  function projection() { return planes[Number($('plane').value)]; }
  function screen(p, [u, v]) { return [width / 2 + zoom * (p[u] - viewCenter[0]), height / 2 - zoom * (p[v] - viewCenter[1])]; }
  function world(x, y, [u, v]) {
    const p = [0, 0, 0];
    p[u] = (x - width / 2) / zoom + viewCenter[0];
    p[v] = (height / 2 - y) / zoom + viewCenter[1];
    return p;
  }
  function local(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * width / rect.width,
      (event.clientY - rect.top) * height / rect.height];
  }
  canvas.onpointerdown = event => {
    if (pointer !== null || event.button !== 0) return;
    const [x, y] = local(event);
    const plane = projection();
    const ranked = charges.map((charge, index) => {
      const [px, py] = screen(charge.current.p, plane);
      return { index, r: Math.hypot(px - x, py - y) };
    }).filter(hit => hit.r <= 25 && (!measurement || hit.index === 0)).sort((a, b) => a.r - b.r);
    if (!ranked.length) return;
    select(ranked.find(hit => hit.index === selected)?.index ?? ranked[0].index);
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
  };
  canvas.onpointermove = event => {
    if (pointer !== event.pointerId) return;
    const plane = projection();
    const target = world(...local(event), plane);
    for (const axis of plane) charges[selected].target[axis] = Math.max(-1.65, Math.min(1.65, target[axis]));
    updateCoordinates();
    dirty = true;
  };
  canvas.onlostpointercapture = () => { pointer = null; };
  function setViewScale(value) {
    viewScale = Math.min(3, Math.max(.72, value));
    zoom = viewScale * Math.min(width, height) / 4.65;
    dirty = true;
  }
  function resetView() {
    viewCenter = [0, 0];
    setViewScale(1);
  }
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    if (pointer !== null) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1);
    const plane = projection(), [x, y] = local(event);
    const anchor = world(x, y, plane);
    setViewScale(viewScale * Math.exp(-Math.max(-180, Math.min(180, delta)) * .003));
    const extent = Math.min(1.65, (viewScale - .72) * 2);
    const shifted = world(x, y, plane);
    viewCenter = plane.map((axis, i) => Math.max(-extent, Math.min(extent, viewCenter[i] + anchor[axis] - shifted[axis])));
  }, { passive: false });
  canvas.ondblclick = event => {
    const [x, y] = local(event), plane = projection();
    if (charges.every(charge => {
      const [cx, cy] = screen(charge.current.p, plane);
      return Math.hypot(x - cx, y - cy) > 25;
    })) resetView();
  };
  $('reset').onclick = () => { reset(); resetView(); };
  $('prepare').onclick = () => reset(true);
  function setPlaying(value) {
    play = value;
    $('play').textContent = play ? 'Pozastavit' : 'Pokračovat';
  }
  $('play').onclick = () => setPlaying(!play);
  let finiteMap = $('map').value;
  function changeMap() {
    const flux = $('map').value === 'flux';
    $('vectors').disabled = flux;
    if (flux) $('poynting').checked = true;
    dirty = true;
  }
  function changePropagation() {
    const map = $('map');
    const finite = $('finite').checked;
    if (finite) map.value = finiteMap;
    else {
      finiteMap = map.value;
      if (map.value === 'radiation' || map.value === 'flux') map.value = 'electric';
    }
    for (const value of ['radiation', 'flux']) map.querySelector('[value="' + value + '"]').disabled = !finite;
    $('poynting').disabled = !finite;
    if (measurement) reset(true);
    changeMap();
  }
  $('finite').onchange = changePropagation;
  $('instant').onchange = changePropagation;
  $('plane').onchange = resetView;
  $('map').onchange = changeMap;
  for (const id of ['vectors', 'poynting']) $(id).onchange = () => { dirty = true; };

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    setViewScale(viewScale);
    mapCanvas.width = Math.max(1, Math.min(270, Math.ceil(width / 4)));
    mapCanvas.height = Math.max(1, Math.min(195, Math.ceil(height / 4)));
    pixels = mapContext.createImageData(mapCanvas.width, mapCanvas.height);
    mapSamples = new Float32Array(mapCanvas.width * mapCanvas.height);
    mapHorizontal = new Float32Array(mapSamples.length);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }

  function marker(el, x, y) {
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }

  function arrow(x, y, dx, dy, length, color, thickness) {
    const norm = Math.hypot(dx, dy);
    if (length < 2 || norm < 1e-7) return;
    const head = Math.min(11, length * .53);
    const half = Math.min(5, length * .23);
    const shaft = Math.min(thickness / 2, half);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -shaft);
    ctx.lineTo(length - head, -shaft);
    ctx.lineTo(length - head, -half);
    ctx.lineTo(length, 0);
    ctx.lineTo(length - head, half);
    ctx.lineTo(length - head, shaft);
    ctx.lineTo(0, shaft);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const radiationColor = [104, 67, 167];

  const fluxReference = .025, fluxLimit = 100;
  const fluxPalette = [[34, 39, 97], [44, 92, 160], [30, 160, 174], [102, 197, 113], [249, 220, 72]];
  function fluxIntensity(magnitude) {
    return Math.min(1, Math.log1p(magnitude / fluxReference) / Math.log1p(fluxLimit));
  }
  function paletteTone(palette, value, channel) {
    const position = Math.max(0, Math.min(1, value)) * (palette.length - 1);
    const i = Math.min(palette.length - 2, Math.floor(position));
    return palette[i][channel] + (position - i) * (palette[i + 1][channel] - palette[i][channel]);
  }

  const smoothRadiation = (center, left, right, farLeft, farRight) =>
    (6 * center + 4 * (left + right) + farLeft + farRight) / 16;
  const smoothElectric = (center, left, right) => (6 * center + left + right) / 8;

  function drawMap(plane, t, finite, component, limit, flux, map) {
    const palette = flux ? fluxPalette : map === "potential" ? potentialPalette : magnitudePalette;
    const w = mapCanvas.width, h = mapCanvas.height;
    const radiation = component === 'radiation';
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const point = world((i + .5) * width / w, (j + .5) * height / h, plane);
        const sample = M.field(point, t, charges, finite);
        const value = flux ? fluxIntensity(M.magnitude(M.poynting(sample, true))) :
          radiation ? Math.sqrt(M.magnitude(sample.radiation) / limit) :
          map === 'potential' ? .5 + sample.potential / (2 * limit) :
          map === 'linear' ? M.magnitude(sample.electric) / limit :
          (Math.log10(M.magnitude(sample.electric)) + 2) / 3;
        mapSamples[j*w+i] = Math.max(0, Math.min(1, value));
      }
    }
    // Reconstruct the displayed scalar field before applying its color scale.
    // Only the image is filtered; vectors, forces and arrival times use the model directly.
    const smooth = radiation ? smoothRadiation : smoothElectric;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = j*w+i;
        mapHorizontal[k] = smooth(mapSamples[k], mapSamples[k-Math.min(i,1)], mapSamples[k+Math.min(w-1-i,1)],
          mapSamples[k-Math.min(i,2)], mapSamples[k+Math.min(w-1-i,2)]);
      }
    }
    const stride = w;
    for (let j = 0; j < h; j++) {
      const above = Math.min(j, 1) * stride, below = Math.min(h - 1 - j, 1) * stride;
      const farAbove = Math.min(j, 2) * stride, farBelow = Math.min(h - 1 - j, 2) * stride;
      for (let i = 0; i < w; i++) {
        const k = j * stride + i;
        const value = smooth(mapHorizontal[k], mapHorizontal[k - above], mapHorizontal[k + below],
          mapHorizontal[k - farAbove], mapHorizontal[k + farBelow]);
        for (let channel = 0; channel < 3; channel++) {
          pixels.data[4*k + channel] = radiation && !flux ? 251 + value * (radiationColor[channel] - 251)
            : paletteTone(palette, value, channel);
        }
        pixels.data[4*k + 3] = 255;
      }
    }
    mapContext.putImageData(pixels, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(mapCanvas, 0, 0, width, height);
    ctx.imageSmoothingQuality = 'low';
  }

  function drawGrid(plane, flux) {
    const [cx, cy] = screen([0, 0, 0], plane);
    ctx.beginPath();
    for (let i = -5; i <= 5; i++) {
      const x = cx + i * zoom / 2, y = cy + i * zoom / 2;
      ctx.moveTo(x, 0); ctx.lineTo(x, height);
      ctx.moveTo(0, y); ctx.lineTo(width, y);
    }
    ctx.strokeStyle = flux ? '#f4f8ff24' : '#31495522';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, 20); ctx.lineTo(cx, height);
    ctx.moveTo(0, cy); ctx.lineTo(width - 20, cy);
    ctx.strokeStyle = flux ? '#f4f8ff66' : '#31495577';
    ctx.stroke();
    math(axesMarkers[0], axes[plane[0]]);
    math(axesMarkers[1], axes[plane[1]]);
    axesMarkers[0].hidden = cy < 10 || cy > height - 10;
    axesMarkers[1].hidden = cx < 10 || cx > width - 10;
    marker(axesMarkers[0], width - 11, cy);
    marker(axesMarkers[1], cx, 11);
  }

  function drawVectors(plane, t, finite, component, showElectric, showEnergy, fluxMap) {
    const [u, v] = plane;
    for (let y = 39; y < height - 22; y += 44) {
      for (let x = 39; x < width - 22; x += 44) {
        const p = world(x, y, plane);
        const sample = M.field(p, t, charges, finite);
        const field = sample[component];
        const dx = field[u], dy = -field[v];
        const length = 23 * Math.tanh(Math.hypot(dx, dy) / 1.7);
        const tone = component === 'radiation' ? '#4e3486' :
          sample.negativeShare >= .5 ? '#062c92' : '#9d1021';
        if (showElectric) arrow(x, y, dx, dy, length, tone, 2);
        if (showEnergy) {
          const flux = M.poynting(sample, component === 'radiation');
          const sx = flux[u], sy = -flux[v];
          const magnitude = Math.hypot(sx, sy);
          const size = 27 * (fluxMap ? fluxIntensity(magnitude) : Math.tanh(magnitude ** .45 / .85));
          const offset = showElectric ? 13 : 0;
          arrow(x + offset, y + offset, sx, sy, size, fluxMap ? '#ffe573' : '#116453', 2.6);
        }
      }
    }
  }

  function drawFronts(plane, t) {
    const normal = 3 - plane[0] - plane[1];
    ctx.save();
    ctx.strokeStyle = '#225993';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    for (const { p, time } of fronts) {
      const radiusSquared = (t - time) ** 2 - p[normal] ** 2;
      if (radiusSquared <= 0) continue;
      const [x, y] = screen(p, plane);
      ctx.beginPath();
      ctx.arc(x, y, zoom * Math.sqrt(radiusSquared), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paint(t, now) {
    const plane = projection(), [u, v] = plane;
    const finite = $('finite').checked;
    const map = $('map').value;
    const fluxMap = map === 'flux';
    const radiation = map === 'radiation' || fluxMap;
    canvas.parentElement.classList.toggle('flux-map', fluxMap);
    const component = radiation ? 'radiation' : 'electric';
    const limit = radiation ? 2 : map === 'potential' ? 4 : map === 'linear' ? 12 : 10;
    ctx.fillStyle = '#f7fafb';
    ctx.fillRect(0, 0, width, height);
    if (map !== 'none') drawMap(plane, t, finite, component, limit, fluxMap, map);
    drawGrid(plane, fluxMap);
    const showElectric = !fluxMap && $('vectors').checked;
    const showEnergy = finite && $('poynting').checked;
    if (showElectric || showEnergy) drawVectors(plane, t, finite, component, showElectric, showEnergy, fluxMap);
    $('energyKey').hidden = !showEnergy;
    if (finite) drawFronts(plane, t);
    $('frontKey').hidden = !finite;

    const updateReadout = dirty || now - lastReadout >= 100;
    const forces = charges.map(charge => M.force(charge, t, charges, finite));
    charges.forEach((charge, i) => {
      const [x, y] = screen(charge.current.p, plane);
      const [tx, ty] = screen(charge.target, plane);
      if (i === selected && Math.hypot(x - tx, y - ty) > 20) {
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty); ctx.lineTo(tx + 6, ty);
        ctx.moveTo(tx, ty - 6); ctx.lineTo(tx, ty + 6);
        ctx.strokeStyle = colors[i];
        ctx.stroke();
      }
      const dx = forces[i][u], dy = -forces[i][v];
      const f = Math.hypot(dx, dy);
      if (f > 1e-7) {
        const length = 94 * Math.tanh(f / 2);
        const startX = x + 19*dx/f, startY = y + 19*dy/f;
        if (fluxMap) arrow(startX - dx/f, startY - dy/f, dx, dy, length + 2, '#f4f8ff', 6);
        arrow(startX, startY, dx, dy, length, '#182e37', 4);
      }
    });
    const order = [0, 1, 2].filter(i => i !== selected).concat(selected);
    for (const i of order) {
      const [x, y] = screen(charges[i].current.p, plane);
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.strokeStyle = i === selected ? '#203e47' : '#fff';
      ctx.lineWidth = i === selected ? 3 : 1.5;
      ctx.stroke();
      ctx.lineWidth = 1;
      marker(chargeMarkers[i], x, y);
      chargeMarkers[i].style.zIndex = i === selected ? 1 : 0;
      if (updateReadout) math(forceValues[i], number(M.magnitude(forces[i]), 2));
    }
    if (updateReadout) lastReadout = now;
    document.querySelector('.map-legend').hidden = map === 'none';
    math($('mapLabel'), map === 'potential' ? '\\varphi' : fluxMap ? '|\\mathbf S_\\text{zář}|/S_\\mathrm{ref}' : radiation ? '|\\mathbf E_\\text{zář}|' : '|\\mathbf E|');
    $('ramp').classList.toggle('radiation', radiation && !fluxMap);
    $('ramp').classList.toggle('flux', fluxMap);
    $('fieldSources').hidden = radiation || !$('vectors').checked && map === 'none';
    const ramp = $('ramp');
    if (radiation) ramp.style.removeProperty('background');
    else {
      const stops = map === 'potential' ? potentialPalette : magnitudePalette;
      ramp.style.background = 'linear-gradient(90deg,' + stops.map(rgb=>'rgb('+rgb.join(',')+')').join(',') + ')';
    }
    math($('mapMin'), map === 'potential' ? '-4' : map === 'electric' ? '0{,}01' : '0');
    math($('mapMid'), map === 'potential' ? '0' : '');
    math($('mapMax'), String(fluxMap ? fluxLimit : limit));
  }

  function frame(now) {
    if($('experiment').value==='gauss'){
      renderGauss(now);
      lastFrame=now;
      frameId=requestAnimationFrame(frame);
      return;
    }
    if (play && lastFrame) accumulator += Math.min(.15, (now - lastFrame) / 1000) * 1.3;
    lastFrame = now;
    while (accumulator >= M.step) {
      steps++;
      const t = steps * M.step;
      for (const [i, charge] of charges.entries()) {
        const previous = charge.current;
        M.advance(charge, t);
        const speed = M.magnitude(charge.current.v);
        const acceleration = M.magnitude(charge.current.a);
        if (speed > 1e-6 || acceleration > 1e-6) lastMotion = steps;
        if (!moving[i] && acceleration > 1e-9) {
          fronts.push({ p: previous.p, time: previous.t });
          if (i === 0 && measurement && measurement.start === null) measurement.start = previous.t;
          moving[i] = true;
        } else if (speed < 1e-9 && acceleration < 1e-9) {
          moving[i] = false;
        }
      }
      if (measurement?.start != null) {
        M.sampleMeasurement(measurement.samples, charges, t, measurement.start, $('finite').checked);
        readouts.forEach(({ arrival }, index) => {
          const detected = measurement.samples[index].arrival;
          if (detected === null || arrival.classList.contains('arrived')) return;
          math(arrival, number(detected, 2));
          arrival.classList.add('arrived');
        });
      }
      while (fronts.length && t - fronts[0].time > M.historyDuration) fronts.shift();
      accumulator -= M.step;
    }
    if (width > 0 && height > 0 && (dirty || (play && (steps - lastMotion) * M.step <= M.historyDuration && now - lastPaint > 31))) {
      paint(steps * M.step, now);
      lastPaint = now;
      dirty = false;
    }
    frameId = requestAnimationFrame(frame);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  // Independent electrostatic slice. Coordinates in metres, charges in nC.
  const gc = $('gaussCanvas'), pen = gc.getContext('2d');
  const background = document.createElement('canvas'), bg = background.getContext('2d');
  const tau = 2*Math.PI, eps = 8.8541878128e-12, k = 1e-9/(2*tau*eps);
  const magnitudePalette = [[0,18,120],[0,92,255],[0,226,255],[0,210,74],[255,245,0],[255,125,0],[244,0,0]];
  const checked = id => $(id).checked;
  let points, center, drag, paths, hits, W,H,Z,X,Y,R, phase=0, refresh=true;
  function resetGauss() {
    points = [[-1.35,0,1],[.45,.68,-1],[1.38,-.63,1]];
    center=[0,0];
    $('radius').value=1;
    refresh=true;
  }
  resetGauss();
  $('resetE').onclick=resetGauss;
  $('gaussControls').oninput=()=>{refresh=true};
  $('experiment').onchange=()=>{
    document.body.classList.toggle('gauss',$('experiment').value==='gauss');
    resize();
    refresh=true;
  };
  observer.observe(gc);
  const screenG = ([x,y])=>[X+x*Z,Y-y*Z];
  function field(x,y) {
    let a=0,b=0;
    for(const [u,v,q] of points){
      const dx=x-u,dy=y-v,d2=Math.max(1e-14,dx*dx+dy*dy);
      const f=k*q/(d2*Math.sqrt(d2));
      a+=dx*f; b+=dy*f;
    }
    return [a,b,Math.sqrt(a*a+b*b)];
  }
  const potentialPalette=[[6,43,185],[0,105,255],[102,193,255],[248,250,255],[255,182,117],[255,76,30],[201,0,17]];
  const gaussLabels=points.map((p,i)=>{
    const label=element('span',gc.parentElement,'gaussLabel');
    math(label,signedLabel(i));
    return label;
  });
  function potential(x,y){
    let phi=0;
    for(const [u,v,q] of points)phi+=k*q/Math.max(1e-12,Math.hypot(x-u,y-v));
    return phi;
  }
  function mapE(){
    const mode=$('scaleE').selectedIndex;
    bg.fillStyle='#f4f8fc'; bg.fillRect(0,0,W,H);
    if(mode===3)return;
    const palette=mode===0?potentialPalette:magnitudePalette;
    const raster=document.createElement('canvas');
    const w=raster.width=Math.ceil((W-60)/2), h=raster.height=Math.ceil(H/2);
    const c=raster.getContext('2d'), data=c.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const x=((i%w+.5)*(W-60)/w-X)/Z,y=(Y-(Math.floor(i/w)+.5)*H/h)/Z;
      const e=mode===0?potential(x,y):field(x,y)[2];
      const t=6*Math.max(0,Math.min(1,mode===0?.5+e/80:mode===2?e/120:(Math.log10(e)+1)/3));
      for(let m=0;m<3;m++)data.data[4*i+m]=paletteTone(palette,t/6,m);
      data.data[4*i+3]=255;
    }
    c.putImageData(data,0,0);
    bg.drawImage(raster,0,0,W-60,H);
    const grad=bg.createLinearGradient(0,H-24,0,40);
    palette.forEach((rgb,i)=>grad.addColorStop(i/6,'rgb('+rgb.join(',')+')'));
    bg.fillStyle=grad; bg.fillRect(W-52,40,12,H-64);
    bg.fillStyle='#163a52'; bg.font='bold 12px Segoe UI';bg.textAlign='center';
    bg.fillText(mode?'V/m':'V',W-30,22);
    bg.textAlign='left';
    const ticks=[['−40','−20','0','+20','+40'],['0,1','1','10','100'],[0,40,80,120]][mode];
    ticks.forEach((v,i)=>bg.fillText(v,W-36,H-20-i*(H-64)/(ticks.length-1)));
  }
  function outline(c,width=1){
    c.strokeStyle='#071831ae';c.lineWidth=width+2;c.stroke();
    c.strokeStyle='white';c.lineWidth=width;c.stroke();
  }
  function disk(x,y,r,color){
    pen.beginPath();pen.arc(x,y,r,0,tau);pen.fillStyle=color;pen.fill();outline(pen,1.4);
  }
  function tip(x,y,a,shaft=0){
    pen.save();pen.translate(x,y);pen.rotate(a);
    pen.beginPath();pen.moveTo(5,0);pen.lineTo(-4,-4);
    if(shaft){pen.lineTo(-4,-1);pen.lineTo(-shaft,-1);pen.lineTo(-shaft,1);pen.lineTo(-4,1)}
    pen.lineTo(-4,4);pen.closePath();pen.lineWidth=1.2;pen.strokeStyle='#102448';
    pen.stroke();pen.fillStyle='white';pen.fill();pen.restore();
  }
  // Midpoint integration with constant arc steps. Reverse negative seeds only
  // for branches reaching the frame, avoiding duplicate source-to-sink paths.
  function trace(p,a){
    const sign=p[2], ds=3/Z;
    let x=p[0]+ds*Math.cos(a),y=p[1]+ds*Math.sin(a);
    const line=[], crossings=[];
    for(let i=0;i<W+H;i++){
      const [u,v]=screenG([x,y]);
      line.push([u,v]);
      if(u<0||u>2*X||v<0||v>H)break;
      if(i>2 && points.some(q=>Math.hypot(x-q[0],y-q[1])<ds*1.6)){
        if(sign<0)return;
        break;
      }
      const [ex,ey,e]=field(x,y);
      if(e<1e-9)break;
      const [fx,fy,f]=field(x+sign*ex/e*ds/2,y+sign*ey/e*ds/2);
      if(f<1e-9)break;
      const dx=x-center[0],dy=y-center[1];
      const d=Math.hypot(dx,dy)-R;
      x+=sign*fx/f*ds;y+=sign*fy/f*ds;
      const next=Math.hypot(x-center[0],y-center[1])-R;
      if((d<0)!==(next<0)){
        const t=d/(d-next);
        crossings.push([u+3*t*sign*fx/f,v-3*t*sign*fy/f,sign*(next-d)>0]);
      }
    }
    if(sign<0)line.reverse();
    hits.push(...crossings);paths.push(line);
    bg.beginPath();for(const [u,v] of line)bg.lineTo(u,v);
    outline(bg,.95);
  }
  function prepareG(){
    refresh=false;
    W=gc.clientWidth;H=gc.clientHeight;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    gc.width=background.width=Math.round(W*ratio);
    gc.height=background.height=Math.round(H*ratio);
    for(const c of [bg,pen])c.scale(ratio,ratio);
    X=(W-($('scaleE').selectedIndex===3?0:60))/2;Y=H/2;
    Z=Math.min(X,Y)/2.2;R=+$('radius').value;
    for(const p of [...points,center]){
      p[0]=Math.max(-X/Z+18/Z,Math.min((X-18)/Z,p[0]));
      p[1]=Math.max(-Y/Z+18/Z,Math.min((Y-18)/Z,p[1]));
    }
    const n=+$('density').value;
    math($('radiusValue'),number(R,2)+'\\,\\mathrm m');
    math($('densityValue'),String(n));
    math($('speedValue'),number(+$('speedE').value,2)+'\\times');
    const distances=points.map(([x,y])=>Math.hypot(x-center[0],y-center[1])-R);
    const boundary=distances.some(d=>Math.abs(d)<1e-9);
    const inside=points.filter((p,i)=>distances[i]<-1e-9);
    const q=inside.reduce((sum,p)=>sum+p[2],0);
    math($('inside'),boundary?'\\text{náboj na ploše}':inside.map(p=>signedLabel(points.indexOf(p))).join(',\\,')||'\\varnothing');
    math($('totalQ'),'Q_{\\text{uvnitř}}='+(boundary?'\\text{—}':q+'\\,\\mathrm{nC}'));
    math($('totalFlux'),'\\Phi_E='+(boundary?'\\text{—}':number(q*1e-9/eps,2)+'\\,\\mathrm{V\\,m}'));
    mapE(); paths=[];hits=[];
    bg.save();bg.beginPath();bg.rect(0,0,2*X,H);bg.clip();
    if(checked('linesE'))for(const p of points)for(let i=0;i<n;i++)trace(p,tau*i/n);
    bg.restore();
  }
  function renderGauss(now){
    if(!gc.clientWidth||!gc.clientHeight)return;
    if(refresh||W!==gc.clientWidth||H!==gc.clientHeight)prepareG();
    pen.drawImage(background,0,0,W,H);
    pen.save();pen.beginPath();pen.rect(0,0,2*X,H);pen.clip();
    if(checked('animateE'))phase=(phase+Math.min(80,now-lastFrame)*.018*(+$('speedE').value))%33;
    for(const line of paths)for(let i=1+Math.floor(phase);i<line.length;i+=33){
      const [x,y]=line[i], [u,v]=line[i-1];
      tip(x,y,Math.atan2(y-v,x-u));
    }
    if(checked('fieldE'))for(let x=26;x<2*X;x+=56)for(let y=26;y<H;y+=56){
      const [a,b,e]=field((x-X)/Z,(Y-y)/Z);
      if(e>1e-8)tip(x,y,Math.atan2(-b,a),9+Math.min(18,5*Math.log1p(e)));
    }
    if(checked('sphere')){
      const [x,y]=screenG(center),r=R*Z;
      pen.beginPath();pen.arc(x,y,r,0,tau);pen.setLineDash([9,5]);outline(pen,2.4);pen.setLineDash([]);
      if(checked('normals'))for(let i=0;i<12;i++){
        const a=tau*i/12;tip(x+(r+18)*Math.cos(a),y+(r+18)*Math.sin(a),a,18);
      }
      if(checked('crossE'))for(const [u,v,out] of hits)disk(u,v,4.5,out?'#00955f':'#ff7514');
      disk(x,y,11,'#143455');pen.fillStyle='white';pen.fillRect(x-6,y-1,12,2);pen.fillRect(x-1,y-6,2,12);
    }
    points.forEach((p,i)=>{
      const [x,y]=screenG(p);
      disk(x,y,16,colors[i]);
      gaussLabels[i].style.left=x+'px';
      gaussLabels[i].style.top=y+'px';
    });
    pen.restore();
  }
  function pointerG(e){
    const box=gc.getBoundingClientRect();
    return [((e.clientX-box.left)*W/box.width-X)/Z,(Y-(e.clientY-box.top)*H/box.height)/Z];
  }
  gc.onpointerdown=e=>{
    if(!e.isPrimary)return;
    const [x,y]=pointerG(e);
    const dist=p=>Math.hypot(p[0]-x,p[1]-y)*Z;
    const target=points.find(p=>dist(p)<18)||(checked('sphere')&&center);
    if(!target)return;
    drag={target,dx:x-target[0],dy:y-target[1]};
    gc.setPointerCapture(e.pointerId);
  };
  gc.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const [x,y]=pointerG(e),{target,dx,dy}=drag;
    const u=Math.max(-X+18,Math.min(X-18,(x-dx)*Z))/Z;
    const v=Math.max(-Y+18,Math.min(Y-18,(y-dy)*Z))/Z;
    if(target!==center&&points.some(p=>p!==target&&Math.hypot(p[0]-u,p[1]-v)*Z<34))return;
    target[0]=u;target[1]=v;refresh=true;
  };
  gc.onlostpointercapture=()=>{drag=null};

  window.HiFyzikoFusionDispose = () => { cancelAnimationFrame(frameId); observer.disconnect(); };
  reset();
  resize();
  frameId = requestAnimationFrame(frame);
})();
