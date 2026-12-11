'use strict';
const assert = require('node:assert/strict');
const {fs, path, root, json, webFiles} = require('./common.cjs');
const {createSearchPages, readCatalog, site} = require('./search-pages.cjs');

const release = path.join(root, 'versions/aktualni');
const html = fs.readFileSync(path.join(release, 'web/index.html'), 'utf8');
const {Lab} = readCatalog(html);
const pages = createSearchPages(html, 'fixture_839-google');
const sitemap = pages.get('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert.equal(urls.length, pages.size - 1);
assert.equal(new Set(urls.map(url => url.href)).size, urls.length);
const indexed = new Set(urls.map(url => {
  assert.equal(url.origin, site.origin);
  assert(url.pathname.startsWith(site.pathname));
  assert(!url.search && !url.hash);
  const file = url.pathname.slice(site.pathname.length) || 'index.html';
  const source = pages.get(file);
  assert(source, url.href);
  const head = source.slice(0, source.indexOf('</head>'));
  assert.equal((head.match(/rel="canonical"/g) || []).length, 1, file);
  assert(head.includes('rel="canonical" href="' + url.href + '"'), file);
  assert(!/<meta[^>]+(?:noindex|nofollow)|http-equiv="refresh"/i.test(head), file);
  for (const meta of ['title>', 'name="description"', 'name="author"']) assert(head.includes(meta), file);
  return file;
}));

const publicFiles = new Set(webFiles(json(path.join(release, 'manifest.json'))));
const seen = new Set(['index.html']);
const pending = [...seen];
for (const file of pending) {
  const source = pages.get(file);
  const body = file === 'index.html'
    ? source.slice(source.indexOf('<main id="app">'), source.indexOf('</main>'))
    : source;
  for (const [, href] of body.matchAll(/\bhref="([^"]+)"/g)) {
    if (/^https:|^\.\/$/.test(href)) continue;
    const [target, route] = href.split('#');
    assert(indexed.has(target) || publicFiles.has(target), file + ' → ' + href);
    if (route && file.startsWith('pokus-')) assert(Lab.modules.has(route), href);
    if (indexed.has(target) && !seen.has(target)) {
      seen.add(target);
      pending.push(target);
    }
  }
}
assert.deepEqual(seen, indexed, 'All canonical URLs are reachable with plain HTML links');
assert.equal([...indexed].filter(file => file.startsWith('pokus-')).length, Lab.catalog.length);
for (const {id} of Lab.catalog) assert(pages.get('pokus-' + id + '.html').includes('href="index.html#' + id + '"'));
assert(pages.get('index.html').includes('name="google-site-verification" content="fixture_839-google"'));
assert.throws(() => createSearchPages(html, '<meta>'), /content value/);

const added = html.replace('</body>', () => `<script>
  const fixture = {id:'future-test', group:'future-group', title:'Pokus <A> & B', description:'Příklad pro automatickou registraci.'};
  Lab.register({...fixture, mount(){ throw Error('SEO must not mount simulations'); }});
  Lab.catalog.push(fixture);
</script></body>`);
const updated = createSearchPages(added);
const localOnly = added.replace("Lab.register({...fixture", "if(location.protocol==='file:') Lab.register({...fixture");
assert.throws(() => createSearchPages(localOnly), /Registrace modulu.*future-test/);
const hiddenCard = added.replace('Lab.catalog.push(fixture)', "if(location.hostname!=='localhost') Lab.catalog.push(fixture)");
assert.throws(() => createSearchPages(hiddenCard), /Katalog se liší.*future-test/);
assert(!updated.get('index.html').includes('name="google-site-verification"'));
assert(updated.get('sitemap.xml').includes('/pokus-future-test.html'));
assert(updated.get('tema-future-group.html').includes('href="pokus-future-test.html"'));
assert(updated.get('pokus-future-test.html').includes('Pokus &lt;A&gt; &amp; B'));
console.log(`PASS: ${urls.length} canonical pages, static directory links, experiment routes, verification and automatic discovery of a new module.`);
