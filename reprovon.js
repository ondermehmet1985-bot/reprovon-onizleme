/* REPROVON — Lightweight Corporate Site Interactions
   Zero external dependencies · Non-module IIFE · Works over HTTP and file:// */

(function () {
  'use strict';

  const LANG_KEY = 'reprovon-lang';
  const THEME_KEY = 'reprovon-theme';
  const html = document.documentElement;
  let currentLang = html.getAttribute('lang') === 'en' ? 'en' : 'tr';
  let currentThemeMode = 'auto';
  let renderVideoUi = () => {};
  let renderThemeUi = () => {};
  let granuleMorphThemeFn = () => {};
  let granuleMorphViewFn = () => {};
  let granuleMorphMotionFn = () => {};

  function resolveTheme(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(nextMode, persist) {
    const mode = (nextMode === 'light' || nextMode === 'dark') ? nextMode : 'auto';
    currentThemeMode = mode;
    const effective = resolveTheme(mode);
    html.dataset.themeMode = mode;
    html.dataset.theme = effective;

    const navLogo = document.getElementById('navLogoImg');
    if (navLogo) {
      const nextSrc = navLogo.getAttribute(effective === 'dark' ? 'data-logo-dark' : 'data-logo-light');
      if (nextSrc && navLogo.getAttribute('src') !== nextSrc) {
        navLogo.setAttribute('src', nextSrc);
      }
    }

    renderThemeUi();
    granuleMorphThemeFn(effective);

    if (persist) {
      try { localStorage.setItem(THEME_KEY, mode); } catch {}
    }
  }

  function initTheme() {
    let saved = 'auto';
    try { saved = localStorage.getItem(THEME_KEY) || 'auto'; } catch {}
    if (saved !== 'light' && saved !== 'dark') saved = 'auto';

    const btn = document.getElementById('themeMenuBtn');
    const menu = document.getElementById('themeMenu');
    const options = menu ? Array.from(menu.querySelectorAll('[data-theme-choice]')) : [];

    renderThemeUi = () => {
      const isEn = currentLang === 'en';
      const effective = resolveTheme(currentThemeMode);
      if (btn) {
        btn.setAttribute('data-mode', currentThemeMode);
        const modeLabel = currentThemeMode === 'dark'
          ? (isEn ? 'Night' : 'Gece')
          : currentThemeMode === 'light'
            ? (isEn ? 'Day' : 'Gündüz')
            : (isEn ? 'Auto' : 'Otomatik');
        btn.setAttribute(
          'aria-label',
          isEn ? `Display theme: ${modeLabel}` : `Görünüm modu: ${modeLabel}`
        );
      }
      options.forEach((opt) => {
        opt.setAttribute('aria-checked', opt.getAttribute('data-theme-choice') === effective ? 'true' : 'false');
      });
    };

    function setMenuOpen(open) {
      if (!btn || !menu) return;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        const drawer = document.getElementById('mobileDrawer');
        const navToggle = document.getElementById('navToggle');
        if (drawer && !drawer.hidden) {
          drawer.hidden = true;
          document.body.classList.remove('nav-locked');
          if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
        }
      }
    }

    if (btn && menu) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(menu.hidden);
      });

      options.forEach((opt) => {
        opt.addEventListener('click', () => {
          const choice = opt.getAttribute('data-theme-choice') || 'auto';
          applyTheme(choice, true);
          setMenuOpen(false);
          btn.focus();
        });
      });

      document.addEventListener('click', (e) => {
        if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) {
          setMenuOpen(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.hidden) {
          setMenuOpen(false);
          btn.focus();
        }
      });
    }

    if (window.matchMedia) {
      const darkMql = window.matchMedia('(prefers-color-scheme: dark)');
      const onScheme = () => {
        if (currentThemeMode === 'auto') applyTheme('auto', false);
      };
      if (darkMql.addEventListener) darkMql.addEventListener('change', onScheme);
      else if (darkMql.addListener) darkMql.addListener(onScheme);
    }

    applyTheme(saved, false);
  }

  // Each static language version has a permanent URL. The optional SPA owns its own routing.
  const localizedFiles = {
    "index": {
      "tr": "index.html",
      "en": "en.html"
    },
    "urunler": {
      "tr": "urunler.html",
      "en": "products.html"
    },
    "uygulamalar": {
      "tr": "uygulamalar.html",
      "en": "applications.html"
    },
    "kalite-laboratuvar": {
      "tr": "kalite-laboratuvar.html",
      "en": "production-quality.html"
    },
    "surdurulebilirlik": {
      "tr": "surdurulebilirlik.html",
      "en": "sustainability.html"
    },
    "hakkimizda": {
      "tr": "hakkimizda.html",
      "en": "about.html"
    },
    "iletisim": {
      "tr": "iletisim.html",
      "en": "contact.html"
    }
  };
  const pairedDocument = document.querySelector('link[rel="alternate"][hreflang="en"]');
  const pageFiles = Object.values(localizedFiles);
  const byFile = new Map(pageFiles.flatMap(pair => [[pair.tr, pair], [pair.en, pair]]));

  function refreshLanguageTargets() {
    if (!pairedDocument) return;
    const pair = localizedFiles[document.body.dataset.page];
    document.querySelectorAll('a.lang-toggle').forEach(a => {
      a.href = pair[a.hreflang] + location.search + location.hash;
    });
  }

  function syncLanguageLinks(lang, persist) {
    const page = localizedFiles[document.body.dataset.page];
    if (!pairedDocument || !page) return;
    const alternate = lang === 'en' ? 'tr' : 'en';
    const url = document.querySelector('link[hreflang="' + lang + '"]').href;
    const description = document.querySelector('meta[name="description"]');
    description.content = description.getAttribute('data-desc-' + lang);
    document.querySelector('link[rel="canonical"]').href = url;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description.content;
    document.querySelector('meta[property="og:url"]').content = url;
    document.querySelector('meta[property="og:locale"]').content = lang === 'en' ? 'en_US' : 'tr_TR';
    const menu = document.getElementById('navToggle');
    if (menu) {
      const open = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-label', lang === 'en'
        ? (open ? 'Close menu' : 'Open menu')
        : (open ? 'Menüyü kapat' : 'Menüyü aç'));
    }
    document.querySelectorAll('a[href]').forEach(a => {
      if (a.classList.contains('lang-toggle')) {
        a.hreflang = alternate;
        a.href = page[alternate] + location.search + location.hash;
        return;
      }
      const href = a.getAttribute('href');
      const file = href.split(/[?#]/, 1)[0];
      const pair = byFile.get(file);
      if (pair && file !== pair[lang]) a.setAttribute('href', pair[lang] + href.slice(file.length));
    });
    if (persist && /^https?:$/.test(location.protocol)) {
      // Keep the current section, sample choices and unsent fields intact.
      try { history.replaceState(history.state, '', page[lang] + location.search + location.hash); }
      catch { /* A sandbox may restrict history changes. Keep the translated document. */ }
    }
  }

  function applyLang(nextLang, persist) {
    const lang = nextLang === 'en' ? 'en' : 'tr';
    currentLang = lang;
    html.lang = lang;

    const pageTitle = document.body && document.body.getAttribute('data-title-' + lang);
    if (pageTitle) {
      document.title = pageTitle;
    }

    document.querySelectorAll('[data-tr][data-en]').forEach((el) => {
      const val = el.getAttribute('data-' + lang);
      if (val !== null) {
        if (el.tagName === 'OPTION') {
          el.textContent = val;
        } else {
          el.innerHTML = val;
        }
      }
    });

    document.querySelectorAll('[data-aria-tr][data-aria-en]').forEach((el) => {
      const val = el.getAttribute('data-aria-' + lang);
      if (val !== null) el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-alt-tr][data-alt-en]').forEach((el) => {
      const val = el.getAttribute('data-alt-' + lang);
      if (val !== null) el.setAttribute('alt', val);
    });

    document.querySelectorAll('.lang-toggle').forEach((btn) => {
      if (btn.tagName === 'BUTTON') btn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
      btn.setAttribute('aria-label', lang === 'en' ? 'Türkçe diline geç' : 'Switch language to English');
      const trOpt = btn.querySelector('[data-lang-opt="tr"]');
      const enOpt = btn.querySelector('[data-lang-opt="en"]');
      if (trOpt) trOpt.classList.toggle('is-current', lang === 'tr');
      if (enOpt) enOpt.classList.toggle('is-current', lang === 'en');
    });

    syncLanguageLinks(lang, persist);
    renderVideoUi();
    renderThemeUi();
    if (typeof counterResetLangFn === 'function') counterResetLangFn();
    if (typeof homeKineticLangFn === 'function') homeKineticLangFn();
    if (typeof hairlineProcessLangFn === 'function') hairlineProcessLangFn();
    if (typeof hairlineLabLangFn === 'function') hairlineLabLangFn();
    if (typeof sdgLangFn === 'function') sdgLangFn();
    formLangFn();
    mobileRequestLangFn();
    scrollRefreshFn();

    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch {}
    }
  }

  function initLang() {
    let saved = html.lang;
    if (!pairedDocument) {
      try { saved = localStorage.getItem(LANG_KEY) || 'tr'; } catch {}
    } else {
      window.addEventListener('popstate', () => {
        const file = location.pathname.split('/').pop() || 'index.html';
        const pair = byFile.get(file);
        if (!pair) return;
        const lang = file === pair.en ? 'en' : 'tr';
        if (currentLang !== lang) applyLang(lang, false);
      });
      window.addEventListener('hashchange', refreshLanguageTargets);
    }
    applyLang(saved === 'en' ? 'en' : 'tr', false);

    document.querySelectorAll('.lang-toggle').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        if (btn.tagName === 'A') {
          if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button > 0) return;
          event.preventDefault();
        }
        applyLang(currentLang === 'tr' ? 'en' : 'tr', true);
      });
    });
  }

  function initHeroVideo() {
    const video = document.getElementById('heroGranuleVideo');
    const pauseBtn = document.getElementById('heroVideoPauseBtn');

    if (!video) {
      renderVideoUi = () => {};
      window.ReprovonSite = window.ReprovonSite || {};
      window.ReprovonSite.syncHeroVideo = () => {};
      return;
    }

    const heroSection = video.closest('.hero');
    const motionMql = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const isReduced = () => Boolean(motionMql && motionMql.matches);
    let userPaused = isReduced();
    let viewActive = true;
    let inView = true;
    let videoFailed = false;

    function enterFallback() {
      videoFailed = true;
      if (heroSection) heroSection.classList.add('is-video-fallback');
      if (pauseBtn) pauseBtn.hidden = true;
      try { video.pause(); } catch {}
    }

    function clearFallback() {
      videoFailed = false;
      if (heroSection) heroSection.classList.remove('is-video-fallback');
      if (pauseBtn) pauseBtn.hidden = false;
    }

    function updateUi() {
      if (!pauseBtn) return;
      const isEn = currentLang === 'en';
      pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      const txtEl = pauseBtn.querySelector('.hero__pause-txt');
      if (txtEl) {
        txtEl.textContent = userPaused ? (isEn ? 'Play' : 'Oynat') : (isEn ? 'Pause' : 'Duraklat');
      }
      pauseBtn.setAttribute(
        'aria-label',
        userPaused
          ? (isEn ? 'Play granule video' : 'Granül videosunu oynat')
          : (isEn ? 'Pause granule video' : 'Granül videosunu duraklat')
      );
    }

    function syncPlayback() {
      if (videoFailed) {
        try { video.pause(); } catch {}
        return;
      }
      if (userPaused || !viewActive || !inView) {
        try { video.pause(); } catch {}
      } else {
        try {
          const p = video.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {}
      }
      updateUi();
    }

    renderVideoUi = updateUi;

    video.addEventListener('error', enterFallback);
    const sources = Array.from(video.querySelectorAll('source'));
    let failedSources = 0;
    sources.forEach((srcEl, idx) => {
      srcEl.addEventListener('error', () => {
        failedSources += 1;
        if (idx === sources.length - 1 || failedSources >= sources.length) {
          enterFallback();
        }
      });
    });

    const onReady = () => {
      if (video.videoWidth > 0) {
        clearFallback();
        syncPlayback();
      }
    };
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('canplay', onReady);

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        if (videoFailed) return;
        userPaused = !userPaused;
        syncPlayback();
      });
    }

    if (motionMql) {
      const onReduced = (e) => {
        userPaused = Boolean(e.matches);
        syncPlayback();
      };
      if (motionMql.addEventListener) motionMql.addEventListener('change', onReduced);
      else if (motionMql.addListener) motionMql.addListener(onReduced);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === video) {
              inView = entry.isIntersecting;
              syncPlayback();
            }
          });
        },
        { threshold: 0.05 }
      );
      io.observe(video);
    }

    window.ReprovonSite = window.ReprovonSite || {};
    window.ReprovonSite.syncHeroVideo = (active) => {
      viewActive = Boolean(active);
      if (viewActive) inView = true;
      syncPlayback();
    };

    const checkVideoDead = () => {
      if (!videoFailed && video.videoWidth === 0 && (video.error || video.networkState === 3)) {
        enterFallback();
      }
    };
    window.addEventListener('load', checkVideoDead, { once: true });

    if (video.error || video.networkState === 3) {
      enterFallback();
    } else {
      syncPlayback();
    }
  }

  function returnToPageStart() {
    const view = document.querySelector('.spa-view:not([hidden])');
    if (location.hash) {
      const base = location.pathname + location.search;
      const key = view ? view.dataset.view : '';
      const state = key ? { ...history.state, view: key, section: '' } : history.state;
      try {
        history.replaceState(state, '', base + (key ? '#' + key : ''));
        refreshLanguageTargets();
      } catch {} // Local documents may disallow rewriting history.
    }
    const logo = document.querySelector('.site-header .brand-logo');
    if (logo) logo.focus({ preventScroll: true });
    const quickJump = isReducedMotion() || window.scrollY > window.innerHeight * 1.5;
    window.scrollTo({ left: 0, top: 0, behavior: quickJump ? 'auto' : 'smooth' });
  }

  // The desktop links remain the single source of section names and anchors.
  const mobilePickers = new WeakMap();

  function initMobileSections() {
    const top = document.getElementById('backToTop');
    if (top) top.addEventListener('click', returnToPageStart);
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
    const narrow = window.matchMedia('(max-width: 1023px)');
    const icon = (path, size) => '<svg aria-hidden="true" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
    const listIcon = icon('M3 6h1M3 12h1M3 18h1M8 6h13M8 12h13M8 18h13', 19);
    const sectionWord = '<span data-tr="Bölümler" data-en="Sections">' + (currentLang === 'en' ? 'Sections' : 'Bölümler') + '</span>';

    document.querySelectorAll('.jumpnav-bar').forEach((bar, i) => {
      const main = bar.closest('main');
      const originals = Array.from(bar.querySelectorAll('.page-jumpnav a[href^="#"]'));
      if (!main || originals.length < 3) return;
      const scope = main.closest('.spa-view') || document;
      const id = 'sectionPicker-' + i;
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'section-trigger';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', id);
      trigger.innerHTML = listIcon + sectionWord + '<span class="section-place"></span>' + icon('M6 9l6 6 6-6', 16);
      const place = trigger.querySelector('.section-place');
      const dialog = document.createElement('dialog');
      dialog.className = 'section-picker';
      dialog.id = id;
      dialog.setAttribute('aria-labelledby', id + '-label');
      dialog.innerHTML = '<div class="picker-top">' + listIcon + '<span id="' + id + '-label">' + sectionWord +
        '</span><button type="button" aria-label="Bölümleri kapat" data-aria-tr="Bölümleri kapat" data-aria-en="Close sections">' +
        icon('M6 6l12 12M18 6L6 18',20) + '</button></div><nav class="pick-list" aria-labelledby="' + id + '-label"></nav>';
      const list = dialog.querySelector('nav');
      const close = dialog.querySelector('button');
      close.setAttribute('aria-label', close.getAttribute('data-aria-' + currentLang));
      const choices = originals.map((link, j) => {
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.innerHTML = '<span class="pick-num" aria-hidden="true">' + String(j + 1).padStart(2, '0') +
          '</span><span class="pick-title"></span>' + icon('M12 4v16M6 14l6 6 6-6', 16);
        const title = a.querySelector('.pick-title');
        for (const lang of ['tr', 'en']) {
          title.dataset[lang] = (link.dataset[lang] || link.textContent).replace(/\s*→\s*$/, '');
        }
        title.textContent = title.dataset[currentLang];
        a.addEventListener('click', e => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          dismiss();
          // Keep normal anchor navigation and the SPA's existing history handler.
          const target = document.getElementById(a.hash.slice(1));
          requestAnimationFrame(() => {
            if (!target || !target.getClientRects().length) return;
            const heading = target.querySelector('h2, h1') || target;
            if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
          });
        });
        list.append(a);
        return a;
      });
      let active = -2, lastLanguage = '';
      const refresh = link => {
        const index = originals.indexOf(link);
        if (active === index && lastLanguage === currentLang) return;
        active = index;
        lastLanguage = currentLang;
        choices.forEach((a, j) => {
          if (j === active) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
        place.textContent = index < 0 ? choices.length + (currentLang === 'tr' ? ' başlık' : ' topics')
          : choices[index].querySelector('.pick-title').dataset[currentLang];
        trigger.setAttribute('aria-label', (currentLang === 'tr' ? 'Bölümler, ' : 'Sections, ') + place.textContent);
      };
      function restore() {
        if (dialog.open) return;
        trigger.setAttribute('aria-expanded', 'false');
        document.documentElement.classList.remove('section-picking');
      }
      function dismiss() {
        if (dialog.open) dialog.close();
        restore();
      }
      trigger.addEventListener('click', () => {
        if (dialog.open || !narrow.matches) return;
        scrollRefreshFn();
        trigger.setAttribute('aria-expanded', 'true');
        dialog.showModal();
        document.documentElement.classList.add('section-picking');
        const current = choices[Math.max(0, active)];
        current.focus({ preventScroll: true });
        list.scrollTop = Math.max(0, current.offsetTop - (list.clientHeight - current.offsetHeight) / 2);
      });
      close.addEventListener('click', dismiss);
      dialog.addEventListener('close', restore);
      dialog.addEventListener('click', e => {
        if (e.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (e.clientY < box.top || e.clientY > box.bottom) dismiss();
      });
      const cancelOnChange = () => { if (dialog.open) dismiss(); };
      if (narrow.addEventListener) narrow.addEventListener('change', cancelOnChange);
      window.addEventListener('popstate', cancelOnChange);
      window.addEventListener('hashchange', cancelOnChange);
      main.prepend(trigger);
      main.append(dialog);
      main.classList.add('mobile-sections');
      mobilePickers.set(scope, { refresh, trigger });
      refresh(null);
    });
  }

  function initMobileNav() {
    const toggle = document.getElementById('navToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute(
        'aria-label',
        open
          ? (currentLang === 'en' ? 'Close menu' : 'Menüyü kapat')
          : (currentLang === 'en' ? 'Open menu' : 'Menüyü aç')
      );
      drawer.hidden = !open;
      document.body.classList.toggle('nav-locked', open);
      if (open) {
        const themeMenu = document.getElementById('themeMenu');
        const themeBtn = document.getElementById('themeMenuBtn');
        if (themeMenu && !themeMenu.hidden) {
          themeMenu.hidden = true;
          if (themeBtn) themeBtn.setAttribute('aria-expanded', 'false');
        }
      }
    }

    toggle.addEventListener('click', () => {
      setOpen(drawer.hidden);
    });

    drawer.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('a[href]')) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    if (window.matchMedia) {
      const wideMql = window.matchMedia('(min-width: 1024px)');
      const onWide = (e) => {
        if (e.matches && !drawer.hidden) setOpen(false);
      };
      if (wideMql.addEventListener) wideMql.addEventListener('change', onWide);
    }

    setOpen(false);
  }

  let mobileRequestLangFn = () => {};
  let mobileRequestPrefill = () => {};
  function initMobileSample() {
    const slot = document.getElementById('sampleForm');
    const form = document.getElementById('mobileSample');
    if (!form || !slot) return;
    const q = selector => form.querySelector(selector);
    const first = q('.first');
    const second = q('.second');
    const status = q('.rq-status');
    const field = k => form.elements.namedItem(k);
    const value = k => field(k).value.trim();
    const problem = k => document.getElementById('rq-' + k + '-error');
    const groups = {};
    const selected = {kind: 'sample', grade: '', use: ''};
    const local = (tr, en) => currentLang === 'en' ? en : tr;
    const label = k => {
      const v = selected[k];
      if (k === 'grade') return v === 'suggest' ? local('Ürün önerisi istiyorum', 'Please recommend a grade') : 'rGPPS ' + v;
      if (k === 'use' && v === 'other') return value('other');
      if (k === 'kind' && v === 'both') return local('Numune ve fiyat teklifi', 'Sample and quote');
      const btn = groups[k].find(b => b.dataset[k] === v);
      return btn ? btn.textContent.trim() : '';
    };
    function summary() {
      for (const k of ['kind', 'grade', 'use']) q('[data-summary="' + k + '"]').textContent = label(k);
    }
    mobileRequestLangFn = () => {
      form.querySelectorAll('[data-hint-tr]').forEach(input => {
        input.placeholder = input.getAttribute('data-hint-' + currentLang);
      });
      if (!second.hidden) summary();
    };
    function mark(k, invalid) {
      problem(k).hidden = !invalid;
      field(k).setAttribute('aria-invalid', invalid ? 'true' : 'false');
    }
    function pick(k, v) {
      selected[k] = v;
      for (const b of groups[k]) b.setAttribute('aria-pressed', b.dataset[k] === v ? 'true' : 'false');
      if (k !== 'kind') problem(k).hidden = true;
      if (k === 'use') {
        q('.other').hidden = v !== 'other';
        field('other').required = v === 'other';
        mark('other', false);
      }
      status.hidden = true;
    }
    for (const k of ['kind','grade','use']) {
      groups[k] = Array.from(form.querySelectorAll('[data-' + k + ']'));
      for (const b of groups[k]) {
        b.addEventListener('click', () => {
          pick(k, b.dataset[k]);
          if (k === 'use' && selected.use === 'other') field('other').focus();
        });
      }
    }
    function showStep(step, focus) {
      first.hidden = step !== first;
      second.hidden = step !== second;
      if (step === second) summary();
      if (focus) {
        step.querySelector('h3').focus({preventScroll: true});
        slot.scrollIntoView({block: 'start', behavior: 'instant'});
      }
      scrollRefreshFn();
    }
    function advance() {
      problem('grade').hidden = !!selected.grade;
      problem('use').hidden = !!selected.use;
      const incomplete = selected.use === 'other' && value('other').length < 2;
      mark('other', incomplete);
      if (!selected.grade) return groups.grade[0].focus();
      if (!selected.use) return groups.use[0].focus();
      if (incomplete) return field('other').focus();
      showStep(second, true);
    }
    q('.next').addEventListener('click', advance);
    q('.rq-edit').addEventListener('click', () => showStep(first, true));
    for (const k of ['company','email','other']) {
      field(k).addEventListener('input', () => mark(k, false));
    }
    form.addEventListener('input', () => { status.hidden = true; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!first.hidden) return advance();
      const company = value('company');
      const email = value('email');
      const invalidCompany = company.length < 2;
      const invalidEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      mark('company', invalidCompany);
      mark('email', invalidEmail);
      if (invalidCompany || invalidEmail) return field(invalidCompany ? 'company' : 'email').focus();
      const titleGrade = selected.grade === 'suggest' ? local('Ürün önerisi', 'Grade recommendation') : label('grade');
      const title = ['[REPROVON] ' + label('kind'), titleGrade, label('use'), company].join(' · ');
      const lines = [
        local('Merhaba,', 'Hello,'), '',
        local('Talep türü', 'Request') + ' · ' + label('kind'),
        local('Ürün', 'Grade') + ' · ' + label('grade'),
        local('Kullanım alanı', 'Application') + ' · ' + label('use')
      ];
      if (value('notes')) lines.push(local('Talep notu', 'Notes') + ' · ' + value('notes'));
      lines.push('', local('Teşekkürler,', 'Thank you,'));
      if (value('name')) lines.push(value('name'));
      lines.push(company, email);
      const subject = encodeURIComponent(title);
      const body = encodeURIComponent(lines.join('\r\n'));
      status.hidden = false;
      window.location.href = 'mailto:info@reprovon.com?subject=' + subject + '&body=' + body;
    });
    const originalTopic = document.getElementById('f-topic');
    const other = slot.querySelector('.rq-to-other');
    const back = slot.querySelector('.rq-to-sample');
    mobileRequestPrefill = topic => {
      const grade = ['Honey','Crystal','Black'].find(v => topic === 'rGPPS ' + v);
      const sample = grade || topic === 'Numune & Fiyat Teklifi';
      slot.classList.toggle('rq-classic', !sample);
      if (sample) {
        if (grade) pick('grade', grade);
        showStep(first, false);
      }
    };
    other.addEventListener('click', () => {
      if (originalTopic.selectedIndex < 4) originalTopic.value = 'Genel Bilgi';
      slot.classList.add('rq-classic');
      slot.scrollIntoView({block: 'start', behavior: 'instant'});
      originalTopic.focus({preventScroll: true});
      scrollRefreshFn();
    });
    back.addEventListener('click', () => {
      slot.classList.remove('rq-classic');
      showStep(second.hidden ? first : second, true);
    });
    slot.classList.add('rq-ready');
    mobileRequestLangFn();
  }

  function applyTopicPrefill(topicValue) {
    const topicEl = document.getElementById('f-topic');
    if (!topicEl || !topicValue) return;
    const match = Array.from(topicEl.options).find(
      (opt) => opt.value.toLowerCase() === topicValue.toLowerCase()
    );
    if (match) {
      topicEl.value = match.value;
      mobileRequestPrefill(match.value);
    }
  }

  function initSampleForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    try {
      const params = new URLSearchParams(window.location.search || '');
      const t = params.get('topic');
      if (t) applyTopicPrefill(t);
    } catch {}

    document.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('[data-select-topic]') : null;
      if (link) {
        applyTopicPrefill(link.getAttribute('data-select-topic') || '');
      }
    });

    const statusEl = document.getElementById('formStatus');
    const topicEl = document.getElementById('f-topic');
    let status = null;

    formLangFn = () => {
      if (!statusEl || !status) return;
      const en = currentLang === 'en';
      if (status.invalidCount) {
        const count = status.invalidCount;
        statusEl.textContent = en
          ? (count === 1 ? 'Please check the required field.' : `Please check the ${count} required fields.`)
          : `Lütfen ${count} zorunlu alanı kontrol edin.`;
        return;
      }
      const topic = status.option.textContent.trim();
      statusEl.textContent = en
        ? `Inquiry prepared for ${status.company} (${topic}). Opening your email app to contact info@reprovon.com.`
        : `${status.company} için ${topic} talebiniz hazırlandı. info@reprovon.com adresine e-posta istemciniz yönlendiriliyor.`;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isEn = currentLang === 'en';
      const requiredFields = [
        { id: 'f-name', errId: 'f-name-err', check: (v) => v.trim().length >= 2 },
        { id: 'f-email', errId: 'f-email-err', check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
        { id: 'f-company', errId: 'f-company-err', check: (v) => v.trim().length >= 2 },
        { id: 'f-notes', errId: 'f-notes-err', check: (v) => v.trim().length >= 3 },
      ];

      let invalidCount = 0;
      let firstInvalid = null;

      requiredFields.forEach(({ id, errId, check }) => {
        const input = document.getElementById(id);
        const errEl = document.getElementById(errId);
        if (!input || !errEl) return;
        const ok = check(input.value || '');
        input.setAttribute('aria-invalid', ok ? 'false' : 'true');
        errEl.hidden = ok;
        if (!ok) {
          invalidCount += 1;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (invalidCount > 0) {
        status = { invalidCount };
        formLangFn();
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = document.getElementById('f-name').value.trim();
      const email = document.getElementById('f-email').value.trim();
      const company = document.getElementById('f-company').value.trim();
      const option = topicEl.options[topicEl.selectedIndex];
      const topic = option.textContent.trim();
      const notes = document.getElementById('f-notes').value.trim();
      const prefix = isEn ? '[REPROVON]' : '[REPROVON Numune / Teklif]';
      const subject = encodeURIComponent(`${prefix} ${topic} — ${company}`);
      const body = encodeURIComponent(isEn
        ? `Name: ${name}\nCompany: ${company}\nEmail: ${email}\nTopic: ${topic}\n\nDetails:\n${notes}`
        : `Ad Soyad / Name: ${name}\nFirma / Company: ${company}\nE-posta / Email: ${email}\nKonu / Topic: ${topic}\n\nDetay / Details:\n${notes}`
      );
      status = { company, option };
      formLangFn();
      try {
        window.location.href = `mailto:info@reprovon.com?subject=${subject}&body=${body}`;
      } catch {}
    });
  }

  const motionMqlGlobal = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReducedMotion = () => Boolean(motionMqlGlobal && motionMqlGlobal.matches);

  let revealRefreshFn = () => {};
  let revealForceAllFn = () => {};
  let counterRefreshFn = () => {};
  let counterResetLangFn = () => {};
  let counterFinishAllFn = () => {};
  let scrollRefreshFn = () => {};
  let homeKineticLangFn = () => {};
  let homeKineticScrollFn = () => {};
  let processTimelineScrollFn = () => {};
  let hairlineProcessLangFn = () => {};
  let hairlineProcessViewFn = () => {};
  let hairlineLabLangFn = () => {};
  let hairlineLabViewFn = () => {};
  let sdgLangFn = () => {};
  let formLangFn = () => {};

  function initSectorShowcase() {
    document.querySelectorAll('.sector-showcase').forEach((root) => {
      const tabs = Array.from(root.querySelectorAll('.sector-arc[role="tab"]'));
      const panels = Array.from(root.querySelectorAll('.sector-detail__panel[role="tabpanel"]'));
      if (!tabs.length || !panels.length) return;

      const activate = (idx, moveFocus) => {
        const clamped = ((idx % tabs.length) + tabs.length) % tabs.length;
        tabs.forEach((tab, i) => {
          const active = i === clamped;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
          tab.setAttribute('tabindex', active ? '0' : '-1');
          if (active && moveFocus) tab.focus();
        });
        panels.forEach((panel, i) => {
          panel.hidden = i !== clamped;
        });
      };

      tabs.forEach((tab, idx) => {
        tab.addEventListener('mouseenter', () => activate(idx, false));
        tab.addEventListener('click', () => {
          activate(idx, false);
          const targetId = tab.dataset.sectorTarget;
          const target = targetId ? document.getElementById(targetId) : null;
          if (!target) return;
          target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
          if (!document.querySelector('.spa-view') && history && history.replaceState) {
            history.replaceState(null, '', '#' + targetId);
            refreshLanguageTargets();
          }
        });
        tab.addEventListener('focus', () => activate(idx, false));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            activate(idx + 1, true);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activate(idx - 1, true);
          } else if (e.key === 'Home') {
            e.preventDefault();
            activate(0, true);
          } else if (e.key === 'End') {
            e.preventDefault();
            activate(tabs.length - 1, true);
          }
        });
      });

      activate(0, false);
    });
  }

  function initPolicyTabs() {
    document.querySelectorAll('[data-policy-tabs]').forEach((root) => {
      const tabs = Array.from(root.querySelectorAll('.policy-tab[role="tab"]'));
      const panels = Array.from(root.querySelectorAll('.policy-panel[role="tabpanel"]'));
      if (!tabs.length || !panels.length) return;

      const activate = (idx, moveFocus) => {
        const clamped = ((idx % tabs.length) + tabs.length) % tabs.length;
        tabs.forEach((tab, i) => {
          const active = i === clamped;
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
          tab.setAttribute('tabindex', active ? '0' : '-1');
          tab.classList.toggle('is-active', active);
          if (active && moveFocus) tab.focus();
        });
        panels.forEach((panel, i) => {
          panel.hidden = i !== clamped;
        });
        root.dispatchEvent(new Event('policychange'));
      };

      tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activate(idx, false));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            activate(idx + 1, true);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            activate(idx - 1, true);
          } else if (e.key === 'Home') {
            e.preventDefault();
            activate(0, true);
          } else if (e.key === 'End') {
            e.preventDefault();
            activate(tabs.length - 1, true);
          }
        });
      });

      window.ReprovonSite = window.ReprovonSite || {};
      window.ReprovonSite.openPolicyTab = (id) => {
        const matchIdx = panels.findIndex((p) => p.id === id);
        if (matchIdx >= 0) activate(matchIdx, false);
      };

      const hash = (window.location.hash || '').replace(/^#/, '');
      const initialIdx = hash ? panels.findIndex((p) => p.id === hash || hash.endsWith('--' + p.id)) : -1;
      activate(initialIdx >= 0 ? initialIdx : 0, false);
    });
  }

  function initFaqAccordion() {
    document.querySelectorAll('[data-faq-accordion]').forEach((root) => {
      const triggers = Array.from(root.querySelectorAll('.faq-trigger'));
      if (!triggers.length) return;

      const setOpen = (btn, open) => {
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        const item = btn.closest('.faq-item');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (panel) panel.hidden = !open;
        if (item) item.classList.toggle('is-open', open);
      };

      triggers.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          const isOpen = btn.getAttribute('aria-expanded') === 'true';
          const opening = !isOpen;
          if (opening) {
            triggers.forEach((other) => {
              if (other !== btn) setOpen(other, false);
            });
          }
          setOpen(btn, opening);
        });

        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            triggers[(idx + 1) % triggers.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            triggers[(idx - 1 + triggers.length) % triggers.length].focus();
          } else if (e.key === 'Home') {
            e.preventDefault();
            triggers[0].focus();
          } else if (e.key === 'End') {
            e.preventDefault();
            triggers[triggers.length - 1].focus();
          }
        });
      });
    });
  }

  // Mobile policy reader. Keep the existing translated articles and desktop controls.
  function initPolicyReaders() {
    const sections = document.querySelectorAll(
      '#isg-politikasi, #cevre-politikasi, #kalite-politikasi, #kurumsal-politikalar .policy-panel'
    );
    if (!sections.length) return;
    const mobile = window.matchMedia('(max-width: 767px)');
    const ohs = document.getElementById('isg-politikasi');
    const tabs = document.querySelector('#kurumsal-politikalar [data-policy-tabs]');
    const articles = new Map();
    const make = (tag, cls) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (tag === 'button') node.type = 'button';
      return node;
    };
    const label = (source, tag = 'span') => {
      const el = make(tag);
      for (const lang of ['tr', 'en']) el.dataset[lang] = source.dataset[lang].replace(/\s*→$/, '');
      el.textContent = el.dataset[currentLang];
      return el;
    };

    for (const section of sections) {
      const grid = section.querySelector('.editorial-grid--2');
      if (!grid) continue;
      const cards = Array.from(grid.querySelectorAll('.editorial-block'));
      const labels = section === ohs ? Array.from(section.querySelectorAll('.ohs-ruler__pillar-label'))
        : cards.map(card => card.querySelector('h3'));
      if (cards.length !== 4 || labels.length !== 4 || labels.some(l => !l || !l.dataset.tr || !l.dataset.en)) continue;

      const tiles = make('div', 'pr-tiles');
      tiles.setAttribute('role', 'group');
      tiles.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby'));
      const select = index => {
        cards.forEach((card, i) => {
          card.classList.toggle('pr-current', i === index);
          tiles.children[i].setAttribute('aria-pressed', String(i === index));
        });
      };
      cards.forEach((card, index) => {
        const number = make('span', 'pr-number');
        number.textContent = card.querySelector('.editorial-block__num').textContent;
        if (!card.id) card.id = section.id + '-ilke-' + number.textContent;
        const button = make('button');
        button.append(number, label(labels[index]));
        button.setAttribute('aria-controls', card.id);
        articles.set(card.id, () => {
          if (section.classList.contains('policy-panel')) window.ReprovonSite.openPolicyTab(section.id);
          select(index);
        });
        button.addEventListener('click', () => {
          select(index);
          // Leave room for the sticky section picker and floating return button.
          const top = tiles.getBoundingClientRect().top;
          const inset = parseFloat(getComputedStyle(tiles).scrollMarginTop);
          if (top < inset - 1 || (top > inset + 1 && grid.getBoundingClientRect().bottom > window.innerHeight - 62)) {
            tiles.scrollIntoView({ block: 'start', behavior: isReducedMotion() ? 'instant' : 'smooth' });
          }
        });
        tiles.append(button);
      });
      select(0);
      grid.before(tiles);
      grid.classList.add('pr-grid');
      grid.setAttribute('aria-live', 'polite');
      grid.setAttribute('aria-atomic', 'true');
      section.classList.add('pr-ready');
    }

    if (ohs && ohs.classList.contains('pr-ready')) {
      const ruler = ohs.querySelector('[data-ohs-ruler]');
      const stats = make('button', 'pr-metrics');
      stats.setAttribute('aria-controls', ruler.id);
      stats.setAttribute('aria-expanded', 'false');
      ruler.querySelectorAll('.ohs-metric').forEach(metric => {
        const fact = make('span');
        fact.append(label(metric.querySelector('.ohs-metric__val'), 'strong'), label(metric.querySelector('.ohs-metric__title')));
        stats.append(fact);
      });
      const tags = ohs.querySelector('.meta-tags').cloneNode(true);
      tags.classList.add('pr-tags');
      ruler.append(tags);
      stats.addEventListener('click', () => {
        stats.setAttribute('aria-expanded', String(stats.getAttribute('aria-expanded') !== 'true'));
      });
      ruler.before(stats);
    }

    if (tabs && ohs) {
      const choices = [ohs, document.getElementById('cevre-politikasi'), ...tabs.querySelectorAll('.policy-panel')];
      const names = choices.map(section => section.matches('.policy-panel')
        ? tabs.querySelector('[aria-controls="' + section.id + '"] .policy-tab__title')
        : document.querySelector('.page-jumpnav a[href="#' + section.id + '"]'));
      if (names.every(Boolean) && choices.every(c => c.classList.contains('pr-ready'))) {
        const menuFor = section => section.matches('.policy-panel') ? tabs : section.querySelector('.wrap');
        const menus = new Set(choices.map(menuFor));
        for (const host of menus) {
          const menu = make('details', 'pr-menu');
          const summary = make('summary');
          const list = make('div', 'pr-list');
          const links = choices.map((section, i) => {
            const link = label(names[i], 'a');
            link.href = '#' + section.id;
            link.addEventListener('click', e => {
              if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
              menu.open = false;
              if (menuFor(section) === tabs) window.ReprovonSite.openPolicyTab(section.id);
              // Leave navigation to the native fragment or the site's SPA router.
              menuFor(section).querySelector('.pr-menu summary').focus({ preventScroll: true });
            });
            list.append(link);
            return link;
          });
          const sync = () => {
            const index = choices.findIndex(c => menuFor(c) === host && !c.hidden);
            if (index < 0) return;
            summary.replaceChildren(label(names[index]));
            links.forEach((link, i) => {
              if (index === i) link.setAttribute('aria-current', 'true');
              else link.removeAttribute('aria-current');
            });
          };
          sync();
          if (host === tabs) tabs.addEventListener('policychange', sync);
          menu.addEventListener('keydown', e => {
            if (e.key === 'Escape' && menu.open) {
              menu.open = false;
              summary.focus();
            }
          });
          menu.append(summary, list);
          host.prepend(menu);
        }
      }
    }

    function followFragment() {
      const id = location.hash.slice(1).split('--').pop();
      if (tabs && /^politika-\d\d$/.test(id)) window.ReprovonSite.openPolicyTab(id);
      if (articles.has(id) && mobile.matches) {
        articles.get(id)();
        document.getElementById(id).parentElement.previousElementSibling.scrollIntoView({ block: 'start' });
      }
    }
    followFragment();
    window.addEventListener('hashchange', followFragment);
  }

  function initOhsInfographic() {
    document.querySelectorAll('[data-ohs-ruler]').forEach((root) => {
      const buttons = Array.from(root.querySelectorAll('.ohs-ruler__pillar[data-ohs-target]'));
      if (!buttons.length) return;
      const section = root.closest('#isg-politikasi') || document;

      const select = (targetId) => {
        buttons.forEach((btn) => {
          const active = btn.getAttribute('data-ohs-target') === targetId;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        section.querySelectorAll('.editorial-block[id^="isg-ilke-"]').forEach((card) => {
          card.classList.toggle('is-ohs-focus', card.id === targetId);
        });
      };

      buttons.forEach((btn) => {
        const targetId = btn.getAttribute('data-ohs-target');
        btn.addEventListener('click', () => select(targetId));
        btn.addEventListener('mouseenter', () => select(targetId));
        btn.addEventListener('focus', () => select(targetId));
      });
    });
  }

  function initProductTrio() {
    document.querySelectorAll('.product-trio__hotspot[href^="#"], .product-trio__bar-link[href^="#"]').forEach((zone) => {
      zone.addEventListener('click', () => {
        const targetId = (zone.getAttribute('href') || '').slice(1);
        if (!targetId) return;
        const target = document.getElementById(targetId);
        if (!target || isReducedMotion()) return;
        target.classList.remove('is-target-pulse');
        void target.offsetWidth;
        target.classList.add('is-target-pulse');
        setTimeout(() => target.classList.remove('is-target-pulse'), 900);
      });
    });
  }


  function initHairlineProcess() {
    const stage = document.getElementById('hairlineStage');
    const labMfiStage = document.getElementById('hlLabMfi');
    const labNemStage = document.getElementById('hlLabNem');
    const labKulStage = document.getElementById('hlLabKul');
    if (!stage && !labMfiStage && !labNemStage && !labKulStage) return;

    /* hairline kernel sha256:346b48bdef2cdfafd5343eba01494255cf75f9c078e6fcd1aafc62bab62980a1 */
/*
 * HL: everything a figure may call. Read this index; the code under it is the
 * package's src/core, unchanged, and a figure should not need to read it.
 *
 * Every figure is drawn in a 400 × 320 viewBox. World space is x/y on the
 * ground and z up. Plates are filled with the ground colour and painted back
 * to front, so a nearer one covers a farther one: append in that order. At
 * the default camera, Cam(45, 0.5, S), +x runs down to the right and +y down
 * to the left, so the corner with the largest x and y is nearest the viewer:
 * append by ascending x + y, from the far corner (smallest x and y) to it.
 *
 * Camera
 *   Cam(azDeg, k, S)                       a camera: azimuth in degrees, k = sin(elevation) (0.5 is the 2:1 view), S = scale
 *   fit(C, points, cx, cy)                 centres the box of [x, y, z] points on (cx, cy); call it once, before proj
 *                                          it only centres, it never scales: choose S by trying values, with the most extreme pose in points.
 *                                          The six figures use S 1.42 to 2.12; the boxes they fit come out 230 to 310 wide and 180 to 245 tall
 *   proj(C)                                returns P(x, y, z), which gives [sx, sy]
 *   unproj(C, sx, sy, z)                   the world [x, y] under a screen point, on the plane at height z
 *   facing(C)                              returns front(sample): whether a ring sample faces the camera
 * Rounded solids
 *   rrect(u0, v0, u1, v1, r, n)            a rounded rectangle, as a ring of samples {u, v, nu, nv}
 *   circ(R, n)                             a circle, as a ring
 *   rings(x0, y0, x1, y1, r, b)            [ring, inner]: a rounded footprint and its crease ring, inset by b
 *                                          r, the corner radius, is cut to half the shorter side. b, the crease's inset in world units
 *                                          (0.6 to 2.2 in the figures), must stay under half the shorter side or the crease turns inside out
 *   prism(P, front, ring, inner, z0, z1)   {sil, crease}: a solid standing from z0 to z1, as two path strings
 *   ringAt(P, ring, z)                     the ring's points, projected at height z
 *   run(ring, keep)                        the one cyclic run of samples that pass keep
 *   hull(points)                           the convex hull of screen points
 *   extremes(P, ring)                      [left, right, nearest] samples: where dashed drops fall from
 *   fillet(points, radii, n)               rounds every vertex of a closed polygon; returns the new points
 *                                          radii is an array, one radius per vertex, each cut to half its shorter edge; a single number gives NaN.
 *                                          n is the steps round each corner, default 4: each vertex becomes n + 1 points
 *   ghost(P, front, ring, z0, depth)       a reflection's path {d, y0, y1}; reflect() draws it for you
 * Paths and numbers
 *   poly(points)                           a closed path string
 *   open(points)                           an open polyline string
 *   seg(a, b)                              one segment between two screen points [sx, sy], as its own subpath; project world points with P first
 *   clamp(v, a, b)
 *   lerp(a, b, t)
 *   rad(deg)
 *   r2(n)                                  two decimals
 * The continuous clock: one spring per moving number
 *   spring(x, opts)                        at rest on x; write .t to retarget; opts {k, c, m, eps}, default k 100, c 18, m 1
 *   stepS(sp, dt)                          advances by dt seconds; returns whether it is still moving
 * The discrete clock: a 700ms tween on (.32, .72, 0, 1)
 *   tween(v, dur)                          at rest on v; dur defaults to 700 (ms)
 *   tset(tw, to, now, delay)               retargets from where it is, after delay ms: the stagger
 *                                          the same target again does nothing, so calling it on every pointer move is safe
 *   tval(tw, now)                          its value at now
 *   tdone(tw, now)                         whether it has landed
 *   bezier(x1, y1, x2, y2)                 a CSS cubic-bezier, as a function of progress
 *   EASE_LIFT                              the lift curve itself
 *   reducedMotion()                        true when the reader asked for less motion; springs and tweens already land at once
 *   setReducedMotion(on)                   the loop's business, not a figure's
 * Drawing
 *   mk(tag, attrs, parent)                 one svg element: the only way a figure makes a node
 *   solid(parent)                          {g, sil, cr}: a group holding a silhouette path and a crease path
 *   put(solid, paths)                      writes prism()'s {sil, crease} into solid()'s {sil, cr}: sil into sil, crease into cr
 *   flatDot(parent, C, r, cls)             a dot lying on the ground plane; cls is "dot", "dot m" or "dot off"
 *   place(el, point)                       moves a dot or a circle to [sx, sy]
 *   reflect(svg, parent, P, front, ring, z0, depth)   a fading mirror under a solid
 *   fade(svg, y0, y1, a0)                  a vertical fade, as a mask; returns the value for a mask attribute
 * Life
 *   register(stage, tick)                  joins the one frame loop; tick(dt in seconds, now in ms) returns true to ask for another frame; gives {wake, unregister}
 *   pointer(stage, handlers)               {move(point), down(point), leave()}, points in viewBox units; returns its disposer
 *   disposer()                             {add, on, dispose}: collects tear-down, so destroy is bag.dispose
 * The bench's business, not a figure's
 *   css(lightDark)
 *   inject(root)
 *   tour(stage, stops, onStop)             an unseen pointer that walks the stops, [x, y] in viewBox units or null to leave, and gives way to a real one; onStop(i) on each arrival; returns {stop}
 *   LAP                                    the default stops: a diamond around the centre, then a leave
 *
 * Classes, on path, polygon, ellipse and line. They are the whole palette; a
 * figure sets no colour, width or fill of its own.
 *     (none)   filled with the ground colour, medium stroke
 *     sil      the silhouette's stroke        hi    the bright stroke: the only highlight
 *     lo       the dim stroke                 nf    no fill        fo   fill only, no stroke
 *     dash     a dashed guide
 *     dot      a bright dot                   dot m   a medium dot     dot off   a dim dot
 */
var HL = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // packages/hairline/src/core/kernel.ts
  var kernel_exports = {};
  __export(kernel_exports, {
    Cam: () => Cam,
    EASE_LIFT: () => EASE_LIFT,
    LAP: () => LAP,
    bezier: () => bezier,
    circ: () => circ,
    clamp: () => clamp,
    css: () => css,
    disposer: () => disposer,
    extremes: () => extremes,
    facing: () => facing,
    fade: () => fade,
    fillet: () => fillet,
    fit: () => fit,
    flatDot: () => flatDot,
    ghost: () => ghost,
    hull: () => hull,
    inject: () => inject,
    lerp: () => lerp,
    mk: () => mk,
    open: () => open,
    place: () => place,
    pointer: () => pointer,
    poly: () => poly,
    prism: () => prism,
    proj: () => proj,
    put: () => put,
    r2: () => r2,
    rad: () => rad,
    reducedMotion: () => reducedMotion,
    reflect: () => reflect,
    register: () => register,
    ringAt: () => ringAt,
    rings: () => rings,
    rrect: () => rrect,
    run: () => run,
    seg: () => seg,
    setReducedMotion: () => setReducedMotion,
    solid: () => solid,
    spring: () => spring,
    stepS: () => stepS,
    tdone: () => tdone,
    tour: () => tour,
    tset: () => tset,
    tval: () => tval,
    tween: () => tween,
    unproj: () => unproj
  });

  // packages/hairline/src/core/iso.ts
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  var lerp = (a, b, t) => a + (b - a) * t;
  var rad = (d) => d * Math.PI / 180;
  var r2 = (n) => Math.round(n * 100) / 100;
  var poly = (pts) => "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L") + "Z";
  var seg = (a, b) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
  var open = (pts) => pts.length < 2 ? "" : "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L");
  var Cam = (azDeg, k, S) => ({ az: rad(azDeg), k, S, ox: 0, oy: 0 });
  function proj(C) {
    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
    return (x, y, z) => {
      const X = x * c - y * s, Y = x * s + y * c;
      return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];
    };
  }
  function unproj(C, sx, sy, z) {
    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
    const X = (sx - C.ox) / C.S, Y = ((sy - C.oy) / C.S + z * zf) / C.k;
    return [X * c + Y * s, -X * s + Y * c];
  }
  function fit(C, pts, cx, cy) {
    C.ox = 0;
    C.oy = 0;
    const P = proj(C);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) {
      const q = P(p[0], p[1], p[2]);
      a = Math.min(a, q[0]);
      b = Math.max(b, q[0]);
      c = Math.min(c, q[1]);
      d = Math.max(d, q[1]);
    }
    C.ox = cx - (a + b) / 2;
    C.oy = cy - (c + d) / 2;
  }
  function rrect(u0, v0, u1, v1, r, n = 4) {
    r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
    const out = [];
    for (const [cu, cv, a0] of [[u1 - r, v1 - r, 0], [u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180], [u1 - r, v0 + r, 270]])
      for (let k = 0; k <= n; k++) {
        const a = rad(a0 + 90 * k / n), ca = Math.cos(a), sa = Math.sin(a);
        out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
      }
    return out;
  }
  function circ(R, n = 96) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      out.push({ u: R * ca, v: R * sa, nu: ca, nv: sa });
    }
    return out;
  }
  function hull(input) {
    const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) {
      while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    lo.pop();
    up.pop();
    return lo.concat(up);
  }
  var ringAt = (P, ring, z) => ring.map((q) => P(q.u, q.v, z));
  var facing = (C) => {
    const s = Math.sin(C.az), c = Math.cos(C.az);
    return (q) => q.nu * s + q.nv * c >= -1e-6;
  };
  function run(ring, keep) {
    const n = ring.length;
    let s = -1;
    for (let i = 0; i < n; i++) if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {
      s = i;
      break;
    }
    if (s < 0) return keep(ring[0]) ? ring.slice() : [];
    const out = [];
    for (let k = 0; k < n && keep(ring[(s + k) % n]); k++) out.push(ring[(s + k) % n]);
    return out;
  }
  function prism(P, front, ring, inner, z0, z1) {
    return {
      sil: poly(hull(ringAt(P, ring, z1).concat(ringAt(P, ring, z0)))),
      crease: inner ? open(ringAt(P, run(inner, front), z1)) : ""
    };
  }
  var rings = (x0, y0, x1, y1, r, b) => [
    rrect(x0, y0, x1, y1, r),
    rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b))
  ];
  function extremes(P, ring) {
    const pr = ring.map((q) => P(q.u, q.v, 0));
    let a = 0, b = 0, c = 0;
    pr.forEach((p, k) => {
      if (p[0] < pr[a][0]) a = k;
      if (p[0] > pr[b][0]) b = k;
      if (p[1] > pr[c][1]) c = k;
    });
    return [ring[a], ring[b], ring[c]];
  }
  function fillet(pts, rs, n = 4) {
    const m = pts.length, out = [];
    for (let i = 0; i < m; i++) {
      const a = pts[(i + m - 1) % m], p = pts[i], b = pts[(i + 1) % m];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const t = Math.min(rs[i], la / 2, lb / 2);
      const p1 = [p[0] + (a[0] - p[0]) / la * t, p[1] + (a[1] - p[1]) / la * t];
      const p2 = [p[0] + (b[0] - p[0]) / lb * t, p[1] + (b[1] - p[1]) / lb * t];
      for (let k = 0; k <= n; k++) {
        const s = k / n, w = 1 - s;
        out.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]);
      }
    }
    return out;
  }
  function ghost(P, front, ring, z0, depth) {
    const f = run(ring, front), lowP = ringAt(P, f, z0 - depth);
    return {
      d: open(lowP) + [f[0], f[f.length - 1]].map((q) => seg(P(q.u, q.v, z0), P(q.u, q.v, z0 - depth))).join(""),
      y0: Math.min(...ringAt(P, f, z0).map((p) => p[1])),
      y1: Math.max(...lowP.map((p) => p[1])) + 2
    };
  }

  // packages/hairline/src/core/motion.ts
  var reduced = false;
  var setReducedMotion = (on) => {
    reduced = on;
  };
  var reducedMotion = () => reduced;
  function spring(x, o = {}) {
    return { x, v: 0, t: x, k: o.k ?? 100, c: o.c ?? 18, m: o.m ?? 1, eps: o.eps ?? 0.01 };
  }
  function stepS(sp, dt) {
    if (reduced) {
      sp.x = sp.t;
      sp.v = 0;
      return false;
    }
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = (-sp.k * (sp.x - sp.t) - sp.c * sp.v) / sp.m;
      sp.v += a * h;
      sp.x += sp.v * h;
    }
    if (Math.abs(sp.x - sp.t) < sp.eps && Math.abs(sp.v) < sp.eps * 10) {
      sp.x = sp.t;
      sp.v = 0;
      return false;
    }
    return true;
  }
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (u) => ((ax * u + bx) * u + cx) * u;
    const Y = (u) => ((ay * u + by) * u + cy) * u;
    const dX = (u) => (3 * ax * u + 2 * bx) * u + cx;
    return (t) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let u = t;
      for (let i = 0; i < 8; i++) {
        const e = X(u) - t;
        if (Math.abs(e) < 1e-5) break;
        const d = dX(u);
        if (Math.abs(d) < 1e-6) break;
        u -= e / d;
      }
      if (!(u >= 0 && u <= 1) || Math.abs(X(u) - t) > 1e-4) {
        let lo = 0, hi = 1;
        u = t;
        for (let i = 0; i < 24; i++) {
          if (X(u) < t) lo = u;
          else hi = u;
          u = (lo + hi) / 2;
        }
      }
      return Y(u);
    };
  }
  var EASE_LIFT = bezier(0.32, 0.72, 0, 1);
  var tween = (v, dur = 700) => ({ from: v, to: v, t0: -1e9, dur });
  var tval = (tw, now) => {
    const p = clamp((now - tw.t0) / tw.dur, 0, 1);
    return tw.from + (tw.to - tw.from) * (reduced ? 1 : EASE_LIFT(p));
  };
  var tset = (tw, to, now, delay) => {
    if (tw.to === to) return;
    tw.from = tval(tw, now);
    tw.to = to;
    tw.t0 = now + delay;
  };
  var tdone = (tw, now) => reduced || now >= tw.t0 + tw.dur;

  // packages/hairline/src/core/stage.ts
  var NS = "http://www.w3.org/2000/svg";
  function mk(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    if (parent) parent.appendChild(e);
    return e;
  }
  function solid(parent) {
    const g = mk("g", {}, parent);
    return { g, sil: mk("path", { class: "sil" }, g), cr: mk("path", { class: "nf lo" }, g) };
  }
  var put = (el, s) => {
    el.sil.setAttribute("d", s.sil);
    el.cr.setAttribute("d", s.crease);
  };
  var flatDot = (parent, C, r, cls) => mk("ellipse", { rx: r2(r * C.S), ry: r2(r * C.S * C.k), class: cls }, parent);
  var place = (el, q) => {
    el.setAttribute("cx", String(r2(q[0])));
    el.setAttribute("cy", String(r2(q[1])));
  };
  var fid = 0;
  function fade(svg, y0, y1, a0 = 0.7) {
    const id = "hl-fd" + ++fid, defs = mk("defs", {}, svg);
    const lg = mk("linearGradient", { id: id + "g", gradientUnits: "userSpaceOnUse", x1: 0, y1: r2(y0), x2: 0, y2: r2(y1) }, defs);
    mk("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": a0 }, lg);
    mk("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 }, lg);
    const m = mk("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 400, height: 320 }, defs);
    mk("rect", { x: 0, y: 0, width: 400, height: 320, fill: `url(#${id}g)` }, m);
    return `url(#${id})`;
  }
  function reflect(svg, parent, P, front, ring, z0, depth) {
    const r = ghost(P, front, ring, z0, depth);
    const gh = mk("g", { class: "ghost", mask: fade(svg, r.y0, r.y1) }, parent);
    mk("path", { d: r.d }, gh);
  }
  var boards = [];
  var byStage = /* @__PURE__ */ new Map();
  var raf = 0;
  var last = 0;
  var io = null;
  var rm = null;
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
    last = now;
    let any = false;
    for (const b of boards.slice()) if (b.vis && b.awake) {
      try {
        b.awake = !!b.tick(dt, now);
      } catch (err) {
        b.awake = false;
        setTimeout(() => {
          throw err;
        });
      }
      any = any || b.awake;
    }
    raf = any ? requestAnimationFrame(frame) : 0;
  }
  function wake(b) {
    b.awake = true;
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  var onMotion = () => {
    setReducedMotion(!!rm?.matches);
    boards.forEach(wake);
  };
  function start() {
    if (io) return;
    io = new IntersectionObserver((es) => {
      for (const e of es) {
        const set = byStage.get(e.target);
        if (!set) continue;
        for (const b of set) {
          b.vis = e.isIntersecting;
          if (b.vis) wake(b);
        }
      }
    }, { rootMargin: "80px" });
    rm = matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(rm.matches);
    rm.addEventListener("change", onMotion);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    io?.disconnect();
    io = null;
    rm?.removeEventListener("change", onMotion);
    rm = null;
  }
  function register(stage, tick) {
    start();
    const b = { stage, tick, vis: false, awake: true };
    boards.push(b);
    const peers = byStage.get(stage);
    if (peers) {
      for (const p of peers) b.vis = p.vis;
      peers.add(b);
      if (b.vis) wake(b);
    } else {
      byStage.set(stage, /* @__PURE__ */ new Set([b]));
      io.observe(stage);
    }
    tick(0, performance.now());
    let gone = false;
    return {
      wake: () => {
        if (!gone) wake(b);
      },
      unregister: () => {
        if (gone) return;
        gone = true;
        boards = boards.filter((x) => x !== b);
        const set = byStage.get(stage);
        if (set) {
          set.delete(b);
          if (!set.size) {
            byStage.delete(stage);
            io?.unobserve(stage);
          }
        }
        if (!boards.length) stop();
      }
    };
  }
  var handlers = /* @__PURE__ */ new WeakMap();
  var touring = /* @__PURE__ */ new WeakMap();
  function pointer(stage, on) {
    handlers.set(stage, on);
    let tm = 0;
    const pt = (e) => {
      const r = stage.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * 400, (e.clientY - r.top) / r.height * 320];
    };
    const move = (e) => {
      clearTimeout(tm);
      touring.get(stage)?.hold();
      on.move(pt(e), e);
    };
    const down = (e) => {
      clearTimeout(tm);
      touring.get(stage)?.hold();
      if (e.pointerType !== "mouse") stage.releasePointerCapture?.(e.pointerId);
      if (on.down) on.down(pt(e), e);
      else on.move(pt(e), e);
    };
    const leave = (e) => {
      clearTimeout(tm);
      tm = window.setTimeout(() => {
        on.leave(e);
        touring.get(stage)?.release();
      }, e.pointerType === "mouse" ? 0 : 1400);
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointerleave", leave);
    return () => {
      clearTimeout(tm);
      if (handlers.get(stage) === on) handlers.delete(stage);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointerleave", leave);
    };
  }
  var LAP = [[128, 150], [200, 118], [272, 150], [200, 206], null];
  var TRAVEL = 900;
  var DWELL = 1200;
  var REST = 1800;
  var RESUME = 1200;
  var STAGGER = 450;
  var GHOST = { pointerType: "ghost" };
  var started = 0;
  function entry([x, y]) {
    const dx = x - 200, dy = y - 160;
    if (!dx && !dy) return [200, 320];
    const k = Math.min(dx ? (dx > 0 ? 200 : -200) / dx : Infinity, dy ? (dy > 0 ? 160 : -160) / dy : Infinity);
    return [200 + dx * k, 160 + dy * k];
  }
  function tour(stage, stops, onStop) {
    let i = 0;
    let wait = RESUME + STAGGER * (started++ % 4);
    let t = -1;
    let at = null;
    let origin = [200, 320];
    let hand = false, keys = stage.contains(stage.ownerDocument.activeElement);
    let gone = false;
    const leave = () => {
      at = null;
      t = -1;
      handlers.get(stage)?.leave(GHOST);
    };
    const tick = (dt) => {
      if (hand || keys || !stops.length) return false;
      if (reducedMotion()) {
        if (at) leave();
        return false;
      }
      if (wait > 0) {
        wait -= dt * 1e3;
        return true;
      }
      const stop2 = stops[i];
      if (stop2 === null) {
        if (at) leave();
        onStop?.(i);
        i = (i + 1) % stops.length;
        wait = REST;
        return true;
      }
      const h = handlers.get(stage);
      if (!h) return true;
      if (t < 0) {
        origin = at ?? entry(stop2);
        t = 0;
      }
      t = Math.min(TRAVEL, t + dt * 1e3);
      const k = EASE_LIFT(t / TRAVEL);
      at = [origin[0] + (stop2[0] - origin[0]) * k, origin[1] + (stop2[1] - origin[1]) * k];
      h.move(at, GHOST);
      if (t < TRAVEL) return true;
      onStop?.(i);
      i = (i + 1) % stops.length;
      t = -1;
      wait = DWELL;
      return true;
    };
    const take = () => {
      at = null;
      t = -1;
    };
    const give = () => {
      if (hand || keys) return;
      i = 0;
      t = -1;
      wait = RESUME;
      board.wake();
    };
    const me = {
      hold: () => {
        hand = true;
        take();
      },
      release: () => {
        if (!hand) return;
        hand = false;
        give();
      }
    };
    const focusIn = () => {
      keys = true;
      take();
    };
    const focusOut = (e) => {
      if (keys && !stage.contains(e.relatedTarget)) {
        keys = false;
        give();
      }
    };
    stage.addEventListener("focusin", focusIn);
    stage.addEventListener("focusout", focusOut);
    touring.set(stage, me);
    const board = register(stage, tick);
    return {
      stop: () => {
        if (gone) return;
        gone = true;
        board.unregister();
        stage.removeEventListener("focusin", focusIn);
        stage.removeEventListener("focusout", focusOut);
        if (touring.get(stage) === me) touring.delete(stage);
        if (at) leave();
      }
    };
  }
  function disposer() {
    let fns = [];
    return {
      add: (fn) => {
        fns.push(fn);
      },
      on: (target, type, fn, opts) => {
        const h = fn;
        target.addEventListener(type, h, opts);
        fns.push(() => target.removeEventListener(type, h, opts));
      },
      dispose: () => {
        const run2 = fns;
        fns = [];
        for (let i = run2.length - 1; i >= 0; i--) run2[i]();
      }
    };
  }

  // packages/hairline/src/core/styles.ts
  var LIGHT = { plate: "#ffffff", hi: "#232327", edge: "#a4a4ac", mid: "#c3c3c9", lo: "#e0e0e4" };
  var DARK = { plate: "#08090a", hi: "#d0d6e0", edge: "#5b5d64", mid: "#3e3e44", lo: "#29292d" };
  var KEYS = ["plate", "hi", "edge", "mid", "lo"];
  var vars = (p) => KEYS.map((k) => `--hl-${k}:var(--hairline-${k},${p[k]});`).join("");
  var EASE = "cubic-bezier(0.5,0,0.1,1)";
  var SVG = ":where([data-hairline]>svg)";
  function css(lightDark) {
    const both = Object.fromEntries(KEYS.map((k) => [k, `light-dark(${LIGHT[k]},${DARK[k]})`]));
    return [
      // the box, and the palette: light unless something below says otherwise
      `:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${vars(LIGHT)}}`,
      // the page's color-scheme
      lightDark ? `:where([data-hairline]){${vars(both)}}` : "",
      // an ancestor that says dark
      `:where(.dark,[data-theme="dark"]) :where([data-hairline]){${vars(DARK)}}`,
      // the figure's own theme option
      `:where([data-hairline][data-hairline-theme="light"]){${vars(LIGHT)}}`,
      `:where([data-hairline][data-hairline-theme="dark"]){${vars(DARK)}}`,
      `:where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}`,
      `${SVG}{position:absolute;inset:0;width:100%;height:100%;display:block}`,
      // Riffle's live region: read, not seen
      `:where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,
      // the drawing: plates are filled with the plate colour and painted back to front
      `${SVG} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${EASE}}`,
      `${SVG} :where(.nf){fill:none}`,
      `${SVG} :where(.fo){stroke:none}`,
      `${SVG} :where(.sil){stroke:var(--hl-edge)}`,
      `${SVG} :where(.hi){stroke:var(--hl-hi)}`,
      `${SVG} :where(.lo){stroke:var(--hl-lo)}`,
      `${SVG} :where(.dash){stroke-dasharray:1 3}`,
      `${SVG} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${EASE}}`,
      `${SVG} :where(.dot.m){fill:var(--hl-edge)}`,
      `${SVG} :where(.dot.off){fill:var(--hl-lo)}`,
      `${SVG} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`
    ].join("");
  }
  var done = /* @__PURE__ */ new WeakSet();
  function inject(root) {
    if (done.has(root)) return;
    done.add(root);
    const doc = root.nodeType === 9 ? root : root.ownerDocument;
    const win = doc.defaultView;
    const text = css(!!win?.CSS?.supports?.("color", "light-dark(#000,#fff)"));
    if (win && "adoptedStyleSheets" in root) {
      try {
        const sheet = new win.CSSStyleSheet();
        sheet.replaceSync(text);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        return;
      } catch {
      }
    }
    const style = doc.createElement("style");
    style.setAttribute("data-hairline-style", "");
    style.textContent = text;
    (root.nodeType === 9 ? doc.head ?? doc.documentElement : root).appendChild(style);
  }
  return __toCommonJS(kernel_exports);
})();
/* /hairline kernel */

  const PHASES = [
    {
      id: 'raw',
      range: '01 – 03',
      highlight: true,
      code: { tr: 'Faz I', en: 'Phase I' },
      title: { tr: 'Hammadde', en: 'Raw Material' },
      note: { tr: 'Kül & nem analizi · Harmanlama vurgusu', en: 'Ash & moisture · Blending focus' },
    },
    {
      id: 'prod',
      range: '04 – 06',
      highlight: false,
      code: { tr: 'Faz II', en: 'Phase II' },
      title: { tr: 'Üretim', en: 'Production' },
      note: { tr: 'Besleme · Ekstrüzyon · BigBag', en: 'Feeding · Extrusion · Bulk bag' },
    },
    {
      id: 'qc',
      range: '07',
      highlight: true,
      code: { tr: 'Faz III', en: 'Phase III' },
      title: { tr: 'Kalite Kontrol', en: 'Quality Control' },
      note: { tr: 'Her BigBag için ayrı MFI kontrolü', en: 'Separate MFI test per bulk bag' },
    },
    {
      id: 'final',
      range: '08 – 09',
      highlight: false,
      code: { tr: 'Faz IV', en: 'Phase IV' },
      title: { tr: 'Son Ürün', en: 'Final Product' },
      note: { tr: 'Sınıflandırma · Depo & Sevkiyat', en: 'Classification · Storage & Dispatch' },
    },
  ];

  const STEPS = [
    {
      n: '01',
      phase: 'raw',
      key: false,
      u: -280, v: 0, baseLift: 0,
      short: { tr: 'Tedarik', en: 'Sourcing' },
      title: { tr: 'Hammadde Tedariki', en: 'Raw Material Sourcing' },
      desc: {
        tr: 'Geri dönüştürülmüş polistiren hammaddelerin güvenilir kanallardan temini.',
        en: 'Sourcing reclaimed polystyrene feedstocks through reliable supply channels.',
      },
    },
    {
      n: '02',
      phase: 'raw',
      key: false,
      u: -140, v: 0, baseLift: 0,
      short: { tr: 'Kül & Nem', en: 'Ash & Moisture' },
      title: { tr: 'Hammadde Kalite Değerlendirmesi', en: 'Incoming Quality Assessment' },
      desc: {
        tr: 'Yarı mamul stok malzemeleri üretime alınırken kül ve nem analizlerinin yapılması.',
        en: 'Conducting ash and moisture analyses as semi-finished stock materials enter production.',
      },
    },
    {
      n: '03',
      phase: 'raw',
      key: true,
      u: 0, v: 0, baseLift: 1.5,
      short: { tr: 'Harmanlama', en: 'Blending' },
      title: { tr: 'Ürün Harmanlama', en: 'Product Blending' },
      desc: {
        tr: 'Toz, cold press takoz ve hot melt takoz gibi farklı malzemelerin hedef ürün özelliklerine uygun şekilde bir araya getirilmesi; kompozisyon yönetimi ve müşteri ihtiyaçlarına uygun ürün geliştirme yaklaşımı.',
        en: 'Bringing together distinct feedstock forms—powder, cold-press blocks, and hot-melt blocks—to meet target product properties through tailored composition management.',
      },
    },
    {
      n: '04',
      phase: 'prod',
      key: false,
      u: 140, v: 0, baseLift: 0,
      short: { tr: 'Besleme', en: 'Feeding' },
      title: { tr: 'Hammadde Hazırlama', en: 'Raw Material Preparation' },
      desc: {
        tr: 'Malzemelerin besleme ünitesi aracılığıyla üretim prosesine hazır hale getirilmesi.',
        en: 'Preparing blended feedstocks for stable processing through the feeding unit.',
      },
    },
    {
      n: '05',
      phase: 'prod',
      key: false,
      u: 280, v: 0, baseLift: 0,
      short: { tr: 'Ekstrüzyon', en: 'Extrusion' },
      title: { tr: 'İleri Dönüşüm Teknolojisi', en: 'Advanced Conversion Technology' },
      desc: {
        tr: 'Geri dönüştürülmüş hammaddenin kontrollü ekstrüzyon prosesiyle işlenmesi.',
        en: 'Processing reclaimed feedstock through controlled extrusion technology.',
      },
    },
    {
      n: '06',
      phase: 'prod',
      key: false,
      u: 240, v: 252, baseLift: 0,
      short: { tr: 'Granül', en: 'Granules' },
      title: { tr: 'Granül Üretimi', en: 'Granule Production' },
      desc: {
        tr: 'İşlenmiş malzemenin granül formuna dönüştürülmesi ve BigBag ambalajlara alınması.',
        en: 'We turn the processed material into pellets and pack them in bulk bags.',
      },
    },
    {
      n: '07',
      phase: 'qc',
      key: true,
      u: 80, v: 252, baseLift: 1.5,
      short: { tr: 'MFI Testi', en: 'MFI Check' },
      badge: { tr: "Her BigBag'de MFI Kontrolü", en: 'MFI test per bulk bag' },
      title: { tr: 'Kalite Güvencesi', en: 'Quality Assurance' },
      desc: {
        tr: 'Üretilen her BigBag için ayrı MFI kontrolü yapılması.',
        en: 'We test the melt flow index of the pellets in each bulk bag separately.',
      },
    },
    {
      n: '08',
      phase: 'final',
      key: false,
      u: -80, v: 252, baseLift: 0,
      short: { tr: 'Sınıflandırma', en: 'Sorting' },
      title: { tr: 'Ürün Sınıflandırma ve Paketleme', en: 'Classification & Packaging' },
      desc: {
        tr: 'Ürünlerin belirlenen kalite gruplarına göre uygun şekilde sınıflandırılması ve paketlenmesi.',
        en: 'We sort and package the pellets by quality grade.',
      },
    },
    {
      n: '09',
      phase: 'final',
      key: false,
      u: -240, v: 252, baseLift: 0,
      short: { tr: 'Sevkiyat', en: 'Dispatch' },
      title: { tr: 'Depolama ve Sevkiyat', en: 'Storage & Dispatch' },
      desc: {
        tr: 'Son ürünlerin düzenli şekilde depolanması ve müşterilere ulaştırılması.',
        en: 'Storing finished products systematically and dispatching them to customers.',
      },
    },
  ];

    let activeIdx = 2;
    let tourActive = false;
    let tourStopFn = null;
    let startTourFn = () => {};
    let stopTourFn = () => {};
    let wakeLoopFn = () => {};
    let onActiveChange = () => {};

    const $ = (id) => document.getElementById(id);
    const phaseById = (id) => PHASES.find((p) => p.id === id);

    function renderHtmlPanels() {
      const l = currentLang;
      const strip = $('hlPhaseStrip');
      if (strip) {
        strip.innerHTML = PHASES.map((ph) => {
          const activePhase = STEPS[activeIdx].phase === ph.id;
          return `
            <button type="button" class="hl-phase-tab ${ph.highlight ? 'hl-phase-tab--key' : ''} ${activePhase ? 'is-active' : ''}" data-hl-phase="${ph.id}">
              <span class="hl-phase-tab__top">
                <span class="hl-phase-tab__code">${ph.code[l]}</span>
                <span class="hl-phase-tab__range">${ph.range}</span>
              </span>
              <span class="hl-phase-tab__title">${ph.title[l]}</span>
              <span class="hl-phase-tab__note">${ph.note[l]}</span>
            </button>`;
        }).join('');
        strip.querySelectorAll('[data-hl-phase]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const pid = btn.getAttribute('data-hl-phase');
            const idx = pid === 'raw' ? 2 : STEPS.findIndex((s) => s.phase === pid);
            if (idx >= 0) selectStation(idx, true);
          });
        });
      }
    }

    function updateSpotlight() {
      const l = currentLang;
      const s = STEPS[activeIdx];
      const ph = phaseById(s.phase);
      const loc = l === 'tr' ? 'tr-TR' : 'en-US';
      const phaseLabel = `${ph.code[l].toLocaleUpperCase(loc)} · ${ph.title[l].toLocaleUpperCase(loc)}`;
      const readEl = $('hlRead');
      if (readEl) readEl.textContent = `${s.n} · ${s.title[l].toLocaleUpperCase(loc)}`;
      const numEl = $('hlSpotNum');
      if (numEl) numEl.textContent = s.n;
      const phEl = $('hlSpotPhase');
      if (phEl) phEl.textContent = phaseLabel;
      const cntEl = $('hlSpotCount');
      if (cntEl) cntEl.textContent = `${s.n} / 09`;
      const badgeEl = $('hlSpotBadge');
      if (badgeEl) {
        if (s.badge) {
          badgeEl.hidden = false;
          badgeEl.textContent = s.badge[l];
        } else {
          badgeEl.hidden = true;
          badgeEl.textContent = '';
        }
      }
      const tEl = $('hlSpotTitle');
      if (tEl) tEl.textContent = s.title[l];
      const dEl = $('hlSpotDesc');
      if (dEl) dEl.textContent = s.desc[l];

      document.querySelectorAll('[data-hl-phase]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-hl-phase') === s.phase);
      });
      document.querySelectorAll('[data-pin-idx]').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-pin-idx')) === activeIdx);
      });
    }

    function selectStation(idx, stopTour) {
      if (stopTour && tourActive) setTour(false);
      const clamped = ((idx % STEPS.length) + STEPS.length) % STEPS.length;
      activeIdx = clamped;
      updateSpotlight();
      onActiveChange(clamped);
    }

    function setTour(on) {
      tourActive = Boolean(on);
      const btn = $('hlTourBtn');
      if (btn) {
        btn.classList.toggle('is-on', tourActive);
        btn.setAttribute('aria-pressed', tourActive ? 'true' : 'false');
        btn.textContent = tourActive
          ? (currentLang === 'en' ? 'Stop Tour' : 'Durdur')
          : (currentLang === 'en' ? 'Auto Tour' : 'Turu İzle');
      }
      if (tourActive) startTourFn();
      else stopTourFn();
    }

  /* --------------------------------------------------------- Genuine Hairline 3D Isometric Factory Line */
  const {
    Cam, clamp, facing, fit, hull, open, poly, proj, ringAt, rrect, circ, run, seg,
    tset, tval, tdone, tween, mk, solid, put, flatDot, place, register, pointer, inject,
  } = HL;

  const INV_SQRT2 = 0.7071067811865476;
  const WXY = (u, v) => [(u + v) * INV_SQRT2, (v - u) * INV_SQRT2];

  // Classic 3/4 architectural turn inside each station while keeping the serpentine flow map dead-level
  const L_ANG = -22 * Math.PI / 180;
  const LC = Math.cos(L_ANG), LS = Math.sin(L_ANG);
  const LXY = (uc, vc, du, dv) => WXY(uc + du * LC - dv * LS, vc + du * LS + dv * LC);

  /** Transform a station-local 2D ring into world XY samples rotated by L_ANG. */
  function rotRing(ring2d, uc, vc, du0 = 0, dv0 = 0) {
    return ring2d.map((q) => {
      const [wx, wy] = LXY(uc, vc, du0 + q.u, dv0 + q.v);
      const [nx, ny] = WXY(q.nu * LC - q.nv * LS, q.nu * LS + q.nv * LC);
      return { u: wx, v: wy, nu: nx, nv: ny };
    });
  }

  function uRings(uc, vc, du, dv, hw, hd, r, b, n = 6) {
    const outer = rotRing(rrect(-hw, -hd, hw, hd, r, n), uc, vc, du, dv);
    const inner = rotRing(rrect(-hw + b, -hd + b, hw - b, hd - b, Math.max(0.4, r - b), n), uc, vc, du, dv);
    return [outer, inner];
  }

  function cRings(uc, vc, du, dv, R, b, n = 22) {
    const outer = rotRing(circ(R, n), uc, vc, du, dv);
    const inner = rotRing(circ(Math.max(0.4, R - b), n), uc, vc, du, dv);
    return [outer, inner];
  }

  function taper(P, front, footRing, topRing, topInner, z0, z1) {
    return {
      sil: poly(hull(ringAt(P, footRing, z0).concat(ringAt(P, topRing, z1)))),
      crease: open(ringAt(P, run(topInner, front), z1)),
    };
  }

  /** Horizontal cylinder along station-local u-axis (extruder barrel, heater rings, feed tube). */
  function uCyl(P, uc, vc, du0, du1, dv, zc, R, n = 18) {
    const ringPts = (du) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const [wx, wy] = LXY(uc, vc, du, dv + Math.cos(a) * R);
        pts.push(P(wx, wy, zc + Math.sin(a) * R));
      }
      return pts;
    };
    const r0 = ringPts(du0), r1 = ringPts(du1);
    return {
      sil: poly(hull(r0.concat(r1))),
      crease: open(r1.slice(0, Math.floor(n / 2) + 1)),
    };
  }

  /** Round wheel disc perpendicular to station-local v-axis (so hubcap faces viewer-front). */
  function vWheel(P, uc, vc, du, dv0, dv1, zc, R, n = 16) {
    const ringPts = (dv) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const [wx, wy] = LXY(uc, vc, du + Math.cos(a) * R, dv);
        pts.push(P(wx, wy, zc + Math.sin(a) * R));
      }
      return pts;
    };
    const back = ringPts(dv0), face = ringPts(dv1);
    return {
      sil: poly(hull(back.concat(face))),
      crease: poly(face),
    };
  }

  function sSeg(P, uc, vc, u1, v1, z1, u2, v2, z2) {
    const [x1, y1] = LXY(uc, vc, u1, v1);
    const [x2, y2] = LXY(uc, vc, u2, v2);
    return seg(P(x1, y1, z1), P(x2, y2, z2));
  }

  function addBox(parent, P, front, uc, vc, du, dv, hw, hd, r, b, z0, z1) {
    const [o, i] = uRings(uc, vc, du, dv, hw, hd, r, b, 5);
    const s = solid(parent);
    put(s, HL.prism(P, front, o, i, z0, z1));
    return s;
  }

  /** Recognizable 4-loop industrial BigBag resting on a pallet footprint. */
  function addBigBag(parent, P, front, uc, vc, du, dv, z0, hw, hd, h) {
    const g = mk('g', {}, parent);
    addBox(g, P, front, uc, vc, du, dv, hw + 2.8, hd + 2.8, 2, 1.1, z0, z0 + 3);
    const zb = z0 + 3;
    const zTop = zb + h;
    const [bf] = uRings(uc, vc, du, dv, hw - 1, hd - 1, 5, 1.3, 6);
    const [bm] = uRings(uc, vc, du, dv, hw + 1.1, hd + 1.1, 6, 1.1, 6);
    const [bt, bti] = uRings(uc, vc, du, dv, hw - 1.5, hd - 1.5, 5, 1.3, 6);
    const bodyPts = ringAt(P, bf, zb).concat(ringAt(P, bm, zb + h * 0.46), ringAt(P, bt, zTop));
    put(solid(g), { sil: poly(hull(bodyPts)), crease: open(ringAt(P, run(bti, front), zTop)) });
    // Top fill spout collar
    const [spO, spI] = cRings(uc, vc, du, dv, Math.min(hw, hd) * 0.36, 1.1, 14);
    put(solid(g), HL.prism(P, front, spO, spI, zTop, zTop + 4));
    // 4 arched corner lifting loops
    const loopPaths = [
      [-hw + 2.2, -hd + 2.2], [hw - 2.2, -hd + 2.2],
      [-hw + 2.2, hd - 2.2], [hw - 2.2, hd - 2.2],
    ].map(([dx, dy]) => {
      const [x1, y1] = LXY(uc, vc, du + dx, dv + dy);
      const [xm, ym] = LXY(uc, vc, du + dx * 0.62, dv + dy * 0.62);
      const [x2, y2] = LXY(uc, vc, du + dx * 0.30, dv + dy * 0.30);
      return open([P(x1, y1, zTop - 0.5), P(xm, ym, zTop + 5.4), P(x2, y2, zTop + 0.8)]);
    }).join('');
    mk('path', { d: loopPaths, class: 'nf lo' }, g);
    return g;
  }

  function drawChevron(P, u, v, dirU, dirV, size) {
    const len = Math.hypot(dirU, dirV) || 1;
    const ux = dirU / len, uy = dirV / len;
    const px = -uy, py = ux;
    const [tipX, tipY] = WXY(u + ux * size * 0.6, v + uy * size * 0.6);
    const [lX, lY] = WXY(u - ux * size * 0.6 + px * size * 0.55, v - uy * size * 0.6 + py * size * 0.55);
    const [rX, rY] = WXY(u - ux * size * 0.6 - px * size * 0.55, v - uy * size * 0.6 - py * size * 0.55);
    return open([P(lX, lY, 0.2), P(tipX, tipY, 0.2), P(rX, rY, 0.2)]);
  }

  function buildScene(stage, svg) {
    inject(document);

    const VB_W = 960, VB_H = 440;
    const C = Cam(45, 0.5, 1.30);
    const bounds = [
      WXY(-344, -52).concat([0]),
      WXY(350, -52).concat([0]),
      WXY(-344, 304).concat([0]),
      WXY(350, 304).concat([0]),
      WXY(0, -48).concat([64]),
      WXY(80, 252).concat([68]),
      WXY(-240, 240).concat([58]),
    ];
    fit(C, bounds, VB_W / 2 - 10, VB_H / 2 - 4);
    const P = proj(C), front = facing(C);
    const Z_PX = C.S * Math.sqrt(1 - C.k * C.k);

    const layer = (parent, id) => mk('g', { 'data-layer': id }, parent);
    const setZ = (el, dz) => {
      const rdz = Math.round(dz * Z_PX * 100) / 100;
      if (el._lz === rdz) return;
      el._lz = rdz;
      el.setAttribute('transform', rdz === 0 ? '' : `translate(0 ${(-rdz).toFixed(2)})`);
    };
    const setD = (el, d) => {
      if (el._ld === d) return;
      el._ld = d;
      el.setAttribute('d', d);
    };
    const setCls = (el, cls) => {
      if (el._lcls === cls) return;
      el._lcls = cls;
      el.setAttribute('class', cls);
    };

    /** Upper arch collar ribbon around barrel axis so cutaway window below stays clear. */
    function uArchBand(uc, vc, du0, du1, dv, zc, R, a0, a1, n = 12) {
      const arc = (du, rev) => {
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const t = rev ? 1 - i / n : i / n;
          const a = a0 + (a1 - a0) * t;
          const [wx, wy] = LXY(uc, vc, du, dv + Math.cos(a) * R);
          pts.push(P(wx, wy, zc + Math.sin(a) * R));
        }
        return pts;
      };
      const frontArc = arc(du0, false);
      const backArc = arc(du1, true);
      return {
        sil: poly(frontArc.concat(backArc)),
        crease: open(arc((du0 + du1) / 2, false)),
      };
    }

    const root = mk('g', {}, svg);
    const groundG = mk('g', {}, root);

    // 4 dashed Hairline phase-zone ground outlines
    const zones = [
      { id: 'raw', u0: -332, u1: 68, v0: -52, v1: 62 },
      { id: 'prod', u0: 92, u1: 330, v0: -48, v1: 62 },
      { id: 'prod2', u0: 184, u1: 300, v0: 204, v1: 300 },
      { id: 'qc', u0: 14, u1: 148, v0: 202, v1: 302 },
      { id: 'final', u0: -322, u1: -20, v0: 200, v1: 304 },
    ];
    const zoneEls = {};
    zones.forEach((z) => {
      const pts = [
        WXY(z.u0, z.v0), WXY(z.u1, z.v0), WXY(z.u1, z.v1), WXY(z.u0, z.v1),
      ].map(([x, y]) => P(x, y, 0));
      const el = mk('path', { d: poly(pts), class: 'st-zone' }, groundG);
      const pid = z.id === 'prod2' ? 'prod' : z.id;
      (zoneEls[pid] = zoneEls[pid] || []).push(el);
    });

    // Continuous serpentine dashed flow track linking 01→02→03→04→05→06→07→08→09
    const trackPts = [
      [-280, 0], [-140, 0], [0, 0], [140, 0], [280, 0],
      [330, 0], [336, 56], [336, 200], [322, 252],
      [240, 252], [80, 252], [-80, 252], [-240, 252], [-318, 252],
    ].map(([u, v]) => {
      const [x, y] = WXY(u, v);
      return P(x, y, 0.2);
    });
    mk('path', { d: open(trackPts), class: 'st-track' }, groundG);

    const arrowsD = [
      drawChevron(P, -210, 0, 1, 0, 9),
      drawChevron(P, -72, 0, 1, 0, 9),
      drawChevron(P, 72, 0, 1, 0, 9),
      drawChevron(P, 210, 0, 1, 0, 9),
      drawChevron(P, 336, 130, 0, 1, 9),
      drawChevron(P, 162, 252, -1, 0, 9),
      drawChevron(P, 0, 252, -1, 0, 9),
      drawChevron(P, -162, 252, -1, 0, 9),
    ].join('');
    mk('path', { d: arrowsD, class: 'st-arrow' }, groundG);

    // Build all 9 stations strictly back-to-front with independent mechanical layers
    const stationEls = [];
    const tweens = STEPS.map((s) => tween(s.baseLift, 520));
    const lastZ = STEPS.map(() => null);
    const actTweens = STEPS.map((_, i) => tween(i === activeIdx ? 1 : 0, 420));
    const phases = STEPS.map(() => 0);
    const lastAct = STEPS.map(() => -1);
    const animators = [];
    const pinEls = [];
    const pinsHost = $('hlStagePins');
    pinsHost.innerHTML = '';

    STEPS.forEach((s, idx) => {
      const grp = mk('g', { 'data-station': s.n }, root);
      const { u, v } = s;

      if (s.n === '01') {
        // 01 · Hammadde Tedariki: Grounded pallet + 3 bales lifting in staggered wave
        const gBase = layer(grp, '01-base');
        addBox(gBase, P, front, u, v, 0, 0, 34, 22, 3, 1.3, 0, 5);
        mk('path', { d: sSeg(P, u, v, -14, 22, 0.5, -14, 22, 4.5) + sSeg(P, u, v, 14, 22, 0.5, 14, 22, 4.5), class: 'nf lo' }, gBase);
        [[-21, 12], [-16, 14], [-24, 15], [24, 11], [28, 14]].forEach(([du, dv]) => {
          const [wx, wy] = LXY(u, v, du, dv);
          place(flatDot(gBase, C, 1.4, 'dot off'), P(wx, wy, 5.2));
        });
        // Back-right medium bale (+du further back under L_ANG=-22)
        const gBaleR = layer(grp, '01-bale-r');
        addBox(gBaleR, P, front, u, v, 15, -5, 13, 11, 2, 1.2, 5, 25);
        mk('path', { d: sSeg(P, u, v, 2, 6, 15, 28, 6, 15), class: 'nf lo' }, gBaleR);
        // Back-left tall bale
        const gBaleL = layer(grp, '01-bale-l');
        addBox(gBaleL, P, front, u, v, -14, -6, 14, 12, 2, 1.2, 5, 33);
        mk('path', { d: sSeg(P, u, v, -28, 6, 15, 0, 6, 15) + sSeg(P, u, v, -28, 6, 24, 0, 6, 24), class: 'nf lo' }, gBaleL);
        // Front horizontal block
        const gBaleF = layer(grp, '01-bale-f');
        addBox(gBaleF, P, front, u, v, 2, 10, 17, 8.5, 2, 1.1, 5, 19);

        animators.push((act, ph, red) => {
          const lL = act * (red ? 4.5 : 4.0 + 5.0 * (0.5 + 0.5 * Math.sin(ph * 2.8)));
          const lR = act * (red ? 8.0 : 4.0 + 5.0 * (0.5 + 0.5 * Math.sin(ph * 2.8 - 1.1)));
          const lF = act * (red ? 5.5 : 3.5 + 4.5 * (0.5 + 0.5 * Math.sin(ph * 2.8 - 2.2)));
          setZ(gBaleL, lL);
          setZ(gBaleR, lR);
          setZ(gBaleF, lF);
        });
      }

      if (s.n === '02') {
        // 02 · Hammadde Kalite Değerlendirmesi: Bench + Furnace w/ hinged door & vapor + Moisture analyzer w/ rising lid
        const gBench = layer(grp, '02-bench');
        addBox(gBench, P, front, u, v, 0, 0, 38, 22, 3, 1.3, 0, 14);
        mk('path', { d: sSeg(P, u, v, 0, 22, 2, 0, 22, 12.5) + sSeg(P, u, v, -33, 22, 7.5, 33, 22, 7.5), class: 'nf lo' }, gBench);

        const gFurn = layer(grp, '02-furnace');
        addBox(gFurn, P, front, u, v, 16, -2, 14, 13, 2.4, 1.2, 14, 38);
        // Inner furnace chamber recess revealed when door swings open
        const rc1 = LXY(u, v, 8, 11.1), rc2 = LXY(u, v, 24, 11.1);
        mk('path', { d: poly([P(rc1[0], rc1[1], 20), P(rc2[0], rc2[1], 20), P(rc2[0], rc2[1], 31), P(rc1[0], rc1[1], 31)]), class: 'nf lo' }, gFurn);
        const [chO, chI] = cRings(u, v, 21, -5, 3.6, 0.8, 12);
        put(solid(gFurn), HL.prism(P, front, chO, chI, 38, 47));
        const vaporDots = [0, 1].map(() => {
          const d = flatDot(gFurn, C, 1.2, 'dot off');
          d.setAttribute('data-dyn-dot', '1');
          return d;
        });

        const gDoor = layer(grp, '02-door');
        const doorPath = mk('path', { class: 'sil', 'data-hi-detail': '1' }, gDoor);
        const handleDot = flatDot(gDoor, C, 1.2, 'dot m');
        handleDot.setAttribute('data-dyn-dot', '1');

        const gMoist = layer(grp, '02-moisture-body');
        addBox(gMoist, P, front, u, v, -18, 2, 13, 12, 3, 1.1, 14, 22);
        mk('path', { d: sSeg(P, u, v, -26, 14, 18, -10, 14, 18), class: 'nf lo' }, gMoist);
        const [inPan] = cRings(u, v, -18, 2, 5.8, 0.8, 14);
        mk('path', { d: poly(ringAt(P, inPan, 22.3)), class: 'nf lo' }, gMoist);
        const [smx, smy] = LXY(u, v, -18, 2);
        const sampleDot = flatDot(gMoist, C, 1.5, 'dot off');
        sampleDot.setAttribute('data-dyn-dot', '1');
        place(sampleDot, P(smx, smy, 22.5));

        const gLid = layer(grp, '02-moisture-lid');
        const [mO, mI] = cRings(u, v, -18, 2, 9.2, 1.2, 16);
        put(solid(gLid), HL.prism(P, front, mO, mI, 22, 26.5));
        const [pan] = cRings(u, v, -18, 2, 5.2, 0.8, 12);
        mk('path', { d: poly(ringAt(P, pan, 26.7)), class: 'nf lo' }, gLid);
        place(flatDot(gLid, C, 1.45, 'dot'), P(smx, smy, 27));

        animators.push((act, ph, red) => {
          const lidZ = act * (red ? 8.5 : 6.5 + 3.0 * (0.5 + 0.5 * Math.sin(ph * 2.2)));
          setZ(gLid, lidZ);
          setCls(sampleDot, act > 0.15 ? 'dot' : 'dot off');

          const ang = act * (red ? 0.52 : 0.38 + 0.22 * Math.sin(ph * 2.2));
          const cA = Math.cos(ang), sA = Math.sin(ang);
          const d0 = LXY(u, v, 6, 11.2);
          const d1 = LXY(u, v, 6 + cA * 20, 11.2 + sA * 20);
          setD(doorPath, poly([P(d0[0], d0[1], 19), P(d1[0], d1[1], 19), P(d1[0], d1[1], 32), P(d0[0], d0[1], 32)]));
          const hPt = LXY(u, v, 6 + cA * 16.5 - sA * 0.45, 11.2 + sA * 16.5 + cA * 0.45);
          place(handleDot, P(hPt[0], hPt[1], 25.5));
          setCls(handleDot, act > 0.15 ? 'dot' : 'dot m');

          vaporDots.forEach((vd, k) => {
            const t = red ? k * 0.45 + 0.25 : ((ph * 0.65 + k * 0.5) % 1);
            const [vx, vy] = LXY(u, v, 21 + Math.sin(t * Math.PI * 2 + k) * 0.9, -5);
            place(vd, P(vx, vy, 48 + t * 9));
            setCls(vd, act > 0.15 ? (t < 0.6 ? 'dot m' : 'dot off') : 'dot off');
          });
        });
      }

      if (s.n === '03') {
        // 03 ★ · Ürün Harmanlama (Hero #1): Staggered 3 feedstocks + travelling flow dots + rotating central rotor
        const gBase = layer(grp, '03-base');
        addBox(gBase, P, front, u, v, 0, 2, 54, 40, 4, 1.5, 0, 5);
        addBox(gBase, P, front, u, v, 0, 4, 42, 28, 3.5, 1.4, 5, 9);
        const feedSegs = [
          [[-36, -18, 9.5], [-12, 5, 19]],
          [[-2, -24, 9.5], [0, -2, 22]],
          [[39, -17, 9.5], [12, 4, 19]],
        ];
        const feedD = feedSegs.map(([a, b]) => sSeg(P, u, v, a[0], a[1], a[2], b[0], b[1], b[2])).join('');
        mk('path', { d: feedD, class: 'nf lo dash' }, gBase);

        const gHot = layer(grp, '03-hot');
        addBox(gHot, P, front, u, v, 40, -19, 12.5, 9.5, 3.4, 1.3, 9, 23);

        const gCold = layer(grp, '03-cold');
        addBox(gCold, P, front, u, v, -1, -28, 12.5, 9.5, 1.6, 1.1, 9, 37);
        mk('path', {
          d: sSeg(P, u, v, -12.5, -18.5, 16, 10.5, -18.5, 16)
           + sSeg(P, u, v, -12.5, -18.5, 23, 10.5, -18.5, 23)
           + sSeg(P, u, v, -12.5, -18.5, 30, 10.5, -18.5, 30),
          class: 'nf lo',
        }, gCold);

        const gToz = layer(grp, '03-toz');
        const [tozF] = cRings(u, v, -36, -21, 4.4, 0.8, 12);
        const [tozT, tozTI] = cRings(u, v, -36, -21, 10.6, 1.1, 14);
        put(solid(gToz), taper(P, front, tozF, tozT, tozTI, 9, 26));
        [[-42, -13], [-37, -11], [-32, -14], [-28, -20]].forEach(([du, dv]) => {
          const [dx, dy] = LXY(u, v, du, dv);
          place(flatDot(gToz, C, 1.35, 'dot m'), P(dx, dy, 9.4));
        });

        const gFlow = layer(grp, '03-flow-dots');
        const flowDots = feedSegs.map(() => {
          const d = flatDot(gFlow, C, 1.45, 'dot off');
          d.setAttribute('data-dyn-dot', '1');
          return d;
        });

        const gDis = layer(grp, '03-discharge');
        put(solid(gDis), uCyl(P, u, v, 17, 32, 10, 19, 5.2, 14));

        const gDrum = layer(grp, '03-drum');
        const [dO, dI] = cRings(u, v, 2, 10, 20.5, 1.4, 24);
        put(solid(gDrum), HL.prism(P, front, dO, dI, 9, 34));
        const [cT, cTI] = cRings(u, v, 2, 10, 13, 1.2, 20);
        put(solid(gDrum), taper(P, front, dO, cT, cTI, 34, 43));

        const gCap = layer(grp, '03-cap');
        const [capO, capI] = cRings(u, v, 2, 10, 6, 1, 14);
        put(solid(gCap), HL.prism(P, front, capO, capI, 43, 47));
        const rotorPath = mk('path', { 'data-layer': '03-rotor', class: 'st-detail', 'data-hi-detail': '1' }, gCap);
        const rotorDots = [0, 1, 2].map(() => {
          const d = flatDot(gCap, C, 1.5, 'dot');
          d.setAttribute('data-dyn-dot', '1');
          return d;
        });

        animators.push((act, ph, red) => {
          setZ(gToz, act * (red ? 5.0 : 3.2 + 3.2 * (0.5 + 0.5 * Math.sin(ph * 2.5))));
          setZ(gCold, act * (red ? 6.5 : 3.2 + 3.2 * (0.5 + 0.5 * Math.sin(ph * 2.5 - 1.05))));
          setZ(gHot, act * (red ? 5.0 : 3.2 + 3.2 * (0.5 + 0.5 * Math.sin(ph * 2.5 - 2.10))));

          flowDots.forEach((fd, k) => {
            const [a, b] = feedSegs[k];
            const t = red ? 0.5 : ((ph * 0.75 + k * 0.33) % 1);
            const [fx, fy] = LXY(u, v, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
            place(fd, P(fx, fy, a[2] + (b[2] - a[2]) * t + 1.0));
            setCls(fd, act > 0.15 ? 'dot' : 'dot off');
          });

          setZ(gCap, act * 3.5);
          const theta = red ? 0.35 : ph * 2.1;
          let rD = '';
          rotorDots.forEach((rd, k) => {
            const a = theta + (k * 2 * Math.PI) / 3 - Math.PI / 6;
            const [ix, iy] = LXY(u, v, 2 + Math.cos(a) * 6.0, 10 + Math.sin(a) * 6.0);
            const [ox, oy] = LXY(u, v, 2 + Math.cos(a) * 11.8, 10 + Math.sin(a) * 11.8);
            const [dx, dy] = LXY(u, v, 2 + Math.cos(a) * 9.5, 10 + Math.sin(a) * 9.5);
            rD += seg(P(ix, iy, 43.2), P(ox, oy, 43.2));
            place(rd, P(dx, dy, 43.4));
            setCls(rd, act > 0.15 ? 'dot' : 'dot m');
          });
          setD(rotorPath, rD);
        });
      }

      if (s.n === '04') {
        // 04 · Hammadde Hazırlama: Grounded frame + auger w/ advancing rings + lifting conical hopper
        const gFrame = layer(grp, '04-frame');
        addBox(gFrame, P, front, u, v, 0, 0, 32, 22, 3, 1.3, 0, 7);
        addBox(gFrame, P, front, u, v, 20, -8, 3, 3, 0.9, 0.6, 7, 24);
        addBox(gFrame, P, front, u, v, -20, -8, 3, 3, 0.9, 0.6, 7, 24);

        const gAuger = layer(grp, '04-auger');
        put(solid(gAuger), uCyl(P, u, v, -8, 35, 0, 15, 5.6, 16));
        const ringsPath = mk('path', { 'data-layer': '04-rings', class: 'st-detail', 'data-hi-detail': '1' }, gAuger);
        const doseDots = [0, 1].map(() => {
          const d = flatDot(gAuger, C, 1.3, 'dot off');
          d.setAttribute('data-dyn-dot', '1');
          return d;
        });

        const gHopper = layer(grp, '04-hopper');
        const [hF] = cRings(u, v, 0, 0, 9, 1, 18);
        const [hT, hTI] = cRings(u, v, 0, 0, 22.5, 1.5, 22);
        put(solid(gHopper), taper(P, front, hF, hT, hTI, 18, 49));

        const gFrontLegs = layer(grp, '04-front-legs');
        addBox(gFrontLegs, P, front, u, v, 20, 8, 3, 3, 0.9, 0.6, 7, 24);
        addBox(gFrontLegs, P, front, u, v, -20, 8, 3, 3, 0.9, 0.6, 7, 24);

        animators.push((act, ph, red) => {
          setZ(gHopper, act * (red ? 6.5 : 4.8 + 2.4 * (0.5 + 0.5 * Math.sin(ph * 2.4))));
          const shift = red ? 4 : ph * 18;
          let dStr = '';
          for (let k = 0; k < 4; k++) {
            const duR = -4 + ((shift + k * 9) % 36);
            if (duR >= -6 && duR <= 33) {
              const pts = [];
              for (let j = 0; j <= 8; j++) {
                const a = -Math.PI / 2 + (j / 8) * Math.PI;
                const [wx, wy] = LXY(u, v, duR, Math.cos(a) * 5.65);
                pts.push(P(wx, wy, 15 + Math.sin(a) * 5.65));
              }
              dStr += open(pts);
            }
          }
          setD(ringsPath, dStr);
          doseDots.forEach((dd, k) => {
            const t = red ? 0.4 + k * 0.35 : ((ph * 0.9 + k * 0.5) % 1);
            const [dx, dy] = LXY(u, v, -2 + k * 4, 2.2);
            place(dd, P(dx, dy, 24.5 - t * 6.5));
            setCls(dd, act > 0.15 ? 'dot' : 'dot off');
          });
        });
      }

      if (s.n === '05') {
        // 05 · İleri Dönüşüm Teknolojisi: Extruder w/ cutaway rotating 3D helical screw + thermal heater wave
        const gBase = layer(grp, '05-base');
        addBox(gBase, P, front, u, v, 0, 0, 42, 20, 3, 1.3, 0, 9);
        put(solid(gBase), uCyl(P, u, v, 28, 40, 0, 23, 4.4, 14));
        addBox(gBase, P, front, u, v, 10, 0, 6, 9, 1.8, 0.9, 9, 18);

        const gBarrel = layer(grp, '05-barrel');
        put(solid(gBarrel), uCyl(P, u, v, -14, 28, 0, 23, 7.4, 18));

        // Clean front cutaway window revealing the 3D helical screw
        const gScrewBay = layer(grp, '05-screw-bay');
        const cPts = [
          LXY(u, v, -11, 6.9).concat([18.2]),
          LXY(u, v, 24, 6.9).concat([18.2]),
          LXY(u, v, 24, 6.9).concat([27.8]),
          LXY(u, v, -11, 6.9).concat([27.8]),
        ].map(([x, y, z]) => P(x, y, z));
        mk('path', { d: poly(HL.fillet(cPts, [1.8, 1.8, 1.8, 1.8], 3)), class: 'st-cut', 'data-hi-detail': '1' }, gScrewBay);
        mk('path', { d: sSeg(P, u, v, -10.2, 6.95, 23, 23.2, 6.95, 23), class: 'nf lo' }, gScrewBay);
        const screwPath = mk('path', { 'data-layer': '05-screw', class: 'st-detail', 'data-hi-detail': '1' }, gScrewBay);

        // 4 top-arch heater bands positioned cleanly above the cutaway window
        const gHeaters = layer(grp, '05-heaters');
        const heaterSils = [21.5, 10, -0.5, -11].reverse().map((du, hi) => {
          const hg = layer(gHeaters, `05-heater-${hi}`);
          const hs = solid(hg);
          hs.sil.setAttribute('data-wave-band', '1');
          put(hs, uArchBand(u, v, du - 1.3, du + 1.3, 0, 23, 9.8, 0.18 * Math.PI, 0.98 * Math.PI, 10));
          return hs.sil;
        });

        // Vertical degas chimney centered cleanly between heater bands -0.5 and 10
        const gDegas = layer(grp, '05-degas');
        const [dgO, dgI] = cRings(u, v, 4.75, 0, 3.6, 0.8, 12);
        put(solid(gDegas), HL.prism(P, front, dgO, dgI, 30, 47));
        const degasDots = [0, 1].map(() => {
          const d = flatDot(gDegas, C, 1.15, 'dot off');
          d.setAttribute('data-dyn-dot', '1');
          return d;
        });

        // Drive motor & gearbox housing (closest on left under L_ANG=-22)
        const gMotor = layer(grp, '05-motor');
        addBox(gMotor, P, front, u, v, -27, 0, 13, 13, 2.6, 1.2, 9, 32);
        mk('path', {
          d: sSeg(P, u, v, -37, 13, 16, -17, 13, 16)
           + sSeg(P, u, v, -37, 13, 23, -17, 13, 23),
          class: 'nf lo',
        }, gMotor);

        animators.push((act, ph, red) => {
          const shift = red ? 2.5 : ph * 14;
          let dStr = '';
          for (let k = 0; k < 5; k++) {
            const duCenter = -10 + ((k * 7.2 + shift) % 36);
            const pts = [];
            for (let j = 0; j <= 10; j++) {
              const a = -1.25 + (j / 10) * 2.5;
              const duA = duCenter + a * 1.15;
              if (duA >= -10.4 && duA <= 23.4) {
                const dvA = 2.0 + Math.cos(a) * 5.3;
                const zA = 23 + Math.sin(a) * 4.5;
                const [wx, wy] = LXY(u, v, duA, dvA);
                pts.push(P(wx, wy, zA));
              }
            }
            if (pts.length >= 2) dStr += open(pts);
          }
          setD(screwPath, dStr);

          const waveIdx = red ? 1 : (Math.floor(ph * 2.5) % 4);
          heaterSils.forEach((sil, hi) => {
            const on = act > 0.15 && hi === waveIdx;
            sil.classList.toggle('hi', on);
            sil.classList.toggle('st-hl', on);
          });

          degasDots.forEach((dd, k) => {
            const t = red ? k * 0.45 + 0.25 : ((ph * 0.68 + k * 0.5) % 1);
            const [dx, dy] = LXY(u, v, 4.75 + Math.sin(t * Math.PI * 2 + k) * 0.8, 0);
            place(dd, P(dx, dy, 48 + t * 9));
            setCls(dd, act > 0.15 ? (t < 0.6 ? 'dot m' : 'dot off') : 'dot off');
          });
        });
      }

      if (s.n === '06') {
        // 06 · Granül Üretimi: Grounded gantry + lifting funnel + pouring granules + breathing BigBag
        const gFrame = layer(grp, '06-frame');
        addBox(gFrame, P, front, u, v, 25, -13, 4.8, 4.8, 1.2, 0.8, 0, 50);
        addBox(gFrame, P, front, u, v, 11, -13, 17, 5.2, 1.5, 0.9, 44, 50);

        const gFunnel = layer(grp, '06-funnel');
        const [fnF] = cRings(u, v, -2, 1, 3.2, 0.7, 12);
        const [fnT, fnTI] = cRings(u, v, -2, 1, 8.2, 1, 14);
        put(solid(gFunnel), taper(P, front, fnF, fnT, fnTI, 39, 46));

        const gGran = layer(grp, '06-granules');
        const granDots = [0, 1, 2, 3].map(() => {
          const d = flatDot(gGran, C, 1.38, 'dot off');
          d.setAttribute('data-dyn-dot', '1');
          return d;
        });

        const gBag = layer(grp, '06-bag');
        addBigBag(gBag, P, front, u, v, -2, 2, 0, 16.5, 15.5, 25);

        animators.push((act, ph, red) => {
          setZ(gFunnel, act * (red ? 4.5 : 3.2 + 1.6 * (0.5 + 0.5 * Math.sin(ph * 2.8))));
          setZ(gBag, act * (red ? 0 : -1.5 * (0.5 - 0.5 * Math.cos(ph * 2.8))));
          granDots.forEach((gd, k) => {
            const t = red ? (k + 0.3) / 4 : ((ph * 1.15 + k * 0.25) % 1);
            const [gx, gy] = LXY(u, v, -2, 1);
            place(gd, P(gx, gy, 38.5 - t * 11));
            setCls(gd, act > 0.15 ? 'dot' : 'dot off');
          });
        });
      }

      if (s.n === '07') {
        // 07 ★ · Kalite Güvencesi (Hero #2): Double plinth + MFI body/piston stroke + sample dot + lifted BigBag
        const gBase = layer(grp, '07-base');
        addBox(gBase, P, front, u, v, 0, 0, 50, 32, 4, 1.5, 0, 5);
        addBox(gBase, P, front, u, v, 0, 0, 39, 24, 3.5, 1.4, 5, 9);
        mk('path', { d: sSeg(P, u, v, -5, 1, 24, 12, 0, 24), class: 'nf lo dash' }, gBase);

        const gMfiBody = layer(grp, '07-mfi-body');
        addBox(gMfiBody, P, front, u, v, 20, 0, 11, 11, 2.2, 1.1, 9, 16);
        const [mfiO, mfiI] = cRings(u, v, 20, 0, 6.8, 1.1, 16);
        put(solid(gMfiBody), HL.prism(P, front, mfiO, mfiI, 16, 44));
        const [exX, exY] = LXY(u, v, 20, 8.5);
        const meltDot = flatDot(gMfiBody, C, 1.7, 'dot');
        meltDot.setAttribute('data-dyn-dot', '1');
        place(meltDot, P(exX, exY, 16.5));

        const gPiston = layer(grp, '07-mfi-piston');
        const [rodO, rodI] = cRings(u, v, 20, 0, 1.9, 0.4, 10);
        put(solid(gPiston), HL.prism(P, front, rodO, rodI, 44, 52));
        const [wtO, wtI] = cRings(u, v, 20, 0, 8.8, 1.2, 18);
        put(solid(gPiston), HL.prism(P, front, wtO, wtI, 52, 60));

        const gSample = layer(grp, '07-sample-dot');
        const sampleDot = flatDot(gSample, C, 1.5, 'dot m');
        sampleDot.setAttribute('data-dyn-dot', '1');

        const gBag = layer(grp, '07-bag');
        addBigBag(gBag, P, front, u, v, -19, 1, 9, 13.5, 13, 21);

        animators.push((act, ph, red) => {
          const stroke = red ? 0.65 : Math.pow(0.5 - 0.5 * Math.cos(ph * 2.1), 1.35);
          setZ(gPiston, -act * 7.8 * stroke);
          setZ(gBag, act * 3.8);
          setCls(meltDot, act > 0.2 ? (stroke > 0.55 ? 'dot' : 'dot m') : 'dot');

          const t = red ? 0.5 : ((ph * 0.65) % 1);
          const [sx, sy] = LXY(u, v, -5 + t * 17, 1 - t);
          place(sampleDot, P(sx, sy, 25));
          setCls(sampleDot, act > 0.15 ? 'dot' : 'dot off');
        });
      }

      if (s.n === '08') {
        // 08 · Ürün Sınıflandırma ve Paketleme: 3-bay classified BigBags waving left→right
        const gBase = layer(grp, '08-base');
        addBox(gBase, P, front, u, v, 0, 0, 46, 24, 3, 1.3, 0, 5);
        mk('path', { d: sSeg(P, u, v, -16, -21, 5.2, -16, 21, 5.2) + sSeg(P, u, v, 16, -21, 5.2, 16, 21, 5.2), class: 'nf lo' }, gBase);

        // Append right-to-left (+du→-du) for exact painter's order under L_ANG=-22
        const bayDefs = [
          { id: '08-bag-3', waveIdx: 2, du: 30, h: 18, dots: 3 },
          { id: '08-bag-2', waveIdx: 1, du: 0, h: 26, dots: 2 },
          { id: '08-bag-1', waveIdx: 0, du: -30, h: 20, dots: 1 },
        ];
        const bayObjs = bayDefs.map((b) => {
          const gb = layer(grp, b.id);
          addBigBag(gb, P, front, u, v, b.du, 0, 5, 11.2, 11.5, b.h - 3);
          const bDots = [];
          for (let d = 0; d < b.dots; d++) {
            const off = (d - (b.dots - 1) / 2) * 4.2;
            const [dx, dy] = LXY(u, v, b.du + off, 7.5);
            const dot = flatDot(gb, C, 1.35, b.dots === 2 ? 'dot' : 'dot off');
            dot.setAttribute('data-dyn-dot', '1');
            place(dot, P(dx, dy, 5 + b.h + 0.4));
            bDots.push(dot);
          }
          return { g: gb, waveIdx: b.waveIdx, dots: bDots };
        });

        const redLifts = [4, 7.5, 5];
        animators.push((act, ph, red) => {
          bayObjs.forEach((bo) => {
            const i = bo.waveIdx;
            const w = 0.5 + 0.5 * Math.sin(ph * 2.6 - i * 1.1);
            const lift = act * (red ? redLifts[i] : 2.8 + 5.2 * w);
            setZ(bo.g, lift);
            const cls = act > 0.2 ? ((red ? i === 1 : w > 0.55) ? 'dot' : 'dot m') : 'dot off';
            bo.dots.forEach((d) => setCls(d, cls));
          });
        });
      }

      if (s.n === '09') {
        // 09 · Depolama ve Sevkiyat: 2-tier warehouse rack (upper pallets lift) + truck w/ spinning 3D spokes
        const gRackBack = layer(grp, '09-rack-back');
        addBox(gRackBack, P, front, u, v, 8, -15, 32, 14, 2.2, 1.1, 0, 4);
        addBox(gRackBack, P, front, u, v, 38, -26, 2.2, 2.2, 0.7, 0.5, 4, 46);
        addBox(gRackBack, P, front, u, v, -22, -26, 2.2, 2.2, 0.7, 0.5, 4, 46);
        addBox(gRackBack, P, front, u, v, 21, -15, 10.5, 9.5, 2, 1, 4, 21);
        addBox(gRackBack, P, front, u, v, -5, -15, 10.5, 9.5, 2, 1, 4, 21);
        addBox(gRackBack, P, front, u, v, 8, -15, 32, 14, 2, 1, 22, 25);

        const gStockR = layer(grp, '09-stock-r');
        addBox(gStockR, P, front, u, v, 21, -15, 10.5, 9.5, 2, 1, 25, 40);
        const gStockL = layer(grp, '09-stock-l');
        addBox(gStockL, P, front, u, v, -5, -15, 10.5, 9.5, 2, 1, 25, 40);

        const gRackFront = layer(grp, '09-rack-front');
        addBox(gRackFront, P, front, u, v, 38, -4, 2.2, 2.2, 0.7, 0.5, 4, 46);
        addBox(gRackFront, P, front, u, v, -22, -4, 2.2, 2.2, 0.7, 0.5, 4, 46);

        const gTruck = layer(grp, '09-truck-body');
        addBox(gTruck, P, front, u, v, 10, 17, 24, 10.5, 2, 1.1, 7, 30);
        addBox(gTruck, P, front, u, v, -15, 17, 4, 4, 0.8, 0.5, 7, 11);
        addBox(gTruck, P, front, u, v, -26, 17, 9.5, 9.5, 2.4, 1.1, 7, 23);
        const ws1 = LXY(u, v, -35.5, 9.5), ws2 = LXY(u, v, -35.5, 24.5);
        mk('path', {
          d: poly([P(ws1[0], ws1[1], 15), P(ws2[0], ws2[1], 15), P(ws2[0], ws2[1], 21), P(ws1[0], ws1[1], 21)]),
          class: 'nf lo',
        }, gTruck);

        const gWheels = layer(grp, '09-wheels');
        const wheelDus = [24, 8, -25];
        wheelDus.forEach((du) => {
          put(solid(gWheels), vWheel(P, u, v, du, 24.5, 29.2, 5.4, 5.0, 16));
        });
        const spokesPath = mk('path', { 'data-layer': '09-spokes', class: 'st-detail', 'data-hi-detail': '1' }, gWheels);
        const hubDots = wheelDus.map((du) => {
          const [hx, hy] = LXY(u, v, du, 29.3);
          const hd = flatDot(gWheels, C, 0.95, 'dot off');
          hd.setAttribute('data-dyn-dot', '1');
          place(hd, P(hx, hy, 5.4));
          return hd;
        });

        animators.push((act, ph, red) => {
          setZ(gStockR, act * (red ? 5.0 : 3.0 + 3.2 * (0.5 + 0.5 * Math.sin(ph * 2.2))));
          setZ(gStockL, act * (red ? 5.0 : 3.0 + 3.2 * (0.5 + 0.5 * Math.sin(ph * 2.2 - 1.0))));
          setZ(gTruck, act * (red ? 1.0 : 0.9 + 0.75 * Math.sin(ph * 5.2)));

          const rot = red ? 0.35 : ph * 3.4; // increasing angle rolls top toward -du (left)
          let spD = '';
          wheelDus.forEach((du) => {
            [rot, rot + Math.PI / 2].forEach((a) => {
              const [ax, ay] = LXY(u, v, du + Math.cos(a) * 3.8, 29.2);
              const [bx, by] = LXY(u, v, du - Math.cos(a) * 3.8, 29.2);
              spD += seg(P(ax, ay, 5.4 + Math.sin(a) * 3.8), P(bx, by, 5.4 - Math.sin(a) * 3.8));
            });
          });
          setD(spokesPath, spD);
          hubDots.forEach((hd) => setCls(hd, act > 0.15 ? 'dot' : 'dot off'));
        });
      }

      // Compute projected HTML pin anchor right below station base
      const pinV = v + (s.n === '03' ? 48 : s.n === '07' ? 40 : s.n === '09' ? 40 : 32);
      const [px, py] = WXY(u, pinV);
      const [sx, sy] = P(px, py, 0);
      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = `hl-stage-pin ${s.key ? 'hl-stage-pin--key' : ''} ${idx === activeIdx ? 'is-active' : ''}`;
      pinBtn.setAttribute('data-pin-idx', String(idx));
      pinBtn.style.left = `${(sx / VB_W * 100).toFixed(2)}%`;
      pinBtn.style.top = `${(Math.min(VB_H - 34, sy + 6) / VB_H * 100).toFixed(2)}%`;
      pinBtn.innerHTML = `${s.key ? '<span class="hl-stage-pin__pip" aria-hidden="true"></span>' : ''}<span class="hl-stage-pin__num">${s.n}</span><span class="hl-stage-pin__lbl">${s.short[currentLang]}</span>`;
      pinBtn.title = s.title[currentLang];
      pinBtn.addEventListener('click', () => selectStation(idx, true));
      pinBtn.addEventListener('mouseenter', () => selectStation(idx, false));
      pinsHost.appendChild(pinBtn);
      pinEls.push(pinBtn);

      stationEls.push(grp);
    });

    // Apply initial highlight styling cleanly via Hairline class toggles
    function paintActiveClasses(aIdx) {
      const activePhase = STEPS[aIdx].phase;
      Object.keys(zoneEls).forEach((pid) => {
        zoneEls[pid].forEach((el) => el.classList.toggle('is-zone-on', pid === activePhase));
      });
      stationEls.forEach((grp, i) => {
        const isActive = i === aIdx;
        const isKey = STEPS[i].key;
        grp.querySelectorAll('path.sil').forEach((p) => {
          if (p.hasAttribute('data-wave-band')) {
            if (!isActive) {
              p.classList.remove('hi', 'st-hl');
            }
            p.classList.toggle('st-edge', false);
            return;
          }
          p.classList.toggle('hi', isActive);
          p.classList.toggle('st-hl', isActive);
          p.classList.toggle('st-edge', !isActive && isKey);
        });
        grp.querySelectorAll('[data-hi-detail]').forEach((el) => {
          el.classList.toggle('st-hl', isActive);
        });
        grp.querySelectorAll('.dot:not([data-dyn-dot])').forEach((c) => {
          c.classList.toggle('off', !isActive && !isKey);
        });
      });
    }

    // Unified Hairline loop: only active/settling stations compute frames; sleeps offscreen automatically
    const loop = register(stage, (dt, now) => {
      const red = HL.reducedMotion();
      let moving = false;
      STEPS.forEach((s, i) => {
        const z = tval(tweens[i], now);
        if (!tdone(tweens[i], now)) moving = true;
        if (lastZ[i] !== z) {
          lastZ[i] = z;
          stationEls[i].setAttribute('transform', `translate(0 ${(-z * Z_PX).toFixed(2)})`);
        }

        const act = tval(actTweens[i], now);
        if (!tdone(actTweens[i], now)) moving = true;
        if (act > 0.002 && !red) phases[i] += dt;
        if (act > 0.002 || lastAct[i] > 0.002 || lastAct[i] < 0) {
          animators[i](act, phases[i], red);
          lastAct[i] = act;
        }
      });
      return moving || (!red && actTweens[activeIdx].to > 0);
    });

    function triggerLift(aIdx) {
      const now = performance.now();
      STEPS.forEach((s, i) => {
        const d = Math.abs(i - aIdx);
        const lift = i === aIdx ? 2.5 : s.baseLift;
        tset(tweens[i], lift, now, d * 35);
        tset(actTweens[i], i === aIdx ? 1 : 0, now, 0);
      });
      paintActiveClasses(aIdx);
      loop.wake();
    }

    // Pre-compute resting viewBox centers for Rule 01 static hit testing
    const restCenters = STEPS.map((s) => {
      const [wx, wy] = WXY(s.u, s.v);
      return P(wx, wy, 16);
    });

    function pickAtPointer(pt) {
      // HL.pointer scales pointer into 400×320; map into our 960×440 viewBox
      const sx = pt[0] * (VB_W / 400);
      const sy = pt[1] * (VB_H / 320);
      let best = -1, bestD = 78;
      restCenters.forEach(([cx, cy], i) => {
        const dist = Math.hypot(sx - cx, sy - cy);
        if (dist < bestD) {
          bestD = dist;
          best = i;
        }
      });
      return best;
    }

    pointer(stage, {
      move(pt) {
        const hit = pickAtPointer(pt);
        if (hit >= 0 && hit !== activeIdx) {
          selectStation(hit, true);
        }
      },
      down(pt) {
        const hit = pickAtPointer(pt);
        if (hit >= 0) selectStation(hit, true);
      },
      leave() {
        // Keep current selection spotlighted cleanly
      },
    });

    onActiveChange = (idx) => triggerLift(idx);
    triggerLift(activeIdx);

    // Build tour stops mapped back into 400×320 space for HL.tour (all 9 stations)
    const tourStops = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const [cx, cy] = restCenters[i];
      return [Math.round(cx * (400 / VB_W)), Math.round(cy * (320 / VB_H))];
    });

    startTourFn = () => {
      if (tourStopFn) tourStopFn.stop();
      tourStopFn = HL.tour(stage, tourStops.concat([null]), (stopI) => {
        if (stopI === null || stopI === undefined || stopI >= STEPS.length) return;
        activeIdx = stopI;
        updateSpotlight();
        triggerLift(stopI);
      });
    };
    stopTourFn = () => {
      if (tourStopFn) {
        tourStopFn.stop();
        tourStopFn = null;
      }
    };
  }


    if (stage) {
      const origBuild = buildScene;
      const svg = mk('svg', { viewBox: '0 0 960 440', 'aria-hidden': 'true' }, stage);
      origBuild(stage, svg);

      // Expose loop wake hook cleanly via HL.register peer board
      const wakePeer = HL.register(stage, () => false);
      wakeLoopFn = () => wakePeer.wake();

      const syncLang = () => {
        const l = currentLang;
        const tourBtn = $('hlTourBtn');
        if (tourBtn) {
          tourBtn.textContent = tourActive
            ? (l === 'en' ? 'Stop Tour' : 'Durdur')
            : (l === 'en' ? 'Auto Tour' : 'Turu İzle');
        }
        document.querySelectorAll('#hlStagePins [data-pin-idx]').forEach((btn) => {
          const i = Number(btn.getAttribute('data-pin-idx'));
          const st = STEPS[i];
          if (!st) return;
          const lbl = btn.querySelector('.hl-stage-pin__lbl');
          if (lbl) lbl.textContent = st.short[l];
          btn.title = st.title[l];
        });
        renderHtmlPanels();
        updateSpotlight();
      };

      hairlineProcessLangFn = syncLang;
      hairlineProcessViewFn = () => {
        if (stage.closest('[hidden]')) {
          if (tourActive) setTour(false);
        } else {
          wakeLoopFn();
          onActiveChange(activeIdx);
        }
      };

      const tourBtn = $('hlTourBtn');
      if (tourBtn) tourBtn.addEventListener('click', () => setTour(!tourActive));
      const prevBtn = $('hlPrevBtn');
      if (prevBtn) prevBtn.addEventListener('click', () => selectStation(activeIdx - 1, true));
      const nextBtn = $('hlNextBtn');
      if (nextBtn) nextBtn.addEventListener('click', () => selectStation(activeIdx + 1, true));

      renderHtmlPanels();
      updateSpotlight();
    }

    // ---- Animated Hairline Isometric Lab Instruments (MFI, Nem, Kül) ----
    const labInstances = [];
    const shiftRing = (ring, ox, oy) => ring.map((q) => ({ u: q.u + ox, v: q.v + oy, nu: q.nu, nv: q.nv }));
    const labTapered = (parent, P, front, foot, top, inner, z0, z1) => {
      const s = HL.solid(parent);
      const sil = HL.poly(HL.hull(HL.ringAt(P, foot, z0).concat(HL.ringAt(P, top, z1))));
      const crease = inner ? HL.open(HL.ringAt(P, HL.run(inner, front), z1)) : '';
      HL.put(s, { sil, crease });
      return s;
    };
    const labPrism = (parent, P, front, ring, inner, z0, z1) => {
      const s = HL.solid(parent);
      HL.put(s, HL.prism(P, front, ring, inner, z0, z1));
      return s;
    };
    const wavePath = (P, x, y, z0, z1, amp, ph, steps = 10) => {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        pts.push(P(x + Math.sin(t * Math.PI * 2.2 - ph) * amp, y, z0 + (z1 - z0) * t));
      }
      return HL.open(pts);
    };
    const coilPath = (P, x0, x1, y, z0, z1, teeth) => {
      const pts = [];
      for (let i = 0; i <= teeth; i++) {
        const t = i / teeth;
        pts.push(P(i % 2 === 0 ? x0 : x1, y, z0 + (z1 - z0) * t));
      }
      return HL.open(pts);
    };

    const mountLabInstrument = (key, stageEl, spec) => {
      if (!stageEl) return;
      HL.inject(document);
      const partsHost = document.querySelector(`[data-hl-lab-parts="${key}"]`);
      const readEl = document.querySelector(`[data-hl-lab-read="${key}"]`);
      const partBtns = partsHost ? Array.from(partsHost.querySelectorAll('[data-lab-part]')) : [];
      const defaultRead = {
        tr: readEl ? (readEl.getAttribute('data-tr') || readEl.textContent) : '',
        en: readEl ? (readEl.getAttribute('data-en') || readEl.textContent) : '',
      };

      const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stageEl);
      const api = spec.build(svg);
      let activePart = -1;
      let pinnedPart = -1;
      let phase = 0;

      const syncRead = () => {
        if (!readEl) return;
        const lang = currentLang === 'en' ? 'en' : 'tr';
        if (activePart >= 0 && partBtns[activePart]) {
          readEl.textContent = partBtns[activePart].getAttribute('data-' + lang) || partBtns[activePart].textContent;
          readEl.classList.add('is-active');
        } else {
          readEl.innerHTML = defaultRead[lang];
          readEl.classList.remove('is-active');
        }
      };

      const paintPart = (idx) => {
        activePart = idx;
        partBtns.forEach((btn, i) => {
          btn.classList.toggle('is-active', i === idx);
          btn.setAttribute('aria-pressed', i === pinnedPart ? 'true' : 'false');
        });
        api.setActive(idx);
        syncRead();
      };

      const loop = HL.register(stageEl, (dt) => {
        const red = HL.reducedMotion();
        if (!red) phase += dt;
        const springMoving = api.step(red ? 0.35 : phase, dt, red, activePart);
        return !red || springMoving;
      });

      const selectPart = (idx) => {
        if (idx === activePart) {
          partBtns.forEach((btn, i) => btn.setAttribute('aria-pressed', i === pinnedPart ? 'true' : 'false'));
          return;
        }
        paintPart(idx);
        loop.wake();
      };

      partBtns.forEach((btn, i) => {
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
          pinnedPart = (pinnedPart === i ? -1 : i);
          selectPart(pinnedPart);
        });
        btn.addEventListener('mouseenter', () => selectPart(i));
        btn.addEventListener('focus', () => selectPart(i));
        btn.addEventListener('blur', () => selectPart(pinnedPart));
      });
      if (partsHost) {
        partsHost.addEventListener('mouseleave', () => selectPart(pinnedPart));
      }

      HL.pointer(stageEl, {
        move(pt) {
          let best = -1, bestD = 72;
          api.centers.forEach(([cx, cy], i) => {
            const d = Math.hypot(pt[0] - cx, pt[1] - cy);
            if (d < bestD) { bestD = d; best = i; }
          });
          selectPart(best >= 0 ? best : pinnedPart);
        },
        down(pt) {
          let best = -1, bestD = 80;
          api.centers.forEach(([cx, cy], i) => {
            const d = Math.hypot(pt[0] - cx, pt[1] - cy);
            if (d < bestD) { bestD = d; best = i; }
          });
          pinnedPart = best >= 0 ? (pinnedPart === best ? -1 : best) : -1;
          selectPart(pinnedPart);
        },
        leave() {
          selectPart(pinnedPart);
        },
      });

      paintPart(-1);
      labInstances.push({ stageEl, syncRead, wake: () => loop.wake() });
    };

    const toggleGroupHi = (grp, on) => {
      if (!grp) return;
      grp.querySelectorAll('path.sil').forEach((p) => p.classList.toggle('hi', on));
      grp.querySelectorAll('.st-detail').forEach((p) => p.classList.toggle('st-hl', on));
    };

    // 1. MFI Tester (Melt Flow Index)
    mountLabInstrument('mfi', labMfiStage, {
      build(svg) {
        const C = HL.Cam(45, 0.5, 1.92);
        HL.fit(C, [[-34, -32, 0], [34, 32, 0], [0, 0, 108]], 200, 168);
        const P = HL.proj(C), front = HL.facing(C);
        const zPx = C.S * Math.sqrt(1 - C.k * C.k);
        const root = HL.mk('g', {}, svg);

        // Base plinth & rear frame column
        const [baseO, baseI] = HL.rings(-29, -26, 29, 26, 6, 1.8);
        labPrism(root, P, front, baseO, baseI, 0, 10);
        const [colO, colI] = HL.rings(-23, -23, -9, -9, 3, 1.0);
        labPrism(root, P, front, colO, colI, 10, 84);
        const [armO, armI] = HL.rings(-23, -21, 14, 14, 3.2, 1.0);
        labPrism(root, P, front, armO, armI, 75, 83);

        // Collection saucer under calibrated die
        const bx = 6, by = 6;
        labPrism(root, P, front, shiftRing(HL.circ(13, 36), bx, by), shiftRing(HL.circ(10.6, 36), bx, by), 10, 13.5);

        // Part 3: Calibrated die + extruded melt strand & bead
        const gDie = HL.mk('g', { 'data-lab-part-group': '3' }, root);
        const gStrand = HL.mk('g', { 'data-lab-layer': 'mfi-strand' }, gDie);
        const strandPath = HL.mk('path', { class: 'nf st-detail', 'data-lab-strand': '1' }, gStrand);
        const beadDot = HL.flatDot(gStrand, C, 2.2, 'dot m');
        HL.place(beadDot, P(bx, by, 14.0));
        labPrism(gDie, P, front, shiftRing(HL.circ(7.2, 32), bx, by), shiftRing(HL.circ(5.0, 32), bx, by), 24, 34);
        const dieTipDot = HL.flatDot(gDie, C, 1.35, 'dot');
        HL.place(dieTipDot, P(bx, by, 24.4));

        // Part 1: 200°C heated cylindrical barrel
        const gBarrel = HL.mk('g', { 'data-lab-part-group': '1' }, root);
        const barrelRing = shiftRing(HL.circ(18, 44), bx, by);
        const barrelInner = shiftRing(HL.circ(15.2, 44), bx, by);
        labPrism(gBarrel, P, front, barrelRing, barrelInner, 34, 72);
        [44, 53, 62].forEach((hz) => {
          HL.mk('path', { d: HL.open(HL.ringAt(P, HL.run(shiftRing(HL.circ(18.1, 44), bx, by), front), hz)), class: 'nf lo' }, gBarrel);
        });
        labPrism(gBarrel, P, front, shiftRing(HL.circ(13.2, 36), bx, by), shiftRing(HL.circ(10.8, 36), bx, by), 72, 76);

        // Part 2: Melt chamber front window + rising thermal dots
        const gChamber = HL.mk('g', { 'data-lab-part-group': '2' }, root);
        const winPts = [];
        for (let k = 0; k <= 10; k++) {
          const a = HL.rad(22 + 46 * k / 10);
          winPts.push(P(bx + Math.cos(a) * 18.2, by + Math.sin(a) * 18.2, 40));
        }
        for (let k = 10; k >= 0; k--) {
          const a = HL.rad(22 + 46 * k / 10);
          winPts.push(P(bx + Math.cos(a) * 18.2, by + Math.sin(a) * 18.2, 66));
        }
        HL.mk('path', { d: HL.poly(winPts), class: 'sil' }, gChamber);
        const meltDots = [0, 1, 2].map((i) => {
          const d = HL.flatDot(gChamber, C, 1.45, i === 1 ? 'dot' : 'dot m');
          const a = HL.rad(35 + i * 10);
          HL.place(d, P(bx + Math.cos(a) * 18.3, by + Math.sin(a) * 18.3, 47 + i * 6));
          return { el: d, ang: a };
        });

        // Part 0: Animated 5 kg deadweight & piston shaft
        const gLoad = HL.mk('g', { 'data-lab-layer': 'mfi-load', 'data-lab-part-group': '0' }, root);
        labPrism(gLoad, P, front, shiftRing(HL.circ(4.4, 24), bx, by), shiftRing(HL.circ(3.0, 24), bx, by), 72, 92);
        labPrism(gLoad, P, front, shiftRing(HL.circ(14.5, 40), bx, by), shiftRing(HL.circ(11.8, 40), bx, by), 86, 102);
        labPrism(gLoad, P, front, shiftRing(HL.circ(4.2, 24), bx, by), shiftRing(HL.circ(2.6, 24), bx, by), 102, 106);

        const groups = [gLoad, gBarrel, gChamber, gDie];
        const centers = [P(bx, by, 94), P(bx - 12, by, 54), P(bx + 12, by + 12, 53), P(bx, by, 24)];
        const loadLift = HL.spring(0, { k: 110, c: 19, m: 1 });
        let lastLoadTf = '';

        return {
          centers,
          setActive(idx) {
            groups.forEach((g, i) => toggleGroupHi(g, i === idx));
            loadLift.t = idx === 0 ? 4.5 : 0;
          },
          step(ph, dt, red, activeIdx) {
            const moving = HL.stepS(loadLift, dt);
            const cyc = red ? 0.42 : (ph * 0.22) % 1;
            const press = cyc < 0.72 ? (cyc / 0.72) : Math.max(0, 1 - (cyc - 0.72) / 0.28);
            const eased = press * press * (3 - 2 * press);
            const dropZ = -10.5 * eased + loadLift.x;
            const tf = `translate(0 ${(-dropZ * zPx).toFixed(2)})`;
            if (tf !== lastLoadTf) {
              lastLoadTf = tf;
              gLoad.setAttribute('transform', tf);
            }
            const strandTipZ = 24.4 - 10.2 * eased;
            strandPath.setAttribute('d', HL.seg(P(bx, by, 24.4), P(bx, by, Math.max(14.0, strandTipZ))));
            const brx = (1.6 + 2.8 * eased) * C.S;
            beadDot.setAttribute('rx', HL.r2(brx));
            beadDot.setAttribute('ry', HL.r2(brx * C.k));
            beadDot.setAttribute('class', activeIdx === 3 || eased > 0.5 ? 'dot' : 'dot m');
            meltDots.forEach((md, i) => {
              const pulse = red ? i === 1 : Math.floor(ph * 2.2) % 3 === i;
              const zPos = 45 + ((i * 7 + (red ? 0 : ph * 4)) % 18);
              HL.place(md.el, P(bx + Math.cos(md.ang) * 18.4, by + Math.sin(md.ang) * 18.4, zPos));
              md.el.setAttribute('class', activeIdx === 2 || pulse ? 'dot' : 'dot m');
            });
            return moving;
          },
        };
      },
    });

    // 2. Moisture Analyzer (Nem Ölçüm Cihazı)
    mountLabInstrument('nem', labNemStage, {
      build(svg) {
        const C = HL.Cam(45, 0.5, 2.04);
        HL.fit(C, [[-34, -32, 0], [34, 38, 0], [0, 0, 78]], 200, 174);
        const P = HL.proj(C), front = HL.facing(C);
        const zPx = C.S * Math.sqrt(1 - C.k * C.k);
        const root = HL.mk('g', {}, svg);

        // Part 3: Tapered precision scale chassis + angled front display
        const gScale = HL.mk('g', { 'data-lab-part-group': '3' }, root);
        const footS = HL.rrect(-30, -24, 30, 29, 7, 5);
        const topS = HL.rrect(-27, -21, 27, 26, 6, 5);
        const inS = HL.rrect(-25, -19, 25, 24, 5, 5);
        labTapered(gScale, P, front, footS, topS, inS, 0, 18);
        const cFoot = HL.rrect(-24, 24, 24, 36, 4, 4);
        const cTop = HL.rrect(-23, 22, 23, 31, 3.5, 4);
        labTapered(gScale, P, front, cFoot, cTop, null, 2, 13);
        // Display screen + 3 tactile dots
        const scrPts = [P(-18, 28, 12.6), P(4, 28, 12.6), P(4, 33, 7.6), P(-18, 33, 7.6)];
        HL.mk('path', { d: HL.poly(scrPts), class: 'sil' }, gScale);
        [10, 15, 20].forEach((dx, i) => {
          const kd = HL.flatDot(gScale, C, 1.15, i === 0 ? 'dot' : 'dot m');
          HL.place(kd, P(dx, 30.2, 9.8));
        });

        // Rear hinge mast
        const [mastO, mastI] = HL.rings(-13, -27, 13, -15, 3.5, 1.0);
        labPrism(root, P, front, mastO, mastI, 16, 50);

        // Part 1: Weighing stem + circular sample pan + 7 rGPPS granules
        const gPan = HL.mk('g', { 'data-lab-part-group': '1' }, root);
        labPrism(gPan, P, front, shiftRing(HL.circ(5.2, 24), 0, 2), shiftRing(HL.circ(3.6, 24), 0, 2), 18, 27);
        labPrism(gPan, P, front, shiftRing(HL.circ(19.5, 44), 0, 2), shiftRing(HL.circ(17.2, 44), 0, 2), 27, 31.2);
        const pellets = [[-7, -2], [0, -5], [8, -1], [-5, 5], [2, 3], [9, 6], [-1, 10]].map(([px, py], i) => {
          const pd = HL.flatDot(gPan, C, 1.65, i % 2 === 0 ? 'dot' : 'dot m');
          HL.place(pd, P(px, py + 2, 31.6));
          return pd;
        });

        // Part 2: Animated rising vapor waves & moisture droplets
        const gVapor = HL.mk('g', { 'data-lab-layer': 'nem-vapor', 'data-lab-part-group': '2' }, root);
        const vaporPaths = [-8, 0, 8].map(() => HL.mk('path', { class: 'nf st-detail' }, gVapor));
        const vaporDots = [-5, 3, 11].map(() => HL.flatDot(gVapor, C, 1.05, 'dot m'));

        // Part 0: Hinged domed halogen heating hood
        const gHood = HL.mk('g', { 'data-lab-layer': 'nem-hood', 'data-lab-part-group': '0' }, root);
        const hFoot = shiftRing(HL.rrect(-23, -21, 23, 21, 9, 5), 0, 2);
        const hTop = shiftRing(HL.rrect(-18, -16, 18, 16, 7, 5), 0, 2);
        const hIn = shiftRing(HL.rrect(-16, -14, 16, 14, 6, 5), 0, 2);
        labTapered(gHood, P, front, hFoot, hTop, hIn, 49, 64);
        const [hdlO, hdlI] = HL.rings(-8, -1, 8, 5, 1.6, 0.7);
        labPrism(gHood, P, front, hdlO, hdlI, 64, 67);
        HL.mk('path', { d: HL.open(HL.ringAt(P, HL.run(shiftRing(HL.circ(15, 36), 0, 2), front), 49.4)), class: 'nf st-detail' }, gHood);

        const groups = [gHood, gPan, gVapor, gScale];
        const centers = [P(0, 2, 58), P(0, 2, 30), P(0, 2, 43), P(0, 20, 12)];
        const hoodLift = HL.spring(0, { k: 100, c: 18, m: 1 });
        let lastHoodTf = '';

        return {
          centers,
          setActive(idx) {
            groups.forEach((g, i) => toggleGroupHi(g, i === idx));
            hoodLift.t = (idx === 1 || idx === 2) ? 10.5 : (idx === 0 ? 3.5 : 0);
          },
          step(ph, dt, red, activeIdx) {
            const moving = HL.stepS(hoodLift, dt);
            const breath = red ? 2.5 : (3.0 + 3.0 * Math.sin(ph * 1.45));
            const dz = breath + hoodLift.x;
            const tf = `translate(0 ${(-dz * zPx).toFixed(2)})`;
            if (tf !== lastHoodTf) {
              lastHoodTf = tf;
              gHood.setAttribute('transform', tf);
            }
            const panBob = red ? 0 : Math.sin(ph * 2.1) * 0.45;
            gPan.setAttribute('transform', `translate(0 ${(-panBob * zPx).toFixed(2)})`);
            vaporPaths.forEach((vp, i) => {
              const vx = (i - 1) * 8;
              vp.setAttribute('d', wavePath(P, vx, 2, 33, 49 + dz * 0.45, 2.2, ph * 3.1 + i * 1.6, 10));
            });
            vaporDots.forEach((vd, i) => {
              const prog = red ? (0.35 + i * 0.25) : ((ph * 0.48 + i * 0.33) % 1);
              const vx = (i - 1) * 7 + Math.sin(prog * 6 + i) * 2.0;
              HL.place(vd, P(vx, 4, 33 + prog * (19 + dz * 0.3)));
              vd.setAttribute('class', activeIdx === 2 || prog > 0.4 ? 'dot' : 'dot m');
            });
            pellets.forEach((pd, i) => {
              pd.setAttribute('class', activeIdx === 1 || i % 2 === 0 ? 'dot' : 'dot m');
            });
            return moving;
          },
        };
      },
    });

    // 3. Ash Content Furnace (Kül Testi Fırını)
    mountLabInstrument('kul', labKulStage, {
      build(svg) {
        const C = HL.Cam(45, 0.5, 1.98);
        HL.fit(C, [[-34, -28, 0], [44, 34, 0], [0, 0, 96]], 200, 170);
        const P = HL.proj(C), front = HL.facing(C);
        const ux = C.S * Math.cos(C.az), uy = C.S * Math.sin(C.az);
        const root = HL.mk('g', {}, svg);

        // Part 3: Lower PID controller module
        const gCtrl = HL.mk('g', { 'data-lab-part-group': '3' }, root);
        const [bO, bI] = HL.rings(-28, -24, 28, 26, 5, 1.6);
        labPrism(gCtrl, P, front, bO, bI, 0, 22);
        const pidScr = [P(-20, 26.2, 6), P(4, 26.2, 6), P(4, 26.2, 16.5), P(-20, 26.2, 16.5)];
        HL.mk('path', { d: HL.poly(pidScr), class: 'sil' }, gCtrl);
        const d1 = HL.flatDot(gCtrl, C, 1.6, 'dot');
        const d2 = HL.flatDot(gCtrl, C, 1.35, 'dot m');
        HL.place(d1, P(12, 26.4, 13.5));
        HL.place(d2, P(19, 26.4, 9.5));

        // Part 0: Heavy insulated muffle furnace body + exhaust chimney
        const gBody = HL.mk('g', { 'data-lab-part-group': '0' }, root);
        const [fO, fI] = HL.rings(-26, -22, 26, 22, 5, 1.8);
        labPrism(gBody, P, front, fO, fI, 22, 72);
        labPrism(gBody, P, front, shiftRing(HL.circ(7.2, 32), 0, -6), shiftRing(HL.circ(5.0, 32), 0, -6), 72, 86);

        // Part 2: Recessed firing chamber opening + side heating coils + chimney wisps
        const gChamber = HL.mk('g', { 'data-lab-part-group': '2' }, root);
        const cavOuter = [P(-18, 22.2, 30), P(18, 22.2, 30), P(18, 22.2, 64), P(-18, 22.2, 64)];
        HL.mk('path', { d: HL.poly(cavOuter), class: 'sil' }, gChamber);
        const hearth = [P(-17.5, 22.3, 30.5), P(17.5, 22.3, 30.5), P(17.5, 22.3, 34), P(-17.5, 22.3, 34)];
        HL.mk('path', { d: HL.poly(hearth), class: 'lo' }, gChamber);
        const coilL = HL.mk('path', { d: coilPath(P, -16, -12, 22.5, 36, 61, 8), class: 'nf st-detail' }, gChamber);
        const coilR = HL.mk('path', { d: coilPath(P, 12, 16, 22.5, 36, 61, 8), class: 'nf st-detail' }, gChamber);
        const heatPaths = [-5, 0, 5].map(() => HL.mk('path', { 'data-lab-layer': 'kul-heat', class: 'nf st-detail' }, gChamber));
        const exhaustPaths = [-2.5, 2.5].map(() => HL.mk('path', { class: 'nf lo' }, gChamber));

        // Part 1: Tapered porcelain crucible seated on ceramic hearth
        const gCrucible = HL.mk('g', { 'data-lab-part-group': '1' }, root);
        const cFoot = shiftRing(HL.circ(7.2, 32), 0, 17);
        const cTop = shiftRing(HL.circ(10.8, 36), 0, 17);
        const cIn = shiftRing(HL.circ(8.6, 36), 0, 17);
        labTapered(gCrucible, P, front, cFoot, cTop, cIn, 34, 49);
        const ashDot = HL.flatDot(gCrucible, C, 2.0, 'dot m');
        HL.place(ashDot, P(0, 17, 49.2));

        // Sliding insulated inspection door on front rail (+x isometric shift)
        const gDoor = HL.mk('g', { 'data-lab-layer': 'kul-door' }, root);
        const [dO, dI] = HL.rings(-18.5, 26.8, 18.5, 31.4, 2.2, 1.0);
        labPrism(gDoor, P, front, dO, dI, 29, 65);
        HL.mk('path', { d: HL.seg(P(-13, 32.0, 39), P(-13, 32.0, 55)), class: 'nf st-detail' }, gDoor);

        const groups = [gBody, gCrucible, gChamber, gCtrl];
        const centers = [P(-16, -6, 62), P(0, 17, 42), P(0, 22, 56), P(0, 26, 12)];
        const doorSlide = HL.spring(22, { k: 96, c: 19, m: 1 });
        let lastDoorTf = '';

        return {
          centers,
          setActive(idx) {
            groups.forEach((g, i) => toggleGroupHi(g, i === idx));
            doorSlide.t = (idx === 1 || idx === 2) ? 35 : (idx === 0 ? 15 : 22);
          },
          step(ph, dt, red, activeIdx) {
            const moving = HL.stepS(doorSlide, dt);
            const osc = red ? 0 : Math.sin(ph * 1.15) * 3.5;
            const slideU = doorSlide.x + osc;
            const tf = `translate(${(slideU * ux).toFixed(2)} ${(slideU * uy).toFixed(2)})`;
            if (tf !== lastDoorTf) {
              lastDoorTf = tf;
              gDoor.setAttribute('transform', tf);
            }
            heatPaths.forEach((hp, i) => {
              const hx = (i - 1) * 5;
              hp.setAttribute('d', wavePath(P, hx, 20.5, 50, 62.5, 1.6, ph * 3.4 + i * 1.8, 8));
            });
            exhaustPaths.forEach((ep, i) => {
              const ex = (i === 0 ? -2.5 : 2.5);
              ep.setAttribute('d', wavePath(P, ex, -6, 87, 97, 1.8, ph * 2.4 + i * 2.1, 8));
            });
            coilL.setAttribute('class', activeIdx === 2 || (!red && Math.sin(ph * 3) > 0) ? 'nf st-detail st-hl' : 'nf st-detail');
            coilR.setAttribute('class', activeIdx === 2 || (!red && Math.sin(ph * 3 + 1.2) > 0) ? 'nf st-detail st-hl' : 'nf st-detail');
            d1.setAttribute('class', activeIdx === 3 || (!red && Math.sin(ph * 2.8) > 0.2) ? 'dot' : 'dot m');
            ashDot.setAttribute('class', activeIdx === 1 ? 'dot' : 'dot m');
            return moving;
          },
        };
      },
    });

    hairlineLabLangFn = () => {
      labInstances.forEach((inst) => inst.syncRead());
    };
    hairlineLabViewFn = () => {
      labInstances.forEach((inst) => {
        if (!inst.stageEl.closest('[hidden]')) {
          inst.syncRead();
          inst.wake();
        }
      });
    };
  }

  function initProcessTimeline() {
    const wrap = document.getElementById('processTlWrap');
    if (!wrap) return;

    const spineFill = document.getElementById('processSpineFill');
    const runner = document.getElementById('processRunner');
    const steps = Array.from(wrap.querySelectorAll('.process-step'));
    const jumpNav = document.getElementById('processJump');
    const jumpBtns = jumpNav ? Array.from(jumpNav.querySelectorAll('[data-proc-jump]')) : [];
    const stage07 = document.getElementById('stage07');
    const forkSvg = document.getElementById('processForkSvg');
    const routeBtns = Array.from(document.querySelectorAll('[data-route-btn]'));
    const branchCustomer = document.getElementById('branchCustomer');
    const branchStock = document.getElementById('branchStock');
    const subSpineCustomer = document.getElementById('subSpineCustomer');
    const subSpineStock = document.getElementById('subSpineStock');
    const customerSubs = Array.from(document.querySelectorAll('#subListCustomer .dispatch-sub'));
    const stockSubs = Array.from(document.querySelectorAll('#subListStock .dispatch-sub'));
    const uretimRoot = document.getElementById('uretim');
    const procSvgs = uretimRoot ? Array.from(uretimRoot.querySelectorAll('svg')) : [];

    let lastActiveJumpId = '';

    const setRoute = (route) => {
      routeBtns.forEach((btn) => {
        const active = btn.getAttribute('data-route-btn') === route;
        btn.classList.toggle('is-on', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (branchCustomer) branchCustomer.classList.toggle('is-dimmed', route === 'stock');
      if (branchStock) branchStock.classList.toggle('is-dimmed', route === 'customer');
      if (forkSvg) {
        forkSvg.classList.toggle('is-focus-customer', route === 'customer');
        forkSvg.classList.toggle('is-focus-stock', route === 'stock');
      }
    };

    routeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setRoute(btn.getAttribute('data-route-btn') || 'all');
      });
    });

    jumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-proc-jump');
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });
    });

    const syncSvgMotion = (rm) => {
      procSvgs.forEach((svg) => {
        if (rm) {
          if (typeof svg.pauseAnimations === 'function') svg.pauseAnimations();
        } else {
          if (typeof svg.unpauseAnimations === 'function') svg.unpauseAnimations();
        }
      });
    };

    const centerJumpBtn = (id) => {
      if (!jumpNav || !id || id === lastActiveJumpId) return;
      lastActiveJumpId = id;
      const activeBtn = jumpBtns.find((b) => b.getAttribute('data-proc-jump') === id);
      if (!activeBtn) return;
      if (jumpNav.scrollWidth <= jumpNav.clientWidth + 2) return;
      const btnLeft = activeBtn.offsetLeft;
      const targetLeft = btnLeft - (jumpNav.clientWidth - activeBtn.offsetWidth) / 2;
      jumpNav.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: isReducedMotion() ? 'auto' : 'smooth',
      });
    };

    const updateSubBranch = (branchEl, spineEl, subs, vh, rm) => {
      if (!branchEl) return;
      if (rm) {
        if (spineEl) spineEl.style.transform = 'scaleY(1)';
        subs.forEach((s) => s.classList.add('is-active'));
        return;
      }
      const br = branchEl.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (vh * 0.80 - br.top) / Math.max(1, br.height * 0.72)));
      if (spineEl) spineEl.style.transform = `scaleY(${prog.toFixed(4)})`;
      subs.forEach((s, idx) => {
        const threshold = idx / Math.max(1, subs.length);
        s.classList.toggle('is-active', prog >= Math.max(0.08, threshold * 0.9));
      });
    };

    const updateProcessScroll = () => {
      if (wrap.closest('[hidden]')) return;
      const rm = isReducedMotion();
      syncSvgMotion(rm);

      const vh = window.innerHeight || 900;
      const wr = wrap.getBoundingClientRect();
      const progress = rm
        ? 1
        : Math.max(0, Math.min(1, (vh * 0.66 - wr.top) / Math.max(1, wr.height)));

      if (spineFill) spineFill.style.transform = `scaleY(${progress.toFixed(4)})`;
      if (runner) runner.style.top = `${(progress * 100).toFixed(2)}%`;

      let currentId = steps[0] ? steps[0].id : '';
      let currentIdx = 0;

      if (rm) {
        steps.forEach((st) => {
          st.classList.add('is-active');
          st.classList.remove('is-current');
        });
      } else {
        const triggerY = vh * 0.66;
        steps.forEach((st, i) => {
          const sr = st.getBoundingClientRect();
          const active = sr.top <= triggerY || i === 0;
          st.classList.toggle('is-active', active);
          if (sr.top <= triggerY) currentIdx = i;
        });
        steps.forEach((st, i) => {
          st.classList.toggle('is-current', i === currentIdx);
        });
        currentId = steps[currentIdx] ? steps[currentIdx].id : '';
      }

      if (stage07 && !rm && stage07.getBoundingClientRect().top <= vh * 0.66) {
        currentId = 'stage07';
      }

      jumpBtns.forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-proc-jump') === currentId);
      });
      centerJumpBtn(currentId);

      updateSubBranch(branchCustomer, subSpineCustomer, customerSubs, vh, rm);
      updateSubBranch(branchStock, subSpineStock, stockSubs, vh, rm);
    };

    processTimelineScrollFn = updateProcessScroll;
    setRoute('all');
    updateProcessScroll();
  }

  function initHomeKineticStage() {
    const quoteEl = document.getElementById('loQuote');
    if (!quoteEl) return;

    const stageEl = document.getElementById('manifesto-diyalog');
    const cueBtn = document.getElementById('scrollCueBtn');

    const HOME_QUOTE_LINES = {
      tr: [
        { text: '“Gezegenimizi kurtaracak', cls: 'lo-line--o1' },
        { text: 'tek bir mucize yok;', cls: 'lo-line--o2 lo-line--bold' },
        { text: 'sadece milyarlarca insanın', cls: 'lo-line--o3' },
        { text: 'aldığı küçük, doğru', cls: 'lo-line--o4 lo-line--bold lo-line--accent' },
        { text: 'kararlar var.”', cls: 'lo-line--o5' },
      ],
      en: [
        { text: '“There is no single', cls: 'lo-line--o1' },
        { text: 'miracle that will save', cls: 'lo-line--o2 lo-line--bold' },
        { text: 'our planet; only the', cls: 'lo-line--o3' },
        { text: 'small, right decisions', cls: 'lo-line--o4 lo-line--bold lo-line--accent' },
        { text: 'made by billions.”', cls: 'lo-line--o5' },
      ],
    };

    let charSpans = [];
    let lastLitCount = -1;

    const buildQuoteChars = (lang) => {
      const lines = HOME_QUOTE_LINES[lang === 'en' ? 'en' : 'tr'];
      quoteEl.innerHTML = '';
      charSpans = [];
      lastLitCount = -1;
      lines.forEach((lineObj) => {
        const lineEl = document.createElement('span');
        lineEl.className = 'lo-line ' + lineObj.cls;
        const words = lineObj.text.split(' ');
        words.forEach((word, wIdx) => {
          const wordWrap = document.createElement('span');
          wordWrap.className = 'lo-word';
          for (const ch of Array.from(word)) {
            const chSpan = document.createElement('span');
            chSpan.className = 'lo-ch';
            chSpan.textContent = ch;
            wordWrap.appendChild(chSpan);
            charSpans.push(chSpan);
          }
          lineEl.appendChild(wordWrap);
          if (wIdx < words.length - 1) {
            lineEl.appendChild(document.createTextNode(' '));
          }
        });
        quoteEl.appendChild(lineEl);
      });
    };

    const updateKineticScroll = () => {
      if (quoteEl.closest('[hidden]') || !charSpans.length) return;
      if (isReducedMotion()) {
        if (lastLitCount !== charSpans.length) {
          for (let i = 0; i < charSpans.length; i++) {
            charSpans[i].classList.add('is-on');
          }
          lastLitCount = charSpans.length;
        }
        return;
      }

      const vh = window.innerHeight || 900;
      const r = quoteEl.getBoundingClientRect();
      let litCount;
      if (r.bottom < -100) {
        litCount = charSpans.length;
      } else if (r.top > vh + 100) {
        litCount = 0;
      } else {
        const start = vh * 0.88;
        const end = vh * 0.24;
        const t = Math.max(0, Math.min(1, (start - r.top) / Math.max(1, (start - end) + r.height * 0.62)));
        litCount = Math.round(t * charSpans.length);
      }
      if (litCount === lastLitCount) return;
      lastLitCount = litCount;
      for (let i = 0; i < charSpans.length; i++) {
        charSpans[i].classList.toggle('is-on', i < litCount);
      }
    };

    if (cueBtn && stageEl) {
      cueBtn.addEventListener('click', () => {
        const headerEl = document.querySelector('.site-header');
        const navH = headerEl ? headerEl.getBoundingClientRect().height : 76;
        const y = stageEl.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - navH;
        window.scrollTo({ top: Math.max(0, y), behavior: isReducedMotion() ? 'auto' : 'smooth' });
      });
    }

    homeKineticLangFn = () => {
      buildQuoteChars(currentLang);
      updateKineticScroll();
    };
    homeKineticScrollFn = updateKineticScroll;

    buildQuoteChars(currentLang);
    updateKineticScroll();
  }

  function initGranuleMorph() {
    const section = document.getElementById('gelecegin-kazanildigi-yer');
    const stage = document.getElementById('granuleMorphStage');
    const canvas = document.getElementById('granuleMorphCanvas');
    const field = document.getElementById('homeGranuleField') || section;
    const backdrop = document.getElementById('granuleMorphBackdrop') || stage;
    const titleEl = document.getElementById('manifestoTitle');
    const scrimEl = document.getElementById('granuleFlowScrim');
    const headerEl = document.querySelector('.site-header');
    if (!section || !stage || !canvas) return;

    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const smoothstep = (e0, e1, x) => {
      const t = clamp((x - e0) / (e1 - e0), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const mulberry32 = (seed) => {
      let a = seed >>> 0;
      return () => {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    const isHidden = () => Boolean(section.closest('[hidden]'));

    // Exact circular emblem <path> geometry from logo-dark-bg.svg (lines 15-16)
    const ARC_GREEN_D = 'M157.09,23.63c-.74-.45-1.49-.88-2.24-1.3l-34.63,34.63c4.94.92,9.47,2.65,13.57,5.19,6.44,4,11.51,9.51,15.19,16.54,3.68,7.03,5.52,15.14,5.52,24.35s-1.79,17.39-5.35,24.53c-3.57,7.15-8.63,12.72-15.19,16.72-4.32,2.63-9.07,4.38-14.24,5.28l-39.57,39.57c9.76,3.65,20.28,5.48,31.54,5.48,16.8,0,31.94-4.05,45.4-12.17,13.46-8.11,24.11-19.13,31.93-33.07,7.82-13.93,11.74-29.49,11.74-46.7s-3.92-32.64-11.74-46.33c-7.83-13.69-18.47-24.59-31.93-32.71Z';
    const ARC_LIGHT_D = 'M89.25,144.28c-6.45-4-11.51-9.57-15.19-16.72-3.68-7.14-5.52-15.32-5.52-24.53s1.84-17.32,5.52-24.35c3.68-7.02,8.74-12.54,15.19-16.54,3.73-2.31,7.78-3.94,12.13-4.91l40.7-40.71c-9.5-3.38-19.75-5.08-30.74-5.08-16.57,0-31.65,4.06-45.23,12.17-13.58,8.12-24.29,19.02-32.11,32.71-7.83,13.69-11.74,29.13-11.74,46.33s3.97,32.77,11.91,46.7c7.94,13.93,18.64,24.96,32.11,33.07.42.25.84.49,1.26.73l33.95-33.95c-4.4-.97-8.49-2.6-12.25-4.94Z';

    const TWO_PI = Math.PI * 2;
    const forceGL = /[?&]renderer=webgl\b/.test(window.location.search);
    const glOpts = {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: isReducedMotion() || forceGL,
    };

    let gl = null;
    let ctx2d = null;
    let useWebGL = false;
    let glProgram = null;
    let glUniforms = null;
    let glAttribs = null;
    let glBuffers = null;
    let maxGlDpr = 2;
    let slowGlFrames = 0;
    let slowGlDtSum = 0;

    function compileShader(g, type, src) {
      const sh = g.createShader(type);
      g.shaderSource(sh, src);
      g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
        g.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function hasHardwareWebGL() {
      if (forceGL) return true;
      let probe = null;
      let pg = null;
      try {
        probe = document.createElement('canvas');
        probe.width = 1;
        probe.height = 1;
        pg = probe.getContext('webgl2', { powerPreference: 'high-performance' })
          || probe.getContext('webgl', { powerPreference: 'high-performance' });
        if (!pg) return false;
        const ext = pg.getExtension('WEBGL_debug_renderer_info');
        const ren = ext ? String(pg.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
        if (/swiftshader|llvmpipe|software|mesa offscreen|basic render|subzero/i.test(ren)) {
          return false;
        }
        return true;
      } catch (_) {
        return false;
      } finally {
        try {
          if (pg) pg.getExtension('WEBGL_lose_context')?.loseContext();
        } catch (_) {}
      }
    }

    function setupWebGL() {
      if (!hasHardwareWebGL()) return false;
      let g = null;
      try {
        g = canvas.getContext('webgl2', glOpts) || canvas.getContext('webgl', glOpts);
      } catch (_) {
        g = null;
      }
      if (!g) return false;

      const vsSrc = [
        'precision highp float;',
        'attribute vec4 aOpen;',
        'attribute vec3 aSphere;',
        'attribute vec2 aLogo;',
        'attribute vec4 aMeta;',
        'attribute vec3 aColorMeta;',
        'uniform vec2 uRes;',
        'uniform vec2 uCenter;',
        'uniform float uDpr;',
        'uniform float uEmblemSize;',
        'uniform float uTLead;',
        'uniform float uTMid;',
        'uniform float uTTrail;',
        'uniform float uFlowClock;',
        'uniform float uThemeMix;',
        'uniform float uReduced;',
        'uniform vec2 uPtrNorm;',
        'uniform vec2 uPtrPx;',
        'uniform float uPtrActive;',
        'varying vec4 vColor;',
        'const float PI = 3.14159265359;',
        'vec2 rot2(vec2 v, float a) {',
        '  float c = cos(a);',
        '  float s = sin(a);',
        '  return vec2(v.x * c - v.y * s, v.x * s + v.y * c);',
        '}',
        'void main() {',
        '  float p = aMeta.x < 0.5',
        '    ? mix(uTLead, uTMid, aMeta.x * 2.0)',
        '    : mix(uTMid, uTTrail, (aMeta.x - 0.5) * 2.0);',
        '  if (uReduced > 0.5) p = 1.0;',
        '',
        '  float zNorm = fract(aOpen.z + uFlowClock * (0.048 + aOpen.w * 0.036));',
        '  float zEdgeFade = smoothstep(0.0, 0.12, zNorm) * smoothstep(1.0, 0.86, zNorm);',
        '  float zPos = (zNorm - 0.5) * 680.0;',
        '  float xWrap = fract(aOpen.x + 0.5 + uFlowClock * (0.015 + aOpen.w * 0.012)) - 0.5;',
        '  float yWave = aOpen.y + sin(uFlowClock * 0.6 + aMeta.w + zNorm * 3.1) * 0.03;',
        '  vec3 pOpen = vec3(',
        '    xWrap * uRes.x * 1.18 + uPtrNorm.x * zPos * 0.055,',
        '    yWave * uRes.y * 1.12 + uPtrNorm.y * zPos * 0.055,',
        '    zPos',
        '  );',
        '',
        '  float u1 = uReduced > 0.5 ? 1.0 : smoothstep(0.24, 0.62, p);',
        '  float u2 = uReduced > 0.5 ? 1.0 : smoothstep(0.58, 0.88, p);',
        '',
        '  float sphereR = uEmblemSize * 0.44;',
        '  vec3 pVortex = aSphere * sphereR;',
        '  vec2 vxz = rot2(vec2(pVortex.x, pVortex.z), uFlowClock * 0.48 + u1 * 1.65);',
        '  pVortex.x = vxz.x;',
        '  pVortex.z = vxz.y;',
        '  vec2 vyz = rot2(vec2(pVortex.y, pVortex.z), 0.24 + sin(uFlowClock * 0.3) * 0.08);',
        '  pVortex.y = vyz.x;',
        '  pVortex.z = vyz.y;',
        '',
        '  vec3 p12 = mix(pOpen, pVortex, u1);',
        '  float twist1 = sin(u1 * PI) * aMeta.y * 0.72 * (1.0 - uReduced);',
        '  vec2 t1xy = rot2(p12.xy, twist1);',
        '  p12.x = t1xy.x;',
        '  p12.y = t1xy.y;',
        '  vec2 t1xz = rot2(vec2(p12.x, p12.z), twist1 * 0.45);',
        '  p12.x = t1xz.x;',
        '  p12.z = t1xz.y;',
        '',
        '  float shim = (u2 > 0.82 && uReduced < 0.5) ? (u2 - 0.82) / 0.18 : 0.0;',
        '  vec3 pLogo = vec3(',
        '    aLogo.x * uEmblemSize + cos(aMeta.w + uFlowClock * 0.95) * 0.45 * shim,',
        '    aLogo.y * uEmblemSize + sin(aMeta.w * 1.17 + uFlowClock * 1.05) * 0.45 * shim,',
        '    sin(aMeta.w + uFlowClock * 0.65) * 3.0 * shim',
        '  );',
        '',
        '  vec3 pos = mix(p12, pLogo, u2);',
        '  float twist2 = sin(u2 * PI) * aMeta.y * 0.28 * (1.0 - uReduced);',
        '  vec2 t2xy = rot2(pos.xy, twist2);',
        '  pos.x = t2xy.x;',
        '  pos.y = t2xy.y;',
        '',
        '  float fov = 900.0;',
        '  float persp = fov / max(180.0, fov - pos.z);',
        '  vec2 screenPx = uCenter + pos.xy * persp;',
        '',
        '  if (u2 > 0.72 && uPtrActive > 0.5 && uReduced < 0.5) {',
        '    vec2 dp = screenPx - uPtrPx;',
        '    float dist = length(dp);',
        '    if (dist > 0.1 && dist < 88.0) {',
        '      float f = 1.0 - dist / 88.0;',
        '      float k = f * f * (u2 - 0.72) / 0.28;',
        '      screenPx += (dp / dist) * (9.0 * k);',
        '      pos.z += 24.0 * k;',
        '    }',
        '  }',
        '',
        '  float ptPersp = fov / max(180.0, fov - pos.z);',
        '  vec2 ndc = vec2(',
        '    (screenPx.x / uRes.x) * 2.0 - 1.0,',
        '    1.0 - (screenPx.y / uRes.y) * 2.0',
        '  );',
        '  gl_Position = vec4(ndc, 0.0, 1.0);',
        '  gl_PointSize = clamp(aMeta.z * ptPersp * mix(1.0, 1.06, u2) * uDpr, 1.5, 11.0);',
        '',
        '  float tone = aColorMeta.y;',
        '  float isAccent = aColorMeta.z;',
        '  float part = aColorMeta.x;',
        '',
        '  vec3 lightFlowNeutral = mix(vec3(0.071, 0.235, 0.165), vec3(0.596, 0.769, 0.675), tone);',
        '  vec3 lightFlowAccent = mix(vec3(0.141, 0.494, 0.310), vec3(0.204, 0.643, 0.416), tone);',
        '  vec3 lightFlow = mix(lightFlowNeutral, lightFlowAccent, isAccent);',
        '  vec3 lightLogoLeft = mix(vec3(0.055, 0.192, 0.133), vec3(0.110, 0.322, 0.227), tone);',
        '  vec3 lightLogoRight = mix(vec3(0.125, 0.424, 0.271), vec3(0.212, 0.620, 0.408), tone);',
        '  vec3 lightLogo = mix(lightLogoLeft, lightLogoRight, part);',
        '',
        '  vec3 darkFlowNeutral = mix(vec3(0.933, 0.957, 0.941), vec3(0.396, 0.518, 0.455), tone);',
        '  vec3 darkFlowAccent = mix(vec3(0.235, 0.788, 0.510), vec3(0.141, 0.494, 0.310), tone);',
        '  vec3 darkFlow = mix(darkFlowNeutral, darkFlowAccent, isAccent);',
        '  vec3 darkLogoLeft = mix(vec3(0.933, 0.957, 0.941), vec3(0.753, 0.808, 0.776), tone);',
        '  vec3 darkLogoRight = mix(vec3(0.235, 0.788, 0.510), vec3(0.137, 0.588, 0.353), tone);',
        '  vec3 darkLogo = mix(darkLogoLeft, darkLogoRight, part);',
        '',
        '  float colorMix = uReduced > 0.5 ? 1.0 : smoothstep(0.46, 0.82, p);',
        '  vec3 rgb = mix(mix(lightFlow, lightLogo, colorMix), mix(darkFlow, darkLogo, colorMix), uThemeMix);',
        '  float openAlpha = zEdgeFade * mix(0.30, 0.84, zNorm);',
        '  float alpha = uReduced > 0.5 ? 0.94 : mix(openAlpha, 0.94, max(u1 * 0.72, u2));',
        '  vColor = vec4(rgb, alpha);',
        '}',
      ].join('\n');

      const fsSrc = [
        'precision mediump float;',
        'varying vec4 vColor;',
        'void main() {',
        '  float d = length(gl_PointCoord - 0.5);',
        '  if (d > 0.5) discard;',
        '  float edge = smoothstep(0.5, 0.24, d);',
        '  gl_FragColor = vec4(vColor.rgb, vColor.a * edge);',
        '}',
      ].join('\n');

      const vs = compileShader(g, g.VERTEX_SHADER, vsSrc);
      const fs = compileShader(g, g.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return false;

      const prog = g.createProgram();
      g.attachShader(prog, vs);
      g.attachShader(prog, fs);
      g.linkProgram(prog);
      g.deleteShader(vs);
      g.deleteShader(fs);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
        g.deleteProgram(prog);
        return false;
      }

      gl = g;
      glProgram = prog;
      gl.useProgram(glProgram);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      glAttribs = {
        aOpen: gl.getAttribLocation(prog, 'aOpen'),
        aSphere: gl.getAttribLocation(prog, 'aSphere'),
        aLogo: gl.getAttribLocation(prog, 'aLogo'),
        aMeta: gl.getAttribLocation(prog, 'aMeta'),
        aColorMeta: gl.getAttribLocation(prog, 'aColorMeta'),
      };
      glUniforms = {
        uRes: gl.getUniformLocation(prog, 'uRes'),
        uCenter: gl.getUniformLocation(prog, 'uCenter'),
        uDpr: gl.getUniformLocation(prog, 'uDpr'),
        uEmblemSize: gl.getUniformLocation(prog, 'uEmblemSize'),
        uTLead: gl.getUniformLocation(prog, 'uTLead'),
        uTMid: gl.getUniformLocation(prog, 'uTMid'),
        uTTrail: gl.getUniformLocation(prog, 'uTTrail'),
        uFlowClock: gl.getUniformLocation(prog, 'uFlowClock'),
        uThemeMix: gl.getUniformLocation(prog, 'uThemeMix'),
        uReduced: gl.getUniformLocation(prog, 'uReduced'),
        uPtrNorm: gl.getUniformLocation(prog, 'uPtrNorm'),
        uPtrPx: gl.getUniformLocation(prog, 'uPtrPx'),
        uPtrActive: gl.getUniformLocation(prog, 'uPtrActive'),
      };
      glBuffers = {
        open: gl.createBuffer(),
        sphere: gl.createBuffer(),
        logo: gl.createBuffer(),
        meta: gl.createBuffer(),
        colorMeta: gl.createBuffer(),
      };
      return true;
    }

    useWebGL = setupWebGL();
    if (!useWebGL) {
      ctx2d = canvas.getContext('2d', { alpha: false });
      if (!ctx2d) return;
    }
    stage.dataset.renderer = useWebGL ? 'webgl' : '2d';

    const BUCKET_COUNT = 16;
    const PAL_LIGHT_RGB = [
      [18, 60, 42, 0.80], [25, 84, 56, 0.68], [32, 108, 69, 0.56], [50, 133, 90, 0.46], [95, 163, 128, 0.36], [152, 196, 172, 0.26],
      [36, 126, 79, 0.78], [52, 164, 106, 0.58],
      [14, 49, 34, 0.96], [18, 60, 42, 0.93], [23, 71, 50, 0.90], [28, 82, 58, 0.88],
      [32, 108, 69, 0.96], [38, 124, 80, 0.93], [45, 140, 91, 0.90], [54, 158, 104, 0.88],
    ];
    const PAL_DARK_RGB = [
      [238, 244, 240, 0.82], [198, 214, 205, 0.68], [160, 182, 170, 0.54], [126, 150, 138, 0.42], [104, 130, 117, 0.32], [86, 110, 98, 0.24],
      [60, 201, 130, 0.74], [36, 126, 79, 0.60],
      [238, 244, 240, 0.96], [224, 233, 227, 0.93], [208, 220, 212, 0.90], [192, 206, 198, 0.88],
      [60, 201, 130, 0.96], [51, 182, 115, 0.93], [42, 165, 102, 0.90], [35, 150, 90, 0.88],
    ];
    const activePalette2d = new Array(BUCKET_COUNT);
    let lastPalMix = -1;
    let darkGrad2d = null;
    const bucketX = Array.from({ length: BUCKET_COUNT }, () => []);
    const bucketY = Array.from({ length: BUCKET_COUNT }, () => []);
    const bucketR = Array.from({ length: BUCKET_COUNT }, () => []);

    function syncPalette2d(mix) {
      if (Math.abs(mix - lastPalMix) < 0.008) return;
      lastPalMix = mix;
      for (let b = 0; b < BUCKET_COUNT; b++) {
        const l = PAL_LIGHT_RGB[b];
        const d = PAL_DARK_RGB[b];
        const r = Math.round(l[0] + (d[0] - l[0]) * mix);
        const g = Math.round(l[1] + (d[1] - l[1]) * mix);
        const bl = Math.round(l[2] + (d[2] - l[2]) * mix);
        const a = (l[3] + (d[3] - l[3]) * mix).toFixed(3);
        activePalette2d[b] = `rgba(${r},${g},${bl},${a})`;
      }
    }

    // Origin-clean 320x320 Path2D sampler (zero <img>, zero tainted canvas in file:// or standalone)
    function sampleEmblemTargets(targetCount, baseCount) {
      const SIZE = 320;
      const off = document.createElement('canvas');
      off.width = SIZE;
      off.height = SIZE;
      const octx = off.getContext('2d');
      octx.clearRect(0, 0, SIZE, SIZE);
      octx.save();
      octx.translate(22, 24);
      octx.scale(1.24, 1.24);
      octx.fillStyle = '#00FF00';
      octx.fill(new Path2D(ARC_GREEN_D));
      octx.fillStyle = '#FF0000';
      octx.fill(new Path2D(ARC_LIGHT_D));
      octx.restore();

      const img = octx.getImageData(0, 0, SIZE, SIZE).data;
      const isFilled = (x, y) => {
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return 0;
        const i = (y * SIZE + x) * 4;
        if (img[i + 3] < 128) return 0;
        return img[i + 1] > img[i] ? 2 : 1;
      };

      let minX = SIZE, maxX = 0, minY = SIZE, maxY = 0;
      const edgePts = [];
      const fillPts = [];

      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const kind = isFilled(x, y);
          if (!kind) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          const isEdge = (
            isFilled(x - 1, y) !== kind ||
            isFilled(x + 1, y) !== kind ||
            isFilled(x, y - 1) !== kind ||
            isFilled(x, y + 1) !== kind
          );
          if (isEdge) edgePts.push([x, y, kind === 2 ? 1 : 0]);
          else fillPts.push([x, y, kind === 2 ? 1 : 0]);
        }
      }

      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      const span = Math.max(maxX - minX, maxY - minY, 1);

      const rng = mulberry32(20261229);
      const targets = [];
      // Extend only the interior sample so all original seeded targets stay in place.
      const edgeCount = Math.min(Math.floor(baseCount * 0.14), edgePts.length);
      const fillCount = targetCount - edgeCount;

      function pickMany(pool, k, jitter) {
        const idx = new Int32Array(pool.length);
        for (let i = 0; i < pool.length; i++) idx[i] = i;
        const take = Math.min(k, pool.length);
        for (let i = 0; i < take; i++) {
          const j = i + Math.floor(rng() * (pool.length - i));
          const tmp = idx[i];
          idx[i] = idx[j];
          idx[j] = tmp;
          const pt = pool[idx[i]];
          targets.push({
            tx: (pt[0] + (rng() - 0.5) * jitter - cx) / span,
            ty: (pt[1] + (rng() - 0.5) * jitter - cy) / span,
            part: pt[2],
          });
        }
      }

      pickMany(edgePts, edgeCount, 0.28);
      pickMany(fillPts, fillCount, 0.85);
      while (targets.length < targetCount && fillPts.length > 0) {
        const pt = fillPts[Math.floor(rng() * fillPts.length)];
        targets.push({
          tx: (pt[0] + (rng() - 0.5) * 0.85 - cx) / span,
          ty: (pt[1] + (rng() - 0.5) * 0.85 - cy) / span,
          part: pt[2],
        });
      }
      return targets;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;
    let flowCount = 0;
    let count = 0;
    let active = false;
    let intersecting = false;
    let rafId = 0;
    let lastTs = 0;
    let flowClock = 0;

    let targetTimeline = 0;
    let tLead = 0;
    let tMid = 0;
    let tTrail = 0;
    let entryOpTarget = 0;
    let entryOpSmooth = 0;
    let themeTarget = html.dataset.theme === 'dark' ? 1 : 0;
    let themeMix = themeTarget;

    let ptrX = -9999;
    let ptrY = -9999;
    let ptrSmoothX = -9999;
    let ptrSmoothY = -9999;
    let ptrActive = 0;

    let cachedNavH = 76;
    let cachedSectionTop = 0;
    let cachedStageH = 824;
    let cachedScrollable = 1;
    let scrollTrim = 0;
    const titleEnd = 0.36;
    const logoEnd = 0.88;
    let cachedVh = 900;
    let lastDocScrollHeight = 0;

    let lastRenderMs = 0;
    let avgRenderMs = 0;
    let renderSamples = 0;

    let arrOpen, arrSphere, arrLogo, arrMeta, arrColorMeta;

    function bindAttrib(loc, buf, size) {
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }

    function buildParticles(n) {
      flowCount = n;
      const targets = sampleEmblemTargets(n + Math.round(n * 0.30), n);
      const rng = mulberry32(448811);
      count = targets.length;

      arrOpen = new Float32Array(count * 4);
      arrSphere = new Float32Array(count * 3);
      arrLogo = new Float32Array(count * 2);
      arrMeta = new Float32Array(count * 4);
      arrColorMeta = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        const tgt = targets[i];
        const o4 = i * 4;
        const o3 = i * 3;
        const o2 = i * 2;

        arrOpen[o4] = (rng() - 0.5) * 1.24;
        arrOpen[o4 + 1] = (rng() - 0.5) * 1.24;
        arrOpen[o4 + 2] = rng();
        arrOpen[o4 + 3] = rng();

        const u = rng();
        const cosPhi = 2 * rng() - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        const theta = rng() * TWO_PI;
        const rad = Math.pow(u, 0.56);
        arrSphere[o3] = rad * sinPhi * Math.cos(theta);
        arrSphere[o3 + 1] = rad * sinPhi * Math.sin(theta);
        arrSphere[o3 + 2] = rad * cosPhi;

        arrLogo[o2] = tgt.tx;
        arrLogo[o2 + 1] = tgt.ty;

        const distNorm = clamp(Math.hypot(tgt.tx, tgt.ty) * 1.85, 0, 1);
        const lag = clamp(distNorm * 0.62 + rng() * 0.38, 0, 1);
        const swirl = (rng() < 0.5 ? -1 : 1) * (0.28 + rng() * 0.87);
        const baseSize = isMobile ? (1.35 + rng() * 1.35) : (1.40 + rng() * 1.70);
        const phase = rng() * TWO_PI;
        arrMeta[o4] = lag;
        arrMeta[o4 + 1] = swirl;
        arrMeta[o4 + 2] = baseSize;
        arrMeta[o4 + 3] = phase;

        arrColorMeta[o3] = tgt.part;
        arrColorMeta[o3 + 1] = rng();
        arrColorMeta[o3 + 2] = rng() < 0.30 ? 1.0 : 0.0;
      }

      if (useWebGL && gl) {
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffers.open);
        gl.bufferData(gl.ARRAY_BUFFER, arrOpen, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffers.sphere);
        gl.bufferData(gl.ARRAY_BUFFER, arrSphere, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffers.logo);
        gl.bufferData(gl.ARRAY_BUFFER, arrLogo, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffers.meta);
        gl.bufferData(gl.ARRAY_BUFFER, arrMeta, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffers.colorMeta);
        gl.bufferData(gl.ARRAY_BUFFER, arrColorMeta, gl.STATIC_DRAW);

        bindAttrib(glAttribs.aOpen, glBuffers.open, 4);
        bindAttrib(glAttribs.aSphere, glBuffers.sphere, 3);
        bindAttrib(glAttribs.aLogo, glBuffers.logo, 2);
        bindAttrib(glAttribs.aMeta, glBuffers.meta, 4);
        bindAttrib(glAttribs.aColorMeta, glBuffers.colorMeta, 3);
      }
    }

    function measureScrollBounds() {
      if (isHidden()) return;
      const sy = window.scrollY || window.pageYOffset || 0;
      cachedVh = window.innerHeight || 900;
      cachedNavH = (headerEl && headerEl.getBoundingClientRect().height) || 76;
      const rect = section.getBoundingClientRect();
      cachedSectionTop = rect.top + sy;
      cachedStageH = stage.getBoundingClientRect().height || (cachedVh - cachedNavH);
      cachedScrollable = Math.max(1, rect.height - cachedStageH);
      scrollTrim = parseFloat(getComputedStyle(section).getPropertyValue('--gm-trim')) || 0;
      lastDocScrollHeight = document.documentElement.scrollHeight;
    }

    function readScrollState() {
      if (isHidden()) return targetTimeline;
      const curDocH = document.documentElement.scrollHeight;
      if (curDocH !== lastDocScrollHeight) {
        measureScrollBounds();
      }
      if (isReducedMotion()) {
        entryOpTarget = 1;
        return 1;
      }
      const sy = window.scrollY || window.pageYOffset || 0;
      const rectTop = cachedSectionTop - sy;
      entryOpTarget = clamp((cachedVh * 0.72 - rectTop) / Math.max(1, cachedVh * 0.50), 0, 1);
      // Keep the original distances for the title and the finished emblem.
      const distance = clamp((cachedNavH - rectTop) / cachedScrollable, 0, 1) * (1 - scrollTrim);
      const transition = clamp((distance - titleEnd) / (logoEnd - titleEnd - scrollTrim), 0, 1);
      return distance + scrollTrim * transition;
    }

    function resize() {
      if (isHidden()) return;
      const rect = backdrop.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(280, Math.round(rect.height));
      const nextMobile = window.innerWidth < 768;
      const nextDpr = useWebGL
        ? Math.min(window.devicePixelRatio || 1, maxGlDpr)
        : (nextMobile ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);

      if (w === width && h === height && nextDpr === dpr && count > 0) {
        measureScrollBounds();
        return;
      }

      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (useWebGL && gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      } else if (ctx2d) {
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        darkGrad2d = ctx2d.createRadialGradient(
          width * 0.24, height * 0.32, 0,
          width * 0.24, height * 0.32, Math.max(width, height) * 0.56
        );
        darkGrad2d.addColorStop(0, 'rgba(31, 107, 67, 0.12)');
        darkGrad2d.addColorStop(1, 'rgba(16, 17, 17, 0)');
      }

      if (count === 0 || nextMobile !== isMobile) {
        isMobile = nextMobile;
        const n = useWebGL ? (isMobile ? 2000 : 4500) : (isMobile ? 1200 : 2800);
        buildParticles(n);
      }

      measureScrollBounds();
      targetTimeline = readScrollState();
      if (isReducedMotion()) {
        tLead = tMid = tTrail = 1;
        entryOpSmooth = entryOpTarget = 1;
      }
      render();
    }

    function render2DFallback(reduced, emblemSize, cx, cy, visibleCount) {
      const t0 = performance.now();

      if (themeMix <= 0.001) {
        ctx2d.fillStyle = '#FFFFFF';
        ctx2d.fillRect(0, 0, width, height);
      } else if (themeMix >= 0.999) {
        ctx2d.fillStyle = '#101111';
        ctx2d.fillRect(0, 0, width, height);
        if (darkGrad2d) {
          ctx2d.fillStyle = darkGrad2d;
          ctx2d.fillRect(0, 0, width, height);
        }
      } else {
        const bgR = Math.round(255 + (16 - 255) * themeMix);
        const bgG = Math.round(255 + (17 - 255) * themeMix);
        const bgB = Math.round(255 + (17 - 255) * themeMix);
        ctx2d.fillStyle = `rgb(${bgR},${bgG},${bgB})`;
        ctx2d.fillRect(0, 0, width, height);
        if (darkGrad2d) {
          ctx2d.save();
          ctx2d.globalAlpha = themeMix;
          ctx2d.fillStyle = darkGrad2d;
          ctx2d.fillRect(0, 0, width, height);
          ctx2d.restore();
        }
      }

      syncPalette2d(themeMix);
      for (let b = 0; b < BUCKET_COUNT; b++) {
        bucketX[b].length = 0;
        bucketY[b].length = 0;
        bucketR[b].length = 0;
      }

      const fov = 900;
      const sphereR = emblemSize * 0.44;
      const angX = 0.24 + Math.sin(flowClock * 0.3) * 0.08;
      const cosX = Math.cos(angX), sinX = Math.sin(angX);
      const baseAngY = flowClock * 0.48;
      const pNormX = ptrActive > 0.01 ? clamp((ptrSmoothX / Math.max(1, width)) * 2 - 1, -1, 1) : 0;
      const pNormY = ptrActive > 0.01 ? clamp((ptrSmoothY / Math.max(1, height)) * 2 - 1, -1, 1) : 0;
      const doPtr = !reduced && !isMobile && ptrActive > 0.01;
      const flowW = width * 1.18;
      const flowH = height * 1.12;
      const redMul = reduced ? 0 : 1;

      for (let i = 0; i < visibleCount; i++) {
        const o4 = i * 4;
        const o3 = i * 3;
        const o2 = i * 2;
        const lag = arrMeta[o4];
        const swirl = arrMeta[o4 + 1];
        const size = arrMeta[o4 + 2];
        const phase = arrMeta[o4 + 3];

        const p = reduced
          ? 1
          : (lag < 0.5 ? (tLead + (tMid - tLead) * lag * 2) : (tMid + (tTrail - tMid) * (lag - 0.5) * 2));

        const u1 = reduced ? 1 : smoothstep(0.24, 0.62, p);
        const u2 = reduced ? 1 : smoothstep(0.58, logoEnd, p);

        const zNorm = (((arrOpen[o4 + 2] + flowClock * (0.048 + arrOpen[o4 + 3] * 0.036)) % 1) + 1) % 1;
        const zEdge = smoothstep(0, 0.12, zNorm) * smoothstep(1, 0.86, zNorm);
        if (!reduced && u1 < 0.01 && zEdge < 0.05) continue;

        let x, y, z;
        if (reduced) {
          x = arrLogo[o2] * emblemSize;
          y = arrLogo[o2 + 1] * emblemSize;
          z = 0;
        } else {
          const zPos = (zNorm - 0.5) * 680;
          const xWrap = ((((arrOpen[o4] + 0.5 + flowClock * (0.015 + arrOpen[o4 + 3] * 0.012)) % 1) + 1) % 1) - 0.5;
          const yWave = arrOpen[o4 + 1] + Math.sin(flowClock * 0.6 + phase + zNorm * 3.1) * 0.03;
          const px0 = xWrap * flowW + pNormX * zPos * 0.055;
          const py0 = yWave * flowH + pNormY * zPos * 0.055;

          const ay = baseAngY + u1 * 1.65;
          const cosY = Math.cos(ay), sinY = Math.sin(ay);
          const spx = arrSphere[o3] * sphereR;
          const spy = arrSphere[o3 + 1] * sphereR;
          const spz = arrSphere[o3 + 2] * sphereR;
          const vx = spx * cosY - spz * sinY;
          const vz1 = spx * sinY + spz * cosY;
          const vy = spy * cosX - vz1 * sinX;
          const vz = spy * sinX + vz1 * cosX;

          let p12x = px0 + (vx - px0) * u1;
          let p12y = py0 + (vy - py0) * u1;
          let p12z = zPos + (vz - zPos) * u1;

          if (u1 > 0 && u1 < 1) {
            const tw1 = Math.sin(u1 * Math.PI) * swirl * 0.72 * redMul;
            const c1 = Math.cos(tw1), s1 = Math.sin(tw1);
            const t1x = p12x * c1 - p12y * s1;
            p12y = p12x * s1 + p12y * c1;
            p12x = t1x;
            const tw1z = tw1 * 0.45;
            const c1z = Math.cos(tw1z), s1z = Math.sin(tw1z);
            const t1xz = p12x * c1z - p12z * s1z;
            p12z = p12x * s1z + p12z * c1z;
            p12x = t1xz;
          }

          const shim = u2 > 0.82 ? (u2 - 0.82) / 0.18 : 0;
          const lx = arrLogo[o2] * emblemSize + (shim ? Math.cos(phase + flowClock * 0.95) * 0.45 * shim : 0);
          const ly = arrLogo[o2 + 1] * emblemSize + (shim ? Math.sin(phase * 1.17 + flowClock * 1.05) * 0.45 * shim : 0);
          const lz = shim ? Math.sin(phase + flowClock * 0.65) * 3.0 * shim : 0;

          x = p12x + (lx - p12x) * u2;
          y = p12y + (ly - p12y) * u2;
          z = p12z + (lz - p12z) * u2;

          if (u2 > 0 && u2 < 1) {
            const tw2 = Math.sin(u2 * Math.PI) * swirl * 0.28 * redMul;
            const c2 = Math.cos(tw2), s2 = Math.sin(tw2);
            const t2x = x * c2 - y * s2;
            y = x * s2 + y * c2;
            x = t2x;
          }
        }

        const persp = fov / Math.max(180, fov - z);
        let scrX = cx + x * persp;
        let scrY = cy + y * persp;
        let zLift = z;

        if (doPtr && u2 > 0.72) {
          const dxp = scrX - ptrSmoothX;
          const dyp = scrY - ptrSmoothY;
          const distSq = dxp * dxp + dyp * dyp;
          if (distSq > 0.01 && distSq < 7744) {
            const dist = Math.sqrt(distSq);
            const f = 1 - dist / 88;
            const k = f * f * ((u2 - 0.72) / 0.28) * ptrActive;
            scrX += (dxp / dist) * (9.0 * k);
            scrY += (dyp / dist) * (9.0 * k);
            zLift += 24.0 * k;
          }
        }

        const ptPersp = fov / Math.max(180, fov - zLift);
        const pr = clamp(size * ptPersp * (1 + u2 * 0.06) * 0.46, 0.65, 2.9);

        const part = arrColorMeta[o3];
        const tone = arrColorMeta[o3 + 1];
        const isAcc = arrColorMeta[o3 + 2] > 0.5;
        const colMix = reduced ? 1 : smoothstep(0.46, 0.82, p);

        let bucket;
        if (colMix >= tone) {
          bucket = part < 0.5
            ? (8 + Math.min(3, Math.floor(tone * 4)))
            : (12 + Math.min(3, Math.floor(tone * 4)));
        } else if (isAcc) {
          bucket = tone < 0.5 ? 6 : 7;
        } else {
          const visDepth = u1 > 0.01 ? (zNorm * (1 - u1) + 0.8 * u1) : (zNorm * zEdge);
          bucket = Math.min(5, Math.max(0, Math.floor((1 - visDepth) * 6)));
        }

        bucketX[bucket].push(scrX);
        bucketY[bucket].push(scrY);
        bucketR[bucket].push(pr);
      }

      for (let b = 0; b < BUCKET_COUNT; b++) {
        const xs = bucketX[b];
        const len = xs.length;
        if (len === 0) continue;
        const ys = bucketY[b];
        const rs = bucketR[b];
        ctx2d.fillStyle = activePalette2d[b];
        ctx2d.beginPath();
        for (let j = 0; j < len; j++) {
          const px = xs[j];
          const py = ys[j];
          const pr = rs[j];
          ctx2d.moveTo(px + pr, py);
          ctx2d.arc(px, py, pr, 0, TWO_PI);
        }
        ctx2d.fill();
      }

      lastRenderMs = performance.now() - t0;
      renderSamples++;
      avgRenderMs += (lastRenderMs - avgRenderMs) / Math.min(renderSamples, 30);
    }

    function render() {
      if (isHidden() || width <= 0 || height <= 0) return;
      const reduced = isReducedMotion();

      let titleAlpha = 1;
      let titleScale = 1;
      let titleY = 0;
      if (!reduced) {
        const out = clamp((tMid - 0.24) / (titleEnd - 0.24), 0, 1);
        const oe = easeInOutCubic(out);
        titleAlpha = entryOpSmooth * (1 - oe);
        titleScale = 1 - oe * 0.035;
        titleY = -oe * 10;
      }
      if (titleEl) {
        titleEl.style.opacity = titleAlpha.toFixed(4);
        titleEl.style.transform = `translate3d(0, ${titleY.toFixed(2)}px, 0) scale(${titleScale.toFixed(4)})`;
      }
      if (scrimEl) {
        scrimEl.style.opacity = reduced ? '0' : titleAlpha.toFixed(4);
      }

      const emblemSize = reduced
        ? (isMobile
          ? Math.min(width * 0.62, height * 0.38, 220)
          : Math.min(width * 0.34, height * 0.48, 340))
        : (isMobile
          ? Math.min(width * 0.76, height * 0.52, 290)
          : Math.min(width * 0.42, height * 0.62, 430));
      const cx = width * 0.5;
      const cy = reduced
        ? (isMobile ? height * 0.34 : height * 0.38)
        : (height * 0.5);

      // Match the sphere-to-logo transition in both directions, leaving the flow untouched.
      const logoProgress = reduced ? 1 : smoothstep(0.58, logoEnd, tMid);
      const visibleCount = flowCount + Math.round((count - flowCount) * logoProgress);
      if (!useWebGL || !gl) {
        render2DFallback(reduced, emblemSize, cx, cy, visibleCount);
        return;
      }

      const t0 = performance.now();
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(glProgram);
      gl.uniform2f(glUniforms.uRes, width, height);
      gl.uniform2f(glUniforms.uCenter, cx, cy);
      gl.uniform1f(glUniforms.uDpr, dpr);
      gl.uniform1f(glUniforms.uEmblemSize, emblemSize);
      gl.uniform1f(glUniforms.uTLead, reduced ? 1.0 : tLead);
      gl.uniform1f(glUniforms.uTMid, reduced ? 1.0 : tMid);
      gl.uniform1f(glUniforms.uTTrail, reduced ? 1.0 : tTrail);
      gl.uniform1f(glUniforms.uFlowClock, reduced ? 0.0 : flowClock);
      gl.uniform1f(glUniforms.uThemeMix, themeMix);
      gl.uniform1f(glUniforms.uReduced, reduced ? 1.0 : 0.0);

      const pNormX = ptrActive > 0.01 ? clamp((ptrSmoothX / Math.max(1, width)) * 2 - 1, -1, 1) : 0;
      const pNormY = ptrActive > 0.01 ? clamp((ptrSmoothY / Math.max(1, height)) * 2 - 1, -1, 1) : 0;
      gl.uniform2f(glUniforms.uPtrNorm, pNormX, pNormY);
      gl.uniform2f(glUniforms.uPtrPx, ptrSmoothX, ptrSmoothY);
      gl.uniform1f(glUniforms.uPtrActive, (!reduced && !isMobile) ? ptrActive : 0.0);

      gl.drawArrays(gl.POINTS, 0, visibleCount);

      lastRenderMs = performance.now() - t0;
      renderSamples++;
      avgRenderMs += (lastRenderMs - avgRenderMs) / Math.min(renderSamples, 30);
    }

    function tick(ts) {
      if (!active || isHidden()) {
        active = false;
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      targetTimeline = readScrollState();
      if (isReducedMotion()) {
        tLead = tMid = tTrail = 1;
        entryOpSmooth = 1;
        themeMix = themeTarget;
        render();
        rafId = 0;
        return;
      }

      if (useWebGL && dpr > 1) {
        slowGlDtSum += dt;
        slowGlFrames++;
        if (slowGlFrames >= 12) {
          const meanDt = slowGlDtSum / slowGlFrames;
          slowGlFrames = 0;
          slowGlDtSum = 0;
          if (meanDt > 0.034) {
            maxGlDpr = 1;
            resize();
          }
        }
      }

      tLead += (targetTimeline - tLead) * (1 - Math.exp(-9.5 * dt));
      tMid += (targetTimeline - tMid) * (1 - Math.exp(-5.8 * dt));
      tTrail += (targetTimeline - tTrail) * (1 - Math.exp(-3.8 * dt));
      entryOpSmooth += (entryOpTarget - entryOpSmooth) * (1 - Math.exp(-8.0 * dt));
      themeMix += (themeTarget - themeMix) * (1 - Math.exp(-10.0 * dt));

      if (Math.abs(targetTimeline - tLead) < 0.0002) tLead = targetTimeline;
      if (Math.abs(targetTimeline - tMid) < 0.0002) tMid = targetTimeline;
      if (Math.abs(targetTimeline - tTrail) < 0.0002) tTrail = targetTimeline;
      if (Math.abs(entryOpTarget - entryOpSmooth) < 0.0005) entryOpSmooth = entryOpTarget;
      if (Math.abs(themeTarget - themeMix) < 0.001) themeMix = themeTarget;

      const scrollVel = targetTimeline - tMid;
      flowClock += dt * (1.0 + Math.min(3.5, Math.abs(scrollVel) * 14.0));

      if (ptrX > -1000) {
        if (ptrSmoothX < -1000) {
          ptrSmoothX = ptrX;
          ptrSmoothY = ptrY;
        } else {
          const pk = 1 - Math.exp(-10.0 * dt);
          ptrSmoothX += (ptrX - ptrSmoothX) * pk;
          ptrSmoothY += (ptrY - ptrSmoothY) * pk;
        }
        ptrActive += (1 - ptrActive) * (1 - Math.exp(-10.0 * dt));
      } else {
        ptrActive += (0 - ptrActive) * (1 - Math.exp(-8.0 * dt));
        if (ptrActive < 0.005) ptrActive = 0;
      }

      render();
      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (active || isHidden()) return;
      active = true;
      lastTs = 0;
      if (isReducedMotion()) {
        tLead = tMid = tTrail = 1;
        entryOpSmooth = 1;
        themeMix = themeTarget;
        render();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
      active = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        intersecting = Boolean(entries[0] && entries[0].isIntersecting);
        if (intersecting && !isHidden()) startLoop();
        else stopLoop();
      }, { rootMargin: '220px 0px 220px 0px' });
      io.observe(field);
    } else {
      intersecting = true;
      startLoop();
    }

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => measureScrollBounds());
      ro.observe(document.body);
      ro.observe(field);
      ro.observe(section);
    }

    window.addEventListener('scroll', () => {
      if (isHidden()) return;
      targetTimeline = readScrollState();
      if (!active && !isReducedMotion()) {
        tLead = tMid = tTrail = targetTimeline;
        entryOpSmooth = entryOpTarget;
        render();
      } else if (isReducedMotion()) {
        render();
      }
    }, { passive: true });

    window.addEventListener('load', () => {
      measureScrollBounds();
      targetTimeline = readScrollState();
      if (isReducedMotion()) tLead = tMid = tTrail = 1;
      render();
    }, { once: true });

    window.addEventListener('resize', resize, { passive: true });

    field.addEventListener('pointermove', (e) => {
      const r = backdrop.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      if (py < 0 || py > height) {
        ptrX = -9999;
        ptrY = -9999;
        return;
      }
      ptrX = px;
      ptrY = py;
    }, { passive: true });

    field.addEventListener('pointerleave', () => {
      ptrX = -9999;
      ptrY = -9999;
    }, { passive: true });

    granuleMorphThemeFn = (eff) => {
      themeTarget = eff === 'dark' ? 1 : 0;
      if (!active || isReducedMotion()) {
        themeMix = themeTarget;
        render();
      }
    };

    granuleMorphMotionFn = () => {
      if (isHidden()) return;
      if (isReducedMotion()) {
        stopLoop();
        tLead = tMid = tTrail = targetTimeline = 1;
        entryOpTarget = entryOpSmooth = 1;
        themeMix = themeTarget;
        render();
      } else {
        measureScrollBounds();
        targetTimeline = readScrollState();
        tLead = tMid = tTrail = targetTimeline;
        entryOpSmooth = entryOpTarget;
        if (intersecting) startLoop();
        else render();
      }
    };

    granuleMorphViewFn = () => {
      if (isHidden()) {
        stopLoop();
        return;
      }
      resize();
      measureScrollBounds();
      targetTimeline = readScrollState();
      tLead = tMid = tTrail = isReducedMotion() ? 1 : targetTimeline;
      entryOpSmooth = isReducedMotion() ? 1 : entryOpTarget;
      themeMix = html.dataset.theme === 'dark' ? 1 : 0;
      themeTarget = themeMix;
      render();
      if (intersecting && !isReducedMotion()) startLoop();
    };

    Object.defineProperty(window, '__gmDebug', {
      configurable: true,
      get() {
        return {
          renderer: useWebGL ? 'webgl' : '2d',
          count,
          targetTimeline: +targetTimeline.toFixed(4),
          tLead: +tLead.toFixed(4),
          tMid: +tMid.toFixed(4),
          tTrail: +tTrail.toFixed(4),
          avgRenderMs: +avgRenderMs.toFixed(3),
          lastRenderMs: +lastRenderMs.toFixed(3),
        };
      },
    });

    resize();
    targetTimeline = readScrollState();
    tLead = tMid = tTrail = isReducedMotion() ? 1 : targetTimeline;
    entryOpSmooth = isReducedMotion() ? 1 : entryOpTarget;
    themeMix = themeTarget;
    render();
  }

  function initScrollReveal() {
    const sel = '.sector-showcase, .product-trio, .kpi-item, .editorial-block, .product-row, .lab-row, .benefit-item';
    const items = Array.from(document.querySelectorAll(sel));
    if (!items.length || !('IntersectionObserver' in window) || isReducedMotion()) {
      items.forEach((el) => el.classList.add('is-revealed'));
      revealForceAllFn = () => items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    html.classList.add('has-reveal');
    const countersByParent = new WeakMap();
    items.forEach((el) => {
      el.classList.add('reveal-item');
      const parent = el.parentElement;
      if (parent) {
        const idx = countersByParent.get(parent) || 0;
        countersByParent.set(parent, idx + 1);
        el.style.setProperty('--reveal-delay', `${(idx % 3) * 20}ms`);
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    let allRevealed = false;
    const checkVisible = () => {
      if (allRevealed) return;
      if (isReducedMotion()) {
        items.forEach((el) => {
          el.classList.add('is-revealed');
          io.unobserve(el);
        });
        allRevealed = true;
        return;
      }
      const vh = window.innerHeight || 900;
      let pending = 0;
      items.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) {
          pending += 1;
          return;
        }
        if (r.top < vh * 0.96) {
          el.classList.add('is-revealed');
          io.unobserve(el);
        } else {
          io.observe(el);
          pending += 1;
        }
      });
      if (pending === 0) allRevealed = true;
    };

    revealRefreshFn = () => {
      allRevealed = false;
      checkVisible();
    };
    revealForceAllFn = () => {
      allRevealed = true;
      items.forEach((el) => {
        el.classList.add('is-revealed');
        io.unobserve(el);
      });
    };
    checkVisible();
  }

  function initKpiCounters() {
    const nodes = Array.from(document.querySelectorAll('[data-kpi-count]'));
    if (!nodes.length) return;

    const activeRafs = new Map();

    const getCanonical = (el) => {
      const attr = el.getAttribute('data-' + currentLang);
      if (attr !== null) return attr;
      if (!el.dataset.origText) el.dataset.origText = el.innerHTML;
      return el.dataset.origText;
    };

    nodes.forEach((el) => {
      if (!el.dataset.origText) el.dataset.origText = el.innerHTML;
    });

    const cancelAll = () => {
      activeRafs.forEach((id) => cancelAnimationFrame(id));
      activeRafs.clear();
    };

    const formatInt = (num, sep) => {
      const s = String(Math.round(num));
      if (!sep) return s;
      return s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    };

    const parseSingle = (txt) => {
      const m = txt.match(/^([^\d]*)(\d+(?:[.,]\d{3})*)([\s\S]*)$/);
      if (!m) return null;
      const numRaw = m[2];
      const sep = numRaw.includes('.') ? '.' : numRaw.includes(',') ? ',' : '';
      const target = parseInt(numRaw.replace(/[.,]/g, ''), 10);
      if (!Number.isFinite(target)) return null;
      return { prefix: m[1], target, sep, suffix: m[3] };
    };

    const parseRange = (txt) => {
      const m = txt.match(/^(\d+)\s*([–-])\s*(\d+)([\s\S]*)$/);
      if (!m) return null;
      return { a: parseInt(m[1], 10), dash: m[2], b: parseInt(m[3], 10), suffix: m[4] };
    };

    const runCounter = (el) => {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      const canonical = getCanonical(el);
      if (isReducedMotion()) {
        el.innerHTML = canonical;
        return;
      }
      const mode = el.getAttribute('data-kpi-count');
      const spec = mode === 'range' ? parseRange(canonical) : parseSingle(canonical);
      if (!spec) {
        el.innerHTML = canonical;
        return;
      }
      const duration = 850;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        if (p >= 1) {
          el.innerHTML = canonical;
          activeRafs.delete(el);
          return;
        }
        if (mode === 'range') {
          el.textContent = `${Math.round(spec.a * eased)}${spec.dash}${Math.round(spec.b * eased)}${spec.suffix}`;
        } else {
          el.innerHTML = `${spec.prefix}${formatInt(spec.target * eased, spec.sep)}${spec.suffix}`;
        }
        activeRafs.set(el, requestAnimationFrame(tick));
      };
      activeRafs.set(el, requestAnimationFrame(tick));
    };

    if (!('IntersectionObserver' in window) || isReducedMotion()) {
      nodes.forEach((el) => {
        el.dataset.counted = '1';
        el.innerHTML = getCanonical(el);
      });
      counterFinishAllFn = () => {
        cancelAll();
        nodes.forEach((el) => {
          el.dataset.counted = '1';
          el.innerHTML = getCanonical(el);
        });
      };
      counterResetLangFn = counterFinishAllFn;
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            runCounter(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    const scan = () => {
      nodes.forEach((el) => {
        if (el.dataset.counted === '1') return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        io.observe(el);
      });
    };

    counterRefreshFn = scan;
    counterFinishAllFn = () => {
      cancelAll();
      nodes.forEach((el) => {
        el.dataset.counted = '1';
        io.unobserve(el);
        el.innerHTML = getCanonical(el);
      });
    };
    counterResetLangFn = () => {
      cancelAll();
      nodes.forEach((el) => {
        if (el.dataset.counted === '1') {
          el.innerHTML = getCanonical(el);
        }
      });
    };
    scan();
  }

  function initScrollProgressAndSpy() {
    const bar = document.getElementById('scrollProgressBar');
    const topControl = document.getElementById('backToTop');
    const homeQuick = document.getElementById('homeQuick');
    const sampleSubmit = topControl && document.querySelector('#contactForm button[type="submit"]');
    const requestSlot = topControl && document.getElementById('sampleForm');
    const topArc = topControl && topControl.querySelector('.mobile-return__arc');
    const footer = document.querySelector('.site-footer');
    const desktopNavLinks = Array.from(document.querySelectorAll('.desktop-nav [data-nav-slug]'));
    let ticking = false;
    let lastScrollY = window.scrollY || 0;

    const getActiveScope = () => document.querySelector('.spa-view:not([hidden])') || document;

    const update = () => {
      ticking = false;
      const sy = window.scrollY || window.pageYOffset || 0;
      const docH = document.documentElement.scrollHeight;
      const vh = window.innerHeight || 900;
      const maxScroll = Math.max(1, docH - vh);
      const progress = Math.min(1, Math.max(0, sy / maxScroll));

      if (bar) {
        bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (topControl) {
        const hide = document.body.dataset.page === 'index' || window.innerWidth >= 1024 || sy < 150;
        if (topControl.hidden !== hide) topControl.hidden = hide;
        if (sampleSubmit) {
          let nearSubmit = false;
          if (!hide && document.body.dataset.page === 'iletisim') {
            const button = topControl.getBoundingClientRect();
            // Keep the return control clear of both steps and the classic submit button.
            const onMobileForm = requestSlot && requestSlot.classList.contains('rq-ready') &&
              !requestSlot.classList.contains('rq-classic');
            const submit = (onMobileForm ? requestSlot : sampleSubmit).getBoundingClientRect();
            const gap = 12;
            nearSubmit = button.width > 0 && submit.width > 0 &&
              submit.left < button.right + gap && submit.right > button.left - gap &&
              submit.top < button.bottom + gap && submit.bottom > button.top - gap;
          }
          topControl.classList.toggle('is-near-submit', nearSubmit);
        }
        if (topArc && !hide) topArc.setAttribute('stroke-dashoffset', (100 * (1 - progress)).toFixed(2));
      }
      const scope = getActiveScope();
      const picker = window.innerWidth < 1024 && mobilePickers.get(scope);
      const headerEl = document.querySelector('.site-header');
      const navH = headerEl ? headerEl.getBoundingClientRect().height : 76;
      const spyOffset = navH + (picker ? picker.trigger.offsetHeight + 12 : 88);

      // Subpage sticky jumpnav tracking
      const jumpLinks = Array.from(scope.querySelectorAll('.page-jumpnav a[href^="#"]'));
      if (jumpLinks.length) {
        let activeLink = null;
        for (let i = 0; i < jumpLinks.length; i++) {
          const href = jumpLinks[i].getAttribute('href') || '';
          const id = href.slice(1);
          if (!id) continue;
          const target = scope.querySelector(`#${window.CSS && CSS.escape ? CSS.escape(id) : id}`) || document.getElementById(id);
          if (target && target.getBoundingClientRect().top <= spyOffset) {
            activeLink = jumpLinks[i];
          }
        }
        if (picker) picker.refresh(activeLink);
        jumpLinks.forEach((lnk) => {
          const on = lnk === activeLink;
          lnk.classList.toggle('is-section-active', on);
          if (on) lnk.setAttribute('aria-current', 'location');
          else lnk.removeAttribute('aria-current');
        });
      }

      // Home page section hint on desktop nav (never interferes with subpage .is-active)
      const activePage = (document.body && document.body.dataset.page) || 'index';
      if (homeQuick && footer && activePage === 'index' && window.innerWidth < 1024) {
        homeQuick.classList.toggle('at-footer', footer.getBoundingClientRect().top < vh);
      }
      const navMatchSections = activePage === 'index' ? Array.from(scope.querySelectorAll('[data-nav-match]')) : [];
      let hintSlug = '';
      if (navMatchSections.length) {
        for (let i = 0; i < navMatchSections.length; i++) {
          if (navMatchSections[i].getBoundingClientRect().top <= spyOffset) {
            hintSlug = navMatchSections[i].getAttribute('data-nav-match') || '';
          }
        }
      }
      desktopNavLinks.forEach((lnk) => {
        const match = Boolean(hintSlug) && lnk.getAttribute('data-nav-slug') === hintSlug;
        lnk.classList.toggle('is-section-hint', match);
      });

      // Minimal granule flow signature rail (desktop Home only, pointer-events: none)
      const rail = scope.querySelector('#granuleRail') || document.getElementById('granuleRail');
      if (rail) {
        const isHome = activePage === 'index';
        const showRail = isHome && window.innerWidth >= 1200;
        if (showRail) {
          const gmEl = scope.querySelector('#gelecegin-kazanildigi-yer') || document.getElementById('gelecegin-kazanildigi-yer');
          const hideForGm = Boolean(gmEl && gmEl.getBoundingClientRect().top < vh * 0.45);
          const hideForFooter = Boolean(footer && footer.getBoundingClientRect().top < vh - 40);
          rail.classList.toggle('is-hidden-footer', hideForGm || hideForFooter);
        }
        const tracks = Array.from(rail.querySelectorAll('[data-granule-track]'));
        if (!showRail || isReducedMotion()) {
          tracks.forEach((tr) => {
            tr.style.transform = '';
          });
        } else {
          const vel = Math.max(-6, Math.min(6, (sy - lastScrollY) * 0.14));
          tracks.forEach((tr) => {
            const speed = parseFloat(tr.getAttribute('data-speed') || '0.1');
            const rawY = (progress - 0.5) * 200 * speed + vel;
            const y = Math.max(-24, Math.min(24, rawY));
            tr.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
          });
        }
      }

      lastScrollY = sy;
      revealRefreshFn();
      homeKineticScrollFn();
      processTimelineScrollFn();
    };

    const schedule = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    if ((topControl || homeQuick) && 'ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
    scrollRefreshFn = () => {
      lastScrollY = window.scrollY || 0;
      update();
    };
    update();
  }

  function initSdgWheel() {
    const svg = document.getElementById('sdgWheelSvg');
    if (!svg) return;

    const SDG_GOALS = {
      3: {
        trTitle: 'Sağlıklı ve Kaliteli Yaşam',
        enTitle: 'Good Health and Well-Being',
        trBody: "Çalışanlarımızın ve ziyaretçilerimizin güvenliğini önceliklendiriyor, iş kazalarını önlemeyi hedefliyoruz.",
        enBody: "We prioritize the safety of employees and visitors and aim to prevent workplace accidents.",
        trFact: "İş sağlığı ve güvenliği",
        enFact: "Occupational health and safety",
      },
      5: {
        trTitle: 'Toplumsal Cinsiyet Eşitliği',
        enTitle: 'Gender Equality',
        trBody: "İşe alımda ve çalışma hayatında cinsiyete dayalı ayrımcılığın önlenmesini destekliyoruz.",
        enBody: "We support equal opportunities in recruitment and at work, regardless of gender.",
        trFact: "İstihdamda fırsat eşitliği",
        enFact: "Equal employment opportunities",
      },
      7: {
        trTitle: 'Erişilebilir ve Temiz Enerji',
        enTitle: 'Affordable and Clean Energy',
        trBody: "Ürettiğimiz her ton rGPPS için tükettiğimiz enerjiyi azaltmayı hedefliyoruz.",
        enBody: "We aim to reduce the energy we use per tonne of rGPPS produced.",
        trFact: "Enerji verimliliği",
        enFact: "Energy efficiency",
      },
      8: {
        trTitle: 'İnsana Yakışır İş ve Ekonomik Büyüme',
        enTitle: 'Decent Work and Economic Growth',
        trBody: "Geri dönüşüm tesisimizde çalışanların mesleki gelişimini ve güvenli çalışma koşullarını desteklemeyi hedefliyoruz.",
        enBody: "We aim to support skills development and safe working conditions at our recycling plant.",
        trFact: "Nitelikli istihdam",
        enFact: "Skilled employment",
      },
      9: {
        trTitle: 'Sanayi, Yenilikçilik ve Altyapı',
        enTitle: 'Industry, Innovation and Infrastructure',
        trBody: "Laboratuvarımızda her rGPPS partisinin eriyik akış indeksini 200 °C’de ve 5 kg yük altında ölçüyoruz.",
        enBody: "In our laboratory, we measure the melt flow index of each rGPPS batch at 200 °C under a 5 kg load.",
        trFact: "Tesis içi kalite kontrol",
        enFact: "In-house quality control",
      },
      11: {
        trTitle: 'Sürdürülebilir Şehirler ve Topluluklar',
        enTitle: 'Sustainable Cities and Communities',
        trBody: "Hacimli EPS ambalaj atıklarını geri dönüştürerek sanayide kullanılabilecek granüller üretiyoruz.",
        enBody: "We recycle bulky EPS packaging waste into pellets for industrial use.",
        trFact: "EPS ambalaj atıklarının geri kazanımı",
        enFact: "EPS packaging recovery",
      },
      12: {
        trTitle: 'Sorumlu Üretim ve Tüketim',
        enTitle: 'Responsible Consumption and Production',
        trBody: "EPS atıklarından Honey, Crystal ve Black granüller üretiyor, her üretim partisini lot numarasıyla izliyoruz.",
        enBody: "We produce Honey, Crystal and Black pellets from EPS waste and track each batch by lot number.",
        trFact: "EPS’den rGPPS granüle",
        enFact: "From EPS to rGPPS pellets",
      },
      17: {
        trTitle: 'Amaçlar için Ortaklıklar',
        enTitle: 'Partnerships for the Goals',
        trBody: "EPS atıklarını yeniden üretime kazandırmak için tedarikçiler, lojistik firmaları ve üreticilerle çalışıyoruz. Tesisimizin yıllık karbon tasarrufunu yaklaşık 80.000\u00a0kg CO₂e olarak hesaplıyoruz.",
        enBody: "We work with suppliers, logistics providers and manufacturers to bring EPS waste back into production. We estimate that our plant saves approximately 80,000\u00a0kg CO₂e per year.",
        trFact: "Tedarik zincirinde iş birliği",
        enFact: "Supply chain collaboration",
      },
    };

    let activeGoalNum = 12;
    const wedges = Array.from(svg.querySelectorAll('.sdg-wedge--active[data-sdg]'));
    const chips = Array.from(document.querySelectorAll('.sdg-chip[data-sdg]'));
    const hub = document.getElementById('sdgHubCode');
    const badge = document.getElementById('sdgCardBadge');
    const title = document.getElementById('sdgCardTitle');
    const body = document.getElementById('sdgCardBody');
    const fact = document.getElementById('sdgCardFact');

    function selectSdgGoal(num) {
      activeGoalNum = SDG_GOALS[num] ? num : 12;
      const data = SDG_GOALS[activeGoalNum];
      const lang = currentLang === 'en' ? 'en' : 'tr';

      wedges.forEach((w) => w.classList.toggle('is-selected', Number(w.dataset.sdg) === activeGoalNum));
      chips.forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.sdg) === activeGoalNum)));

      const label = (lang === 'en' ? 'GOAL ' : 'AMAÇ ') + activeGoalNum;
      if (hub) hub.textContent = label;
      if (badge) {
        badge.textContent = label;
        badge.setAttribute('data-sdg-badge', String(activeGoalNum));
      }
      if (title) title.textContent = lang === 'en' ? data.enTitle : data.trTitle;
      if (body) body.textContent = lang === 'en' ? data.enBody : data.trBody;
      if (fact) fact.textContent = lang === 'en' ? data.enFact : data.trFact;
    }

    wedges.forEach((w) => {
      w.addEventListener('click', () => selectSdgGoal(Number(w.dataset.sdg)));
    });
    chips.forEach((c) => {
      c.addEventListener('click', () => selectSdgGoal(Number(c.dataset.sdg)));
    });

    sdgLangFn = () => selectSdgGoal(activeGoalNum);
    selectSdgGoal(activeGoalNum);
  }

  function init() {
    initTheme();
    initLang();
    initHeroVideo();
    initHomeKineticStage();
    initGranuleMorph();
    initMobileNav();
    initMobileSections();
    initMobileSample();
    initSampleForm();

    initSectorShowcase();
    initPolicyTabs();
    initFaqAccordion();
    initOhsInfographic();
    initPolicyReaders();
    initSdgWheel();
    initProductTrio();
    initHairlineProcess();
    initProcessTimeline();
    initScrollReveal();
    initKpiCounters();
    initScrollProgressAndSpy();

    if (motionMqlGlobal) {
      const onMotionChange = (e) => {
        if (e.matches) {
          revealForceAllFn();
          counterFinishAllFn();
        }
        homeKineticScrollFn();
        granuleMorphMotionFn();
        processTimelineScrollFn();
        scrollRefreshFn();
      };
      if (motionMqlGlobal.addEventListener) motionMqlGlobal.addEventListener('change', onMotionChange);
      else if (motionMqlGlobal.addListener) motionMqlGlobal.addListener(onMotionChange);
    }
  }

  window.ReprovonSite = window.ReprovonSite || {};
  Object.assign(window.ReprovonSite, {
    applyLang: (nextLang, persist) => {
      applyLang(nextLang, persist);
      counterResetLangFn();
    },
    applyTheme,
    applyTopicPrefill,
    onViewChange: () => {
      revealRefreshFn();
      counterRefreshFn();
      homeKineticScrollFn();
      granuleMorphViewFn();
      processTimelineScrollFn();
      hairlineProcessViewFn();
      hairlineLabViewFn();
      scrollRefreshFn();
    },
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
