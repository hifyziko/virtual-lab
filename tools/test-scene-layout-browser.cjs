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

(async () => {
  const browser = await chromium.launch({channel:process.env.HIFYZIKO_BROWSER_CHANNEL || 'msedge', headless:true});
  try {
    for (const [width,height,deviceScaleFactor] of [[1536,864,1.25],[2560,1440,1.5]]) {
      const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor});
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
