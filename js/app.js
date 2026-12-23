/**
 * Alex SS — Video Editor Portfolio Engine
 * Zero external dependencies, classic script (compatible with http(s):// and file://).
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'portfolio_lang';
  var THEME_STORAGE_KEY = 'portfolio_theme';
  var SUPPORTED_LANGS = ['en', 'ru'];
  var SUPPORTED_THEMES = ['system', 'dark', 'light'];
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // ---------------------------------------------------------------------------
  // Pure URL Validation & Video Source Parser
  // ---------------------------------------------------------------------------

  function isSafeUrl(url, allowMediaData) {
    if (typeof url !== 'string') return false;
    var trimmed = url.trim();
    if (!trimmed) return false;
    if (trimmed.charAt(0) === '#' || trimmed.charAt(0) === '/' || trimmed.charAt(0) === '.') {
      return true;
    }
    var lower = trimmed.toLowerCase();
    if (lower.indexOf('javascript:') === 0 || lower.indexOf('vbscript:') === 0) {
      return false;
    }
    if (lower.indexOf('data:') === 0) {
      if (!allowMediaData) return false;
      return lower.indexOf('data:video/') === 0 || lower.indexOf('data:image/') === 0;
    }
    return true;
  }

  function buildYouTubeEmbedUrl(videoId, autoplay, startSeconds) {
    var encodedId = encodeURIComponent(videoId);
    var params = [
      'rel=0',
      'modestbranding=1',
      'playsinline=1',
      'enablejsapi=1'
    ];
    if (autoplay) params.push('autoplay=1');
    if (startSeconds && startSeconds > 0.5) {
      params.push('start=' + Math.floor(startSeconds));
    }
    try {
      if (global.location && /^https?:$/i.test(global.location.protocol) && global.location.origin) {
        params.push('origin=' + encodeURIComponent(global.location.origin));
      }
    } catch (_err) {}
    return 'https://www.youtube-nocookie.com/embed/' + encodedId + '?' + params.join('&');
  }

  function buildYouTubeDescriptor(src, videoId, isShorts) {
    var encodedId = encodeURIComponent(videoId);
    return {
      type: 'youtube',
      src: src,
      watchUrl: 'https://www.youtube.com/watch?v=' + encodedId,
      id: videoId,
      isShorts: Boolean(isShorts),
      embedUrl: buildYouTubeEmbedUrl(videoId, false, 0),
      autoplayEmbedUrl: buildYouTubeEmbedUrl(videoId, true, 0),
      autoPoster: 'https://i.ytimg.com/vi/' + encodedId + '/hqdefault.jpg'
    };
  }

  function parseVideoSource(rawSrc) {
    var emptyResult = {
      type: 'empty',
      src: '',
      watchUrl: '',
      id: null,
      isShorts: false,
      embedUrl: null,
      autoplayEmbedUrl: null,
      autoPoster: null
    };

    if (typeof rawSrc !== 'string') return emptyResult;
    var src = rawSrc.trim();
    if (!src || !isSafeUrl(src, true)) return emptyResult;

    if (/^(?:blob:|data:video\/)/i.test(src)) {
      return {
        type: 'direct',
        src: src,
        watchUrl: src,
        id: null,
        isShorts: false,
        embedUrl: null,
        autoplayEmbedUrl: null,
        autoPoster: null
      };
    }

    var candidateUrl = src;
    if (/^(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com|player\.vimeo\.com)\//i.test(src)) {
      candidateUrl = 'https://' + src;
    }

    if (/^https?:\/\//i.test(candidateUrl)) {
      try {
        var parsedUrl = new URL(candidateUrl);
        var host = parsedUrl.hostname.toLowerCase().replace(/^(?:www\.|m\.|music\.)/, '');
        var segments = parsedUrl.pathname.split('/').filter(Boolean);

        if (host === 'youtu.be' && segments.length >= 1) {
          var shortId = segments[0];
          if (/^[A-Za-z0-9_-]{3,32}$/.test(shortId)) {
            return buildYouTubeDescriptor(src, shortId, false);
          }
        }

        if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
          var ytId = null;
          var isShorts = false;
          if (segments[0] === 'watch') {
            ytId = parsedUrl.searchParams.get('v');
          } else if (
            segments.length >= 2 &&
            (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live' || segments[0] === 'v')
          ) {
            ytId = segments[1];
            isShorts = segments[0] === 'shorts';
          }
          if (ytId && /^[A-Za-z0-9_-]{3,32}$/.test(ytId)) {
            return buildYouTubeDescriptor(src, ytId, isShorts);
          }
        }

        if (host === 'vimeo.com' || host === 'player.vimeo.com') {
          var vimeoId = null;
          var privacyHash = parsedUrl.searchParams.get('h') || null;
          for (var i = 0; i < segments.length; i++) {
            if (/^\d{4,15}$/.test(segments[i])) {
              vimeoId = segments[i];
              if (!privacyHash && segments[i + 1] && /^[A-Za-z0-9]{6,20}$/.test(segments[i + 1])) {
                privacyHash = segments[i + 1];
              }
              break;
            }
          }
          if (vimeoId) {
            var hParam = privacyHash ? 'h=' + encodeURIComponent(privacyHash) + '&' : '';
            return {
              type: 'vimeo',
              src: src,
              watchUrl: candidateUrl,
              id: vimeoId,
              isShorts: false,
              embedUrl: 'https://player.vimeo.com/video/' + encodeURIComponent(vimeoId) + '?' + hParam + 'dnt=1&title=0&byline=0&portrait=0',
              autoplayEmbedUrl: 'https://player.vimeo.com/video/' + encodeURIComponent(vimeoId) + '?' + hParam + 'autoplay=1&dnt=1&title=0&byline=0&portrait=0',
              autoPoster: null
            };
          }
        }
      } catch (_err) {}
    }

    if (/\.(?:mp4|webm|mov|m4v|ogv|ogg)(?:[?#].*)?$/i.test(src)) {
      return {
        type: 'direct',
        src: src,
        watchUrl: src,
        id: null,
        isShorts: false,
        embedUrl: null,
        autoplayEmbedUrl: null,
        autoPoster: null
      };
    }

    return {
      type: 'unknown',
      src: src,
      watchUrl: src,
      id: null,
      isShorts: false,
      embedUrl: null,
      autoplayEmbedUrl: null,
      autoPoster: null
    };
  }

  global.PortfolioVideoUtils = { parseVideoSource: parseVideoSource };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseVideoSource: parseVideoSource };
  }

  if (typeof document === 'undefined') return;

  // ---------------------------------------------------------------------------
  // Runtime State & Utilities
  // ---------------------------------------------------------------------------

  var currentLang = 'en';
  var currentThemePref = 'system';
  var initialized = false;
  var copyResetTimer = null;
  var selectedTierId = null;
  var selectedTierCustomText = '';
  var lastFocusedBeforeLightbox = null;
  var lightboxSourceEl = null;
  var lightboxRatio = '16:9';
  var lightboxClosingTimer = null;
  var lightboxReparentedVideo = null;
  var lightboxSourcePlaceholder = null;
  var lightboxYtPlayer = null;
  var lightboxParsed = null;
  var lightboxTitleText = '';
  var lightboxPosterUrl = '';
  var ytApiPromise = null;
  var slotYtPlayers = new WeakMap();
  var syncScrollTelemetryFn = null;
  var reducedMotionListeners = [];

  function getConfig() {
    return global.PORTFOLIO_CONFIG || null;
  }

  function clamp(val, min, max) {
    return val < min ? min : (val > max ? max : val);
  }

  function normalizeLang(lang, fallback) {
    if (typeof lang === 'string') {
      var lower = lang.toLowerCase();
      if (SUPPORTED_LANGS.indexOf(lower) !== -1) return lower;
    }
    return SUPPORTED_LANGS.indexOf(fallback) !== -1 ? fallback : 'en';
  }

  function readStoredLang(defaultLang) {
    try {
      var saved = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.indexOf(saved) !== -1) return saved;
    } catch (_err) {}
    return normalizeLang(defaultLang, 'en');
  }

  function saveStoredLang(lang) {
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_err) {}
  }

  function localize(value, lang) {
    if (value == null) return '';
    if (typeof value === 'string' || Array.isArray(value)) return value;
    if (typeof value === 'object') {
      if (value[lang] != null) return value[lang];
      if (value.en != null) return value.en;
      if (value.ru != null) return value.ru;
    }
    return '';
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatFrameTimecode(frame, fps) {
    var rate = fps || 24;
    var f = Math.max(0, Math.round(frame));
    var frames = f % rate;
    var totalSeconds = Math.floor(f / rate);
    var hours = Math.floor(totalSeconds / 3600);
    var mins = Math.floor((totalSeconds % 3600) / 60);
    var secs = totalSeconds % 60;
    return pad2(hours) + ':' + pad2(mins) + ':' + pad2(secs) + ':' + pad2(frames);
  }

  function formatTimecode(totalSeconds, fps) {
    var rate = fps || 24;
    return formatFrameTimecode(Math.round(Math.max(0, totalSeconds) * rate), rate);
  }

  function prefersReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function canHoverFine() {
    return Boolean(global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }

  function onReducedMotionChange(fn) {
    reducedMotionListeners.push(fn);
  }

  function bindReducedMotionWatcher() {
    if (!global.matchMedia) return;
    var mq = global.matchMedia('(prefers-reduced-motion: reduce)');
    var notify = function () {
      var reduced = mq.matches;
      for (var i = 0; i < reducedMotionListeners.length; i++) {
        try { reducedMotionListeners[i](reduced); } catch (_err) {}
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', notify);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(notify);
    }
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && typeof text === 'string') {
      el.textContent = text;
    }
  }

  function updateCta(id, label, href) {
    var el = document.getElementById(id);
    if (!el) return;
    var labelEl = el.querySelector('.cta-label');
    if (labelEl && typeof label === 'string') {
      labelEl.textContent = label;
    }
    if (typeof href === 'string' && isSafeUrl(href, false)) {
      el.setAttribute('href', href);
    }
  }

  // ---------------------------------------------------------------------------
  // SVG Builders
  // ---------------------------------------------------------------------------

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  function createPlayGlyphSvg() {
    // 14px crisp visual triangle centered in 52px/48px ring
    var svg = createSvgEl('svg', {
      viewBox: '0 0 16 18',
      width: 14,
      height: 16,
      fill: 'none',
      'aria-hidden': 'true'
    });
    svg.appendChild(createSvgEl('path', {
      d: 'M2.2 1.6L14.8 9L2.2 16.4V1.6Z',
      fill: 'currentColor'
    }));
    return svg;
  }

  function createExpandGlyphSvg() {
    var svg = createSvgEl('svg', {
      viewBox: '0 0 24 24',
      width: 15,
      height: 15,
      fill: 'none',
      'aria-hidden': 'true'
    });
    svg.appendChild(createSvgEl('path', {
      d: 'M15 4H20V9M20 4L13.5 10.5M9 20H4V15M4 20L10.5 13.5',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));
    return svg;
  }

  // ---------------------------------------------------------------------------
  // Lazy YouTube IFrame API Loader (loaded ONLY on first YouTube play)
  // ---------------------------------------------------------------------------

  function loadYouTubeApi() {
    if (global.YT && global.YT.Player) {
      return Promise.resolve(global.YT);
    }
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise(function (resolve) {
      var done = false;
      function finish(yt) {
        if (done) return;
        done = true;
        resolve(yt || null);
      }
      var timer = global.setTimeout(function () { finish(null); }, 4500);
      var prev = global.onYouTubeIframeAPIReady;
      global.onYouTubeIframeAPIReady = function () {
        global.clearTimeout(timer);
        if (typeof prev === 'function') {
          try { prev(); } catch (_err) {}
        }
        finish(global.YT);
      };
      var script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = function () {
        global.clearTimeout(timer);
        finish(null);
      };
      document.head.appendChild(script);
    });
    return ytApiPromise;
  }

  function attachYouTubeController(iframe, slotEl, onErrorFn) {
    if (!iframe || !iframe.id) return;
    loadYouTubeApi().then(function (YT) {
      if (!YT || !YT.Player || !document.contains(iframe)) return;
      try {
        var player = new YT.Player(iframe.id, {
          events: {
            onError: function () {
              if (typeof onErrorFn === 'function') onErrorFn();
            }
          }
        });
        if (slotEl) slotYtPlayers.set(slotEl, player);
        else lightboxYtPlayer = player;
      } catch (_err) {}
    });
  }

  function readYouTubeState(player) {
    var info = { time: 0, paused: false };
    if (!player) return info;
    try {
      if (typeof player.getCurrentTime === 'function') {
        var t = Number(player.getCurrentTime());
        if (isFinite(t) && t >= 0) info.time = t;
      }
      if (typeof player.getPlayerState === 'function') {
        // YT.PlayerState: 2 = PAUSED, 0 = ENDED
        var st = player.getPlayerState();
        info.paused = st === 2 || st === 0;
      }
    } catch (_err) {}
    return info;
  }

  function pauseOtherMedia(activeSlotEl) {
    var slots = document.querySelectorAll('.video-slot[data-state="playing"]');
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (slot === activeSlotEl) continue;

      var vid = slot.querySelector('video');
      if (vid && !vid.paused) {
        try { vid.pause(); } catch (_err) {}
      }

      var ytPlayer = slotYtPlayers.get(slot);
      if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        try { ytPlayer.pauseVideo(); } catch (_err) {}
      } else if (slot.querySelector('iframe') && typeof slot._restoreReady === 'function') {
        slot._restoreReady();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Segmented Control Indicator Thumb (Theme + Language)
  // ---------------------------------------------------------------------------

  function positionSegmentedThumb(container, animate) {
    if (!container) return;
    var thumb = container.querySelector('.seg-thumb');
    var active = container.querySelector('.is-active');
    if (!thumb || !active) return;

    var x = active.offsetLeft;
    var w = active.offsetWidth;
    if (!w) return;

    container.style.setProperty('--thumb-x', x + 'px');

    if (!animate || prefersReducedMotion()) {
      thumb.style.transition = 'none';
      thumb.style.width = w + 'px';
      thumb.style.transform = 'translateX(' + x + 'px)';
      void thumb.offsetWidth;
      thumb.style.transition = '';
      return;
    }

    thumb.style.width = w + 'px';
    thumb.style.transform = 'translateX(' + x + 'px)';
    container.classList.remove('is-squishing');
    void container.offsetWidth;
    container.classList.add('is-squishing');
    global.setTimeout(function () {
      container.classList.remove('is-squishing');
    }, 250);
  }

  // ---------------------------------------------------------------------------
  // Hero Animated Avatar Controller (plays once on entry, hover/tap replay, static on reduced motion)
  // ---------------------------------------------------------------------------

  function initHeroAvatar() {
    var trigger = document.getElementById('avatar-trigger');
    var video = document.getElementById('hero-avatar');
    if (!trigger || !video) return;

    var hasPlayedOnce = false;
    var inViewport = true;

    function stopAvatar() {
      trigger.classList.remove('is-playing');
      try {
        video.pause();
        if (video.readyState > 0) video.currentTime = 0;
      } catch (_err) {}
    }

    function playAvatarOnce() {
      if (prefersReducedMotion() || !inViewport) return;
      try {
        if (video.readyState === 0) {
          video.preload = 'auto';
          video.load();
        }
        video.currentTime = 0;
        var p = video.play();
        if (p && typeof p.then === 'function') {
          p.then(function () {
            if (!prefersReducedMotion() && inViewport) {
              trigger.classList.add('is-playing');
            } else {
              stopAvatar();
            }
          }).catch(function () {
            trigger.classList.remove('is-playing');
          });
        } else {
          trigger.classList.add('is-playing');
        }
      } catch (_err) {
        trigger.classList.remove('is-playing');
      }
    }

    video.addEventListener('ended', function () {
      trigger.classList.remove('is-playing');
      try { video.currentTime = 0; } catch (_err) {}
    });

    trigger.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch' || prefersReducedMotion()) return;
      if (video.paused || video.ended) {
        playAvatarOnce();
      }
    });

    trigger.addEventListener('click', function () {
      if (prefersReducedMotion()) return;
      playAvatarOnce();
    });

    onReducedMotionChange(function (reduced) {
      if (reduced) stopAvatar();
    });

    if (typeof global.IntersectionObserver === 'function') {
      new global.IntersectionObserver(function (entries) {
        var entry = entries[0];
        if (!entry) return;
        inViewport = entry.isIntersecting;
        if (inViewport && !hasPlayedOnce && !prefersReducedMotion()) {
          hasPlayedOnce = true;
          global.setTimeout(playAvatarOnce, 320);
        } else if (!inViewport) {
          stopAvatar();
        }
      }, { threshold: 0.25 }).observe(trigger);
    } else if (!prefersReducedMotion()) {
      hasPlayedOnce = true;
      global.setTimeout(playAvatarOnce, 320);
    }
  }

  // ---------------------------------------------------------------------------
  // Cyclical Rolling Odometer Timecode (9 -> 0 forward wrap, reduced-motion safe)
  // ---------------------------------------------------------------------------

  var odometerState = null;

  function buildOdometer(el, initialTc) {
    if (!el) return;
    if (prefersReducedMotion()) {
      odometerState = null;
      el.textContent = initialTc;
      el.setAttribute('aria-label', initialTc);
      return;
    }

    el.textContent = '';
    var slots = [];
    for (var i = 0; i < initialTc.length; i++) {
      var ch = initialTc.charAt(i);
      if (ch === ':') {
        var sep = document.createElement('span');
        sep.className = 'roll-sep';
        sep.textContent = ':';
        el.appendChild(sep);
        slots.push(null);
      } else {
        var slot = document.createElement('span');
        slot.className = i >= 9 ? 'roll-slot roll-slot--frame' : 'roll-slot';
        var reel = document.createElement('span');
        reel.className = 'roll-reel';
        // 0..9 plus duplicate 0 at index 10 for forward 9->0 roll
        for (var d = 0; d <= 10; d++) {
          var dig = document.createElement('span');
          dig.className = 'roll-digit';
          dig.textContent = String(d % 10);
          reel.appendChild(dig);
        }
        var digitVal = parseInt(ch, 10) || 0;
        reel.classList.add('is-jumping');
        reel.style.transform = 'translateY(' + (-digitVal * 1.25) + 'em)';
        slot.appendChild(reel);
        el.appendChild(slot);
        slots.push({ reel: reel, digit: digitVal, resetTimer: null });
      }
    }
    void el.offsetWidth;
    for (var k = 0; k < slots.length; k++) {
      if (slots[k]) slots[k].reel.classList.remove('is-jumping');
    }
    odometerState = { el: el, slots: slots, lastTc: initialTc };
    el.setAttribute('aria-label', initialTc);
  }

  function updateOdometer(el, tcString, instantFrames) {
    if (!el) return;
    el.setAttribute('aria-label', tcString);

    if (prefersReducedMotion()) {
      if (odometerState) odometerState = null;
      if (el.textContent !== tcString) el.textContent = tcString;
      return;
    }

    if (!odometerState || odometerState.el !== el || !el.contains(odometerState.slots[0].reel)) {
      buildOdometer(el, tcString);
      return;
    }

    var slots = odometerState.slots;
    for (var i = 0; i < tcString.length; i++) {
      var s = slots[i];
      if (!s) continue;
      var nextDigit = parseInt(tcString.charAt(i), 10);
      if (isNaN(nextDigit) || nextDigit === s.digit) continue;

      if (s.resetTimer) {
        global.clearTimeout(s.resetTimer);
        s.resetTimer = null;
      }

      var isFrameDigit = i >= 9;
      if (isFrameDigit && instantFrames) {
        s.reel.classList.add('is-jumping');
        s.reel.style.transform = 'translateY(' + (-nextDigit * 1.25) + 'em)';
        s.digit = nextDigit;
        continue;
      }

      s.reel.classList.remove('is-jumping');
      if (s.digit === 9 && nextDigit === 0) {
        // Roll forward to duplicate '0' at index 10, then jump silently to index 0
        s.reel.style.transform = 'translateY(' + (-10 * 1.25) + 'em)';
        s.digit = 0;
        (function (slotObj) {
          slotObj.resetTimer = global.setTimeout(function () {
            slotObj.reel.classList.add('is-jumping');
            slotObj.reel.style.transform = 'translateY(0em)';
            void slotObj.reel.offsetWidth;
            slotObj.reel.classList.remove('is-jumping');
            slotObj.resetTimer = null;
          }, isFrameDigit ? 85 : 145);
        })(s);
      } else {
        s.reel.style.transform = 'translateY(' + (-nextDigit * 1.25) + 'em)';
        s.digit = nextDigit;
      }
    }
    odometerState.lastTc = tcString;
  }

  // ---------------------------------------------------------------------------
  // Interactive Hero NLE Timeline (0..960 frames, 00:00:00:00..00:00:40:00, static at 14s until interaction)
  // ---------------------------------------------------------------------------

  function initNleTimeline() {
    var card = document.getElementById('nle-monitor');
    var timeline = document.getElementById('nle-timeline');
    var tracks = timeline && timeline.querySelector('.nle-tracks');
    var playhead = document.getElementById('nle-playhead');
    var tcEl = document.getElementById('nle-timecode');
    var scrubber = document.getElementById('nle-scrubber');
    var curvePath = document.getElementById('nle-curve-path');
    var curveDot = document.getElementById('nle-curve-dot');
    var curveHalo = document.getElementById('nle-curve-halo');
    var curveGuide = document.getElementById('nle-curve-guide');
    if (!card || !timeline || !tracks || !playhead || !tcEl) return;

    var FPS = 24;
    var DURATION = 40;
    var TOTAL_FRAMES = DURATION * FPS; // 960
    var currentFrame = 14 * FPS; // 336 -> 00:00:14:00
    var scrubbing = false;
    var keyboardFocused = false;
    var inHero = true;
    var autoRafId = null;
    var lastAutoTs = 0;
    var clips = timeline.querySelectorAll('.nle-clip');
    var pathLen = curvePath && typeof curvePath.getTotalLength === 'function' ? curvePath.getTotalLength() : 0;

    buildOdometer(tcEl, formatFrameTimecode(currentFrame, FPS));

    function sampleCurveY(normX) {
      if (!curvePath || !pathLen) return { x: normX * 420, y: 45 };
      var targetX = normX * 420;
      var lo = 0;
      var hi = pathLen;
      var pt = curvePath.getPointAtLength(pathLen * normX);
      for (var iter = 0; iter < 12; iter++) {
        var mid = (lo + hi) * 0.5;
        pt = curvePath.getPointAtLength(mid);
        if (pt.x < targetX) lo = mid; else hi = mid;
      }
      return pt;
    }

    function applyFrame(nextFrame, isActiveScrub) {
      currentFrame = clamp(Math.round(nextFrame), 0, TOTAL_FRAMES);
      var ratio = currentFrame / TOTAL_FRAMES;
      var tcStr = formatFrameTimecode(currentFrame, FPS);

      playhead.style.setProperty('--playhead', ratio.toFixed(4));
      updateOdometer(tcEl, tcStr, Boolean(isActiveScrub));

      if (scrubber) {
        if (String(scrubber.value) !== String(currentFrame)) {
          scrubber.value = String(currentFrame);
        }
        scrubber.setAttribute('aria-valuetext', tcStr);
      }

      var pt = sampleCurveY(ratio);
      if (curveDot) {
        curveDot.setAttribute('cx', pt.x.toFixed(1));
        curveDot.setAttribute('cy', pt.y.toFixed(1));
      }
      if (curveHalo) {
        curveHalo.setAttribute('cx', pt.x.toFixed(1));
        curveHalo.setAttribute('cy', pt.y.toFixed(1));
      }
      if (curveGuide) {
        curveGuide.setAttribute('x1', pt.x.toFixed(1));
        curveGuide.setAttribute('y1', pt.y.toFixed(1));
        curveGuide.setAttribute('x2', pt.x.toFixed(1));
      }

      var pct = ratio * 100;
      for (var i = 0; i < clips.length; i++) {
        var left = parseFloat(clips[i].style.left) || 0;
        var width = parseFloat(clips[i].style.width) || 0;
        clips[i].classList.toggle('is-active', pct >= left && pct <= left + width);
      }
    }

    function scrubFromClientX(clientX) {
      var rect = tracks.getBoundingClientRect();
      if (!rect.width) return;
      var pointerRatio = clamp((clientX - rect.left) / rect.width, 0, 1);
      applyFrame(pointerRatio * TOTAL_FRAMES, true);
    }

    // Desktop hover scrubbing across NLE card (mouse/pen only)
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      scrubbing = true;
      card.classList.add('is-scrubbing');
      scrubFromClientX(e.clientX);
    });

    card.addEventListener('pointerleave', function () {
      scrubbing = false;
      card.classList.remove('is-scrubbing');
    });

    // Touch horizontal scrubbing on tracks while allowing vertical scroll (touch-action: pan-y)
    var touchScrubbing = false;
    var touchStartX = 0;
    var touchStartY = 0;
    var activePointerId = null;

    function endTouchScrub() {
      touchScrubbing = false;
      scrubbing = false;
      activePointerId = null;
      card.classList.remove('is-scrubbing');
    }

    tracks.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      activePointerId = e.pointerId;
      touchStartX = e.clientX;
      touchStartY = e.clientY;
      touchScrubbing = false;
    });

    tracks.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch' || e.pointerId !== activePointerId) return;
      var dx = Math.abs(e.clientX - touchStartX);
      var dy = Math.abs(e.clientY - touchStartY);
      if (!touchScrubbing && dx > 6 && dx > dy) {
        touchScrubbing = true;
        scrubbing = true;
        card.classList.add('is-scrubbing');
        if (tracks.setPointerCapture) {
          try { tracks.setPointerCapture(e.pointerId); } catch (_err) {}
        }
      }
      if (touchScrubbing) {
        scrubFromClientX(e.clientX);
      }
    });

    tracks.addEventListener('pointerup', endTouchScrub);
    tracks.addEventListener('pointercancel', endTouchScrub);
    tracks.addEventListener('lostpointercapture', endTouchScrub);

    // Native range slider input & keyboard controls (Arrow = 1 frame, Shift+Arrow = 1s, Home/End)
    if (scrubber) {
      scrubber.addEventListener('focus', function () {
        keyboardFocused = true;
      });
      scrubber.addEventListener('blur', function () {
        keyboardFocused = false;
      });
      scrubber.addEventListener('input', function () {
        applyFrame(Number(scrubber.value), true);
      });

      scrubber.addEventListener('keydown', function (e) {
        var delta = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          delta = e.shiftKey ? FPS : 1;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          delta = e.shiftKey ? -FPS : -1;
        } else if (e.key === 'Home') {
          e.preventDefault();
          applyFrame(0, false);
          return;
        } else if (e.key === 'End') {
          e.preventDefault();
          applyFrame(TOTAL_FRAMES, false);
          return;
        }
        if (delta !== null) {
          e.preventDefault();
          applyFrame(currentFrame + delta, false);
        }
      });
    }

    function stopAutoPlay() {
      if (autoRafId) {
        global.cancelAnimationFrame(autoRafId);
        autoRafId = null;
      }
      lastAutoTs = 0;
    }

    function stepAutoPlay(ts) {
      autoRafId = null;
      if (prefersReducedMotion()) return;
      if (inHero && !scrubbing && !keyboardFocused && !document.hidden) {
        if (!lastAutoTs) {
          lastAutoTs = ts;
        } else {
          var elapsed = ts - lastAutoTs;
          // Discard time spent while tab was backgrounded or throttled — never catch up in a fast burst
          if (elapsed > 250) {
            lastAutoTs = ts;
          } else if (elapsed >= 42) {
            var steps = Math.min(2, Math.floor(elapsed / 42));
            lastAutoTs = ts - (elapsed % 42);
            var nextFrame = currentFrame + steps;
            if (nextFrame > TOTAL_FRAMES) nextFrame = nextFrame % (TOTAL_FRAMES + 1);
            applyFrame(nextFrame, true);
          }
        }
      } else {
        lastAutoTs = 0;
      }
      autoRafId = global.requestAnimationFrame(stepAutoPlay);
    }

    document.addEventListener('visibilitychange', function () {
      lastAutoTs = 0;
    });

    function startAutoPlay() {
      if (prefersReducedMotion() || autoRafId) return;
      lastAutoTs = 0;
      autoRafId = global.requestAnimationFrame(stepAutoPlay);
    }

    if (typeof global.IntersectionObserver === 'function') {
      new global.IntersectionObserver(function (entries) {
        if (entries[0]) inHero = entries[0].isIntersecting;
      }, { threshold: 0.1 }).observe(card);
    }

    // Live prefers-reduced-motion toggle rebuilds odometer & pauses/resumes auto-playhead cleanly
    onReducedMotionChange(function (reduced) {
      buildOdometer(tcEl, formatFrameTimecode(currentFrame, FPS));
      if (reduced) stopAutoPlay();
      else startAutoPlay();
    });

    applyFrame(currentFrame, false);
    startAutoPlay();
  }

  // ---------------------------------------------------------------------------
  // Single Moving Diagonal Sheen Engine for Pricing Cards (unified rAF, tau 55/100ms)
  // ---------------------------------------------------------------------------

  var sheenItems = [];
  var sheenRafId = null;
  var sheenLastTs = 0;

  function computeSheenTargets() {
    var vh = global.innerHeight || document.documentElement.clientHeight || 900;
    var reduced = prefersReducedMotion();

    for (var i = 0; i < sheenItems.length; i++) {
      var item = sheenItems[i];
      if (reduced) {
        item.targetX = 0;
        item.currentX = 0;
        item.card.style.setProperty('--sheen-x', '0px');
        continue;
      }
      var rect = item.card.getBoundingClientRect();
      var width = rect.width || 364;
      var cardCenterY = rect.top + rect.height * 0.5;
      var s = clamp((vh * 0.5 - cardCenterY) / (vh * 0.75), -1, 1);
      var scrollOffset = width * 0.05 * s;
      var pointerOffset = item.hasPointerPos ? width * (0.24 * item.u + 0.08 * item.v) : 0;
      item.targetX = scrollOffset + pointerOffset;
    }
  }

  function stepSheen(ts) {
    sheenRafId = null;
    if (prefersReducedMotion()) {
      for (var r = 0; r < sheenItems.length; r++) {
        sheenItems[r].currentX = 0;
        sheenItems[r].targetX = 0;
        sheenItems[r].card.style.setProperty('--sheen-x', '0px');
      }
      return;
    }

    var dt = sheenLastTs ? Math.min(50, Math.max(1, ts - sheenLastTs)) : 16;
    sheenLastTs = ts;

    computeSheenTargets();

    var anyMoving = false;
    for (var i = 0; i < sheenItems.length; i++) {
      var item = sheenItems[i];
      var diff = item.targetX - item.currentX;
      if (Math.abs(diff) < 0.15) {
        item.currentX = item.targetX;
      } else {
        var tau = item.hovered ? 55 : 100;
        var k = 1 - Math.exp(-dt / tau);
        item.currentX += diff * k;
        anyMoving = true;
      }
      item.card.style.setProperty('--sheen-x', item.currentX.toFixed(2) + 'px');
    }

    if (anyMoving) {
      sheenRafId = global.requestAnimationFrame(stepSheen);
    } else {
      sheenLastTs = 0;
    }
  }

  function kickSheenLoop() {
    if (prefersReducedMotion()) {
      for (var i = 0; i < sheenItems.length; i++) {
        sheenItems[i].currentX = 0;
        sheenItems[i].targetX = 0;
        sheenItems[i].card.style.setProperty('--sheen-x', '0px');
      }
      return;
    }
    if (!sheenRafId && sheenItems.length) {
      sheenLastTs = 0;
      sheenRafId = global.requestAnimationFrame(stepSheen);
    }
  }

  function bindTierCardSheen(gridEl) {
    sheenItems = [];
    if (!gridEl) return;

    var cards = gridEl.querySelectorAll('.tier-card');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        var state = {
          card: card,
          hovered: false,
          hasPointerPos: false,
          u: 0,
          v: 0,
          currentX: 0,
          targetX: 0
        };
        sheenItems.push(state);

        function updatePointer(e) {
          if (e.pointerType === 'touch' || !canHoverFine() || prefersReducedMotion()) return;
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          state.hovered = true;
          state.hasPointerPos = true;
          state.u = clamp((e.clientX - rect.left) / rect.width, 0, 1) * 2 - 1;
          state.v = clamp((e.clientY - rect.top) / rect.height, 0, 1) * 2 - 1;
          kickSheenLoop();
        }

        card.addEventListener('pointerenter', updatePointer);
        card.addEventListener('pointermove', updatePointer);

        card.addEventListener('pointerleave', function () {
          // Keep last sheen stop position — do not snap back to center
          state.hovered = false;
          kickSheenLoop();
        });

        card.addEventListener('pointercancel', function () {
          state.hovered = false;
          kickSheenLoop();
        });
      })(cards[i]);
    }

    // Immediate baseline snap for current scroll position
    computeSheenTargets();
    for (var j = 0; j < sheenItems.length; j++) {
      sheenItems[j].currentX = sheenItems[j].targetX;
      sheenItems[j].card.style.setProperty('--sheen-x', sheenItems[j].currentX.toFixed(2) + 'px');
    }
  }

  // ---------------------------------------------------------------------------
  // Native <dialog> Lightbox (100dvh landscape-safe, focus-trapped, preserves playback time)
  // ---------------------------------------------------------------------------

  function sizeLightboxDialog() {
    var modal = document.getElementById('video-lightbox');
    if (!modal || !modal.open) return;
    var dialog = modal.querySelector('.lightbox-dialog');
    var bar = modal.querySelector('.lightbox-bar');
    var stage = document.getElementById('lightbox-stage');
    if (!dialog || !stage) return;

    var vw = global.innerWidth || document.documentElement.clientWidth || 1024;
    var vh = (global.visualViewport && global.visualViewport.height) || global.innerHeight || document.documentElement.clientHeight || 768;
    var isMobile = vw <= 736 || vh <= 500;
    var pad = isMobile ? 12 : 24;
    var chromeH = (bar && bar.offsetHeight) ? bar.offsetHeight + 2 : 64;
    var availW = Math.max(220, vw - pad * 2);
    var availH = Math.max(140, vh - pad * 2 - chromeH);
    var vertical = lightboxRatio === '9:16';
    var aspect = vertical ? (9 / 16) : (16 / 9);
    var maxCap = vertical ? 440 : 960;

    var playerW = Math.min(availW, availH * aspect, maxCap);
    var playerH = playerW / aspect;

    dialog.style.width = Math.round(playerW) + 'px';
    stage.style.width = Math.round(playerW) + 'px';
    stage.style.height = Math.round(playerH) + 'px';
  }

  function computeFlipTransform(dialog, sourceEl) {
    if (!sourceEl || !dialog) return 'scale(0.95)';
    var srcRect = sourceEl.getBoundingClientRect();
    var dstRect = dialog.getBoundingClientRect();
    if (!srcRect.width || !dstRect.width) return 'scale(0.95)';

    var dx = (srcRect.left + srcRect.width * 0.5) - (dstRect.left + dstRect.width * 0.5);
    var dy = (srcRect.top + srcRect.height * 0.5) - (dstRect.top + dstRect.height * 0.5);
    var sx = clamp(srcRect.width / dstRect.width, 0.22, 1);
    var sy = clamp(srcRect.height / dstRect.height, 0.22, 1);
    return 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0) scale(' + sx.toFixed(3) + ', ' + sy.toFixed(3) + ')';
  }

  function returnVideoToSlot() {
    if (lightboxReparentedVideo && lightboxSourceEl) {
      var vid = lightboxReparentedVideo;
      var savedTime = vid.currentTime || 0;
      var wasPlaying = !vid.paused;
      var placeholder = lightboxSourcePlaceholder;
      if (placeholder && placeholder.parentNode === lightboxSourceEl) {
        lightboxSourceEl.replaceChild(vid, placeholder);
      } else {
        lightboxSourceEl.appendChild(vid);
      }
      try {
        if (savedTime > 0 && Math.abs((vid.currentTime || 0) - savedTime) > 0.25) {
          vid.currentTime = savedTime;
        }
        if (wasPlaying && vid.paused) {
          var pBack = vid.play();
          if (pBack && pBack.catch) pBack.catch(function () {});
        }
      } catch (_err) {}
      lightboxReparentedVideo = null;
      lightboxSourcePlaceholder = null;
    } else if (lightboxParsed && lightboxParsed.type === 'youtube' && lightboxSourceEl && lightboxSourceEl.getAttribute('data-state') === 'playing') {
      var ytState = readYouTubeState(lightboxYtPlayer);
      if (ytState.time > 0.5 || ytState.paused) {
        var inlineYt = slotYtPlayers.get(lightboxSourceEl);
        if (inlineYt && typeof inlineYt.seekTo === 'function') {
          try {
            inlineYt.seekTo(ytState.time, true);
            if (ytState.paused && typeof inlineYt.pauseVideo === 'function') inlineYt.pauseVideo();
            else if (!ytState.paused && typeof inlineYt.playVideo === 'function') inlineYt.playVideo();
          } catch (_err) {}
        }
      }
    }
    lightboxYtPlayer = null;
  }

  function openLightbox(parsed, titleText, ratio, posterUrl, sourceEl) {
    var modal = document.getElementById('video-lightbox');
    var dialog = modal && modal.querySelector('.lightbox-dialog');
    var stage = document.getElementById('lightbox-stage');
    var titleEl = document.getElementById('lightbox-title');
    if (!modal || !stage || !dialog) return;

    if (lightboxClosingTimer) {
      global.clearTimeout(lightboxClosingTimer);
      lightboxClosingTimer = null;
      modal.classList.remove('is-closing');
      if (modal.open) modal.close();
      returnVideoToSlot();
    }

    pauseOtherMedia(sourceEl || null);
    lastFocusedBeforeLightbox = document.activeElement;
    lightboxSourceEl = sourceEl || null;
    lightboxRatio = ratio || '16:9';
    lightboxParsed = parsed;
    lightboxTitleText = titleText || 'Video preview';
    lightboxPosterUrl = posterUrl || '';
    lightboxReparentedVideo = null;
    lightboxSourcePlaceholder = null;
    lightboxYtPlayer = null;

    if (titleEl) titleEl.textContent = lightboxTitleText;
    stage.textContent = '';

    if (parsed.type === 'direct') {
      var existingVid = sourceEl && sourceEl.querySelector('video.video-player');
      if (existingVid) {
        // Reparent the live <video> instance and preserve exact currentTime, paused, volume, muted, playbackRate
        var savedTime = existingVid.currentTime || 0;
        var wasPlaying = !existingVid.paused;
        var placeholder = document.createElement('div');
        placeholder.className = 'video-slot-placeholder';
        placeholder.textContent = 'Playing in lightbox';
        sourceEl.replaceChild(placeholder, existingVid);
        stage.appendChild(existingVid);
        lightboxReparentedVideo = existingVid;
        lightboxSourcePlaceholder = placeholder;
        try {
          if (savedTime > 0 && Math.abs((existingVid.currentTime || 0) - savedTime) > 0.25) {
            existingVid.currentTime = savedTime;
          }
          if (wasPlaying) {
            var pKeep = existingVid.play();
            if (pKeep && pKeep.catch) pKeep.catch(function () {});
          }
        } catch (_err) {}
      } else {
        var vid = document.createElement('video');
        vid.className = 'video-player';
        vid.src = parsed.src;
        vid.controls = true;
        vid.autoplay = true;
        vid.playsInline = true;
        if (posterUrl) vid.poster = posterUrl;
        stage.appendChild(vid);
        try {
          var pNew = vid.play();
          if (pNew && pNew.catch) pNew.catch(function () {});
        } catch (_err) {}
      }
    } else if (parsed.type === 'youtube') {
      var inlineYtPlayer = sourceEl ? slotYtPlayers.get(sourceEl) : null;
      var ytState = readYouTubeState(inlineYtPlayer);
      if (inlineYtPlayer && typeof inlineYtPlayer.pauseVideo === 'function') {
        try { inlineYtPlayer.pauseVideo(); } catch (_err) {}
      }
      var ytIframe = document.createElement('iframe');
      ytIframe.id = 'yt-lightbox-' + Date.now();
      ytIframe.className = 'video-embed';
      ytIframe.src = buildYouTubeEmbedUrl(parsed.id, !ytState.paused, ytState.time);
      ytIframe.title = lightboxTitleText;
      ytIframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
      ytIframe.setAttribute('allowfullscreen', '');
      ytIframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      stage.appendChild(ytIframe);
      attachYouTubeController(ytIframe, null, function () {
        mountVideoErrorBox(stage, parsed, lightboxTitleText);
      });
    } else if (parsed.type === 'vimeo') {
      var vIframe = document.createElement('iframe');
      vIframe.className = 'video-embed';
      vIframe.src = parsed.autoplayEmbedUrl;
      vIframe.title = lightboxTitleText;
      vIframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
      vIframe.setAttribute('allowfullscreen', '');
      vIframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      stage.appendChild(vIframe);
    }

    if (!modal.open) {
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
    }
    document.body.style.overflow = 'hidden';

    // Measure & fit dialog cleanly inside viewport (including 844x390 landscape!)
    sizeLightboxDialog();

    dialog.classList.remove('is-animating', 'is-closing-anim');
    dialog.style.transform = '';
    dialog.style.opacity = '';

    if (!prefersReducedMotion()) {
      var startTransform = computeFlipTransform(dialog, lightboxSourceEl);
      dialog.style.transform = startTransform;
      dialog.style.opacity = '0.5';
      void dialog.offsetWidth;
      dialog.classList.add('is-animating');
      dialog.style.transform = 'translate3d(0, 0, 0) scale(1)';
      dialog.style.opacity = '1';
    }

    var closeBtn = document.getElementById('lightbox-close');
    if (closeBtn) {
      global.requestAnimationFrame(function () {
        if (modal.open) closeBtn.focus();
      });
    }
  }

  function closeLightbox(flingVelocityY) {
    var modal = document.getElementById('video-lightbox');
    var dialog = modal && modal.querySelector('.lightbox-dialog');
    var stage = document.getElementById('lightbox-stage');
    if (!modal || !modal.open) return;

    function finishClose() {
      returnVideoToSlot();
      if (stage) stage.textContent = '';
      if (dialog) {
        dialog.classList.remove('is-animating', 'is-closing-anim');
        dialog.style.transform = '';
        dialog.style.opacity = '';
      }
      modal.classList.remove('is-closing');
      if (modal.open) {
        if (typeof modal.close === 'function') modal.close();
        else modal.removeAttribute('open');
      }
      document.body.style.overflow = '';

      // Restore focus safely to original trigger or fallback to source video slot
      var restoreTarget = lastFocusedBeforeLightbox;
      if (!restoreTarget || !document.contains(restoreTarget)) {
        restoreTarget = lightboxSourceEl && (lightboxSourceEl.querySelector('button') || lightboxSourceEl);
      }
      if (restoreTarget && typeof restoreTarget.focus === 'function') {
        restoreTarget.focus();
      }
      lightboxClosingTimer = null;
    }

    if (prefersReducedMotion() || !dialog) {
      finishClose();
      return;
    }

    modal.classList.add('is-closing');
    dialog.classList.remove('is-animating');
    dialog.classList.add('is-closing-anim');
    if (flingVelocityY && flingVelocityY > 0.48) {
      dialog.style.transform = 'translate3d(0, 140px, 0) scale(0.92)';
    } else {
      dialog.style.transform = computeFlipTransform(dialog, lightboxSourceEl);
    }
    dialog.style.opacity = '0';

    if (lightboxClosingTimer) global.clearTimeout(lightboxClosingTimer);
    lightboxClosingTimer = global.setTimeout(finishClose, 200);
  }

  function bindLightbox() {
    var modal = document.getElementById('video-lightbox');
    var dialog = modal && modal.querySelector('.lightbox-dialog');
    var dragBar = modal && modal.querySelector('[data-lightbox-drag]');
    if (!modal || !dialog) return;

    // Intercept native Escape cancel so closing runs our clean teardown + video return
    modal.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeLightbox(0);
    });

    // Click on backdrop (modal itself outside .lightbox-dialog) or close button
    modal.addEventListener('click', function (e) {
      if (e.target === modal || (e.target && e.target.closest && e.target.closest('[data-lightbox-close]'))) {
        closeLightbox(0);
      }
    });

    // Recompute landscape/portrait geometry on resize or orientation change
    global.addEventListener('resize', sizeLightboxDialog, { passive: true });
    global.addEventListener('orientationchange', sizeLightboxDialog, { passive: true });

    // Swipe-to-dismiss ONLY from top bar so player controls are never hijacked
    if (dragBar) {
      var dragging = false;
      var startY = 0;
      var lastY = 0;
      var lastTime = 0;
      var velocityY = 0;

      dragBar.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && e.target.closest('button')) return;
        dragging = true;
        startY = e.clientY;
        lastY = e.clientY;
        lastTime = performance.now();
        velocityY = 0;
        dialog.classList.remove('is-animating', 'is-closing-anim');
        if (dragBar.setPointerCapture) {
          try { dragBar.setPointerCapture(e.pointerId); } catch (_err) {}
        }
      });

      dragBar.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var now = performance.now();
        var dt = Math.max(1, now - lastTime);
        velocityY = (e.clientY - lastY) / dt;
        lastY = e.clientY;
        lastTime = now;

        var rawDy = e.clientY - startY;
        var dy = rawDy < 0 ? rawDy * 0.25 : rawDy;
        var scale = Math.max(0.92, 1 - Math.abs(dy) / 1600);
        dialog.style.transform = 'translate3d(0, ' + dy.toFixed(1) + 'px, 0) scale(' + scale.toFixed(3) + ')';
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        var totalDy = e.clientY - startY;
        if ((velocityY > 0.48 && totalDy > 26) || totalDy > 110) {
          closeLightbox(velocityY || 0.6);
        } else {
          dialog.classList.add('is-animating');
          dialog.style.transform = 'translate3d(0, 0, 0) scale(1)';
        }
      }

      dragBar.addEventListener('pointerup', endDrag);
      dragBar.addEventListener('pointercancel', endDrag);
    }
  }

  // ---------------------------------------------------------------------------
  // Video Slot Renderer (loading / ready / playing / error + external figure captions)
  // ---------------------------------------------------------------------------

  function resolvePosterUrl(slot, parsed) {
    if (!slot || typeof slot.poster !== 'string') return '';
    var raw = slot.poster.trim();
    if (!raw) return '';
    if (raw.toLowerCase() === 'auto') return parsed.autoPoster || '';
    return isSafeUrl(raw, true) ? raw : '';
  }

  function mountVideoErrorBox(container, parsed, titleText) {
    var cfg = getConfig();
    var ui = (cfg && cfg.ui) || {};
    container.textContent = '';
    var box = document.createElement('div');
    box.className = 'video-error-box';
    var msg = document.createElement('p');
    msg.className = 'video-fallback-title';
    msg.textContent = titleText || localize(ui.videoUnavailable, currentLang) || 'Preview unavailable';
    box.appendChild(msg);

    if (parsed && parsed.watchUrl && parsed.type === 'youtube') {
      var link = document.createElement('a');
      link.className = 'video-error-link';
      link.href = parsed.watchUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = localize(ui.openOnYouTube, currentLang) || 'Watch on YouTube';
      box.appendChild(link);
    }
    container.appendChild(box);
  }

  function attachExpandButton(slotEl, parsed, titleText, ratio, posterUrl, expandLabel) {
    var expandBtn = document.createElement('button');
    expandBtn.type = 'button';
    expandBtn.className = 'slot-expand-btn';
    expandBtn.setAttribute('aria-label', expandLabel + (titleText ? ': ' + titleText : ''));
    expandBtn.setAttribute('title', expandLabel);

    var visual = document.createElement('span');
    visual.className = 'slot-expand-visual';
    visual.appendChild(createExpandGlyphSvg());
    expandBtn.appendChild(visual);

    expandBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      openLightbox(parsed, titleText, ratio, posterUrl, slotEl);
    });
    slotEl.appendChild(expandBtn);
  }

  function mountDirectVideo(slotEl, parsed, posterUrl, titleText, autoplay, ratio, expandLabel) {
    slotEl.textContent = '';
    slotEl.setAttribute('data-state', 'playing');

    var video = document.createElement('video');
    video.className = 'video-player';
    video.src = parsed.src;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    if (posterUrl) video.poster = posterUrl;
    if (titleText) video.setAttribute('aria-label', titleText);

    video.addEventListener('play', function () {
      pauseOtherMedia(slotEl);
    });

    video.addEventListener('error', function () {
      slotEl.setAttribute('data-state', 'error');
      mountVideoErrorBox(slotEl, parsed, titleText);
    });

    slotEl.appendChild(video);
    attachExpandButton(slotEl, parsed, titleText, ratio, posterUrl, expandLabel);

    if (autoplay) {
      pauseOtherMedia(slotEl);
      try {
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }
      } catch (_err) {}
    }
  }

  function mountEmbedIframe(slotEl, parsed, titleText, autoplay, restoreReadyFn, ratio, expandLabel) {
    slotEl.textContent = '';
    slotEl.setAttribute('data-state', 'playing');
    slotEl._restoreReady = restoreReadyFn;

    var iframe = document.createElement('iframe');
    iframe.id = 'embed-' + (slotEl.getAttribute('data-slot-id') || 'v') + '-' + Date.now();
    iframe.className = 'video-embed';
    iframe.src = parsed.type === 'youtube'
      ? buildYouTubeEmbedUrl(parsed.id, autoplay, 0)
      : (autoplay ? parsed.autoplayEmbedUrl : parsed.embedUrl);
    iframe.title = titleText || 'Video';
    iframe.loading = 'eager';
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

    slotEl.appendChild(iframe);
    attachExpandButton(slotEl, parsed, titleText, ratio, '', expandLabel);

    if (parsed.type === 'youtube') {
      attachYouTubeController(iframe, slotEl, function () {
        slotEl.setAttribute('data-state', 'error');
        mountVideoErrorBox(slotEl, parsed, titleText);
      });
    }
  }

  function mountPosterReadyState(slotEl, parsed, posterUrl, titleText, uiStrings, ratio) {
    slotEl.textContent = '';
    slotEl.setAttribute('data-state', posterUrl ? 'loading' : 'ready');
    slotEl._restoreReady = null;
    slotYtPlayers.delete(slotEl);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'video-poster-btn';
    btn.setAttribute('aria-label', uiStrings.playVideo + (titleText ? ': ' + titleText : ''));

    // Fallback layer underneath poster (visible if poster is loading or fails)
    var fallback = document.createElement('div');
    fallback.className = 'video-fallback-surface';
    var fbTitle = document.createElement('span');
    fbTitle.className = 'video-fallback-title';
    fbTitle.textContent = titleText;
    fallback.appendChild(fbTitle);
    btn.appendChild(fallback);

    if (posterUrl) {
      var img = document.createElement('img');
      img.className = 'video-poster';
      img.src = posterUrl;
      img.alt = titleText || uiStrings.playVideo;
      img.loading = 'eager';
      img.decoding = 'async';

      img.addEventListener('load', function () {
        slotEl.setAttribute('data-state', 'ready');
      });

      img.addEventListener('error', function () {
        img.remove();
        slotEl.setAttribute('data-state', 'error');
      });

      btn.appendChild(img);
      if (img.complete && img.naturalWidth > 0) {
        slotEl.setAttribute('data-state', 'ready');
      }
    }

    var playOverlay = document.createElement('span');
    playOverlay.className = 'video-play-overlay';
    playOverlay.appendChild(createPlayGlyphSvg());
    btn.appendChild(playOverlay);

    btn.addEventListener('click', function () {
      pauseOtherMedia(slotEl);
      if (parsed.type === 'direct') {
        mountDirectVideo(slotEl, parsed, posterUrl, titleText, true, ratio, uiStrings.expandVideo);
      } else {
        mountEmbedIframe(slotEl, parsed, titleText, true, function () {
          mountPosterReadyState(slotEl, parsed, posterUrl, titleText, uiStrings, ratio);
        }, ratio, uiStrings.expandVideo);
      }
    });

    slotEl.appendChild(btn);
    attachExpandButton(slotEl, parsed, titleText, ratio, posterUrl, uiStrings.expandVideo);
  }

  function updateCaption(figureEl, slot, lang) {
    var caption = figureEl.querySelector('.video-caption');
    if (!caption) return;
    var titleText = localize(slot.title, lang);
    var contextText = localize(slot.context, lang);
    var creditText = localize(slot.credit, lang);
    var durationText = slot.duration || '';

    var titleEl = caption.querySelector('.video-caption-title');
    if (titleEl) titleEl.textContent = titleText;

    var ctxEl = caption.querySelector('.video-caption-context');
    if (ctxEl) {
      ctxEl.textContent = contextText;
      ctxEl.hidden = !contextText;
    }

    var creditEl = caption.querySelector('.video-caption-credit');
    if (creditEl) {
      creditEl.textContent = creditText;
      creditEl.hidden = !creditText;
    }

    var durEl = caption.querySelector('.video-caption-duration');
    if (durEl) {
      durEl.textContent = durationText;
      durEl.hidden = !durationText;
    }
  }

  function renderSlotGrid(containerId, slots, lang, uiStrings) {
    var grid = document.getElementById(containerId);
    if (!grid) return;

    var list = Array.isArray(slots) ? slots : [];
    var existingMap = {};
    var existingFigures = grid.querySelectorAll('.video-item[data-slot-id]');
    for (var i = 0; i < existingFigures.length; i++) {
      existingMap[existingFigures[i].getAttribute('data-slot-id')] = existingFigures[i];
    }

    var keepIds = {};
    for (var j = 0; j < list.length; j++) {
      var slot = list[j] || {};
      var slotId = slot.id || (containerId + '-slot-' + j);
      keepIds[slotId] = true;

      var parsed = parseVideoSource(slot.src);
      var posterUrl = resolvePosterUrl(slot, parsed);
      var titleText = localize(slot.title, lang);
      var ratio = slot.ratio || '16:9';

      var figure = existingMap[slotId];
      if (!figure) {
        figure = document.createElement('figure');
        figure.className = 'video-item';
        figure.setAttribute('data-slot-id', slotId);

        var slotEl = document.createElement('div');
        slotEl.className = 'video-slot';
        slotEl.setAttribute('data-slot-id', slotId);
        slotEl.setAttribute('data-ratio', ratio);
        figure.appendChild(slotEl);

        var caption = document.createElement('figcaption');
        caption.className = 'video-caption';

        var main = document.createElement('div');
        main.className = 'video-caption-main';

        var tEl = document.createElement('p');
        tEl.className = 'video-caption-title';
        main.appendChild(tEl);

        var cEl = document.createElement('p');
        cEl.className = 'video-caption-context';
        cEl.hidden = true;
        main.appendChild(cEl);

        var crEl = document.createElement('p');
        crEl.className = 'video-caption-credit';
        crEl.hidden = true;
        main.appendChild(crEl);

        caption.appendChild(main);

        var dEl = document.createElement('span');
        dEl.className = 'video-caption-duration';
        dEl.hidden = true;
        caption.appendChild(dEl);

        figure.appendChild(caption);
        grid.appendChild(figure);

        mountPosterReadyState(slotEl, parsed, posterUrl, titleText, uiStrings, ratio);
      } else {
        var existingSlot = figure.querySelector('.video-slot');
        if (existingSlot) {
          var pBtn = existingSlot.querySelector('.video-poster-btn');
          if (pBtn) pBtn.setAttribute('aria-label', uiStrings.playVideo + (titleText ? ': ' + titleText : ''));
          var fbTitle = existingSlot.querySelector('.video-fallback-title');
          if (fbTitle) fbTitle.textContent = titleText;
          var eBtn = existingSlot.querySelector('.slot-expand-btn');
          if (eBtn) {
            eBtn.setAttribute('aria-label', uiStrings.expandVideo + (titleText ? ': ' + titleText : ''));
            eBtn.setAttribute('title', uiStrings.expandVideo);
          }
        }
      }

      updateCaption(figure, slot, lang);
    }

    var currentFigures = grid.querySelectorAll('.video-item[data-slot-id]');
    for (var r = 0; r < currentFigures.length; r++) {
      if (!keepIds[currentFigures[r].getAttribute('data-slot-id')]) {
        currentFigures[r].remove();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Pricing Selection -> Contact Handoff
  // ---------------------------------------------------------------------------

  function isMobileDevice() {
    return Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
  }

  function buildEmailComposeHref(email, subjectText) {
    var cleanSubject = subjectText ? ('Video editing inquiry — ' + subjectText) : 'Video editing inquiry';
    // Mobile natively opens Mail/Gmail app on mailto:; desktop browsers without OS mail handler use Gmail Web Compose
    if (isMobileDevice()) {
      return 'mailto:' + email + '?subject=' + encodeURIComponent(cleanSubject);
    }
    return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) + '&su=' + encodeURIComponent(cleanSubject);
  }

  function applyEmailLinkAttrs(el, href) {
    if (!el) return;
    el.setAttribute('href', href);
    if (href.indexOf('mailto:') === 0) {
      el.removeAttribute('target');
      el.removeAttribute('rel');
    } else {
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  }

  function updateContactMailtoLinks() {
    var cfg = getConfig();
    var contact = (cfg && cfg.contact) || {};
    var email = contact.emailAddress || 'vanyaslavskiy@gmail.com';
    var subjectText = selectedTierCustomText ? selectedTierCustomText.trim() : '';
    var fullEmailHref = buildEmailComposeHref(email, subjectText);

    applyEmailLinkAttrs(document.getElementById('contact-cta'), fullEmailHref);
    applyEmailLinkAttrs(document.getElementById('contact-email-link'), fullEmailHref);
    applyEmailLinkAttrs(document.getElementById('contact-email-icon-link'), fullEmailHref);

    var extraLinks = document.querySelectorAll('#contact-extra-emails-list [data-extra-email]');
    for (var e = 0; e < extraLinks.length; e++) {
      var addr = extraLinks[e].getAttribute('data-extra-email');
      if (addr) {
        applyEmailLinkAttrs(extraLinks[e], buildEmailComposeHref(addr, subjectText));
      }
    }

    var tgBase = contact.telegramHref || 'https://t.me/jirartolstiy';
    var tgHref = subjectText
      ? tgBase + '?text=' + encodeURIComponent('Hi Alex, interested in ' + subjectText)
      : tgBase;
    var tgIds = ['contact-tg-cta', 'contact-tg-link', 'contact-tg-icon-link', 'contact-tg-action-link'];
    for (var i = 0; i < tgIds.length; i++) {
      var tgEl = document.getElementById(tgIds[i]);
      if (tgEl) tgEl.setAttribute('href', tgHref);
    }
  }

  function selectPricingTier(tierId) {
    var cfg = getConfig();
    var items = (cfg && cfg.services && cfg.services.items) || [];
    var tier = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === tierId) {
        tier = items[i];
        break;
      }
    }
    if (!tier) return;

    selectedTierId = tier.id;
    selectedTierCustomText = localize(tier.inquiryLabel, currentLang) || localize(tier.title, currentLang);

    var bar = document.getElementById('selected-tier-bar');
    var input = document.getElementById('selected-tier-input');
    if (input) input.value = selectedTierCustomText;
    if (bar) bar.hidden = false;

    updateContactMailtoLinks();

    var contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }

  function clearSelectedTier() {
    selectedTierId = null;
    selectedTierCustomText = '';
    var bar = document.getElementById('selected-tier-bar');
    var input = document.getElementById('selected-tier-input');
    if (input) input.value = '';
    if (bar) bar.hidden = true;
    updateContactMailtoLinks();
  }

  function bindSelectedTierBar() {
    var input = document.getElementById('selected-tier-input');
    var clearBtn = document.getElementById('selected-tier-clear');
    if (input) {
      input.addEventListener('input', function () {
        selectedTierCustomText = input.value;
        updateContactMailtoLinks();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', clearSelectedTier);
    }
  }

  // ---------------------------------------------------------------------------
  // Main Render / Hydration
  // ---------------------------------------------------------------------------

  function render(langOverride, animateToggle) {
    var config = getConfig();
    if (!config) return;

    var lang = normalizeLang(langOverride || currentLang, config.defaultLang);
    currentLang = lang;
    document.documentElement.setAttribute('lang', lang);

    var brandName = localize(config.brand && config.brand.name, lang) || 'Alex SS';
    var pageTitle = localize(config.brand && config.brand.pageTitle, lang) || 'Video Editing Portfolio';
    document.title = brandName + ' — ' + pageTitle;
    setText('brand-name', brandName);

    // Avatar alt & accessibility label
    var avatarAlt = localize(config.brand && config.brand.avatarAlt, lang) || 'Alex SS avatar';
    var avatarPoster = document.getElementById('hero-avatar-poster');
    if (avatarPoster) avatarPoster.alt = avatarAlt;
    var avatarTrigger = document.getElementById('avatar-trigger');
    if (avatarTrigger) avatarTrigger.setAttribute('aria-label', avatarAlt);

    // Desktop & Mobile Navigation (matching exact section order)
    var nav = config.nav || {};
    var navKeys = ['reel', 'longform', 'about', 'services', 'contact'];
    for (var n = 0; n < navKeys.length; n++) {
      var key = navKeys[n];
      var navText = localize(nav[key], lang);
      setText('nav-' + key, navText);
      var mobileLink = document.querySelector('[data-mobile-nav="' + key + '"]');
      if (mobileLink) mobileLink.textContent = navText;
    }

    // Hero
    var hero = config.hero || {};
    setText('hero-role', localize(hero.role, lang));
    setText('hero-headline', localize(hero.headline, lang));
    setText('hero-tagline', localize(hero.tagline, lang));
    updateCta('hero-cta', localize(hero.ctaLabel, lang), hero.ctaHref || '#reel');
    updateCta('hero-secondary-cta', localize(hero.secondaryCtaLabel, lang), hero.secondaryCtaHref || '#contact');

    if (hero.timeline) {
      setText('nle-header-tag', localize(hero.timeline.headerTag, lang));
      setText('nle-hint', localize(hero.timeline.hint, lang));
      var scrubber = document.getElementById('nle-scrubber');
      if (scrubber) scrubber.setAttribute('aria-label', localize(hero.timeline.sliderLabel, lang) || 'Scrub editing timeline');
    }

    // UI strings
    var ui = config.ui || {};
    var uiStrings = {
      playVideo: localize(ui.playVideo, lang) || 'Play video',
      expandVideo: localize(ui.expandVideo, lang) || 'Open in lightbox',
      closeLightbox: localize(ui.closeLightbox, lang) || 'Close player'
    };

    var closeLightboxBtn = document.getElementById('lightbox-close');
    if (closeLightboxBtn) closeLightboxBtn.setAttribute('aria-label', uiStrings.closeLightbox);

    // Short-Form & Long-Form Showcases
    var reel = config.reel || {};
    setText('reel-heading', localize(reel.heading, lang));
    setText('reel-subtitle', localize(reel.subtitle, lang));
    renderSlotGrid('reel-grid', reel.slots, lang, uiStrings);
    syncReelCarouselDots();

    var longform = config.longform || {};
    setText('longform-heading', localize(longform.heading, lang));
    setText('longform-subtitle', localize(longform.subtitle, lang));
    renderSlotGrid('longform-grid', longform.slots, lang, uiStrings);

    // About + Specs
    var about = config.about || {};
    setText('about-heading', localize(about.heading, lang));
    var aboutBody = document.getElementById('about-body');
    if (aboutBody) {
      var paragraphs = localize(about.paragraphs, lang);
      aboutBody.textContent = '';
      if (Array.isArray(paragraphs)) {
        for (var p = 0; p < paragraphs.length; p++) {
          var pEl = document.createElement('p');
          pEl.textContent = paragraphs[p];
          aboutBody.appendChild(pEl);
        }
      }
    }

    var specsList = document.getElementById('about-specs-list');
    if (specsList && Array.isArray(about.specs)) {
      specsList.textContent = '';
      for (var s = 0; s < about.specs.length; s++) {
        var row = document.createElement('div');
        row.className = 'spec-row';

        var dt = document.createElement('dt');
        dt.className = 'spec-label';
        dt.textContent = localize(about.specs[s].label, lang);

        var dd = document.createElement('dd');
        dd.className = 'spec-value';
        var specVal = localize(about.specs[s].value, lang);
        if (Array.isArray(specVal)) {
          for (var vl = 0; vl < specVal.length; vl++) {
            var lineSpan = document.createElement('span');
            lineSpan.className = 'spec-value-line';
            lineSpan.textContent = specVal[vl];
            dd.appendChild(lineSpan);
          }
        } else {
          dd.textContent = specVal;
        }

        row.appendChild(dt);
        row.appendChild(dd);
        specsList.appendChild(row);
      }
    }

    // Pricing (3 matte cards, single diagonal sheen, zero badges, aligned dividers)
    var services = config.services || {};
    setText('services-heading', localize(services.heading, lang));
    var servicesGrid = document.getElementById('services-grid');
    if (servicesGrid && Array.isArray(services.items)) {
      servicesGrid.textContent = '';
      for (var t = 0; t < services.items.length; t++) {
        (function (item) {
          var card = document.createElement('article');
          card.className = item.featured ? 'tier-card tier-card--featured' : 'tier-card';
          if (item.id) card.setAttribute('data-tier-id', item.id);

          var top = document.createElement('div');
          top.className = 'tier-top';

          var header = document.createElement('div');
          header.className = 'tier-header';

          var title = document.createElement('h3');
          title.className = 'tier-title';
          title.textContent = localize(item.title, lang);
          header.appendChild(title);
          top.appendChild(header);

          var priceBlock = document.createElement('div');
          priceBlock.className = 'tier-price-block';

          var priceRow = document.createElement('div');
          priceRow.className = 'tier-price-row';

          var price = document.createElement('span');
          price.className = 'tier-price';
          price.textContent = localize(item.price, lang);
          priceRow.appendChild(price);

          var unitText = localize(item.unit, lang);
          if (unitText) {
            var unit = document.createElement('span');
            unit.className = 'tier-unit';
            unit.textContent = unitText;
            priceRow.appendChild(unit);
          }
          priceBlock.appendChild(priceRow);

          var priceNoteText = localize(item.priceNote, lang);
          var noteEl = document.createElement('p');
          noteEl.className = priceNoteText ? 'tier-price-note' : 'tier-price-note is-spacer';
          noteEl.textContent = priceNoteText || '\u00A0';
          if (!priceNoteText) noteEl.setAttribute('aria-hidden', 'true');
          priceBlock.appendChild(noteEl);

          top.appendChild(priceBlock);

          var ul = document.createElement('ul');
          ul.className = 'tier-bullets';
          var bullets = localize(item.bullets, lang);
          if (Array.isArray(bullets)) {
            for (var b = 0; b < bullets.length; b++) {
              var li = document.createElement('li');
              li.className = 'tier-bullet';
              li.textContent = bullets[b];
              ul.appendChild(li);
            }
          }
          top.appendChild(ul);
          card.appendChild(top);

          var cta = document.createElement('button');
          cta.type = 'button';
          cta.className = 'tier-cta';
          cta.textContent = localize(item.cta, lang);
          cta.addEventListener('click', function () {
            selectPricingTier(item.id);
          });
          card.appendChild(cta);

          servicesGrid.appendChild(card);
        })(services.items[t]);
      }
      bindTierCardSheen(servicesGrid);
    }

    // Contact & Footer
    var contact = config.contact || {};
    setText('contact-heading', localize(contact.heading, lang));
    setText('contact-body', localize(contact.body, lang));
    setText('contact-tg-label', localize(contact.telegramLabel, lang) || 'Telegram');
    setText('contact-email-channel-label', localize(contact.emailLabel, lang) || 'Email');
    setText('selected-tier-prefix', localize(contact.selectedPrefix, lang) || 'Selected:');
    setText('back-to-top-label', localize(contact.backToTop, lang) || 'Back to top');

    var clearBtn = document.getElementById('selected-tier-clear');
    if (clearBtn) clearBtn.setAttribute('aria-label', localize(contact.clearSelection, lang) || 'Clear selection');

    var tgLink = document.getElementById('contact-tg-link');
    if (tgLink && contact.telegramHandle) {
      tgLink.textContent = contact.telegramHandle;
      if (contact.telegramHref && isSafeUrl(contact.telegramHref, false)) {
        tgLink.setAttribute('href', contact.telegramHref);
      }
    }

    var emailLink = document.getElementById('contact-email-link');
    if (emailLink && contact.emailAddress) {
      emailLink.textContent = contact.emailAddress;
    }

    // Additional / backup emails below primary email
    var extraBlock = document.getElementById('additional-emails-block');
    var extraList = document.getElementById('contact-extra-emails-list');
    var extraEmails = Array.isArray(contact.additionalEmails) ? contact.additionalEmails : [];
    setText('contact-extra-emails-label', localize(contact.additionalEmailsLabel, lang) || 'Additional emails');
    if (extraBlock && extraList) {
      extraList.textContent = '';
      extraBlock.hidden = extraEmails.length === 0;
      var copyBtnTitle = localize(contact.copyEmailLabel, lang) || 'Copy email';
      for (var ae = 0; ae < extraEmails.length; ae++) {
        (function (addr) {
          var li = document.createElement('li');
          li.className = 'contact-extra-email-item';

          var a = document.createElement('a');
          a.className = 'contact-extra-email-link';
          a.setAttribute('data-extra-email', addr);
          var atIdx = addr.indexOf('@');
          if (atIdx > 0) {
            a.appendChild(document.createTextNode(addr.slice(0, atIdx)));
            a.appendChild(document.createElement('wbr'));
            a.appendChild(document.createTextNode(addr.slice(atIdx)));
          } else {
            a.textContent = addr;
          }
          li.appendChild(a);

          var cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'copy-icon-btn copy-icon-btn--sm';
          cBtn.setAttribute('aria-label', copyBtnTitle + ': ' + addr);
          cBtn.setAttribute('title', copyBtnTitle);

          var docSpan = document.createElement('span');
          docSpan.className = 'copy-icon copy-icon--doc';
          docSpan.setAttribute('aria-hidden', 'true');
          var docSvg = createSvgEl('svg', {
            viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none',
            stroke: 'currentColor', 'stroke-width': '1.75',
            'stroke-linecap': 'round', 'stroke-linejoin': 'round'
          });
          docSvg.appendChild(createSvgEl('rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }));
          docSvg.appendChild(createSvgEl('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }));
          docSpan.appendChild(docSvg);

          var chkSpan = document.createElement('span');
          chkSpan.className = 'copy-icon copy-icon--check';
          chkSpan.setAttribute('aria-hidden', 'true');
          var chkSvg = createSvgEl('svg', {
            viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none',
            stroke: 'currentColor', 'stroke-width': '2.1',
            'stroke-linecap': 'round', 'stroke-linejoin': 'round'
          });
          chkSvg.appendChild(createSvgEl('path', { d: 'M5 12.5L10 17.5L19 7.5' }));
          chkSpan.appendChild(chkSvg);

          cBtn.appendChild(docSpan);
          cBtn.appendChild(chkSpan);
          cBtn.addEventListener('click', function () {
            copyEmailWithFeedback(addr, cBtn, a);
          });
          li.appendChild(cBtn);

          extraList.appendChild(li);
        })(extraEmails[ae]);
      }
    }

    if (selectedTierId) {
      var svcItems = (config.services && config.services.items) || [];
      for (var si = 0; si < svcItems.length; si++) {
        if (svcItems[si].id === selectedTierId) {
          selectedTierCustomText = localize(svcItems[si].inquiryLabel, lang);
          var selInput = document.getElementById('selected-tier-input');
          if (selInput) selInput.value = selectedTierCustomText;
          break;
        }
      }
    }

    updateCta('contact-cta', localize(contact.ctaLabel, lang), contact.ctaHref || 'mailto:vanyaslavskiy@gmail.com');
    updateCta('contact-tg-cta', localize(contact.telegramCtaLabel, lang) || 'Chat in Telegram', contact.telegramHref || 'https://t.me/jirartolstiy');
    updateContactMailtoLinks();

    var copyBtn = document.getElementById('copy-email-btn');
    var copyLabel = localize(contact.copyEmailLabel, lang) || 'Copy email';
    if (copyBtn && !copyBtn.classList.contains('is-copied')) {
      copyBtn.setAttribute('aria-label', copyLabel);
      copyBtn.setAttribute('title', copyLabel);
    }

    // Dynamic year in footer colophon
    var currentYear = new Date().getFullYear();
    setText('colophon-copy', '© ' + currentYear + ' ' + brandName);

    // Sync controls
    syncLangToggleUI(lang, Boolean(animateToggle));
    syncThemeToggleUI(false);
    syncMobileMenuLabels();

    if (typeof syncScrollTelemetryFn === 'function') {
      global.requestAnimationFrame(syncScrollTelemetryFn);
    }
  }

  function syncLangToggleUI(lang, animate) {
    var toggle = document.getElementById('lang-toggle');
    if (!toggle) return;
    var buttons = toggle.querySelectorAll('[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    positionSegmentedThumb(toggle, animate);
  }

  // ---------------------------------------------------------------------------
  // Mobile Short-Form Scroll-Snap Carousel Dots (scaleX transform)
  // ---------------------------------------------------------------------------

  function syncReelCarouselDots() {
    var grid = document.getElementById('reel-grid');
    var dotsWrap = document.getElementById('reel-dots');
    if (!grid || !dotsWrap) return;

    var count = grid.querySelectorAll('.video-item').length;
    dotsWrap.textContent = '';
    for (var i = 0; i < count; i++) {
      var dot = document.createElement('span');
      dot.className = i === 0 ? 'carousel-dot is-active' : 'carousel-dot';
      dotsWrap.appendChild(dot);
    }
  }

  function initReelCarouselSnapDots() {
    var grid = document.getElementById('reel-grid');
    var dotsWrap = document.getElementById('reel-dots');
    if (!grid || !dotsWrap) return;

    var rafPending = false;
    function updateActiveDot() {
      rafPending = false;
      var items = grid.querySelectorAll('.video-item');
      var dots = dotsWrap.querySelectorAll('.carousel-dot');
      if (!items.length || !dots.length) return;

      var gridRect = grid.getBoundingClientRect();
      var anchorX = gridRect.left + gridRect.width * 0.35;
      var closestIdx = 0;
      var closestDist = Infinity;

      for (var i = 0; i < items.length; i++) {
        var r = items[i].getBoundingClientRect();
        var itemCenter = r.left + r.width * 0.5;
        var dist = Math.abs(itemCenter - anchorX);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }

      for (var j = 0; j < dots.length; j++) {
        dots[j].classList.toggle('is-active', j === closestIdx);
      }
    }

    grid.addEventListener('scroll', function () {
      if (!rafPending) {
        rafPending = true;
        global.requestAnimationFrame(updateActiveDot);
      }
    }, { passive: true });

    global.addEventListener('resize', updateActiveDot, { passive: true });
    updateActiveDot();
  }

  // ---------------------------------------------------------------------------
  // Theme Switcher (Desktop Segmented + Mobile Drawer Synced)
  // ---------------------------------------------------------------------------

  function normalizeThemePref(pref) {
    if (typeof pref === 'string') {
      var lower = pref.toLowerCase();
      if (SUPPORTED_THEMES.indexOf(lower) !== -1) return lower;
    }
    return 'system';
  }

  function readStoredThemePref() {
    try {
      var saved = global.localStorage && global.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && SUPPORTED_THEMES.indexOf(saved) !== -1) return saved;
    } catch (_err) {}
    return 'system';
  }

  function saveStoredThemePref(pref) {
    try {
      if (global.localStorage) global.localStorage.setItem(THEME_STORAGE_KEY, pref);
    } catch (_err) {}
  }

  function resolveTheme(pref) {
    if (pref === 'dark' || pref === 'light') return pref;
    var prefersDark = Boolean(global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches);
    return prefersDark ? 'dark' : 'light';
  }

  function applyTheme(pref, animate) {
    currentThemePref = normalizeThemePref(pref);
    var resolved = resolveTheme(currentThemePref);
    document.documentElement.setAttribute('data-theme-pref', currentThemePref);
    document.documentElement.setAttribute('data-theme', resolved);
    syncThemeToggleUI(animate);
  }

  function setTheme(pref) {
    var next = normalizeThemePref(pref);
    saveStoredThemePref(next);
    applyTheme(next, true);
  }

  function syncThemeToggleUI(animate) {
    var cfg = getConfig();
    var ui = (cfg && cfg.ui) || {};
    var fullLabels = {
      system: localize(ui.themeSystem, currentLang) || 'System theme',
      dark: localize(ui.themeDark, currentLang) || 'Dark theme',
      light: localize(ui.themeLight, currentLang) || 'Light theme'
    };
    var shortLabels = {
      system: localize(ui.themeSystemShort, currentLang) || 'System',
      dark: localize(ui.themeDarkShort, currentLang) || 'Dark',
      light: localize(ui.themeLightShort, currentLang) || 'Light'
    };

    setText('mobile-theme-label', localize(ui.themeHeading, currentLang) || 'Theme');

    var desktopToggle = document.getElementById('theme-toggle');
    if (desktopToggle) {
      var dBtns = desktopToggle.querySelectorAll('[data-theme-set]');
      for (var i = 0; i < dBtns.length; i++) {
        var mode = dBtns[i].getAttribute('data-theme-set');
        var active = mode === currentThemePref;
        dBtns[i].classList.toggle('is-active', active);
        dBtns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
        if (fullLabels[mode]) {
          dBtns[i].setAttribute('aria-label', fullLabels[mode]);
          dBtns[i].setAttribute('title', fullLabels[mode]);
        }
      }
      positionSegmentedThumb(desktopToggle, animate);
    }

    var mobileToggle = document.getElementById('mobile-theme-toggle');
    if (mobileToggle) {
      var mBtns = mobileToggle.querySelectorAll('[data-theme-set]');
      for (var j = 0; j < mBtns.length; j++) {
        var mMode = mBtns[j].getAttribute('data-theme-set');
        var mActive = mMode === currentThemePref;
        mBtns[j].classList.toggle('is-active', mActive);
        mBtns[j].setAttribute('aria-pressed', mActive ? 'true' : 'false');
        if (shortLabels[mMode]) mBtns[j].textContent = shortLabels[mMode];
      }
    }
  }

  function bindThemeToggle() {
    var containers = [
      document.getElementById('theme-toggle'),
      document.getElementById('mobile-theme-toggle')
    ];
    for (var i = 0; i < containers.length; i++) {
      (function (el) {
        if (!el) return;
        el.addEventListener('click', function (event) {
          var btn = event.target && event.target.closest ? event.target.closest('[data-theme-set]') : null;
          if (!btn || !el.contains(btn)) return;
          setTheme(btn.getAttribute('data-theme-set'));
        });
      })(containers[i]);
    }

    if (global.matchMedia) {
      var mq = global.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if (currentThemePref === 'system') applyTheme('system', false);
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onChange);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Mobile Navigation Drawer (<1040px)
  // ---------------------------------------------------------------------------

  var mobileDrawerCloseTimer = null;

  function syncMobileMenuLabels() {
    var btn = document.getElementById('mobile-menu-btn');
    if (!btn) return;
    var cfg = getConfig();
    var ui = (cfg && cfg.ui) || {};
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute(
      'aria-label',
      expanded ? (localize(ui.menuClose, currentLang) || 'Close menu') : (localize(ui.menuOpen, currentLang) || 'Open menu')
    );
  }

  function closeMobileMenu(restoreFocus) {
    var btn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer || drawer.hidden) return;

    btn.setAttribute('aria-expanded', 'false');
    syncMobileMenuLabels();
    drawer.classList.remove('is-open');

    if (mobileDrawerCloseTimer) global.clearTimeout(mobileDrawerCloseTimer);
    if (prefersReducedMotion()) {
      drawer.hidden = true;
    } else {
      mobileDrawerCloseTimer = global.setTimeout(function () {
        if (btn.getAttribute('aria-expanded') === 'false') {
          drawer.hidden = true;
        }
      }, 185);
    }
    if (restoreFocus) btn.focus();
  }

  function openMobileMenu() {
    var btn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer) return;

    if (mobileDrawerCloseTimer) {
      global.clearTimeout(mobileDrawerCloseTimer);
      mobileDrawerCloseTimer = null;
    }
    drawer.hidden = false;
    void drawer.offsetWidth;
    drawer.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    syncMobileMenuLabels();
  }

  function bindMobileMenu() {
    var btn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-nav-drawer');
    var header = document.querySelector('.topbar');
    if (!btn || !drawer) return;

    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMobileMenu(false);
      else openMobileMenu();
    });

    drawer.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.mobile-nav-link')) {
        closeMobileMenu(false);
      }
    });

    document.addEventListener('click', function (e) {
      if (drawer.hidden) return;
      if (header && header.contains(e.target)) return;
      closeMobileMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeMobileMenu(true);
      }
    });

    global.addEventListener('resize', function () {
      if (global.innerWidth > 1040 && !drawer.hidden) {
        closeMobileMenu(false);
      }
    }, { passive: true });
  }

  // ---------------------------------------------------------------------------
  // Scroll Progress, 40s Topbar Timecode, Active Section & Sheen Scroll Sync
  // ---------------------------------------------------------------------------

  function initScrollTelemetry() {
    var bar = document.getElementById('scroll-progress');
    var tc = document.getElementById('scroll-timecode');
    var sections = ['reel', 'longform', 'about', 'services', 'contact'];
    var rafPending = false;

    function sync() {
      rafPending = false;
      var scrollTop = global.scrollY || document.documentElement.scrollTop || 0;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - global.innerHeight);
      var progress = clamp(scrollTop / maxScroll, 0, 1);

      if (bar) {
        bar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      }
      if (tc) {
        // Unified 40-second scale matching the Hero NLE timeline
        tc.textContent = formatTimecode(progress * 40, 24);
      }

      var activeId = '';
      if (scrollTop + global.innerHeight >= document.documentElement.scrollHeight - 48) {
        activeId = 'contact';
      } else {
        var anchorY = scrollTop + Math.max(200, global.innerHeight * 0.38);
        for (var i = 0; i < sections.length; i++) {
          var el = document.getElementById(sections[i]);
          if (el && el.offsetTop <= anchorY) {
            activeId = sections[i];
          }
        }
      }

      var allLinks = document.querySelectorAll('.topbar-nav .nav-link, .mobile-nav-link');
      for (var j = 0; j < allLinks.length; j++) {
        var href = allLinks[j].getAttribute('href') || '';
        allLinks[j].classList.toggle('is-active', href === '#' + activeId);
      }

      kickSheenLoop();
    }

    syncScrollTelemetryFn = sync;

    global.addEventListener('scroll', function () {
      if (!rafPending) {
        rafPending = true;
        global.requestAnimationFrame(sync);
      }
    }, { passive: true });

    global.addEventListener('resize', sync, { passive: true });
    sync();
  }

  // ---------------------------------------------------------------------------
  // Reliable Copy Email (verifies Clipboard API & execCommand; zero layout shift)
  // ---------------------------------------------------------------------------

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try {
      ok = Boolean(document.execCommand('copy'));
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function selectElementText(el) {
    if (!el || !global.getSelection || !document.createRange) return;
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      var sel = global.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (_err) {}
  }

  function copyEmailWithFeedback(email, btn, fallbackTextEl) {
    var cfg = getConfig();
    var contact = (cfg && cfg.contact) || {};
    var statusEl = document.getElementById('copy-email-status');
    var copiedText = localize(contact.copiedLabel, currentLang) || 'Copied';
    var copyLabel = localize(contact.copyEmailLabel, currentLang) || 'Copy email';
    var manualText = localize(contact.copyManualLabel, currentLang) || 'Copy manually';

    function showSuccess() {
      btn.classList.add('is-copied');
      btn.setAttribute('aria-label', copiedText);
      btn.setAttribute('title', copiedText);
      if (statusEl) statusEl.textContent = copiedText + ': ' + email;

      if (btn._copyResetTimer) global.clearTimeout(btn._copyResetTimer);
      btn._copyResetTimer = global.setTimeout(function () {
        btn.classList.remove('is-copied');
        btn.setAttribute('aria-label', copyLabel + ': ' + email);
        btn.setAttribute('title', copyLabel);
        btn._copyResetTimer = null;
      }, 1600);

      if (copyResetTimer) global.clearTimeout(copyResetTimer);
      copyResetTimer = global.setTimeout(function () {
        if (statusEl) statusEl.textContent = '';
        copyResetTimer = null;
      }, 1600);
    }

    function showFailure() {
      btn.classList.remove('is-copied');
      selectElementText(fallbackTextEl || document.getElementById('contact-email-link'));
      if (statusEl) statusEl.textContent = manualText;
      if (copyResetTimer) global.clearTimeout(copyResetTimer);
      copyResetTimer = global.setTimeout(function () {
        if (statusEl) statusEl.textContent = '';
        copyResetTimer = null;
      }, 3200);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(email).then(showSuccess).catch(function () {
        if (fallbackCopy(email)) showSuccess();
        else showFailure();
      });
    } else {
      if (fallbackCopy(email)) showSuccess();
      else showFailure();
    }
  }

  function bindCopyEmail() {
    var btn = document.getElementById('copy-email-btn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var cfg = getConfig();
      var contact = (cfg && cfg.contact) || {};
      var email = contact.emailAddress || 'vanyaslavskiy@gmail.com';
      copyEmailWithFeedback(email, btn, document.getElementById('contact-email-link'));
    });
  }

  // ---------------------------------------------------------------------------
  // Smooth Anchors & Language Toggle
  // ---------------------------------------------------------------------------

  function bindSmoothAnchors() {
    document.addEventListener('click', function (event) {
      var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href') || '';
      if (href.length <= 1) return;

      if (href === '#top') {
        event.preventDefault();
        global.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
        return;
      }

      var target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  }

  function setLang(lang) {
    var config = getConfig();
    var nextLang = normalizeLang(lang, config && config.defaultLang);
    saveStoredLang(nextLang);
    render(nextLang, true);
  }

  function bindLangToggle() {
    var toggle = document.getElementById('lang-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function (event) {
      var btn = event.target && event.target.closest ? event.target.closest('[data-lang]') : null;
      if (!btn || !toggle.contains(btn)) return;
      var lang = btn.getAttribute('data-lang');
      if (lang && SUPPORTED_LANGS.indexOf(lang) !== -1) {
        setLang(lang);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------

  function init() {
    var config = getConfig();
    if (!config) return;

    currentLang = readStoredLang(config.defaultLang);
    currentThemePref = readStoredThemePref();

    if (!initialized) {
      bindReducedMotionWatcher();
      bindLangToggle();
      bindThemeToggle();
      bindMobileMenu();
      bindSmoothAnchors();
      bindSelectedTierBar();
      bindCopyEmail();
      bindLightbox();
      onReducedMotionChange(function () {
        kickSheenLoop();
      });
      initialized = true;
    }

    applyTheme(currentThemePref, false);
    render(currentLang, false);
    initHeroAvatar();
    initNleTimeline();
    initReelCarouselSnapDots();
    initScrollTelemetry();

    global.addEventListener('resize', function () {
      positionSegmentedThumb(document.getElementById('theme-toggle'), false);
      positionSegmentedThumb(document.getElementById('lang-toggle'), false);
    }, { passive: true });
  }

  global.PortfolioApp = {
    init: init,
    render: render,
    setLang: setLang,
    setTheme: setTheme,
    openLightbox: openLightbox,
    closeLightbox: closeLightbox,
    getLang: function () { return currentLang; },
    getTheme: function () {
      return {
        preference: currentThemePref,
        resolved: document.documentElement.getAttribute('data-theme') || resolveTheme(currentThemePref)
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
