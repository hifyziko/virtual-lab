'use strict';

// Po sestavení spusťte node tools/test-transformer-measurement.cjs.
// Při úpravách lze stejným testem s volbou --source otevřít přímo mereni.html.
const assert = require('node:assert/strict');
const path = require('node:path');
const {homedir} = require('node:os');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || require.resolve('playwright', {
  paths: [__dirname, path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')]
}));
const direct = process.argv.includes('--source');
const lessonFor = page => direct ? page : page.frameLocator('#transformer-frame');

// Referenční body nejsou převzaté za běhu ze simulátoru. Odpory jsou svorkové.
const machines = {
  mf: {
    low: 400, high: 15000, power: 250000, group: 'Dyn11', hz: 50, rLow: 0.003304, rHigh: 9.724,
    correction: 310 / 259.4, shortV: 642, shortW: 2521,
    open: {0: [0,0], 400: [2.27,459.7], 440: [3.94,579.5]}
  },
  koncar: {
    low: 20000, high: 115000, power: 55000000, group: 'YNd11', hz: 50, rLow: 0.0162, rHigh: 0.774,
    correction: 1, shortV: 14234.8, shortW: 167711,
    open: {18019: [0.666,19963], 20019: [0.820,25986], 21949: [1.566,36586]}
  },
  abb: {
    low: 6600, high: 66000, power: 20000000, group: 'YNd1', hz: 60,
    r0: (0.005991 + 0.005992 + 0.006010) / 3, rLow: 2 * 0.01071 / 3, rHigh: 2 * 0.4420,
    correction: 1, shortV: 5834.4, shortW: 81216,
    open: {
      6042: [(1.323 + 0.994 + 0.939) / 3, 10170], 6354: [(1.486 + 1.156 + 1.038) / 3, 11510],
      6661: [(1.739 + 1.417 + 1.246) / 3, 13030], 7030: [(2.333 + 2.003 + 1.789) / 3, 15270],
      7481: [(4.215 + 3.859 + 3.589) / 3, 19180]
    }
  }
};
const labels = {open: 'Naprázdno', ratio: 'Převod', short: 'Nakrátko'};
const newSeries = () => ({open: new Map(), ratio: new Map(), short: new Map()});
const byVoltage = (a, b) => a.u1 - b.u1;
const chartKeys = {
  ratio: {u2: ['u2']},
  open: {u1: ['u1','factor'], p1: ['p1','joule','iron']},
  short: {u1: ['u1','factor'], p1: ['p1','joule','extra']}
};
function jouleLoss(machine, iPrimary, pU = null) {
  // Independent check in line quantities for a high-voltage short-circuit test.
  if (pU===null) return 1.5 * (machine.r0 ?? machine.rLow) * iPrimary ** 2;
  const referred = machine.rHigh + pU**2 * machine.rLow;
  return 1.5 * referred * iPrimary**2 * machine.correction;
}
const tests = new Function(require('fs').readFileSync(path.resolve(__dirname,'../versions/vyvoj/m_files/Web/transformator/mereni-data.js'),'utf8')+';return transformerTests')();
for (const t of tests.cases) {
  const high = tests.primaryCopper(t,true,t.current);
  const low = tests.primaryCopper(t,false,t.current*t.k);
  assert(Math.abs(high.p*low.p-1)<1e-10);
  assert(Math.abs(high.joule-low.joule)<1e-7);
  assert(Math.abs(high.joule-1.5*(t.rHigh+t.k**2*t.rLow)*t.current**2)<1e-7);
}
function near(value, expected, label, tolerance = 0.0005) {
  assert.ok(value != null && String(value).trim() && Math.abs(Number(value) - expected) <= tolerance,
    `${label}: očekáváno ${expected}, získáno ${value}`);
}

// Osy se při změně okna přepočítají. Pořadí i vzdálenosti mezi body musí
// nadále odpovídat údajům přístrojů a lineární stupnici každé veličiny.
function checkAxis(points, samples, axis, quantity) {
  if (points.length < 2) return;
  const pairs = points.map(dot => [samples.get(dot.u)[quantity], dot[axis]]).sort((a,b) => a[0]-b[0]);
  const [low, start] = pairs[0], [high, end] = pairs.at(-1);
  const slope = high - low > 1e-10 ? (end - start) / (high - low) : 0;
  if (high - low > 1e-10) assert.ok(axis === 'x' ? slope > 0 : slope < 0, 'Směr osy ' + quantity);
  for (const [value, px] of pairs) near(px, start + slope * (value - low), 'Graf ' + quantity, 0.12);
}

async function checkCharts(charts, test, samples) {
  const graphs = await charts.evaluateAll(items => items.map(chart => ({
    key: chart.dataset.y,
    u: Number(document.getElementById('u1').dataset.value),
    visible: chart.getBoundingClientRect().width > 0 && chart.getBoundingClientRect().height > 0,
    curves: [...chart.querySelectorAll('svg g[data-key]')].map(curve => {
      const xy = dot => ({x: dot.cx.baseVal.value, y: dot.cy.baseVal.value});
      const locator = curve.querySelector('.locator');
      return {
        key: curve.dataset.key,
        cursor: getComputedStyle(locator).display === 'none' ? null : xy(locator.querySelector('circle')),
        connected: [...curve.children].some(el => el.localName === 'path' && el.getTotalLength() > 0),
        points: [...curve.querySelectorAll('circle[data-u]')].map(dot => ({
          u: Number(dot.dataset.u), ...xy(dot)
        })).sort((a,b) => a.u - b.u)
      };
    })
  })));
  assert.deepEqual(graphs.map(graph => graph.key), Object.keys(chartKeys[test]));
  for (const {key, visible, curves, u} of graphs) {
    assert.ok(visible, 'Skrytý graf ' + key);
    assert.deepEqual(curves.map(curve => curve.key).sort(), [...chartKeys[test][key]].sort());
    const horizontal = test === 'ratio' || (test === 'open' && key === 'p1') ? 'u1' : 'i1';
    for (const {key: vertical, points, cursor, connected} of curves) {
      const expected = [...samples].filter(([,row]) => row[vertical] != null).map(([setpoint])=>setpoint).sort((a,b)=>a-b);
      assert.deepEqual(points.map(p => p.u), expected, 'Body v grafu ' + vertical);
      assert.ok(points.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)), 'Souřadnice ' + vertical);
      assert.equal(connected, points.length > 1, 'Spojnice bodů ' + vertical);
      assert.equal(cursor !== null, vertical !== 'factor' || u !== 0, 'Viditelnost kurzoru ' + vertical);
      const saved = points.find(dot => dot.u === u);
      if (saved && samples.get(u).u1===u) {
        near(cursor.x, saved.x, 'Vodorovná poloha kurzoru ' + vertical);
        near(cursor.y, saved.y, 'Svislá poloha kurzoru ' + vertical);
      }
      checkAxis(points, samples, 'x', horizontal);
      checkAxis(points, samples, 'y', vertical);
    }
  }
}

// Ověřit výsledný soubor z prohlížeče včetně bodů na dalších stranách tabulky.
async function checkCsv(page, button, series, id) {
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
  assert.equal(file.suggestedFilename(), `mereni-${id}.csv`);
  assert.equal(await file.failure(), null);
  const bytes = [];
  for await (const chunk of await file.createReadStream()) bytes.push(chunk);
  const data = Buffer.concat(bytes);
  assert.equal(data.subarray(0, 3).toString('hex'), 'efbbbf', 'CSV musí mít značku UTF-8 BOM');
  const csv = new TextDecoder('utf-8', {fatal: true}).decode(data);
  const [header, ...rows] = csv.trimEnd().split(/\r?\n/).map(line =>
    line.split(';').map(cell => cell.trim().replace(/^"(.*)"$/, '$1')));
  assert.deepEqual(header, [
    'Zkouška','U [V]','I [A]','ΔP [W]','U VN [V]','I NN [A]','λ [–]','p_U',
    'ΔPj [W]','ΔPFe [W]','ΔPd [W]','Transformátor','Původ U I P','Napájení','I VN [A]',
    'I1 [A]','I2 [A]','I3 [A]','U I [V]','U II [V]','U III [V]',
    'U VN I [V]','U VN II [V]','U VN III [V]','R NN [Ω]','R VN [Ω]',
    'S n [VA]','U NN n [V]','U VN n [V]','f [Hz]','Spojení','W1 [W]','W2 [W]','U1 [V]','U2 [V]'
  ]);
  const machine = machines[id];
  const expected = Object.keys(labels).flatMap(test =>
    [...series[test].values()].sort(byVoltage).map(row => ({...row, test: labels[test]})));
  assert.equal(rows.length, expected.length, 'Export musí obsahovat všechny řady zvoleného stroje');
  const columns = ['u1','i1','p1','u2','i2','factor','ratio','joule','iron','extra'];
  for (const [index, row] of rows.entries()) {
    const sample = expected[index], short = sample.test === labels.short;
    assert.equal(row.length, header.length, `Počet sloupců v řádku ${index + 2}`);
    assert.equal(row[0], sample.test);
    assert.ok(row[11] && row[11] === rows[0][11], 'Označení transformátoru');
    assert.equal(row[13], short ? 'VN' : 'NN');
    assert.ok(row[12], 'V protokolu musí zůstat původ dat');
    const numberAt = i => Number(row[i].replace(',', '.'));
    const volts = row.slice(18,21).filter(Boolean).map(value => Number(value.replace(',', '.')));
    near(volts.reduce((a,b) => a+b, 0) / volts.length, sample.setpoint ?? sample.u1, 'Průměr referenčních sdružených napětí', id === 'koncar' ? 0.51 : 1e-6);
    if (short) {
      near(numberAt(14), sample.i1, 'Proud VN');
      near(numberAt(25), machine.rHigh * machine.correction, 'Činný odpor VN');
    } else assert.equal(row[14], '');
    const rLow = short ? machine.rLow * machine.correction : (machine.r0 ?? machine.rLow);
    near(numberAt(24), rLow, 'Činný odpor NN', 1e-8);
    assert.deepEqual([26,27,28,29].map(numberAt), [machine.power, machine.low, machine.high, machine.hz]);
    assert.equal(row[30], machine.group);
    if (sample.test === labels.ratio) {
      near((numberAt(21)+numberAt(22)+numberAt(23))/3, sample.u2, 'Průměr sdružených napětí VN');
      assert.deepEqual(row.slice(15,18), ['','','']);
      assert.deepEqual(row.slice(-4), ['','','','']);
    } else {
      const mean = (numberAt(15)+numberAt(16)+numberAt(17))/3;
      near(mean, sample.i1, 'Průměr proudů', 0.00051);
      near(numberAt(31)+numberAt(32), sample.p1, 'Algebraický součet wattmetrů', 1e-6);
      near((numberAt(33)+numberAt(34))/2, numberAt(1), 'Průměr U1 a U2', 1e-6);
    }
    for (const [i, key] of columns.entries()) {
      const field = row[i + 1], name = `CSV ${id} ${row[0]}, ${row[1]} V, ${key}`;
      if (sample[key] == null) {
        assert.equal(field, '', name + ' musí zůstat prázdné');
      } else {
        assert.match(field, /^-?\d+(,\d+)?$/, name + ' není české číslo');
        near(field.replace(',', '.'), sample[key], name, 1e-6);
      }
    }
  }
}

// TNC-10 má změřené charakteristiky pro obě zkoušky na VN. Proud nakrátko
// v protokolu je zaokrouhlený a nelze jej nahradit proudem vypočteným ze štítku.
async function checkTnc(lesson) {
  const field = id => lesson.locator('#' + id);
  const slider = field('setting'), sourceStep = field('sourceStep');
  const select = id => lesson.locator('[data-mode="' + id + '"]').click();
  const ratedOpen = [380, 0.57, 108.46], ratedShort = [19.85, 15.19, 469.41];
  const partial = [[4.56, 2.56, 16.22], [13.11, 9.60, 195.30], [23.09, 17.96, 645.32]];
  const reference = {
    open: [94.10,117.86,158.68,190.43,234.10,260.32,296.31,328.65,366.55,380,400,403.62,434.29,472.17],
    short: [4.56,6.62,8,10.62,13.11,15.01,17.08,19.49,19.85,21.19,23.09]
  };
  async function checkPoint(test, [u,i,p]) {
    for (const [id, value] of Object.entries({u1:u, i1:i, p1:p, factor:p / (Math.sqrt(3) * u * i), ratio:2.58})) {
      near(await field(id).getAttribute('data-value'), value, 'TNC-10 ' + id, 1e-6);
    }
    assert.equal(await field('u2').count()+await field('i2').count(), 0, 'Měří se pouze na primáru');
  }
  async function originalPoints(test, rated) {
    await select(test);
    const expected = reference[test];
    // Rozsah nakrátko sahá do 1,5 Iₙ. Krokování protokolu končí posledním měřením.
    const shortMax = 1.5 * (10000 / (Math.sqrt(3) * 380)) * (23.09 / 17.96);
    const max = test === 'short' ? Number(shortMax.toFixed(4)) : expected.at(-1);
    assert.deepEqual(await slider.evaluate(el => [Number(el.max), Number(el.step)]), [max, 0.01]);
    await field('rated').click();
    await checkPoint(test, rated);
    const seen = [];
    for (let n = 0; n < expected.length; n++) {
      await sourceStep.click();
      const voltage = Number(await slider.inputValue());
      assert.match(await field('origin').textContent(), /protokol/i);
      near(await field('u1').getAttribute('data-value'), voltage, 'TNC-10 bod z protokolu');
      seen.push(voltage);
    }
    // Od jmenovitého bodu pokračuje měření nakrátko k menším proudům.
    const cycle = test === 'short' ? [...expected].reverse() : expected;
    const start = cycle.indexOf(rated[0]) + 1;
    assert.deepEqual(seen, cycle.slice(start).concat(cycle.slice(0,start)), 'Pořadí bodů TNC-10 ' + test);
    await field('rated').click();
    await field('record').click();
    await lesson.locator('[data-view="parts"]').click();
  }
  const parts = u => field('results').locator('tr[data-u="' + u + '"]').evaluate(tr =>
    [...tr.cells].slice(1,-1).map(cell => cell.textContent.trim()));
  function checkSplit(before, after) {
    assert.equal(before.length, 5);
    assert.deepEqual(after.slice(0,3), before.slice(0,3), 'Odhad odporu nesmí měnit U, I ani příkon');
    for (const index of [3,4]) assert.notEqual(after[index], before[index], 'Změna rozdělení ztrát TNC-10');
  }

  await field('machine').selectOption('tnc');
  await originalPoints('open', ratedOpen);
  const openBefore = await parts(ratedOpen[0]);
  await originalPoints('short', ratedShort);
  for (const point of partial) {
    await slider.fill(String(point[0]));
    await checkPoint('short', point);
    await field('record').click();
  }
  await field('rated').click();
  const shortBefore = await parts(ratedShort[0]);
  const share = field('shareR');
  const [min,max,initial] = await share.evaluate(el => [Number(el.min), Number(el.max), el.valueAsNumber]);
  await share.press(initial <= (min+max)/2 ? 'End' : 'Home');
  assert.notEqual(Number(await share.inputValue()), initial);
  await checkPoint('short', ratedShort);
  checkSplit(shortBefore, await parts(ratedShort[0]));
  await select('open');
  await field('rated').click();
  await checkPoint('open', ratedOpen);
  await lesson.locator('[data-view="parts"]').click();
  checkSplit(openBefore, await parts(ratedOpen[0]));
}

async function exercise(page, url) {
  const lesson = lessonFor(page);
  const field = id => lesson.locator('#' + id);
  const setting = field('setting'), record = field('record');
  const rows = field('results').locator('tr[data-u]');
  const charts = field('charts').locator('.chart');
  const records = Object.fromEntries(Object.keys(machines).map(id => [id, newSeries()]));
  let active = 'open', machineId = 'mf', plate = machines.mf, series = records.mf;
  let maximum = 0;
  async function selectMachine(id) {
    if (active === 'loss') await mode('open');
    await field('machine').selectOption(id);
    machineId = id;
    plate = machines[id];
    series = records[id];
    await mode('open');
    // The CSV fixtures below use the original supply side of each lab test.
    await field('connectTab').click();
    await field('feed').selectOption('auto');
    await field('acGraphs').click();
    await checkSeries();
  }

  async function checkLayout() {
    const violations = await field('bench').evaluate(async bench => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const failures = [];
      if (bench.scrollWidth > bench.clientWidth + 2 || bench.scrollHeight > bench.clientHeight + 2) {
        failures.push('Přesah pracovního prostoru');
      }
      const overlay = [...document.querySelectorAll('#connection .diagram-keys .math-svg')]
        .filter(el => /^[VAW]$/.test(el.textContent.trim()) && Number(el.dataset.font) === 26);
      const centers = [...document.querySelectorAll('#connection circle[r="26"]')];
      const signs = overlay.map(el => el.textContent.trim()).join('');
      const expected = document.getElementById('i1') && !document.getElementById('u2') ? 'VAW' : document.getElementById('i1') ? 'VAWV' : 'VVVV';
      if (signs !== expected || centers.length !== expected.length) {
        failures.push('Označení přístrojů ' + signs);
      }
      for (const [k, meter] of centers.entries()) {
        const rect = meter.getBoundingClientRect();
        const label = overlay[k]?.querySelector('.katex')?.getBoundingClientRect();
        if (!label?.width || !rect.width || Math.abs(label.left + label.right - rect.left - rect.right) > 3 ||
            Math.abs(label.top + label.bottom - rect.top - rect.bottom) > 3) {
          failures.push(['Poloha značky přístroje ' + k, rect.toJSON(), label?.toJSON()]);
        }
      }
      return failures;
    });
    assert.deepEqual(violations, []);
  }

  async function mode(id) {
    const button = lesson.locator(`[data-mode="${id}"]`);
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    active = id;
    const [min,max,step] = await setting.evaluate(el => [Number(el.min), Number(el.max), Number(el.step)]);
    assert.equal(min, 0);
    maximum = max;
    assert.ok(step > 0 && step < max);
    if (active === 'open') near(max, plate.low * 1.2, 'Rozsah naprázdno');
    if (active === 'short') assert.ok(max >= plate.shortV);
    if (active === 'ratio') near(max, plate.low * 0.3, 'Rozsah pro měření převodu');
    if (active === 'loss') near(max, 120, 'Rozsah zatížení');
  }

  async function set(value) {
    if (value === 0 || value === maximum) await setting.press(value ? 'End' : 'Home');
    else await setting.fill(String(value));
    near(await setting.inputValue(), value, 'Nastavení');
  }

  async function reading(id, expected) {
    const value = await field(id).getAttribute('data-value');
    if (expected !== undefined) near(value, expected, id, 1e-6);
    assert.ok(value?.trim() && Number.isFinite(Number(value)), `Chybí odečet ${id}`);
    return Number(value);
  }

  async function readings(u1) {
    const k = plate.high / plate.low;
    const row = {u1: await reading('u1', u1)};
    if (active === 'ratio') {
      row.u2 = await reading('u2', u1 * k);
    } else if (active === 'open') {
      const reference = plate.open[u1];
      row.i1 = await reading('i1', reference?.[0]);
      row.p1 = await reading('p1', reference?.[1]);
      row.joule = jouleLoss(plate, row.i1);
      row.iron = row.p1 - row.joule;
      assert.ok(row.iron >= 0);
    } else {
      const fraction = u1 / plate.shortV;
      const current = fraction * plate.power / (Math.sqrt(3) * plate.high);
      row.i1 = await reading('i1', current);
      row.p1 = await reading('p1', plate.shortW * fraction ** 2);
      row.joule = jouleLoss(plate, row.i1, k);
      row.extra = row.p1 - row.joule;
      assert.ok(row.extra >= 0);
    }
    if (u1) {
      if (active === 'ratio') row.ratio = await reading('ratio', k);
      if (active !== 'ratio') {
        row.factor = await reading('factor', row.p1 / (Math.sqrt(3) * u1 * row.i1));
        assert.ok(row.factor > 0 && row.factor <= 1);
      }
    } else {
      for (const id of ['ratio','factor']) {
        assert.equal(await field(id).evaluateAll(nodes => nodes.some(el => el.hasAttribute('data-value'))), false,
          'Při nulovém napětí není definován ' + id);
      }
    }
    return row;
  }

  async function checkSeries() {
    const expected = [...series[active].keys()].sort((a,b) => a-b);
    const table = await rows.evaluateAll(items => items.map(row => Number(row.dataset.u)));
    assert.deepEqual(table, [...table].sort((a,b) => a-b), 'Řazení tabulky podle napětí');
    assert.equal(new Set(table).size, table.length);
    assert.ok(table.every(u => expected.includes(u)), machineId + ' ' + active + ' tabulka ' + table + ', očekáváno ' + expected);
    if (await field('prev').isDisabled() && await field('next').isDisabled()) assert.deepEqual(table, expected);
    else assert.ok(table.length > 0 && table.length < expected.length, 'Stránkování tabulky');
    const capacity=await field('results').evaluate(()=>protocolCapacity());
    assert.ok(table.length<=capacity, 'Přesah dostupné výšky stránky protokolu');
    if (active === 'ratio') {
      if (expected.length < 3) {
        assert.equal(await field('meanRatio').getAttribute('data-value'), null, 'K výpočtu jsou nutná tři měření');
      } else {
        const mean = [...series.ratio.values()].reduce((sum, row) => sum + row.ratio, 0) / expected.length;
        await reading('meanRatio', mean);
      }
    }
    await checkCharts(charts, active, series[active]);
  }

  async function checkPages() {
    for (let count = 0; count < series[active].size && await field('prev').isEnabled(); count++) {
      await field('prev').click();
    }
    assert.ok(await field('prev').isDisabled(), 'Návrat na začátek protokolu');
    const all = [];
    for (let count = 0; count <= series[active].size; count++) {
      all.push(...await rows.evaluateAll(items => items.map(el => Number(el.dataset.u))));
      if (await field('next').isDisabled()) break;
      await field('next').click();
    }
    assert.deepEqual(all, [...series[active].keys()].sort((a,b) => a-b), 'Všechny stránky protokolu');
    if(await field('prev').isEnabled())await field('prev').click();
    else assert.ok(await field('pageControls').isHidden(), 'Jediná stránka nepotřebuje přepínač');
  }

  async function measure(voltage) {
    if ((active === 'open' && voltage === plate.low) || (active === 'short' && voltage === plate.shortV)) {
      await field('rated').click();
    } else await set(voltage);
    const row = await readings(voltage);
    assert.ok(await record.isEnabled(), 'Zapsat lze i nejmenovitý nebo nulový bod');
    await record.click();
    if(machineId==='koncar'&&active==='open'){
      const firstTwoMeans={18019:18008,20019:20005,21949:21929};
      row.setpoint=voltage;
      row.u1=firstTwoMeans[voltage]??voltage;
      if(row.u1&&row.i1)row.factor=row.p1/(Math.sqrt(3)*row.u1*row.i1);
    }
    series[active].set(voltage, row);
    assert.ok(await record.isDisabled(), 'Stejný bod nelze zapsat dvakrát');
    await checkSeries();
  }

  async function turnsRatio() {
    await mode('ratio');
    await checkLayout();
    assert.equal(await field('phaseValues').locator('tr').count(), 2);
    await set(0);
    assert.ok(await record.isDisabled(), 'Převod nelze měřit při nulovém napětí');
    await checkSeries();
    const u = plate.low / 10;
    for (const voltage of [3 * u, u, 2 * u]) await measure(voltage);
    const k = plate.high / plate.low;
    const turns = plate.group.startsWith('D') ? Math.sqrt(3) * k : k / Math.sqrt(3);
    assert.ok((await field('turns').textContent()).includes(turns.toFixed(4).replace('.', ',')),
      'Převod fázových napětí závisí na spojení vinutí');
    await set(u);
    assert.ok(await record.isDisabled(), 'Převod vyžaduje tři různé body');
    await rows.nth(1).locator('[data-delete]').click();
    const removed = series.ratio.get(2 * u);
    series.ratio.delete(2 * u);
    await checkSeries();
    await field('undo').click();
    series.ratio.set(2 * u, removed);
    await checkSeries();
  }

  async function checkTableViews() {
    for (const view of ['phases','parts','readings']) {
      const tab = lesson.locator('[data-view="' + view + '"]');
      await tab.click();
      assert.equal(await tab.getAttribute('aria-pressed'), 'true');
      assert.equal(await rows.first().locator('td').count(), view === 'readings' ? 13 : 7);
      assert.doesNotMatch(await field('results').textContent(), /NaN|undefined|Infinity/);
      await checkSeries();
    }
  }

  await field('dcPair').waitFor();
  assert.equal(await field('method').inputValue(), 'guided');
  const socket = id => lesson.locator('[data-jack="'+id+'"] circle:first-child');
  const jack = id => socket(id).click();
  assert.equal(await lesson.locator('#board [data-winding]').count(),6);
  assert.equal(await field('board').evaluate(el=>getComputedStyle(el).touchAction),'none','Prohlížeč nesmí přerušit přetahování banánku');
  await socket('B+').dragTo(socket('B−'));
  const actualCable=lesson.locator('#meterDiagram [data-lead="0"]');
  assert.equal(await actualCable.getAttribute('data-to'),'B−');
  assert.ok(await field('modelPanel').isVisible());
  await lesson.locator('#modelCanvas[data-cables="1"]').waitFor({timeout:15000});
  assert.ok(await field('meterDiagram').isVisible());
  await field('checkWire').click();
  assert.ok(await field('dcSave').isDisabled());
  assert.match(await field('helpStep').textContent(), /Chybné/);
  await lesson.locator('[data-plug="0"][data-end="1"]').dragTo(socket('R1'));
  assert.equal(await actualCable.getAttribute('data-to'),'R1');
  const endPlug=lesson.locator('[data-plug="0"][data-end="1"]');
  const looseTarget=await field('board').evaluate(el=>({x:el.clientWidth*.68,y:el.clientHeight*.44}));
  await endPlug.dragTo(field('board'),{targetPosition:looseTarget});
  assert.equal(await endPlug.getAttribute('data-loose'),'true');
  assert.equal(await actualCable.count(),0);
  await field('checkWire').click();
  assert.match(await field('helpStep').textContent(),/Volný banánek/);
  await endPlug.dragTo(socket('R1'));
  assert.equal(await actualCable.getAttribute('data-to'),'R1');
  await field('wireUndo').click();
  assert.equal(await endPlug.getAttribute('data-loose'),'true');
  await field('wireUndo').click();
  assert.equal(await actualCable.getAttribute('data-to'),'R1');
  await field('modelBack').click();
  assert.doesNotMatch(await field('helpStep').textContent(), /Chybné/);
  await field('wireUndo').click();
  assert.match(await field('helpStep').textContent(), /Chybné/);
  await field('wireHelp').click();
  assert.doesNotMatch(await field('helpStep').textContent(), /Chybné/);
  await field('wireClear').click();
  // Student circuit with a reversed ammeter in the return lead.
  await field('auxiliaryStrip').click();
  for(const id of ['B+','VNU','B−','R1','R2','A+','A−','VNV','V1','VNU','V2','VNV'])await jack(id);
  await field('checkWire').click();
  assert.equal(await field('checkWire').textContent(),'Vypnout zdroj');
  await lesson.locator('#ammeterFace[data-impact="3"]').waitFor();
  assert.match(await field('helpStep').textContent(),/dorazu/);
  assert.ok(await field('dcSave').isDisabled());
  await field('checkWire').click();
  await field('wireHelp').click();
  assert.match(await field('helpStep').textContent(),/správné/);
  await field('wireClear').click();
  for(const id of ['B+','R2','R1','A+','V2','VNU','A−','V2','B−','VNV','VNV','V1']) await jack(id);
  await field('checkWire').click();
  assert.equal(await field('checkWire').textContent(),'Vypnout zdroj');await field('checkWire').click();
  await field('wireClear').click();
  for(const id of ['B+','R2','R1','A+','V1','VNU','A−','V1','B−','VNV','VNV','V2']) await jack(id);
  await field('checkWire').click();
  await field('dcSet').press('End');
  await field('voltEntry').fill('0');
  near(+await field('dcI').getAttribute('data-n'),.5,'Proud s maximálním odporem reostatu',.00001);
  await field('dcSet').press('Home');
  await field('voltEntry').fill('0');
  near(+await field('dcI').getAttribute('data-n'),1.9,'Proud s nulovým odporem reostatu',.0001);
  await field('ampEntry').fill('0');
  await field('dcSave').click();
  assert.match(await field('helpStep').textContent(), /Oprav/);
  for(const [input,output] of [['voltEntry','dcV'],['ampEntry','dcI']])await field(input).fill(await field(output).getAttribute('data-n'));
  await field('dcSave').click();
  assert.equal(await field('dcCount').textContent(),'1 / 6');
  await field('dcReview').click();
  const review=lesson.locator('#reviewBody input').first();
  const initial=Number((await review.inputValue()).replace(',','.'));
  await review.fill(String(initial*1.01));
  assert.equal(await lesson.locator('#reviewBody .outside').count(),0);
  await review.fill(String(initial*1.1));
  assert.equal(await lesson.locator('#reviewBody .outside').count(),1);
  await field('reviewClose').click();
  await lesson.locator('#dcRows button').first().click();
  await lesson.locator('[data-mode="ratio"]').click();
  await field('feed').selectOption('auto');
  for(let i=0;i<7;i++)await field('wireHelp').click();
  assert.equal(await lesson.locator('#acMeters [data-lead]').count(),7);
  await field('checkWire').click();
  await field('acRange').press('End');
  assert.match(await field('ratioLive').textContent(),/37,5/);
  assert.equal(await lesson.locator('#acMeters [data-winding]').count(),6);
  assert.equal(await lesson.locator('#acMeters [data-lead]').count(),7);
  await field('acSave').click();
  for(const el of await lesson.locator('#copyInputs input').all())await el.fill(await el.getAttribute('data-read'));
  await lesson.locator('#copyInputs button.strong').click();
  await field('acGraphs').click();
  assert.equal(await lesson.locator('#results tr[data-u]').count(),1);
  await field('clear').click();
  await field('method').selectOption('auto');
  await lesson.locator('[data-mode="open"]').click();
  await setting.waitFor();
  assert.equal(await field('machine').inputValue(), 'mf');
  assert.equal(await lesson.locator('[data-mode="open"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await field('jaStart').count(),0);
  await checkSeries();
  await mode('open');
  await field('sourceStep').click();
  await readings(440);
  assert.equal(await field('origin').textContent(), 'Protokol');
  for (const voltage of [400,0,200,440]) await measure(voltage);
  await checkLayout();
  await checkTableViews();

  // Výběr staršího bodu obnoví hodnoty přístrojů, vymazání je vratné.
  await rows.nth(1).locator('[data-pick]').click();
  const detail=lesson.locator('#pointDetail[open]');
  await detail.waitFor();
  assert.equal(await detail.locator('[data-calculation=iron] .katex').count(),3);
  assert.equal(await detail.locator('[data-calculation=joule] .katex').count(),4);
  await field('pointSet').click();
  await readings(200);
  assert.ok(await record.isDisabled());
  await rows.nth(1).locator('[data-delete]').click();
  const removed = series.open.get(200);
  series.open.delete(200);
  await checkSeries();
  await field('undo').click();
  series.open.set(200, removed);
  await checkSeries();
  for (const voltage of [480,320,120,40]) await measure(voltage);
  await checkPages();
  const dot = await charts.nth(1).locator('g[data-key=p1] circle[data-u="400"]').boundingBox();
  await page.mouse.click(dot.x + dot.width / 2, dot.y + dot.height / 2);
  await detail.waitFor();
  assert.match(await detail.locator('#pointCalculations').innerText(),/železe/);
  await field('pointSet').click();
  await readings(400);

  await turnsRatio();
  await mode('short');
  await checkSeries();
  for (const voltage of [428,0,214,321]) await measure(voltage);
  await mode('short');
  await measure(642);
  await rows.first().locator('td').nth(1).click();
  await detail.waitFor();
  for(const id of ['referred','joule','extra'])assert.equal(await detail.locator('[data-calculation='+id+'] .katex').count(),3);
  await detail.locator('[autofocus]').click();
  await checkLayout();
  await checkTableViews();
  await checkCsv(page, field('csv'), series, machineId);

  // Jiná napěťová hladina nesmí převzít tabulku ani nastavení prvního stroje.
  await selectMachine('abb');
  for (const u of [6042,6354,6661,7030,7481]) await measure(u);
  await checkTableViews();
  await turnsRatio();
  await mode('short');
  await measure(5834.4);
  await checkCsv(page, field('csv'), series, machineId);
  await checkTnc(lesson);
  await selectMachine('koncar');
  for (const voltage of [18019,20019,21949]) await measure(voltage);
  await mode('short');
  await measure(14234.8);
  await checkCsv(page, field('csv'), series, machineId);

  // Odečty zůstávají dostupné při přepínání zkoušek a strojů v otevřené úloze.
  await mode('open');
  await checkSeries();
  await mode('short');
  await checkSeries();
  await selectMachine('mf');
  for (const id of ['ratio','open','short']) {
    await mode(id);
    await checkSeries();
    if (id !== 'ratio') {
      await field('rated').click();
      assert.ok(await record.isDisabled());
    }
  }
  await checkCsv(page, field('csv'), series, machineId);
  const short = series.short;
  await field('clear').click();
  series.short = new Map();
  await checkSeries();
  await mode('open');
  await checkSeries();
  await mode('short');
  await field('undo').click();
  series.short = short;
  await checkSeries();

  for (const [width,height] of [[1920,1080],[1280,720]]) {
    await page.setViewportSize({width,height});
    for (const id of ['open','short']) {
      await mode(id);
      await checkLayout();
      await checkSeries();
    }
  }
  if (!direct) await page.locator('[data-module-guide]').click();
  const guide = page.locator(direct ? 'details.learning-explanation' : '#module-guide-dialog[open]');
  for (const name of [/naprázdno/i,/nakrátko/i,/ztrát/i,/převod/i]) {
    await guide.locator('h2,h3,h4').filter({hasText: name}).first().waitFor({state: direct ? 'attached' : 'visible'});
  }
  assert.ok(await guide.locator('p[data-tex] .katex').count() >= 8, 'Neúplné rovnice výkladu');
  if (!direct) await guide.locator('[data-guide-close]').click();
  await page.reload();
  await field('dcPair').waitFor();
  assert.equal(await field('dcTab').getAttribute('aria-pressed'), 'true');
  assert.equal(await field('practiceMachine').inputValue(), 'mf');
  assert.equal(await field('dcCount').textContent(), '0 / 6');
  assert.ok(await field('station').evaluate(()=>allTests.every(test=>series[test].size===0)));
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('tr09-protocols-v2')),null);
  const fresh = await page.context().newPage();
  try {
    await fresh.goto(url);
    const frame = lessonFor(fresh);
    await frame.locator('#dcPair').waitFor();
    await frame.locator('#method').selectOption('auto');
    assert.equal(await frame.locator('#machine').inputValue(), 'mf');
    for (const id of ['open','ratio','short']) {
      await frame.locator(`[data-mode="${id}"]`).click();
      assert.equal(await frame.locator('#feed').inputValue(), 'NN', 'MF má jeden primár pro všechny zkoušky');
      assert.equal(await frame.locator('#results tr[data-u], #charts circle[data-u]').count(), 0, 'Nová karta má vlastní řady');
    }
    // Complete a second student's DC protocol independently of the AC tests above.
    const element = id => frame.locator('#'+id);
    await element('dcTab').click();
    for(let pair=0;pair<6;pair++){
      assert.equal(await element('dcPair').inputValue(),String(pair));
      await element('checkWire').click();
      assert.ok(await element('dcSave').isDisabled());
      await element('dcSave').click();

    }
    assert.equal(await element('dcCount').textContent(),'6 / 6');
    assert.equal(await frame.locator('#dcRows .phaseCalc').count(),6);
    assert.match(await frame.locator('#dcRows .phaseCalc').first().textContent(),/×.*18/);
    assert.match(await frame.locator('#dcRows .phaseCalc').last().textContent(),/÷.*1,98.*mΩ/);
    const go = id => frame.locator('[data-mode="'+id+'"]').click();
    await go('ratio');
    for(const primary of ['VN','NN']){
      await element('feed').selectOption(primary);
      const secondary=primary==='VN'?'NN':'VN';
      for(const test of ['open','short','ratio']){
        await go(test);
        assert.equal(await element('feed').inputValue(),primary);
        for(const auto of [true,false]){
          if(!auto)await element('wireAll').click();
          const leads=await frame.locator('#acMeters [data-lead]').evaluateAll(nodes=>nodes.map(n=>[n.dataset.from,n.dataset.to]));
          if(test==='open'){
            assert.equal(leads.filter(pair=>pair.some(pin=>pin.startsWith(secondary))).length,0);
          }
          if(test==='short'){
            const links=leads.filter(pair=>pair.every(pin=>pin.startsWith(secondary)));
            assert.equal(links.length,2);
            assert.deepEqual([...new Set(links.flat())].sort(),['U','V','W'].map(phase=>secondary+phase));
          }
          // Auxiliary rails project a shared node as a tree rooted at the first connected
          // socket. Check all winding terminals reachable from the voltmeter on that node.
          const windingContacts=start=>{
            const seen=new Set([start]);
            for(const socket of seen)for(const [a,b] of leads){
              if(a===socket)seen.add(b);
              if(b===socket)seen.add(a);
            }
            return [...seen].filter(id=>/^(VN|NN)[UVW]$/.test(id));
          };
          for(const [meter,side] of [['H',primary],...(test==='ratio'?[['V',secondary]]:[])]){
            for(const [pin,phase] of [['1','U'],['2','V']]){
              const ends=leads.filter(pair=>pair.includes(meter+pin));
              assert.equal(ends.length,1);
              assert.deepEqual(windingContacts(meter+pin),[side+phase],test+' '+meter+pin+' → '+side+phase);
            }
          }
        }
        await element('acWindow').selectOption('curve');
        await frame.locator('#liveCurve .plot svg').first().waitFor();
        await element('acWindow').selectOption('');
      }
    }
    await element('feed').selectOption('auto');
    await element('acGraphs').click();
    if(await element('record').isDisabled())await element('rated').click();
    for(let i=0;i<3;i++){await element('record').click();await element('rated').click()}
    for(const id of ['open','short']){
      await go(id);await element('rated').click();await element('record').click();
    }
    await element('endTab').click();
    const equations=async()=> (await element('parameters').textContent()).replace(/\s/g,'');
    assert.match(await equations(),/1,98mΩ/);
    assert.match(await equations(),/4,48mΩ/);
    assert.doesNotMatch(await equations(),/Rd/);
    const before=await equations();
    assert.equal(await element('leakSplit').count(),0);
    assert.equal(await frame.locator('[data-mode=loss]').count(),0);
    const verifyButton=frame.getByRole('button',{name:'Ověřit v obvodu'});
    await verifyButton.click();
    assert.match(await element('verifyReadings').textContent(),/Štítek/);
    assert.match(await element('verifyReadings').textContent(),/Odchylka/);
    await element('verifyMode').selectOption('open');
    assert.match(await element('verifyReadings').textContent(),/Zapsaný bod/);
    assert.equal(await frame.locator('#eqPicture .verify-load rect').count(),0);
    const noLoad=element('parameters').locator('section').filter({hasText:'Zkouška naprázdno · NN'});
    const squaredVoltage=noLoad.locator('[data-equation-parameters="iron-resistance magnetizing-reactance"]');
    assert.match((await squaredVoltage.textContent()).replace(/\s/g,''),/230,9.*mV.*\+.*mV.*5331\d/);
    const magnetizingReactance=noLoad.locator('.calc-line').last();
    assert.match(await magnetizingReactance.textContent(),/106,37/);
    const residuals=await element('verifyReadings').locator('tr').last().locator('td').allTextContents();
    assert.equal(residuals.length,2);
    assert.ok(residuals.every(value=>/0,00/.test(value)),residuals.join(' '));
    await element('verifyMode').selectOption('rated');
    assert.equal(await frame.locator('[data-equivalent-source] circle').first().getAttribute('cx'),'-25');
    assert.doesNotMatch(await element('verifyReadings').textContent(),/NaN|Infinity|undefined/);
    assert.equal(await frame.locator('#eqPicture .verify-load rect').count(),1);
    const componentX=await frame.locator('[data-equivalent-element]').evaluateAll(nodes=>nodes.map(el=>el.transform.baseVal.getItem(0).matrix.e));
    assert.deepEqual(componentX,[92,212,528,408,382,238]);
    for (const title of ['Průměrné odpory mezi svorkami','Převod']) {
      const summary=element('parameters').locator('section').filter({has:frame.getByRole('heading',{name:title,exact:true})});
      assert.equal(await summary.locator('.calc-line').count(),1);
    }
    assert.equal(await equations(),before);
    const snapshot=()=>element('station').evaluate(()=>({
      open:[...series.open].map(([u,row])=>[u,!!row.demo]),
      dc:dcBook()
    }));
    const beforeExample=await snapshot();
    const exampleButton=direct?element('exampleData'):fresh.locator('[data-child-action="exampleData"]');
    await exampleButton.click();
    assert.equal(await exampleButton.textContent(),'Odebrat ukázku');
    const withExample=await snapshot();
    assert.ok(withExample.open.some(([,demo])=>demo));
    const exampleVoltages=new Set(withExample.open.map(([u])=>u));
    assert.ok([80,160,240,300,340,380,400,420,440].every(u=>exampleVoltages.has(u)));
    await exampleButton.click();
    assert.deepEqual(await snapshot(),beforeExample);
    await fresh.reload();
    await element('dcPair').waitFor();
    assert.equal(await element('dcTab').getAttribute('aria-pressed'),'true');
    assert.deepEqual(await snapshot(),{open:[],dc:Array(6).fill(null)});
  } finally {
    await fresh.close();
  }
}

async function checkStationSwitch(page) {
  const viewport = page.viewportSize();
  await page.setViewportSize({width: 1200, height: 850});
  const station = lessonFor(page);
  const bounds = selectors => station.locator('#lab').evaluate(async (element, selectors) => {
    const doc = element.ownerDocument;
    await doc.fonts.ready;
    await new Promise(resolve => doc.defaultView.requestAnimationFrame(resolve));
    return selectors.map(selector => {
      const {x,y,width,height} = doc.querySelector(selector).getBoundingClientRect();
      return [x,y,width,height];
    });
  }, selectors);
  async function checkTabs(selectors, tabs) {
    const before = await bounds(selectors);
    for (const tab of tabs) {
      await station.locator(tab).click();
      const after = await bounds(selectors);
      if (selectors.includes('#board') && tab !== '#dcTab') {
        assert.equal(await station.locator('#feed').inputValue(), 'NN');
      }
      selectors.forEach((selector, i) => {
        assert(after[i].every((value, j) => Math.abs(value - before[i][j]) < 1),
          `${tab} moved ${selector} from ${before[i]} to ${after[i]}`);
      });
    }
  }
  async function checkSave(range, button, sample, neighbors) {
    let before;
    for (const [value, label] of [[sample, /Nahradit/], ['399', /Zapsat/], [sample, /Nahradit/], [null, /Zapsáno/], ['398', /Zapsat/]]) {
      if (value === null) await station.locator(button).click();
      else await station.locator(range).fill(value);
      assert.match(await station.locator(button).innerText(), label);
      const current = await bounds([button, range, ...neighbors]);
      before ??= current;
      assert.deepEqual(current, before, button + ' mění polohu ovladačů při změně popisku');
    }
  }
  try {
    await station.locator('#dcPair').waitFor();
    const panels = ['#board', '#board [data-jack="VNU"] circle', '#protocol'];
    const tabs = ['[data-mode="open"]', '[data-mode="short"]', '[data-mode="ratio"]', '#dcTab'];
    await checkTabs([...panels, '#modelCanvas'], tabs);
    await station.locator('[data-mode="ratio"]').click();
    const ratio = await bounds(['#acWindowSpace', '#ratioLive', '#acFaces', '#acRange']);
    assert(ratio[0][3] > 2 * ratio[2][3], 'Převod vyžaduje velké schéma nad dvěma voltmetry');
    assert(ratio.slice(1).every((rect,i) => rect[1] >= ratio[i][1] + ratio[i][3]), 'Překryv v panelu převodu');
    await station.locator('#dcTab').click();
    await page.setViewportSize({width: 1366, height: 620});
    await station.locator('[data-mode="open"]').click();
    await checkTabs(['#acWindowSpace', '#acFaces'], ['[data-mode="short"]', '[data-mode="open"]']);
    assert(await station.locator('#acFaces').evaluate(faces => faces.scrollHeight <= faces.clientHeight + 1),
      'Součet výkonů nesmí zasahovat do ovládání napětí');
    // Even an incomplete or incorrect cable must leave U, V and W legible.
    for (const id of ['VNU', 'W2U']) await station.locator('#board [data-jack=' + id + '] circle:first-child').click();
    assert(await station.locator('#acMeters').evaluate(svg => {
      const labels = [...svg.querySelectorAll('text')].filter(el => /^[UVW]$/.test(el.textContent) && +el.getAttribute('y') > 530);
      const cable = svg.querySelector('[data-lead] path');
      if (labels.length !== 3 || !cable) return false;
      const boxes = labels.map(t => t.getBBox()), margin = +cable.getAttribute('stroke-width') / 2;
      for (let i = 0, len = cable.getTotalLength(); i < len; i++) {
        const {x,y} = cable.getPointAtLength(i);
        if (boxes.some(b => x > b.x-margin && x < b.x+b.width+margin && y > b.y-margin && y < b.y+b.height+margin)) return false;
      }
      return true;
    }), 'Vodič překrývá označení spodního vinutí');
    await station.locator('#wireClear').click();
    await station.locator('#modelBack').click();
    await checkTabs(panels, tabs);
    await page.setViewportSize({width: 1280, height: 720});
    await station.locator('#method').selectOption('auto');
    await station.locator('[data-mode="open"]').click();
    await page.locator('[data-child-action=exampleData]').click();
    await station.locator('#checkWire').click();
    await checkSave('#acRange', '#acSave', '400', ['#acFaces','#acReview','#acNominal']);
    await station.locator('#acGraphs').click();
    await station.locator('#bench').waitFor();
    await checkSave('#setting', '#record', '340', ['#rated','#charts']);
    await checkTabs(['#rig', '#charts', '#ledger'], ['[data-mode="ratio"]', '[data-mode="short"]', '[data-mode="open"]']);
  } finally {
    await page.setViewportSize(viewport);
    await page.reload();
  }
}

async function checkNoLoad(page) {
  const url=pathToFileURL(path.resolve(__dirname,'../versions/aktualni/web/index.html'));
  await page.goto(url.href+'#tr10-naprazdno');
  const lesson=page.frameLocator('#app iframe').first(),field=id=>lesson.locator('#'+id);
  await field('wireAll').waitFor();
  assert.ok(await field('currentClamp').isVisible());
  assert.equal(await field('trRef').count(),0);
  assert.equal(await field('trMaterial').count(),0);
  const checkInstrumentLabels=async()=>{
    const title=await lesson.locator('#trScopeFace text').boundingBox();
    const screen=await field('trInputScreen').boundingBox();
    assert.ok(title.y+title.height<screen.y);
    for(const id of ['I','U+','U−']){
      const port=lesson.locator('[data-jack="'+id+'"]');
      const label=await port.locator('text').boundingBox();
      const socket=await port.locator('circle').first().boundingBox();
      assert.ok(label.y>screen.y+screen.height&&label.y+label.height<socket.y);
    }
  };
  await checkInstrumentLabels();
  const preview=lesson.locator('#plot [data-pole="1"]');
  const br=field('trBr');
  const nominal=await br.inputValue();
  await br.fill('180');
  await lesson.locator('#plot [data-br="0.18"]').first().waitFor();
  await br.fill(nominal);
  await br.press('Escape');
  const rem=lesson.locator('#plot [data-remanence]').last();
  await field('trFlux').fill('-100');
  await rem.waitFor();
  assert.ok(+await rem.getAttribute('data-remanence')<0);
  await field('trFlux').fill('100');
  await lesson.locator('#plot [data-remanence^="0.09"]').last().waitFor();
  await field('trFlux').fill('0');
  await field('trFlux').press('Escape');
  await preview.waitFor();
  const zero=await preview.getAttribute('cy');
  await field('trAngle').fill('90');
  assert.ok(+await preview.getAttribute('cy')<+zero);
  await field('trAngle').fill('0');
  await field('trLoad').selectOption('1000');
  assert.equal(await lesson.locator('#board [data-load]').count(),3);
  await checkInstrumentLabels();
  await field('trLoad').selectOption('0');
  const jack=id=>lesson.locator('[data-jack="'+id+'"] circle').first();
  await jack('L1').click();await jack('1U1').click();
  assert.equal(await lesson.locator('[data-wire]').count(),1);
  await field('wireUndo').click();
  await jack('L1').dragTo(jack('1U1'));
  assert.equal(await lesson.locator('[data-wire]').count(),1);
  await field('wireAll').click();
  assert.equal(await field('modelCanvas').getAttribute('data-cables'),'11');
  assert.equal(await field('trQuad').count(),0);
  const disconnected=async()=>{
    assert.equal(await lesson.locator('#board [data-wire]').count(),0);
    // The parked clamp still has its own lead to the instrument.
    assert.equal(await field('modelCanvas').getAttribute('data-cables'),'1');
    for(const id of ['wireUndo','wireClear','trPower','cursor'])assert.ok(await field(id).isDisabled(),id);
  };
  await field('trLoad').selectOption('1000');
  await disconnected();
  await jack('2U1').click();await jack('RU').click();
  assert.equal(await field('modelCanvas').getAttribute('data-cables'),'2');
  await field('wireAll').click();
  assert.equal(await field('modelCanvas').getAttribute('data-cables'),'14');
  assert.ok(+await field('modelCanvas').getAttribute('data-clamp-gap-mm')>0);
  for(const id of ['RU','RV','RW']){
    const symbol=lesson.locator('[data-load="'+id+'"]');
    const rect=await symbol.locator('rect').boundingBox(),label=await symbol.locator('text').boundingBox();
    assert.ok(rect.x+rect.width<label.x && rect.y+rect.height<(await jack(id).boundingBox()).y);
  }
  await field('trLoad').selectOption('0');
  await disconnected();
  await field('wireAll').click();
  assert.equal(await field('modelCanvas').getAttribute('data-cables'),'11');
  const display=()=>field('trInputScreen').getAttribute('href');
  const stoppedDisplay=await display();
  assert.ok(stoppedDisplay.startsWith('data:image/png'));
  await field('trPower').click();
  const activeDisplay=await display();
  assert.ok(await br.isDisabled());
  assert.ok(activeDisplay!==stoppedDisplay);
  const instant=()=>field('instantI').textContent();
  assert.ok(await field('trLoad').isDisabled());
  assert.ok(await lesson.locator('#plot [data-switch="0"]').count()>0);
  await field('cursor').fill('96');
  const first=await instant();
  assert.ok(first.length);
  assert.equal(await field('wireClear').isDisabled(),true);
  await field('trSwitch').click();
  assert.equal(await lesson.locator('#trSwitchChart circle').count(),3);
  assert.match(await field('trSwitchValues').textContent(),/L1 · 0 ms · 0° · 0 V/);
  await field('trSwitchClose').click();
  assert.equal(await field('trZero').count(),0);
  await lesson.locator('#trTools button').nth(1).click();
  assert.ok(await field('freeClamp').isVisible());
  const plug=lesson.locator('[data-plug="1"][data-end="0"]');
  await plug.click();
  assert.ok(await field('currentClamp').isVisible());
  assert.match(await field('plot').textContent(),/L2 → 1V1/);
  assert.ok(activeDisplay!==await display());
  assert.notEqual(await instant(),first);
  const u=await field('instantU').textContent();
  await field('trPark').click();
  assert.equal(await field('curveMarkerI').count(),0);
  assert.equal(await field('instantU').textContent(),u);
  assert.equal(await field('cursor').inputValue(),'96');
  await field('currentClamp').click();
  assert.ok(await field('freeClamp').isVisible());
  await jack('1U1').click();
  assert.equal(await instant(),first);
  await field('acGraphs').click();
  assert.equal(await lesson.locator('#plot .curve-marker').count(),3);
  assert.equal(await lesson.locator('#plot .graticule').count(),2);
  const screenText=await field('plot').textContent();
  assert.equal((screenText.match(/\/díl/g)||[]).length,3);
  assert.doesNotMatch(screenText,/NaN|Infinity|undefined/);
  await field('openChannels').click();
  await field('showF').check();
  assert.match(await field('plot').textContent(),/Φ · U \[mWb\]/);
  await field('fluxPhase').selectOption('V');
  assert.match(await field('plot').textContent(),/Φ · V/);
  await field('showF').uncheck();
  await field('trProbeMode').selectOption('L2U12V1');
  assert.match(await field('plot').textContent(),/Sdr. 2U1 − 2V1/);
  await field('trProbeMode').selectOption('P2U12U2');
  assert.match(await field('plot').textContent(),/Fáz. 2U1 − 2U2/);
  await field('trProbeMode').selectOption('E2U12U2');
  await field('voltageLayout').selectOption('separate');
  assert.equal(await lesson.locator('#plot .graticule').count(),3);
  assert.equal(await field('cursor').inputValue(),'96');
  await field('showU').uncheck();
  await field('showS').uncheck();
  assert.equal(await lesson.locator('#plot .curve-marker').count(),1);
  await field('showS').check();await field('showU').check();
  await field('voltageLayout').selectOption('both');
  await field('closeChannels').click();
  await field('trLast').click();
  await field('trLonger').waitFor({state:'visible',timeout:90000});
  assert.equal(await field('cursor').inputValue(),'47760');
  assert.match(await instant(),/mA/);
  await field('trSteady').click();
  assert.equal(await field('trSteady').getAttribute('aria-pressed'),'true');
  assert.match(await field('plot').textContent(),/3960,04/);
  assert.match(await field('plot').textContent(),/3999,96/);
  assert.equal(await field('cursor').inputValue(),'47760');
  await field('trFFT').click();
  assert.ok(await field('fftI').isVisible());
  assert.ok(await field('fftU').isHidden());
  assert.match(await field('fftI').textContent(),/I₃ = 14,26 mA/);
  assert.match(await field('trCommon').textContent(),/Přívody6,919/);
  await field('fftPickU').click();
  assert.ok(await field('fftI').isHidden());
  assert.ok(await field('fftU').isVisible());
  assert.match(await field('fftU').textContent(),/U₃ = .* V/);
  assert.equal(await field('cursor').inputValue(),'47760');
  assert.match(await field('fftWindow').textContent(),/3980–4000/);
  await field('fftPickI').click();
  assert.ok(await field('fftI').isVisible());
  assert.ok(await field('fftU').isHidden());
  await field('trFirst').click();
  assert.equal(await field('cursor').inputValue(),'0');
  const beforeRamp=await instant();
  assert.ok(await field('trSound').isVisible());
  await field('trScale').fill('80');
  await field('trRms').filter({hasText:'Zdroj 80 %'}).waitFor({timeout:25000});
  await field('trRun').click();
  assert.ok(await field('trMemory').isVisible());
  assert.ok(await field('trExport').isEnabled());
  await field('trFirst').click();
  assert.equal(await instant(),beforeRamp);
  assert.match(await field('trRms').textContent(),/Zdroj 100 %/);
  await field('trMemory').click();
  assert.ok(await preview.isVisible());
  await field('trMemory').click();
  await field('trFirst').click();
  assert.equal(await instant(),beforeRamp);
  await field('trScale').fill('100');
  await field('trAngle').fill('90');
  await field('timebase').fill('850');
  await field('scopeFixed').click();
  await field('trRun').click();
  const restarted=async()=>{
    assert.equal(await field('cursor').inputValue(),'0');
    assert.equal(await field('timebase').inputValue(),'500');
    assert.equal(await field('scopeFixed').getAttribute('aria-pressed'),'false');
    assert.equal(await field('trSteady').getAttribute('aria-pressed'),'false');
    assert.ok(await field('fftView').isHidden());
    assert.ok(await lesson.locator('#plot [data-switch="0"]').count()>0);
  };
  await restarted();
  await field('cursor').fill('96');
  assert.notEqual(await instant(),first);
  await field('trRun').click();
  await field('connectTab').click();
  await plug.dblclick();
  assert.equal(await lesson.locator('[data-wire]').count(),9);
  await field('method').selectOption('auto');
  assert.equal(await field('wireClear').isDisabled(),true);
  await field('trPower').click();
  for(const group of ['Yy','YNd','Yd','Dy','Dd','YNy']){
    await field('trGroup').selectOption(group);
    await disconnected();
    assert.ok(await field('trMemory').isVisible());
    await field('wireAll').click();
    await restarted();
    assert.ok(await field('trPower').isEnabled(),group);
    assert.match(await field('modelGroup').innerText(),new RegExp(group));
    if(group==='Yy'){
      await field('cursor').fill('96');
      await jack('U+').click();await jack('1U2').click();
      await jack('U−').click();await jack('N').click();
      assert.match(await field('plot').textContent(),/1U2 − N/);
      assert.ok(await field('instantU').textContent());
      await jack('U+').dragTo(jack('L1'));
      assert.match(await field('plot').textContent(),/L1 − N/);
      assert.equal(await field('cursor').inputValue(),'96');
    }
    await field('trPower').click();
  }
  for(const index of [1,2,3,4]){
    await field('trFeed').selectOption({index});
    await disconnected();
    await field('wireAll').click();
    await restarted();
    assert.ok(await field('instantU').textContent());
    await field('trPower').click();
  }
}

async function main() {
  const browser = await chromium.launch({channel: process.env.LAB_BROWSER || 'chrome', headless: true});
  try {
    const context = await browser.newContext({viewport: {width: 1366, height: 768}, acceptDownloads: true});
    context.setDefaultTimeout(7500);
    const errors = [];
    context.on('page', entry => entry.on('pageerror', error => errors.push(error.message)));
    const page = await context.newPage();
    if(process.argv.includes('--tr10')){
      await checkNoLoad(page);assert.deepEqual(errors,[]);
      console.log('PASS tr10: svorky, tažení, 3D, kleště, sepnutí, FFT, 1f, 2f, 3f.');return;
    }
    const url = pathToFileURL(path.resolve(__dirname, direct ?
      '../versions/vyvoj/m_files/Web/transformator/mereni.html' : '../versions/aktualni/web/index.html'));
    if (!direct) url.hash = 'tr09-mereni';
    await page.goto(url.href);
    if (!direct) await checkStationSwitch(page);
    if (process.argv.includes('--layout') && !direct) {
      assert.deepEqual(errors, []);
      console.log('PASS tr09-mereni: poloha panelů při přepínání zkoušek s 3D, bez 3D a v grafech.');
      return;
    }
    await exercise(page, url.href);

    assert.deepEqual(errors, []);
    console.log('PASS tr09-mereni: MF, ABB, TNC-10, Končar, převod, rozdělení ztrát, grafy, protokoly, CSV, čistý start a geometrie.');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
