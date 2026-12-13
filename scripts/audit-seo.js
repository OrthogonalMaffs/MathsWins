#!/usr/bin/env node
/* Read-only SEO audit of every index.html in the repo.
 *
 *   node scripts/audit-seo.js            Markdown report on stdout
 *
 * Exits 0 whatever it finds: findings are a report, not a failure. It exits 2
 * only if a page cannot be parsed, because the numbers would then be wrong.
 * Writes no files and needs no network or dependencies.
 *
 * The checks return data and the printing is separate, so a CI test can
 * require() this file and assert on runAudit(ROOT).sections[n].count.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var loadPrices = require('./build-course-cards.js').loadPrices;
var PAGE_PARTIALS = require('./build-partials.js').PAGE_PARTIALS;

var ROOT = path.join(__dirname, '..');
var SITE = 'https://mathswins.co.uk';
var TITLE_MIN = 30, TITLE_MAX = 60;
var DESC_MIN = 70, DESC_MAX = 160;
var OG = ['og:title', 'og:description', 'og:url', 'og:type', 'og:image'];

// Section 12. The notices and their pages come from PAGE_PARTIALS. These are
// the strings a notice must put on its pages, where it needs more than one or
// a different one from its partial's <strong> text; a notice with no entry here
// is checked for that text (noticeStrings). Strings are matched exactly,
// including case.
// VARIANTS finds near misses, which are quoted in the report and never counted
// as a match.
var ADVICE = 'Not financial advice';
var CRYPTO = 'Cryptoassets are not regulated in the UK';
var NOTICE_STRINGS = {
  'gambling-notice': ['0808 8020 133', 'GamCare'],
  'crypto-notice': [CRYPTO],
  'nfa-notice': [ADVICE],
  'risk-notice': ['Capital at risk.']
};
var VARIANTS = {
  '0808 8020 133': /0808[\s-]*80[\s-]*20[\s-]*133|gambling helpline/i,
  'GamCare': /gam\s?care/i
};
VARIANTS[ADVICE] = /not\s+(?:\w+\s+){0,3}advice/i;
VARIANTS[CRYPTO] = /crypto\s?(?:assets?|currenc\w+)\s[^.]{0,30}regulated/i;

/* ---------- HTML ---------- */

var ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', middot: '·', pound: '£', rsquo: '’', lsquo: '‘', hellip: '…' };
function decode(s) {
  return s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, function (m, hex, dec, name) {
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    if (dec) return String.fromCodePoint(parseInt(dec, 10));
    return Object.prototype.hasOwnProperty.call(ENTITIES, name.toLowerCase()) ? ENTITIES[name.toLowerCase()] : m;
  });
}
function squash(s) { return s.replace(/\s+/g, ' ').trim(); }
function len(s) { return Array.from(s).length; }

var RAW = { script: 1, style: 1, textarea: 1, title: 1 };

// A small HTML scanner: start tags with attributes, the text of raw-text
// elements, and all other text. Comments are dropped. Markup inside <script>
// is not a tag; it is kept as script text.
function scan(html) {
  var out = { tags: [], text: '', errors: [] };
  var i = 0, svg = 0;
  while (i < html.length) {
    var lt = html.indexOf('<', i);
    if (lt === -1) { out.text += html.slice(i); break; }
    out.text += html.slice(i, lt);
    if (html.startsWith('<!--', lt)) {
      var ce = html.indexOf('-->', lt + 4);
      if (ce === -1) { out.errors.push('unclosed comment at offset ' + lt); break; }
      i = ce + 3;
      continue;
    }
    if (/^<[!?]/.test(html.substr(lt, 2))) {
      var de = html.indexOf('>', lt);
      if (de === -1) { out.errors.push('unclosed declaration at offset ' + lt); break; }
      i = de + 1;
      continue;
    }
    var m = /^<(\/?)([a-zA-Z][^\s\/>]*)/.exec(html.substr(lt, 80));
    if (!m) { out.text += '<'; i = lt + 1; continue; }
    var name = m[2].toLowerCase();
    var attrs = {};
    var re = /\s*(?:\/(?!>))?\s*(?:(\/?>)|([^\s=>\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?)/y;
    re.lastIndex = lt + m[0].length;
    var end = -1, a;
    while ((a = re.exec(html))) {
      if (a[1]) { end = re.lastIndex; break; }
      var key = a[2].toLowerCase();
      if (!(key in attrs)) attrs[key] = decode(a[3] != null ? a[3] : a[4] != null ? a[4] : a[5] || '');
    }
    if (end === -1) { out.errors.push('unreadable <' + m[1] + name + '> tag at line ' + html.slice(0, lt).split('\n').length); i = lt + 1; continue; }
    i = end;
    if (name === 'svg' && !/\/>$/.test(html.slice(lt, end))) svg += m[1] ? -1 : 1;
    if (m[1]) continue;
    var tag = { name: name, attrs: attrs, inSvg: svg > 0, body: '' };
    out.tags.push(tag);
    if (RAW[name]) {
      var close = new RegExp('</' + name + '[\\s>/]', 'ig');
      close.lastIndex = end;
      var c = close.exec(html);
      if (!c) { out.errors.push('unclosed <' + name + '>'); break; }
      tag.body = html.slice(end, c.index);
      i = c.index;
    }
  }
  return out;
}

/* ---------- files and URLs ---------- */

function walk(root) {
  var files = new Set(), dirs = new Set(['']);
  (function go(rel) {
    fs.readdirSync(path.join(root, rel), { withFileTypes: true }).forEach(function (e) {
      if (e.name === '.git' || e.name === 'node_modules') return;
      var r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) { dirs.add(r); go(r); } else files.add(r);
    });
  })('');
  return { files: files, dirs: dirs };
}

function urlPath(file) { return '/' + file.replace(/index\.html$/, ''); }

// Site path for a link, or null if it leaves the site. `relative` marks a
// path written without a leading / or the site's address.
function sitePath(href, page) {
  var h = href.trim(), p, relative = false;
  if (/^https?:\/\/(?:www\.)?mathswins\.co\.uk(?=[\/?#]|$)/i.test(h)) p = h.replace(/^https?:\/\/[^\/?#]+/i, '') || '/';
  else if (/^\/(?!\/)/.test(h)) p = h;
  else if (!h || /^(?:#|\?|\/\/|[a-z][a-z0-9+.-]*:)/i.test(h)) return null;
  else { relative = true; p = h; }
  p = p.replace(/[?#].*$/, '');
  try { p = new URL(p || '/', SITE + page.path).pathname; } catch (e) { return { path: p, relative: relative }; }
  try { p = decodeURIComponent(p); } catch (e) { /* leave as written */ }
  return { path: p, relative: relative };
}

// The file that GitHub Pages would serve for a site path, or null.
function resolve(p, fsx) {
  var r = p.slice(1);
  if (r === '' || /\/$/.test(r)) return fsx.files.has(r + 'index.html') ? r + 'index.html' : null;
  if (fsx.files.has(r)) return r;
  if (fsx.files.has(r + '.html')) return r + '.html';
  if (fsx.dirs.has(r) && fsx.files.has(r + '/index.html')) return r + '/index.html';
  return null;
}

/* ---------- reading one page ---------- */

function readPage(root, file) { return pageFromHtml(fs.readFileSync(path.join(root, file), 'utf8'), file); }

function pageFromHtml(html, file) {
  var doc = scan(html);
  var p = { file: file, path: urlPath(file), errors: doc.errors, og: {} };
  p.comingSoon = (html.replace(/<!--[\s\S]*?-->/g, '').match(/coming\s+soon/gi) || []).length;
  function all(n) { return doc.tags.filter(function (t) { return t.name === n; }); }
  function metas(key, val) {
    return all('meta').filter(function (t) { return (t.attrs[key] || '').toLowerCase() === val; })
      .map(function (t) { return squash(t.attrs.content || ''); });
  }
  p.titles = all('title').filter(function (t) { return !t.inSvg; }).map(function (t) { return squash(decode(t.body)); });
  p.descs = metas('name', 'description');
  p.canon = all('link').filter(function (t) { return /(?:^|\s)canonical(?:\s|$)/i.test(t.attrs.rel || ''); }).map(function (t) { return t.attrs.href || ''; });
  OG.forEach(function (k) { var v = metas('property', k).concat(metas('name', k)); p.og[k] = v[0] || ''; });
  p.noindex = metas('name', 'robots').concat(metas('name', 'googlebot')).some(function (v) { return /\bnoindex\b|\bnone\b/i.test(v); });
  var scripts = all('script');
  p.jsonld = scripts.filter(function (t) { return /^application\/ld\+json/i.test((t.attrs.type || '').trim()); }).map(function (t) { return t.body; });
  p.js = scripts.filter(function (t) { return !/json/i.test(t.attrs.type || ''); }).map(function (t) { return t.body; }).join('\n');
  p.h1 = all('h1').length;
  p.h1js = (p.js.match(/<h1[\s>]/gi) || []).length;
  p.links = [];
  doc.tags.forEach(function (t) {
    ['href', 'src'].forEach(function (k) {
      if (t.attrs[k] != null && !t.inSvg) p.links.push({ tag: t.name, url: t.attrs[k], js: false });
    });
  });
  p.links = p.links.concat(jsLinks(p.js));
  p.handlers = [];
  doc.tags.forEach(function (t) {
    Object.keys(t.attrs).forEach(function (k) { if (/^on[a-z]+$/.test(k)) p.handlers.push(t.attrs[k]); });
  });
  p.imgs = all('img');
  p.imgNoAlt = p.imgs.filter(function (t) { return t.attrs.alt == null; }).map(function (t) { return t.attrs.src || '(no src)'; });
  var jsImgs = p.js.match(/<img\b[^>]*>/gi) || [];
  p.imgCount = p.imgs.length + jsImgs.length;
  jsImgs.forEach(function (s) { if (!/\salt\s*=/i.test(s)) p.imgNoAlt.push('in script: ' + squash(s)); });
  p.text = squash(decode(doc.text));
  p.markup = html.replace(/<!--[\s\S]*?-->/g, '');
  return p;
}

// Complete literal href/src values in HTML that a script builds. A value
// joined from parts ('/academy/' + slug) cannot be resolved and is left out.
function jsLinks(js) {
  var out = [], m, re = /<([a-z][a-z0-9]*)\b[^<>]*?\s(href|src)=\\?(["'])([^"'\\<>$+{}]*)\\?\3/gi;
  while ((m = re.exec(js))) out.push({ tag: m[1].toLowerCase(), url: m[4], js: true });
  return out;
}

/* ---------- Markdown ---------- */

function cell(s) { return String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); }
function code(s) { return '`' + cell(String(s).replace(/`/g, "'")) + '`'; }
function table(head, rows) {
  if (!rows.length) return 'None.\n';
  return '| ' + head.join(' | ') + ' |\n|' + head.map(function () { return '---|'; }).join('') + '\n' +
    rows.map(function (r) { return '| ' + r.map(cell2).join(' | ') + ' |'; }).join('\n') + '\n';
}
function cell2(v) { return String(v).replace(/\r?\n/g, ' '); }
function name(p) { return code(p.path) + (p.noindex ? ' (noindex)' : ''); }

/* ---------- checks ---------- */

// Missing, duplicate and length check, used for titles and descriptions.
function textCheck(pages, field, min, max) {
  var seen = {}, rows = [], n = { missing: 0, duplicate: 0, short: 0, long: 0, repeated: 0 };
  pages.forEach(function (p) { var v = p[field][0]; if (v) (seen[v] = seen[v] || []).push(p); });
  pages.forEach(function (p) {
    var v = p[field][0], why = [];
    if (!v) { n.missing++; rows.push([name(p), 'missing', '', '']); return; }
    var l = len(v);
    if (l < min) { n.short++; why.push('short'); }
    if (l > max) { n.long++; why.push('long'); }
    if (seen[v].length > 1) { n.duplicate++; why.push('duplicate of ' + seen[v].filter(function (q) { return q !== p; }).map(function (q) { return code(q.path); }).join(', ')); }
    if (p[field].length > 1) { n.repeated++; why.push(p[field].length + ' tags on the page'); }
    if (why.length) rows.push([name(p), why.join('; '), l, code(v)]);
  });
  return {
    count: rows.length,
    summary: n.missing + ' missing, ' + n.duplicate + ' duplicate, ' + n.short + ' under ' + min + ', ' + n.long + ' over ' + max + (n.repeated ? ', ' + n.repeated + ' with more than one tag' : ''),
    body: table(['Page', 'Problem', 'Length', 'Text'], rows)
  };
}

function canonicalCheck(pages) {
  var rows = [], missing = 0;
  pages.forEach(function (p) {
    var want = SITE + p.path;
    if (!p.canon.length) { missing++; rows.push([name(p), 'missing', '']); }
    else if (p.canon.length > 1) rows.push([name(p), p.canon.length + ' canonical tags', p.canon.map(code).join(', ')]);
    else if (p.canon[0] !== want) rows.push([name(p), 'should be ' + code(want), code(p.canon[0])]);
  });
  return { count: rows.length, summary: missing + ' missing, ' + (rows.length - missing) + ' wrong', body: table(['Page', 'Problem', 'Found'], rows) };
}

function ogCheck(pages, fsx) {
  var rows = [], urlRows = [], imgs = {};
  var per = OG.map(function () { return 0; });
  pages.forEach(function (p) {
    var gone = OG.filter(function (k, i) { if (!p.og[k]) { per[i]++; return true; } return false; });
    if (gone.length) rows.push([name(p), gone.map(code).join(', ')]);
    if (p.og['og:url'] && p.og['og:url'] !== (p.canon[0] || '')) urlRows.push([name(p), code(p.og['og:url']), p.canon[0] ? code(p.canon[0]) : '(none)']);
    if (p.og['og:image']) (imgs[p.og['og:image']] = imgs[p.og['og:image']] || []).push(p);
  });
  var imgRows = Object.keys(imgs).sort().map(function (u) {
    var s = sitePath(u, imgs[u][0]);
    return [code(u), imgs[u].length, !s ? 'off-site, not checked' : resolve(s.path, fsx) ? 'yes' : '**no**'];
  });
  var badImg = imgRows.filter(function (r) { return r[2] === '**no**'; }).length;
  return {
    count: rows.length + urlRows.length + badImg,
    summary: rows.length + ' pages missing a tag (' + OG.map(function (k, i) { return k.slice(3) + ' ' + per[i]; }).join(', ') + '); ' + urlRows.length + ' og:url ≠ canonical; ' + badImg + ' og:image file not in repo',
    body: '**Missing tags**\n\n' + table(['Page', 'Missing'], rows) +
      '\n**og:url does not match canonical**\n\n' + table(['Page', 'og:url', 'Canonical'], urlRows) +
      '\n**og:image files**\n\n' + table(['Image', 'Pages', 'In repo'], imgRows)
  };
}

function noindexCheck(pages) {
  var list = pages.filter(function (p) { return p.noindex; });
  return { count: list.length, summary: list.length + ' pages (listed, not a fault)', body: list.length ? list.map(function (p) { return '- ' + code(p.path); }).join('\n') + '\n' : 'None.\n' };
}

// Every object in a JSON-LD value, at any depth.
function objects(v, out) {
  out = out || [];
  if (Array.isArray(v)) v.forEach(function (x) { objects(x, out); });
  else if (v && typeof v === 'object') { out.push(v); Object.keys(v).forEach(function (k) { objects(v[k], out); }); }
  return out;
}
function types(v) { return [].concat(v == null ? [] : v).map(String); }
function slugOf(p) { var m = /^\/academy\/([^\/]+)\/$/.exec(p.path); return m && m[1]; }

function jsonldCheck(pages, prices) {
  var rows = [], bad = [], priceRows = [], mismatch = 0, none = 0, blocks = 0;
  pages.forEach(function (p) {
    var names = [], broken = 0, courses = [];
    p.jsonld.forEach(function (src, i) {
      blocks++;
      var v;
      try { v = JSON.parse(src); } catch (e) { broken++; bad.push([name(p), i + 1, code(e.message)]); return; }
      var top = Array.isArray(v) ? v : v && v['@graph'] ? [].concat(v['@graph']) : [v];
      top.forEach(function (o) { names.push(types(o && o['@type']).join('+') || '(no type)'); });
      objects(v).forEach(function (o) { if (types(o['@type']).indexOf('Course') !== -1) courses.push(o); });
    });
    if (!p.jsonld.length) none++;
    rows.push([name(p), p.jsonld.length, p.jsonld.length ? (broken ? '**' + broken + ' broken**' : 'yes') : '', names.map(code).join(', ')]);
    var slug = slugOf(p), course = slug && prices.course(slug);
    if (course && !courses.length) { mismatch++; priceRows.push([name(p), '(no Course block)', '', '**missing**']); }
    courses.forEach(function (o) {
      var c = course;
      if (!c) {
        var um = /\/academy\/([^\/]+)\//.exec(o.url || o['@id'] || '');
        c = um && prices.course(um[1]);
      }
      var got = [].concat(o.offers || []).map(function (x) { return x && (x.price != null ? x.price : x.lowPrice); }).filter(function (x) { return x != null; });
      var shown = got.length ? got.join(', ') : '(none)';
      if (!c) { priceRows.push([name(p), code(o.name || '') + ': ' + shown, '', 'not a pricing.js course, not compared']); return; }
      var want = Math.min.apply(null, Object.keys(c.tiers).map(function (k) { return c.tiers[k]; }));
      var ok = got.length > 0 && Math.min.apply(null, got.map(Number)) === want;
      if (!ok) mismatch++;
      priceRows.push([name(p), shown, want.toFixed(2), ok ? 'match' : '**mismatch**']);
    });
  });
  return {
    count: bad.length + mismatch + none,
    summary: blocks + ' blocks, ' + bad.length + ' do not parse, ' + none + ' pages with none, ' + mismatch + ' Course price mismatches',
    body: '**Blocks that do not parse**\n\n' + table(['Page', 'Block', 'Error'], bad) +
      '\n**Course prices**\n\n' + table(['Page', '`offers.price`', 'Lowest tier in pricing.js', 'Result'], priceRows) +
      '\n**Every page**\n\n' + table(['Page', 'Blocks', 'All parse', '`@type`'], rows)
  };
}

function h1Check(pages) {
  var rows = pages.filter(function (p) { return p.h1 !== 1; }).map(function (p) { return [name(p), p.h1, p.h1js]; });
  return { count: rows.length, summary: rows.length + ' pages without exactly one', body: table(['Page', '`<h1>` in the HTML', 'Also in script text'], rows) };
}

function linkCheck(pages, fsx) {
  var bad = {}, rel = {}, slash = {}, total = 0;
  function add(map, key, p) { (map[key] = map[key] || new Set()).add(p.path); }
  function rows(map) { return Object.keys(map).sort().map(function (k) { return [k, map[k].size, Array.from(map[k]).map(code).join(', ')]; }); }
  pages.forEach(function (p) {
    p.links.forEach(function (l) {
      var s = sitePath(l.url, p);
      if (!s || (l.js && s.relative)) return;
      total++;
      var to = resolve(s.path, fsx), key = code(l.url) + ' (' + l.tag + (l.js ? ', in script' : '') + ')';
      if (!to) add(s.relative ? rel : bad, key, p);
      else if (/index\.html$/.test(to) && !/(?:\/|index\.html)$/.test(s.path)) add(slash, key, p);
    });
  });
  var b = rows(bad), r = rows(rel), t = rows(slash);
  return {
    count: b.length + r.length,
    summary: total + ' links checked: ' + b.length + ' broken targets, plus ' + r.length + ' broken relative; ' + t.length + ' work only through a redirect',
    body: '**Broken**\n\n' + table(['Target', 'Pages', 'Linked from'], b) +
      '\n**Broken, written as a relative path**\n\n' + table(['Target', 'Pages', 'Linked from'], r) +
      '\n**Missing the trailing slash, so each click is a redirect** (not counted as broken)\n\n' + table(['Target', 'Pages', 'Linked from'], t)
  };
}

function orphanCheck(pages, fsx, root) {
  var linked = new Set(), viaJs = {};
  function js(file, from) { (viaJs[file] = viaJs[file] || new Set()).add(from); }
  pages.forEach(function (p) {
    p.links.forEach(function (l) {
      if (l.tag !== 'a') return;
      var s = sitePath(l.url, p), to = s && resolve(s.path, fsx);
      if (!to || to === p.file) return;
      if (l.js) js(to, p.path); else linked.add(to);
    });
  });
  fsx.files.forEach(function (f) {
    if (!/\.js$/.test(f) || /^(?:scripts|cloudflare-worker|\.)/.test(f)) return;
    jsLinks(fs.readFileSync(path.join(root, f), 'utf8')).forEach(function (l) {
      var s = l.tag === 'a' && sitePath(l.url, { path: '/' }), to = s && !s.relative && resolve(s.path, fsx);
      if (to) js(to, '/' + f);
    });
  });
  var rows = pages.filter(function (p) { return !p.noindex && p.path !== '/' && !linked.has(p.file); })
    .map(function (p) { return [name(p), viaJs[p.file] ? Array.from(viaJs[p.file]).map(code).join(', ') : 'nothing found']; });
  return { count: rows.length, summary: rows.length + ' indexable pages', body: table(['Page', 'Link written by script in'], rows) };
}

// A bare `location = x` counts only inside an on* attribute: in a script it
// may be a local variable.
var NAV = /\b(?:window|document|self|top|parent)\.location(?:\.href)?\s*=(?!=)|(?<![.\w])location\.href\s*=(?!=)|\blocation\.(?:assign|replace)\s*\(|\bwindow\.open\s*\(/g;
var NAV_ATTR = /\blocation(?:\.href)?\s*=(?!=)|\blocation\.(?:assign|replace)\s*\(|\bwindow\.open\s*\(/;
function navCheck(pages) {
  var rows = [], total = 0;
  pages.forEach(function (p) {
    var a = p.handlers.filter(function (h) { return NAV_ATTR.test(h); });
    var ex = a.slice(), m;
    NAV.lastIndex = 0;
    var n = 0;
    while ((m = NAV.exec(p.js))) { n++; ex.push(squash(p.js.slice(m.index, m.index + 70).split('\n')[0])); }
    if (!a.length && !n) return;
    total += a.length + n;
    rows.push([name(p), a.length, n, Array.from(new Set(ex)).slice(0, 3).map(code).join('<br>')]);
  });
  return { count: total, summary: total + ' on ' + rows.length + ' pages', body: table(['Page', 'In on* attributes', 'In scripts', 'Examples'], rows) };
}

function imgCheck(pages) {
  var rows = [], total = 0, imgs = 0;
  pages.forEach(function (p) {
    imgs += p.imgCount;
    total += p.imgNoAlt.length;
    if (p.imgNoAlt.length) rows.push([name(p), p.imgNoAlt.length, p.imgNoAlt.map(code).join(', ')]);
  });
  return { count: total, summary: total + ' of ' + imgs + ' images', body: table(['Page', 'Count', 'Images'], rows) };
}

// The partial scripts/partials/<notice>.html, or null if there is none.
function readPartial(notice) {
  var file = path.join(__dirname, 'partials', notice + '.html');
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

// The strings a notice must put on its pages: its NOTICE_STRINGS entry, or else
// the text of the first <strong> in its partial. null when there is neither.
function noticeStrings(notice, strings, read) {
  if (strings[notice] && strings[notice].length) return strings[notice];
  var html = read(notice);
  var m = html && /<strong\b[^>]*>([\s\S]*?)<\/strong>/i.exec(html);
  var text = m && squash(m[1].replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'));
  return text ? [text] : null;
}

// `opts` (pagePartials, strings, readPartial) lets a test feed stand-ins.
function noticeCheck(pages, opts) {
  opts = opts || {};
  var pagePartials = opts.pagePartials || PAGE_PARTIALS;
  var strings = opts.strings || NOTICE_STRINGS;
  var read = opts.readPartial || readPartial;
  var rows = [], variants = [], gaps = 0, unknown = [];
  Object.keys(pagePartials).forEach(function (notice) {
    var wanted = noticeStrings(notice, strings, read);
    if (!wanted) {
      gaps++;
      unknown.push(notice);
      rows.push([code(notice), '', '**no string to check: add one to NOTICE_STRINGS in scripts/audit-seo.js, or a <strong> to scripts/partials/' + notice + '.html**']);
      return;
    }
    pagePartials[notice].forEach(function (file) {
      var p = pages.filter(function (q) { return q.file === file; })[0];
      if (!p) { gaps++; rows.push([code(urlPath(file)), '', '**page not found**']); return; }
      wanted.forEach(function (s) {
        var res;
        if (p.text.indexOf(s) !== -1) res = 'yes';
        else if (p.js.indexOf(s) !== -1) res = 'only in script text';
        else if (p.markup.indexOf(s) !== -1) res = 'only in a tag or meta attribute';
        else { res = '**no**'; gaps++; }
        rows.push([name(p), code(s), res]);
        if (res === '**no**') {
          [['page text', p.text], ['script text', squash(p.js)]].forEach(function (src) {
            var m = VARIANTS[s] && VARIANTS[s].exec(src[1]);
            if (m) variants.push([name(p), code(s), code(src[1].slice(Math.max(0, m.index - 30), m.index + m[0].length + 30)), src[0]]);
          });
        }
      });
    });
  });
  return {
    count: gaps,
    unknown: unknown,
    summary: (unknown.length ? unknown.length + ' notice(s) with no string to check (' + unknown.join(', ') + '); ' : '') + gaps + ' of ' + rows.length + ' required strings absent; ' + rows.filter(function (r) { return r[2] === 'only in script text'; }).length + ' only in script text',
    body: 'Exact match, including case. "Only in script text" means a visitor sees it only if the script shows it, for example after opening a module.\n\n' + table(['Page', 'String', 'Present'], rows) +
      '\n**Different wording found where the string is absent** (not counted as present)\n\n' + table(['Page', 'Wanted', 'Found', 'Where'], variants)
  };
}

/* ---------- run ---------- */

function runAudit(root) {
  var fsx = walk(root);
  var pages = Array.from(fsx.files).filter(function (f) { return /(?:^|\/)index\.html$/.test(f); })
    .map(function (f) { return readPage(root, f); })
    .sort(function (a, b) { return a.path < b.path ? -1 : a.path > b.path ? 1 : 0; });
  var prices = loadPrices(fs.readFileSync(path.join(root, 'assets/pricing.js'), 'utf8'));
  function sec(title, r) { r.title = title; return r; }
  return {
    pages: pages,
    errors: pages.filter(function (p) { return p.errors.length; }).map(function (p) { return p.file + ': ' + p.errors.join('; '); }),
    sections: [
      sec('Title', textCheck(pages, 'titles', TITLE_MIN, TITLE_MAX)),
      sec('Meta description', textCheck(pages, 'descs', DESC_MIN, DESC_MAX)),
      sec('Canonical', canonicalCheck(pages)),
      sec('Open Graph', ogCheck(pages, fsx)),
      sec('Robots noindex', noindexCheck(pages)),
      sec('JSON-LD', jsonldCheck(pages, prices)),
      sec('H1', h1Check(pages)),
      sec('Internal links', linkCheck(pages, fsx)),
      sec('Orphans', orphanCheck(pages, fsx, root)),
      sec('Script navigation', navCheck(pages)),
      sec('Images without alt', imgCheck(pages)),
      sec('Gambling and financial notices', noticeCheck(pages))
    ]
  };
}

function toMarkdown(a) {
  var out = '# SEO audit\n\n' + a.pages.length + ' pages, ' + a.pages.filter(function (p) { return !p.noindex; }).length + ' indexable.\n\n';
  out += '## Summary\n\n' + table(['#', 'Check', 'Result'], a.sections.map(function (s, i) { return [i + 1, s.title, s.summary]; }));
  a.sections.forEach(function (s, i) { out += '\n## ' + (i + 1) + '. ' + s.title + '\n\n' + s.summary + '.\n\n' + s.body; });
  return out;
}

module.exports = { NOTICE_STRINGS: NOTICE_STRINGS, noticeStrings: noticeStrings, noticeCheck: noticeCheck, runAudit: runAudit, toMarkdown: toMarkdown, scan: scan, pageFromHtml: pageFromHtml };

if (require.main === module) {
  var audit = runAudit(ROOT);
  if (audit.errors.length) {
    console.error('Could not parse:\n' + audit.errors.join('\n'));
    process.exitCode = 2;
  } else {
    process.stdout.write(toMarkdown(audit));
  }
}
