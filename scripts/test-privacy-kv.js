#!/usr/bin/env node
/* The Privacy Notice must name everything the Worker stores.
 *
 * Collects the prefix of every KV key cloudflare-worker/worker.js writes (each
 * .put( call: a template key such as `purchases:${email}`, or a name declared
 * earlier from one) and fails if the Notice's retention table
 * (privacy/index.html, "What we collect") has no row whose data-kv attribute
 * lists that prefix, or lists a prefix the Worker no longer writes. A row's
 * data-kv is how the Notice names, for this check, the KV records its text
 * describes. A Worker change that stores something new fails here until the
 * Notice says what it is and how long it is kept.
 *
 * It also checks itself: a stub of the Worker with one more prefix must fail.
 *
 *   node scripts/test-privacy-kv.js
 */
'use strict';
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var read = function (rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); };

// Every KV key prefix the Worker writes. A put whose key is neither a template
// literal nor a name declared from one is reported, so no write goes unseen.
function writtenPrefixes(source) {
  var prefixes = {}, unread = [], re = /\.put\(\s*([^,]+),/g, m;
  while ((m = re.exec(source))) {
    var arg = m[1].trim(), line = source.slice(0, m.index).split('\n').length, t = /^`([a-z][a-z-]*):\$\{/.exec(arg);
    if (!t && /^[A-Za-z_$][\w$]*$/.test(arg)) {
      // The nearest declaration of that name before the put.
      var decl = new RegExp('(?:const|let|var)\\s+' + arg + '\\s*=\\s*`([a-z][a-z-]*):\\$\\{', 'g'), d, last = null;
      while ((d = decl.exec(source)) && d.index < m.index) last = d;
      t = last;
    }
    if (t) prefixes[t[1]] = true;
    else unread.push('line ' + line + ': a KV write whose key this test cannot read (' + arg + '); write the key as `prefix:${...}`');
  }
  return { prefixes: Object.keys(prefixes).sort(), unread: unread };
}

// The prefixes the Notice's retention table names, from its rows' data-kv.
function namedPrefixes(html) {
  var start = html.indexOf('<h2>What we collect</h2>'), table = start === -1 ? '' : html.slice(start, html.indexOf('</table>', start));
  var out = {}, re = /<tr\b[^>]*\bdata-kv="([^"]*)"/g, m;
  while ((m = re.exec(table))) m[1].split(/\s+/).filter(Boolean).forEach(function (p) { out[p] = true; });
  return Object.keys(out).sort();
}

function problems(source, html) {
  var w = writtenPrefixes(source), named = namedPrefixes(html), out = w.unread.slice();
  if (!named.length) out.push('the Privacy Notice\'s "What we collect" table names no KV records (data-kv)');
  w.prefixes.forEach(function (p) { if (named.indexOf(p) === -1) out.push('the Worker stores "' + p + ':" records, which the Privacy Notice\'s retention table does not name'); });
  named.forEach(function (p) { if (w.prefixes.indexOf(p) === -1) out.push('the Privacy Notice names "' + p + ':" records, which the Worker does not store'); });
  return { problems: out, prefixes: w.prefixes };
}

var worker = read('cloudflare-worker/worker.js'), privacy = read('privacy/index.html');
var result = problems(worker, privacy), failures = result.problems.slice();

// The check must catch a new record: a Worker with one more prefix fails it.
var stub = worker + '\nasync function extra(env, email) { await env.RESTORE_KV.put(`newrecord:${email}`, "1"); }\n';
if (!problems(stub, privacy).problems.some(function (p) { return p.indexOf('"newrecord:"') !== -1; })) failures.push('self-check: a Worker storing a new prefix was not caught');
var stub2 = worker + '\nasync function extra(env, email) { const k = `other:${email}`; await env.RESTORE_KV.put(k, "1"); }\n';
if (!problems(stub2, privacy).problems.some(function (p) { return p.indexOf('"other:"') !== -1; })) failures.push('self-check: a new prefix written through a named key was not caught');
if (result.prefixes.length < 5) failures.push('expected at least the five records known on 21 Dec 2026; found ' + result.prefixes.join(', '));

if (failures.length) {
  console.error('Privacy Notice against the Worker\'s KV records:\n  ' + failures.join('\n  '));
  process.exit(1);
}
console.log('privacy kv: the Worker writes ' + result.prefixes.length + ' kinds of KV record (' + result.prefixes.join(', ') + '), and the Privacy Notice names each');
