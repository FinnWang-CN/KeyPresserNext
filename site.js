(() => {
  const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');

  // 0. Theme switching (Apple HIG Light / Dark) with persistence & system fallback
  const THEME_KEY = 'kpn-theme';
  const themeBtn = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const mqlDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  const getSavedTheme = () => {
    try {
      const v = localStorage.getItem(THEME_KEY);
      return v === 'dark' || v === 'light' ? v : null;
    } catch {
      return null;
    }
  };

  const applyTheme = (theme, persist = false) => {
    const mode = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    if (themeMeta) {
      themeMeta.setAttribute('content', mode === 'dark' ? '#000000' : '#ffffff');
    }
    document.querySelectorAll('img[data-src-light][data-src-dark]').forEach((img) => {
      const target = mode === 'dark' ? img.dataset.srcDark : img.dataset.srcLight;
      if (target && img.getAttribute('src') !== target) {
        img.setAttribute('src', target);
      }
    });
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(mode === 'dark'));
      const label = mode === 'dark'
        ? (isEnglish ? 'Switch to light mode' : '切换为浅色模式')
        : (isEnglish ? 'Switch to dark mode' : '切换为深色模式');
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, mode);
      } catch {
        // ignore storage restrictions
      }
    }
  };

  const initialTheme = getSavedTheme()
    || (document.documentElement.dataset.theme === 'dark' || document.documentElement.dataset.theme === 'light'
      ? document.documentElement.dataset.theme
      : (mqlDark && mqlDark.matches ? 'dark' : 'light'));
  applyTheme(initialTheme, false);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }
  if (mqlDark && mqlDark.addEventListener) {
    mqlDark.addEventListener('change', (e) => {
      if (!getSavedTheme()) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    });
  }

  const osTabs = Array.from(document.querySelectorAll('[data-os-tab]'));
  const osPanels = Array.from(document.querySelectorAll('[data-os-panel]'));
  const shotTabs = Array.from(document.querySelectorAll('[data-shot-tab]'));
  const shotPanels = Array.from(document.querySelectorAll('[data-shot-panel]'));
  const appFrame = document.querySelector('.app-frame');
  const appFrameBar = document.querySelector('.app-frame-bar');
  const showcaseTitle = document.getElementById('showcase-title');
  const showcaseCaption = document.getElementById('showcase-caption');
  const ctaBtns = Array.from(document.querySelectorAll('[data-cta-os]'));

  const setShowcaseTab = (key) => {
    if (!shotTabs.length) return;
    let activeTab = null;
    shotTabs.forEach((t) => {
      const on = t.getAttribute('data-shot-tab') === key;
      if (on) activeTab = t;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    shotPanels.forEach((p) => {
      const on = p.getAttribute('data-shot-panel') === key;
      p.classList.toggle('active', on);
      p.hidden = !on;
    });
    if (showcaseCaption && activeTab && activeTab.dataset.caption) {
      showcaseCaption.textContent = activeTab.dataset.caption;
    }
    const showMacBar = key === 'mac';
    if (appFrame) {
      appFrame.dataset.frameOs = showMacBar ? 'mac' : 'plain';
    }
    if (appFrameBar) {
      appFrameBar.hidden = !showMacBar;
    }
    if (showcaseTitle) {
      if (key === 'mac') {
        showcaseTitle.textContent = 'KeyPresserNext 1.2.9 — macOS';
      } else if (key === 'win') {
        showcaseTitle.textContent = 'KeyPresserNext 1.2.9 — Windows';
      } else if (key === 'android') {
        showcaseTitle.textContent = isEnglish
          ? 'KeyPresserNext for Android 0.2.0 (Beta)'
          : 'KeyPresserNext for Android 0.2.0（内测中）';
      } else if (key === 'hotkeys') {
        showcaseTitle.textContent = 'Hotkey Settings';
      } else {
        showcaseTitle.textContent = 'KeyPresserNext — MCP & DSH';
      }
    }
  };

  // 1. OS-aware Download Dock + synchronized showcase & CTA priority
  const activateOs = (os, syncShowcase = true) => {
    const target = os === 'mac' ? 'mac' : os === 'android' ? 'android' : 'win';
    document.documentElement.dataset.os = target;
    document.documentElement.classList.add('os-ready');

    osTabs.forEach((btn) => {
      const active = btn.dataset.osTab === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    osPanels.forEach((panel) => {
      const active = panel.dataset.osPanel === target;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    ctaBtns.forEach((btn) => {
      const isActive = btn.dataset.ctaOs === target;
      btn.classList.toggle('btn-primary', isActive);
      btn.classList.toggle('btn-secondary', !isActive);
      btn.classList.toggle('cta-lead-os', isActive);
    });
    if (syncShowcase) {
      setShowcaseTab(target);
    }
  };

  const detectOs = () => {
    if (location.hash === '#download-mac') return 'mac';
    if (location.hash === '#download-android') return 'android';
    if (location.hash === '#download-win') return 'win';
    if (document.documentElement.dataset.os === 'mac' || document.documentElement.dataset.os === 'win' || document.documentElement.dataset.os === 'android') {
      return document.documentElement.dataset.os;
    }
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    if (/mac/i.test(platform) || /macintosh|mac os x/i.test(ua)) return 'mac';
    return 'win';
  };

  if (osTabs.length) {
    activateOs(detectOs(), true);
    osTabs.forEach((btn) => {
      btn.addEventListener('click', () => activateOs(btn.dataset.osTab, true));
    });
    window.addEventListener('hashchange', () => {
      if (location.hash === '#download-mac') activateOs('mac', true);
      if (location.hash === '#download-android') activateOs('android', true);
      if (location.hash === '#download-win') activateOs('win', true);
    });
  }

  // 2. Screenshot showcase tabs
  shotTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      setShowcaseTab(btn.getAttribute('data-shot-tab'));
    });
  });

  // 3. Setup tabs (MCP / DSH)
  const setupTabs = Array.from(document.querySelectorAll('[data-setup-tab]'));
  const setupPanels = Array.from(document.querySelectorAll('[data-setup-panel]'));
  setupTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-setup-tab');
      setupTabs.forEach((t) => {
        const on = t === btn;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      setupPanels.forEach((p) => {
        const on = p.getAttribute('data-setup-panel') === key;
        p.classList.toggle('active', on);
        p.hidden = !on;
      });
    });
  });

  // 4. AI Agent Prompt Switcher
  const promptData = isEnglish
    ? {
        bind: {
          user: 'Bind the target app, add Ctrl+S every 2 seconds, and test it.',
          tool: 'keypressernext({ op: "windows" }) → { op: "bind", title: "Notes" }',
          code: 'add_row({ type: "key", key: "Ctrl+S", interval_ms: 2000 })\ntest_key({ key: "Ctrl+S" }) → ok',
          done: 'Action list updated live in the editor. Press F9 or ask to start.'
        },
        fix: {
          user: 'Clicks are not landing in the background window. Fix the mode.',
          tool: 'keypressernext({ op: "test_mouse", x: 120, y: 200 }) → no effect',
          code: 'set_mode({ mouse: "dx", capture: "gdi" })\ntest_capture() → 1280×720 ok · test_mouse(120,200) → ok',
          done: 'Switched to dx/gdi and verified input before running.'
        },
        ocr: {
          user: 'Find the "Confirm" button via OCR, click it, then save as flow.kpn.',
          tool: 'keypressernext({ op: "add_row", type: "mouse", target: "findstr" })',
          code: 'target: { mode: "findstr", text: "Confirm", sim: 0.72 }\nsave_as({ path: "flow.kpn" }) → saved',
          done: 'Row synced with main window and saved to flow.kpn.'
        }
      }
    : {
        bind: {
          user: '绑一下目标窗口，加一行每 2 秒按一次 Ctrl+S，并测一下按键。',
          tool: 'keypressernext({ op: "windows" }) → { op: "bind", title: "记事本" }',
          code: 'add_row({ type: "key", key: "Ctrl+S", interval_ms: 2000 })\ntest_key({ key: "Ctrl+S" }) → ok',
          done: '动作行已实时同步到主窗口，按 F9 或让 Agent 直接开跑。'
        },
        fix: {
          user: '后台鼠标点不到目标窗口，帮我排查并切换模式。',
          tool: 'keypressernext({ op: "test_mouse", x: 120, y: 200 }) → 未生效',
          code: 'set_mode({ mouse: "dx", capture: "gdi" })\ntest_capture() → 1280×720 ok · test_mouse(120,200) → ok',
          done: '已切换为 dx/gdi 并通过运行前测试。'
        },
        ocr: {
          user: '用找文字识别「确定」按钮并点击，然后保存成 flow.kpn。',
          tool: 'keypressernext({ op: "add_row", type: "mouse", target: "findstr" })',
          code: 'target: { mode: "findstr", text: "确定", sim: 0.72 }\nsave_as({ path: "flow.kpn" }) → saved',
          done: '已添加 OCR 动作行并保存为 flow.kpn，主界面即时刷新。'
        }
      };

  const promptPills = Array.from(document.querySelectorAll('[data-prompt]'));
  const tUser = document.getElementById('term-user');
  const tTool = document.getElementById('term-tool');
  const tCode = document.getElementById('term-code');
  const tDone = document.getElementById('term-done');

  promptPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const item = promptData[pill.dataset.prompt];
      if (!item || !tUser) return;
      promptPills.forEach((p) => {
        const on = p === pill;
        p.classList.toggle('active', on);
        p.setAttribute('aria-selected', String(on));
      });
      tUser.textContent = item.user;
      tTool.textContent = item.tool;
      tCode.textContent = item.code;
      tDone.textContent = item.done;
    });
  });

  // 5. Copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const orig = btn.textContent;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add('copied');
        btn.textContent = isEnglish ? 'Copied' : '已复制';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.textContent = orig;
        }, 1600);
      } catch {
        // ignore clipboard denial
      }
    });
  });

  // 6. Lightbox modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const closeBtn = document.getElementById('lightbox-close');

  const openLightbox = (src, alt) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-zoom]').forEach((img) => {
    img.addEventListener('click', () => openLightbox(img.src, img.alt));
  });
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // 7. Mobile drawer toggle
  const menuBtn = document.getElementById('nav-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 8. Subtle scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }
})();
