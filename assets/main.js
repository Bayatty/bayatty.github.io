// THE BAYATT — site interactions
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

  // mobile menu
  const mb = $('.menu-btn'), nav = $('#nav');
  if (mb) mb.addEventListener('click', () => {
    const open = mb.getAttribute('aria-expanded') !== 'true';
    mb.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  });

  // copy buttons
  $$('.copy').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { return; }
    const s = $('span', b); const t = s.textContent;
    b.classList.add('ok'); s.textContent = 'کاپی شد';
    setTimeout(() => { b.classList.remove('ok'); s.textContent = t; }, 1600);
  }));

  // YouTube lite embed (loads the player only when clicked)
  $$('.yt-lite').forEach((el) => el.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(el.dataset.id)}?autoplay=1&rel=0`;
    f.title = el.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    el.replaceChildren(f);
  }, { once: true }));

  // quiz
  const quiz = $('.quiz');
  if (quiz) {
    const qs = $$('.q', quiz); let done = 0, right = 0;
    qs.forEach((q) => $$('.opt', q).forEach((o) => o.addEventListener('click', () => {
      const a = +q.dataset.a, i = +o.dataset.i;
      $$('.opt', q).forEach((x) => { x.disabled = true; if (+x.dataset.i === a) x.classList.add('right'); });
      if (i !== a) o.classList.add('wrong'); else right++;
      if (++done === qs.length) {
        const msg = right === qs.length ? 'عالی! همه را درست جواب دادی 🎉' : right ? 'خوب بود! درس را یک بارِ دیگر مرور کن.' : 'اشکالی ندارد؛ ویدیو را دوباره ببین و امتحان کن.';
        $('.score', quiz).textContent = `${fa(right)} از ${fa(qs.length)} — ${msg}`;
      }
    })));
  }

  // list filter (lessons page / glossary page)
  function filterList({ input, items, chips, empty }) {
    let cat = 'all';
    const run = () => {
      const q = (input?.value || '').trim().toLowerCase(); let n = 0;
      items.forEach((it) => {
        const ok = (cat === 'all' || it.dataset.cat === cat) && (!q || it.dataset.q.toLowerCase().includes(q));
        it.hidden = !ok; if (ok) n++;
      });
      if (empty) empty.hidden = n > 0;
    };
    input?.addEventListener('input', run);
    chips?.forEach((c) => c.addEventListener('click', () => {
      cat = c.dataset.f;
      chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
      history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
      run();
    }));
    const h = location.hash.slice(1);
    const start = chips?.find((c) => c.dataset.f === h);
    if (start) start.click(); else run();
  }
  if ($('#lgrid')) filterList({ input: $('#lsearch'), items: $$('#lgrid .card'), chips: $$('.fchip'), empty: $('#lempty') });
  if ($('#glist')) filterList({ input: $('#gsearch'), items: $$('#glist .gterm'), empty: $('#gempty') });

  // password strength (runs only in this browser — nothing is sent anywhere)
  const pw = $('#pw-input');
  if (pw) {
    const bar = $('#pw-bar'), out = $('#pw-out'), tips = $('#pw-tips');
    $('#pw-eye').addEventListener('click', (e) => {
      const show = pw.type === 'password'; pw.type = show ? 'text' : 'password';
      e.target.textContent = show ? 'پنهان' : 'نمایش';
    });
    const common = /^(123456|password|qwerty|111111|123123|abc123|iloveyou|admin|welcome|000000|1q2w3e|654321|afghanistan|kabul)/i;
    pw.addEventListener('input', () => {
      const v = pw.value, t = [];
      if (!v) { bar.style.width = 0; out.textContent = '—'; tips.innerHTML = ''; return; }
      let pool = 0;
      if (/[a-z]/.test(v)) pool += 26; else t.push('حروفِ کوچکِ انگلیسی اضافه کن');
      if (/[A-Z]/.test(v)) pool += 26; else t.push('حروفِ بزرگ (A–Z) اضافه کن');
      if (/\d/.test(v)) pool += 10; else t.push('عدد اضافه کن');
      if (/[^a-zA-Z0-9]/.test(v)) pool += 33; else t.push('یک نشانه مثلِ ! یا # اضافه کن');
      if (v.length < 12) t.push('حداقل ۱۲ حرف باشد؛ طول از همه مهم‌تر است');
      let bits = v.length * Math.log2(pool || 1);
      if (common.test(v)) { bits = Math.min(bits, 10); t.unshift('این رمز در فهرستِ رمزهای مشهور است!'); }
      if (/(.)\1{2,}/.test(v)) { bits *= 0.7; t.push('حروفِ تکراری پشتِ هم نگذار'); }
      const lv = bits < 28 ? 0 : bits < 45 ? 1 : bits < 65 ? 2 : 3;
      const L = [['خیلی ضعیف', '#ff4d6d', 15], ['ضعیف', '#fb923c', 40], ['خوب', '#fbbf24', 70], ['قوی', '#34d399', 100]][lv];
      bar.style.width = L[2] + '%'; bar.style.background = L[1];
      out.textContent = `قدرت: ${L[0]}`; out.style.color = L[1];
      tips.innerHTML = t.slice(0, 3).map((x) => `<li>${x}</li>`).join('');
    });
  }
})();

// video chapters: jump the lesson's video to a time
(() => {
  const chaps = document.querySelectorAll('.chap');
  if (!chaps.length) return;
  chaps.forEach((b) => b.addEventListener('click', () => {
    const t = +b.dataset.t;
    const box = document.querySelector('.lesson-media .player');
    const v = box.querySelector('video');
    if (v) {
      const go = () => { v.currentTime = t; v.play().catch(() => {}); };
      if (v.readyState >= 1) go(); else { v.preload = 'metadata'; v.addEventListener('loadedmetadata', go, { once: true }); v.load(); }
    } else if (box.dataset.id) {
      // YouTube: (re)load the player at that time
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(box.dataset.id)}?autoplay=1&rel=0&start=${t}`;
      f.title = box.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      box.replaceChildren(f);
    }
    chaps.forEach((x) => x.removeAttribute('aria-current'));
    b.setAttribute('aria-current', 'true');
    box.scrollIntoView({ block: 'nearest' });
  }));
})();

// ── Catchy v2: motion and small delights
(() => {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header shadow after scrolling
  const top = document.querySelector('.top');
  const onScroll = () => top && top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // typing search bar: cycles through the lesson titles
  const rot = document.querySelector('.rot');
  if (rot && !still) {
    const words = rot.dataset.words.split('|'); let w = 0, c = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      if (del) { c--; if (c <= 0) { del = false; w = (w + 1) % words.length; } }
      else { c++; if (c >= words[w].length) { del = true; rot.textContent = words[w]; return setTimeout(tick, 1900); } }
      rot.textContent = words[w].slice(0, Math.max(c, 0)) || '\u200c';
      setTimeout(tick, del ? 35 : 70);
    };
    setTimeout(tick, 2200);
  }

  // count-up stats
  const counts = $$('[data-count]');
  const countUp = (el) => {
    const n = +el.dataset.count, t0 = performance.now();
    const f = (t) => { const p = Math.min((t - t0) / 1100, 1); el.textContent = fa(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };

  // reveal sections as they scroll into view (only what starts below the fold)
  const sel = '.sec-head,.featured,.cat,.path li,.grid .card,.tool,.gloss-teaser,.cta-band,.step,.lesson-body>section,.gterm,.chapters-box';
  const io = 'IntersectionObserver' in window && !still ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  if (io) {
    $$(sel).forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const sib = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = `${(sib % 4) * 80}ms`;
      el.classList.add('rv'); io.observe(el);
    });
  }
  if (counts.length && !still) {
    const co = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } }));
    counts.forEach((el) => co.observe(el));
  }

  // glow that follows the mouse on cards
  $$('.card,.cat,.featured,.path a').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  // reading progress bar on lesson pages
  const body = document.querySelector('.lesson-body');
  if (body) {
    const bar = document.createElement('div'); bar.className = 'read-prog'; document.body.append(bar);
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`; };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  // confetti when every quiz answer is right
  const quiz = document.querySelector('.quiz');
  if (quiz && !still) {
    const qs = $$('.q', quiz);
    quiz.addEventListener('click', () => setTimeout(() => {
      if (quiz.dataset.party || !qs.every((q) => q.querySelector('.opt:disabled'))) return;
      if (qs.some((q) => q.querySelector('.opt.wrong'))) return;
      quiz.dataset.party = 1;
      const box = document.createElement('div'); box.className = 'confetti';
      const cols = ['#ffc903', '#ffe066', '#d9dadc', '#ffffff', '#ff3355'];
      for (let i = 0; i < 90; i++) {
        const p = document.createElement('i');
        p.style.left = `${Math.random() * 100}%`; p.style.background = cols[i % cols.length];
        p.style.setProperty('--dx', `${(Math.random() - .5) * 240}px`); p.style.setProperty('--r', `${Math.random() * 900 - 450}deg`);
        p.style.animationDuration = `${1.8 + Math.random() * 1.6}s`; p.style.animationDelay = `${Math.random() * .4}s`;
        box.append(p);
      }
      document.body.append(box); setTimeout(() => box.remove(), 4200);
    }, 50));
  }
})();
