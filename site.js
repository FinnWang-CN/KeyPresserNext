(() => {
  const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');

  // 1. OS-aware Download Dock
  const osTabs = Array.from(document.querySelectorAll('[data-os-tab]'));
  const osPanels = Array.from(document.querySelectorAll('[data-os-panel]'));

  const activateOs = (os) => {
    const target = os === 'mac' ? 'mac' : 'win';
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
  };

  if (osTabs.length) {
    const detectOs = () => {
      if (location.hash === '#download-mac') return 'mac';
      if (location.hash === '#download-win') return 'win';
      const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
      const ua = navigator.userAgent || '';
      if (/mac/i.test(platform) || /macintosh|mac os x/i.test(ua)) return 'mac';
      return 'win';
    };

    activateOs(detectOs());
    osTabs.forEach((btn) => {
      btn.addEventListener('click', () => activateOs(btn.dataset.osTab));
    });
    window.addEventListener('hashchange', () => {
      if (location.hash === '#download-mac') activateOs('mac');
      if (location.hash === '#download-win') activateOs('win');
    });
  }

  // 2. Generic tab groups (screenshot showcase, MCP/DSH setup)
  const bindTabGroup = (tabAttr, panelAttr) => {
    const tabs = Array.from(document.querySelectorAll(`[${tabAttr}]`));
    const panels = Array.from(document.querySelectorAll(`[${panelAttr}]`));
    if (!tabs.length) return;
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute(tabAttr);
        tabs.forEach((t) => {
          const on = t === btn;
          t.classList.toggle('active', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => {
          const on = p.getAttribute(panelAttr) === key;
          p.classList.toggle('active', on);
          p.hidden = !on;
        });
      });
    });
  };

  bindTabGroup('data-shot-tab', 'data-shot-panel');
  bindTabGroup('data-setup-tab', 'data-setup-panel');

  // 3. AI Agent Prompt Switcher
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

  // 4. Copy buttons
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

  // 5. Lightbox modal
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

  // 6. Mobile drawer toggle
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

  // 7. Subtle scroll reveal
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
