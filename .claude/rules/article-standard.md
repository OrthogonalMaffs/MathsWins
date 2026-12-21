# The article standard

How every Learn article is written and built. The decision and the rollout: PROJECT.md §Decisions and §Roadmap. Articles are built the way lessons are (`lesson-standard.md`), with the same code, and checked by the same shared checks.

## Files
- `scripts/data/articles/<slug>.js` — one article's words, the inputs of its examples, and its sources. The only file an author edits.
- `scripts/build-articles.js` — builds `learn/<slug>/index.html` from it, with `build-lessons.js`'s placeholders, formats and blocks. Supplies the head (title, meta, canonical, Open Graph, Article and FAQPage JSON-LD), the shared stylesheets, the partials, the notices `PAGE_PARTIALS` in `build-partials.js` lists for the page, the sources list, the related links and every worked-out number. Never edit a built article by hand.
- `scripts/content-checks.js` — the checks lessons and articles share: every figure worked out again by separate code, working against the result it shows (also with each input nudged), no number typed in a maths box, maths-box lines that fit a phone, declared signs, shared styles only.
- `scripts/marketing-phrases.js` — the one list of marketing and advice wording the site's copy may not use.
- `scripts/test-articles.js` — the standard, as a test.

## The content file
- `slug` (the file name), `title` (with " | MathsWins", under 60 characters), `description` (under 155), `checked` (the date the article's facts were last checked, "14 December 2026"), `sub`, optional `one` (the one-sentence version).
- `inputs` and `results`, as in a lesson. **Tax figures are never typed:** `tax: { name: 'path' }` names each one as a path into `/assets/tax-rates.js` (`'incomeTax.personalAllowance'`), and it arrives as an input; a name both typed and under `tax` is a build error. `{tax year}` in any text is the table's year. So an article follows the tax year when the table does. An article whose other figures belong to one tax year (pay scales, prices) also gives `taxYear`; when the table moves to another year the build stops until the article is updated. A dated fact the table holds as text (the Premium Bonds draw) is never typed either: `taxText: { draw: 'premiumBonds.draw' }` names it, and `{{draw}}` writes it, with no format (`scripts/tax-figures.js`); `test-articles.js` fails an article that types the text and checks that a changed table changes the page. The description may use `{{name}}` and `{tax year}` too: `withTax()` writes the table's words into it, so meta tags, cards and tiles show them; a caller that shows a description without building the page uses `shownDescription()` (`scripts/tax-figures.js`). `scripts/test-bonds-draw.js` fails any page that names a Premium Bonds draw other than the table's, and any page that shows an unfilled `{{name}}`.
- `sections`: `{ title, body }`, with the lesson's blocks (paragraphs, `term`, `box` example and trap, `mb` and `pln`, `wonder`, tables, lists). Every sum is in a maths box followed by its plain-English line.
- `faq`: `[{ q, a }]`, shown as "Questions people ask" and written into FAQPage JSON-LD.
- `sources`: `{ key: { publisher, title, url, checked } }`. A factual claim that isn't arithmetic is cited in the text as `^[key]`, which becomes a numbered link to the sources list. Every source must be cited and every citation must have a source; the builder refuses either.
- `hub`: `{ topic, eyebrow, order }`: the Learn index group (`betting`, `finance` or `crypto`), the card's label and its place in the group. The builder writes the index cards in `learn/index.html` between each group's `LEARN-CARDS` markers from each article's title and description; never edit a card by hand.
- `related`: up to three of `courses` (lines from `pricing.js`) and `tools` (lines from `scripts/data/tools.js`), and, counted separately, up to three `lessons`, each `'<course-or-topic>/<module number>'` (`'sports-betting/5'`, `'tax/1'`): the modules that teach the article's maths. They are shown as "Modules that teach this", and each module links back to the article (`scripts/lesson-links.js`).
- `closing`: the closing line (what the article is not: advice).

## Rules
- **No amount of money or percentage is typed in anything a reader sees.** Name it (`{{name}}`), so it follows its inputs and the tax year. Dates and counts in words are typed.
- **Facts are sourced and dated; arithmetic is shown.** A claim with no source is cut, not softened.
- **No advice, no marketing.** State the arithmetic and what it depends on; leave the decision to the reader. The words in `marketing-phrases.js` fail the test.
- **Examples are examples.** Invented prices or figures are said to be, and are never put against a real fixture, firm or person.
- Working rules, formats, signs and line lengths: as `lesson-standard.md` §Maths. A sum stays on one line; a continuation line starts with `=`.
- Notices come from the partials, as for every page.
- **An article's address changes only through `scripts/data/redirects.js`**, which forwards the old address to the new one.

## Adding an article
1. Write `scripts/data/articles/<slug>.js`. Start from an existing article.
2. Add the page to `PAGE_PARTIALS` in `build-partials.js` if it needs a notice.
3. Run `node scripts/build.js` and every test.
4. Check the page at phone widths.
5. Update PROJECT.md in the same PR.
