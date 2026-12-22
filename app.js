/* Rutta Bar · Standalone Mac App Controller (v40)
 * Calm Editorial UI (ambi.ai aesthetic) × bar.rutta.io architecture:
 * - Today (Daily Log First -> Tailored Confirmable Drafts)
 * - Agent (Zero-Retype MCP Context Mounting + Local Ask Rutta Q&A)
 * - Dispatch (4 Distinct App Distribution Archetypes)
 * - Slide-Over Settings Drawer (Mac Mic / Optional R1 Hardware, Voice & Privacy, Team)
 */
(() => {
  'use strict';

  let state = window.createInitialRuttaState();
  let autoOpenFeed = false;

  // Parse URL query parameters (supports v40 routes + backward-compatible aliases)
  try {
    const params = new URLSearchParams(window.location.search);
    const role = params.get('role');
    if (role === 'maya' || role === 'admin') state.currentAccountId = 'maya';
    else if (role === 'leo') state.currentAccountId = 'leo';

    const hw = params.get('hw');
    if (hw === 'r1') state.audioMode = 'r1';
    else if (hw === 'mac') state.audioMode = 'mac';

    const tab = params.get('tab');
    if (tab === 'today' || tab === 'hub' || tab === 'assets') state.activeTab = 'today';
    else if (tab === 'agent') state.activeTab = 'agent';
    else if (tab === 'dispatch' || tab === 'apps') state.activeTab = 'dispatch';
    else if (tab === 'subscribe') { state.activeTab = 'dispatch'; autoOpenFeed = true; }
    else if (tab === 'my-r1') { state.activeTab = 'today'; state.settingsOpen = true; state.settingsTab = 'audio'; }
    else if (['overview', 'members', 'devices', 'governance'].includes(tab)) {
      state.activeTab = 'today'; state.settingsOpen = true; state.settingsTab = 'team';
    }
  } catch (_) {}

  let audioCtx = null;
  let toastTimer = null;
  let vuTick = 0;
  let lastPreviewApp = null;
  let lastPreviewRoute = null;
  let captureCounter = 0;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const t = (key, vars) => (window.RuttaI18n ? window.RuttaI18n.t(state.lang, key, vars) : key);
  const L = (zh, en) => (state.lang === 'en' ? en : zh);
  const pick = (val) => {
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) return val;
    if (val && typeof val === 'object') return val[state.lang] ?? val.en ?? val.zh ?? '';
    return '';
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const ICONS = {
    today: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.4" y="2.6" width="11.2" height="10.8" rx="2.4"/><path d="M5.4 6.2h5.2M5.4 9.4h3.4"/></svg>',
    agent: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="2.2"/><path d="M4.6 4.6a4.8 4.8 0 000 6.8M11.4 4.6a4.8 4.8 0 010 6.8M2.5 2.5a7.8 7.8 0 000 11M13.5 2.5a7.8 7.8 0 010 11" opacity="0.65"/></svg>',
    dispatch: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 4.6h4.2l2.4 6.8h4.2"/><path d="M11.4 9.5l2 1.9-2 1.9"/><path d="M2.6 11.4h2.6M10.2 4.6h3.2"/><path d="M11.4 2.7l2 1.9-2 1.9"/></svg>',
    shield: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2l4.8 1.9v3.6c0 3.1-2 5.4-4.8 6.3-2.8-.9-4.8-3.2-4.8-6.3V4.1L8 2.2z"/><path d="M5.9 8.1l1.4 1.4 2.9-3"/></svg>',
    lock: '<svg width="11.5" height="11.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.2" width="8" height="5.5" rx="1.4"/><path d="M4.8 6.2V4.6a2.2 2.2 0 014.4 0v1.6"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>',
    play: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M3.2 2.1l6.8 3.9-6.8 3.9V2.1z"/></svg>',
    plus: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
    mic: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="5.5" y="2.2" width="5" height="7.6" rx="2.5"/><path d="M3.4 7.8a4.6 4.6 0 009.2 0M8 12.4v2"/></svg>'
  };

  const BRAND_SVGS = {
    claude: '<svg viewBox="0 0 24 24" fill="none"><g stroke="#D97757" stroke-width="2.1" stroke-linecap="round"><path d="M12 2.8v18.4M2.8 12h18.4M5.5 5.5l13 13M18.5 5.5l-13 13"/><path d="M8.5 3.5l7 17M15.5 3.5l-7 17M3.5 8.5l17 7M20.5 8.5l-17 7" stroke-width="1.4" opacity="0.88"/></g><circle cx="12" cy="12" r="2.2" fill="#D97757"/></svg>',
    codex: '<svg viewBox="0 0 24 24" fill="none" stroke="#172121" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.2a3.7 3.7 0 013.6 2.8 3.7 3.7 0 012.7 5 3.7 3.7 0 01-1.6 4.7 3.7 3.7 0 01-4.7 1.1 3.7 3.7 0 01-4.7-1.1 3.7 3.7 0 01-1.6-4.7 3.7 3.7 0 012.7-5A3.7 3.7 0 0112 4.2z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    openclaw: '<svg viewBox="0 0 24 24" fill="none" stroke="#E85525" stroke-width="2" stroke-linecap="round"><path d="M5 18L11 6M10 18L16 6M15 18l4-8"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 20.5,8 12,13 3.5,8" fill="#172121"/><polygon points="12,13 20.5,8 20.5,16 12,21" fill="#4A5453"/><polygon points="12,13 3.5,8 3.5,16 12,21" fill="#7A8380"/></svg>',
    notion: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.8 4.4l10.8-.8c1.1-.1 1.6.1 2.2.6l2.3 1.7c.4.3.5.5.5.9v12.1c0 .8-.3 1.2-1.2 1.3L7.6 21c-.8 0-1.2-.1-1.7-.7l-2-2.6c-.4-.5-.6-.9-.6-1.5V5.7c0-.7.3-1.2 1.5-1.3z" fill="#FFFFFF" stroke="#172121" stroke-width="1.65" stroke-linejoin="round"/><path d="M8.8 16.8V9.2l5.7 7.6h1.2V8.8h-1.4v5.7l-4.5-6H7.5v8.3h1.3z" fill="#172121"/></svg>',
    linear: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#5E6AD2"/><path d="M5.2 13.8l5 5M4.5 10.6l8.9 8.9M6.3 7.5l10.2 10.2" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/></svg>',
    hubspot: '<svg viewBox="0 0 24 24" fill="none"><circle cx="15.2" cy="13.2" r="4.1" stroke="#FF7A59" stroke-width="2.2"/><circle cx="15.2" cy="5.2" r="1.7" fill="#FF7A59"/><path d="M15.2 6.8v2.3" stroke="#FF7A59" stroke-width="2.1" stroke-linecap="round"/><circle cx="6.2" cy="10.2" r="1.9" fill="#FF7A59"/><path d="M7.9 10.8l3.5 1.3" stroke="#FF7A59" stroke-width="2.1" stroke-linecap="round"/><circle cx="8.2" cy="18.3" r="1.6" fill="#FF7A59"/><path d="M9.6 17.3l2.6-1.7" stroke="#FF7A59" stroke-width="2.1" stroke-linecap="round"/></svg>',
    gmail: '<svg viewBox="0 0 24 24" fill="none"><path d="M3.5 7.4v10.2c0 .9.7 1.6 1.6 1.6h2.1v-7.1l4.8 3.6 4.8-3.6v7.1h2.1c.9 0 1.6-.7 1.6-1.6V7.4c0-1.4-1.6-2.2-2.7-1.3L12 10.5 6.2 6.1C5.1 5.2 3.5 6 3.5 7.4z" fill="#EA4335"/><path d="M3.5 7.4v10.2c0 .9.7 1.6 1.6 1.6h2.1v-7.8L3.5 8.6V7.4z" fill="#4285F4"/><path d="M20.5 7.4v10.2c0 .9-.7 1.6-1.6 1.6h-2.1v-7.8l3.7-2.8V7.4z" fill="#34A853"/><path d="M16.8 11.4V6.9l1-.8c1.1-.9 2.7-.1 2.7 1.3v1.2l-3.7 2.8z" fill="#FBBC04"/><path d="M7.2 11.4V6.9l-1-.8C5.1 5.2 3.5 6 3.5 7.4v1.2l3.7 2.8z" fill="#C5221F"/></svg>',
    gcal: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4" width="17" height="16.5" rx="2.8" fill="#FFFFFF" stroke="#4285F4" stroke-width="1.8"/><path d="M16.5 4h1.2A2.8 2.8 0 0120.5 6.8V8h-4V4z" fill="#EA4335"/><path d="M20.5 16v1.7a2.8 2.8 0 01-2.8 2.8H16V16h4.5z" fill="#34A853"/><path d="M3.5 16H8v4.5H6.3A2.8 2.8 0 013.5 17.7V16z" fill="#FBBC04"/><text x="12" y="15.4" text-anchor="middle" fill="#1A73E8" font-size="9.5" font-weight="800" font-family="-apple-system,sans-serif">31</text></svg>',
    slack: '<svg viewBox="0 0 24 24" fill="none"><path d="M6.2 14.8a1.9 1.9 0 11-1.9-1.9h1.9v1.9zm1 0a1.9 1.9 0 113.8 0v4.8a1.9 1.9 0 11-3.8 0v-4.8z" fill="#E01E5A"/><path d="M9.1 6.2a1.9 1.9 0 111.9-1.9v1.9H9.1zm0 1a1.9 1.9 0 110 3.8H4.3a1.9 1.9 0 110-3.8h4.8z" fill="#36C5F0"/><path d="M17.8 9.1a1.9 1.9 0 111.9 1.9h-1.9V9.1zm-1 0a1.9 1.9 0 11-3.8 0V4.3a1.9 1.9 0 113.8 0v4.8z" fill="#2EB67D"/><path d="M14.9 17.8a1.9 1.9 0 11-1.9 1.9v-1.9h1.9zm0-1a1.9 1.9 0 110-3.8h4.8a1.9 1.9 0 110 3.8h-4.8z" fill="#ECB22E"/></svg>',
    apple: '<svg viewBox="0 0 24 24" fill="#FFFFFF"><path d="M15.2 3.3c.7-.9 1.2-2.1 1-3.3-1 .1-2.3.7-3 1.6-.6.8-1.2 2-1 3.2 1.2.1 2.3-.6 3-1.5zM18.9 13c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.8-2.1-1.6-.2-3.1 1-3.9 1-.8 0-2.1-.9-3.4-.9-1.8 0-3.4 1-4.3 2.6-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.9 3.4-.9s2 .9 3.4.8c1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.5-3-.1-.1-2.9-1.1-2.9-4.2z" transform="translate(0, 0.8) scale(0.92)" transform-origin="12 12"/></svg>'
  };

  function appMarkHTML(appId, size = '') {
    const svg = BRAND_SVGS[appId] || BRAND_SVGS.claude;
    const cls = `app-mark ${size ? `is-${size}` : ''} ${appId === 'apple' ? 'is-dark' : ''}`;
    return `<span class="${cls}" aria-hidden="true">${svg}</span>`;
  }

  function memberById(id) {
    return state.members.find((m) => m.id === id) || state.members[0];
  }

  function currentAccount() {
    return memberById(state.currentAccountId);
  }

  function avatarHTML(member, small = false) {
    if (!member) return '';
    const cls = `avatar ${small ? 'is-sm' : ''}`;
    if (member.avatar) return `<span class="${cls}" style="background:${member.color};"><img src="${member.avatar}" alt="${esc(member.name)}"></span>`;
    return `<span class="${cls}" style="background:${member.color};">${esc(member.initials)}</span>`;
  }

  function finishName(fin) {
    if (fin === 'silver') return t('finishSilver');
    if (fin === 'sky') return t('finishSky');
    if (fin === 'midnight') return t('finishMidnight');
    return t('finishStarlight');
  }

  function finishPhoto(fin) {
    if (fin === 'silver') return 'assets/hero-silver.webp';
    if (fin === 'sky') return 'assets/hero-sky.webp';
    if (fin === 'midnight') return 'assets/hero-midnight.webp';
    return 'assets/hero-starlight.webp';
  }

  function isCapturingOff() {
    if (state.audioMode === 'r1') return state.r1HardCut;
    return state.micMuted;
  }

  function playClickSound(muted = false) {
    if (!state.soundEnabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(muted ? 210 : 520, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(muted ? 90 : 760, audioCtx.currentTime + 0.055);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.065);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.07);
    } catch (_) {}
  }

  function showToast(msg) {
    const el = $('#toast-pill');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function pendingDraftCount() {
    return state.moments.reduce((sum, m) => {
      if (m.visibility === 'private') return sum;
      return sum + m.drafts.filter((d) => d.status === 'pending').length;
    }, 0);
  }

  function connectedAiCount() {
    return state.dispatch.ai.clients.filter((c) => c.connected).length;
  }

  /* =====================================================================
   * GLOBAL CHROME: MENU BAR, SIDEBAR NAV, AUDIO SOURCE CARD, ACCOUNT SWITCHER
   * ===================================================================== */
  function syncChrome() {
    if (window.RuttaI18n) window.RuttaI18n.applyDom(state.lang);

    $('#desktop-stage')?.classList.toggle('is-zoomed', state.windowZoomed);
    $$('.lang-link').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === state.lang));

    // Menu bar status
    const off = isCapturingOff();
    const isR1 = state.audioMode === 'r1';
    const mbLed = $('#mb-led');
    const mbpLed = $('#mbp-led');
    const ledCls = off ? 'led-dot is-orange' : 'led-dot is-ready';
    if (mbLed) mbLed.className = ledCls;
    if (mbpLed) mbpLed.className = ledCls;

    const mbTxt = $('#mb-status-text');
    if (mbTxt) {
      if (isR1) {
        mbTxt.textContent = off
          ? L('R1 · 橙标断电', 'R1 · Orange Off')
          : L(`${finishName(state.r1Finish)} R1 · 就绪`, `${finishName(state.r1Finish)} R1 · Ready`);
      } else {
        mbTxt.textContent = off
          ? L('Mac 麦 · 已静音', 'Mac Mic · Muted')
          : L('Mac 麦 · 就绪', 'Mac Mic · Ready');
      }
    }

    const srcName = $('#mbp-source-name');
    const srcSub = $('#mbp-source-sub');
    const muteLbl = $('#mbp-mute-label');
    if (srcName) srcName.textContent = isR1 ? `${finishName(state.r1Finish)} Rutta Bar R1` : t('audioSourceMac');
    if (srcSub) srcSub.textContent = off ? t('mbpMicMuted') : t('mbpMicReady');
    if (muteLbl) muteLbl.textContent = isR1 ? t('mbpR1CutBtn') : t('mbpMuteBtn');

    // Primary 3-Tab Sidebar Nav
    const pending = pendingDraftCount();
    const aiCnt = connectedAiCount();
    const navItems = [
      {
        id: 'today',
        icon: ICONS.today,
        label: t('navToday'),
        badge: pending > 0
          ? `<span class="nav-badge is-pending">${pending}</span>`
          : `<span class="nav-badge is-live">✓</span>`
      },
      {
        id: 'agent',
        icon: ICONS.agent,
        label: t('navAgent'),
        badge: `<span class="nav-badge is-live"><i class="led-dot is-ready" style="width:5px;height:5px;box-shadow:none;"></i>MCP</span>`
      },
      {
        id: 'dispatch',
        icon: ICONS.dispatch,
        label: t('navDispatch'),
        badge: `<span class="nav-badge">${aiCnt + 6}</span>`
      }
    ];

    const navEl = $('#rail-nav');
    if (navEl) {
      navEl.innerHTML = navItems.map((it) => `
        <button type="button" class="nav-item ${state.activeTab === it.id ? 'is-active' : ''}" data-nav-tab="${it.id}">
          ${it.icon}
          <span>${esc(it.label)}</span>
          ${it.badge}
        </button>
      `).join('');
      $$('[data-nav-tab]', navEl).forEach((b) => b.addEventListener('click', () => {
        state.activeTab = b.dataset.navTab;
        renderAll();
      }));
    }

    // Sidebar Audio Source Card (Standalone Mac Mic vs Optional R1 Hardware)
    const audioBox = $('#sb-audio-card');
    if (audioBox) {
      const r1Img = state.r1HardCut ? 'assets/switch-photo-mute.webp' : finishPhoto(state.r1Finish);
      audioBox.innerHTML = `
        <div class="sb-audio-card" id="sb-audio-open-trigger" role="button" tabindex="0">
          <div class="sb-audio-top">
            <span class="sb-audio-name">
              <span class="led-dot ${off ? 'is-orange' : 'is-ready'}"></span>
              <span>${isR1 ? `${esc(finishName(state.r1Finish))} R1` : esc(t('audioSourceMac'))}</span>
            </span>
            <span class="micro-vu ${off ? 'is-muted' : ''}" data-micro-vu><span></span><span></span><span></span><span></span></span>
          </div>
          ${isR1 ? `<div class="sb-audio-r1-thumb"><img src="${r1Img}" alt="Rutta Bar R1"></div>` : ''}
          <div class="sb-audio-sub">
            ${isR1
              ? (state.r1HardCut
                ? L('物理开关已断开麦克风电路', 'Mechanical switch opened mic circuit')
                : L('32 mm USB-C · 合盖接屏照常在线', '32 mm USB-C · Ready in clamshell'))
              : (state.micMuted
                ? L('软件已静音 · 点击可恢复', 'Mic muted · click to resume')
                : L('免硬件直接运行 · 原声留本机 Mac', 'No hardware needed · Audio stays on Mac'))}
          </div>
          <div class="sb-audio-foot">
            <button type="button" class="sb-audio-switch-link" id="btn-quick-toggle-hw">
              ${isR1 ? L('切回 Mac 本机麦', 'Use Mac Mic') : L('体验 R1 硬件', 'Try R1 (32mm)')}
            </button>
            <button type="button" class="sb-audio-switch-link" id="btn-quick-mute">
              ${off ? L('恢复', 'Unmute') : (isR1 ? L('橙标断电', 'Hard Cut') : L('静音', 'Mute'))}
            </button>
          </div>
        </div>
      `;

      $('#sb-audio-open-trigger', audioBox)?.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        openSettings('audio');
      });
      $('#btn-quick-toggle-hw', audioBox)?.addEventListener('click', () => {
        state.audioMode = state.audioMode === 'mac' ? 'r1' : 'mac';
        playClickSound(false);
        renderAll();
        showToast(state.audioMode === 'r1'
          ? L('已切换至 Rutta Bar R1（32mm 可选硬件预览 · 支持合盖使用）', 'Switched to optional Rutta Bar R1 preview (32 mm · clamshell ready)')
          : L('已切回独立 Mac 软件模式（使用 Mac 本机麦克风）', 'Switched to standalone Mac Built-in Mic mode'));
      });
      $('#btn-quick-mute', audioBox)?.addEventListener('click', () => toggleMuteOrHardCut());
    }

    // Bottom Persona Switcher
    const me = currentAccount();
    $('#sb-acc-avatar').innerHTML = avatarHTML(me);
    $('#sb-acc-name').textContent = me.name;
    $('#sb-acc-role').textContent = `${pick(me.role)} · Northstar`;

    const menuItems = $('#account-menu-items');
    if (menuItems) {
      const personas = [memberById('leo'), memberById('maya')];
      menuItems.innerHTML = personas.map((p) => `
        <button type="button" class="acc-opt ${p.id === state.currentAccountId ? 'is-active' : ''}" data-pick-acc="${p.id}">
          ${avatarHTML(p, true)}
          <div style="min-width:0;flex:1;">
            <div style="font-size:12px;color:var(--ink);">${esc(p.name)}</div>
            <div style="font-size:10.5px;color:var(--ink-3);">${esc(pick(p.role))}${p.isAdmin ? L(' · 团队管理员', ' · Team Admin') : ''}</div>
          </div>
        </button>
      `).join('');
      $$('[data-pick-acc]', menuItems).forEach((b) => b.addEventListener('click', () => {
        state.currentAccountId = b.dataset.pickAcc;
        $('#account-menu').hidden = true;
        renderAll();
        showToast(L(`已切换体验角色：${currentAccount().name}`, `Switched persona to ${currentAccount().name}`));
      }));
    }
  }

  function toggleMuteOrHardCut() {
    if (state.audioMode === 'r1') {
      state.r1HardCut = !state.r1HardCut;
      playClickSound(state.r1HardCut);
      showToast(state.r1HardCut
        ? L('R1 橙色机械开关已断电 · 麦克风电路物理断开', 'R1 orange switch active — mic circuit physically disconnected')
        : L('R1 已恢复就绪 · 桌面指示灯常绿', 'R1 ready — visible desk indicator green'));
    } else {
      state.micMuted = !state.micMuted;
      playClickSound(state.micMuted);
      showToast(state.micMuted
        ? L('Mac 本机麦克风已静音', 'Mac Built-in Mic muted')
        : L('Mac 本机麦克风已恢复静默就绪', 'Mac Built-in Mic ready'));
    }
    renderAll();
    if (state.settingsOpen) renderSettingsDrawer();
  }

  /* =====================================================================
   * VIEW 1: TODAY — DAILY LOG FIRST & TAILORED DISPATCH DRAFTS
   * ===================================================================== */
  function renderTodayView(root) {
    const moment = state.moments.find((m) => m.id === state.selectedMomentId) || state.moments[0];
    if (!moment) return;
    state.selectedMomentId = moment.id;

    const pendingHere = moment.visibility === 'private'
      ? 0
      : moment.drafts.filter((d) => d.status === 'pending').length;
    const isTxOpen = state.expandedTranscriptId === moment.id;

    root.innerHTML = `
      <header class="view-header">
        <div class="vh-left">
          <div class="vh-eyebrow">${L('01 / 每日个人草稿先行 · DAILY LOG FIRST', '01 / DAILY LOG FIRST')}</div>
          <h1 class="vh-title">${L('今日草稿', 'Today')}<i class="orange-dot"></i></h1>
          <p class="vh-sub">${L('所有口头讨论先私密落入这里；扫一眼微调，确认后才发往你正在用的 App。', 'Everything lands here privately first. Glance, tweak, and dispatch to your stack in one click.')}</p>
        </div>
        <div class="vh-actions">
          <button type="button" class="btn-outline btn-sm ${state.simulateVisitor ? 'is-orange-active' : ''}" id="btn-sim-visitor">
            ${ICONS.shield}
            <span>${state.simulateVisitor ? L('正在模拟访客加入', 'Visitor Simulated') : L('模拟未注册访客', 'Simulate Visitor')}</span>
          </button>
          <button type="button" class="btn-outline btn-sm" id="btn-today-private-5m">
            ${ICONS.lock}
            <span>${L('近 5 分钟转私密', 'Make Last 5m Private')}</span>
          </button>
        </div>
      </header>

      <div class="today-split">
        <!-- Left Chronological Rail -->
        <aside class="moments-rail">
          <div class="rail-section-head">
            <span>${L('今日工位沟通', 'DESK CONVERSATIONS')}</span>
            <span>${state.moments.length}</span>
          </div>
          <div class="moment-list">
            ${state.moments.map((m) => {
              const pCount = m.visibility === 'private' ? 0 : m.drafts.filter((d) => d.status === 'pending').length;
              const statusHTML = m.visibility === 'private'
                ? `<span class="mr-status is-private">${L('仅本机私密', 'Local only')}</span>`
                : pCount > 0
                  ? `<span class="mr-status is-pending">${L(`${pCount} 份待确认`, `${pCount} to confirm`)}</span>`
                  : `<span class="mr-status is-done">${L('✓ 已分发', '✓ Dispatched')}</span>`;
              const names = m.participants.map((id) => memberById(id).name.split(' ')[0]).join(' · ');
              return `
                <button type="button" class="moment-row ${m.id === moment.id ? 'is-selected' : ''}" data-pick-moment="${m.id}">
                  <div class="mr-top">
                    <span class="mr-time">${esc(m.time)} · ${esc(m.duration)}</span>
                    ${statusHTML}
                  </div>
                  <div class="mr-title">${esc(pick(m.title))}</div>
                  <div class="mr-foot">
                    <span class="mr-avatars">${esc(names)}</span>
                    <span style="display:inline-flex;gap:3px;">${m.drafts.map((d) => appMarkHTML(d.appId, 'sm')).join('')}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
          <div class="rail-foot-action">
            <button type="button" class="rail-capture-btn" id="btn-capture-live">
              ${ICONS.plus}
              <span>${L('模拟一段新的 15 秒桌边对话', 'Simulate a 15s Desk Conversation')}</span>
            </button>
          </div>
        </aside>

        <!-- Right Editorial Canvas -->
        <section class="today-canvas">
          <div class="today-inner">
            ${state.simulateVisitor && moment.visitorNote ? `
              <div class="visitor-proof-banner">
                <div>
                  <strong>${L('访客隔离已触发 · ', 'Visitor Isolation Active · ')}</strong>
                  <span>${esc(pick(moment.visitorNote))}</span>
                </div>
                <button type="button" class="btn-ghost btn-sm" id="btn-clear-visitor">${L('结束模拟', 'Clear')}</button>
              </div>
            ` : ''}

            <!-- Editorial Moment Brief -->
            <article class="moment-brief-card">
              <div class="mb-meta-row">
                <span class="mb-scene">${esc(moment.time)} · ${esc(pick(moment.sceneTag))}</span>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${moment.participants.map((id) => {
                    const pm = memberById(id);
                    return `<span class="etag">${avatarHTML(pm, true)}<span>${esc(pm.name.split(' ')[0])}</span></span>`;
                  }).join('')}
                  ${state.simulateVisitor ? `<span class="etag is-orange">${L('访客 · 未注册（留本机）', 'Visitor · Local Only')}</span>` : ''}
                </div>
              </div>

              <h2 class="mb-title">${esc(pick(moment.title))}</h2>

              <div class="mb-summary-grid">
                <div class="mb-kv-row">
                  <span class="mb-kv-k">${L('拍板结论', 'Decision')}</span>
                  <div class="mb-kv-v">${esc(pick(moment.decision))}</div>
                </div>
                ${moment.rejectedReason ? `
                  <div class="mb-kv-row">
                    <span class="mb-kv-k">${L('否决理由', 'Why Not B')}</span>
                    <div class="mb-kv-v is-rejected">${esc(pick(moment.rejectedReason))}</div>
                  </div>
                ` : ''}
              </div>

              ${isTxOpen ? `
                <div class="tx-drawer">
                  ${moment.transcript.map((tr) => {
                    const spk = memberById(tr.speakerId);
                    return `
                      <div class="tx-line">
                        <span class="tx-ts">${esc(tr.ts)}</span>
                        <span class="tx-spk">${esc(spk.name.split(' ')[0])}</span>
                        <span>${esc(pick(tr))}</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : ''}

              <div class="mb-foot-bar">
                <span class="mb-local-trust">
                  ${ICONS.shield}
                  <span>${L('原声仅存你本机 Mac · 管理者不可听', 'Raw audio stays on your Mac · Never shared with Admins')}</span>
                </span>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button type="button" class="btn-ghost btn-sm" id="btn-toggle-tx">
                    ${isTxOpen ? L('收起原话', 'Hide Transcript') : L(`查看原话 (${moment.transcript.length})`, `Transcript (${moment.transcript.length})`)}
                  </button>
                  <button type="button" class="btn-ghost btn-sm" id="btn-toggle-moment-priv">
                    ${moment.visibility === 'private' ? L('恢复为待分发草稿', 'Restore Drafts') : L('转为仅自己私密', 'Keep Private')}
                  </button>
                </div>
              </div>
            </article>

            <!-- Tailored App Dispatch Drafts -->
            ${moment.visibility === 'private' && moment.id !== 'mom-solo-spark' ? `
              <div class="editorial-panel" style="align-items:flex-start;background:var(--bg-ivory);border-style:dashed;">
                <span class="etag is-lock">${ICONS.lock} ${L('已设为仅自己私密', 'Strictly Private on This Mac')}</span>
                <div style="font-size:13.5px;font-weight:600;color:var(--ink);">${L('所有团队草稿已暂停，绝不发往任何外部工具', 'All team drafts paused — nothing will be sent externally')}</div>
                <p style="font-size:12px;color:var(--ink-2);">${L('这条记录只保存在你本人电脑上，团队共享库和管理员均看不到。', 'Stored only on your Mac. Invisible to team apps and Workspace Admins.')}</p>
              </div>
            ` : `
              <div class="drafts-header">
                <span class="drafts-kicker">${L(`按目标 App 定制的分发草稿 (${moment.drafts.length})`, `TAILORED DISPATCH DRAFTS (${moment.drafts.length})`)}</span>
                ${pendingHere > 0 && !state.simulateVisitor ? `
                  <button type="button" class="btn-pill btn-sm" id="btn-confirm-all-drafts">
                    ${ICONS.check}
                    <span>${L(`一键确认并分发全部 (${pendingHere})`, `Confirm & Dispatch All (${pendingHere})`)}</span>
                  </button>
                ` : state.simulateVisitor && pendingHere > 0 ? `
                  <span class="etag is-orange">${ICONS.lock} ${L('含未注册访客 · 团队分发已保护暂停', 'Visitor present · Team dispatch held')}</span>
                ` : `
                  <span class="etag is-sage">${ICONS.check} ${L('本段所有分发已处理完成', 'All destinations handled')}</span>
                `}
              </div>

              <div class="drafts-stack">
                ${moment.drafts.map((d) => renderDraftCardHTML(moment, d)).join('')}
              </div>
            `}
          </div>
        </section>
      </div>
    `;

    // Wire events
    $$('[data-pick-moment]', root).forEach((b) => b.addEventListener('click', () => {
      state.selectedMomentId = b.dataset.pickMoment;
      state.expandedTranscriptId = null;
      renderView();
    }));

    $('#btn-sim-visitor', root)?.addEventListener('click', () => {
      state.simulateVisitor = !state.simulateVisitor;
      renderView();
      showToast(state.simulateVisitor
        ? L('已模拟未注册访客加入：访客声音留本机，团队草稿自动保护暂停', 'Visitor simulated: unenrolled speech stays on Mac; team dispatch paused')
        : L('已结束访客模拟，恢复正常草稿分发', 'Visitor simulation cleared'));
    });
    $('#btn-clear-visitor', root)?.addEventListener('click', () => { state.simulateVisitor = false; renderView(); });

    $('#btn-today-private-5m', root)?.addEventListener('click', () => makeCurrentMomentPrivate());
    $('#btn-toggle-tx', root)?.addEventListener('click', () => {
      state.expandedTranscriptId = isTxOpen ? null : moment.id;
      renderView();
    });
    $('#btn-toggle-moment-priv', root)?.addEventListener('click', () => {
      moment.visibility = moment.visibility === 'private' ? 'draft' : 'private';
      renderAll();
      showToast(moment.visibility === 'private'
        ? L('已设为仅自己私密，停止向外部工具分发', 'Marked private — kept strictly on your Mac')
        : L('已恢复为可确认分发草稿', 'Restored to confirmable drafts'));
    });

    $('#btn-confirm-all-drafts', root)?.addEventListener('click', () => {
      let count = 0;
      moment.drafts.forEach((d) => {
        if (d.status === 'pending') { d.status = 'sent'; count += 1; }
      });
      playClickSound(false);
      renderAll();
      showToast(L(`已确认并分发 ${count} 项至对应 App`, `Dispatched ${count} items to your stack`));
    });

    $$('[data-confirm-draft]', root).forEach((b) => b.addEventListener('click', () => {
      const dr = moment.drafts.find((x) => x.id === b.dataset.confirmDraft);
      if (!dr) return;
      dr.status = 'sent';
      playClickSound(false);
      renderAll();
      showToast(pick(dr.sentLabel));
    }));

    $$('[data-undo-draft]', root).forEach((b) => b.addEventListener('click', () => {
      const dr = moment.drafts.find((x) => x.id === b.dataset.undoDraft);
      if (!dr) return;
      dr.status = 'pending';
      renderAll();
      showToast(L('已撤回至待确认草稿', 'Moved back to pending draft'));
    }));

    $$('[data-preview-app]', root).forEach((b) => b.addEventListener('click', () => {
      openLivePreview(b.dataset.previewApp, b.dataset.previewRoute || null);
    }));

    $('#btn-capture-live', root)?.addEventListener('click', () => simulateNewDeskMoment());
  }

  function renderDraftCardHTML(moment, d) {
    const isSent = d.status === 'sent';
    const visitorBlocked = state.simulateVisitor && d.archetype !== 'ai-mcp' && d.archetype !== 'local-private';
    const archCls = d.archetype === 'ai-mcp' ? 'is-ai-mcp' : d.archetype === 'local-private' ? 'is-local-private' : '';

    const diffHTML = d.diffBefore && d.diffAfter ? `
      <div class="dc-diff-strip">
        <span class="dc-diff-old">${esc(d.diffBefore)}</span>
        <span>→</span>
        <span class="dc-diff-new">${esc(d.diffAfter)}</span>
      </div>
    ` : '';

    const linesHTML = Array.isArray(d.lines) ? `
      <div class="dc-3lines">
        ${d.lines.map((ln) => `<div>${esc(pick(ln))}</div>`).join('')}
      </div>
    ` : '';

    const fieldsHTML = Array.isArray(d.fields) ? `
      <div class="dc-fields">
        ${d.fields.map((f) => `
          <div class="dc-field-row">
            <span class="dc-field-k">${esc(pick(f.k))}</span>
            <span class="dc-field-v">${esc(pick(f.v))}</span>
          </div>
        `).join('')}
      </div>
    ` : '';

    return `
      <article class="draft-card ${isSent ? 'is-sent' : ''} ${archCls}">
        <div class="dc-top">
          <div class="dc-id">
            ${appMarkHTML(d.appId)}
            <div>
              <div class="dc-eyebrow">${esc(pick(d.eyebrow))}</div>
              <div class="dc-target">${esc(pick(d.target))}</div>
            </div>
          </div>
          <span class="etag ${d.archetype.startsWith('sales') ? 'is-orange' : 'is-lock'}">
            ${ICONS.lock}
            <span>${esc(pick(d.guardrail))}</span>
          </span>
        </div>

        <div class="dc-headline">${esc(pick(d.headline))}</div>
        ${diffHTML}
        ${linesHTML}
        ${fieldsHTML}

        <div class="dc-actions">
          <div class="dc-left-acts">
            <button type="button" class="btn-ghost btn-sm" data-preview-app="${esc(d.appId)}" data-preview-route="${esc(d.previewRoute || '')}">
              ${ICONS.play}
              <span>${L('看原软件效果', 'Preview in App')}</span>
            </button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${isSent ? `
              <span class="etag is-sage">${ICONS.check} ${esc(pick(d.sentLabel))}</span>
              ${d.archetype !== 'local-private' ? `<button type="button" class="btn-ghost btn-sm" data-undo-draft="${esc(d.id)}">${L('撤回', 'Undo')}</button>` : ''}
            ` : visitorBlocked ? `
              <span class="etag is-orange">${L('访客隔离中 · 暂不外发', 'Held · Visitor present')}</span>
            ` : `
              <button type="button" class="btn-pill btn-sm" data-confirm-draft="${esc(d.id)}">
                ${ICONS.check}
                <span>${esc(pick(d.cta))}</span>
              </button>
            `}
          </div>
        </div>
      </article>
    `;
  }

  function makeCurrentMomentPrivate() {
    const m = state.moments.find((x) => x.id === state.selectedMomentId) || state.moments[0];
    if (!m) return;
    m.visibility = 'private';
    renderAll();
    showToast(L('已将最近这段对话转为私密，未同步至任何团队 App', 'Last conversation marked private — stays strictly on your Mac'));
  }

  function simulateNewDeskMoment() {
    captureCounter += 1;
    const id = `mom-live-${captureCounter}`;
    const newMom = {
      id,
      time: '15:11',
      duration: '0:19',
      durationSec: 19,
      visibility: 'draft',
      sceneTag: { zh: '刚刚 · 免点开始捕获的桌边对话', en: 'Just now · Captured with 0 buttons pressed' },
      title: { zh: '优先打磨 Agent 上下文与差异化 App 分发', en: 'Prioritize Agent Context & Differentiated App Dispatch' },
      participants: ['leo', 'maya'],
      decision: {
        zh: '本周先按暖石白极简风格打磨独立 Mac 软件的「今日草稿 + Agent 上下文 + 4 类差异化 App 分发」，发给首批 8 位留资客户实测。',
        en: 'Ship the warm editorial standalone Mac app prototype (Today + Agent + 4 Dispatch archetypes) and share with our first 8 waitlist teams this week.'
      },
      rejectedReason: {
        zh: '否决把 7 个 App 做成一样的长开关列表——客户一眼看不出每个工具的真实价值和安全边界。',
        en: 'Rejected identical generic app toggle cards — users need to see each tool’s distinct mechanism and safety guardrail at a glance.'
      },
      visitorNote: {
        zh: '未注册访客声音留在 Mac 本机，不进入草稿',
        en: 'Unenrolled visitor speech stayed on Mac'
      },
      transcript: [
        { ts: '00:05', speakerId: 'leo', zh: '咱们把独立 Mac 软件收口到最干净的三栏：今日草稿、Agent 上下文、4 类差异化 App 分发。', en: 'Let’s distill the standalone Mac app into three calm tabs: Today drafts, Agent context, and 4 differentiated App Dispatch systems.' },
        { ts: '00:14', speakerId: 'maya', zh: '好，顺手挂进 Claude 和 Codex 上下文，再把任务更新到 Notion。', en: 'Love it — mount this to Claude & Codex context and queue the task update for Notion.' }
      ],
      drafts: [
        {
          id: `dr-live-ai-${captureCounter}`,
          appId: 'claude',
          archetype: 'ai-mcp',
          status: 'pending',
          eyebrow: { zh: 'MCP · 实时上下文挂载', en: 'MCP · LIVE CONTEXT MOUNT' },
          guardrail: { zh: '跨 Claude / Codex 复用', en: 'Shared across Claude & Codex' },
          target: { zh: 'R1 Product Core · 设计定调', en: 'R1 Product Core · Design Direction' },
          headline: { zh: '挂载最新三栏架构决定与否决理由', en: 'Mount 3-tab standalone architecture & rationale' },
          fields: [
            { k: { zh: '上下文摘要', en: 'Summary' }, v: { zh: '优先独立 Mac 软件体验，按 4 类 App 差异化表现分发机制。', en: 'Lead with standalone Mac app and 4 tailored app dispatch archetypes.' } }
          ],
          cta: { zh: '挂载到 AI 上下文', en: 'Mount to AI Context' },
          sentLabel: { zh: '已挂载至本机 MCP', en: 'Mounted to Local MCP' },
          previewRoute: 'rt-claude-project'
        },
        {
          id: `dr-live-notion-${captureCounter}`,
          appId: 'notion',
          archetype: 'docs-diff',
          status: 'pending',
          eyebrow: { zh: 'NOTION · 原位任务更新', en: 'NOTION · IN-PLACE TASK UPDATE' },
          guardrail: { zh: '0 重复行 · 确认后落库', en: '0 duplicates · Confirm before commit' },
          target: { zh: 'Northstar · Jan Beta Tasks', en: 'Northstar · Jan Beta Tasks' },
          headline: { zh: '向首批 8 位留资客户发出独立 Mac 试用版', en: 'Share Jan standalone Mac preview with first 8 waitlist teams' },
          diffBefore: 'Drafting',
          diffAfter: 'Ready for Beta',
          fields: [
            { k: { zh: '负责人', en: 'Assignee' }, v: { zh: 'Leo Park · 本周五前', en: 'Leo Park · Due Friday' } }
          ],
          cta: { zh: '确认写入 Notion', en: 'Commit to Notion' },
          sentLabel: { zh: '已写入 Notion 任务库', en: 'Committed to Notion' },
          previewRoute: 'rt-notion-roadmap'
        }
      ]
    };

    state.moments.unshift(newMom);
    state.selectedMomentId = id;
    playClickSound(false);
    renderAll();
    showToast(L('已捕获新的桌边对话并生成 2 份待确认草稿', 'Captured new desk conversation — 2 drafts ready to confirm'));
  }

  /* =====================================================================
   * VIEW 2: AGENT — ZERO-RETYPE MCP CONTEXT HUB & LOCAL ASK RUTTA
   * ===================================================================== */
  function renderAgentView(root) {
    const models = [
      { id: 'claude', name: 'Claude', hint: { zh: 'Project + MCP', en: 'Project + MCP' } },
      { id: 'codex', name: 'Codex', hint: { zh: '本机编码上下文', en: 'Coding Context' } },
      { id: 'openclaw', name: 'OpenClaw', hint: { zh: '本机 Agent 流', en: 'Local Agent Feed' } },
      { id: 'astra', name: 'GPT-6.3 Astra', hint: { zh: '换模型零搬运', en: 'Zero Re-type' } }
    ];
    const activeModel = models.find((m) => m.id === state.activeModelId) || models[0];
    const mountedItems = state.agentContextItems.filter((x) => x.mounted);
    const totalTokens = mountedItems.reduce((s, x) => s + x.tokens, 0);

    const mcpPayload = JSON.stringify({
      source: state.feed.mcpUri,
      client: activeModel.name,
      audioPolicy: 'raw_audio_local_mac_only',
      mountedItems: mountedItems.map((it) => ({
        time: it.time,
        title: pick(it.title),
        decision: pick(it.decision),
        rejectedAlternative: pick(it.rejected)
      }))
    }, null, 2);

    const presets = [
      {
        zh: '当初为什么否决给 Acme 推年度合同？',
        en: 'Why did we rule out pitching an annual contract to Acme?'
      },
      {
        zh: '固件上线改到哪天了？远程同事知道吗？',
        en: 'When did firmware launch shift to, and was Chloe notified?'
      },
      {
        zh: '声学门禁为什么选 0.86 不选 0.78？',
        en: 'Why did we lock the keyboard gate at 0.86 instead of 0.78?'
      }
    ];

    root.innerHTML = `
      <header class="view-header">
        <div class="vh-left">
          <div class="vh-eyebrow">${L('02 / 本机上下文挂载与回溯 · MCP & AGENT', '02 / SPOKEN CONTEXT FOR AGENTS')}</div>
          <h1 class="vh-title">Agent<i class="orange-dot"></i></h1>
          <p class="vh-sub">${L('把桌边聊完的决策过程与否决理由直接挂给 Claude、Codex、OpenClaw 或任何新模型，告别重复打字喂背景。', 'Mount your desk decisions and rejected alternatives live to Claude, Codex, OpenClaw, or any new model — zero re-typing.')}</p>
        </div>
        <div class="vh-actions">
          <button type="button" class="btn-outline btn-sm" id="btn-agent-feed">${L('订阅我的语音资产', 'Voice Asset Feed')}</button>
          <button type="button" class="btn-pill btn-sm" id="btn-agent-pair">${L('让 AI 自动接入', 'AI Auto-Connect')}</button>
        </div>
      </header>

      <div class="scroll-y">
        <div class="agent-wrap">
          <!-- Left: Zero-Retype Mounted Context Hub -->
          <section class="editorial-panel">
            <div class="ep-head">
              <div>
                <div class="ep-eyebrow">${L('MCP 实时挂载 · 跨模型零搬运', 'LIVE MCP MOUNT · ZERO MODEL LOCK-IN')}</div>
                <h2 class="ep-title">${L('正在喂给 AI 的口头上下文', 'Mounted Spoken Context')}</h2>
                <p class="ep-sub">${L('点击切换任意模型，直接读取同一份本机讨论背景（约 ' + totalTokens + ' tokens · 12 ms）。', 'Switch models anytime — every client reads the exact same local context (~' + totalTokens + ' tokens · 12 ms).')}</p>
              </div>
              <div class="seg-group">
                <button type="button" class="seg-btn ${state.contextViewMode === 'card' ? 'is-active' : ''}" data-ctx-mode="card">${L('卡片', 'Cards')}</button>
                <button type="button" class="seg-btn ${state.contextViewMode === 'json' ? 'is-active' : ''}" data-ctx-mode="json">MCP JSON</button>
              </div>
            </div>

            <div class="model-switcher">
              ${models.map((m) => `
                <button type="button" class="model-chip ${m.id === activeModel.id ? 'is-active' : ''}" data-pick-model="${m.id}">
                  <div class="mc-name">
                    <span>${esc(m.name)}</span>
                    <i class="led-dot is-ready" style="width:5px;height:5px;box-shadow:none;"></i>
                  </div>
                  <span class="mc-hint">${esc(pick(m.hint))}</span>
                </button>
              `).join('')}
            </div>

            <div class="model-zero-retype-bar">
              <span>${L(`已对 ${activeModel.name} 开放 ${mountedItems.length} 条决策记忆（含否决理由）· 切换模型无需重敲背景`, `${mountedItems.length} decision memories live for ${activeModel.name} (including rejected options) — 0 words re-typed`)}</span>
              <span style="font-family:var(--mono);font-size:10.5px;flex-shrink:0;">12 ms</span>
            </div>

            ${state.contextViewMode === 'json' ? `
              <pre class="mcp-json-pre">${esc(mcpPayload)}</pre>
            ` : `
              <div class="ctx-item-list">
                ${state.agentContextItems.map((it) => `
                  <div class="ctx-item ${it.mounted ? '' : 'is-unmounted'}">
                    <div class="ctx-item-top">
                      <span class="ctx-item-title">${esc(pick(it.title))}</span>
                      <button type="button" class="switch" data-toggle-ctx="${it.id}" role="switch" aria-checked="${it.mounted}"></button>
                    </div>
                    <div class="ctx-item-body">${esc(pick(it.decision))}</div>
                    <div class="ctx-item-rej">${esc(pick(it.rejected))}</div>
                  </div>
                `).join('')}
              </div>
            `}

            <div class="agent-actions-bar">
              <span style="font-size:11px;color:var(--ink-3);display:inline-flex;align-items:center;gap:5px;">
                ${ICONS.shield}
                <span>${L('绝不用于训练任何外部模型 · 仅开放文字上下文', 'Never trains AI models · Structured text only')}</span>
              </span>
              <button type="button" class="btn-outline btn-sm" id="btn-copy-mcp-brief">
                ${L(`复制给 ${activeModel.name}`, `Copy for ${activeModel.name}`)}
              </button>
            </div>
          </section>

          <!-- Right: Calm Local Decision Q&A (Ask Rutta) -->
          <section class="editorial-panel">
            <div class="ep-head">
              <div>
                <div class="ep-eyebrow">${L('ASK RUTTA · 本机决策回溯', 'ASK RUTTA · LOCAL RECALL')}</div>
                <h2 class="ep-title">${L('3 秒查清「当初为何这么定」', 'Recall Any Past Decision')}</h2>
                <p class="ep-sub">${L('无需翻聊天记录或打扰同事——直接问，每条回答都附带原话时间点溯源。', 'Ask naturally — every answer cites the exact desk conversation and why alternatives were dropped.')}</p>
              </div>
            </div>

            <div class="ask-thread" id="ask-thread-box">
              ${state.askThread.map((turn) => `
                <div class="ask-msg-q">${esc(pick(turn.q))}</div>
                <div class="ask-msg-a">
                  <div class="ask-a-text">${esc(pick(turn.a))}</div>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;">
                    ${(turn.citations || []).map((c) => `
                      <button type="button" class="ask-cite-btn" data-jump-moment="${esc(c.momentId)}">
                        <span>↗</span>
                        <span>${esc(pick(c.label))}</span>
                      </button>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="ask-presets">
              ${presets.map((pr, idx) => `
                <button type="button" class="ask-preset-chip" data-ask-preset="${idx}">${esc(pick(pr))}</button>
              `).join('')}
            </div>

            <form class="ask-input-bar" id="ask-form">
              <input type="text" id="ask-input" value="${esc(state.askInput)}" placeholder="${L('问一句：为什么没选方案 B / 上周拍板了什么…', 'Ask: Why did we reject Option B, or what did we agree on…')}">
              <button type="submit" class="btn-pill btn-sm">${L('提问', 'Ask')}</button>
            </form>
          </section>
        </div>
      </div>
    `;

    $('#btn-agent-pair', root)?.addEventListener('click', () => openPairModal());
    $('#btn-agent-feed', root)?.addEventListener('click', () => openFeedModal());

    $$('[data-pick-model]', root).forEach((b) => b.addEventListener('click', () => {
      state.activeModelId = b.dataset.pickModel;
      renderView();
      const nm = models.find((x) => x.id === state.activeModelId)?.name || '';
      showToast(L(`已切换至 ${nm}：直接读取同一份本机上下文，零重复搬运`, `Switched to ${nm} — reading the exact same mounted context`));
    }));

    $$('[data-ctx-mode]', root).forEach((b) => b.addEventListener('click', () => {
      state.contextViewMode = b.dataset.ctxMode;
      renderView();
    }));

    $$('[data-toggle-ctx]', root).forEach((b) => b.addEventListener('click', () => {
      const it = state.agentContextItems.find((x) => x.id === b.dataset.toggleCtx);
      if (!it) return;
      it.mounted = !it.mounted;
      renderView();
    }));

    $('#btn-copy-mcp-brief', root)?.addEventListener('click', () => {
      const txt = mountedItems.map((it) => `- ${pick(it.title)}\n  Decision: ${pick(it.decision)}\n  Why not B: ${pick(it.rejected)}`).join('\n');
      navigator.clipboard?.writeText(txt).catch(() => {});
      showToast(L(`已复制上下文摘要，直接粘贴给 ${activeModel.name} 即可续聊`, `Copied context brief for ${activeModel.name}`));
    });

    $$('[data-jump-moment]', root).forEach((b) => b.addEventListener('click', () => {
      state.selectedMomentId = b.dataset.jumpMoment;
      state.activeTab = 'today';
      renderAll();
    }));

    $$('[data-ask-preset]', root).forEach((b) => b.addEventListener('click', () => {
      const pr = presets[Number(b.dataset.askPreset)];
      if (pr) submitAskQuestion(pick(pr));
    }));

    $('#ask-form', root)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('#ask-input', root)?.value.trim();
      if (!val) return;
      state.askInput = '';
      submitAskQuestion(val);
    });
  }

  function submitAskQuestion(qText) {
    const low = qText.toLowerCase();
    let reply;
    if (low.includes('0.86') || low.includes('0.78') || low.includes('声学') || low.includes('门禁') || low.includes('gate') || low.includes('acoustic')) {
      reply = {
        a: {
          zh: '今天 11:15 研发桌边评审中，Sam 实测 0.78 灵敏度档在两位访客路过工位时出现了误触发亮灯；调到 0.86 后连续 24 小时挂机零误触发。因此 Leo 拍板锁定 0.86 合入 v1.4.2，Linear R1-108 已结单。',
          en: 'At today’s 11:15 desk review, Sam saw 0.78 trigger false LED wake-ups when two visitors walked past. At 0.86 it ran 24 hours with 0% false triggers, so Leo locked 0.86 for v1.4.2 and closed Linear R1-108.'
        },
        citations: [{ momentId: 'mom-acoustics', label: { zh: '今天 11:15 · 声学门禁评审（Leo, Sam）', en: 'Today 11:15 · Acoustic Gate Review (Leo, Sam)' } }]
      };
    } else if (low.includes('上线') || low.includes('dec') || low.includes('chloe') || low.includes('固件') || low.includes('firmware') || low.includes('launch') || low.includes('roadmap')) {
      reply = {
        a: {
          zh: '今天 14:20 Maya 与 Leo 在工位对齐：为留足硬件小批压测缓冲，R1 固件上线日已从 Dec 3 顺延至 Dec 10，1 月先放免费独立 Mac 软件试用。已准备好 3 行结论草稿同步至 #product 并单独提醒远程的 Chloe。',
          en: 'At 14:20 Maya and Leo shifted firmware launch from Dec 3 to Dec 10 for pilot QA buffer while opening the free standalone Mac app trial in January. A 3-line brief is queued for #product to notify Chloe.'
        },
        citations: [{ momentId: 'mom-roadmap-pivot', label: { zh: '今天 14:20 · 产品与排期对齐（Maya, Leo）', en: 'Today 14:20 · Product & Roadmap Sync (Maya, Leo)' } }]
      };
    } else {
      reply = {
        a: {
          zh: '综合今天 3 段已归档的工位讨论：① Acme 试点主推「原声留本机 + 3 个月试点」（否决年度折扣）；② 1 月先放免费独立 Mac 软件，固件压测顺延至 Dec 10；③ 声学门禁锁定 0.86。你可以直接点击下方来源跳回对应草稿。',
          en: 'Across today’s 3 desk conversations: (1) Pitch Acme a 3-month local-Mac security pilot instead of an annual discount; (2) Launch standalone Mac trial in Jan & move firmware to Dec 10; (3) Lock acoustic gate at 0.86.'
        },
        citations: [
          { momentId: 'mom-acme-debrief', label: { zh: '今天 15:04 · Acme 桌边复盘', en: 'Today 15:04 · Acme Debrief' } },
          { momentId: 'mom-roadmap-pivot', label: { zh: '今天 14:20 · 排期改期', en: 'Today 14:20 · Roadmap Pivot' } }
        ]
      };
    }

    state.askThread.push({
      id: `qa-${Date.now()}`,
      q: { zh: qText, en: qText },
      a: reply.a,
      citations: reply.citations
    });
    renderView();
    setTimeout(() => {
      const box = $('#ask-thread-box');
      if (box) box.scrollTop = box.scrollHeight;
    }, 30);
  }

  /* =====================================================================
   * VIEW 3: DISPATCH — 4 DIFFERENTIATED APP DISTRIBUTION SYSTEMS
   * (Each system looks and works differently — ZERO identical generic cards!)
   * ===================================================================== */
  function renderDispatchView(root) {
    const f = state.dispatchFilter;
    const dAi = state.dispatch.ai;
    const dDocs = state.dispatch.docs;
    const dSales = state.dispatch.sales;
    const dChat = state.dispatch.chat;

    const show = (cat) => f === 'all' || f === cat;

    root.innerHTML = `
      <header class="view-header">
        <div class="vh-left">
          <div class="vh-eyebrow">${L('03 / 按工具物种定制的分发架构 · AMBIENT DISPATCH', '03 / DIFFERENTIATED APP DISPATCH')}</div>
          <h1 class="vh-title">${L('App 分发', 'Dispatch')}<i class="orange-dot"></i></h1>
          <p class="vh-sub">${L('不把所有软件做成雷同开关——AI 工具走上下文挂载，文档看板走原位更新，业务线配硬安全护栏，群聊只发 3 行共识。', 'Every tool works differently. Live context mounting for AI, in-place diffs for docs, hard guardrails for sales, and 3-line briefs for team chat.')}</p>
        </div>
        <div class="vh-actions">
          <div class="seg-group">
            ${[
              { id: 'all', zh: '全部 4 类', en: 'All 4' },
              { id: 'ai', zh: 'AI 与 Agent', en: 'AI & Agents' },
              { id: 'docs', zh: '文档与任务', en: 'Docs & Tasks' },
              { id: 'sales', zh: '销售与邮件', en: 'Sales & Mail' },
              { id: 'chat', zh: '群聊与本机', en: 'Chat & Local' }
            ].map((tab) => `
              <button type="button" class="seg-btn ${f === tab.id ? 'is-active' : ''}" data-disp-filter="${tab.id}">${L(tab.zh, tab.en)}</button>
            `).join('')}
          </div>
        </div>
      </header>

      <div class="scroll-y">
        <div class="dispatch-wrap">

          ${show('ai') ? `
            <!-- ARCHETYPE 01: AI & AGENTS — LIVE CONTEXT MOUNT (MCP) -->
            <section class="dispatch-band">
              <div class="db-head">
                <div>
                  <div class="db-num"><span>01 / AI & AGENTS</span><span class="etag is-sage">MCP · ${L('实时上下文挂载', 'Live Context Mount')}</span></div>
                  <h2 class="db-title">${L('挂载为可读上下文，而非刷屏通知', 'Mounted as Live Memory, Not Push Alerts')}</h2>
                  <p class="db-desc">${L('聊完打开 Claude、Codex、OpenClaw 或任意新模型直接继续干活，连同「为何否决方案 B」一并读懂。', 'Resume straight inside Claude, Codex, OpenClaw, or any new model with full decision rationale attached.')}</p>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn-outline btn-sm" id="btn-disp-feed">${L('订阅语音资产', 'Voice Asset Feed')}</button>
                  <button type="button" class="btn-pill btn-sm" id="btn-disp-pair">${L('让 AI 自动接入', 'AI Auto-Connect')}</button>
                </div>
              </div>
              <div class="db-body">
                <div class="arch-ai-grid">
                  <div class="ai-clients-grid">
                    ${dAi.clients.map((c) => `
                      <div class="ai-client-tile ${c.connected ? 'is-on' : ''}">
                        <div class="act-top">
                          <div class="act-id">
                            ${appMarkHTML(c.id)}
                            <strong>${esc(c.name)}</strong>
                          </div>
                          <button type="button" class="switch" data-toggle-ai="${c.id}" role="switch" aria-checked="${c.connected}"></button>
                        </div>
                        <div class="act-sub">${esc(pick(c.sub))}</div>
                        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:4px;">
                          <span style="font-size:10.5px;color:${c.connected ? 'var(--sage)' : 'var(--ink-3)'};font-weight:560;">
                            ${c.connected ? L('已挂载本机 MCP', 'MCP Mounted') : L('点击开启挂载', 'Disconnected')}
                          </span>
                          <button type="button" class="btn-ghost btn-sm" style="height:22px;padding:0 6px;" data-preview-app="${c.id === 'codex' || c.id === 'cursor' ? 'cursor' : 'claude'}" data-preview-route="${c.id === 'openclaw' ? 'rt-claude-mcp' : c.id === 'codex' ? 'rt-cursor-mcp' : 'rt-claude-project'}">${L('演示', 'Preview')}</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>

                  <div class="ai-layers-box">
                    <div class="sp-card-label">${L('开放给已连 AI 的上下文层', 'CONTEXT LAYERS EXPOSED TO AI')}</div>
                    <div class="ai-layer-row">
                      <div>
                        <strong>${L('拍板结论与待办', 'Decisions & Action Items')}</strong>
                        <small>${L('自动按项目归集，打开对话零铺垫', 'Grouped by project for instant resume')}</small>
                      </div>
                      <button type="button" class="switch" data-ai-layer="decisions" role="switch" aria-checked="${dAi.layers.decisions}"></button>
                    </div>
                    <div class="ai-layer-row">
                      <div>
                        <strong>${L('讨论过程与否决理由', 'Discussion Process & Rejected Options')}</strong>
                        <small>${L('让 AI 知道为什么毙掉方案 B，避免盲目踩坑', 'Stops AI from re-suggesting ideas you just killed')}</small>
                      </div>
                      <button type="button" class="switch" data-ai-layer="rationale" role="switch" aria-checked="${dAi.layers.rationale}"></button>
                    </div>
                    <div class="ai-layer-row">
                      <div>
                        <strong>${L('任意新对话 12 ms 反查原话', '12 ms On-Demand Local Quote Recall')}</strong>
                        <small>${L('仅查文字摘要，原始录音永不离本机 Mac', 'Queries text only — raw audio stays on Mac')}</small>
                      </div>
                      <button type="button" class="switch" data-ai-layer="localRecall" role="switch" aria-checked="${dAi.layers.localRecall}"></button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ` : ''}

          ${show('docs') ? `
            <!-- ARCHETYPE 02: WORKFLOWS & DOCS — IN-PLACE COMMIT (OPEN API) -->
            <section class="dispatch-band">
              <div class="db-head">
                <div>
                  <div class="db-num"><span>02 / WORKFLOWS & DOCS</span><span class="etag is-lock">Open API · ${L('确认后原位更新', 'Confirm-then-Commit')}</span></div>
                  <h2 class="db-title">${L('原地更新原有项目结构，绝不制造重复垃圾待办', 'In-Place Updates — Zero Duplicate Tasks')}</h2>
                  <p class="db-desc">${L('白天指屏评审与口头改期先落入「今日草稿」；你扫一眼点确认，直接改原排期行并写入决策理由。', 'Screen-pointing tweaks land in Today first. Confirm in 5 seconds to update existing roadmap rows and append decision rationale.')}</p>
                </div>
                <div class="seg-group">
                  <button type="button" class="seg-btn ${dDocs.cadence === 'confirm-first' ? 'is-active' : ''}" data-docs-cadence="confirm-first">${L('先入今日草稿确认（推荐）', 'Confirm in Today First')}</button>
                  <button type="button" class="seg-btn ${dDocs.cadence === 'auto-undo' ? 'is-active' : ''}" data-docs-cadence="auto-undo">${L('自动同步 · 5m 可撤回', 'Auto + 5m Undo')}</button>
                </div>
              </div>
              <div class="db-body">
                <div class="arch-docs-grid">
                  ${dDocs.apps.map((app) => `
                    <div class="doc-arch-card">
                      <div class="act-top">
                        <div class="act-id">
                          ${appMarkHTML(app.id)}
                          <div>
                            <strong style="display:block;font-size:13.5px;">${esc(app.name)}</strong>
                            <span style="font-size:11px;color:var(--ink-3);">${esc(pick(app.workspace))}</span>
                          </div>
                        </div>
                        <button type="button" class="switch" data-toggle-doc="${app.id}" role="switch" aria-checked="${app.connected}"></button>
                      </div>
                      <div class="doc-diff-demo">
                        <div style="font-weight:600;color:var(--ink);">${esc(pick(app.modeLabel))}</div>
                        ${app.id === 'notion' ? `
                          <div class="dc-diff-strip" style="padding:4px 9px;font-size:11px;">
                            <span>R1 Launch:</span>
                            <span class="dc-diff-old">Dec 3</span><span>→</span><span class="dc-diff-new">Dec 10</span>
                          </div>
                        ` : `
                          <div class="dc-diff-strip" style="padding:4px 9px;font-size:11px;">
                            <span>R1-108:</span>
                            <span class="dc-diff-old">In Progress</span><span>→</span><span class="dc-diff-new">Done</span>
                          </div>
                        `}
                        <div style="font-size:11px;color:var(--sage);display:inline-flex;align-items:center;gap:4px;">${ICONS.shield} ${esc(pick(app.guardrail))}</div>
                      </div>
                      <div style="display:flex;align-items:center;justify-content:space-between;">
                        <span class="etag">${dDocs.cadence === 'confirm-first' ? L('确认后落库', 'Confirms first') : L('5 分钟可撤回', '5m undo window')}</span>
                        <button type="button" class="btn-outline btn-sm" data-preview-app="${app.id === 'linear' ? 'cursor' : 'notion'}" data-preview-route="${esc(app.previewRoute)}">${ICONS.play} ${L('看原界面写入效果', 'Preview Live')}</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </section>
          ` : ''}

          ${show('sales') ? `
            <!-- ARCHETYPE 03: SALES & FOLLOW-UPS — GUARDRAILED 3-WAY POST-CALL HANDOFF -->
            <section class="dispatch-band">
              <div class="db-head">
                <div>
                  <div class="db-num"><span>03 / SALES & FOLLOW-UPS</span><span class="etag is-orange">${ICONS.lock} ${L('三重硬护栏 · 业务级安全', '3 Unbreakable Safety Rails')}</span></div>
                  <h2 class="db-title">${L('挂断 Zoom 后 40 秒桌边复盘，三路安全落位', '40s Post-Call Desk Debrief — 3-Way Guardrailed Handoff')}</h2>
                  <p class="db-desc">${L('补齐线上会议工具挂断即退的盲区：接住同事间说出的客户真顾虑与报价，同时用硬护栏防误改金额、防误发邮件。', 'Catches candid post-call insights after Zoom tools disconnect — with hard locks protecting deal amounts and outgoing emails.')}</p>
                </div>
              </div>
              <div class="db-body">
                <div class="sales-notice-bar">
                  <span style="display:inline-flex;align-items:center;gap:6px;">
                    ${ICONS.shield}
                    <span>${L('隐私边界：仅记录挂断后同一房间内已加入成员的桌边复盘，绝不录电话里的远程客户。', 'Privacy boundary: captures only enrolled teammates’ post-call desk debrief — never records remote callers.')}</span>
                  </span>
                </div>
                <div class="arch-sales-trio">
                  ${dSales.apps.map((app) => `
                    <div class="sales-col">
                      <div class="act-top">
                        <div class="act-id">
                          ${appMarkHTML(app.id)}
                          <div>
                            <strong style="display:block;font-size:13px;">${esc(app.name)}</strong>
                            <span style="font-size:11px;color:var(--ink-3);">${esc(pick(app.roleTitle))}</span>
                          </div>
                        </div>
                        <button type="button" class="switch" data-toggle-sales="${app.id}" role="switch" aria-checked="${app.connected}"></button>
                      </div>
                      <span class="sales-lock-row">${ICONS.lock} ${esc(pick(app.lockPill))}</span>
                      <div class="sales-sample-box">${esc(pick(app.sample))}</div>
                      <div style="display:flex;justify-content:flex-end;">
                        <button type="button" class="btn-ghost btn-sm" data-preview-app="${app.id === 'gcal' ? 'gmail' : app.id}" data-preview-route="${esc(app.previewRoute)}">${ICONS.play} ${L('看效果', 'Preview')}</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </section>
          ` : ''}

          ${show('chat') ? `
            <!-- ARCHETYPE 04: TEAM CHAT 3-LINE BROADCAST VS. 0MS LOCAL VAULT -->
            <section class="dispatch-band">
              <div class="db-head">
                <div>
                  <div class="db-num"><span>04 / TEAM CHAT & LOCAL VAULT</span><span class="etag">${L('公开同步 vs 纯本机私密', 'Team Sync vs. Local Only')}</span></div>
                  <h2 class="db-title">${L('团队群只发 3 行结论，独处想法 0 ms 留本机', '3-Line Team Consensus vs. 0 ms Local Private Notes')}</h2>
                  <p class="db-desc">${L('两类场景彻底物理分流：工位改期确认后通知缺席同事；个人自言自语永远不离开你的 Mac。', 'Clean separation: confirmed team pivots notify absent teammates concisely; solo thoughts never leave your Mac.')}</p>
                </div>
              </div>
              <div class="db-body">
                <div class="arch-chat-grid">
                  <div class="chat-broadcast-card">
                    <div class="act-top">
                      <div class="act-id">
                        ${appMarkHTML('slack')}
                        <div>
                          <strong style="display:block;font-size:13px;">Slack & WhatsApp</strong>
                          <span style="font-size:11px;color:var(--ink-3);">${esc(dChat.teamChat.channel)}</span>
                        </div>
                      </div>
                      <button type="button" class="switch" id="sw-disp-slack" role="switch" aria-checked="${dChat.teamChat.connected}"></button>
                    </div>
                    <div class="dc-3lines">
                      <div>${L('1. 变动：固件上线日 Dec 3 → Dec 10', '1. Change: Firmware launch Dec 3 → Dec 10')}</div>
                      <div>${L('2. 原因：预留小批压测缓冲', '2. Reason: Pilot hardware QA buffer')}</div>
                      <div>${L('3. 提醒：仅 @Chloe（缺席同事），绝不 @channel', '3. Notify: @Chloe (absent) only — zero @channel')}</div>
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <label style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--ink-2);cursor:pointer;">
                        <input type="checkbox" id="chk-whatsapp" ${dChat.teamChat.whatsappConnected ? 'checked' : ''}>
                        <span>${L('同时启用 WhatsApp 小团队群同步', 'Also sync to WhatsApp team group')}</span>
                      </label>
                      <button type="button" class="btn-outline btn-sm" data-preview-app="slack" data-preview-route="rt-slack-product">${ICONS.play} ${L('看 Slack 效果', 'Preview Slack')}</button>
                    </div>
                  </div>

                  <div class="local-vault-card">
                    <div class="act-top">
                      <div class="act-id">
                        ${appMarkHTML('apple')}
                        <div>
                          <strong style="display:block;font-size:13px;">Apple Notes & Reminders</strong>
                          <span style="font-size:11px;color:var(--sage);">${L('0 ms 纯本机直写 · 零云端', '0 ms Local Mac · Zero Cloud')}</span>
                        </div>
                      </div>
                      <button type="button" class="switch" id="sw-disp-apple" role="switch" aria-checked="${dChat.localVault.connected}"></button>
                    </div>
                    <p style="font-size:12px;color:var(--ink-2);line-height:1.58;flex:1;">
                      ${L('独自在工位随口说出的提醒事项与灵感，直接在 macOS 本地拆入「提醒事项」与「24h 灵感箱」，团队和管理员完全不可见。', 'Solo desk thoughts split natively on your Mac into timed macOS Reminders and a private Apple Notes inbox — invisible to team and Admins.')}
                    </p>
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                      <span class="etag is-lock">${ICONS.lock} ${L('仅本人本机', 'Personal Mac Only')}</span>
                      <button type="button" class="btn-ghost btn-sm" data-preview-app="apple" data-preview-route="rt-apple-rem">${ICONS.play} ${L('看效果', 'Preview')}</button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ` : ''}

          <!-- Subtle Expandable Custom Rule Composer -->
          <section class="custom-rule-strip">
            <div class="crs-top">
              <div>
                <strong style="font-size:13px;color:var(--ink);">${L('想按你的个人习惯加一条分发规则？', 'Need a custom dispatch habit?')}</strong>
                <div style="font-size:11.5px;color:var(--ink-3);">${L('内置 4 类分发已覆盖绝大多数工作；有特殊习惯，用一句话告诉 Rutta 即可。', 'Describe any special routing habit in plain words — it still lands in Today drafts first.')}</div>
              </div>
              <button type="button" class="btn-outline btn-sm" id="btn-toggle-custom-rule">
                ${state.customRuleOpen ? L('收起', 'Close') : L('+ 添加自定义规则', '+ Add Custom Rule')}
              </button>
            </div>
            ${state.customRuleOpen ? `
              <form class="ask-input-bar" id="custom-rule-form" style="margin-top:4px;">
                <input type="text" id="inp-custom-rule" value="${esc(state.customRuleInput)}" placeholder="${L('例如：聊到的客户吐槽别进待办，直接整理进 Notion「用户原声库」草稿', 'e.g. Route customer feedback into Notion Voice of Customer DB drafts instead of Tasks')}">
                <button type="submit" class="btn-pill btn-sm">${L('添加规则', 'Save Rule')}</button>
              </form>
            ` : ''}
            ${state.customRules.length ? `
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${state.customRules.map((r, idx) => `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:10px;background:var(--bg-ivory);border:1px solid var(--line);font-size:12px;">
                    <span><strong style="color:var(--sage);">✓</strong> ${esc(r)}</span>
                    <button type="button" class="btn-ghost btn-sm" data-del-rule="${idx}">${L('移除', 'Remove')}</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </section>
        </div>
      </div>
    `;

    $$('[data-disp-filter]', root).forEach((b) => b.addEventListener('click', () => {
      state.dispatchFilter = b.dataset.dispFilter;
      renderView();
    }));
    $('#btn-disp-pair', root)?.addEventListener('click', () => openPairModal());
    $('#btn-disp-feed', root)?.addEventListener('click', () => openFeedModal());

    $$('[data-toggle-ai]', root).forEach((b) => b.addEventListener('click', () => {
      const c = dAi.clients.find((x) => x.id === b.dataset.toggleAi);
      if (!c) return;
      c.connected = !c.connected;
      renderAll();
      showToast(c.connected
        ? L(`已为 ${c.name} 挂载本机 MCP 上下文`, `Mounted local MCP context for ${c.name}`)
        : L(`已暂停 ${c.name} 上下文挂载`, `Paused ${c.name} context mount`));
    }));
    $$('[data-ai-layer]', root).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.aiLayer;
      dAi.layers[k] = !dAi.layers[k];
      renderView();
    }));
    $$('[data-docs-cadence]', root).forEach((b) => b.addEventListener('click', () => {
      dDocs.cadence = b.dataset.docsCadence;
      renderView();
      showToast(dDocs.cadence === 'confirm-first'
        ? L('已设为「先入今日草稿确认后再写入」', 'Set to Confirm in Today First')
        : L('已设为「自动同步 + 5 分钟可撤回」', 'Set to Auto + 5m Undo'));
    }));
    $$('[data-toggle-doc]', root).forEach((b) => b.addEventListener('click', () => {
      const app = dDocs.apps.find((x) => x.id === b.dataset.toggleDoc);
      if (!app) return;
      app.connected = !app.connected;
      renderView();
    }));
    $$('[data-toggle-sales]', root).forEach((b) => b.addEventListener('click', () => {
      const app = dSales.apps.find((x) => x.id === b.dataset.toggleSales);
      if (!app) return;
      app.connected = !app.connected;
      renderView();
    }));
    $('#sw-disp-slack', root)?.addEventListener('click', () => { dChat.teamChat.connected = !dChat.teamChat.connected; renderView(); });
    $('#chk-whatsapp', root)?.addEventListener('change', (e) => {
      dChat.teamChat.whatsappConnected = e.target.checked;
      showToast(e.target.checked ? L('已开启 WhatsApp 小团队群 3 行同步', 'WhatsApp 3-line group sync enabled') : L('已关闭 WhatsApp 同步', 'WhatsApp sync disabled'));
    });
    $('#sw-disp-apple', root)?.addEventListener('click', () => { dChat.localVault.connected = !dChat.localVault.connected; renderView(); });

    $$('[data-preview-app]', root).forEach((b) => b.addEventListener('click', () => {
      openLivePreview(b.dataset.previewApp, b.dataset.previewRoute || null);
    }));

    $('#btn-toggle-custom-rule', root)?.addEventListener('click', () => {
      state.customRuleOpen = !state.customRuleOpen;
      renderView();
    });
    $('#custom-rule-form', root)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('#inp-custom-rule', root)?.value.trim();
      if (!val) return;
      state.customRules.push(val);
      state.customRuleInput = '';
      state.customRuleOpen = false;
      renderView();
      showToast(L('已保存自定义分发规则（先入今日草稿确认）', 'Custom dispatch habit saved (lands in Today drafts first)'));
    });
    $$('[data-del-rule]', root).forEach((b) => b.addEventListener('click', () => {
      state.customRules.splice(Number(b.dataset.delRule), 1);
      renderView();
    }));
  }

  /* =====================================================================
   * SLIDE-OVER SETTINGS DRAWER (Audio & R1 / Voice & Privacy / Team)
   * ===================================================================== */
  function openSettings(tab = 'audio') {
    state.settingsTab = tab;
    state.settingsOpen = true;
    const drawer = $('#settings-drawer');
    if (drawer) drawer.hidden = false;
    renderSettingsDrawer();
  }

  function closeSettings() {
    state.settingsOpen = false;
    const drawer = $('#settings-drawer');
    if (drawer) drawer.hidden = true;
  }

  function renderSettingsDrawer() {
    const body = $('#settings-body');
    if (!body) return;
    $$('[data-set-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.setTab === state.settingsTab));

    if (state.settingsTab === 'audio') {
      const isR1 = state.audioMode === 'r1';
      const off = isCapturingOff();
      const r1Img = state.r1HardCut ? 'assets/switch-photo-mute.webp' : finishPhoto(state.r1Finish);
      const finishes = [
        { k: 'starlight', hex: '#DDD5C5' },
        { k: 'silver', hex: '#D8DCE0' },
        { k: 'sky', hex: '#B4C9DC' },
        { k: 'midnight', hex: '#28323F' }
      ];

      body.innerHTML = `
        <div class="sp-card">
          <div class="sp-card-label">${L('拾音输入源 · 独立软件即装即用', 'AUDIO INPUT · STANDALONE FIRST')}</div>
          <div class="seg-group" style="width:100%;">
            <button type="button" class="seg-btn ${!isR1 ? 'is-active' : ''}" style="flex:1;" data-set-audio="mac">${L('Mac 本机麦克风（免费试用）', 'Mac Built-in Mic (Jan Trial)')}</button>
            <button type="button" class="seg-btn ${isR1 ? 'is-active' : ''}" style="flex:1;" data-set-audio="r1">${L('Rutta Bar R1（可选硬件）', 'Rutta Bar R1 (Optional)')}</button>
          </div>
          <p style="font-size:11.5px;color:var(--ink-2);line-height:1.55;">
            ${!isR1
              ? L('核心免点开始体验在 1 月试用版中直接用 Mac 本机麦即可跑通，无需先购买硬件。', 'Core zero-button capture starts in January using your Mac’s built-in mic — no hardware required.')
              : L('32 mm 阳极氧化铝 USB-C 机身（设计中）：补齐纯软件做不到的两件事——全桌可见的物理橙色断电开关，以及合盖接外接显示器照常工作。', '32 mm anodized USB-C bar (in design): adds the two things pure software can’t do — a physical orange disconnect switch and clamshell-mode capture.')}
          </p>
        </div>

        ${isR1 ? `
          <div class="sp-card">
            <div class="r1-showcase-box">
              <img src="${r1Img}" alt="Rutta Bar R1">
              <span class="r1-pill-dark">
                <i class="led-dot ${state.r1HardCut ? 'is-orange' : 'is-ready'}"></i>
                <span>${state.r1HardCut
                  ? L('橙标露出 · 物理麦克风电路已断开', 'Orange flag exposed · Hardware mic circuit open')
                  : L(`${finishName(state.r1Finish)} R1 · 32.0 × 5.4 × 5.5 mm · 无电池直连`, `${finishName(state.r1Finish)} R1 · 32.0 × 5.4 × 5.5 mm · Battery-free`)}</span>
              </span>
            </div>

            <div class="sp-prop-row">
              <div>
                <div style="font-weight:600;color:var(--ink);">${L('物理橙色静音开关（Orange means off）', 'Physical Orange Disconnect Switch')}</div>
                <div style="font-size:11px;color:var(--ink-3);">${L('拨动即硬件断电，对面同事 2 米外肉眼可见', 'Electrically opens mic circuit — visible across the desk')}</div>
              </div>
              <button type="button" class="btn-outline btn-sm ${state.r1HardCut ? 'is-orange-active' : ''}" id="btn-set-hardcut">
                ${state.r1HardCut ? L('已断电（点恢复）', 'Hard Cut (Restore)') : L('拨动断电', 'Flip Hard Cut')}
              </button>
            </div>

            <div class="sp-prop-row" style="flex-direction:column;align-items:flex-start;gap:8px;">
              <span style="font-size:11.5px;color:var(--ink-3);">${L('Mac 同色阳极氧化铝外观', 'Mac-Matching Anodized Finish')}</span>
              <div class="finish-swatches">
                ${finishes.map((fn) => `
                  <button type="button" class="swatch-btn ${state.r1Finish === fn.k ? 'is-active' : ''}" data-set-finish="${fn.k}">
                    <i class="swatch-dot" style="background:${fn.hex};"></i>
                    <span>${esc(finishName(fn.k))}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="sp-prop-row">
              <div>
                <div style="font-weight:600;color:var(--ink);">${L('合盖外接大屏工作模式（Clamshell）', 'Clamshell Mode (Docked Display)')}</div>
                <div style="font-size:11px;color:var(--ink-3);">${L('突破 Apple Silicon 合盖硬件断麦限制，合盖照常用语音配 Agent', 'Works over USB-C even when closed MacBook cuts internal mic')}</div>
              </div>
              <span class="etag is-sage">${L('已就绪', 'Ready')}</span>
            </div>
          </div>
        ` : `
          <div class="sp-card">
            <div class="sp-prop-row">
              <div>
                <div style="font-weight:600;color:var(--ink);">${L('Mac 本机麦克风状态', 'Mac Built-in Mic Status')}</div>
                <div style="font-size:11px;color:var(--ink-3);">${L('声纹匹配与转写均在本机 Mac 完成', 'Voiceprint matching & transcription run on-Mac')}</div>
              </div>
              <button type="button" class="btn-outline btn-sm" id="btn-set-macmute">
                ${state.micMuted ? L('恢复拾音', 'Resume Mic') : L('暂时静音', 'Mute Mic')}
              </button>
            </div>
          </div>
        `}

        <div class="sp-card">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;">
            <span class="sp-card-label">${L('本机电平自检', 'LIVE MIC LEVEL')}</span>
            <span style="font-family:var(--mono);color:${off ? 'var(--orange)' : 'var(--ink-2)'};" data-db-readout>
              ${off ? L('-∞ dB · 已断开', '-∞ dB · Off') : L('-26 dB · 静默待机', '-26 dB · Ready')}
            </span>
          </div>
          <div class="db-bar-row" data-db-segs>
            ${Array.from({ length: 18 }, (_, i) => `<span class="${i >= 14 ? 'is-hot' : ''}"></span>`).join('')}
          </div>
        </div>
      `;

      $$('[data-set-audio]', body).forEach((b) => b.addEventListener('click', () => {
        state.audioMode = b.dataset.setAudio;
        renderAll();
        renderSettingsDrawer();
      }));
      $('#btn-set-hardcut', body)?.addEventListener('click', () => toggleMuteOrHardCut());
      $('#btn-set-macmute', body)?.addEventListener('click', () => toggleMuteOrHardCut());
      $$('[data-set-finish]', body).forEach((b) => b.addEventListener('click', () => {
        state.r1Finish = b.dataset.setFinish;
        renderAll();
        renderSettingsDrawer();
      }));
      return;
    }

    if (state.settingsTab === 'privacy') {
      body.innerHTML = `
        <div class="sp-card">
          <div class="sp-card-label">${L('我的本机声纹与识别边界', 'ON-MAC VOICEPRINT & BOUNDARY')}</div>
          <div class="sp-prop-row">
            <div>
              <div style="font-weight:600;color:var(--ink);">${L('谁的设备可以识别我', 'Who can match my voice')}</div>
              <div style="font-size:11px;color:var(--ink-3);">${L('仅本人可修改，团队管理员只读', 'Personal control only — Admins read-only')}</div>
            </div>
            <div class="seg-group">
              <button type="button" class="seg-btn ${state.voiceScope === 'team' ? 'is-active' : ''}" data-set-vscope="team">${L('同团队', 'Team')}</button>
              <button type="button" class="seg-btn ${state.voiceScope === 'self' ? 'is-active' : ''}" data-set-vscope="self">${L('仅本机', 'My Mac')}</button>
              <button type="button" class="seg-btn ${state.voiceScope === 'pause30' ? 'is-active' : ''}" data-set-vscope="pause30">${L('暂停 30m', 'Pause 30m')}</button>
            </div>
          </div>
          <div class="sp-prop-row">
            <div>
              <div style="font-weight:600;color:var(--ink);">${L('本机原始音频保留时长', 'Local Mac audio retention')}</div>
              <div style="font-size:11px;color:var(--ink-3);">${L('原始录音仅留本机，到期自动清除', 'Raw audio stays on your Mac and auto-clears')}</div>
            </div>
            <div class="seg-group">
              ${['24h', '7d', '30d', 'text-only'].map((k) => `
                <button type="button" class="seg-btn ${state.localRetention === k ? 'is-active' : ''}" data-set-ret="${k}">
                  ${k === 'text-only' ? L('仅留文字', 'Text only') : k}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="sp-prop-row">
            <span>${L('今天本机已自动过滤访客与杂音', 'Unenrolled voices & noise filtered today')}</span>
            <span style="font-family:var(--mono);font-weight:600;">${state.filteredNoiseToday} ${L('段 · 未离本机', 'kept local')}</span>
          </div>
        </div>

        <div class="sp-card">
          <div class="sp-card-label">${L('隐私架构承诺（PRIVACY BY DESIGN）', 'PRIVACY BY DESIGN')}</div>
          ${state.privacyRules.map((r) => `
            <div style="padding:8px 0;border-bottom:1px solid var(--line-soft);">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                <span class="etag">${esc(pick(r.badge))}</span>
                <strong style="font-size:12.5px;color:var(--ink);">${esc(pick(r.title))}</strong>
              </div>
              <p style="font-size:11.5px;color:var(--ink-2);line-height:1.52;">${esc(pick(r.desc))}</p>
            </div>
          `).join('')}
        </div>
      `;

      $$('[data-set-vscope]', body).forEach((b) => b.addEventListener('click', () => {
        state.voiceScope = b.dataset.setVscope;
        renderSettingsDrawer();
        showToast(L('已更新个人声纹识别边界', 'Updated personal voiceprint scope'));
      }));
      $$('[data-set-ret]', body).forEach((b) => b.addEventListener('click', () => {
        state.localRetention = b.dataset.setRet;
        renderSettingsDrawer();
        showToast(L('已更新本机音频保留时长', 'Updated local audio retention'));
      }));
      return;
    }

    // Settings Tab 3: Team
    const me = currentAccount();
    body.innerHTML = `
      <div class="sp-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div class="sp-card-label">${L('已加入声纹的团队成员（Northstar）', 'ENROLLED TEAM ROSTER (NORTHSTAR)')}</div>
          <button type="button" class="btn-outline btn-sm" id="btn-invite-member">${ICONS.plus} ${L('邀请成员', 'Invite')}</button>
        </div>
        ${state.members.map((m) => `
          <div class="sp-prop-row">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
              ${avatarHTML(m, true)}
              <div style="min-width:0;">
                <div style="font-weight:600;color:var(--ink);font-size:12.5px;">${esc(m.name)}</div>
                <div style="font-size:11px;color:var(--ink-3);">${esc(pick(m.role))} · ${esc(pick(m.micLabel))}</div>
              </div>
            </div>
            <span class="etag is-sage">${L('已录入声纹', 'Enrolled')}</span>
          </div>
        `).join('')}
      </div>

      <div class="sp-card" style="background:var(--bg-ivory);">
        <div style="display:flex;align-items:center;gap:6px;font-weight:620;font-size:12.5px;color:var(--ink);">
          ${ICONS.lock}
          <span>${L('零监控管理者边界', 'Zero-Surveillance Admin Boundary')}</span>
        </div>
        <p style="font-size:11.8px;color:var(--ink-2);line-height:1.58;">
          ${L(`当前登录角色为 ${me.name}。即使作为团队管理员，也仅能管理成员名单与团队共享工具（Notion / HubSpot / Slack），永远无法听取任何人的本机原始音频，也看不到成员未确认分享的个人草稿。`,
              `Signed in as ${me.name}. Even Workspace Admins only manage roster and shared team tools (Notion / HubSpot / Slack) — raw Mac audio and unconfirmed personal drafts remain strictly inaccessible.`)}
        </p>
      </div>
    `;

    $('#btn-invite-member', body)?.addEventListener('click', () => {
      showToast(L('已复制本地声纹邀请链接（成员将在自己 Mac 上完成 3 秒校准）', 'Copied voiceprint invite link — teammates enroll locally on their own Mac'));
    });
  }

  /* =====================================================================
   * MODAL 1: LIVE DESTINATION PREVIEW (#preview-modal)
   * ===================================================================== */
  function openLivePreview(appId, routeId = null) {
    lastPreviewApp = appId;
    lastPreviewRoute = routeId;
    const modal = $('#preview-modal');
    if (!modal) return;

    const spec = buildPreviewSpec(appId, routeId);
    $('#pv-app-icon').innerHTML = appMarkHTML(spec.iconId || appId, 'lg');
    $('#pv-title').textContent = spec.title;
    $('#pv-sub').textContent = spec.sub;

    const tabsEl = $('#pv-route-tabs');
    if (tabsEl) {
      if (spec.tabs && spec.tabs.length > 1) {
        tabsEl.hidden = false;
        tabsEl.innerHTML = spec.tabs.map((tb) => `
          <button type="button" class="pv-tab ${tb.id === spec.activeTab ? 'is-active' : ''}" data-pv-switch="${tb.id}">${esc(tb.label)}</button>
        `).join('');
        $$('[data-pv-switch]', tabsEl).forEach((b) => b.addEventListener('click', () => {
          openLivePreview(appId, b.dataset.pvSwitch);
        }));
      } else {
        tabsEl.hidden = true;
        tabsEl.innerHTML = '';
      }
    }

    $('#pv-body').innerHTML = `
      <div class="pv-stage">
        <div class="pv-source">
          <div class="sp-card-label" style="color:rgba(255,255,255,0.56);">${L('桌边原话 · 免点开始捕获', 'SPOKEN AT THE DESK · 0 BUTTONS')}</div>
          <div class="pv-quote">${spec.spokenHTML}</div>
          <div class="pv-extracts">
            ${spec.extracts.map((ex) => `<div class="pv-ex-item"><span>${esc(ex)}</span></div>`).join('')}
          </div>
        </div>
        ${spec.mockupHTML}
      </div>
    `;

    $('#pv-foot').innerHTML = `
      <span style="margin-right:auto;font-size:11.5px;color:var(--sage);display:inline-flex;align-items:center;gap:5px;">
        ${ICONS.shield}
        <span>${esc(spec.footerTrust)}</span>
      </span>
      <button type="button" class="btn-pill btn-sm" id="pv-done-btn">${t('done')}</button>
    `;
    $('#pv-done-btn')?.addEventListener('click', () => { modal.hidden = true; });

    modal.hidden = false;
  }

  function buildPreviewSpec(appId, routeId) {
    if (appId === 'claude') {
      const isRecall = routeId === 'rt-claude-mcp';
      return {
        iconId: 'claude',
        title: isRecall ? L('Claude · 任意对话 12 ms 原话反查', 'Claude · 12 ms Local Quote Recall') : L('Claude · Project 上下文实时挂载', 'Claude · Live Project Context Mount'),
        sub: L('MCP 本机上下文挂载 · 换到 Codex 或新模型零搬运', 'Local MCP context mount — zero re-typing across Claude, Codex, or new models'),
        activeTab: isRecall ? 'rt-claude-mcp' : 'rt-claude-project',
        tabs: [
          { id: 'rt-claude-project', label: L('Project 知识库挂载', 'Project Mount') },
          { id: 'rt-claude-mcp', label: L('任意对话原话反查', 'Instant Recall') }
        ],
        spokenHTML: L(
          '“1 月先放免费独立 Mac 软件试用，别做重型会议后台；固件压测顺延到 <span class="pv-hl">12 月 10 日</span>。”',
          '“Open the standalone Mac trial in January — don’t build another heavy dashboard. Shift firmware to <span class="pv-hl">Dec 10</span>.”'
        ),
        extracts: [
          L('保留「决策 + 否决理由」，AI 不会重新提刚毙掉的方案', 'Preserves decision + rejected alternative so AI never re-suggests killed ideas'),
          L('切换 Codex / 新 SOTA 模型读取同一份本机上下文', 'Switch to Codex or any new SOTA model with zero copy-paste'),
          L('原声留本机 Mac，绝不用于训练模型', 'Raw audio stays on your Mac and never trains AI')
        ],
        footerTrust: L('仅开放已授权项目文字上下文 · 原始录音永不离本机', 'Authorized project text only · Raw audio stays on Mac'),
        mockupHTML: `
          <div class="pv-mockup">
            <div class="pvm-bar">
              <span>${isRecall ? 'Claude — New Chat (MCP Recall)' : 'Claude — Projects / R1 Product Core'}</span>
              <span class="etag is-sage">MCP · 12 ms</span>
            </div>
            <div class="pvm-body">
              <div style="padding:9px 11px;border-radius:10px;background:var(--bg-stone);font-weight:530;">
                ${isRecall
                  ? L('刚才和 Sam 聊给 Acme 报的试点条件是什么？为什么不推年度合同？', 'What pilot terms did Sam and I agree on for Acme, and why did we skip the annual plan?')
                  : L('按刚才我和 Maya 定下的方向，列出独立 Mac 软件首页的 3 个核心模块。', 'Based on the direction Maya and I just aligned on, outline the 3 core views of the standalone Mac app.')}
              </div>
              <div style="padding:11px 13px;border-radius:10px;background:var(--bg-ivory);border:1px solid var(--line);line-height:1.6;">
                <div style="font-size:10.5px;font-family:var(--mono);color:var(--sage);margin-bottom:5px;">
                  ${L('✓ 已自动读取本机 Rutta MCP 上下文（无需补充前情）', '✓ Loaded local Rutta MCP context (0 words re-typed)')}
                </div>
                ${isRecall
                  ? L('• <strong>试点报价</strong>：10× R1 早鸟 $79/台 + 首 3 月 $7.20/人（0 预付）<br>• <strong>否决年度锁单原因</strong>：CTO 真顾虑是 IT InfoSec 禁止录音上云，先发本机安全白皮书。',
                      '• <strong>Pilot Terms</strong>: 10× R1 at $79/unit + $7.20/member/mo for 3 mo ($0 upfront)<br>• <strong>Why annual was dropped</strong>: InfoSec bans cloud audio — lead with local-Mac security whitepaper.')
                  : L('1. <strong>Today 草稿台</strong>：所有讨论先私密落库，5 秒确认分发；<br>2. <strong>Agent 上下文</strong>：MCP 直挂 Claude / Codex / 新模型，留住否决理由；<br>3. <strong>4 类差异化 App 分发</strong>：按工具物种定制写入方式与安全护栏。',
                      '1. <strong>Today Drafts</strong>: Daily log first, 5s confirm before team tools;<br>2. <strong>Agent Hub</strong>: Live MCP mount across Claude, Codex & new models;<br>3. <strong>Differentiated Dispatch</strong>: Tailored mechanics & guardrails per app.')}
              </div>
            </div>
          </div>
        `
      };
    }

    if (appId === 'notion') {
      return {
        iconId: 'notion',
        title: L('Notion · 原位更新排期表（0 重复行）', 'Notion · In-Place Roadmap Update (0 Duplicates)'),
        sub: L('先入个人今日草稿，确认后原地修改原行并附决策理由', 'Confirms in Today first, then updates existing row in place'),
        spokenHTML: L('“等硬件小批压测结果吧，<span class="pv-hl">R1 Firmware Launch</span> 上线从 <span class="pv-hl">12 月 3 号顺延到 12 月 10 号</span>，直接改原排期表。”', '“Wait for pilot hardware QA — move <span class="pv-hl">R1 Firmware Launch</span> from <span class="pv-hl">Dec 3 to Dec 10</span> in our existing roadmap row.”'),
        extracts: [
          L('先定位已有项目行，绝不新建重复任务', 'Matches existing row — never creates duplicate tasks'),
          L('同步向 Wiki 追加「为什么推迟」决策理由', 'Appends decision rationale so teammates understand why'),
          L('绝不触碰未授权的个人页面', 'Never touches unauthorized personal Notion pages')
        ],
        footerTrust: L('Open API 最小权限 · 确认后原位写入', 'Least-privilege Open API · Commits only after your confirmation'),
        mockupHTML: `
          <div class="pv-mockup">
            <div class="pvm-bar">
              <span>Notion — Northstar / Q4 Roadmap</span>
              <span class="etag is-sage">${L('0 重复行', '0 Duplicates')}</span>
            </div>
            <div class="pvm-body">
              <table class="pvm-table">
                <thead><tr><th>Name</th><th>Target Date</th><th>Status</th><th>Owner</th></tr></thead>
                <tbody>
                  <tr><td>Local Voiceprint 0.86 Gate</td><td>Nov 28</td><td>Done</td><td>Sam</td></tr>
                  <tr class="pvm-live-row">
                    <td><strong>R1 Firmware Launch</strong></td>
                    <td><s style="color:var(--ink-3);">Dec 3</s> → <strong style="color:var(--sage);">Dec 10</strong></td>
                    <td><span class="etag is-sage">Rescheduled</span></td>
                    <td>Maya, Leo</td>
                  </tr>
                </tbody>
              </table>
              <div style="padding:9px 11px;border-radius:9px;background:var(--bg-ivory);border-left:2.5px solid var(--sage);font-size:11.5px;">
                <strong>${L('已追加决策理由至 Wiki：', 'Appended Rationale to Wiki: ')}</strong>
                ${L('预留硬件小批压测缓冲；1 月先开放独立 Mac 软件试用。', 'Extra pilot batch QA buffer; standalone Mac trial opens in January.')}
              </div>
            </div>
          </div>
        `
      };
    }

    if (appId === 'hubspot') {
      return {
        iconId: 'hubspot',
        title: L('HubSpot CRM · 挂断后 40s 桌边复盘落注', 'HubSpot CRM · 40s Post-Call Deal Debrief'),
        sub: L('仅记录桌边复盘（绝不录电话客户）· 合同金额字段硬锁只读', 'Desk debrief only (never records callers) · Deal amount locked read-only'),
        spokenHTML: L('“其实 Acme 根本不是嫌 $79 贵，真正卡点是 <span class="pv-hl">IT 安全部怕云端录音外泄</span>。今晚发白皮书，周二 15:00 演示。”', '“Acme isn’t pushing back on $79 — the real blocker is <span class="pv-hl">InfoSec banning cloud recordings</span>. Send whitepaper tonight, demo Tue 15:00.”'),
        extracts: [
          L('接住 Zoom / Granola 挂断后的真实复盘盲区', 'Catches candid insights after Zoom bots disconnect'),
          L('合同金额 $2,950 严格只读锁定，绝不改动', 'Deal Amount ($2,950) strictly read-only and untouchable'),
          L('自动匹配 Acme Corp 并更新 Next Step', 'Matches Acme Corp deal and refreshes Next Step')
        ],
        footerTrust: L('🔒 金额字段硬锁只读 · 绝不删除或改金额', '🔒 Amount field locked read-only · Never alters revenue numbers'),
        mockupHTML: `
          <div class="pv-mockup">
            <div class="pvm-bar">
              <span>HubSpot — Deals / Acme Corp (10× R1)</span>
              <span class="etag is-orange">${ICONS.lock} ${L('金额只读锁定', 'Amount Locked')}</span>
            </div>
            <div class="pvm-body">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div style="padding:9px 11px;border-radius:9px;background:var(--bg-ivory);border:1px solid var(--line);">
                  <div style="font-size:10px;color:var(--ink-3);">AMOUNT (READ-ONLY)</div>
                  <strong style="font-size:14px;">$2,950 · 🔒</strong>
                </div>
                <div style="padding:9px 11px;border-radius:9px;background:var(--sage-soft);border:1px solid var(--sage-border);">
                  <div style="font-size:10px;color:var(--sage);">NEXT STEP · UPDATED</div>
                  <strong>${L('发本机安全白皮书 + 周二 15m 演示', 'Send whitepaper + Tue 15m demo')}</strong>
                </div>
              </div>
              <div style="padding:10px 12px;border-radius:10px;background:var(--bg-ivory);border:1px solid var(--line);line-height:1.58;">
                <strong>Deal Note · via Rutta Bar</strong><br>
                ${L('真实卡点：非价格问题，InfoSec 要求原声 100% 留 Mac 本机；放弃推年度锁单，切入 3 个月早鸟试点。', 'Real Blocker: Not pricing — InfoSec requires 100% local Mac audio; pivoting from annual contract to 3-month pilot.')}
              </div>
            </div>
          </div>
        `
      };
    }

    if (appId === 'gmail' || appId === 'gcal') {
      const isCal = appId === 'gcal' || routeId === 'rt-gcal-hold';
      return {
        iconId: isCal ? 'gcal' : 'gmail',
        title: isCal ? L('Google Calendar · 避开冲突预占时段', 'Google Calendar · Conflict-Free Tentative Hold') : L('Gmail · 报价草稿（绝不代发）', 'Gmail · Quote Draft (Never Auto-Sends)'),
        sub: isCal ? L('自动检查空闲时段并预填嘉宾，等你点击发送邀请', 'Avoids busy meetings and waits for your send click') : L('按口头准确数字备好草稿，停在草稿箱等你亲手核对发送', 'Pre-fills exact spoken pricing and stops safely inside Drafts'),
        activeTab: isCal ? 'rt-gcal-hold' : 'rt-gmail-draft',
        tabs: [
          { id: 'rt-gmail-draft', label: L('Gmail 草稿箱', 'Gmail Drafts') },
          { id: 'rt-gcal-hold', label: L('Calendar 日历预占', 'Calendar Hold') }
        ],
        spokenHTML: L('“今晚把 <span class="pv-hl">10 台 R1 试点报价（$79/台 + 首 3 月 $7.20/人）</span> 发给 Sarah，顺手约 <span class="pv-hl">下周二 15:00</span> 拉 Alex 演示。”', '“Email Sarah our <span class="pv-hl">10× R1 pilot quote ($79/unit + $7.20/mo)</span> tonight and hold <span class="pv-hl">Tuesday 15:00</span> with Alex.”'),
        extracts: isCal
          ? [L('检测到 14:00 已有 Product Weekly 自动避让', 'Avoided 14:00 Product Weekly conflict'), L('在 15:00–15:30 放置待确认预占', 'Placed tentative hold at 15:00–15:30'), L('绝不自动向客户发出日历邀请', 'Never emails calendar invites automatically')]
          : [L('自动匹配联系人 sarah@acme-design.io', 'Matched contact sarah@acme-design.io'), L('精准填入原话报价数字与 0 预付条款', 'Fills exact spoken quote & $0 upfront terms'), L('硬性停在 Drafts 草稿箱，绝不自动发信', 'Stops strictly in Drafts — zero auto-sending')],
        footerTrust: isCal ? L('🔒 仅放置待确认预占 · 等你手动发出邀请', '🔒 Tentative hold only · Waits for your confirmation') : L('🔒 仅写入 Gmail Drafts · 绝不代发任何邮件', '🔒 Writes to Gmail Drafts only · Never sends email'),
        mockupHTML: isCal ? `
          <div class="pv-mockup">
            <div class="pvm-bar"><span>Google Calendar — Tue, Dec 29</span><span class="etag is-orange">${L('待确认预占', 'Tentative Hold')}</span></div>
            <div class="pvm-body">
              <div style="padding:9px 12px;border-radius:9px;background:var(--bg-stone);color:var(--ink-3);">14:00 – 14:50 · Product Weekly (${L('已有会议 · 自动避开', 'Busy · Avoided')})</div>
              <div style="padding:11px 12px;border-radius:9px;background:var(--sage-soft);border:1px solid var(--sage-border);">
                <strong style="display:block;color:var(--ink);">15:00 – 15:30 · Acme Local Setup Demo (15m)</strong>
                <span style="font-size:11px;color:var(--ink-2);">${L('待邀嘉宾：Sarah (Acme), Alex, Leo · 等待你点击发送邀请', 'Guests: Sarah (Acme), Alex, Leo · Waiting for your send click')}</span>
              </div>
            </div>
          </div>
        ` : `
          <div class="pv-mockup">
            <div class="pvm-bar"><span>Gmail — Drafts (1)</span><span class="etag is-orange">${ICONS.lock} ${L('绝不自动发信', 'Draft Only')}</span></div>
            <div class="pvm-body">
              <div style="font-size:11.5px;color:var(--ink-2);border-bottom:1px solid var(--line-soft);padding-bottom:6px;">
                <strong>To:</strong> Sarah Chen &lt;sarah@acme-design.io&gt;<br>
                <strong>Subject:</strong> Updated Rutta Bar Early-Access Pilot & Local Security Spec
              </div>
              <div style="line-height:1.62;">
                Hi Sarah,<br>
                Attached is our local-Mac audio security spec (raw audio stays on Mac, never uploaded). For Acme’s 3-month pilot:<br>
                • <strong>10× Rutta Bar R1</strong> at <strong>$79/unit</strong> ($0 upfront)<br>
                • Team plan at <strong>$7.20/member/mo</strong> for first 3 months
              </div>
            </div>
          </div>
        `
      };
    }

    if (appId === 'slack') {
      return {
        iconId: 'slack',
        title: L('Slack / WhatsApp · 3 行精简共识同步', 'Slack / WhatsApp · 3-Line Consensus Brief'),
        sub: L('当事人确认后才发出 · 精准提醒缺席同事 · 绝不 @channel', 'Posts only after participant confirms · Pings absent teammate only'),
        spokenHTML: L('“固件压测顺延到 <span class="pv-hl">12 月 10 号</span>，顺手在 <span class="pv-hl">#product</span> 告诉远程的 Chloe，免得她按旧日期白干。”', '“Firmware shifts to <span class="pv-hl">Dec 10</span> — drop a quick note in <span class="pv-hl">#product</span> so Chloe doesn’t ship launch copy early.”'),
        extracts: [
          L('压缩为 3 行高密度结论，绝不贴长篇逐字稿刷屏', 'Distills into 3 crisp lines — never dumps raw transcripts'),
          L('精准 @ 当时不在场的同事，绝不 @channel 打扰全员', 'Pings only absent teammates — never uses @channel'),
          L('不读任何私聊 DM，确认前绝不进群', 'Never reads DMs or posts without confirmation')
        ],
        footerTrust: L('🔒 仅发往授权公开频道 · 确认后触发', '🔒 Authorized public channels only · Requires confirmation'),
        mockupHTML: `
          <div class="pv-mockup">
            <div class="pvm-bar"><span>Slack — Northstar / #product</span><span class="etag is-sage">${L('不 @channel', 'No @channel')}</span></div>
            <div class="pvm-body">
              <div class="dc-3lines">
                <strong>Rutta Bar · Desk Alignment (Confirmed by Leo)</strong>
                <div>• ${L('变动：R1 固件上线日 Dec 3 → Dec 10（等小批压测）', 'Change: Firmware launch Dec 3 → Dec 10 (pilot QA)')}</div>
                <div>• ${L('先上：1 月开放免费独立 Mac 软件试用', 'Next: Standalone Mac app trial opens in January')}</div>
                <div>• ${L('通知：@Chloe Wu（远程）发布排期同步后移一周', 'Heads-up: @Chloe Wu (Remote) launch copy shifts 1 week')}</div>
              </div>
            </div>
          </div>
        `
      };
    }

    if (appId === 'apple') {
      return {
        iconId: 'apple',
        title: L('Apple Notes & Reminders · 0 ms 纯本机直写', 'Apple Notes & Reminders · 0 ms Local Vault'),
        sub: L('独处想法不经云端，直接归入 macOS 提醒与备忘录', 'Solo spoken thoughts route natively on Mac — zero cloud'),
        spokenHTML: L('“<span class="pv-hl">今天下午五点前</span> 续费 rutta.io 域名；另外 <span class="pv-hl">弱网退避改 15 秒</span> 应该能省电 20%。”', '“Remind me before <span class="pv-hl">5 PM today</span> to renew rutta.io; also note <span class="pv-hl">15s retry backoff</span> saves ~20% power.”'),
        extracts: [
          L('100% 在本机 Mac 本地拆分（0 ms · 零云端）', '100% local on-Mac split (0 ms · zero cloud)'),
          L('带时间动作 → macOS Reminders 定时提醒', 'Timed action → macOS Reminders alert'),
          L('技术灵感 → Apple Notes 私密灵感箱', 'Technical spark → private Apple Notes inbox')
        ],
        footerTrust: L('🔒 纯本机写入 · 团队和管理员完全不可见', '🔒 Local Mac write only · Invisible to team & Admins'),
        mockupHTML: `
          <div class="pv-mockup">
            <div class="pvm-bar"><span>macOS Reminders & Notes</span><span class="etag is-sage">0 ms Local</span></div>
            <div class="pvm-body" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div style="padding:11px;border-radius:10px;background:var(--bg-ivory);border:1px solid var(--line);">
                <div style="font-size:10.5px;font-weight:650;color:var(--orange);margin-bottom:5px;">REMINDERS · TODAY</div>
                <strong>${L('续费 rutta.io 域名', 'Renew rutta.io domain')}</strong>
                <div style="font-size:11px;color:var(--ink-3);margin-top:3px;">Today 17:00</div>
              </div>
              <div style="padding:11px;border-radius:10px;background:var(--bg-ivory);border:1px solid var(--line);">
                <div style="font-size:10.5px;font-weight:650;color:var(--sage);margin-bottom:5px;">NOTES · 24H INBOX</div>
                <strong>${L('弱网退避省电构想', '15s Retry Power Idea')}</strong>
                <div style="font-size:11px;color:var(--ink-3);margin-top:3px;">${L('退避改 15 秒预计省电 20%', '15s backoff saves ~20% power')}</div>
              </div>
            </div>
          </div>
        `
      };
    }

    // Codex / Cursor & Linear
    return {
      iconId: routeId === 'rt-linear-sync' ? 'linear' : 'codex',
      title: L('Codex / Cursor & Linear · 研发上下文直挂', 'Codex / Cursor & Linear · Engineering Context'),
      sub: L('评审参数挂载本机 MCP，工单附实测摘要结单，零源码上传', 'Mounts acoustic specs via local MCP & updates Linear with zero code upload'),
      spokenHTML: L('“<span class="pv-hl">15.7mm 双孔基线</span> 门禁调到 <span class="pv-hl">0.86</span> 后误触发归零，<span class="pv-hl">Linear R1-108</span> 结单，参数挂给 Codex。”', '“With <span class="pv-hl">15.7mm dual-mic</span> gate at <span class="pv-hl">0.86</span>, false triggers hit zero — close <span class="pv-hl">Linear R1-108</span> and keep params live for Codex.”'),
      extracts: [
        L('Codex / Cursor 本机 12 ms 读取刚拍板的工程参数', 'Codex & Cursor read agreed engineering specs in 12 ms locally'),
        L('Linear R1-108 原位状态流转 In Progress → Done', 'Transitions Linear R1-108 In Progress → Done in place'),
        L('绝不读取或上传任何本地源码仓库', 'Never reads or uploads local source repositories')
      ],
      footerTrust: L('🔒 仅同步文字决策参数 · 零源码接触', '🔒 Text decision specs only · Zero source code access'),
      mockupHTML: `
        <div class="pv-mockup">
          <div class="pvm-bar"><span>Codex / Cursor MCP + Linear Sprint R1</span><span class="etag is-sage">12 ms local</span></div>
          <div class="pvm-body">
            <pre class="mcp-json-pre" style="padding:10px 12px;">// @rutta local MCP (0 source code uploaded)
const DUAL_MIC_BASELINE_MM = 15.7;
const KEYBOARD_GATE_THRESHOLD = 0.86; // 0% false trigger</pre>
            <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:10px;background:var(--sage-soft);border:1px solid var(--sage-border);">
              <span><strong>R1-108</strong> · ${L('双孔键盘声门禁调优', 'Tune dual-mic keyboard gate')}</span>
              <span class="etag is-sage">In Progress → Done</span>
            </div>
          </div>
        </div>
      `
    };
  }

  /* =====================================================================
   * MODAL 2: AI AUTO-CONNECT (#pair-modal — Claude / Codex / OpenClaw)
   * ===================================================================== */
  function openPairModal() {
    const modal = $('#pair-modal');
    if (!modal) return;
    modal.hidden = false;
    renderPairModal();
  }

  function renderPairModal() {
    const modal = $('#pair-modal');
    if (!modal || modal.hidden) return;
    const hostName = state.pairHost === 'codex' ? 'Codex' : state.pairHost === 'openclaw' ? 'OpenClaw' : 'Claude';
    const promptTxt = L(
      `请帮我自动接入本机 Rutta Bar（一次性配对码：rutta_pair_9f2a8c，5 分钟有效；仅同步文字上下文，原始录音保留在我本机 Mac）。`,
      `Connect my local Rutta Bar via MCP (one-time code: rutta_pair_9f2a8c, valid 5 min; sync structured text context only — raw audio stays on my Mac).`
    );

    $('#pair-body').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:12px;font-weight:600;color:var(--ink);">${L('选择要配对的 AI 客户端', 'Choose AI Client')}</span>
        <div class="seg-group">
          <button type="button" class="seg-btn ${state.pairHost === 'claude' ? 'is-active' : ''}" data-pair-host="claude">Claude</button>
          <button type="button" class="seg-btn ${state.pairHost === 'codex' ? 'is-active' : ''}" data-pair-host="codex">Codex</button>
          <button type="button" class="seg-btn ${state.pairHost === 'openclaw' ? 'is-active' : ''}" data-pair-host="openclaw">OpenClaw</button>
        </div>
      </div>

      <div class="pair-steps">
        <div class="pair-step"><span>1</span><div>${L('选定客户端', 'Pick client')}</div></div>
        <div class="pair-step"><span>2</span><div>${L('复制指令发给它', 'Paste prompt')}</div></div>
        <div class="pair-step"><span>3</span><div>${L('自动完成本机握手', 'Auto-handshake')}</div></div>
      </div>

      <div class="prompt-box" id="pair-prompt-txt">${esc(promptTxt)}</div>

      <div class="radar-bar ${state.pairState === 'paired' ? 'is-paired' : ''}">
        <div>
          <strong style="font-size:12.5px;color:var(--ink);">
            ${state.pairState === 'paired'
              ? L(`✓ 已与 ${hostName} 完成本机 MCP 挂载`, `✓ Mounted local MCP with ${hostName}`)
              : state.pairState === 'handshaking'
                ? L(`正在核对 ${hostName} 配对码…`, `Verifying pairing code with ${hostName}…`)
                : L(`等待 ${hostName} 自动握手…`, `Waiting for ${hostName} handshake…`)}
          </strong>
          <div style="font-size:11px;color:var(--ink-3);margin-top:2px;">
            ${L('免手填端口或 JSON，粘贴发送后自动完成', 'No manual port or JSON config needed')}
          </div>
        </div>
        <button type="button" class="btn-outline btn-sm" id="btn-sim-handshake">
          ${state.pairState === 'paired' ? L('重测握手', 'Test Again') : L('模拟自动握手', 'Simulate Handshake')}
        </button>
      </div>
    `;

    $('#pair-foot').innerHTML = `
      <button type="button" class="btn-outline btn-sm" id="btn-pair-close-foot">${t('close')}</button>
      <button type="button" class="btn-pill btn-sm" id="btn-pair-copy">${L(`复制指令给 ${hostName}`, `Copy Prompt for ${hostName}`)}</button>
    `;

    $$('[data-pair-host]').forEach((b) => b.addEventListener('click', () => {
      state.pairHost = b.dataset.pairHost;
      renderPairModal();
    }));
    $('#btn-sim-handshake')?.addEventListener('click', () => {
      state.pairState = 'handshaking';
      renderPairModal();
      setTimeout(() => {
        state.pairState = 'paired';
        const client = state.dispatch.ai.clients.find((c) => c.id === state.pairHost);
        if (client) client.connected = true;
        renderAll();
        renderPairModal();
        showToast(L(`已与 ${hostName} 完成本机 MCP 挂载`, `Paired with ${hostName} via local MCP`));
      }, 420);
    });
    $('#btn-pair-copy')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(promptTxt).catch(() => {});
      showToast(L(`已复制指令，粘贴给 ${hostName} 即可完成挂载`, `Prompt copied — paste into ${hostName}`));
    });
    $('#btn-pair-close-foot')?.addEventListener('click', () => { modal.hidden = true; });
  }

  /* =====================================================================
   * MODAL 3: VOICE ASSET FEED (#feed-modal — Compact Local MCP Stream)
   * ===================================================================== */
  function openFeedModal() {
    const modal = $('#feed-modal');
    if (!modal) return;
    modal.hidden = false;
    renderFeedModal();
  }

  function renderFeedModal() {
    const modal = $('#feed-modal');
    if (!modal || modal.hidden) return;
    const f = state.feed;
    const cfgJson = JSON.stringify({
      mcpServers: {
        'rutta-bar': {
          url: f.mcpUri,
          scope: f.scope,
          includeLocalAudioPath: f.includeLocalAudioPath
        }
      }
    }, null, 2);

    $('#feed-body').innerHTML = `
      <div class="feed-hero-dark">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <div style="display:flex;align-items:center;gap:7px;">
              <i class="led-dot ${f.enabled ? 'is-ready' : 'is-off'}"></i>
              <strong style="font-size:13.5px;">${f.enabled ? L('本机语音资产流已开启', 'Local Voice Asset Feed Active') : L('本机语音资产流已暂停', 'Voice Asset Feed Paused')}</strong>
            </div>
            <div style="font-size:11px;color:rgba(255,255,255,0.62);margin-top:2px;">${L('仅本机回环直连 · 原始音频绝不上云', 'Localhost loopback only · Raw audio never leaves your Mac')}</div>
          </div>
          <button type="button" class="switch" id="sw-feed-master" role="switch" aria-checked="${f.enabled}"></button>
        </div>
        <div class="feed-uri-row">
          <span style="overflow:hidden;text-overflow:ellipsis;">${esc(f.mcpUri)}</span>
          <div style="display:inline-flex;gap:5px;flex-shrink:0;">
            <button type="button" class="feed-copy-btn" id="btn-feed-copy-uri">${L('复制地址', 'Copy URI')}</button>
            <button type="button" class="feed-copy-btn" id="btn-feed-copy-cfg">${L('复制配置', 'Copy JSON')}</button>
          </div>
        </div>
      </div>

      <div style="${f.enabled ? '' : 'opacity:0.5;pointer-events:none;'}">
        <div class="sp-card-label" style="margin-bottom:8px;">${L('开放的资产格式', 'FEED FORMAT')}</div>
        <div class="feed-tiles">
          <button type="button" class="feed-tile ${!f.includeLocalAudioPath ? 'is-active' : ''}" id="tile-feed-text">
            <strong>${L('文字与决策要点', 'Transcript & Takeaways')}</strong>
            <small>${L('结构化摘要、决定、否决理由与待办', 'Structured decisions, rationale & action items')}</small>
          </button>
          <button type="button" class="feed-tile ${f.includeLocalAudioPath ? 'is-active' : ''}" id="tile-feed-audio">
            <strong>${L('文字 + 本机原声路径', 'Text + Local Audio Path')}</strong>
            <small>${L('附带 Mac 本地 .m4a 路径，仅本机可读', 'Includes local .m4a path — Mac-only, never uploaded')}</small>
          </button>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 13px;border-radius:11px;background:var(--bg-ivory);border:1px solid var(--line);${f.enabled ? '' : 'opacity:0.5;'}">
        <div>
          <strong style="font-size:12px;color:var(--ink);">${L('订阅范围', 'Feed Scope')}</strong>
          <div style="font-size:11px;color:var(--ink-3);">${L(`严格按 ${currentAccount().name} 本人权限隔离`, `Strictly isolated to ${currentAccount().name}’s permissions`)}</div>
        </div>
        <div class="seg-group">
          <button type="button" class="seg-btn ${f.scope === 'mine' ? 'is-active' : ''}" data-feed-scope="mine">${L('我的全部记录', 'All My Notes')}</button>
          <button type="button" class="seg-btn ${f.scope === 'team' ? 'is-active' : ''}" data-feed-scope="team">${L('仅团队共享', 'Team Shared')}</button>
        </div>
      </div>
    `;

    $('#feed-foot').innerHTML = `
      <button type="button" class="btn-outline btn-sm" id="btn-feed-to-pair">${L('让 AI 自动接入', 'AI Auto-Connect')}</button>
      <button type="button" class="btn-pill btn-sm" id="btn-feed-done">${t('done')}</button>
    `;

    $('#sw-feed-master')?.addEventListener('click', () => { f.enabled = !f.enabled; renderFeedModal(); });
    $('#btn-feed-copy-uri')?.addEventListener('click', () => { navigator.clipboard?.writeText(f.mcpUri).catch(() => {}); showToast(L('已复制本机 MCP 地址', 'Copied local MCP URI')); });
    $('#btn-feed-copy-cfg')?.addEventListener('click', () => { navigator.clipboard?.writeText(cfgJson).catch(() => {}); showToast(L('已复制本机 MCP JSON 配置', 'Copied MCP JSON config')); });
    $('#tile-feed-text')?.addEventListener('click', () => { f.includeLocalAudioPath = false; renderFeedModal(); });
    $('#tile-feed-audio')?.addEventListener('click', () => { f.includeLocalAudioPath = true; renderFeedModal(); showToast(L('已开启附带本机 .m4a 路径（绝不上云）', 'Enabled local .m4a path (Mac-only)')); });
    $$('[data-feed-scope]').forEach((b) => b.addEventListener('click', () => { f.scope = b.dataset.feedScope; renderFeedModal(); }));
    $('#btn-feed-to-pair')?.addEventListener('click', () => { modal.hidden = true; openPairModal(); });
    $('#btn-feed-done')?.addEventListener('click', () => { modal.hidden = true; });
  }

  /* =====================================================================
   * MASTER RENDER & SUBTLE LIVE METER LOOP
   * ===================================================================== */
  function renderView() {
    const root = $('#view-container');
    if (!root) return;
    if (state.activeTab === 'agent') renderAgentView(root);
    else if (state.activeTab === 'dispatch') renderDispatchView(root);
    else renderTodayView(root);
  }

  function renderAll() {
    syncChrome();
    renderView();
  }

  function tickMeters() {
    vuTick += 1;
    const off = isCapturingOff();
    $$('[data-micro-vu]').forEach((vu) => {
      $$('span', vu).forEach((bar, i) => {
        bar.style.height = off ? '2px' : `${Math.max(2, Math.min(10, Math.round(4 + Math.sin(vuTick * 0.65 + i * 1.1) * 4)))}px`;
      });
    });
    $$('[data-db-segs]').forEach((box) => {
      const lit = off ? 0 : Math.max(3, Math.min(15, Math.round(7 + Math.sin(vuTick * 0.5) * 3)));
      $$('span', box).forEach((sp, i) => sp.classList.toggle('is-lit', i < lit));
    });
    $$('[data-db-readout]').forEach((ro) => {
      if (off) ro.textContent = L('-∞ dB · 已断开', '-∞ dB · Off');
      else {
        const db = Math.round(-27 + Math.sin(vuTick * 0.45) * 3);
        ro.textContent = L(`${db} dB · 静默待机`, `${db} dB · Ready`);
      }
    });
  }

  /* =====================================================================
   * STATIC CHROME & KEYBOARD WIRING
   * ===================================================================== */
  function initListeners() {
    $$('.lang-link').forEach((b) => b.addEventListener('click', () => {
      state.lang = b.dataset.lang;
      window.RuttaI18n?.persistLang(state.lang);
      const toast = $('#toast-pill');
      if (toast) toast.hidden = true;
      renderAll();
      if (state.settingsOpen) renderSettingsDrawer();
      if (!$('#pair-modal')?.hidden) renderPairModal();
      if (!$('#feed-modal')?.hidden) renderFeedModal();
      if (!$('#preview-modal')?.hidden && lastPreviewApp) openLivePreview(lastPreviewApp, lastPreviewRoute);
    }));

    $('#tl-zoom')?.addEventListener('click', () => {
      state.windowZoomed = !state.windowZoomed;
      syncChrome();
    });

    $('#btn-open-settings')?.addEventListener('click', () => openSettings(state.settingsTab));
    $('#settings-close')?.addEventListener('click', closeSettings);
    $('#settings-drawer')?.addEventListener('click', (e) => {
      if (e.target.id === 'settings-drawer') closeSettings();
    });
    $$('[data-set-tab]').forEach((b) => b.addEventListener('click', () => {
      state.settingsTab = b.dataset.setTab;
      renderSettingsDrawer();
    }));

    $('#account-switcher-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#account-menu');
      const open = menu.hidden;
      $('#menubar-popover').hidden = true;
      menu.hidden = !open;
      $('#account-switcher-btn').setAttribute('aria-expanded', String(open));
    });

    $('#menubar-rutta-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('#menubar-popover');
      const open = pop.hidden;
      $('#account-menu').hidden = true;
      pop.hidden = !open;
      $('#menubar-rutta-btn').setAttribute('aria-expanded', String(open));
    });

    $('#mbp-toggle-mute')?.addEventListener('click', () => { $('#menubar-popover').hidden = true; toggleMuteOrHardCut(); });
    $('#mbp-pullback-5m')?.addEventListener('click', () => { $('#menubar-popover').hidden = true; makeCurrentMomentPrivate(); });
    $('#mbp-open-settings')?.addEventListener('click', () => { $('#menubar-popover').hidden = true; openSettings('audio'); });

    $('#pv-close')?.addEventListener('click', () => { $('#preview-modal').hidden = true; });
    $('#pv-replay')?.addEventListener('click', () => { if (lastPreviewApp) openLivePreview(lastPreviewApp, lastPreviewRoute); });
    $('#pair-close')?.addEventListener('click', () => { $('#pair-modal').hidden = true; });
    $('#feed-close')?.addEventListener('click', () => { $('#feed-modal').hidden = true; });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#account-menu') && !e.target.closest('#account-switcher-btn')) {
        $('#account-menu').hidden = true;
      }
      if (!e.target.closest('#menubar-popover') && !e.target.closest('#menubar-rutta-btn')) {
        $('#menubar-popover').hidden = true;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.settingsOpen) closeSettings();
        $('#preview-modal').hidden = true;
        $('#pair-modal').hidden = true;
        $('#feed-modal').hidden = true;
        $('#menubar-popover').hidden = true;
        $('#account-menu').hidden = true;
      }
    });
  }

  initListeners();
  renderAll();
  if (state.settingsOpen) renderSettingsDrawer();
  if (autoOpenFeed) openFeedModal();
  setInterval(tickMeters, 360);
})();
