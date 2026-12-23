/* Floating Media panel: slide deck, short video, podcast.
   Docks to the right and pushes the page over (never overlaps content).
   Opens once per visit, then collapses to a "Media" tab that reopens it. */
(function () {
  'use strict';
  var M = {
    "video": "How_Averages_Hide_Healthcare_Bias.mp4",
    "videoTitle": "How Averages Hide Healthcare Bias",
    "audio": "Why_You_Wait_So_Long_for_Healthcare.m4a",
    "audioTitle": "Why You Wait So Long for Healthcare",
    "slides": "Mathematics_of_the_Moral_Queue.pdf",
    "slideCount": 17,
    "slidesTitle": "Mathematics of the Moral Queue: slide deck"
  };
  var KEY = 'rr-media-seen';
  var W = 380, TAB = 36, SHEET = '52vh';

  var css = [
    ':root{--rr-w:' + W + 'px;--rr-tab:' + TAB + 'px}',
    '#rr-media{position:fixed;z-index:60;background:#fff;color:#1b1f27;font:14px/1.45 system-ui,sans-serif;box-shadow:0 0 18px rgba(0,0,0,.18);display:flex;flex-direction:column;transition:transform .3s ease,visibility .3s;top:0;right:0;bottom:0;width:var(--rr-w);border-left:3px solid var(--accent,#8a1c2b)}',
    '#rr-media[data-open="false"]{transform:translateX(100%);visibility:hidden}',
    '#rr-media header{display:flex;align-items:center;justify-content:space-between;padding:.6rem .8rem;border-bottom:1px solid #d9dde3;background:#efece4}',
    '#rr-media header b{font-size:.95rem}',
    '#rr-media .rr-x{border:0;background:none;font-size:1.3rem;line-height:1;cursor:pointer;color:#5b6472;padding:.1rem .4rem;width:auto;margin:0}',
    '#rr-media .rr-tabs{display:flex;border-bottom:1px solid #d9dde3}',
    '#rr-media .rr-tabs button{flex:1;border:0;background:none;padding:.55rem .3rem;font:600 .82rem system-ui,sans-serif;color:#5b6472;cursor:pointer;border-bottom:3px solid transparent}',
    '#rr-media .rr-tabs button[aria-selected="true"]{color:var(--accent,#8a1c2b);border-bottom-color:var(--accent,#8a1c2b)}',
    '#rr-media .rr-body{flex:1;min-height:0;overflow:auto;padding:.8rem}',
    '#rr-media .rr-body>section{display:none;height:100%}',
    '#rr-media .rr-body>section.on{display:block}',
    '#rr-media h3{margin:0 0 .5rem;font:600 .95rem system-ui,sans-serif;color:#1f4e79;border:0}',
    '#rr-media video{width:100%;max-height:calc(100vh - 230px);background:#000;border-radius:4px;display:block}',
    '#rr-media audio{width:100%;display:block}',
    '#rr-media .rr-deck img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;display:block;border:1px solid #d9dde3;border-radius:4px;background:#f2efe8;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:pointer}',
    '#rr-media .rr-nav{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-top:.5rem}',
    '#rr-media .rr-nav button{width:44px;height:36px;margin:0;padding:0;border:1px solid #bfc5ce;border-radius:4px;background:#fff;font-size:1.4rem;line-height:1;cursor:pointer;color:#1b1f27}',
    '#rr-media .rr-nav button:disabled{opacity:.35;cursor:default}',
    '#rr-media .rr-count{font:600 .82rem system-ui,sans-serif;color:#5b6472;font-variant-numeric:tabular-nums}',
    '#rr-media .rr-links{margin:.5rem 0 0;font-size:.82rem}',
    '#rr-media .rr-links a{color:var(--accent,#8a1c2b);font-weight:600}',
    '#rr-media-tab{position:fixed;z-index:60;right:0;top:50%;transform:translateY(-50%);width:var(--rr-tab);padding:.9rem 0;border:0;border-radius:6px 0 0 6px;background:var(--accent,#8a1c2b);color:#fff;font:700 .85rem system-ui,sans-serif;letter-spacing:.08em;cursor:pointer;writing-mode:vertical-rl;box-shadow:-2px 0 8px rgba(0,0,0,.2)}',
    '#rr-media-tab:hover{filter:brightness(1.12)}',
    '#rr-media-tab[hidden]{display:none}',
    '#rr-media button:focus-visible,#rr-media-tab:focus-visible{outline:3px solid #2fb8a0;outline-offset:1px}',
    /* push layout: reserve space so nothing is covered */
    '@media (min-width:900px){:root.rr-wide{--rr-w:600px}html{transition:padding-right .3s ease}html.rr-open{padding-right:var(--rr-w)}html.rr-shut{padding-right:var(--rr-tab)}}',
    '@media (max-width:899px){',
    '#rr-media{top:auto;left:0;width:auto;height:' + SHEET + ';border-left:0;border-top:3px solid var(--accent,#8a1c2b)}',
    '#rr-media[data-open="false"]{transform:translateY(100%)}',
    '#rr-media video{max-height:calc(' + SHEET + ' - 150px)}',
    '#rr-media-tab{top:auto;bottom:0;right:.8rem;transform:none;width:auto;padding:.45rem 1rem;border-radius:6px 6px 0 0;writing-mode:horizontal-tb}',
    'html{transition:padding-bottom .3s ease}html.rr-open{padding-bottom:' + SHEET + '}html.rr-shut{padding-bottom:36px}}',
    '@media (prefers-reduced-motion:reduce){#rr-media,html{transition:none!important}}'
  ].join('\n');

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    return e;
  }
  var enc = function (f) { return 'media/' + encodeURIComponent(f); };

  var panel = el('aside', { id: 'rr-media', role: 'complementary', 'aria-label': 'Media', 'data-open': 'false' });
  panel.innerHTML =
    '<header><b>Media</b><button class="rr-x" type="button" aria-label="Collapse media panel">&times;</button></header>' +
    '<div class="rr-tabs" role="tablist">' +
    '<button type="button" role="tab" data-t="video" aria-selected="true">Video</button>' +
    '<button type="button" role="tab" data-t="audio" aria-selected="false">Podcast</button>' +
    '<button type="button" role="tab" data-t="slides" aria-selected="false">Slides</button></div>' +
    '<div class="rr-body">' +
    '<section data-p="video" class="on"><h3>' + M.videoTitle + '</h3><video controls preload="none" playsinline src="' + enc(M.video) + '"></video>' +
    '<p class="rr-links"><a href="' + enc(M.video) + '" download>Download video</a></p></section>' +
    '<section data-p="audio"><h3>' + M.audioTitle + '</h3><audio controls preload="none" src="' + enc(M.audio) + '"></audio>' +
    '<p class="rr-links"><a href="' + enc(M.audio) + '" download>Download podcast</a></p></section>' +
    '<section data-p="slides"><h3>' + M.slidesTitle + '</h3>' +
    '<div class="rr-deck"><img alt="" decoding="async">' +
    '<div class="rr-nav"><button type="button" class="rr-prev" aria-label="Previous slide">&#8249;</button>' +
    '<span class="rr-count" aria-live="polite"></span>' +
    '<button type="button" class="rr-next" aria-label="Next slide">&#8250;</button></div></div>' +
    '<p class="rr-links"><a href="' + enc(M.slides) + '" target="_blank" rel="noopener">Download slide deck (PDF)</a></p></section>' +
    '</div>';

  var tab = el('button', { id: 'rr-media-tab', type: 'button', 'aria-controls': 'rr-media', 'aria-expanded': 'false' }, 'Media');
  document.body.appendChild(panel);
  document.body.appendChild(tab);

  var root = document.documentElement, idle = null;
  function playing() {
    return Array.prototype.some.call(panel.querySelectorAll('video,audio'), function (m) { return !m.paused && !m.ended; });
  }
  function set(open, focus) {
    clearTimeout(idle);
    panel.setAttribute('data-open', open);
    tab.hidden = open;
    tab.setAttribute('aria-expanded', open);
    root.classList.toggle('rr-open', open);
    root.classList.toggle('rr-shut', !open);
    if (focus) (open ? panel.querySelector('.rr-x') : tab).focus({ preventScroll: true });
  }
  function show(t) {
    Array.prototype.forEach.call(panel.querySelectorAll('.rr-tabs button'), function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-t') === t);
    });
    Array.prototype.forEach.call(panel.querySelectorAll('.rr-body>section'), function (s) {
      s.classList.toggle('on', s.getAttribute('data-p') === t);
    });
    root.classList.toggle('rr-wide', t === 'slides');
    if (t === 'slides' && !img.getAttribute('src')) go(0); // load slides only when asked for
  }

  // Slide viewer: one image per slide; buttons, arrow keys, tap and swipe.
  var deck = panel.querySelector('.rr-deck'), img = deck.querySelector('img'), cur = 0;
  var prev = deck.querySelector('.rr-prev'), next = deck.querySelector('.rr-next'), count = deck.querySelector('.rr-count');
  function src(i) { return 'media/slides/' + (i < 9 ? '0' : '') + (i + 1) + '.jpg'; }
  function go(i) {
    cur = Math.max(0, Math.min(M.slideCount - 1, i));
    img.src = src(cur);
    img.alt = M.slidesTitle + ', slide ' + (cur + 1) + ' of ' + M.slideCount;
    count.textContent = (cur + 1) + ' / ' + M.slideCount;
    prev.disabled = cur === 0;
    next.disabled = cur === M.slideCount - 1;
    if (cur + 1 < M.slideCount) new Image().src = src(cur + 1); // preload next
  }
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  deck.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(cur - 1);
    if (e.key === 'ArrowRight') go(cur + 1);
  });
  var x0 = null, swiped = false;
  img.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; swiped = false; }, { passive: true });
  img.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { swiped = true; go(cur + (dx < 0 ? 1 : -1)); }
  });
  img.addEventListener('click', function () { if (!swiped) go(cur + 1); swiped = false; });
  panel.querySelector('.rr-tabs').addEventListener('click', function (e) {
    var t = e.target.getAttribute && e.target.getAttribute('data-t');
    if (t) show(t);
  });
  panel.querySelector('.rr-x').addEventListener('click', function () { set(false, true); });
  tab.addEventListener('click', function () { set(true, true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.getAttribute('data-open') === 'true' && panel.contains(document.activeElement)) set(false, true);
  });

  // First entry in a visit: open, then collapse on its own unless the visitor is using it.
  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; sessionStorage.setItem(KEY, '1'); } catch (e) {}
  set(!seen, false);
  if (!seen) {
    var used = false;
    var touch = function () { used = true; clearTimeout(idle); };
    panel.addEventListener('pointerdown', touch);
    panel.addEventListener('focusin', touch);
    idle = setTimeout(function () { if (!used && !playing()) set(false, false); }, 9000);
  }
})();
