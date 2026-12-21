/* Tax figures for built pages, from the one table /assets/tax-rates.js.
 *
 * A content file (a Learn article, or a lesson in either series) never types a
 * tax figure: it names each one under `tax` as a path into the table
 * ({ allowance: 'incomeTax.personalAllowance' }), and the figure arrives as an
 * input. A file whose other figures belong to one tax year (pay scales, prices)
 * declares `taxYear`; when the table moves to another year the build stops
 * until the file is brought up to date. Used by scripts/build-articles.js and
 * scripts/build-lessons.js, and by their tests.
 *
 * A dated fact the table holds as text (the Premium Bonds draw the figures are
 * from) is named the same way, under `taxText` ({ draw: 'premiumBonds.draw' }),
 * and written where the text says {{draw}}, so the words follow the table as
 * the figures do. It is text, never a number: it takes no format and no sum.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var ROOT = path.join(__dirname, '..');

// /assets/tax-rates.js, run as the browser runs it, for window.MW_TAX.
function loadTax() {
  var sandbox = { window: {}, document: undefined };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'tax-rates.js'), 'utf8'), sandbox);
  if (!sandbox.window.MW_TAX) throw new Error('assets/tax-rates.js did not set window.MW_TAX');
  return sandbox.window.MW_TAX;
}

function taxValue(T, p) {
  var v = p.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, T);
  if (typeof v !== 'number') throw new Error('tax figure "' + p + '" is not a number in assets/tax-rates.js');
  return v;
}

function taxText(T, p) {
  var v = p.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, T);
  if (typeof v !== 'string' || !v.trim()) throw new Error('tax text "' + p + '" is not text in assets/tax-rates.js');
  return v;
}

// The inputs a content file's sums use: its own, plus each tax figure it names.
// A name may not be both typed and taken from the tax table.
function withTax(content, T) {
  // A file whose other figures belong to one tax year (pay scales, prices)
  // says so; when the tax table moves to a new year the build stops, so the
  // file is brought up to date instead of mixing two years.
  if (content.taxYear && content.taxYear !== T.year) throw new Error('the tax table is for ' + T.year + ' but this file\'s other figures are for ' + content.taxYear + ': update its figures and taxYear');
  var inputs = Object.assign({}, content.inputs || {});
  Object.keys(content.tax || {}).forEach(function (name) {
    if (Object.prototype.hasOwnProperty.call(inputs, name)) throw new Error('"' + name + '" is both typed in inputs and named under tax: take it from the tax table only');
    inputs[name] = taxValue(T, content.tax[name]);
  });
  // Text from the table: never also a figure, an input or a result.
  var texts = {};
  Object.keys(content.taxText || {}).forEach(function (name) {
    if (Object.prototype.hasOwnProperty.call(inputs, name) || Object.prototype.hasOwnProperty.call(content.results || {}, name)) throw new Error('"' + name + '" is named under taxText and is also a figure: give the text its own name');
    texts[name] = taxText(T, content.taxText[name]);
  });
  // taxYearLabel: the table's year, which fill() in build-lessons.js writes for {tax year};
  // taxTexts: the table's text, which it writes for {{name}}.
  var out = Object.assign({}, content, { inputs: inputs, results: content.results || {}, taxYearLabel: T.year, taxTexts: texts });
  // The description is shown as it is (meta tags, JSON-LD, cards and tiles), never
  // through fill(), so the table's words are written into it here, once.
  if (typeof content.description === 'string') out.description = tableWords(content.description, T.year, texts);
  return out;
}

var TEXT_TOKEN = /\{\{\s*([A-Za-z_]\w*)\s*(?:\|\s*(\w+)\s*)?\}\}/g;

// {tax year} -> the table's year, and {{name}} -> text the content names from the
// table under taxText (no format: it is text, not a figure); any other {{ }} is left
// for fill(). The one substitution of the table's words: build-lessons.js's
// withTaxYear() and fill() use it, and withTax() applies it to the description.
function tableWords(text, year, texts) {
  text = String(text);
  if (texts) text = text.replace(TEXT_TOKEN, function (m, name, fmt) {
    if (!Object.prototype.hasOwnProperty.call(texts, name)) return m;
    if (fmt) throw new Error('{{' + name + '|' + fmt + '}}: ' + name + ' is text from the tax table and takes no format');
    return texts[name];
  });
  if (text.indexOf('{tax year}') === -1) return text;
  if (year === undefined) throw new Error('{tax year} used, but this file has no tax table');
  return text.split('{tax year}').join(year);
}

// The description a page, card or tile shows for a content file, with the table's
// words written in: for a caller that shows it without building the page.
function shownDescription(content, T) {
  return withTax(content, T).description;
}

module.exports = { loadTax: loadTax, taxValue: taxValue, taxText: taxText, withTax: withTax, tableWords: tableWords, shownDescription: shownDescription };
