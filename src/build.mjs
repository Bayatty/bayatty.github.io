// Builds every page of the site from src/data.mjs.
// Run from the bayatt-site folder:  node src/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CATS, PATH, LESSONS, TERMS } from './data.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..');
const V = '7'; // bump to bust browser cache after changing css/js
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const media = (l) => l.media || l.slug;
const bySlug = Object.fromEntries(LESSONS.map((l) => [l.slug, l]));
if (!SITE.youtube) SITE.youtube = 'https://www.youtube.com/results?search_query=THE+BAYATT';
const url = (p) => `${SITE.domain.replace(/\/$/, '')}/${p}`;

const ICON = {
  yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8ZM9.7 15.1V8.9L15.5 12l-5.8 3.1Z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.8V9.4a6.3 6.3 0 1 0 5.4 6.3V8.6a8.2 8.2 0 0 0 4.8 1.5V6.7h-1Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM21.9 7.9c-.1-1.6-.4-3-1.6-4.2S17.7 2.2 16.1 2.1C14.4 2 9.6 2 7.9 2.1 6.3 2.2 4.9 2.5 3.7 3.7S2.2 6.3 2.1 7.9C2 9.6 2 14.4 2.1 16.1c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.7.1 6.5.1 8.2 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.7.1-6.5 0-8.2Zm-2.2 10.5a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.4.4-5.8.4s-4.5.1-5.8-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.4-.4-5.8s-.1-4.5.4-5.8a3.3 3.3 0 0 1 1.9-1.9C7.5 4.1 10.6 4.2 12 4.2s4.5-.1 5.8.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.4.4 5.8s.1 4.5-.4 5.8Z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M9 9h10v10H9zM5 15V5h10"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M15 6l-6 6 6 6"/></svg>',
};

const CAT_ICON = {
  net: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19.3" r="1.6" fill="currentColor"/></svg>',
  sec: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 2.5 4 5.5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10v-6l-8-3Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  hw: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="currentColor"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/></svg>',
  win: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5.3 10.4 4.3v7.1H3V5.3Zm8.6-1.2L21 2.8v8.6h-9.4V4.1ZM3 12.6h7.4v7.1L3 18.7v-6.1Zm8.6 0H21v8.6l-9.4-1.3v-7.3Z"/></svg>',
};

const socials = () =>
  [
    SITE.youtube && `<a class="soc" href="${SITE.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${ICON.yt}</a>`,
    SITE.tiktok && `<a class="soc" href="${SITE.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${ICON.tt}</a>`,
    SITE.instagram && `<a class="soc" href="${SITE.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICON.ig}</a>`,
  ].filter(Boolean).join('');

// ───────────────────────── layout
function page({ r = '', path, title, desc, active, body, og = 'assets/thumbs/internet.jpg', ld = [] }) {
  const nav = [
    ['index.html', 'خانه', 'home'],
    ['lessons.html', 'درس‌ها', 'lessons'],
    ['glossary.html', 'واژه‌نامه', 'glossary'],
    ['about.html', 'دربارهٔ ما', 'about'],
  ].map(([h, t, k]) => `<a href="${r}${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const full = title === SITE.name ? `${SITE.name} — ${SITE.tagline}` : `${title} | ${SITE.name}`;
  return `<!DOCTYPE html>
<html lang="fa-AF" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="msvalidate.01" content="393C292EDC02F7C879BF4A794EB196F6">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(path)}">
<meta name="theme-color" content="#2b2d31">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:locale" content="fa_AF">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(path)}">
<meta property="og:image" content="${url(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${r}assets/img/favicon.png">
<link rel="preload" href="${r}assets/fonts/Sahel.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/styles.css?v=${V}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">رفتن به محتوا</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${r}index.html" aria-label="${SITE.name} — خانه">
      <img src="${r}assets/img/emblem.png" alt="" width="40" height="38">
      <span>THE BAYATT</span>
    </a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="منو"><span></span><span></span><span></span></button>
    <nav id="nav" class="nav">${nav}</nav>
    <a class="btn btn-yt" href="${SITE.youtube}" target="_blank" rel="noopener">${ICON.yt}<span>سبسکرایب</span></a>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <a class="brand" href="${r}index.html"><img src="${r}assets/img/emblem.png" alt="" width="40" height="38"><span>THE BAYATT</span></a>
      <p>${SITE.tagline}. ویدیوهای کوتاه و درس‌های نوشتاری به دری، برای همه.</p>
      <div class="socials">${socials()}</div>
    </div>
    <div>
      <h3>دسته‌ها</h3>
      <ul>${Object.entries(CATS).map(([k, c]) => `<li><a href="${r}lessons.html#${k}">${c.name}</a></li>`).join('')}</ul>
    </div>
    <div>
      <h3>تازه‌ترین درس‌ها</h3>
      <ul>${LESSONS.slice(0, 4).map((l) => `<li><a href="${r}lessons/${l.slug}.html">${l.card}</a></li>`).join('')}</ul>
    </div>
  </div>
  <div class="wrap foot-bot">© ${fa(new Date().getFullYear())} THE BAYATT</div>
</footer>
<script src="${r}assets/main.js?v=${V}" defer></script>
</body>
</html>
`;
}

// ───────────────────────── components
function card(l, r = '', i = 0) {
  const c = CATS[l.cat];
  const [w, h] = l.wide ? [960, 540] : [540, 960];
  return `<a class="card${l.wide ? ' wide' : ''}" href="${r}lessons/${l.slug}.html" data-cat="${l.cat}" data-q="${esc(l.title + ' ' + l.en + ' ' + strip(l.desc))}" style="--c:${c.color}">
  <div class="card-img"><img src="${r}assets/thumbs/${media(l)}.webp?v=${V}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}" width="${w}" height="${h}"><span class="play-ov" aria-hidden="true">${ICON.play}</span></div>
  <div class="card-body">
    <span class="chip">${c.name}</span>${l.duration ? ` <span class="dur">ویدیوی کامل · ${l.duration}</span>` : ''}
    <h3>${l.card}</h3>
    <p>${strip(l.desc)}</p>
  </div>
</a>`;
}

function player(l, r) {
  const m = media(l);
  const cls = l.wide ? 'player wide' : 'player';
  if (l.youtube) {
    return `<div class="${cls} yt-lite" data-id="${esc(l.youtube)}" data-title="${esc(l.title)}">
  <img src="${r}assets/thumbs/${m}.webp?v=${V}" alt="${esc(l.title)}" width="${l.wide ? 960 : 540}" height="${l.wide ? 540 : 960}">
  <button class="play" aria-label="پخشِ ویدیو">${ICON.play}</button>
</div>`;
  }
  return `<div class="${cls}"><video controls preload="none" playsinline poster="${r}assets/thumbs/${m}.jpg?v=${V}" width="${l.wide ? 1280 : 720}" height="${l.wide ? 720 : 1280}">
  <source src="${r}assets/video/${m}.mp4" type="video/mp4">
</video></div>`;
}

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const chapters = (l) => l.chapters ? `<nav class="chapters-box" aria-label="فصل‌های ویدیو">
  <h2>فصل‌های ویدیو</h2>
  <ol class="chapters">${l.chapters.map(([s, t]) => `<li><button type="button" class="chap" data-t="${s}"><span dir="ltr">${clock(s)}</span>${t}</button></li>`).join('')}</ol>
</nav>` : '';
const ytWatch = (l) => (l.wide ? `https://www.youtube.com/watch?v=${esc(l.youtube)}` : `https://www.youtube.com/shorts/${esc(l.youtube)}`);

const codeBlock = (c, label = '') =>
  `<div class="code"><code dir="ltr">${esc(c)}</code><button class="copy" data-copy="${esc(c)}" aria-label="کاپی">${ICON.copy}<span>کاپی</span></button></div>${label ? `<p class="code-lab">${label}</p>` : ''}`;

// ───────────────────────── lesson page
function lessonPage(l) {
  const r = '../';
  const c = CATS[l.cat];
  const pi = PATH.slugs.indexOf(l.slug);
  const prev = pi > 0 ? bySlug[PATH.slugs[pi - 1]] : null;
  const next = pi > -1 && pi < PATH.slugs.length - 1 ? bySlug[PATH.slugs[pi + 1]] : null;
  const related = LESSONS.filter((x) => x.slug !== l.slug && x.cat === l.cat)
    .concat(LESSONS.filter((x) => x.slug !== l.slug && x.cat !== l.cat)).slice(0, 3);

  const steps = l.steps.map((s, i) => `<li class="step">
  <span class="num">${fa(i + 1)}</span>
  <div><h3>${s.t}</h3><p>${s.d}</p>${s.ips ? `<div class="ips">${s.ips.map((ip) => codeBlock(ip)).join('')}</div>` : ''}</div>
</li>`).join('');

  const tableHtml = l.table ? `<div class="tbl${l.table.compare ? ' compare' : ''}${l.table.stack ? ' stack' : ''}"><table><thead><tr>${l.table.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${l.table.rows.map((row) => `<tr>${row.map((d, i) => `<td${i === 0 && !l.table.compare ? ' dir="ltr"' : ''}>${d}</td>`).join('')}</tr>`).join('')}</tbody></table><p>${l.table.note}</p></div>` : '';
  // a table with a title gets its own section before the steps; otherwise it follows the steps
  const table = l.table && !l.table.title ? tableHtml : '';
  const tableSection = l.table && l.table.title ? `<section aria-labelledby="tbl-h"><h2 id="tbl-h">${l.table.title}</h2>${tableHtml}</section>` : '';

  const t = l.tryIt;
  const tryIt = `<section class="try" aria-labelledby="try-h">
  <h2 id="try-h"><span class="tag">خودت امتحان کن</span>${t.title}</h2>
  <ol>${t.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
  ${t.code ? codeBlock(t.code) : ''}
  ${t.codes ? t.codes.map(([cd, lab]) => codeBlock(cd, lab)).join('') : ''}
  ${t.after ? `<p>${t.after}</p>` : ''}
</section>`;

  const quiz = `<section class="quiz" aria-labelledby="quiz-h">
  <h2 id="quiz-h">آزمونِ کوتاه</h2>
  <p class="muted">ببین چقدر یاد گرفتی؛ روی جوابِ درست بزن.</p>
  ${l.quiz.map((q, qi) => `<fieldset class="q" data-a="${q.a}">
    <legend>${fa(qi + 1)}. ${q.q}</legend>
    ${q.o.map((o, oi) => `<button type="button" class="opt" data-i="${oi}">${o}</button>`).join('')}
  </fieldset>`).join('')}
  <p class="score" aria-live="polite"></p>
</section>`;

  const terms = l.terms.filter((k) => TERMS[k]).map((k) => `<a class="term-chip" href="${r}glossary.html#${k}"><b>${TERMS[k].fa}</b><span dir="ltr">${TERMS[k].en}</span></a>`).join('');

  const pathNav = pi > -1 ? `<nav class="pathnav" aria-label="مسیرِ یادگیری">
  <p class="muted">${PATH.title} — درسِ ${fa(pi + 1)} از ${fa(PATH.slugs.length)}</p>
  <div>
    ${prev ? `<a class="pn prev" href="${prev.slug}.html"><small>درسِ قبلی</small>${prev.card}</a>` : '<span></span>'}
    ${next ? `<a class="pn next" href="${next.slug}.html"><small>درسِ بعدی</small>${next.card}</a>` : '<span></span>'}
  </div>
</nav>` : '';

  const body = `<article class="lesson" style="--c:${c.color}">
  <div class="wrap">
    <nav class="crumbs" aria-label="مسیر"><a href="${r}index.html">خانه</a><span>/</span><a href="${r}lessons.html#${l.cat}">${c.name}</a><span>/</span><span aria-current="page">${l.card}</span></nav>
    <div class="lesson-grid${l.wide ? ' is-wide' : ''}">
      <aside class="lesson-media">${player(l, r)}
        ${SITE.youtube ? `<a class="btn btn-ghost wide" href="${l.youtube ? ytWatch(l) : SITE.youtube}" target="_blank" rel="noopener">${ICON.yt} دیدن در یوتیوب</a>` : ''}
        ${chapters(l)}
      </aside>
      <div class="lesson-body">
        <header class="lesson-head">
          <span class="chip">${c.name}</span>${l.duration ? ` <span class="dur">ویدیوی کامل · ${l.duration}</span>` : ''}
          <h1>${l.title}</h1>
          <p class="en" dir="ltr">${l.en}</p>
          <p class="hook">${l.hook}</p>
        </header>
        <section class="prose">${l.intro.map((p) => `<p>${p}</p>`).join('')}</section>
        ${tableSection}
        <section aria-labelledby="steps-h">
          <h2 id="steps-h">${l.stepsTitle}</h2>
          <ol class="steps">${steps}</ol>
          ${table}
        </section>
        <div class="summary"><span class="tag">خلاصه</span><p>${l.summary}</p></div>
        <div class="note ${l.warnKind}"><span class="ico">${l.warnKind === 'warn' ? '!' : '★'}</span><p><b>${l.warnKind === 'warn' ? 'احتیاط:' : 'نکته:'}</b> ${l.warning}</p></div>
        ${tryIt}
        ${quiz}
        <section aria-labelledby="terms-h"><h2 id="terms-h">واژه‌های این درس</h2><div class="terms">${terms}</div></section>
        ${pathNav}
      </div>
    </div>
    <section class="related" aria-labelledby="rel-h">
      <h2 id="rel-h">درس‌های مرتبط</h2>
      <div class="grid">${related.map((x) => card(x, r, 9)).join('')}</div>
    </section>
  </div>
</article>`;

  return page({
    r, path: `lessons/${l.slug}.html`, title: strip(l.title), desc: l.desc, active: 'lessons', body,
    og: `assets/thumbs/${media(l)}.jpg?v=${V}`,
    ld: [{
      '@context': 'https://schema.org', '@type': 'LearningResource', name: strip(l.title), description: l.desc,
      inLanguage: 'fa-AF', educationalLevel: 'Beginner', learningResourceType: 'Lesson',
      image: url(`assets/thumbs/${media(l)}.jpg?v=${V}`), url: url(`lessons/${l.slug}.html`),
      author: { '@type': 'Organization', name: SITE.name, url: SITE.youtube },
    }, {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: url('index.html') },
        { '@type': 'ListItem', position: 2, name: 'درس‌ها', item: url('lessons.html') },
        { '@type': 'ListItem', position: 3, name: strip(l.title) },
      ],
    }],
  });
}

// ───────────────────────── home
function home() {
  const latest = LESSONS[0];
  const lc = CATS[latest.cat];
  const pathSteps = PATH.slugs.map((s, i) => {
    const l = bySlug[s];
    return `<li><a href="lessons/${s}.html" style="--c:${CATS[l.cat].color}"><span class="num">${fa(i + 1)}</span><b>${l.card}</b></a></li>`;
  }).join('');
  const catCount = (k) => LESSONS.filter((l) => l.cat === k).length;
  const glossPick = ['dns', 'ip', 'vpn', 'firewall', 'packet', 'encryption'];

  const body = `<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-txt">
      <p class="live-pill"><span class="dot" aria-hidden="true"></span>آموزشِ تکنالوژی به دری · هر هفته یک ویدیوی تازه</p>
      <h1>تکنالوژی<br><span class="hl">به زبانِ ساده</span></h1>
      <p class="lead">DNS، VPN، فایروال، وای‌فای و… هر موضوع در یک ویدیوی کوتاه، با یک درسِ نوشتاری، دستورهایی که خودت امتحان کنی و یک آزمونِ کوتاه.</p>
      <a class="typer" href="lessons.html" aria-label="جست‌وجو در درس‌ها">${ICON.search}<span class="rot" data-words="${esc(LESSONS.map((l) => l.card).join('|'))}">${LESSONS[0].card}</span><span class="caret" aria-hidden="true"></span></a>
      <div class="hero-cta">
        <a class="btn btn-pri shine" href="lessons/${PATH.slugs[0]}.html">از درسِ اوّل شروع کن ${ICON.arrow}</a>
        <a class="btn btn-ghost" href="lessons.html">همهٔ درس‌ها</a>
      </div>
      <ul class="stats">
        <li><b data-count="${LESSONS.length}">${fa(LESSONS.length)}</b><span>درس</span></li>
        <li><b data-count="${Object.keys(CATS).length}">${fa(Object.keys(CATS).length)}</b><span>دسته</span></li>
        <li><b data-count="${Object.keys(TERMS).length}">${fa(Object.keys(TERMS).length)}</b><span>واژه</span></li>
      </ul>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="glow"></div>
      ${LESSONS.filter((l) => !l.wide).slice(0, 3).map((l, i) => `<img class="ph ph${i}" src="assets/thumbs/${media(l)}.webp?v=${V}" alt="" width="540" height="960">`).join('')}
      <span class="float f1">DNS</span><span class="float f2">VPN</span><span class="float f3">SSH</span><span class="float f4">Wi‑Fi</span>
    </div>
  </div>
</section>

<div class="ribbon" aria-hidden="true"><div class="ribbon-in"><div class="track">${(() => { const t = [...new Set(LESSONS.map((l) => l.en.split(/[:(]/)[0].trim()))].map((x) => `<span>${esc(x)}</span><i>✦</i>`).join(''); return t + t; })()}</div></div></div>

<section class="sec">
  <div class="wrap">
    <a class="featured${latest.wide ? ' wide' : ''}" href="lessons/${latest.slug}.html" style="--c:${lc.color}">
      <div class="fimg"><img src="assets/thumbs/${media(latest)}.webp?v=${V}" alt="" width="${latest.wide ? 960 : 540}" height="${latest.wide ? 540 : 960}"><span class="play-ov big" aria-hidden="true">${ICON.play}</span></div>
      <div>
        <span class="badge pulse">ویدیوی تازه</span>
        <span class="chip">${lc.name}</span>${latest.duration ? ` <span class="dur">ویدیوی کامل · ${latest.duration}</span>` : ''}
        <h2>${latest.title}</h2>
        <p>${latest.desc}</p>
        <span class="more">خواندنِ درس ${ICON.arrow}</span>
      </div>
    </a>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">چه چیزی یاد بگیری؟</p><h2>دسته‌ها</h2></div></div>
    <div class="cats">${Object.entries(CATS).map(([k, c]) => `<a class="cat" href="lessons.html#${k}" style="--c:${c.color}"><span class="cat-ico">${CAT_ICON[k] || ''}</span><b>${c.name}</b><span>${fa(catCount(k))} درس</span><span class="cat-go">${ICON.arrow}</span></a>`).join('')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="path-box">
      <div class="sec-head"><div><p class="eyebrow">مسیرِ یادگیری</p><h2>${PATH.title}</h2><p class="muted">${PATH.desc}</p></div></div>
      <ol class="path">${pathSteps}</ol>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">تازه از یوتیوب</p><h2>تازه‌ترین درس‌ها</h2></div><a class="link" href="lessons.html">همه ${ICON.arrow}</a></div>
    <div class="grid">${LESSONS.slice(1, 7).map((l, i) => card(l, '', i)).join('')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap two">
    <div class="tool" id="pw">
      <p class="eyebrow">ابزار</p>
      <h2>رمزت چقدر قوی است؟</h2>
      <p class="muted">رمزی بنویس تا قدرتش را ببینی. هیچ چیزی فرستاده یا ذخیره نمی‌شود؛ همه‌چیز در همین مرورگر حساب می‌شود.</p>
      <div class="pw-in"><input id="pw-input" type="password" autocomplete="off" dir="ltr" placeholder="رمزِ آزمایشی…" aria-label="رمزِ آزمایشی"><button type="button" id="pw-eye" class="btn btn-ghost sm">نمایش</button></div>
      <div class="meter" aria-hidden="true"><span id="pw-bar"></span></div>
      <p id="pw-out" aria-live="polite" class="pw-out">—</p>
      <ul id="pw-tips" class="pw-tips"></ul>
    </div>
    <div class="gloss-teaser">
      <p class="eyebrow">واژه‌نامه</p>
      <h2>واژه‌های تکنالوژی، به دری</h2>
      <dl>${glossPick.map((k) => `<div><dt><a href="glossary.html#${k}">${TERMS[k].fa}</a> <span dir="ltr">${TERMS[k].en}</span></dt><dd>${TERMS[k].def}</dd></div>`).join('')}</dl>
      <a class="link" href="glossary.html">همهٔ ${fa(Object.keys(TERMS).length)} واژه ${ICON.arrow}</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="cta-band">
      <img src="assets/img/emblem.png" alt="" width="80" height="75">
      <div><h2>درسِ بعدی را از دست نده!</h2><p>هر هفته یک موضوعِ تازه، ساده و به دری. همین حالا سبسکرایب کن و زنگوله 🔔 را روشن کن.</p></div>
      <a class="btn btn-yt lg" href="${SITE.youtube}" target="_blank" rel="noopener">${ICON.yt}<span>سبسکرایب در یوتیوب</span></a>
    </div>
  </div>
</section>`;

  return page({
    path: '', title: SITE.name, desc: 'THE BAYATT: آموزشِ ساده و کوتاهِ تکنالوژی به دری؛ شبکه، امنیت، سخت‌افزار و ترفندهای ویندوز، با ویدیو، درسِ نوشتاری و آزمون.',
    active: 'home', body, og: `assets/thumbs/${media(latest)}.jpg?v=${V}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: url(''), inLanguage: 'fa-AF' }],
  });
}

// ───────────────────────── lessons list
function lessonsPage() {
  const body = `<section class="sec page-head"><div class="wrap">
  <h1>همهٔ درس‌ها</h1>
  <p class="lead">${fa(LESSONS.length)} درس در ${fa(Object.keys(CATS).length)} دسته؛ هر کدام با ویدیو، توضیح، تمرین و آزمون.</p>
  <div class="filters">
    <div class="chips" role="group" aria-label="فیلترِ دسته">
      <button class="fchip" data-f="all" aria-pressed="true">همه <span>${fa(LESSONS.length)}</span></button>
      ${Object.entries(CATS).map(([k, c]) => `<button class="fchip" data-f="${k}" aria-pressed="false" style="--c:${c.color}">${c.name} <span>${fa(LESSONS.filter((l) => l.cat === k).length)}</span></button>`).join('')}
    </div>
    <input class="search" id="lsearch" type="search" placeholder="جست‌وجو… (مثلاً DNS)" aria-label="جست‌وجوی درس">
  </div>
  <div class="grid" id="lgrid">${LESSONS.map((l, i) => card(l, '', i)).join('')}</div>
  <p class="empty" id="lempty" hidden>درسی پیدا نشد. <a href="about.html#request">موضوعش را پیشنهاد کن!</a></p>
</div></section>`;
  return page({
    path: 'lessons.html', title: 'همهٔ درس‌ها', active: 'lessons', body,
    desc: 'همهٔ درس‌های THE BAYATT: شبکه و اینترنت، امنیت، سخت‌افزار و ترفندهای ویندوز؛ به دری، ساده و کوتاه.',
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: LESSONS.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: url(`lessons/${l.slug}.html`), name: strip(l.title) })) }],
  });
}

// ───────────────────────── glossary
function glossaryPage() {
  const keys = Object.keys(TERMS).sort((a, b) => TERMS[a].fa.localeCompare(TERMS[b].fa, 'fa'));
  const body = `<section class="sec page-head"><div class="wrap narrow">
  <h1>واژه‌نامه</h1>
  <p class="lead">واژه‌های تکنالوژی با معنیِ ساده به دری؛ کنارِ نامِ انگلیسیِ هر کدام، چون هر دو را جست‌وجو می‌کنی.</p>
  <input class="search" id="gsearch" type="search" placeholder="جست‌وجو… (فارسی یا انگلیسی)" aria-label="جست‌وجوی واژه">
  <dl class="gloss" id="glist">
  ${keys.map((k) => { const t = TERMS[k]; const l = bySlug[t.lesson]; return `<div class="gterm" id="${k}" data-q="${esc(t.fa + ' ' + t.en + ' ' + t.def)}">
    <dt><b>${t.fa}</b><span dir="ltr">${t.en}</span></dt>
    <dd>${t.def}${l ? ` <a href="lessons/${l.slug}.html">درس: ${l.card} ←</a>` : ''}</dd>
  </div>`; }).join('')}
  </dl>
  <p class="empty" id="gempty" hidden>واژه‌ای پیدا نشد.</p>
</div></section>`;
  return page({
    path: 'glossary.html', title: 'واژه‌نامهٔ تکنالوژی', active: 'glossary', body,
    desc: 'واژه‌نامهٔ تکنالوژی به دری: DNS، IP، VPN، فایروال، رمزگذاری، روتر و… با معنیِ ساده و نامِ انگلیسی.',
    ld: [{ '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'واژه‌نامهٔ THE BAYATT', inLanguage: 'fa-AF', hasDefinedTerm: keys.map((k) => ({ '@type': 'DefinedTerm', name: TERMS[k].fa, alternateName: TERMS[k].en, description: TERMS[k].def, url: url(`glossary.html#${k}`) })) }],
  });
}

// ───────────────────────── about
function aboutPage() {
  const req = SITE.topicForm || SITE.youtube;
  const body = `<section class="sec page-head"><div class="wrap narrow prose">
  <h1>دربارهٔ THE BAYATT</h1>
  <p class="lead">THE BAYATT یک کانالِ آموزشی است که تکنالوژی را به زبانِ دری، ساده و کوتاه توضیح می‌دهد.</p>
  <p>بیشترِ آموزش‌های خوبِ تکنالوژی به انگلیسی است. هدفِ ما این است که هر کسی که دری صحبت می‌کند، بتواند بفهمد اینترنت، شبکه و کمپیوترش چطور کار می‌کند؛ و از خودش و خانواده‌اش در اینترنت محافظت کند.</p>
  <h2>اینجا چه پیدا می‌کنی؟</h2>
  <ul class="ticks">
    <li><b>ویدیوهای کوتاه</b> — هر موضوع در کمتر از یک دقیقه.</li>
    <li><b>درسِ نوشتاری</b> — همان موضوع با جزئیاتِ بیشتر، برای خواندن و برگشتن.</li>
    <li><b>خودت امتحان کن</b> — دستورها و تنظیماتی که می‌توانی همین حالا انجام بدهی.</li>
    <li><b>آزمونِ کوتاه</b> — سه سؤال برای اینکه ببینی چقدر یاد گرفتی.</li>
  </ul>
  <h2 id="request">موضوعی می‌خواهی؟</h2>
  <p>اگر موضوعی هست که می‌خواهی دربارهٔ آن ویدیو بسازیم، برایمان بنویس.${SITE.topicForm ? '' : ' زیرِ آخرین ویدیو در یوتیوب کامنت بگذار؛ همه را می‌خوانیم.'}</p>
  <p><a class="btn btn-pri" href="${req}" target="_blank" rel="noopener">پیشنهادِ موضوع ${ICON.arrow}</a></p>
  <h2>ما را دنبال کن</h2>
  <div class="socials big">${socials()}</div>
</div></section>`;
  return page({ path: 'about.html', title: 'دربارهٔ ما', active: 'about', body, desc: 'THE BAYATT: آموزشِ تکنالوژی به دری؛ ساده، کوتاه و کاربردی. موضوعِ ویدیوی بعدی را پیشنهاد کن.' });
}

function notFound() {
  const body = `<section class="sec page-head"><div class="wrap narrow center">
  <p class="big404" dir="ltr">404</p>
  <h1>این صفحه پیدا نشد</h1>
  <p class="lead">شاید آدرس اشتباه نوشته شده. مثلِ یک بستهٔ دادهٔ گم‌شده! 📦</p>
  <p><a class="btn btn-pri" href="/index.html">برگشت به خانه</a></p>
</div></section>`;
  return page({ r: '/', path: '404.html', title: 'صفحه پیدا نشد', active: '', body, desc: 'صفحه پیدا نشد.' });
}

// ───────────────────────── write
const w = (p, s) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
w('index.html', home());
w('lessons.html', lessonsPage());
w('glossary.html', glossaryPage());
w('about.html', aboutPage());
w('404.html', notFound());
for (const l of LESSONS) w(`lessons/${l.slug}.html`, lessonPage(l));
const today = new Date().toISOString().slice(0, 10);
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'lessons.html', 'glossary.html', 'about.html', ...LESSONS.map((l) => `lessons/${l.slug}.html`)].map((p) => `  <url><loc>${url(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
w('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${url('sitemap.xml')}\n`);
console.log(`Built ${5 + LESSONS.length} pages + sitemap.xml, robots.txt`);
