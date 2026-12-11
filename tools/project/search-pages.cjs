'use strict';
const vm = require('node:vm');
const {fs, path, root} = require('./common.cjs');

const site = new URL('https://hifyziko.github.io/virtual-lab/');
const name = 'Hi!Fyziko Virtual Lab';
const author = 'Vladimír Kindl';
const affiliation = 'Fakulta elektrotechnická, Západočeská univerzita v Plzni';
const orcid = 'https://orcid.org/0000-0003-2378-8059';
const homeTitle = 'Virtuální laboratoř fyziky';
const homeDescription = 'Interaktivní pokusy v češtině pro výuku fyziky a elektrotechniky. Prozkoumejte elektrické obvody, pole, stroje, pohony a jadernou fúzi.';
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'
})[char]);
const absolute = file => new URL(file === 'index.html' ? '' : file, site).href;
const tag = (key, value) => '<meta name="' + key + '" content="' + escape(value) + '">';
const link = (href, label) => '<a href="' + escape(href) + '">' + escape(label) + '</a>';

// Evaluate the built hub through synchronous registration, before DOMContentLoaded.
// The adapter never runs event callbacks, timers, simulation mounts or requests.
function readCatalog(html, address = site) {
  const noop = () => {};
  const empty = () => [];
  const element = () => ({
    style: {setProperty: noop, removeProperty: noop},
    dataset: {},
    classList: {add: noop, remove: noop, toggle: noop, contains: () => false},
    addEventListener: noop,
    setAttribute: noop,
    removeAttribute: noop,
    append: noop,
    appendChild: noop,
    querySelector: element,
    querySelectorAll: empty
  });
  const app = element();
  const document = {
    compatMode: 'CSS1Compat', readyState: 'loading',
    body: element(), head: element(), documentElement: element(),
    getElementById: id => id === 'app' ? app : null,
    querySelector: () => null, querySelectorAll: empty,
    createElement: element, addEventListener: noop
  };
  class Observer { observe() {} }
  const context = vm.createContext({
    document, console, URL, URLSearchParams, location: new URL(address),
    addEventListener: noop, setTimeout: noop, setInterval: noop, requestAnimationFrame: noop,
    matchMedia: () => ({matches: false, addEventListener: noop}),
    MutationObserver: Observer, ResizeObserver: Observer
  });
  context.window = context.self = context;
  for (const [, opening, script] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    // Load only scripts from the build. Telemetry is unrelated to registration.
    if (/\bid="hifyziko-analytics"/.test(opening)) continue;
    if (/\bsrc\s*=/.test(opening)) throw Error('Unexpected external script in the built hub: ' + opening);
    vm.runInContext(script, context, {timeout: 2000, filename: 'hub script' + opening});
  }
  return context;
}

function metadata(page) {
  const title = page.title + ' | ' + name;
  const canonical = absolute(page.file);
  return [
    '<title>' + escape(title) + '</title>',
    tag('description', page.description),
    tag('author', author),
    '<link rel="canonical" href="' + escape(canonical) + '">',
    ...Object.entries({
      'og:type':'website', 'og:locale':'cs_CZ', 'og:site_name':name,
      'og:title':title, 'og:description':page.description, 'og:url':canonical
    }).map(([key, value]) => '<meta property="' + key + '" content="' + escape(value) + '">')
  ].join('\n');
}

function createSearchPages(html, verification = '') {
  if (verification && !/^[A-Za-z0-9_-]+$/.test(verification)) {
    throw Error('GOOGLE_SITE_VERIFICATION must contain only the content value of the verification tag');
  }
  const {Lab, ModuleGuideData} = readCatalog(html);
  for (const address of ['file:///lab/index.html', 'http://localhost/']) {
    const local = readCatalog(html, address).Lab;
    for (const id of new Set([...local.modules.keys(), ...Lab.modules.keys()])) {
      if (local.modules.has(id) !== Lab.modules.has(id)) {
        throw Error('Registrace modulu se liší mezi ' + address + ' a Pages: ' + id);
      }
    }
    const card = ({id, group, title, page, directPage}) => [id, group, title, page, !!directPage];
    const localCards = Array.from(local.catalog, card);
    const publicCards = Array.from(Lab.catalog, card);
    for (let i = 0; i < Math.max(localCards.length, publicCards.length); i++) {
      if (JSON.stringify(localCards[i]) !== JSON.stringify(publicCards[i])) {
        throw Error('Katalog se liší mezi ' + address + ' a Pages na pozici ' + (i + 1)
          + ': ' + JSON.stringify(localCards[i]) + ' / ' + JSON.stringify(publicCards[i]));
      }
    }
  }
  const {areas, groupTitles} = Lab.directory;
  const modules = Array.from(Lab.catalog);
  if (!modules.length) throw Error('The publication catalog is empty');
  const populatedGroups = new Set(modules.map(module => module.group));

  const home = {file:'index.html', title:homeTitle, description:homeDescription, children:[]};
  const pages = new Map([[home.file, home]]);
  function add(file, title, parent, fields = {}) {
    if (pages.has(file)) throw Error('Duplicate search page: ' + file);
    const page = {file, title, parent, children:[], ...fields};
    pages.set(file, page);
    parent.children.push(page);
    return page;
  }
  function routeId(id) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw Error('Unsupported catalog route: ' + id);
    return id;
  }
  const groups = new Map();
  for (const area of areas) {
    const areaPage = add('oblast-' + routeId(area.id) + '.html', area.title, home, {
      description: area.intro, experiment: 'group-area-' + area.id
    });
    for (const group of area.groups.filter(group => populatedGroups.has(group))) {
      const groupTitle = groupTitles[group] || group;
      const groupPage = area.groups.length === 1 && groupTitle === area.title ? areaPage :
        add('tema-' + routeId(group) + '.html', groupTitle, areaPage, {experiment:'group-' + group});
      groups.set(group, groupPage);
    }
  }
  const topics = new Map();
  for (const topic of Lab.fusionTopics) {
    if (!modules.some(module => module.group === 'fusion' && module.topic === topic.id)) continue;
    topics.set(topic.id, add('tema-fuze-' + routeId(topic.id) + '.html', topic.title, groups.get('fusion'), {
      description:topic.description
    }));
  }
  for (const module of modules) {
    const id = routeId(module.id);
    if (!Lab.modules.has(id)) throw Error('Catalog route does not mount: ' + id);
    if (!groups.has(module.group)) {
      const group = routeId(module.group);
      groups.set(group, add('tema-' + group + '.html', groupTitles[group] || group,
        pages.get('oblast-electricity.html') || home, {experiment:'group-' + group}));
    }
    const parent = (module.group === 'fusion' && topics.get(module.topic)) || groups.get(module.group);
    add('pokus-' + id + '.html', module.title, parent, {
      description:module.description || module.title + ' – interaktivní výukový pokus v oblasti ' + parent.title + '.',
      experiment:id, guide:ModuleGuideData?.entries[id], isModule:true
    });
  }
  for (const page of pages.values()) {
    page.description ||= 'Interaktivní pokusy k tématu ' + page.title + '. ' +
      page.children.slice(0, 3).map(child => child.title).join(' · ');
  }

  const katex = require(path.join(root, 'versions/vyvoj/m_files/fusion/particles/vendor/katex.js'));
  const prose = value => value.split(/\\\(([\s\S]*?)\\\)/g)
    .map((part, i) => i % 2 ? katex.renderToString(part, {throwOnError:true}) : escape(part)).join('');
  const list = children => '<ul>' + children.map(child =>
    '<li>' + link(child.file, child.title) + '</li>').join('') + '</ul>';
  const credit = '<footer>Projekt vytvořil ' + link(orcid, author) + ' · ' + escape(affiliation) + '</footer>';
  const style = '<style>body{margin:0;background:#f5f7fb;color:#18243a;font:1rem/1.6 system-ui,sans-serif}' +
    'main{max-width:52rem;margin:auto;padding:clamp(1rem,4vw,3rem)}a{color:#174a91}h1{line-height:1.15}' +
    'section,footer{margin-top:1.5rem}nav{font-size:.92em}footer{border-top:1px solid #cbd4e4;padding-top:1rem}</style>';
  const outputs = new Map();
  for (const page of pages.values()) {
    if (page === home) continue;
    const ancestors = [];
    for (let parent = page.parent; parent; parent = parent.parent) ancestors.unshift(parent);
    const guide = page.guide;
    const related = (guide?.related || []).map(id => pages.get('pokus-' + id + '.html')).filter(Boolean);
    const bullets = items => '<ul>' + items.map(text => '<li>' + prose(text) + '</li>').join('') + '</ul>';
    outputs.set(page.file, '<!doctype html><html lang="cs"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + metadata(page) + '\n' +
      (guide ? '<link rel="stylesheet" href="shared/particles/vendor/katex.css">' : '') + style +
      '</head><body><main><nav aria-label="Nadřazené stránky">' +
      ancestors.map(parent => parent === home ? link('./', name) : link(parent.file, parent.title)).join(' / ') +
      '</nav><h1>' + escape(page.title) + '</h1><p>' + escape(page.description) + '</p>' +
      (page.experiment ? '<p>' + link('index.html#' + page.experiment, page.isModule ? 'Spustit pokus' : 'Otevřít v laboratoři') + '</p>' : '') +
      (guide ? '<section><h2>Ovládání a výklad</h2>' + bullets([...guide.controls, ...guide.points]) +
        (guide.equation ? katex.renderToString(guide.equation, {throwOnError:true, displayMode:true}) : '') +
        (ModuleGuideData.sources[guide.source] ? '<h3>Zdroj</h3><p>' + escape(ModuleGuideData.sources[guide.source]) + '</p>' : '') +
        '</section>' : '') +
      (page.children.length ? '<section><h2>Témata a pokusy</h2>' + list(page.children) + '</section>' : '') +
      (related.length ? '<section><h2>Související pokusy</h2>' + list(related) + '</section>' : '') +
      credit + '</main></body></html>\n');
  }
  const identity = {
    '@context':'https://schema.org', '@type':'WebSite', name, url:site.href, inLanguage:'cs',
    author:{'@type':'Person', name:author, sameAs:orcid, affiliation:{'@type':'Organization', name:affiliation}}
  };
  const head = metadata(home) + '\n' +
    '<script type="application/ld+json">' + JSON.stringify(identity).replaceAll('<', '\\u003c') + '</script>' +
    (verification ? '\n' + tag('google-site-verification', verification) : '');
  const start = html.indexOf('<head>');
  const end = html.indexOf('</head>', start);
  if (start < 0 || end < 0 || !html.includes('</main>')) throw Error('The publication hub has no head or main');
  const existing = html.slice(start + 6, end).replace(/<title>[^<]*<\/title>/i, '')
    .replace(/<meta name="description"[^>]*>/i, '');
  // Ordinary links are present in the HTTP response. The existing router
  // replaces this initial main content when the application is ready.
  const fallback = '<section class="search-directory"><h2>Oblasti výuky</h2><p>' + escape(home.description) +
    '</p>' + list(home.children) + credit + '</section>';
  outputs.set(home.file, (html.slice(0, start + 6) + existing + '\n' + head +
    '<style>.search-directory{max-width:52rem;margin:1rem auto;padding:0 1rem}</style>' +
    html.slice(end)).replace('</main>', () => fallback + '</main>'));
  const urls = Array.from(pages.keys(), absolute).sort();
  outputs.set('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(url => '  <url><loc>' + escape(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
  return outputs;
}

module.exports = {createSearchPages, readCatalog, site};
