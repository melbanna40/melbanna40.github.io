import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHTML, spotlightHTML, indexRowHTML, tickerHTML } from '../js/render.js';

const base = { slug: 'x', name: 'X <App>', tagline: 't', stack: ['Flutter'], tier: 'flagship', shots: [[720, 1440], [720, 1280]] };

test('escapeHTML escapes markup characters', () => {
  assert.equal(escapeHTML(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

test('spotlight escapes name and stacks every sized, lazy screenshot in a deck', () => {
  const html = spotlightHTML(base, 0);
  assert.match(html, /X &lt;App&gt;/);
  assert.match(html, /<button type="button" class="deck" aria-label="Show the next X &lt;App&gt; screen"/);
  assert.match(html, /<img src="assets\/apps\/x-1\.webp" alt="X &lt;App&gt; screen 1 of 2" width="720" height="1440" loading="lazy"[^>]* data-pos="0"/);
  assert.match(html, /<img src="assets\/apps\/x-2\.webp" alt="X &lt;App&gt; screen 2 of 2" width="720" height="1280" loading="lazy"[^>]* data-pos="1"/);
});

test('a single-screenshot spotlight shows a plain poster, not a deck', () => {
  const html = spotlightHTML({ ...base, shots: [[720, 1440]] }, 0);
  assert.doesNotMatch(html, /class="deck"/);
  assert.match(html, /<figure class="poster"><img src="assets\/apps\/x-1\.webp"/);
});

test('spotlight omits missing store link and missing metric', () => {
  const html = spotlightHTML({ ...base, appStore: 'https://apps.apple.com/a' }, 0);
  assert.match(html, /apps\.apple\.com/);
  assert.doesNotMatch(html, /play\.google\.com|class="metric"/);
});

test('odd spotlights are flipped', () => {
  assert.match(spotlightHTML(base, 1), /class="spot spot--flip reveal"/);
  assert.match(spotlightHTML(base, 0), /class="spot reveal"/);
});

test('index row without screenshots has no img and is not a button', () => {
  const html = indexRowHTML({ ...base, shots: undefined, tier: 'index' }, 7);
  assert.doesNotMatch(html, /<img|<button|data-preview/);
  assert.match(html, />07</);
});

test('index row with screenshots is a button previewing the first and hiding a strip of all', () => {
  const html = indexRowHTML({ ...base, tier: 'index' }, 12);
  assert.match(html, /<button type="button" class="row" data-preview="assets\/apps\/x-1\.webp" aria-expanded="false"/);
  assert.match(html, /<div class="row__shots" tabindex="0" role="region" aria-label="X &lt;App&gt; screenshots" hidden>/);
  assert.equal(html.match(/<img [^>]*loading="lazy"/g).length, 2);
});

test('index row shows stack and in-development status', () => {
  const html = indexRowHTML({ ...base, shots: undefined, tier: 'index', status: 'In development', stack: ['Go', 'Flutter'] }, 9);
  assert.match(html, /Go · Flutter/);
  assert.match(html, /In development/);
});

test('ticker duplicates names, second copy hidden from AT', () => {
  const html = tickerHTML([base]);
  assert.equal(html.match(/X &lt;App&gt;/g).length, 2);
  assert.match(html, /aria-hidden="true"/);
});

test('spotlight without screenshots or built copy renders no images and no undefined', () => {
  const html = spotlightHTML({ ...base, shots: undefined, built: undefined }, 0);
  assert.doesNotMatch(html, /<figure|<img|class="deck"|undefined/);
});

test('deck announces the visible screen politely', () => {
  assert.match(spotlightHTML(base, 0), /<p class="deck__count" aria-live="polite"><span class="sr-only">Screen <\/span><span class="deck__n">1<\/span> \/ 2<\/p>/);
});

test('the screenshot strip sits right after its row button, before store links', () => {
  const html = indexRowHTML({ ...base, tier: 'index', play: 'https://play.google.com/x' }, 6);
  assert.ok(html.indexOf('row__shots') < html.indexOf('row__links'));
});
