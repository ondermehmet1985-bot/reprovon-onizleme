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
      btn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
      btn.setAttribute('aria-label', lang === 'en' ? 'Türkçe diline geç' : 'Switch language to English');
      const trOpt = btn.querySelector('[data-lang-opt="tr"]');
      const enOpt = btn.querySelector('[data-lang-opt="en"]');
      if (trOpt) trOpt.classList.toggle('is-current', lang === 'tr');
      if (enOpt) enOpt.classList.toggle('is-current', lang === 'en');
    });

    renderVideoUi();
    renderThemeUi();
    if (typeof counterResetLangFn === 'function') counterResetLangFn();
    if (typeof homeKineticLangFn === 'function') homeKineticLangFn();

    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch {}
    }
  }

  function initLang() {
    let saved = 'tr';
    try { saved = localStorage.getItem(LANG_KEY) || 'tr'; } catch {}
    applyLang(saved === 'en' ? 'en' : 'tr', false);

    document.querySelectorAll('.lang-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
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

  function applyTopicPrefill(topicValue) {
    const topicEl = document.getElementById('f-topic');
    if (!topicEl || !topicValue) return;
    const match = Array.from(topicEl.options).find(
      (opt) => opt.value.toLowerCase() === topicValue.toLowerCase()
    );
    if (match) {
      topicEl.value = match.value;
    }
  }

  function initSampleForm() {
    const form = document.getElementById('sampleForm');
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

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('formStatus');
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
        if (statusEl) {
          statusEl.textContent = isEn
            ? `Please complete ${invalidCount} required field(s).`
            : `Lütfen ${invalidCount} zorunlu alanı kontrol edin.`;
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = document.getElementById('f-name').value.trim();
      const email = document.getElementById('f-email').value.trim();
      const company = document.getElementById('f-company').value.trim();
      const topic = document.getElementById('f-topic').value;
      const notes = document.getElementById('f-notes').value.trim();

      const subject = encodeURIComponent(`[REPROVON ${isEn ? 'Sample / Quote' : 'Numune / Teklif'}] ${topic} — ${company}`);
      const body = encodeURIComponent(
        `Ad Soyad / Name: ${name}\nFirma / Company: ${company}\nE-posta / Email: ${email}\nKonu / Topic: ${topic}\n\nDetay / Details:\n${notes}`
      );
      if (statusEl) {
        statusEl.textContent = isEn
          ? `Inquiry prepared for ${company} (${topic}). Opening mail client addressed to info@reprovon.com.`
          : `${company} için ${topic} talebiniz hazırlandı. info@reprovon.com adresine e-posta istemciniz yönlendiriliyor.`;
      }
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

    const manifestoEl = document.getElementById('manifestoTitle');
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

    const buildQuoteChars = (lang) => {
      const lines = HOME_QUOTE_LINES[lang === 'en' ? 'en' : 'tr'];
      quoteEl.innerHTML = '';
      charSpans = [];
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
      if (quoteEl.closest('[hidden]')) return;
      if (isReducedMotion()) {
        for (let i = 0; i < charSpans.length; i++) {
          charSpans[i].classList.add('is-on');
        }
        if (manifestoEl) {
          manifestoEl.style.transform = '';
          manifestoEl.style.letterSpacing = '';
        }
        return;
      }

      const vh = window.innerHeight || 900;
      if (charSpans.length) {
        const r = quoteEl.getBoundingClientRect();
        const start = vh * 0.88;
        const end = vh * 0.24;
        const t = Math.max(0, Math.min(1, (start - r.top) / Math.max(1, (start - end) + r.height * 0.62)));
        const litCount = Math.round(t * charSpans.length);
        for (let i = 0; i < charSpans.length; i++) {
          charSpans[i].classList.toggle('is-on', i < litCount);
        }
      }

      if (manifestoEl) {
        const mr = manifestoEl.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (vh * 0.95 - mr.top) / Math.max(1, vh * 0.65)));
        const scale = 0.94 + p * 0.06;
        const tracking = -0.006 - p * 0.030;
        manifestoEl.style.transform = `scale(${scale.toFixed(4)})`;
        manifestoEl.style.letterSpacing = `${tracking.toFixed(4)}em`;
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

  function initScrollReveal() {
    const sel = '.sector-showcase, .product-trio, .kpi-item, .editorial-block, .product-row, .lab-row, .benefit-item, .lo-answer-quote';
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

      const scope = getActiveScope();
      const headerEl = document.querySelector('.site-header');
      const navH = headerEl ? headerEl.getBoundingClientRect().height : 76;
      const spyOffset = navH + 88;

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
        jumpLinks.forEach((lnk) => {
          const on = lnk === activeLink;
          lnk.classList.toggle('is-section-active', on);
          if (on) lnk.setAttribute('aria-current', 'location');
          else lnk.removeAttribute('aria-current');
        });
      }

      // Home page section hint on desktop nav (never interferes with subpage .is-active)
      const activePage = (document.body && document.body.dataset.page) || 'index';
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
        if (footer && showRail) {
          const fTop = footer.getBoundingClientRect().top;
          rail.classList.toggle('is-hidden-footer', fTop < vh - 40);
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
    scrollRefreshFn = () => {
      lastScrollY = window.scrollY || 0;
      update();
    };
    update();
  }

  function init() {
    initTheme();
    initLang();
    initHeroVideo();
    initHomeKineticStage();
    initMobileNav();
    initSampleForm();
    initSectorShowcase();
    initPolicyTabs();
    initOhsInfographic();
    initProductTrio();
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
      processTimelineScrollFn();
      scrollRefreshFn();
    },
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
