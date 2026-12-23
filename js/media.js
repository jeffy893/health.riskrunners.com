/* Floating Media panel: slide deck, short video, podcast.
   Docks to the right and pushes the page over (never overlaps content).
   Opens once per visit, then collapses to a "Media" tab that reopens it. */
(function () {
  'use strict';
  var M = {
    "video": "How_Averages_Hide_Healthcare_Bias.mp4",
    "videoTitle": "How Averages Hide Healthcare Bias",
    "audio": "Why_You_Wait_So_Long_for_Healthcare.m4a",
    "audioSeconds": 1308,
    "audioLength": "21:48",
    "audioTitle": "Why You Wait So Long for Healthcare",
    "slides": "Mathematics_of_the_Moral_Queue.pdf",
    "slideCount": 17,
    "slidesTitle": "Mathematics of the Moral Queue: slide deck"
  };
  var KEY = 'rr-media-seen';
  var W = 380, TAB = 36, SHEET = '52vh';

  var css = [
    ':root{--rr-w:' + W + 'px;--rr-tab:' + TAB + 'px}',
    '#rr-media{touch-action:manipulation;position:fixed;z-index:60;background:#fff;color:#1b1f27;font:14px/1.45 system-ui,sans-serif;box-shadow:0 0 18px rgba(0,0,0,.18);display:flex;flex-direction:column;transition:transform .3s ease,visibility .3s;top:0;right:0;bottom:0;width:var(--rr-w);border-left:3px solid var(--accent,#8a1c2b)}',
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
    '#rr-media audio{display:none}',
    '#rr-media .rr-pod{background:#f6f4ef;border:1px solid #d9dde3;border-radius:12px;padding:1rem .9rem .9rem}',
    '#rr-media .rr-pod button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;cursor:pointer;margin:0;padding:0;font:inherit}',
    '#rr-media .rr-seek{-webkit-appearance:none;appearance:none;width:100%;height:28px;margin:0;padding:0;border:0;background:transparent;cursor:pointer;touch-action:none}',
    '#rr-media .rr-seek::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(to right,var(--accent,#8a1c2b) var(--p,0%),#d3d7dd var(--p,0%))}',
    '#rr-media .rr-seek::-moz-range-track{height:8px;border-radius:4px;background:#d3d7dd}',
    '#rr-media .rr-seek::-moz-range-progress{height:8px;border-radius:4px;background:var(--accent,#8a1c2b)}',
    '#rr-media .rr-seek::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-8px;border-radius:50%;background:var(--accent,#8a1c2b);border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}',
    '#rr-media .rr-seek::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--accent,#8a1c2b);border:3px solid #fff}',
    '#rr-media .rr-time{display:flex;justify-content:space-between;font:600 .85rem system-ui,sans-serif;color:#5b6472;font-variant-numeric:tabular-nums;margin:.15rem 0 .6rem}',
    '#rr-media .rr-ctl{display:flex;align-items:center;justify-content:center;gap:1.4rem}',
    '#rr-media .rr-play{width:76px;height:76px;border-radius:50%;border:0;background:var(--accent,#8a1c2b);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.25)}',
    '#rr-media .rr-play:active{filter:brightness(.85)}',
    '#rr-media .rr-play svg{width:40px;height:40px}',
    '#rr-media .rr-play .rr-i-pause,#rr-media .rr-play.on .rr-i-play{display:none}',
    '#rr-media .rr-play.on .rr-i-pause{display:inline}',
    '#rr-media .rr-back,#rr-media .rr-fwd{position:relative;width:60px;height:60px;border-radius:50%;border:1px solid #bfc5ce;background:#fff;color:#1b1f27;display:flex;align-items:center;justify-content:center}',
    '#rr-media .rr-back:active,#rr-media .rr-fwd:active{background:#efece4}',
    '#rr-media .rr-back svg,#rr-media .rr-fwd svg{width:40px;height:40px}',
    '#rr-media .rr-back b,#rr-media .rr-fwd b{position:absolute;font:700 .68rem system-ui,sans-serif;top:50%;left:50%;transform:translate(-50%,-42%)}',
    '#rr-media .rr-rate{display:block;margin:.8rem auto 0!important;min-width:64px;height:40px;padding:0 .8rem!important;border-radius:20px;border:1px solid #bfc5ce;background:#fff;font:700 .9rem system-ui,sans-serif!important;color:#1b1f27}',
    '#rr-media .rr-pod.rr-wait .rr-play{opacity:.7}',
    '#rr-media .rr-deck img{width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;display:block;border:1px solid #d9dde3;border-radius:4px;background:#f2efe8;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}',
    '#rr-media .rr-nav{display:flex;align-items:center;gap:.6rem;margin-top:.6rem}',
    '#rr-media .rr-nav button{flex:1 1 0;height:56px;margin:0;padding:0;border:1px solid #bfc5ce;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;line-height:1;cursor:pointer;color:#1b1f27}',
    '#rr-media .rr-nav button:disabled{opacity:.35;cursor:default}',
    '#rr-media .rr-nav button:active:not(:disabled){background:#efece4}',
    '#rr-media .rr-nav svg{width:30px;height:30px;pointer-events:none}',
    '#rr-media .rr-count{flex:none;min-width:4.6em;text-align:center;font:700 .9rem system-ui,sans-serif;color:#1b1f27;font-variant-numeric:tabular-nums}',
    '#rr-media .rr-deck.rr-loading img{opacity:.55}',
    /* on top of a slide: buttons become tall side strips, counter a dark pill */
    '#rr-media .rr-over .rr-nav{position:absolute;inset:0;margin:0;pointer-events:none;display:block}',
    '#rr-media .rr-over .rr-nav button{position:absolute;top:50%;transform:translateY(-50%);width:72px;height:min(200px,60%);pointer-events:auto;background:rgba(0,0,0,.5);color:#fff;border:1px solid rgba(255,255,255,.4)}',
    '#rr-media .rr-over .rr-nav button:active:not(:disabled){background:rgba(0,0,0,.75)}',
    '#rr-media .rr-over .rr-nav button:disabled{opacity:.25}',
    '#rr-media .rr-over .rr-prev{left:calc(env(safe-area-inset-left) + .5rem)}',
    '#rr-media .rr-over .rr-next{right:calc(env(safe-area-inset-right) + .5rem)}',
    '#rr-media .rr-over .rr-count{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + .6rem);transform:translateX(-50%);min-width:0;padding:.3rem .8rem;border-radius:999px;background:rgba(0,0,0,.7);color:#fff}',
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
    '#rr-media .rr-hb{display:flex;align-items:center;gap:.2rem}',
    '#rr-media .rr-fs{border:0;background:none;cursor:pointer;color:#5b6472;padding:.3rem .45rem;width:auto;margin:0;line-height:0}',
    '#rr-media .rr-fs[hidden]{display:none}',
    '#rr-media .rr-deck{position:relative}',
    /* phone turned sideways: the open panel fills the browser window */
    '@media (orientation:landscape) and (max-height:500px) and (pointer:coarse){',
    'html.rr-open{padding:0!important;overflow:hidden}',
    '#rr-media{top:0;left:0;right:0;bottom:0;width:auto;height:auto;border:0;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}',
    '#rr-media[data-open="false"]{transform:translateY(100%)}',
    '#rr-media header{padding:.25rem .8rem}',
    '#rr-media .rr-tabs button{padding:.35rem .3rem}',
    '#rr-media .rr-body{padding:.3rem .5rem}',
    '#rr-media .rr-body h3,#rr-media .rr-body .rr-links{display:none}',
    '#rr-media video{width:100%;height:calc(100vh - 82px);height:calc(100dvh - 82px);max-height:none;object-fit:contain}',
    '#rr-media .rr-deck img{height:calc(100vh - 82px);height:calc(100dvh - 82px);aspect-ratio:auto}',
    '#rr-media .rr-pod{max-width:560px;margin:.6rem auto 0}',
    '#rr-media-tab{bottom:auto;top:50%;right:0;transform:translateY(-50%);padding:.9rem 0;width:var(--rr-tab);border-radius:6px 0 0 6px;writing-mode:vertical-rl}',
    '}',
    /* expanded: edge to edge */
    'html.rr-full{overflow:hidden}',
    'html.rr-full,html.rr-full body{background:#000!important}',
    'html.rr-full body>*:not(#rr-media){visibility:hidden!important}',
    '#rr-media.rr-full{top:0;left:0;right:0;bottom:0;width:auto;min-width:100vw;height:100%;height:100dvh;max-width:none;z-index:2147483000;border:0;padding:0;background:#000;transform:none;visibility:visible;box-shadow:none}',
    '#rr-media.rr-full header{position:absolute;top:0;right:0;z-index:2;background:none;border:0;padding:calc(env(safe-area-inset-top) + .4rem) calc(env(safe-area-inset-right) + .4rem) .4rem .4rem}',
    '#rr-media.rr-full header b,#rr-media.rr-full .rr-tabs,#rr-media.rr-full h3,#rr-media.rr-full .rr-links{display:none}',
    '#rr-media.rr-full .rr-fs,#rr-media.rr-full .rr-x{color:#fff;background:rgba(0,0,0,.45);border-radius:50%;width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center}',
    '#rr-media.rr-full .rr-body{padding:0;overflow:hidden;display:flex}',
    '#rr-media.rr-full .rr-body>section.on{display:flex;flex:1;align-items:center;justify-content:center;height:100%}',
    '#rr-media.rr-full .rr-deck{width:100%;height:100%}',
    '#rr-media.rr-full video,#rr-media.rr-full .rr-deck img{width:100%;height:100%;max-height:none;border:0;border-radius:0;background:#000;object-fit:contain;aspect-ratio:auto}',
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
    '<header><b>Media</b><span class="rr-hb">' +
    '<button class="rr-fs" type="button" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M1 6V1h5M10 1h5v5M15 10v5h-5M6 15H1v-5"/></svg></button>' +
    '<button class="rr-x" type="button" aria-label="Collapse media panel">&times;</button></span></header>' +
    '<div class="rr-tabs" role="tablist">' +
    '<button type="button" role="tab" data-t="video" aria-selected="true">Video</button>' +
    '<button type="button" role="tab" data-t="audio" aria-selected="false">Podcast</button>' +
    '<button type="button" role="tab" data-t="slides" aria-selected="false">Slides</button></div>' +
    '<div class="rr-body">' +
    '<section data-p="video" class="on"><h3>' + M.videoTitle + '</h3><video controls preload="none" playsinline poster="media/poster.jpg" src="' + enc(M.video) + '"></video>' +
    '<p class="rr-links"><a href="' + enc(M.video) + '" download>Download video</a></p></section>' +
    '<section data-p="audio"><h3>' + M.audioTitle + '</h3><audio preload="none" src="' + enc(M.audio) + '"></audio>' +
    '<div class="rr-pod">' +
    '<input class="rr-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek">' +
    '<div class="rr-time"><span class="rr-now">0:00</span><span class="rr-dur">' + (M.audioLength || '') + '</span></div>' +
    '<div class="rr-ctl">' +
    '<button type="button" class="rr-back" aria-label="Back 15 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg><b>15</b></button>' +
    '<button type="button" class="rr-play" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="rr-i-play" fill="currentColor" d="M8 5v14l11-7z"/><path class="rr-i-pause" fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>' +
    '<button type="button" class="rr-fwd" aria-label="Forward 30 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4"/></svg><b>30</b></button>' +
    '</div><button type="button" class="rr-rate" aria-label="Playback speed">1×</button></div>' +
    '<p class="rr-links"><a href="' + enc(M.audio) + '" download>Download podcast</a></p></section>' +
    '<section data-p="slides"><h3>' + M.slidesTitle + '</h3>' +
    '<div class="rr-deck"><img alt="" decoding="async">' +
    '<div class="rr-nav"><button type="button" class="rr-prev" aria-label="Previous slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M15 4l-8 8 8 8"/></svg></button>' +
    '<span class="rr-count" aria-live="polite"></span>' +
    '<button type="button" class="rr-next" aria-label="Next slide"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M9 4l8 8-8 8"/></svg></button></div></div>' +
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
  var curTab = 'video';
  function show(t) {
    curTab = t;
    Array.prototype.forEach.call(panel.querySelectorAll('.rr-tabs button'), function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-t') === t);
    });
    Array.prototype.forEach.call(panel.querySelectorAll('.rr-body>section'), function (s) {
      s.classList.toggle('on', s.getAttribute('data-p') === t);
    });
    root.classList.toggle('rr-wide', t === 'slides');
    panel.querySelector('.rr-fs').hidden = t === 'audio';
    if (t === 'slides' && !img.getAttribute('src')) go(0); // load slides only when asked for
  }

  // Slide viewer: one image per slide; buttons, arrow keys and swipe.
  var deck = panel.querySelector('.rr-deck'), img = deck.querySelector('img'), cur = 0;
  var prev = deck.querySelector('.rr-prev'), next = deck.querySelector('.rr-next'), count = deck.querySelector('.rr-count');
  function src(i) { return 'media/slides/' + (i < 9 ? '0' : '') + (i + 1) + '.jpg'; }
  var cache = [], warmed = false;
  function load(i) {
    if (!cache[i]) { cache[i] = new Image(); cache[i].decoding = 'async'; cache[i].src = src(i); }
    return cache[i];
  }
  function ready(im) { return im.complete && im.naturalWidth > 0; }
  function paint() {
    var im = load(cur), want = cur;
    if (ready(im)) { img.src = im.src; deck.classList.remove('rr-loading'); return; }
    deck.classList.add('rr-loading');
    im.addEventListener('load', function () { if (cur === want) paint(); }, { once: true });
    im.addEventListener('error', function () { if (cur === want) { cache[want] = null; deck.classList.remove('rr-loading'); } }, { once: true });
  }
  function warm(i) { // fetch the remaining slides one after another
    if (i >= M.slideCount) return;
    var im = load(i);
    if (ready(im)) warm(i + 1);
    else { im.addEventListener('load', function () { warm(i + 1); }, { once: true }); im.addEventListener('error', function () { warm(i + 1); }, { once: true }); }
  }
  function go(i) {
    cur = Math.max(0, Math.min(M.slideCount - 1, i));
    img.alt = M.slidesTitle + ', slide ' + (cur + 1) + ' of ' + M.slideCount;
    count.textContent = (cur + 1) + ' / ' + M.slideCount;
    prev.disabled = cur === 0;
    next.disabled = cur === M.slideCount - 1;
    load(Math.min(cur + 1, M.slideCount - 1)); // next one first
    paint();
    if (!warmed) { warmed = true; load(cur).addEventListener('load', function () { warm(0); }, { once: true }); if (ready(load(cur))) warm(0); }
  }
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (curTab !== 'slides' || !(isFull() || deck.contains(document.activeElement))) return;
    if (e.key === 'ArrowLeft') go(cur - 1);
    if (e.key === 'ArrowRight') go(cur + 1);
  });
  var side = window.matchMedia('(orientation:landscape) and (max-height:500px) and (pointer:coarse)');
  function overlay() { deck.classList.toggle('rr-over', panel.classList.contains('rr-full') || side.matches); }
  if (side.addEventListener) side.addEventListener('change', overlay); else if (side.addListener) side.addListener(overlay);
  overlay();
  var x0 = null;
  img.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
  });
  // Podcast player: large custom controls over a hidden <audio>.
  var au = panel.querySelector('audio'), pod = panel.querySelector('.rr-pod');
  var pPlay = pod.querySelector('.rr-play'), pSeek = pod.querySelector('.rr-seek');
  var pNow = pod.querySelector('.rr-now'), pDur = pod.querySelector('.rr-dur'), pRate = pod.querySelector('.rr-rate');
  var RATES = [1, 1.25, 1.5, 1.75, 2, 0.75], ri = 0, dragging = false;
  function hms(t) {
    t = Math.max(0, Math.floor(t || 0));
    var h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, sec = t % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }
  function dur() { return isFinite(au.duration) && au.duration > 0 ? au.duration : (M.audioSeconds || 0); }
  function tick() {
    var d = dur(), p = d ? au.currentTime / d : 0;
    if (!dragging) pSeek.value = Math.round(p * 1000);
    pSeek.style.setProperty('--p', (pSeek.value / 10) + '%');
    pNow.textContent = hms(dragging && d ? pSeek.value / 1000 * d : au.currentTime);
    if (d) pDur.textContent = hms(d);
  }
  function state() {
    var on = !au.paused && !au.ended;
    pPlay.classList.toggle('on', on);
    pPlay.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }
  function jump(dt) {
    var d = dur();
    au.currentTime = Math.max(0, Math.min(d ? d - 0.5 : Infinity, au.currentTime + dt));
    tick();
  }
  pPlay.addEventListener('click', function () {
    if (au.paused || au.ended) { var r = au.play(); if (r && r.catch) r.catch(function () {}); } else au.pause();
  });
  pod.querySelector('.rr-back').addEventListener('click', function () { jump(-15); });
  pod.querySelector('.rr-fwd').addEventListener('click', function () { jump(30); });
  pRate.addEventListener('click', function () {
    ri = (ri + 1) % RATES.length;
    au.playbackRate = RATES[ri];
    pRate.textContent = RATES[ri] + '×';
  });
  pSeek.addEventListener('input', function () { dragging = true; tick(); });
  pSeek.addEventListener('change', function () {
    var d = dur();
    if (d) au.currentTime = pSeek.value / 1000 * d;
    dragging = false; tick();
  });
  ['play', 'pause', 'ended'].forEach(function (ev) { au.addEventListener(ev, state); });
  ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked'].forEach(function (ev) { au.addEventListener(ev, tick); });
  au.addEventListener('waiting', function () { pod.classList.add('rr-wait'); });
  au.addEventListener('playing', function () { pod.classList.remove('rr-wait'); });
  au.addEventListener('ratechange', function () { au.playbackRate = RATES[ri]; });

  // Expand: real full screen where the browser allows it. iPhone Safari only
  // allows it for video (native player); elsewhere fill the screen with CSS.
  var fsBtn = panel.querySelector('.rr-fs'), vid = panel.querySelector('video');
  var vp = document.querySelector('meta[name="viewport"]'), vp0 = vp && vp.getAttribute('content');
  var canFS = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function isFull() { return panel.classList.contains('rr-full'); }
  function markFull(on) {
    panel.classList.toggle('rr-full', on);
    overlay();
    root.classList.toggle('rr-full', on);
    if (vp) vp.setAttribute('content', on ? vp0 + ', viewport-fit=cover' : vp0);
    fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    fsBtn.title = fsBtn.getAttribute('aria-label');
  }
  function enterFull() {
    if (canFS) {
      var r = panel.requestFullscreen ? panel.requestFullscreen() : panel.webkitRequestFullscreen();
      markFull(true);
      if (r && r.catch) r.catch(function () {});
    } else if (curTab === 'video' && vid.webkitEnterFullscreen) {
      vid.webkitEnterFullscreen();
    } else {
      markFull(true);
    }
  }
  function exitFull() {
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    markFull(false);
  }
  fsBtn.addEventListener('click', function () { isFull() ? exitFull() : enterFull(); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (!fsEl() && isFull()) markFull(false); });
  });
  panel.querySelector('.rr-tabs').addEventListener('click', function (e) {
    var t = e.target.getAttribute && e.target.getAttribute('data-t');
    if (t) show(t);
  });
  panel.querySelector('.rr-x').addEventListener('click', function () { if (isFull()) exitFull(); else set(false, true); });
  tab.addEventListener('click', function () { set(true, true); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (isFull()) exitFull();
    else if (panel.getAttribute('data-open') === 'true' && panel.contains(document.activeElement)) set(false, true);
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
    idle = setTimeout(function () { if (!used && !playing()) set(false, false); }, 3000);
  }
})();
