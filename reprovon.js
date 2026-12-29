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
    if (typeof hairlineProcessLangFn === 'function') hairlineProcessLangFn();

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
  let hairlineProcessLangFn = () => {};
  let hairlineProcessViewFn = () => {};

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
    if (!stage) return;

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
      note: { tr: 'Besleme · Ekstrüzyon · BigBag', en: 'Feeding · Extrusion · BigBag' },
    },
    {
      id: 'qc',
      range: '07',
      highlight: true,
      code: { tr: 'Faz III', en: 'Phase III' },
      title: { tr: 'Kalite Kontrol', en: 'Quality Control' },
      note: { tr: 'Her BigBag için ayrı MFI kontrolü', en: 'Separate MFI test per BigBag' },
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
      badge: { tr: 'Öne Çıkan Kabiliyet', en: 'Core Capability' },
      title: { tr: 'Ürün Harmanlama', en: 'Product Blending' },
      desc: {
        tr: 'Toz, cold press takoz ve hot melt takoz gibi farklı malzemelerin hedef ürün özelliklerine uygun şekilde bir araya getirilmesi; kompozisyon yönetimi ve müşteri ihtiyaçlarına uygun ürün geliştirme yaklaşımı.',
        en: 'Bringing together distinct feedstock forms—powder, cold-press blocks, and hot-melt blocks—to meet target product properties through tailored composition management.',
      },
      blends: {
        tr: ['Toz', 'Cold Press Takoz', 'Hot Melt Takoz'],
        en: ['Powder', 'Cold Press Block', 'Hot Melt Block'],
        outTr: 'Tek Harman',
        outEn: 'Unified Blend',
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
        en: 'Converting processed material into uniform granules and filling into BigBag packaging.',
      },
    },
    {
      n: '07',
      phase: 'qc',
      key: true,
      u: 80, v: 252, baseLift: 1.5,
      short: { tr: 'MFI Testi', en: 'MFI Check' },
      badge: { tr: "Her BigBag'de MFI Kontrolü", en: 'Individual BigBag MFI' },
      title: { tr: 'Kalite Güvencesi', en: 'Quality Assurance' },
      desc: {
        tr: 'Üretilen her BigBag için ayrı MFI kontrolü yapılması.',
        en: 'Performing a separate MFI verification for every individual BigBag produced.',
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
        en: 'Classifying and packaging finished granules neatly by product group.',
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

      const groupsEl = $('hlPhaseGroups');
      if (groupsEl) {
        groupsEl.innerHTML = PHASES.map((ph, pIdx) => {
          const pSteps = STEPS.map((s, idx) => ({ s, idx })).filter((x) => x.s.phase === ph.id);
          const colsCls = pSteps.length === 1 ? 'hl-phase-cards--1' : pSteps.length === 2 ? 'hl-phase-cards--2' : '';
          const cardsHtml = pSteps.map(({ s, idx }, localI) => {
            const isLastInPhase = localI === pSteps.length - 1;
            const badgeHtml = s.badge ? `<span class="hl-step-card__badge">${s.badge[l]}</span>` : '';
            const blendHtml = s.blends
              ? `<div class="hl-blend-inputs">
                   ${s.blends[l].map((lbl) => `<span class="hl-blend-pill">${lbl}</span>`).join('<span class="hl-blend-sep">+</span>')}
                   <span class="hl-blend-sep">→</span>
                   <span class="hl-blend-pill hl-blend-pill--out">${l === 'tr' ? s.blends.outTr : s.blends.outEn}</span>
                 </div>`
              : '';
            const arrowHtml = !isLastInPhase ? '<span class="hl-card-arrow" aria-hidden="true">→</span>' : '';
            return `
              <div class="hl-step-card-wrap">
                <button type="button" class="hl-step-card ${s.key ? 'is-highlight' : ''} ${idx === activeIdx ? 'is-active' : ''}" data-hl-step="${idx}">
                  <span class="hl-step-card__top">
                    <span class="hl-step-card__num">${s.n}</span>
                    ${badgeHtml}
                  </span>
                  <strong class="hl-step-card__title">${s.title[l]}</strong>
                  <span class="hl-step-card__desc">${s.desc[l]}</span>
                  ${blendHtml}
                </button>
                ${arrowHtml}
              </div>`;
          }).join('');
          const connector = pIdx < PHASES.length - 1
            ? '<div class="hl-phase-connector" aria-hidden="true"><span class="hl-phase-connector__line"></span><span>↓</span><span class="hl-phase-connector__line"></span></div>'
            : '';
          return `
            <div class="hl-phase-group ${ph.highlight ? 'hl-phase-group--highlight' : ''}">
              <div class="hl-phase-group__head">
                <div class="hl-phase-group__title-row">
                  <span class="hl-phase-group__tag">${ph.code[l]}</span>
                  <h4 class="hl-phase-group__title">${ph.title[l]}</h4>
                </div>
                <span class="hl-phase-group__note">${ph.note[l]}</span>
              </div>
              <div class="hl-phase-cards ${colsCls}">${cardsHtml}</div>
            </div>${connector}`;
        }).join('');

        groupsEl.querySelectorAll('[data-hl-step]').forEach((btn) => {
          const idx = Number(btn.getAttribute('data-hl-step'));
          btn.addEventListener('click', () => {
            selectStation(idx, true);
            const target = $('hlSpotlight') || stage;
            target.scrollIntoView({ behavior: HL.reducedMotion() ? 'auto' : 'smooth', block: 'center' });
          });
          btn.addEventListener('mouseenter', () => selectStation(idx, false));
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
      document.querySelectorAll('[data-hl-step]').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-hl-step')) === activeIdx);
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
    initFaqAccordion();
    initOhsInfographic();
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
      hairlineProcessViewFn();
      scrollRefreshFn();
    },
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
