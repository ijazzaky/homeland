(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = window.Motion, PHONE = '94713653755', ASK = 'Ask on WhatsApp';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => cl((x - a) / (b - a));
const sm = x => x * x * (3 - 2 * x), io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const by = Object.fromEntries(CATALOG.map(p => [p.slug, p]));
const X = '<svg viewBox="0 0 18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>';

if (reduce) { $('.hero').dataset.scSpan = 2; $('.fill-act').dataset.scSpan = 2.2; $('.foil').dataset.scSpan = 1.2; $('.day').dataset.scSpan = 1; }
const engine = ScrollCraft.mount(document);

/* ---------- the list ---------- */
let list = [], dirty = true;
try { list = (JSON.parse(localStorage.getItem('homeland-list')) || []).filter(i => by[i.slug]); } catch (_) { /* private mode: the list just is not remembered */ }
const save = () => { try { localStorage.setItem('homeland-list', JSON.stringify(list)); } catch (_) { /* same */ } };
const has = s => list.some(i => i.slug === s);
const say = t => { $('#status').textContent = t; };

function render() {
  $('[data-count]').textContent = list.length;
  $('#navbowl').src = `assets/hero/bowl-${list.length ? 'filled' : 'base'}.webp`;
  $$('.card').forEach(c => {
    const on = has(c.dataset.s), b = $('.add', c);
    c.classList.toggle('in', on); b.setAttribute('aria-pressed', on);
    $('.v', b).style.display = on ? 'none' : '';
  });
  $('#list').innerHTML = list.length
    ? '<ul>' + list.map((i, n) => { const name = esc(by[i.slug].name); return `<li class="row"><img src="assets/products/${i.slug}-s.webp" alt=""><div><strong>${name}</strong><small>${esc(i.size || 'Size to confirm')}</small></div><button class="x" type="button" data-del="${n}" aria-label="Remove ${name}">${X}</button><input data-q="${n}" value="${esc(i.qty || '')}" maxlength="40" placeholder="How many?" aria-label="Quantity of ${name}"></li>`; }).join('') + '</ul>'
    : '<div class="empty"><p>Your list is empty. Start with a ready set, or pick from the catalog.</p><div class="sets"><button class="chip" type="button" data-set="bagasse-clamshell kraft-salad-bowl wooden-fork">Takeaway set</button><button class="chip" type="button" data-set="baking-paper piping-bag lava-cup">Bakery set</button><button class="chip" type="button" data-set="bbq-stick foil-container foil-roll">BBQ set</button></div></div>';
  save(); dirty = true;
}
function fly(slug, from) {
  if (!M || reduce || !from) return;
  const a = from.getBoundingClientRect(), b = $('#navbowl').getBoundingClientRect();
  const i = new Image(); i.src = `assets/products/${slug}-s.webp`; i.className = 'fly'; i.alt = ''; document.body.append(i);
  const x0 = a.left + a.width / 2 - 55, y0 = a.top + a.height / 2 - 55, x1 = b.left + b.width / 2 - 55, y1 = b.top - 50;
  M.animate(i, { x: [x0, mix(x0, x1, .5), x1], y: [y0, Math.min(y0, y1) - 40, y1], scale: [1, .8, .12], rotate: [0, -14, 20] }, { duration: .75, ease: 'easeInOut' })
    .then(() => { i.remove(); M.animate('#navbowl', { scale: [1.35, 1], rotate: [-9, 0] }, { type: 'spring', stiffness: 420, damping: 14 }); });
}
function add(slug, size, from) {
  const p = by[slug];
  if (!list.some(i => i.slug === slug && (!size || i.size === size))) {
    list.push({ slug, size: size || (p.sizes.length === 1 && p.sizes[0] !== ASK ? p.sizes[0] : ''), qty: '' }); fly(slug, from);
  }
  say(`${p.name} is in your list`);
}

/* ---------- product dialog ---------- */
const pd = $('#pd');
function openP(slug) {
  const p = by[slug], ask = p.sizes[0] === ASK, cur = list.find(i => i.slug === slug);
  const opts = p.sizes.map((s, i) => `<label class="opt"><input type="radio" name="size" value="${esc(s)}" ${(cur && cur.size ? cur.size === s : !i) ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('');
  pd.innerHTML = `<button class="x pd__x" type="button" data-close aria-label="Close">${X}</button><form class="pd"><img src="assets/products/${slug}.webp" alt="${esc(p.name)}"><div class="pd__b"><h2 id="pdt">${esc(p.name)}</h2><dl><dt>Code</dt><dd>${p.code}</dd><dt>Material</dt><dd>${esc(p.material)}</dd><dt>Good for</dt><dd>${esc(p.uses)}</dd></dl>${ask ? '<p>Sizes are confirmed on WhatsApp.</p>' : `<fieldset><legend>Choose a size</legend>${opts}</fieldset>`}<button class="btn btn--amber" type="submit">Add to my list</button></div></form>`;
  pd.showModal();
  if (M && !reduce) M.animate(pd, { opacity: [0, 1], y: [40, 0], scale: [.96, 1] }, { type: 'spring', stiffness: 330, damping: 30 });
  $('form', pd).onsubmit = ev => {
    ev.preventDefault();
    const size = ask ? '' : $('input[name=size]:checked', pd).value, blank = list.find(i => i.slug === slug && !i.size), pic = $('img', pd).getBoundingClientRect();
    if (blank && size) { blank.size = size; say(`${p.name} is in your list`); } else add(slug, size, { getBoundingClientRect: () => pic });
    pd.close(); render();
  };
}
pd.addEventListener('click', e => { if (e.target === pd || e.target.closest('[data-close]')) pd.close(); });

/* ---------- filter ---------- */
const grid = $('#grid'), cards = $$('.card'), more = $('#more'), FIRST = 14;
const BIG = { bamboo: 1, kitchen: 2 }, COLS = { bagasse: 3, foil: 3 };
let all = false, f = 'all';
function show(animate = true) {
  const old = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
  const vis = cards.filter((c, i) => { const v = f === 'all' ? all || i < FIRST : c.dataset.c === f; c.hidden = !v; return v; });
  const big = f === 'all' ? (all ? [0, 7, 20, 31] : [0, 7]) : [...Array(BIG[f] || 0).keys()];
  cards.forEach(c => c.classList.remove('big', 'odd'));
  big.forEach(i => vis[i].classList.add('big'));
  if ((vis.length - big.length) % 2) vis.find(c => !c.classList.contains('big')).classList.add('odd');
  grid.dataset.f = f; grid.style.setProperty('--cols', innerWidth <= 860 ? 2 : COLS[f] || 4);
  more.parentElement.style.display = f !== 'all' || all ? 'none' : '';
  if (animate && M && !reduce) vis.forEach((c, i) => {
    const a = old.get(c), b = c.getBoundingClientRect(); if (b.top > innerHeight * 1.5) return;
    if (a) M.animate(c, { x: [a.left - b.left, 0], y: [a.top - b.top, 0] }, { type: 'spring', stiffness: 260, damping: 30 });
    else M.animate(c, { opacity: [0, 1], scale: [.86, 1] }, { duration: .4, delay: Math.min(i, 10) * .03 });
  });
  measure();
}
more.onclick = () => { all = true; show(); $('button', cards[FIRST]).focus({ preventScroll: true }); };
$$('.chip[data-f]').forEach(b => b.onclick = () => {
  f = b.dataset.f; $$('.chip[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); show();
  say(`${cards.filter(c => !c.hidden).length} products shown`);
  const top = grid.getBoundingClientRect().top; if (top < 0) scrollTo({ top: scrollY + top - $('.cat__bar').offsetHeight - 18, behavior: 'instant' });
});

/* ---------- clicks and WhatsApp ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-open],[data-add],[data-del],[data-set],[data-go]'); if (!t) return;
  const d = t.dataset;
  if (d.open) openP(d.open);
  else if (d.add) {
    if (has(d.add)) { list = list.filter(i => i.slug !== d.add); say('Removed from your list'); } else add(d.add, '', $('.card__pic', t.closest('.card')));
    render();
  } else if (d.del) { list.splice(+d.del, 1); render(); ($('[data-del]') || $('#slip .chip')).focus({ preventScroll: true }); }
  else if (d.set) d.set.split(' ').forEach((s, i) => setTimeout(() => { if (!has(s)) add(s, '', t.isConnected ? t : null); render(); }, reduce ? 0 : i * 130));
  else if (d.go) $(d.go).scrollIntoView();
});
$('#list').addEventListener('input', e => { if (e.target.dataset.q) { list[+e.target.dataset.q].qty = e.target.value; save(); } });
const wa = t => `https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`, HELLO = 'Hello Homeland, I would like to order packaging.';
$$('[data-wa]').forEach(a => { a.href = wa(HELLO); });
$('#slip').addEventListener('submit', e => {
  e.preventDefault();
  const v = e.target.elements, L = list.length ? ['Hello Homeland, I would like to order:', ''] : [HELLO];
  list.forEach((i, n) => L.push(`${n + 1}. ${by[i.slug].name} (${by[i.slug].code})${i.size ? ', ' + i.size : ''}${i.qty ? ', ' + i.qty : ''}`));
  if (v.name.value || v.area.value) L.push('');
  if (v.name.value) L.push('Name: ' + v.name.value);
  if (v.area.value) L.push('Area: ' + v.area.value);
  open(wa(L.join('\n')), '_blank', 'noopener');
});

/* ---------- the travelling bowl ----------
   #world is one fixed layer. The bowl and its lid live there and are posed from
   scroll position, so they can cross every section boundary. */
const world = $('#world'), bowl = $('#bowl'), front = $('#front'), lid = $('#lid'), shade = $('#shade'), fillImg = $('.fill'), flood = $('.flood');
const hero = $('.hero'), fillAct = $('.fill-act'), foil = $('.foil'), day = $('.day'), dock = $('#dock'), nb = $('#navbowl');
// name, desktop x y, phone x y, width in units, rotation, depth
const F = [
  ['clamshell', .12, .33, .12, .68, 30, -8, 1.1], ['coffee-cup', .895, .32, .9, .665, 22, 6, 1.1], ['plate', .06, .74, .02, .9, 34, 0, 1.3], ['foil-tray', .93, .76, .97, .89, 36, 4, 1.3],
  ['juice-cup', .245, .78, .25, .84, 19, -4, 1], ['lava-cup', .765, .83, .76, .8, 22, 5, 1], ['foil-roll', .33, .075, .7, .585, 26, 0, .7], ['skewers', .69, .085, .4, .55, 22, 8, .7],
  ['fork', .022, .5, .05, .515, 11, -12, .8], ['spoon', .985, .54, .975, .5, 13, 12, .8], ['ice-cream-sticks', .355, .9, .42, .965, 18, 0, .9], ['knot-picks', .655, .92, .66, .955, 15, 6, .9],
].map(a => ({ a, b: 0, el: null }));
const T = [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 2, 3].map(i => ({ i, el: null }));
if (!reduce) {
  const mk = (src, w) => { const d = document.createElement('div'), i = new Image(); i.src = src; i.alt = ''; i.style.width = '100%'; d.style.width = w; d.style.opacity = 0; d.append(i); world.insertBefore(d, front); return d; };
  F.forEach(o => { o.el = mk(`assets/hero/${o.a[0]}.webp`, `calc(var(--u)*${o.a[5]})`); });
  T.forEach(o => { o.el = mk(`assets/hero/top-${o.i}.webp`, 'calc(var(--bw)*.2)'); });
}
let vw, vh, bw, bh, mob, R = {}, cur = scrollY, lastMl = '';
const box = el => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, x: r.left + r.width / 2 }; };
function measure() {
  vw = innerWidth; vh = innerHeight; mob = vw <= 860; bw = mob ? Math.min(vw * .66, vh * .4) : Math.min(vh * .56, vw * .36); bh = bw * 616 / 726;
  world.style.setProperty('--bw', bw + 'px'); world.style.setProperty('--u', (mob ? vw * .0112 : Math.min(vw * .62, vh) / 100) + 'px');
  engine.layout(); engine.read();
  R = { hero: box(hero), fill: box(fillAct), foil: box(foil), day: box(day), dock: box(dock) }; dirty = true;
}
const put = (el, x, y, w, h, s, r, sy = 1) => { el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)},${(s * sy).toFixed(4)})`; };
const sizes = $$('#sizes li'), ML = [500, 750, 1000, 1300], mlEl = $('#ml'), sheet = $('.sheet'), roll = $('.roll'), metres = $('#metres'), clock = $('#clock');
const wipes = $$('.wipe'), pics = $$('.panel__pic img'), METRES = [5, 10, 20, 35, 50, 60, 100, 200, 300];

function drawWorld(y, now) {
  const heroEnd = R.hero.top + R.hero.h - vh, fe = R.fill.top + R.fill.h - vh;
  const ph = seg(y, R.hero.top, heroEnd), th = seg(y, heroEnd, heroEnd + vh), pf = seg(y, R.fill.top, fe);
  const ex = seg(y, fe + vh * .1, fe + vh * .85), dy = R.dock.top - scrollY, back = seg(y, R.dock.top - vh * 1.05, R.dock.top - vh * .5);
  const n = nb.getBoundingClientRect(), nx = n.left + n.width / 2, ny = n.top + n.height / 2, ns = 38 / bw;
  const fx = vw * (mob ? .5 : .73), fy = vh * (mob ? .73 : .56), h1 = vh * (mob ? .6 : .64);
  let x, cy, s, r = 0, open = 0, food = 0, lx = 0, ly = 0, lr = 0, vis = true, sh = 0, squash = 1;
  if (back > 0) {                                    // out of the nav, onto the dock
    const t = io(back), full = list.length > 0;
    x = mix(nx, R.dock.x, t); cy = mix(ny, dy + R.dock.h * .66, t); s = mix(ns, Math.min(1, R.dock.h * .8 / bh), t); r = Math.sin(t * Math.PI) * -14;
    food = full ? 1 : 0; open = full ? 0 : sm(seg(back, .6, 1)); lx = .08; ly = -.3; lr = 7; sh = sm(seg(back, .8, 1)); vis = dy + R.dock.h > -80;
  } else if (ex > 0) {                               // up into the nav
    const t = io(ex);
    x = mix(fx, nx, t); cy = mix(fy, ny, t); s = mix(mob ? 1.06 : 1.2, ns, t); r = Math.sin(t * Math.PI) * 18; food = 1; vis = ex < 1; sh = 1 - sm(seg(ex, 0, .15));
  } else {
    const rise = sm(seg(ph, .1, .3)), drop = sm(th), lidIn = seg(ph, .47, .6);
    x = mix(vw * .5, fx, drop); cy = mix(mix(vh * (mob ? .88 : .93), h1, rise), fy, drop) - Math.sin(th * Math.PI) * vh * .05;
    s = mix(mix(.8, 1.08, rise), mob ? .8 : .88, drop); r = Math.sin(th * Math.PI * 2) * 11;
    squash = 1 - Math.sin(seg(ph, .6, .68) * Math.PI) * .09; sh = sm(seg(ph, .68, .78)) * (1 - Math.sin(th * Math.PI) * .7);
    if (ph < .6) { open = 1 - lidIn ** 2; lx = .3; ly = -2.1; lr = 24; }
    const off = sm(seg(pf, .01, .14)) * (1 - io(seg(pf, .9, 1)));
    if (th > 0) { open = Math.max(off, Math.sin(th * Math.PI) * .42); lx = -.12; ly = mob ? -.52 : -.6; lr = -11; }
    food = sm(seg(pf, .36, .46));
    const g = seg(pf, .5, .86), k = [sm(seg(g, .12, .28)), sm(seg(g, .45, .61)), sm(seg(g, .8, .96))];
    s += (k[0] * .1 + k[1] * .1 + k[2] * .12) * (mob ? .82 : 1);
    const idx = Math.round(k[0] + k[1] + k[2]), ml = Math.round((500 + 250 * k[0] + 250 * k[1] + 300 * k[2]) / 10) * 10;
    if (ml !== lastMl) { lastMl = ml; mlEl.textContent = ml; }
    sizes.forEach((li, i) => li.classList.toggle('on', i === idx));
  }
  world.style.visibility = vis ? 'visible' : 'hidden';
  // the nav icon is the same bowl: it is only there while the big one is not
  nb.style.opacity = back > 0 ? 1 - sm(seg(back, 0, .15)) + sm(seg(back, .9, 1)) : ex >= 1 ? 1 : 0;
  const rad = r * Math.PI / 180, c = Math.cos(rad), sn = Math.sin(rad), ox = lx * open * bw * s, oy = (-.2 + ly * open) * bw * s;
  put(bowl, x, cy, bw, bh, s, r, squash); put(front, x, cy, bw, bh, s, r, squash);
  fillImg.style.opacity = food; front.style.opacity = food > .5 ? 0 : 1;
  put(lid, x + ox * c - oy * sn, cy + ox * sn + oy * c, bw, bw * 464 / 751, s * 1.045, r + lr * open, mix(.76, 1, cl(open * 1.6)) * squash);
  lid.style.opacity = ph < .46 ? 0 : 1;
  put(shade, x, cy + bh * .5 * s, bw, bw * .2, s * 1.12, 0); shade.style.opacity = sh;

  // the storm: products orbit in and drop into the bowl
  const on = ph < .62;
  F.forEach((o, i) => {
    const a = o.a, el = o.el, d = i % 2 ? 1 : -1; if (!on) { el.style.opacity = 0; return; }
    const swell = sm(seg(ph, 0, .2)), t = seg(ph, .15 + (11 - i) * .012, .4 + (11 - i) * .012), p = t * t * (2.2 - 1.2 * t);
    const my = cy - bh * .3 * s, dx = vw * (mob ? a[3] : a[1]) - x, d2 = vh * (mob ? a[4] : a[2]) - my;
    const an = Math.atan2(d2, dx) + p * 2.7, rr = Math.hypot(dx, d2) * (1 - p) * (1 + swell * .1 * a[7]), bob = (1 - swell) * 7 * a[7];
    const px = x + Math.cos(an) * rr + Math.cos(now / 1500 + i) * bob * .5, py = my + Math.sin(an) * rr * mix(1, .72, p) + Math.sin(now / 1100 + i * 1.7) * bob;
    put(el, mix(vw / 2, px, o.b), mix(vh * .7, py, o.b), el.offsetWidth, el.offsetHeight, mix(1, .13, p) * (1 + swell * .28 * a[7] * (1 - p)) * mix(.2, 1, o.b), a[6] + p * 250 * d + swell * 12 * d + (1 - o.b) * 70);
    el.style.opacity = cl(o.b * 3) * (1 - seg(p, .95, 1));
  });
  T.forEach((o, i) => {
    const t = seg(pf, .1 + i * .017, .24 + i * .017); if (t <= 0 || t >= 1 || ex > 0 || back > 0) { o.el.style.opacity = 0; return; }
    const sd = (i * 37 % 100) / 100 - .5;
    put(o.el, x + sd * bw * s * mix(1.5, .62, t), mix(-vh * .12, cy - bh * .2 * s, t * t), o.el.offsetWidth, o.el.offsetHeight, mix(1.3, .95, t) * s, (i % 2 ? 1 : -1) * (1 - t) * 260);
    o.el.style.opacity = 1 - seg(t, .93, 1);
  });
  flood.style.clipPath = `circle(${(sm(seg(ph, .61, .76)) * 125).toFixed(1)}% at 50% ${(h1 / vh * 100).toFixed(1)}%)`;
  return ph < .4;
}
function drawRest(y) {
  const q = seg(y, R.foil.top - vh * .9, R.foil.top + (R.foil.h - vh) * .72), rh = roll.offsetHeight, e = mix(-rh * 1.1, vh + rh, sm(q));
  sheet.style.clipPath = `inset(0 0 ${(cl(1 - e / vh) * 100).toFixed(2)}% 0)`;
  roll.style.transform = `translate3d(0,${(e - rh * .5).toFixed(1)}px,0) scaleY(${(1 + Math.sin(q * 40) * .012).toFixed(3)})`;
  metres.textContent = METRES[Math.round(q * 8)];
  wipes.forEach((w, i) => {
    const r = w.parentElement.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    const o = mob ? 0 : i * .03, t = sm(seg(vh - r.top - r.height * .5, vh * (.2 + o), vh * (.62 + o)));
    w.style.clipPath = `inset(${((1 - t) * 100).toFixed(2)}% 0 0 0)`; w.previousElementSibling.style.transform = `scale(${(1.14 - t * .14).toFixed(3)})`;
  });
  if (scrollY > R.day.top - vh && scrollY < R.day.top + R.day.h) {
    const mins = Math.round(mix(300, 1200, cl(seg(scrollY, R.day.top, R.day.top + R.day.h - vh) * 1.02)) / 10) * 10;
    clock.textContent = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    pics.forEach(i => { const r = i.parentElement.getBoundingClientRect(); i.style.setProperty('--px', (cl((r.left + r.width / 2) / vw) * -13.5).toFixed(2)); });
  }
}
let last = -1, live = true;
function tick(now) {
  const t = scrollY;
  if (Math.abs(t - cur) > vh * 2.5) cur = t;
  cur += (t - cur) * .2; if (Math.abs(t - cur) < .4) cur = t;
  if (dirty || live || cur !== t || last !== t) { dirty = false; last = t; live = drawWorld(cur, now); drawRest(cur); }
  requestAnimationFrame(tick);
}
function still() {                                   // reduced motion: states change by fading, nothing travels
  const ph = seg(scrollY, R.hero.top, R.hero.top + R.hero.h - vh), pf = seg(scrollY, R.fill.top, R.fill.top + R.fill.h - vh), i = Math.min(3, Math.floor(seg(pf, .5, 1) * 4));
  flood.style.opacity = sm(seg(ph, .45, .65)); mlEl.textContent = ML[i]; sizes.forEach((li, n) => li.classList.toggle('on', n === i));
}

/* ---------- start ---------- */
render(); measure(); show(false);
if (reduce) {
  flood.style.clipPath = sheet.style.clipPath = 'none'; roll.style.display = clock.parentElement.style.display = 'none';
  wipes.forEach(w => { w.style.clipPath = 'inset(50% 0 0 0)'; });
  still(); addEventListener('scroll', still, { passive: true });
} else {
  if (M && scrollY < 200) {
    M.animate('.hero h1 i', { y: ['115%', '0%'] }, { duration: .95, delay: M.stagger(.1, { startDelay: .15 }), ease: [.2, .9, .2, 1] });
    M.animate('.hero__copy p,.hero__cta', { opacity: [0, 1], y: [18, 0] }, { duration: .7, delay: M.stagger(.1, { startDelay: .55 }) });
    F.forEach((o, i) => M.animate(0, 1, { type: 'spring', stiffness: 62, damping: 12, delay: .2 + i * .055, onUpdate: v => { o.b = v; dirty = true; } }));
  } else F.forEach(o => { o.b = 1; });
  if (M) {
    const st = $$('.ruler i'); st.forEach(i => i.style.setProperty('--s', 0));
    M.inView('.ruler', () => { st.forEach((i, n) => M.animate(0, 1, { type: 'spring', stiffness: 120, damping: 19, delay: n * .08, onUpdate: v => i.style.setProperty('--s', v) })); }, { amount: .3 });
  }
  requestAnimationFrame(tick);
}
let lw = innerWidth, hgt = 0;
addEventListener('resize', () => { if (innerWidth === lw && mob) return; lw = innerWidth; show(false); });
addEventListener('load', measure); document.fonts.ready.then(measure);
new ResizeObserver(() => { const h = document.body.offsetHeight; if (h !== hgt) { hgt = h; measure(); } }).observe(document.body);
})();
