/** @typedef {typeof import('./data.js').PROJECTS[number]} Project */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** @param {string} s @returns {string} */
export function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ESCAPES[c]);
}

const shotPath = (slug, i) => escapeHTML(`assets/apps/${slug}-${i + 1}.webp`);
const metaLine = parts => parts.filter(Boolean).map(escapeHTML).join(' · ');

function storeLinks(p) {
  const link = (href, label) =>
    `<a class="store" href="${escapeHTML(href)}" target="_blank" rel="noopener">${label}<span class="sr-only"> — ${escapeHTML(p.name)}</span></a>`;
  return [p.appStore && link(p.appStore, 'App Store'), p.play && link(p.play, 'Google Play')].filter(Boolean).join('');
}

function shotImg(p, i, extraAttrs = '') {
  const [width, height] = p.shots[i];
  return `<img src="${shotPath(p.slug, i)}" alt="${escapeHTML(p.name)} screen ${i + 1} of ${p.shots.length}" width="${width}" height="${height}" loading="lazy" decoding="async"${extraAttrs}>`;
}

function deckHTML(p) {
  const shots = p.shots.map((_, i) => shotImg(p, i, ` data-pos="${i}"`)).join('');
  return `<div class="deck-wrap">
    <button type="button" class="deck" aria-label="Show the next ${escapeHTML(p.name)} screen">${shots}</button>
    <p class="deck__count" aria-live="polite"><span class="sr-only">Screen </span><span class="deck__n">1</span> / ${p.shots.length}</p>
  </div>`;
}

function screensHTML(p) {
  if (!p.shots?.length) return '';
  return p.shots.length === 1 ? `<figure class="poster">${shotImg(p, 0)}</figure>` : deckHTML(p);
}

/** @param {Project} p @param {number} index @returns {string} */
export function spotlightHTML(p, index) {
  const flip = index % 2 === 1 ? ' spot--flip' : '';
  return `<article class="spot${flip} reveal">
  <div class="spot__text">
    <p class="spot__meta">${metaLine([p.org, p.role, p.years])}</p>
    <h3 class="spot__name">${escapeHTML(p.name)}</h3>
    ${p.metric ? `<p class="metric">${escapeHTML(p.metric)}</p>` : ''}
    <p class="spot__tagline">${escapeHTML(p.tagline)}</p>
    ${p.built ? `<p class="spot__built">${escapeHTML(p.built)}</p>` : ''}
    <ul class="chips">${p.stack.map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
    <p class="stores">${storeLinks(p)}</p>
  </div>
  ${screensHTML(p)}
</article>`;
}

/** @param {Project} p @param {number} n @returns {string} */
export function indexRowHTML(p, n) {
  const status = p.status ? ` <span class="badge">${escapeHTML(p.status)}</span>` : '';
  const cells = `<span class="row__n">${String(n).padStart(2, '0')}</span>
    <span class="row__name">${escapeHTML(p.name)}${status}</span>
    <span class="row__desc">${escapeHTML(p.tagline)}<small>${escapeHTML(p.stack.join(' · '))}</small></span>
    <span class="row__meta">${metaLine([p.org, p.years, p.metric])}</span>`;
  const row = p.shots
    ? `<button type="button" class="row" data-preview="${shotPath(p.slug, 0)}" aria-expanded="false">${cells}</button>`
    : `<div class="row">${cells}</div>`;
  const links = storeLinks(p);
  const strip = p.shots ? `<div class="row__shots" tabindex="0" role="region" aria-label="${escapeHTML(p.name)} screenshots" hidden>${p.shots.map((_, i) => shotImg(p, i)).join('')}</div>` : '';
  return `<li>${row}${strip}${links ? `<p class="row__links">${links}</p>` : ''}</li>`;
}

/** @param {Project[]} projects @returns {string} */
export function tickerHTML(projects) {
  const items = projects.map(p => `<li>${escapeHTML(p.name)}</li>`).join('');
  return `<ul class="ticker__list">${items}</ul><ul class="ticker__list" aria-hidden="true">${items}</ul>`;
}
