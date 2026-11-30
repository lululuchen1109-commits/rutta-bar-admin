/* Rutta for Mac v7 · Authentic Apple macOS HIG Interactive Controller */
(() => {
  'use strict';

  let state = window.createInitialRuttaState();
  try {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'admin') {
      state.currentAccountId = 'admin';
      state.activeTab = 'members';
    } else if (roleParam === 'maya' || roleParam === 'chloe' || roleParam === 'leo') {
      state.currentAccountId = roleParam;
      const hasPending = state.decisions.some(
        (d) => d.status === 'pending' && d.participants.some((p) => p.memberId === roleParam)
      );
      if (!hasPending) state.activeTab = 'memory';
    }
  } catch (_) {}

  let audioCtx = null;
  let sampleTimer = null;
  let micStream = null;
  let quotePlayTimer = null;
  let quotePlayPct = 0;
  let playingQuoteId = null;
  let pendingDeleteMemberId = null;
  let reenrollMemberId = null;
  let sampledVoiceReady = false;
  let lastDeletedDecision = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const t = (key) => (window.RUTTA_I18N[state.lang] && window.RUTTA_I18N[state.lang][key]) || key;
  const pick = (obj) => (typeof obj === 'string' ? obj : (obj && (obj[state.lang] || obj.zh)) || '');

  const ICONS = {
    inbox: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M2.2 9.5h3.1l1.1 1.8h3.2l1.1-1.8h3.1M3.4 3h9.2l1.4 6.5v3.3a1 1 0 01-1 1H3a1 1 0 01-1-1V9.5L3.4 3z"/></svg>',
    book: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2.6" y="2.2" width="10.8" height="11.6" rx="1.8"/><path d="M5.4 5.6h5.2M5.4 8.2h5.2M5.4 10.8h3.2"/></svg>',
    spark: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M8 2l1.4 4.1L13.5 7.5 9.4 8.9 8 13 6.6 8.9 2.5 7.5 6.6 6.1 8 2z"/></svg>',
    wave: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M3 8v0M5.5 5.4v5.2M8 3.2v9.6M10.5 5.4v5.2M13 8v0"/></svg>',
    users: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="6.2" cy="5.5" r="2.3"/><path d="M2.3 13c.7-2 2.1-3 3.9-3s3.2 1 3.9 3"/><circle cx="11.4" cy="6" r="1.7"/><path d="M11.6 10.2c1.2.2 2.1 1 2.6 2.5"/></svg>',
    bar: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="5.3" width="12.4" height="5.4" rx="2"/><circle cx="5" cy="8" r="0.9" fill="currentColor" stroke="none"/><path d="M8.8 8h2.8"/></svg>',
    sliders: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="5.5" cy="4.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="10.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><circle cx="6.8" cy="11.5" r="1.5" fill="currentColor" stroke="none"/></svg>',
    search: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.4"/><path d="M10.4 10.4L13.6 13.6" stroke-linecap="round"/></svg>',
    lock: '<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.3" width="8" height="5.5" rx="1.4"/><path d="M4.8 6.3V4.6a2.2 2.2 0 014.4 0v1.7"/></svg>',
    play: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M3.4 2.2l6.6 3.8-6.6 3.8V2.2z"/></svg>',
    pause: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><rect x="2.6" y="2.2" width="2.3" height="7.6" rx="0.6"/><rect x="7.1" y="2.2" width="2.3" height="7.6" rx="0.6"/></svg>',
    close: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    plus: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>'
  };

  const TOOL_ICONS = {
    linear: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="5.5"/><path d="M3.6 10.6l5.8-5.8M5.4 12.4l7-7M2.8 8.3l4.9-4.9"/></svg>',
    notion: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="2.6" width="10" height="10.8" rx="1.6"/><path d="M5.7 10.7V5.3l4.6 5.4V5.3" stroke-linecap="round"/></svg>',
    slack: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6.2 3v10M9.8 3v10M3 6.2h10M3 9.8h10"/></svg>',
    mcp: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.4" y="3.2" width="11.2" height="9.6" rx="1.8"/><path d="M5.2 6.6L7 8l-1.8 1.4M8.4 9.6h2.4"/></svg>'
  };

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function playSwitchClick(isMute) {
    if (!state.soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isMute ? 300 : 450, now);
      osc.frequency.exponentialRampToValueAtTime(isMute ? 105 : 170, now + 0.024);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (_) {}
  }

  function memberById(id) {
    return state.members.find((m) => m.id === id) || null;
  }

  function deviceById(id) {
    return state.devices.find((d) => d.id === id) || null;
  }

  function isAdmin() {
    return state.currentAccountId === 'admin';
  }

  function signedInMember() {
    if (isAdmin()) return memberById('maya');
    return memberById(state.currentAccountId) || state.members[0];
  }

  function finishLabel(f) {
    if (!f || f === 'none') return t('finishNone');
    return { silver: t('finishSilver'), sky: t('finishSky'), starlight: t('finishStarlight'), midnight: t('finishMidnight') }[f] || f;
  }

  function mountedPhoto(finish) {
    return {
      silver: 'assets/openside-silver.webp',
      midnight: 'assets/openside-midnight.webp',
      sky: 'assets/openside-sky.webp',
      starlight: 'assets/openside-starlight.webp'
    }[finish] || 'assets/openside-silver.webp';
  }

  function renderAvatar(member, size = 'md') {
    const cls = size === 'lg' ? 'avatar avatar-lg' : size === 'sm' ? 'avatar avatar-sm' : 'avatar';
    if (!member) return `<span class="${cls}" style="background:linear-gradient(180deg,#2193FF,#007AFF);color:#fff;">AD</span>`;
    if (member.avatar) return `<img class="${cls}" src="${member.avatar}" alt="${esc(member.name)}">`;
    const bgStyle = member.tint ? ` style="background:${esc(member.tint)};"` : '';
    return `<span class="${cls}"${bgStyle}>${esc(member.initials)}</span>`;
  }

  function showToast(msg, actionLabel = null, onAction = null) {
    const stack = $('#toast-stack');
    if (!actionLabel) $$('.toast:not(.has-action)', stack).forEach((old) => old.remove());
    const el = document.createElement('div');
    el.className = actionLabel ? 'toast has-action' : 'toast';
    el.innerHTML = `<span>${esc(msg)}</span>`;
    if (actionLabel && onAction) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = actionLabel;
      b.addEventListener('click', () => { onAction(); el.remove(); });
      el.appendChild(b);
    }
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.18s';
      setTimeout(() => el.remove(), 180);
    }, actionLabel ? 3800 : 2300);
  }

  /* ---------- Strict Permission & Visibility Queries ---------- */
  function inboxNotesForCurrentAccount() {
    if (isAdmin()) return [];
    return state.decisions.filter(
      (d) => d.status === 'pending' && d.participants.some((p) => p.memberId === state.currentAccountId)
    );
  }

  function sharedMemoryNotes() {
    return state.decisions.filter((d) => d.status === 'synced' || d.status === 'followup');
  }

  function canCurrentAccountPlayAudio(dec) {
    if (isAdmin()) return false;
    return dec.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function switchAccount(accountId, preferredTab = null) {
    stopQuotePlayback();
    state.currentAccountId = accountId;
    $('#account-menu').hidden = true;
    $('#account-switcher-btn').setAttribute('aria-expanded', 'false');

    if (preferredTab) {
      state.activeTab = preferredTab;
    } else if (accountId === 'admin') {
      if (!['members', 'devices', 'workspace', 'memory', 'agent'].includes(state.activeTab)) {
        state.activeTab = 'members';
      } else if (state.activeTab === 'inbox') {
        state.activeTab = 'members';
      }
    } else {
      const hasInbox = inboxNotesForCurrentAccount().length > 0;
      if (['members', 'devices', 'workspace'].includes(state.activeTab)) {
        state.activeTab = hasInbox ? 'inbox' : 'memory';
      } else if (state.activeTab === 'inbox' && !hasInbox) {
        state.activeTab = 'memory';
      }
    }
    renderAll();
  }

  /* =====================================================================
   * APPLE SIDEBAR, ACCOUNT SWITCHER & MACOS MENU BAR SYNC
   * ===================================================================== */
  function syncChrome() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    $('#macos-menubar').hidden = !state.showMenubar;
    $('#toggle-menubar').checked = state.showMenubar;
    $('#toggle-zoom').checked = state.windowZoomed;
    document.body.classList.toggle('has-menubar', state.showMenubar);
    document.body.classList.toggle('clean-shot', state.cleanShot);
    $('#desktop-stage').classList.toggle('is-zoomed', state.windowZoomed);
    $('#osm-clock').textContent = state.lang === 'zh' ? '周四 14:22' : 'Thu 14:22';

    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('.lang-link').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === state.lang));

    // Account Switcher
    const accounts = [
      { id: 'leo', label: 'Leo Park', desc: state.lang === 'zh' ? '成员 · 午夜色 Bar' : 'Member · Midnight Bar', member: memberById('leo') },
      { id: 'maya', label: 'Maya Lin', desc: state.lang === 'zh' ? '成员 · 银色 Bar' : 'Member · Silver Bar', member: memberById('maya') },
      { id: 'chloe', label: 'Chloe Wu', desc: state.lang === 'zh' ? '成员 · 纯声纹席位' : 'Member · Voice seat only', member: memberById('chloe') },
      { id: 'admin', label: state.lang === 'zh' ? '空间管理员' : 'Workspace Admin', desc: state.lang === 'zh' ? '团队席位、硬件与规则' : 'Roster, devices & rules', member: null }
    ];
    const currAcc = accounts.find((a) => a.id === state.currentAccountId) || accounts[0];
    $('#sb-acc-avatar').innerHTML = renderAvatar(currAcc.member);
    $('#sb-acc-name').textContent = currAcc.label;
    $('#sb-acc-role').textContent = currAcc.desc;

    $('#account-menu-items').innerHTML = accounts.map((a) => `
      <button type="button" class="acc-option ${a.id === state.currentAccountId ? 'is-current' : ''}" data-switch-acc="${a.id}">
        ${renderAvatar(a.member, 'sm')}
        <span class="acc-opt-meta">
          <span>${esc(a.label)}</span>
          <small>${esc(a.desc)}</small>
        </span>
        ${a.id === state.currentAccountId ? '<span class="acc-check">✓</span>' : ''}
      </button>
    `).join('');
    $$('[data-switch-acc]', $('#account-menu-items')).forEach((b) => {
      b.addEventListener('click', () => switchAccount(b.dataset.switchAcc));
    });

    // Apple Source List Navigation with Colored Squircle Icons
    const navEl = $('#rail-nav');
    const inboxCnt = inboxNotesForCurrentAccount().length;
    const memoryCnt = sharedMemoryNotes().length;
    const enrolledCnt = state.members.filter((m) => m.status === 'enrolled').length;

    if (isAdmin()) {
      navEl.innerHTML = `
        <div class="sb-group-title">${t('grpAdmin')}</div>
        <button type="button" class="sb-item ${state.activeTab === 'members' ? 'is-active' : ''}" data-tab="members">
          <span class="sb-squircle sq-blue">${ICONS.users}</span>
          <span>${t('navMembers')}</span>
          <span class="sb-count" id="nav-count-members">${enrolledCnt}/${state.members.length}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'devices' ? 'is-active' : ''}" data-tab="devices">
          <span class="sb-squircle sq-indigo">${ICONS.bar}</span>
          <span>${t('navDevices')}</span>
          <span class="sb-count">${state.devices.length}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'workspace' ? 'is-active' : ''}" data-tab="workspace">
          <span class="sb-squircle sq-gray">${ICONS.sliders}</span>
          <span>${t('navWorkspace')}</span>
        </button>

        <div class="sb-group-title">${t('grpWork')}</div>
        <button type="button" class="sb-item ${state.activeTab === 'memory' ? 'is-active' : ''}" data-tab="memory">
          <span class="sb-squircle sq-amber">${ICONS.book}</span>
          <span>${t('navMemory')}</span>
          <span class="sb-count" id="nav-count-memory">${memoryCnt}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'agent' ? 'is-active' : ''}" data-tab="agent">
          <span class="sb-squircle sq-purple">${ICONS.spark}</span>
          <span>${t('navAgent')}</span>
        </button>
      `;
    } else {
      const me = signedInMember();
      const visShort = me.visibility === 'team'
        ? (state.lang === 'zh' ? '互通' : 'Team')
        : me.visibility === 'self'
          ? (state.lang === 'zh' ? '仅本机' : 'Self')
          : '30m';
      navEl.innerHTML = `
        <div class="sb-group-title">${t('grpWork')}</div>
        <button type="button" class="sb-item ${state.activeTab === 'inbox' ? 'is-active' : ''}" data-tab="inbox">
          <span class="sb-squircle sq-blue">${ICONS.inbox}</span>
          <span>${t('navInbox')}</span>
          ${inboxCnt > 0 ? `<span class="sb-count is-unread" id="nav-count-inbox">${inboxCnt}</span>` : '<span class="sb-count">0</span>'}
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'memory' ? 'is-active' : ''}" data-tab="memory">
          <span class="sb-squircle sq-amber">${ICONS.book}</span>
          <span>${t('navMemory')}</span>
          <span class="sb-count">${memoryCnt}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'agent' ? 'is-active' : ''}" data-tab="agent">
          <span class="sb-squircle sq-purple">${ICONS.spark}</span>
          <span>${t('navAgent')}</span>
        </button>

        <div class="sb-group-title">${t('grpPersonal')}</div>
        <button type="button" class="sb-item ${state.activeTab === 'my-voice' ? 'is-active' : ''}" data-tab="my-voice">
          <span class="sb-squircle sq-green">${ICONS.wave}</span>
          <span>${t('navMyVoice')}</span>
          <span class="sb-count">${visShort}</span>
        </button>
      `;
    }

    $$('.sb-item', navEl).forEach((b) => {
      b.addEventListener('click', () => {
        stopQuotePlayback();
        state.activeTab = b.dataset.tab;
        renderAll();
      });
    });

    // Bottom Dock Hardware Card & Top Menu Bar
    const me = signedInMember();
    const myDev = me?.deviceId ? deviceById(me.deviceId) : null;
    const hwThumb = $('#sidebar-hw-thumb');

    if (isAdmin()) {
      const onlineDevs = state.devices.filter((d) => d.state !== 'muted').length;
      hwThumb.src = 'assets/openside-silver.webp';
      $('#sidebar-led-dot').className = `led-dot ${state.multiBarSync ? 'is-speaking' : 'is-ready'}`;
      $('#sidebar-hw-label').textContent = state.lang === 'zh' ? `${onlineDevs} 台硬件在线` : `${onlineDevs} Bars online`;
      $('#sidebar-hw-sub').textContent = state.lang === 'zh' ? `${enrolledCnt} 位成员已录入声纹` : `${enrolledCnt} enrolled voiceprints`;
    } else if (!myDev) {
      hwThumb.src = 'assets/openside-starlight.webp';
      $('#sidebar-led-dot').className = 'led-dot is-off';
      $('#sidebar-hw-label').textContent = state.lang === 'zh' ? '无个人 Rutta Bar' : 'Voice seat only';
      $('#sidebar-hw-sub').textContent = me.visibility === 'team'
        ? (state.lang === 'zh' ? '会议室与同事设备可识别' : 'Shared & team Bars active')
        : (state.lang === 'zh' ? '仅公共会议室设备可识别' : 'Shared room Bars only');
    } else {
      const isMuted = myDev.state === 'muted';
      const dotCls = isMuted ? 'is-muted' : me.visibility === 'pause30' ? 'is-off' : 'is-ready';
      hwThumb.src = mountedPhoto(myDev.finish);
      $('#sidebar-led-dot').className = `led-dot ${dotCls}`;
      $('#sidebar-hw-label').textContent = `${finishLabel(myDev.finish)} Rutta Bar`;
      $('#sidebar-hw-sub').textContent = isMuted
        ? (state.lang === 'zh' ? '物理静音已拨下' : 'Hardware muted')
        : `${me.visibility === 'team' ? t('visTeam') : me.visibility === 'self' ? t('visSelf') : t('visPause')}`;
    }

    // Menu Bar Status & Popover
    const barUnit = myDev || state.devices[0];
    const barMuted = barUnit.state === 'muted';
    const mbDot = barMuted ? 'is-muted' : me.visibility === 'pause30' ? 'is-off' : state.multiBarSync ? 'is-speaking' : 'is-ready';
    const mbText = barMuted
      ? (state.lang === 'zh' ? '物理静音中' : 'Muted')
      : me.visibility === 'pause30'
        ? (state.lang === 'zh' ? '已暂停 30m' : 'Paused 30m')
        : state.multiBarSync
          ? (state.lang === 'zh' ? '同频拾音中' : 'Syncing')
          : (state.lang === 'zh' ? '待机呼吸绿灯' : 'Ready');

    $('#mb-status-dot').className = `led-dot ${mbDot}`;
    $('#mb-status-label').textContent = mbText;

    $('#mp-header').innerHTML = `
      <img class="mp-thumb" src="${mountedPhoto(barUnit.finish)}" alt="">
      <div style="min-width:0;flex:1;">
        <div class="mp-title">${esc(pick(barUnit.name))}</div>
        <div class="mp-sub">${finishLabel(barUnit.finish)} · ${barMuted ? (state.lang === 'zh' ? '硬件静音' : 'Muted') : 'USB-C'}</div>
      </div>
      <span class="tag ${barMuted ? 'tag-orange' : 'tag-green'}">${barMuted ? (state.lang === 'zh' ? '静音' : 'Muted') : (state.lang === 'zh' ? '在线' : 'Ready')}</span>
    `;
    $$('#mbp-vis-grid .apple-seg-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.setVis === me.visibility);
    });
  }

  /* =====================================================================
   * MACOS TOP-RIGHT BANNERS
   * ===================================================================== */
  function showDraftBanner(decId) {
    const dec = state.decisions.find((d) => d.id === decId) || state.decisions[0];
    if (!dec) return;
    const dev = deviceById(dec.deviceId);
    const meId = isAdmin() ? 'leo' : state.currentAccountId;
    const myPart = dec.participants.find((p) => p.memberId === meId);

    const fc = $('#floating-card');
    fc.hidden = false;
    fc.innerHTML = `
      <div class="mb-head">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-speaking"></span>Rutta · ${esc(pick(dec.when))}</span>
        <button type="button" class="btn-icon" id="fc-close-btn" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="mb-title">${esc(pick(dec.title))}</div>
      <div class="mb-desc">
        ${dev ? `${esc(pick(dev.name))} · ` : ''}
        ${dec.status === 'synced'
          ? (state.lang === 'zh' ? '已归档至团队记忆并同步工具。' : 'Archived to Team Memory & synced.')
          : (state.lang === 'zh' ? '目前仅在场参与人可见，确认后同步至团队记忆。' : 'Visible only to participants until confirmed.')}
      </div>
      <div class="mb-actions">
        <button type="button" class="btn btn-default btn-sm" id="fc-view-btn">${state.lang === 'zh' ? '查看详情' : 'Open'}</button>
        ${myPart && !myPart.confirmed && dec.status === 'pending'
          ? `<button type="button" class="btn btn-primary btn-sm" id="fc-confirm-self">${state.lang === 'zh' ? '确认并共享' : 'Confirm & share'}</button>`
          : ''}
      </div>
    `;
    $('#fc-close-btn', fc).addEventListener('click', () => { fc.hidden = true; });
    $('#fc-view-btn', fc).addEventListener('click', () => {
      fc.hidden = true;
      if (isAdmin()) switchAccount('leo', 'inbox');
      else {
        state.activeTab = dec.status === 'pending' ? 'inbox' : 'memory';
        if (dec.status === 'pending') state.selectedInboxId = dec.id;
        else state.selectedMemoryId = dec.id;
        renderAll();
      }
    });
    $('#fc-confirm-self', fc)?.addEventListener('click', () => {
      confirmForMember(dec.id, meId);
      fc.hidden = true;
    });
  }

  function showGateBanner(kind) {
    const fc = $('#floating-card');
    fc.hidden = false;
    const isPeer = kind === 'peer';
    fc.innerHTML = `
      <div class="mb-head">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-off"></span>Rutta · ${state.lang === 'zh' ? '声纹过滤提示' : 'Voiceprint Filter'}</span>
        <button type="button" class="btn-icon" id="fc-close-btn" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="mb-title">${isPeer
        ? (state.lang === 'zh' ? '同事设备已忽略 Leo 的发言' : 'Teammate’s Bar ignored Leo’s voice')
        : (state.lang === 'zh' ? '1 位未加入成员发言未记录' : '1 unenrolled speaker not recorded')}</div>
      <div class="mb-desc">${isPeer
        ? (state.lang === 'zh' ? 'Leo 将识别范围设为「仅本机」：在工位小会中，其他同事的 Rutta Bar 遇到其声音不亮灯、不保存，亦不参与多机合并。' : 'Leo set scope to My Mac only. Other Bars keep their LED dark and drop his speech.')
        : (state.lang === 'zh' ? '未匹配到团队声纹库，设备指示灯保持熄灭，音频片段未转写、未保存。' : 'Voice did not match the team roster. Top LED stayed dark and audio was discarded.')}</div>
    `;
    $('#fc-close-btn', fc).addEventListener('click', () => { fc.hidden = true; });
  }

  /* =====================================================================
   * VIEW 1 & 2: APPLE MAIL / NOTES SPLIT VIEW (INBOX & TEAM MEMORY)
   * ===================================================================== */
  function renderNotesSplitView(mode) {
    const isInbox = mode === 'inbox';
    const rawList = isInbox ? inboxNotesForCurrentAccount() : sharedMemoryNotes();

    const q = state.memorySearch.trim().toLowerCase();
    const list = rawList.filter((d) => {
      if (!isInbox && state.memoryFilter !== 'all' && d.status !== state.memoryFilter) return false;
      if (!q) return true;
      return pick(d.title).toLowerCase().includes(q) || pick(d.summary).toLowerCase().includes(q);
    });

    const selKey = isInbox ? 'selectedInboxId' : 'selectedMemoryId';
    let selected = list.find((d) => d.id === state[selKey]) || list[0] || null;
    if (selected) state[selKey] = selected.id;

    const me = signedInMember();
    const myDev = !isAdmin() && me?.deviceId ? deviceById(me.deviceId) : null;

    const quickRoleSwitchBtn = isAdmin()
      ? `<button type="button" class="btn btn-default btn-sm" id="quick-switch-role">${state.lang === 'zh' ? '切到成员视角 (Leo)' : 'View as Leo'}</button>`
      : `<button type="button" class="btn btn-default btn-sm" id="quick-switch-role">${state.lang === 'zh' ? '管理后台' : 'Admin Console'}</button>`;

    return `
      <div class="split-layout">
        <div class="col-list">
          <div class="pane-bar">
            <span class="pb-title">${isInbox ? t('navInbox') : t('navMemory')}</span>
            <span class="pb-meta">${isInbox
              ? (state.lang === 'zh' ? `${list.length} 条待确认` : `${list.length} pending`)
              : (state.lang === 'zh' ? `${list.length} 条共享记忆` : `${list.length} notes`)}</span>
          </div>

          ${!isInbox ? `
            <div class="list-filter-bar">
              <div class="search-field">
                ${ICONS.search}
                <input type="search" id="mem-search-input" value="${esc(state.memorySearch)}" placeholder="${state.lang === 'zh' ? '搜索决定与待办…' : 'Search notes…'}">
              </div>
              <div class="apple-seg" style="width:100%;">
                <button type="button" class="apple-seg-btn ${state.memoryFilter === 'all' ? 'is-active' : ''}" data-mem-filter="all">${state.lang === 'zh' ? '全部' : 'All'}</button>
                <button type="button" class="apple-seg-btn ${state.memoryFilter === 'synced' ? 'is-active' : ''}" data-mem-filter="synced">${state.lang === 'zh' ? '已归档' : 'Confirmed'}</button>
                <button type="button" class="apple-seg-btn ${state.memoryFilter === 'followup' ? 'is-active' : ''}" data-mem-filter="followup">${state.lang === 'zh' ? '待认领' : 'Unassigned'}</button>
              </div>
            </div>
          ` : ''}

          <div class="scroll-y">
            <div class="feed-pad">
              ${isInbox && list.length > 0 ? `
                <div class="feed-section-head">
                  <span>${state.lang === 'zh' ? '待你确认（私密）' : 'Awaiting your confirmation'}</span>
                  <span>${list.length}</span>
                </div>
              ` : ''}

              ${list.length === 0
                ? `<div style="padding:36px 16px 24px;text-align:center;color:var(--label-3);font-size:12.5px;">
                    ${isInbox
                      ? (state.lang === 'zh' ? '当前没有待你确认的私密草稿。<br><span style="font-size:11.5px;">未参与的小会草稿对非在场成员不可见</span>' : 'No unconfirmed drafts waiting for you.')
                      : (state.lang === 'zh' ? '没有匹配的团队记录' : 'No matching team notes')}
                  </div>`
                : list.map((d) => {
                    const dotCls = d.status === 'pending' ? 'is-speaking' : d.status === 'synced' ? 'is-ready' : 'is-off';
                    const dev = deviceById(d.deviceId);
                    const avatars = d.participants.map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
                    return `
                      <button type="button" class="note-row ${selected && selected.id === d.id ? 'is-selected' : ''}" data-pick-note="${d.id}">
                        <div class="nr-meta">
                          <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot ${dotCls}"></span>${esc(pick(d.when))}</span>
                          ${d.visitorDropped > 0 ? `<span class="tag tag-neutral" style="padding:1px 6px;font-size:10px;">${state.lang === 'zh' ? '已滤访客' : 'Visitor ignored'}</span>` : ''}
                        </div>
                        <div class="nr-title">${esc(pick(d.title))}</div>
                        <div class="nr-sub">
                          <span class="avatar-stack">${avatars}</span>
                          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${dev ? esc(pick(dev.name)) : esc(pick(d.place))}</span>
                        </div>
                      </button>
                    `;
                  }).join('')
              }

              ${isInbox ? (() => {
                const myArchived = sharedMemoryNotes().filter((d) => d.participants.some((p) => p.memberId === state.currentAccountId));
                if (!myArchived.length) return '';
                return `
                  <div class="feed-section-head is-secondary">
                    <span>${state.lang === 'zh' ? '最近参与归档' : 'Recently archived'}</span>
                    <span>${state.lang === 'zh' ? '团队记忆' : 'Team Memory'}</span>
                  </div>
                  ${myArchived.map((d) => {
                    const avatars = d.participants.map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
                    return `
                      <button type="button" class="note-row is-archived-hint" data-jump-memory="${d.id}">
                        <div class="nr-meta">
                          <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-ready"></span>${esc(pick(d.when))}</span>
                          <span style="color:var(--apple-green-text);font-weight:550;">${state.lang === 'zh' ? '已归档 ✓' : 'Archived ✓'}</span>
                        </div>
                        <div class="nr-title">${esc(pick(d.title))}</div>
                        <div class="nr-sub">
                          <span class="avatar-stack">${avatars}</span>
                          <span>${esc(pick(d.place))}</span>
                        </div>
                      </button>
                    `;
                  }).join('')}
                `;
              })() : ''}
            </div>
          </div>
        </div>

        <div class="col-detail">
          <div class="pane-bar">
            <span class="pb-meta">
              ${selected
                ? (selected.status === 'pending'
                    ? (state.lang === 'zh' ? '私密草稿 · 确认前仅在场成员可见' : 'Private draft · Visible only to participants')
                    : (state.lang === 'zh' ? '团队共享记忆 · 已向工作流与本地 MCP 开放文字结论' : 'Team Memory · Text shared via workflows & MCP'))
                : ''}
            </span>
            <div style="display:flex;align-items:center;gap:8px;">
              ${quickRoleSwitchBtn}
            </div>
          </div>

          <div class="scroll-y">
            <div class="detail-scroll-pad">
              ${isInbox && !isAdmin() ? `
                <div class="quick-bar-strip">
                  <div class="qbs-left">
                    <img class="qbs-thumb" src="${myDev ? mountedPhoto(myDev.finish) : 'assets/openside-starlight.webp'}" alt="">
                    <div class="qbs-info">
                      <strong>
                        <span class="led-dot ${myDev?.state === 'muted' ? 'is-muted' : me.visibility === 'pause30' ? 'is-off' : 'is-ready'}"></span>
                        <span>${esc(me.name)} · ${myDev ? `${finishLabel(myDev.finish)} Rutta Bar` : (state.lang === 'zh' ? '纯声纹席位' : 'Voice seat')}</span>
                      </strong>
                      <small>${me.visibility === 'team'
                        ? (state.lang === 'zh' ? '小会时同事的 Bar 可识别你，草稿经你确认后才共享' : 'Teammates’ Bars can recognize you; drafts stay private until confirmed')
                        : me.visibility === 'self'
                          ? (state.lang === 'zh' ? '同事个人设备已忽略你的声音，仅本机与会议室识别' : 'Teammates’ personal Bars ignore your voice')
                          : (state.lang === 'zh' ? '所有设备已暂停识别你的声纹 30 分钟' : 'All Bars paused for your voice for 30 minutes')}</small>
                    </div>
                  </div>
                  <div class="qbs-right">
                    <span class="qbs-scope-label">${state.lang === 'zh' ? '谁可收录我' : 'Scope'}</span>
                    <div class="apple-seg">
                      <button type="button" class="apple-seg-btn ${me.visibility === 'team' ? 'is-active' : ''}" data-quick-vis="team">${state.lang === 'zh' ? '同团队' : 'Team'}</button>
                      <button type="button" class="apple-seg-btn ${me.visibility === 'self' ? 'is-active' : ''}" data-quick-vis="self">${state.lang === 'zh' ? '仅本机' : 'My Mac'}</button>
                      <button type="button" class="apple-seg-btn ${me.visibility === 'pause30' ? 'is-active' : ''}" data-quick-vis="pause30">${state.lang === 'zh' ? '暂停 30m' : '30m'}</button>
                    </div>
                  </div>
                </div>
              ` : ''}

              ${selected ? renderNoteArticle(selected) : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderNoteArticle(dec) {
    const dev = deviceById(dec.deviceId);
    const canPlay = canCurrentAccountPlayAudio(dec);
    const isPlaying = playingQuoteId === dec.id;
    const myPart = !isAdmin() ? dec.participants.find((p) => p.memberId === state.currentAccountId) : null;
    const partNames = dec.participants.map((p) => memberById(p.memberId)?.name.split(' ')[0]).filter(Boolean).join('、');
    const firstSpk = dec.quotes[0]?.speakerId;

    return `
      <article class="doc-sheet">
        <header>
          <div class="doc-byline">
            <span>${esc(pick(dec.when))}</span>
            <span>·</span>
            <span>${esc(pick(dec.place))}</span>
            ${dev ? `<span>·</span><span style="display:inline-flex;align-items:center;gap:5px;"><i class="swatch sw-${dev.finish}"></i>${esc(pick(dev.name))}</span>` : ''}
            ${dec.status === 'pending'
              ? `<span class="tag tag-amber" style="margin-left:auto;">${state.lang === 'zh' ? '私密草稿 · 待确认' : 'Private draft'}</span>`
              : `<span class="tag tag-green" style="margin-left:auto;">${state.lang === 'zh' ? '已归档至团队记忆' : 'Confirmed'}</span>`}
          </div>
          <h1 class="doc-title">${esc(pick(dec.title))}</h1>
          <p class="doc-summary">${esc(pick(dec.summary))}</p>
        </header>

        ${dec.status === 'pending' ? `
          <div class="draft-gate-bar">
            <div class="dgb-status">
              ${dec.participants.map((p) => {
                const m = memberById(p.memberId);
                const first = m ? m.name.split(' ')[0] : '?';
                return `
                  <span class="participant-chip ${p.confirmed ? 'is-confirmed' : ''}">
                    ${renderAvatar(m, 'sm')}
                    <span>${esc(first)} · ${p.confirmed ? (state.lang === 'zh' ? '已确认 ✓' : 'Confirmed ✓') : (state.lang === 'zh' ? '待确认' : 'Pending')}</span>
                  </span>
                `;
              }).join('')}
            </div>

            <div style="display:flex;align-items:center;gap:8px;">
              ${myPart && !myPart.confirmed ? `
                <button type="button" class="btn btn-default btn-sm" data-confirm-and-agent="${dec.id}">${state.lang === 'zh' ? '确认并交给 Agent' : 'Confirm & ask Agent'}</button>
                <button type="button" class="btn btn-primary btn-sm" data-confirm-self="${dec.id}">${state.lang === 'zh' ? '我已确认并共享' : 'Confirm & share'}</button>
              ` : `
                <button type="button" class="btn btn-default btn-sm" id="btn-nudge-peer">${state.lang === 'zh' ? '提醒对方确认' : 'Send reminder'}</button>
              `}
            </div>
          </div>
        ` : `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:12px;color:var(--label-3);">${state.lang === 'zh' ? '已同步至：' : 'Synced to:'}</span>
              ${dec.syncedTargets.map((tg) => `<span class="tag tag-blue">✓ ${esc(tg)}</span>`).join('')}
            </div>
            <button type="button" class="btn btn-tinted btn-sm" data-ask-agent-note="${dec.id}">${state.lang === 'zh' ? '交给 Agent 跟进 →' : 'Hand off to Agent →'}</button>
          </div>
        `}

        <!-- Apple Reminders-Style Action Items -->
        <section class="doc-section">
          <div class="ds-head">
            <span class="ds-label">${state.lang === 'zh' ? '提取的待办与负责人' : 'Action Items'}</span>
          </div>
          <div class="task-list">
            ${dec.tasks.map((task) => {
              const owner = memberById(task.ownerId);
              return `
                <div class="task-item">
                  <div class="ti-left">
                    <button type="button" class="ti-check ${task.done ? 'is-checked' : ''}" data-toggle-task="${dec.id}:${task.id}" aria-label="Toggle task">${task.done ? '✓' : ''}</button>
                    <span class="ti-text ${task.done ? 'is-done' : ''}">${esc(pick(task.text))}</span>
                  </div>
                  <div class="ti-right">
                    ${!owner ? `
                      <select class="btn btn-default btn-sm" style="height:24px;padding:0 8px;font-size:11.5px;" data-assign-task="${dec.id}:${task.id}">
                        <option value="">${state.lang === 'zh' ? '认领或指派…' : 'Assign…'}</option>
                        ${state.members.filter((m) => m.status === 'enrolled').map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
                      </select>
                    ` : `
                      <span style="display:inline-flex;align-items:center;gap:5px;">${renderAvatar(owner, 'sm')}<span>${esc(owner.name.split(' ')[0])}</span></span>
                    `}
                    <span style="color:var(--label-3);font-family:var(--mono);font-size:11px;">${esc(pick(task.due))}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <!-- Apple Voice Memos-Style Source Audio & Verbatim Quotes -->
        <section class="doc-section">
          <div class="ds-head">
            <span class="ds-label">${state.lang === 'zh' ? '双轨声纹核对片段' : 'Source Voice Excerpt'} (${dec.clipDuration})</span>
            <span style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--label-3);">
              ${ICONS.lock}
              <span>${state.lang === 'zh' ? `仅当时在场的 ${partNames} 可回放 · 7 天后自动抹除` : `Audio restricted to ${partNames}`}</span>
            </span>
          </div>

          ${canPlay ? `
            <div class="audio-strip">
              <button type="button" class="audio-play" data-play-quote="${dec.id}" aria-label="Play excerpt">
                ${isPlaying ? ICONS.pause : ICONS.play}
              </button>
              <div class="audio-bars" id="qd-wave-${dec.id}">
                ${Array.from({ length: 64 }, (_, i) => {
                  const h = 24 + ((i * 37 + 15) % 72);
                  const played = isPlaying ? (i / 64) <= quotePlayPct : i < 16;
                  const spk2 = i >= 30;
                  return `<span class="${played ? 'is-played' : ''} ${spk2 ? 'is-spk-2' : ''}" style="height:${h}%"></span>`;
                }).join('')}
              </div>
              <span class="audio-time" id="qd-time-${dec.id}">${isPlaying ? formatClipTime(dec.clipDuration, quotePlayPct) : `0:00 / ${dec.clipDuration}`}</span>
            </div>

            <div class="quote-list">
              ${dec.quotes.map((q) => {
                const spk = memberById(q.speakerId);
                const isFirst = q.speakerId === firstSpk;
                return `
                  <div class="quote-line">
                    <span class="quote-ts">${q.ts}</span>
                    <strong class="${isFirst ? 'is-spk-1' : 'is-spk-2'}">${esc(spk ? spk.name.split(' ')[0] : '')}</strong>
                    <span>${esc(pick(q))}</span>
                  </div>
                `;
              }).join('')}
            </div>

            <div style="display:flex;justify-content:flex-end;padding-top:2px;">
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--apple-red);" data-delete-dec="${dec.id}">
                ${state.lang === 'zh' ? '删除此条记录与原声' : 'Delete note & audio'}
              </button>
            </div>
          ` : `
            <div class="locked-audio-line">
              <span style="display:inline-flex;align-items:center;gap:8px;">
                ${ICONS.lock}
                <span>${isAdmin()
                  ? (state.lang === 'zh' ? '当前为空间管理员身份：仅展示已确认的文字结论，无权调取对话原始录音。' : 'Signed in as Workspace Admin: confirmed text is visible, raw audio is locked.')
                  : (state.lang === 'zh' ? `你未参与本场对话：可查阅团队公开文字结论，原声片段仅对 ${partNames} 开放。` : `You were not present in this huddle: audio is accessible only to ${partNames}.`)}</span>
              </span>
              <button type="button" class="btn btn-default btn-sm" data-switch-present="${dec.participants[0]?.memberId || 'maya'}">
                ${state.lang === 'zh' ? `切到在场人 (${memberById(dec.participants[0]?.memberId)?.name.split(' ')[0] || 'Maya'}) 试听` : 'Switch to participant'}
              </button>
            </div>
          `}
        </section>
      </article>
    `;
  }

  function formatClipTime(totalStr, pct) {
    const parts = totalStr.split(':').map(Number);
    const sec = (parts[0] || 0) * 60 + (parts[1] || 12);
    return `0:${String(Math.min(sec, Math.round(sec * pct))).padStart(2, '0')} / ${totalStr}`;
  }

  /* =====================================================================
   * VIEW 3: MY VOICE & BAR (APPLE SYSTEM SETTINGS · AIRPODS & AIRDROP STYLE)
   * ===================================================================== */
  function renderMyVoiceView() {
    const me = signedInMember();
    const myDev = me.deviceId ? deviceById(me.deviceId) : null;
    const isMuted = myDev?.state === 'muted';

    let photoSrc = myDev ? mountedPhoto(myDev.finish) : 'assets/openside-silver.webp';
    if (myDev && state.hwPhotoMode === 'macro') {
      photoSrc = isMuted ? 'assets/macro-mute.webp' : 'assets/macro-ready.webp';
    } else if (myDev && state.hwPhotoMode === 'closed') {
      photoSrc = 'assets/closedside-1200.webp';
    }

    const scopeOptions = [
      {
        id: 'team',
        title: state.lang === 'zh' ? '允许同团队成员的设备识别我（默认）' : 'Allow teammates’ Rutta Bars (Default)',
        desc: state.lang === 'zh'
          ? '在工位旁或会议室与同事讨论时，对方电脑上的 Rutta Bar 可以识别你的声纹；生成的记录会同步进入你的收件箱，确认后才共享。'
          : 'During huddles, a teammate’s Bar can recognize your voice and send the private draft to your Inbox for confirmation.'
      },
      {
        id: 'self',
        title: state.lang === 'zh' ? '仅我本机（及公共会议室设备）可识别' : 'My own Mac & shared meeting rooms only',
        desc: state.lang === 'zh'
          ? '与同事开小会时，同事个人电脑上的 Rutta Bar 遇到你的声音保持熄灯、不转写、不保存，也不参与多机记录合并。'
          : 'Other teammates’ personal Bars treat your voice like an external visitor—LED stays dark and speech is dropped.'
      },
      {
        id: 'pause30',
        title: state.lang === 'zh' ? '临时暂停识别 30 分钟' : 'Pause my voiceprint for 30 minutes',
        desc: state.lang === 'zh'
          ? '聊私人话题时一键开启，30 分钟内团队所有 Rutta Bar 均忽略你的声音，到期自动恢复。'
          : 'All Rutta Bars ignore your voice for the next 30 minutes, then resume automatically.'
      }
    ];

    return `
      <div class="pane-bar">
        <span class="pb-title">${t('navMyVoice')} · ${esc(me.name)}</span>
        <button type="button" class="btn btn-default btn-sm" id="btn-sim-peer-huddle">${state.lang === 'zh' ? '模拟在同事工位旁说话' : 'Simulate huddle at colleague’s desk'}</button>
      </div>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <!-- Left: AirPods-Style Hardware Showcase & Settings Group -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <div class="apple-section-label">
                  <span>${state.lang === 'zh' ? '本机硬件与物理开关' : 'Paired Rutta Bar'}</span>
                  ${myDev ? `
                    <div class="apple-seg">
                      <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'mounted' ? 'is-active' : ''}" data-photo-mode="mounted">${state.lang === 'zh' ? '装机' : 'Mounted'}</button>
                      <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'macro' ? 'is-active' : ''}" data-photo-mode="macro">${state.lang === 'zh' ? '静音滑键' : 'Switch'}</button>
                      <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'closed' ? 'is-active' : ''}" data-photo-mode="closed">${state.lang === 'zh' ? '合盖' : 'Closed'}</button>
                    </div>
                  ` : ''}
                </div>

                ${myDev ? `
                  <div class="apple-card">
                    <div style="padding:12px;">
                      <div class="hw-frame is-${state.hwPhotoMode}">
                        <img src="${photoSrc}" alt="${finishLabel(myDev.finish)} Rutta Bar">
                        <span class="hw-glass-pill">
                          <span class="led-dot ${isMuted ? 'is-muted' : 'is-ready'}"></span>
                          <span>${isMuted
                            ? (state.lang === 'zh' ? '物理静音 · 橙标露出' : 'Muted · Orange mark')
                            : `${finishLabel(myDev.finish)} · USB-C`}</span>
                        </span>
                        ${state.hwPhotoMode !== 'mounted' && myDev.finish !== 'silver' ? `
                          <span class="hw-caption">${state.lang === 'zh' ? '银色机身结构特写示意' : 'Silver detail view'}</span>
                        ` : ''}
                      </div>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '侧边机械静音滑键' : 'Mechanical mute switch'}</span>
                      <span style="display:inline-flex;align-items:center;gap:8px;">
                        <span class="tag ${isMuted ? 'tag-orange' : 'tag-green'}">${isMuted ? (state.lang === 'zh' ? '已切断麦克风' : 'Mic cut') : (state.lang === 'zh' ? '呼吸绿灯待机' : 'Ready')}</span>
                        <button type="button" class="btn btn-default btn-sm" id="btn-toggle-my-mute">${isMuted ? (state.lang === 'zh' ? '推回开启' : 'Unmute') : (state.lang === 'zh' ? '拨下静音' : 'Slide mute')}</button>
                      </span>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? 'Mac 合盖休眠继续待机' : 'Stay active when lid closed'}</span>
                      <button type="button" class="switch" role="switch" aria-checked="${myDev.lidStandby}" id="btn-toggle-my-lid"></button>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '我的声纹样本' : 'Voiceprint calibration'}</span>
                      <span style="display:inline-flex;align-items:center;gap:10px;">
                        <span class="mini-sig">${me.bars.map((h) => `<span style="height:${Math.round(h * 0.16)}px"></span>`).join('')}</span>
                        <button type="button" class="btn btn-default btn-sm" id="btn-self-recalibrate">${state.lang === 'zh' ? '重新校准' : 'Recalibrate'}</button>
                      </span>
                    </div>
                  </div>
                ` : `
                  <div class="apple-card apple-card-pad" style="display:flex;flex-direction:column;gap:12px;">
                    <div class="hw-frame-empty">
                      <strong style="color:var(--label);font-size:13.5px;">${state.lang === 'zh' ? '当前账号未绑定个人 Rutta Bar' : 'No personal Rutta Bar assigned'}</strong>
                      <span>${state.lang === 'zh' ? '你已加入团队声纹库：在「会议室 B」公共设备旁，或开启互通后在同事工位讨论时，系统仍能准确识别你的发言并推送待办。' : 'Your voiceprint is active on shared conference room Bars and opted-in huddles.'}</span>
                    </div>
                    <div class="prop-row" style="padding:8px 2px 0;">
                      <span>${state.lang === 'zh' ? '我的声纹样本' : 'Voiceprint calibration'}</span>
                      <span style="display:inline-flex;align-items:center;gap:10px;">
                        <span class="mini-sig">${me.bars.map((h) => `<span style="height:${Math.round(h * 0.16)}px"></span>`).join('')}</span>
                        <button type="button" class="btn btn-default btn-sm" id="btn-self-recalibrate">${state.lang === 'zh' ? '重新校准' : 'Recalibrate'}</button>
                      </span>
                    </div>
                  </div>
                `}
              </div>
            </div>

            <!-- Right: AirDrop-Style "Who Can Recognize My Voice" Grouped Radio List -->
            <div>
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '谁的设备可以识别我的声音' : 'Voiceprint Recognition Scope'}</span>
                <span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅本人可改' : 'Member-only'}</span>
              </div>
              <div class="apple-radio-group">
                ${scopeOptions.map((opt) => `
                  <button type="button" class="apple-radio-row ${me.visibility === opt.id ? 'is-selected' : ''}" data-pick-vis="${opt.id}">
                    <div>
                      <div class="rr-title">${esc(opt.title)}</div>
                      <p class="rr-desc">${esc(opt.desc)}</p>
                    </div>
                    <span class="rr-check" aria-hidden="true">✓</span>
                  </button>
                `).join('')}
              </div>
              <p style="font-size:11.5px;color:var(--label-3);padding:9px 12px 0;line-height:1.5;">
                ${state.lang === 'zh'
                  ? '就像隔空投送（AirDrop）的可见范围一样，你可以随时一键收窄或暂停跨设备识别，空间管理员在后台无法代为开启。'
                  : 'Just like AirDrop receiving settings, you control cross-device voice recognition at all times—workspace admins cannot override it.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =====================================================================
   * VIEW 4: ASK RUTTA / AGENT (SPOTLIGHT + APPLE INTELLIGENCE CLARITY)
   * ===================================================================== */
  function renderAgentView() {
    if (!state.agentDraft) buildAgentDraft(state.agentPreset || 'client-email');
    const presets = state.lang === 'zh'
      ? [
          { id: 'client-email', label: '根据已确认的排期变更起草客户通知邮件' },
          { id: 'linear-task', label: '整理银色样机测试固件的 Linear 任务说明' },
          { id: 'why-silver', label: '查一下为什么首轮测试选了银色样机？' }
        ]
      : [
          { id: 'client-email', label: 'Draft customer update from confirmed launch schedule' },
          { id: 'linear-task', label: 'Write Linear issue spec for Friday Silver build' },
          { id: 'why-silver', label: 'Why did the team pick the Silver unit?' }
        ];

    const confirmedCnt = sharedMemoryNotes().length;
    const unconfirmedCnt = state.decisions.filter((d) => d.status === 'pending').length;

    return `
      <div class="pane-bar">
        <span class="pb-title">${t('navAgent')}</span>
        <span class="pb-meta">${state.lang === 'zh'
          ? '本地 MCP 通道已就绪 · 仅读取已确认记录'
          : 'Local MCP active · Confirmed records only'}</span>
      </div>

      <div class="scroll-y">
        <div class="page-wrap" style="max-width:780px;">
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="mcp-scope-strip">
              <span style="display:inline-flex;align-items:center;gap:7px;">
                <span class="led-dot is-ready"></span>
                <span>${state.lang === 'zh'
                  ? `已挂载 ${confirmedCnt} 条团队记忆作为上下文`
                  : `${confirmedCnt} Team Memory records mounted as context`}</span>
              </span>
              <span class="tag tag-neutral">${state.lang === 'zh'
                ? `${unconfirmedCnt} 条未确认草稿已自动隔离`
                : `${unconfirmedCnt} unconfirmed drafts isolated`}</span>
            </div>

            <form class="spotlight-box" id="agent-form">
              <span style="color:var(--apple-blue);display:inline-grid;place-items:center;">${ICONS.spark}</span>
              <input type="text" id="agent-input" placeholder="${state.lang === 'zh' ? '向 Rutta 提问或让 Agent 接着推进刚刚定下的事…' : 'Ask Rutta or hand off a confirmed commitment…'}" autocomplete="off">
              <button type="submit" class="btn btn-primary btn-sm" style="height:30px;padding:0 15px;">${state.lang === 'zh' ? '运行' : 'Run'}</button>
            </form>

            <div class="prompt-chips">
              ${presets.map((p) => `
                <button type="button" class="prompt-chip ${state.agentPreset === p.id ? 'is-active' : ''}" data-agent-preset="${p.id}">
                  <span>${esc(p.label)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          ${state.agentDraft ? `
            <div class="draft-paper">
              <div class="dp-cite">
                <span style="display:inline-flex;align-items:center;gap:6px;color:var(--label-2);font-weight:530;">${ICONS.book}<span>${esc(state.agentDraft.source)}</span></span>
                <span class="tag tag-blue">${esc(state.agentDraft.target)}</span>
              </div>
              <div class="dp-text">${esc(state.agentDraft.body)}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:0.5px solid var(--sep);font-size:11.5px;color:var(--label-3);">
                <span>${state.lang === 'zh' ? '通过本地 MCP 读取结构化文字记录 · 不接触原始音频' : 'Via local MCP · Structured text only, zero raw audio'}</span>
                <button type="button" class="btn btn-primary btn-sm" id="btn-agent-send" ${state.agentSent ? 'disabled' : ''}>
                  ${state.agentSent ? (state.lang === 'zh' ? '已执行 ✓' : 'Executed ✓') : (state.lang === 'zh' ? '确认执行' : 'Approve')}
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  /* =====================================================================
   * ADMIN VIEW 1: MEMBERS & VOICEPRINTS (APPLE INSET GROUPED ROSTER)
   * ===================================================================== */
  function renderAdminMembersView() {
    const enrolledCnt = state.members.filter((m) => m.status === 'enrolled').length;
    const invitedCnt = state.members.filter((m) => m.status === 'invited').length;
    const q = state.memberSearch.trim().toLowerCase();

    const rows = state.members.filter((m) => {
      if (state.memberFilter === 'enrolled' && m.status !== 'enrolled') return false;
      if (state.memberFilter === 'invited' && m.status !== 'invited') return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || pick(m.role).toLowerCase().includes(q);
    });

    let inspected = memberById(state.selectedMemberId) || rows[0] || state.members[0];
    if (inspected) state.selectedMemberId = inspected.id;
    const insDev = inspected?.deviceId ? deviceById(inspected.deviceId) : null;

    const statusTag = (m) => {
      if (m.status === 'invited') return `<span class="tag tag-amber">${state.lang === 'zh' ? '待本人录入' : 'Invite sent'}</span>`;
      if (m.status === 'paused') return `<span class="tag tag-neutral">${state.lang === 'zh' ? '已停用' : 'Paused'}</span>`;
      return `<span class="tag tag-green">${state.lang === 'zh' ? '已录入' : 'Enrolled'}</span>`;
    };

    const scopeCell = (m) => {
      if (m.status !== 'enrolled') return `<span style="color:var(--label-3);">—</span>`;
      if (m.visibility === 'team') return `<span class="tag tag-blue">${state.lang === 'zh' ? '同事设备可识别' : 'Team Bars'}</span>`;
      if (m.visibility === 'pause30') return `<span class="tag tag-amber">${state.lang === 'zh' ? '暂停 30m' : 'Paused 30m'}</span>`;
      return `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅本机' : 'My Mac only'}</span>`;
    };

    return `
      <div class="split-layout is-wide-list">
        <div class="col-list">
          <div class="pane-bar">
            <div class="pb-title">
              <span>${t('navMembers')}</span>
              <span class="pb-meta">${state.lang === 'zh'
                ? `${enrolledCnt} 位已启用 · ${invitedCnt} 位待录入 · ${state.devices.length} 台硬件`
                : `${enrolledCnt} enrolled · ${invitedCnt} pending · ${state.devices.length} Bars`}</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="top-add-member">${ICONS.plus}<span>${state.lang === 'zh' ? '邀请或录入成员' : 'Add member'}</span></button>
          </div>

          <div class="list-filter-row">
            <div class="apple-seg">
              <button type="button" class="apple-seg-btn ${state.memberFilter === 'all' ? 'is-active' : ''}" data-m-filter="all">${state.lang === 'zh' ? '全部' : 'All'} (${state.members.length})</button>
              <button type="button" class="apple-seg-btn ${state.memberFilter === 'enrolled' ? 'is-active' : ''}" data-m-filter="enrolled">${state.lang === 'zh' ? '已录入' : 'Enrolled'} (${enrolledCnt})</button>
              <button type="button" class="apple-seg-btn ${state.memberFilter === 'invited' ? 'is-active' : ''}" data-m-filter="invited">${state.lang === 'zh' ? '待录入' : 'Pending'} (${invitedCnt})</button>
            </div>
            <div class="search-field" style="max-width:210px;">
              ${ICONS.search}
              <input type="search" id="member-search-input" value="${esc(state.memberSearch)}" placeholder="${state.lang === 'zh' ? '搜索姓名或岗位…' : 'Filter…'}">
            </div>
          </div>

          <div class="scroll-y roster-pad">
            <div class="apple-card">
              <table class="roster-table">
                <thead>
                  <tr>
                    <th>${state.lang === 'zh' ? '成员' : 'Member'}</th>
                    <th>${state.lang === 'zh' ? '声纹状态' : 'Voiceprint'}</th>
                    <th>${state.lang === 'zh' ? '识别范围（本人设定）' : 'Scope'}</th>
                    <th>${state.lang === 'zh' ? '配对硬件' : 'Hardware'}</th>
                    <th style="text-align:right;">${state.lang === 'zh' ? '启停' : 'Active'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map((m) => {
                    const dev = m.deviceId ? deviceById(m.deviceId) : null;
                    return `
                      <tr class="${inspected && inspected.id === m.id ? 'is-selected' : ''} ${m.status === 'paused' ? 'is-inactive' : ''}" data-select-member="${m.id}">
                        <td>
                          <div class="member-cell">
                            ${renderAvatar(m)}
                            <div>
                              <div class="mc-name">${esc(m.name)}</div>
                              <div class="mc-sub">${esc(pick(m.role))}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style="display:inline-flex;align-items:center;gap:8px;">
                            ${m.bars.length > 0 ? `<span class="mini-sig">${m.bars.slice(0, 7).map((h) => `<span style="height:${Math.round(h * 0.15)}px"></span>`).join('')}</span>` : ''}
                            ${statusTag(m)}
                          </div>
                        </td>
                        <td>${scopeCell(m)}</td>
                        <td style="font-size:12px;color:var(--label-2);">
                          ${dev
                            ? `<span style="display:inline-flex;align-items:center;gap:6px;"><i class="swatch sw-${dev.finish}"></i>${finishLabel(dev.finish)}</span>`
                            : `<span style="color:var(--label-3);">${state.lang === 'zh' ? '无个人硬件' : 'Voice seat only'}</span>`}
                        </td>
                        <td style="text-align:right;" onclick="event.stopPropagation()">
                          ${m.status === 'invited'
                            ? `<button type="button" class="btn btn-tinted btn-sm" style="height:24px;padding:0 9px;font-size:11.5px;" data-complete-invite="${m.id}">${state.lang === 'zh' ? '当面录入' : 'Calibrate'}</button>`
                            : `<button type="button" class="switch" role="switch" aria-checked="${m.status === 'enrolled'}" data-toggle-member="${m.id}" aria-label="${esc(m.name)}"></button>`}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-detail">
          <div class="pane-bar">
            <span class="pb-title">${state.lang === 'zh' ? '席位详情' : 'Inspector'}</span>
            ${inspected && ['leo', 'maya', 'chloe'].includes(inspected.id) ? `
              <button type="button" class="btn btn-tinted btn-sm" data-impersonate="${inspected.id}">
                ${state.lang === 'zh' ? `切到 ${inspected.name.split(' ')[0]} 视角` : `View as ${inspected.name.split(' ')[0]}`}
              </button>
            ` : ''}
          </div>

          ${inspected ? `
            <div class="scroll-y inspector-pad">
              <div class="apple-card apple-card-pad" style="display:flex;flex-direction:column;gap:14px;">
                <div class="member-cell">
                  ${renderAvatar(inspected, 'lg')}
                  <div>
                    <div style="font-weight:620;font-size:15px;">${esc(inspected.name)}</div>
                    <div style="font-size:12px;color:var(--label-3);">${esc(inspected.email)} · ${esc(pick(inspected.role))}</div>
                  </div>
                </div>

                ${insDev ? `
                  <div class="hw-frame">
                    <img src="${mountedPhoto(insDev.finish)}" alt="${finishLabel(insDev.finish)}">
                    <span class="hw-glass-pill">
                      <span class="led-dot ${insDev.state === 'muted' ? 'is-muted' : 'is-ready'}"></span>
                      <span>${finishLabel(insDev.finish)} Bar · USB-C</span>
                    </span>
                  </div>
                ` : `
                  <div class="hw-frame-empty">
                    <strong style="color:var(--label);">${inspected.status === 'invited'
                      ? (state.lang === 'zh' ? '等待成员本人在 Mac 上完成校准' : 'Waiting for member self-enrollment')
                      : (state.lang === 'zh' ? '纯声纹席位 · 未分配专属硬件' : 'Voiceprint-only seat · No personal Bar')}</strong>
                    <span>${inspected.status === 'invited'
                      ? (state.lang === 'zh' ? '管理员无法代替不在场成员录声纹；如成员在旁边，可点下方「当面校准录入」。' : 'Admins cannot record on behalf of absent teammates.')
                      : (state.lang === 'zh' ? '可在「会议室 B」公共设备或开启互通的同事设备旁被准确识别。' : 'Recognized via Room B or opted-in huddles.')}</span>
                  </div>
                `}
              </div>

              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '声纹状态' : 'Enrollment'}</span>
                  <span>${statusTag(inspected)}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '最近识别' : 'Last activity'}</span>
                  <span>${esc(pick(inspected.lastHeard))}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '跨设备识别范围' : 'Recognition scope'}</span>
                  <span>${scopeCell(inspected)}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '管理员边界' : 'Admin boundary'}</span>
                  <span style="color:var(--label-3);font-weight:450;">${state.lang === 'zh' ? '不可改范围 · 不可听原声' : 'No scope or audio access'}</span>
                </div>
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;">
                <button type="button" class="btn btn-default btn-sm" data-calibrate-member="${inspected.id}">
                  ${inspected.status === 'invited' ? (state.lang === 'zh' ? '当面校准录入' : 'Calibrate now') : (state.lang === 'zh' ? '重新校准声纹' : 'Recalibrate')}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" style="color:var(--apple-red);" data-remove-member="${inspected.id}">
                  ${state.lang === 'zh' ? '移除并销毁声纹' : 'Remove member'}
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  /* =====================================================================
   * ADMIN VIEW 2: HARDWARE DEVICES (APPLE FIND MY / HOMEKIT GRID)
   * ===================================================================== */
  function renderAdminDevicesView() {
    let selDev = deviceById(state.selectedDeviceId) || state.devices[0];
    state.selectedDeviceId = selDev.id;
    const isMuted = selDev.state === 'muted';

    let stageSrc = mountedPhoto(selDev.finish);
    if (state.hwPhotoMode === 'macro') {
      stageSrc = isMuted ? 'assets/macro-mute.webp' : 'assets/macro-ready.webp';
    } else if (state.hwPhotoMode === 'closed') {
      stageSrc = 'assets/closedside-1200.webp';
    }

    const isDevSyncEligible = (d) => {
      if (d.state === 'muted') return false;
      if (d.kind === 'shared') return true;
      const owner = memberById(d.ownerId);
      return Boolean(owner && owner.status === 'enrolled' && owner.visibility === 'team');
    };
    const syncingDevs = state.multiBarSync ? state.devices.filter(isDevSyncEligible) : [];

    return `
      <div class="pane-bar">
        <div class="pb-title">
          <span>${t('navDevices')}</span>
          <span class="pb-meta">${state.lang === 'zh'
            ? `共 4 台硬件（3 台个人 + 1 台公共会议室） · 今日静默忽略 ${state.droppedUnmatchedToday} 次未入库人声`
            : `4 units (3 personal + 1 room) · ${state.droppedUnmatchedToday} unmatched voices ignored today`}</span>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-default btn-sm" id="btn-sim-visitor">${state.lang === 'zh' ? '模拟外部访客开口' : 'Simulate visitor'}</button>
          <button type="button" class="btn ${state.multiBarSync ? 'btn-primary' : 'btn-tinted'} btn-sm" id="btn-sim-sync">
            ${state.multiBarSync ? (state.lang === 'zh' ? '停止多机协同演示' : 'Stop sync demo') : (state.lang === 'zh' ? '演示多台 Mac 同频去重' : 'Multi-Mac sync demo')}
          </button>
        </div>
      </div>

      <div class="scroll-y">
        <div class="page-wrap">
          ${state.multiBarSync ? `
            <div class="sync-banner">
              <span class="led-dot is-speaking"></span>
              <span>${state.lang === 'zh'
                ? `同频去重生效中：${syncingDevs.length} 台已开启互通的设备同步亮起黄灯并合并为 1 条记录（设为「仅本机」或静音的设备自动排除）。`
                : `${syncingDevs.length} opted-in Bars are syncing into 1 deduplicated note (My-Mac-only and muted units excluded).`}</span>
            </div>
          ` : state.visitorGateActive ? `
            <div class="sync-banner is-visitor">
              <span class="led-dot is-off"></span>
              <span>${state.lang === 'zh'
                ? '访客门禁实况：未匹配声纹库的外部人员说话时，全部设备顶灯保持熄灭，不转写、不落盘。'
                : 'Visitor gate active: unenrolled speech leaves all top LEDs dark with zero transcription.'}</span>
            </div>
          ` : ''}

          <div class="device-cards">
            ${state.devices.map((d) => {
              const owner = d.ownerId ? memberById(d.ownerId) : null;
              const inSync = state.multiBarSync && isDevSyncEligible(d);
              const dotCls = d.state === 'muted' ? 'is-muted' : inSync ? 'is-speaking' : state.visitorGateActive ? 'is-off' : 'is-ready';
              const stateNote = d.state === 'muted'
                ? (state.lang === 'zh' ? '物理静音' : 'Muted')
                : inSync
                  ? (state.lang === 'zh' ? '同频合并中' : 'Syncing')
                  : owner && owner.visibility === 'self'
                    ? (state.lang === 'zh' ? '仅识别机主' : 'Owner only')
                    : d.state === 'lid_closed'
                      ? (state.lang === 'zh' ? '合盖待机' : 'Lid closed')
                      : (state.lang === 'zh' ? '在线待机' : 'Ready');

              return `
                <button type="button" class="dev-card ${selDev.id === d.id ? 'is-selected' : ''} ${inSync ? 'is-syncing' : ''}" data-pick-dev="${d.id}">
                  <img class="dc-photo" src="${mountedPhoto(d.finish)}" alt="${finishLabel(d.finish)}">
                  <div class="dc-body">
                    <div class="dc-top">
                      <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
                        <span class="led-dot ${dotCls}"></span>
                        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(d.name))}</span>
                      </span>
                    </div>
                    <div class="dc-sub">${finishLabel(d.finish)} · ${stateNote}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Selected Hardware Detail Stage & Apple Grouped Controls -->
          <div class="two-col-section">
            <div>
              <div class="apple-section-label">
                <span>${esc(pick(selDev.name))} · ${finishLabel(selDev.finish)}</span>
                <div class="apple-seg">
                  <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'mounted' ? 'is-active' : ''}" data-photo-mode="mounted">${state.lang === 'zh' ? '装机' : 'Mounted'}</button>
                  <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'macro' ? 'is-active' : ''}" data-photo-mode="macro">${state.lang === 'zh' ? '微距滑键' : 'Switch'}</button>
                  <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'closed' ? 'is-active' : ''}" data-photo-mode="closed">${state.lang === 'zh' ? '合盖' : 'Closed'}</button>
                </div>
              </div>
              <div class="apple-card" style="padding:12px;">
                <div class="hw-frame is-${state.hwPhotoMode}">
                  <img src="${stageSrc}" alt="">
                  <span class="hw-glass-pill">
                    <span class="led-dot ${isMuted ? 'is-muted' : 'is-ready'}"></span>
                    <span>${isMuted ? (state.lang === 'zh' ? '物理静音 · 橙标露出' : 'Muted · Orange mark') : (state.lang === 'zh' ? 'USB-C 在线待机' : 'USB-C Ready')}</span>
                  </span>
                  ${state.hwPhotoMode !== 'mounted' && selDev.finish !== 'silver' ? `
                    <span class="hw-caption">${state.lang === 'zh' ? '银色机身结构特写示意' : 'Silver detail view'}</span>
                  ` : ''}
                </div>
              </div>
            </div>

            <div>
              <div class="apple-section-label"><span>${state.lang === 'zh' ? '硬件参数与物理状态' : 'Hardware Controls'}</span></div>
              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '部署类型' : 'Assignment'}</span>
                  <span>${selDev.kind === 'shared' ? (state.lang === 'zh' ? '公共会议室常驻（全员共用）' : 'Shared conference room') : (state.lang === 'zh' ? '成员个人 MacBook Air' : 'Personal MacBook Air')}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '供电与接口' : 'Power & port'}</span>
                  <span>${state.lang === 'zh' ? 'USB-C 直连取电 · 无内置电池' : 'USB-C bus-powered · No battery'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '侧边机械静音滑键' : 'Physical mute switch'}</span>
                  <button type="button" class="btn btn-default btn-sm" id="btn-dev-mute">
                    ${isMuted ? (state.lang === 'zh' ? '已静音（点击推回）' : 'Muted (Unmute)') : (state.lang === 'zh' ? '拨下物理静音（露橙标）' : 'Slide to mute')}
                  </button>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? 'Mac 合盖休眠持续待机' : 'Lid-closed standby'}</span>
                  <button type="button" class="switch" role="switch" aria-checked="${selDev.lidStandby}" id="btn-dev-lid"></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =====================================================================
   * ADMIN VIEW 3: INTEGRATIONS & RULES (PURE MACOS SYSTEM SETTINGS)
   * ===================================================================== */
  function renderAdminWorkspaceView() {
    const activeSeats = state.members.filter((m) => m.status !== 'paused').length;

    return `
      <div class="pane-bar">
        <span class="pb-title">${t('navWorkspace')}</span>
        <span class="pb-meta">${state.lang === 'zh'
          ? `假设方案测算：${state.devices.length} 台硬件 ($79/台) + ${activeSeats} 个席位 ($12/人/月)`
          : `Concept plan: ${state.devices.length} Bars ($79 ea) + ${activeSeats} seats ($12/mo)`}</span>
      </div>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <div style="display:flex;flex-direction:column;gap:20px;">
              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '已连接的工作流与 MCP' : 'Connected Tools & MCP'}</span></div>
                <div class="setting-group">
                  ${state.integrations.map((tool) => `
                    <div class="setting-row">
                      <div class="sr-left">
                        <span class="tool-mark tm-${tool.id}">${TOOL_ICONS[tool.id] || ICONS.sliders}</span>
                        <div>
                          <div class="sr-title">
                            <span>${esc(tool.name)}</span>
                            <span class="tag tag-neutral" style="font-family:var(--mono);font-size:10.5px;">${esc(tool.target)}</span>
                          </div>
                          <p class="sr-desc">${esc(pick(tool.desc))}</p>
                        </div>
                      </div>
                      <button type="button" class="switch" role="switch" aria-checked="${tool.enabled}" data-toggle-tool="${tool.id}"></button>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '记录归档确认规则' : 'Team Confirmation Rule'}</span></div>
                <div class="apple-radio-group">
                  <button type="button" class="apple-radio-row ${state.confirmPolicy === 'all' ? 'is-selected' : ''}" data-confirm-policy="all">
                    <div>
                      <div class="rr-title">${state.lang === 'zh' ? '需对话在场所有成员各自确认（高隐私）' : 'Require every present participant to confirm'}</div>
                      <p class="rr-desc">${state.lang === 'zh' ? '任一在场人未点确认前，记录仅留在双方收件箱，不进入团队记忆。' : 'Stays in participants’ Inboxes until everyone present confirms.'}</p>
                    </div>
                    <span class="rr-check">✓</span>
                  </button>
                  <button type="button" class="apple-radio-row ${state.confirmPolicy === 'any' ? 'is-selected' : ''}" data-confirm-policy="any">
                    <div>
                      <div class="rr-title">${state.lang === 'zh' ? '任一在场成员确认即可归档（高效率）' : 'Any 1 present participant can confirm & share'}</div>
                      <p class="rr-desc">${state.lang === 'zh' ? '适合高频快节奏小团队；其他在场人仍可随时撤回或删除记录。' : 'Faster sharing; any participant can still delete the note anytime.'}</p>
                    </div>
                    <span class="rr-check">✓</span>
                  </button>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:20px;">
              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '团队隐私与访问边界' : 'Privacy & Access Boundaries'}</span></div>
                <div class="setting-group">
                  ${state.rules.map((r) => `
                    <div class="setting-row">
                      <div>
                        <div class="sr-title">
                          <span>${esc(pick(r.title))}</span>
                          ${r.locked ? `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '系统锁定' : 'Locked'}</span>` : ''}
                        </div>
                        <p class="sr-desc">${esc(pick(r.desc))}</p>
                      </div>
                      <button type="button" class="switch" role="switch" aria-checked="${r.enabled}" ${r.locked ? 'disabled' : ''} data-toggle-rule="${r.id}"></button>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '空间席位与硬件计费参考' : 'Workspace Plan Reference'}</span></div>
                <div class="prop-group">
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '已部署 Rutta Bar 硬件' : 'Rutta Bar hardware'}</span>
                    <span>${state.devices.length} ${state.lang === 'zh' ? '台（一次性 $79/台）' : 'units ($79 each)'}</span>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '团队活跃声纹席位' : 'Active voiceprint seats'}</span>
                    <span>${activeSeats} ${state.lang === 'zh' ? '人（$12/人/月）' : 'seats ($12/mo)'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =====================================================================
   * RENDER DISPATCH & EVENT BINDINGS
   * ===================================================================== */
  function renderCurrentView() {
    const root = $('#view-container');
    if (state.activeTab === 'inbox') {
      root.innerHTML = renderNotesSplitView('inbox');
      bindNotesEvents(root, 'inbox');
    } else if (state.activeTab === 'memory') {
      root.innerHTML = renderNotesSplitView('memory');
      bindNotesEvents(root, 'memory');
    } else if (state.activeTab === 'my-voice') {
      root.innerHTML = renderMyVoiceView();
      bindMyVoiceEvents(root);
    } else if (state.activeTab === 'agent') {
      root.innerHTML = renderAgentView();
      bindAgentEvents(root);
    } else if (state.activeTab === 'members') {
      root.innerHTML = renderAdminMembersView();
      bindAdminMembersEvents(root);
    } else if (state.activeTab === 'devices') {
      root.innerHTML = renderAdminDevicesView();
      bindAdminDevicesEvents(root);
    } else {
      root.innerHTML = renderAdminWorkspaceView();
      bindAdminWorkspaceEvents(root);
    }
  }

  function renderAll() {
    syncChrome();
    renderCurrentView();
  }

  function bindNotesEvents(root, mode) {
    $('#quick-switch-role', root)?.addEventListener('click', () => {
      if (isAdmin()) switchAccount('leo', 'inbox');
      else switchAccount('admin', 'members');
    });

    $$('[data-quick-vis]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const me = signedInMember();
        me.visibility = b.dataset.quickVis;
        if (me.visibility === 'self') showGateBanner('peer');
        else showToast(state.lang === 'zh' ? '已更新声纹识别范围' : 'Updated recognition scope');
        renderAll();
      });
    });

    $$('[data-mem-filter]', root).forEach((b) => {
      b.addEventListener('click', () => {
        stopQuotePlayback();
        state.memoryFilter = b.dataset.memFilter;
        renderCurrentView();
      });
    });

    const sInput = $('#mem-search-input', root);
    if (sInput) {
      sInput.addEventListener('input', (e) => {
        state.memorySearch = e.target.value;
        const pos = e.target.selectionStart;
        renderCurrentView();
        const next = $('#mem-search-input');
        if (next) { next.focus(); next.setSelectionRange(pos, pos); }
      });
    }

    $$('[data-pick-note]', root).forEach((b) => {
      b.addEventListener('click', () => {
        stopQuotePlayback();
        if (mode === 'inbox') state.selectedInboxId = b.dataset.pickNote;
        else state.selectedMemoryId = b.dataset.pickNote;
        renderCurrentView();
      });
    });

    $$('[data-jump-memory]', root).forEach((b) => {
      b.addEventListener('click', () => {
        stopQuotePlayback();
        state.selectedMemoryId = b.dataset.jumpMemory;
        state.activeTab = 'memory';
        renderAll();
      });
    });

    $$('[data-confirm-self]', root).forEach((b) => {
      b.addEventListener('click', () => confirmForMember(b.dataset.confirmSelf, state.currentAccountId));
    });

    $$('[data-confirm-and-agent]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const decId = b.dataset.confirmAndAgent;
        confirmForMember(decId, state.currentAccountId, true);
        buildAgentDraft('client-email');
        state.activeTab = 'agent';
        renderAll();
      });
    });

    $('#btn-nudge-peer', root)?.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? '已向对方发送待确认提醒' : 'Confirmation reminder sent');
    });

    $$('[data-ask-agent-note]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const decId = b.dataset.askAgentNote;
        buildAgentDraft(decId === 'dec-silver' ? 'linear-task' : 'client-email');
        state.activeTab = 'agent';
        renderAll();
      });
    });

    $$('[data-toggle-task]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const [did, tid] = b.dataset.toggleTask.split(':');
        const dec = state.decisions.find((d) => d.id === did);
        const task = dec?.tasks.find((x) => x.id === tid);
        if (task) { task.done = !task.done; renderCurrentView(); }
      });
    });

    $$('[data-assign-task]', root).forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const mid = e.target.value;
        if (!mid) return;
        const [did, tid] = sel.dataset.assignTask.split(':');
        const dec = state.decisions.find((d) => d.id === did);
        const task = dec?.tasks.find((x) => x.id === tid);
        const m = memberById(mid);
        if (dec && task && m) {
          task.ownerId = mid;
          dec.status = 'synced';
          showToast(state.lang === 'zh' ? `已指派给 ${m.name} 并同步至 Linear` : `Assigned to ${m.name} & synced to Linear`);
          renderAll();
        }
      });
    });

    $$('[data-play-quote]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.playQuote;
        if (playingQuoteId === id) { stopQuotePlayback(); renderCurrentView(); }
        else startQuotePlayback(id);
      });
    });

    $$('[data-switch-present]', root).forEach((b) => {
      b.addEventListener('click', () => switchAccount(b.dataset.switchPresent, 'memory'));
    });

    $$('[data-delete-dec]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const idx = state.decisions.findIndex((d) => d.id === b.dataset.deleteDec);
        if (idx === -1) return;
        lastDeletedDecision = { item: state.decisions.splice(idx, 1)[0], idx };
        renderAll();
        showToast(state.lang === 'zh' ? '已删除该条记录与关联原声' : 'Note & audio deleted', t('undo'), () => {
          if (lastDeletedDecision) {
            state.decisions.splice(lastDeletedDecision.idx, 0, lastDeletedDecision.item);
            lastDeletedDecision = null;
            renderAll();
          }
        });
      });
    });
  }

  function bindMyVoiceEvents(root) {
    const me = signedInMember();
    const myDev = me.deviceId ? deviceById(me.deviceId) : null;

    $$('[data-pick-vis]', root).forEach((b) => {
      b.addEventListener('click', () => {
        me.visibility = b.dataset.pickVis;
        if (me.visibility === 'self') showGateBanner('peer');
        else showToast(state.lang === 'zh' ? '已更新声纹识别范围' : 'Updated recognition scope');
        renderAll();
      });
    });

    $$('[data-photo-mode]', root).forEach((b) => {
      b.addEventListener('click', () => { state.hwPhotoMode = b.dataset.photoMode; renderCurrentView(); });
    });

    $('#btn-toggle-my-mute', root)?.addEventListener('click', () => {
      if (!myDev) return;
      myDev.state = myDev.state === 'muted' ? 'online' : 'muted';
      playSwitchClick(myDev.state === 'muted');
      renderAll();
    });

    $('#btn-toggle-my-lid', root)?.addEventListener('click', () => {
      if (!myDev) return;
      myDev.lidStandby = !myDev.lidStandby;
      renderCurrentView();
    });

    $('#btn-self-recalibrate', root)?.addEventListener('click', () => openEnrollModal(me.id, 'live'));
    $('#btn-sim-peer-huddle', root)?.addEventListener('click', () => {
      if (me.visibility === 'team') showDraftBanner('dec-launch');
      else showGateBanner('peer');
    });
  }

  function bindAgentEvents(root) {
    $('#agent-form', root)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('#agent-input', root).value.trim();
      if (!val) return;
      const ref = sharedMemoryNotes()[0] || state.decisions[0];
      state.agentPreset = null;
      state.agentSent = false;
      state.agentDraft = {
        source: state.lang === 'zh' ? `引用团队记忆：${pick(ref.title)}` : `Cited Team Memory: ${pick(ref.title)}`,
        target: 'MCP · Workspace Agent',
        body: state.lang === 'zh'
          ? `已结合已确认的团队记忆处理指令「${val}」：\n\n• 关联结论：${pick(ref.title)}\n• 当前摘要：${pick(ref.summary)}`
          : `Processed "${val}" using confirmed Team Memory:\n\n• Decision: ${pick(ref.title)}\n• Summary: ${pick(ref.summary)}`
      };
      renderCurrentView();
    });

    $$('[data-agent-preset]', root).forEach((b) => {
      b.addEventListener('click', () => {
        buildAgentDraft(b.dataset.agentPreset);
        renderCurrentView();
      });
    });

    $('#btn-agent-send', root)?.addEventListener('click', () => {
      state.agentSent = true;
      renderCurrentView();
      showToast(state.lang === 'zh' ? '已执行并写入记录' : 'Executed & logged');
    });
  }

  function bindAdminMembersEvents(root) {
    $('#top-add-member', root)?.addEventListener('click', () => openEnrollModal(null, 'invite'));

    $$('[data-m-filter]', root).forEach((b) => {
      b.addEventListener('click', () => { state.memberFilter = b.dataset.mFilter; renderCurrentView(); });
    });

    const input = $('#member-search-input', root);
    if (input) {
      input.addEventListener('input', (e) => {
        state.memberSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderCurrentView();
        const next = $('#member-search-input');
        if (next) { next.focus(); next.setSelectionRange(pos, pos); }
      });
    }

    $$('[data-select-member]', root).forEach((tr) => {
      tr.addEventListener('click', () => { state.selectedMemberId = tr.dataset.selectMember; renderCurrentView(); });
    });

    $$('[data-toggle-member]', root).forEach((sw) => {
      sw.addEventListener('click', () => {
        const m = memberById(sw.dataset.toggleMember);
        if (!m) return;
        m.status = m.status === 'enrolled' ? 'paused' : 'enrolled';
        showToast(state.lang === 'zh'
          ? `${m.name} 席位已${m.status === 'enrolled' ? '启用' : '停用'}`
          : `${m.name} ${m.status === 'enrolled' ? 'enabled' : 'paused'}`);
        renderAll();
      });
    });

    $$('[data-complete-invite]', root).forEach((b) => {
      b.addEventListener('click', () => openEnrollModal(b.dataset.completeInvite, 'live'));
    });

    $$('[data-calibrate-member]', root).forEach((b) => {
      b.addEventListener('click', () => openEnrollModal(b.dataset.calibrateMember, 'live'));
    });

    $$('[data-remove-member]', root).forEach((b) => {
      b.addEventListener('click', () => openDeleteModal(b.dataset.removeMember));
    });

    $$('[data-impersonate]', root).forEach((b) => {
      b.addEventListener('click', () => switchAccount(b.dataset.impersonate, 'my-voice'));
    });
  }

  function bindAdminDevicesEvents(root) {
    $$('[data-pick-dev]', root).forEach((b) => {
      b.addEventListener('click', () => { state.selectedDeviceId = b.dataset.pickDev; renderCurrentView(); });
    });

    $$('[data-photo-mode]', root).forEach((b) => {
      b.addEventListener('click', () => { state.hwPhotoMode = b.dataset.photoMode; renderCurrentView(); });
    });

    $('#btn-sim-visitor', root)?.addEventListener('click', () => {
      state.multiBarSync = false;
      state.visitorGateActive = true;
      state.droppedUnmatchedToday += 1;
      renderAll();
      showGateBanner('visitor');
    });

    $('#btn-sim-sync', root)?.addEventListener('click', () => {
      state.multiBarSync = !state.multiBarSync;
      state.visitorGateActive = false;
      renderAll();
    });

    $('#btn-dev-mute', root)?.addEventListener('click', () => {
      const dev = deviceById(state.selectedDeviceId);
      if (!dev) return;
      dev.state = dev.state === 'muted' ? 'online' : 'muted';
      playSwitchClick(dev.state === 'muted');
      renderAll();
    });

    $('#btn-dev-lid', root)?.addEventListener('click', () => {
      const dev = deviceById(state.selectedDeviceId);
      if (!dev) return;
      dev.lidStandby = !dev.lidStandby;
      renderCurrentView();
    });
  }

  function bindAdminWorkspaceEvents(root) {
    $$('[data-toggle-tool]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const tool = state.integrations.find((x) => x.id === b.dataset.toggleTool);
        if (tool) { tool.enabled = !tool.enabled; renderCurrentView(); }
      });
    });

    $$('[data-confirm-policy]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.confirmPolicy = b.dataset.confirmPolicy;
        showToast(state.lang === 'zh' ? '已更新团队确认规则' : 'Updated confirmation policy');
        renderCurrentView();
      });
    });

    $$('[data-toggle-rule]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const r = state.rules.find((x) => x.id === b.dataset.toggleRule);
        if (r && !r.locked) { r.enabled = !r.enabled; renderCurrentView(); }
      });
    });
  }

  /* ---------- Core Logic Actions ---------- */
  function confirmForMember(decId, memberId, forceArchive = false) {
    const dec = state.decisions.find((d) => d.id === decId);
    if (!dec) return;
    const part = dec.participants.find((p) => p.memberId === memberId);
    if (part) part.confirmed = true;

    const shouldArchive = forceArchive || (
      state.confirmPolicy === 'any'
        ? dec.participants.some((p) => p.confirmed)
        : dec.participants.every((p) => p.confirmed)
    );

    if (shouldArchive) {
      dec.status = 'synced';
      state.selectedMemoryId = dec.id;
      showToast(state.lang === 'zh' ? '已确认归档至团队记忆，并同步至 Linear / Notion / Slack' : 'Archived to Team Memory & synced to tools');
      if (state.activeTab === 'inbox' && inboxNotesForCurrentAccount().length === 0) {
        state.activeTab = 'memory';
      }
    } else {
      showToast(state.lang === 'zh' ? '已记录你的确认，等待另一位在场成员确认' : 'Confirmed—waiting for other participant');
    }
    renderAll();
  }

  function stopQuotePlayback() {
    if (quotePlayTimer) clearInterval(quotePlayTimer);
    quotePlayTimer = null;
    playingQuoteId = null;
    quotePlayPct = 0;
  }

  function startQuotePlayback(decId) {
    stopQuotePlayback();
    playingQuoteId = decId;
    quotePlayPct = 0;
    renderCurrentView();
    quotePlayTimer = setInterval(() => {
      quotePlayPct += 0.045;
      if (quotePlayPct >= 1) { stopQuotePlayback(); renderCurrentView(); return; }
      const wave = $(`#qd-wave-${decId}`);
      const timeEl = $(`#qd-time-${decId}`);
      const dec = state.decisions.find((d) => d.id === decId);
      if (wave) {
        const bars = $$('span', wave);
        bars.forEach((b, i) => b.classList.toggle('is-played', (i / bars.length) <= quotePlayPct));
      }
      if (timeEl && dec) timeEl.textContent = formatClipTime(dec.clipDuration, quotePlayPct);
    }, 140);
  }

  function buildAgentDraft(presetId) {
    const launchSynced = state.decisions.find((d) => d.id === 'dec-launch')?.status === 'synced';
    const map = {
      'client-email': {
        zh: {
          source: launchSynced
            ? '引用团队记忆：上线日期顺延至 12 月 10 日（Maya、Leo 已确认）'
            : '引用团队记忆：周五首轮测试采用银色样机（提示：12/10 延期草稿尚未确认）',
          target: '邮件草稿 · Mail',
          body: launchSynced
            ? 'Hi 各位，\n\n刚与工程团队对齐，为留出完整一周完成最终回归测试，我们将上线日期由 12 月 3 日调整至 12 月 10 日。Linear 里程碑（RUT-48）及相关排期已同步更新。\n\n如有外部协作节奏需要调整请随时告知。\n— Maya'
            : 'Hi 测试组同事，\n\n本周五首轮用户测试我们将使用银色款样机，配套固件包将于周四中午前由 Leo 同步发出。\n\n（注：如需引用刚讨论的「12 月 10 日上线延期」，请先由 Leo 在收件箱完成确认归档。）'
        },
        en: {
          source: launchSynced
            ? 'Cited Team Memory: Move launch to Dec 10 (Confirmed by Maya & Leo)'
            : 'Cited Team Memory: Friday Silver unit test (Note: Dec 10 draft still unconfirmed)',
          target: 'Email Draft · Mail',
          body: launchSynced
            ? 'Hi everyone,\n\nAfter syncing with engineering, we are moving our target launch from Dec 3 to Dec 10 to reserve a full week for regression testing. Linear milestone RUT-48 has been updated.\n\n— Maya'
            : 'Hi team,\n\nWe will bring the Silver unit to Friday’s user test; Leo will share the firmware build by Thursday noon.\n\n(Note: Confirm the Dec 10 launch shift in Inbox first to expose it to MCP Agents.)'
        }
      },
      'linear-task': {
        zh: {
          source: '引用团队记忆：周五首轮用户测试采用银色样机（周二 10:42）',
          target: 'Linear · RUT-54',
          body: '标题：准备周五银色样机用户测试固件\n负责人：Leo Park · 截止时间：周四 12:00\n背景：设计评审确认首轮外部测试统一使用银色机身，需提前完成固件打包与回归。'
        },
        en: {
          source: 'Cited Team Memory: Use Silver unit for Friday test (Tue 10:42)',
          target: 'Linear · RUT-54',
          body: 'Title: Prepare Silver prototype test firmware\nAssignee: Leo Park · Due: Thu 12:00\nContext: Design review selected Silver for Friday’s external test session.'
        }
      },
      'why-silver': {
        zh: {
          source: '检索团队记忆：周二 10:42 设计评审',
          target: '知识问答 · MCP',
          body: '周二设计评审（Maya、Leo 在场）对比四款阳极氧化铝外壳后，认为银色款与常见银色 MacBook Air 侧边视觉过渡最自然，且周四中午前可率先备妥测试包（关联单号 Linear RUT-42）。'
        },
        en: {
          source: 'Matched Team Memory: Tue 10:42 Design Review',
          target: 'Q&A · MCP',
          body: 'During Tuesday’s design review, Maya and Leo compared all four anodized shells and chose Silver because it blended most seamlessly with Silver MacBook Air units (Linear RUT-42).'
        }
      }
    };
    const item = map[presetId]?.[state.lang];
    if (!item) return;
    state.agentPreset = presetId;
    state.agentSent = false;
    state.agentDraft = item;
  }

  /* ---------- Invite / Live Calibration Sheet ---------- */
  function syncEnrollModalMode() {
    const isInvite = state.enrollMode === 'invite';
    $$('#enroll-mode-tabs .apple-seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.enrollMode === state.enrollMode));
    $('#enroll-invite-box').hidden = !isInvite;
    $('#voice-capture-box').hidden = isInvite;

    if (isInvite) {
      $('#enroll-save').disabled = false;
      $('#enroll-save').textContent = state.lang === 'zh' ? '发送录入邀请' : 'Send invite';
    } else {
      $('#enroll-save').disabled = !sampledVoiceReady;
      $('#enroll-save').textContent = state.lang === 'zh' ? '完成声纹绑定' : 'Save voiceprint';
    }
  }

  function openEnrollModal(memberId = null, mode = 'invite') {
    reenrollMemberId = memberId;
    state.enrollMode = memberId ? 'live' : mode;
    sampledVoiceReady = false;
    stopVoiceSampling();
    const m = memberId ? memberById(memberId) : null;

    $('#enroll-mode-tabs').parentElement.hidden = Boolean(m);
    $('#enroll-modal-title').textContent = m
      ? (state.lang === 'zh' ? `声纹校准 · ${m.name}` : `Calibrate · ${m.name}`)
      : (state.lang === 'zh' ? '添加团队成员' : 'Add team member');
    $('#enroll-modal-sub').textContent = m
      ? (state.lang === 'zh' ? '由成员本人自然朗读一句短语完成声纹生成。' : 'Have the member read one phrase naturally to generate their voiceprint.')
      : (state.lang === 'zh' ? '发送邀请让成员在本人电脑录入，或在当前 Mac 当面录入。' : 'Send an invite link or calibrate together on this Mac.');

    $('#enroll-name').value = m ? m.name : '';
    $('#enroll-role').value = m ? pick(m.role) : '';
    $('#enroll-email').value = m ? m.email : '';
    $('#enroll-name').disabled = Boolean(m);

    const dev = m?.deviceId ? deviceById(m.deviceId) : null;
    const fin = dev ? dev.finish : 'none';
    $$('#enroll-finish-selector .finish-opt').forEach((c) => c.classList.toggle('is-selected', c.dataset.finish === fin));

    updateEnrollQuote(m ? m.name : '');
    const box = $('#voice-capture-box');
    box.dataset.state = 'idle';
    $('#vc-status-text').textContent = t('vcIdle');
    $('#btn-sample-label').textContent = t('vcStartBtn');
    $('#vc-wave').innerHTML = Array.from({ length: 28 }, () => '<span></span>').join('');
    syncEnrollModalMode();
    $('#enroll-modal').hidden = false;
    if (!m) $('#enroll-name').focus();
  }

  function updateEnrollQuote(name) {
    const who = name.trim() || (state.lang === 'zh' ? '新加入的同事' : 'a teammate');
    $('#vc-quote').textContent = state.lang === 'zh'
      ? `“我是${who}，同意在工作讨论时识别我的声音，随时可以退出。”`
      : `"Hi, I’m ${who}. Recognize my voice during work discussions—I can opt out anytime."`;
  }

  function stopVoiceSampling() {
    if (sampleTimer) clearInterval(sampleTimer);
    sampleTimer = null;
    if (micStream) { micStream.getTracks().forEach((tr) => tr.stop()); micStream = null; }
  }

  function startVoiceSampling(useRealMic = false) {
    stopVoiceSampling();
    const box = $('#voice-capture-box');
    box.dataset.state = 'sampling';
    $('#vc-status-text').textContent = t('vcSampling');
    const bars = $$('#vc-wave span');
    let ticks = 0;

    const run = (analyser = null) => {
      const arr = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
      sampleTimer = setInterval(() => {
        ticks += 1;
        if (analyser && arr) analyser.getByteFrequencyData(arr);
        bars.forEach((bar, i) => {
          const v = arr ? Math.max(5, Math.min(26, (arr[i % arr.length] / 255) * 30)) : 5 + Math.round(Math.random() * 20);
          bar.style.height = `${v}px`;
        });
        if (ticks >= 20) {
          stopVoiceSampling();
          sampledVoiceReady = true;
          box.dataset.state = 'done';
          $('#vc-status-text').textContent = t('vcDone');
          $('#btn-sample-label').textContent = t('vcResampleBtn');
          $('#enroll-save').disabled = false;
          bars.forEach((bar, i) => { bar.style.height = `${8 + ((i * 15 + 5) % 16)}px`; });
        }
      }, 95);
    };

    if (useRealMic && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          micStream = stream;
          const AC = window.AudioContext || window.webkitAudioContext;
          const ctx = new AC();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          ctx.createMediaStreamSource(stream).connect(analyser);
          run(analyser);
        })
        .catch(() => {
          showToast(state.lang === 'zh' ? '未获取麦克风权限，已使用模拟采样' : 'Using simulated sample');
          run(null);
        });
    } else {
      run(null);
    }
  }

  function saveEnrolledMember() {
    const isInvite = state.enrollMode === 'invite' && !reenrollMemberId;
    if (!isInvite && !sampledVoiceReady) return;

    const name = $('#enroll-name').value.trim() || (state.lang === 'zh' ? '周宁' : 'Noah Zhou');
    const role = $('#enroll-role').value.trim() || (state.lang === 'zh' ? '后端工程' : 'Backend Eng');
    const email = $('#enroll-email').value.trim() || `${name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'member'}@northstar.co`;
    const finish = $('#enroll-finish-selector .finish-opt.is-selected')?.dataset.finish || 'none';
    const bars = isInvite ? [] : Array.from({ length: 10 }, () => 38 + Math.round(Math.random() * 54));

    let assignedDevId = null;
    if (finish !== 'none') {
      const existingDev = state.devices.find((d) => d.finish === finish);
      if (existingDev) assignedDevId = existingDev.id;
    }

    if (reenrollMemberId) {
      const m = memberById(reenrollMemberId);
      if (m) {
        m.role = { zh: role, en: role };
        m.email = email;
        m.status = 'enrolled';
        m.bars = bars;
        if (assignedDevId) m.deviceId = assignedDevId;
        m.lastHeard = { zh: '刚刚完成校准', en: 'Calibrated just now' };
        showToast(state.lang === 'zh' ? `已完成 ${m.name} 的声纹校准` : `Calibrated ${m.name}’s voiceprint`);
      }
    } else {
      const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'NS';
      const newId = 'm-' + Date.now();
      state.members.unshift({
        id: newId,
        name,
        email,
        role: { zh: role, en: role },
        avatar: null,
        initials,
        tint: '#E1E7F0',
        status: isInvite ? 'invited' : 'enrolled',
        deviceId: assignedDevId,
        visibility: 'team',
        lastHeard: isInvite
          ? { zh: '刚刚发送邀请 · 待本人录入', en: 'Invite sent · Pending' }
          : { zh: '刚刚当面录入', en: 'Enrolled just now' },
        bars
      });
      state.selectedMemberId = newId;
      showToast(isInvite
        ? (state.lang === 'zh' ? `已向 ${name} 发送声纹录入邀请` : `Sent enrollment invite to ${name}`)
        : (state.lang === 'zh' ? `已录入 ${name} 的声纹` : `Enrolled ${name}`));
    }

    $('#enroll-modal').hidden = true;
    renderAll();
  }

  function openDeleteModal(memberId) {
    const m = memberById(memberId);
    if (!m) return;
    pendingDeleteMemberId = memberId;
    $('#delete-desc').textContent = state.lang === 'zh' ? `确定移除 ${m.name} 的席位并注销声纹吗？` : `Remove ${m.name}’s voiceprint?`;
    $('#delete-modal').hidden = false;
  }

  function confirmDeleteMember() {
    if (!pendingDeleteMemberId) return;
    const idx = state.members.findIndex((m) => m.id === pendingDeleteMemberId);
    if (idx !== -1) {
      const removed = state.members.splice(idx, 1)[0];
      if (state.selectedMemberId === removed.id) state.selectedMemberId = state.members[0]?.id || null;
      showToast(state.lang === 'zh' ? `已移除 ${removed.name}` : `Removed ${removed.name}`);
    }
    pendingDeleteMemberId = null;
    $('#delete-modal').hidden = true;
    renderAll();
  }

  /* ---------- Shot Director ---------- */
  function runDirectorShot(shot) {
    $('#director-drawer').hidden = true;
    $('#floating-card').hidden = true;
    $('#menubar-popover').hidden = true;

    if (shot === 'sceneA') {
      const dec = state.decisions.find((d) => d.id === 'dec-launch');
      if (dec) {
        dec.status = 'pending';
        dec.participants[0].confirmed = true;
        dec.participants[1].confirmed = false;
      }
      state.selectedInboxId = 'dec-launch';
      switchAccount('leo', 'inbox');
      showDraftBanner('dec-launch');
    } else if (shot === 'scenePeerBlock') {
      const leo = memberById('leo');
      if (leo) leo.visibility = 'self';
      switchAccount('leo', 'my-voice');
      showGateBanner('peer');
    } else if (shot === 'sceneC') {
      state.selectedMemoryId = 'dec-silver';
      switchAccount('maya', 'memory');
      startQuotePlayback('dec-silver');
    } else if (shot === 'sceneAdminMembers') {
      state.selectedMemberId = 'linxi';
      switchAccount('admin', 'members');
    } else if (shot === 'sceneS1') {
      const silverBar = deviceById('bar-silver');
      if (silverBar) silverBar.state = 'muted';
      state.hwPhotoMode = 'macro';
      playSwitchClick(true);
      switchAccount('maya', 'my-voice');
    } else if (shot === 'sceneD') {
      state.multiBarSync = false;
      state.visitorGateActive = true;
      state.droppedUnmatchedToday += 1;
      switchAccount('admin', 'devices');
      showGateBanner('visitor');
    } else if (shot === 'sceneL4') {
      state.multiBarSync = true;
      state.visitorGateActive = false;
      switchAccount('admin', 'devices');
    } else if (shot === 'sceneE') {
      const dec = state.decisions.find((d) => d.id === 'dec-launch');
      if (dec) {
        dec.status = 'synced';
        dec.participants.forEach((p) => { p.confirmed = true; });
      }
      buildAgentDraft('client-email');
      switchAccount('maya', 'agent');
    }
  }

  /* ---------- Global Event Listeners ---------- */
  function initGlobalEvents() {
    const accBtn = $('#account-switcher-btn');
    const accMenu = $('#account-menu');
    accBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = accMenu.hidden;
      accMenu.hidden = !open;
      accBtn.setAttribute('aria-expanded', String(open));
    });

    const mbBtn = $('#menubar-rutta-btn');
    const mbPop = $('#menubar-popover');
    mbBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mbPop.hidden;
      mbPop.hidden = !open;
      mbBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (!accMenu.hidden && !accMenu.contains(e.target) && !accBtn.contains(e.target)) {
        accMenu.hidden = true;
        accBtn.setAttribute('aria-expanded', 'false');
      }
      if (!mbPop.hidden && !mbPop.contains(e.target) && !mbBtn.contains(e.target)) {
        mbPop.hidden = true;
        mbBtn.setAttribute('aria-expanded', 'false');
      }
    });

    $$('#mbp-vis-grid .apple-seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const me = signedInMember();
        me.visibility = b.dataset.setVis;
        if (me.visibility === 'self') showGateBanner('peer');
        renderAll();
      });
    });

    $('#mbp-toggle-mute').addEventListener('click', () => {
      const me = signedInMember();
      const dev = (me?.deviceId && deviceById(me.deviceId)) || state.devices[0];
      dev.state = dev.state === 'muted' ? 'online' : 'muted';
      playSwitchClick(dev.state === 'muted');
      renderAll();
    });

    $('#mbp-latest-card').addEventListener('click', () => {
      mbPop.hidden = true;
      showDraftBanner('dec-launch');
    });

    $$('.lang-link').forEach((b) => {
      b.addEventListener('click', () => {
        state.lang = b.dataset.lang;
        if (state.agentDraft) buildAgentDraft(state.agentPreset || 'client-email');
        renderAll();
      });
    });

    $('#tl-zoom').addEventListener('click', () => {
      state.windowZoomed = !state.windowZoomed;
      syncChrome();
    });

    $('#rail-device-status').addEventListener('click', () => {
      state.activeTab = isAdmin() ? 'devices' : 'my-voice';
      renderAll();
    });

    $$('#enroll-mode-tabs .apple-seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.enrollMode = b.dataset.enrollMode;
        syncEnrollModalMode();
      });
    });
    $('#enroll-close').addEventListener('click', () => { stopVoiceSampling(); $('#enroll-modal').hidden = true; });
    $('#enroll-cancel').addEventListener('click', () => { stopVoiceSampling(); $('#enroll-modal').hidden = true; });
    $('#enroll-modal').addEventListener('click', (e) => { if (e.target === $('#enroll-modal')) { stopVoiceSampling(); $('#enroll-modal').hidden = true; } });
    $('#enroll-name').addEventListener('input', (e) => updateEnrollQuote(e.target.value));
    $$('#enroll-finish-selector .finish-opt').forEach((c) => {
      c.addEventListener('click', () => {
        $$('#enroll-finish-selector .finish-opt').forEach((x) => x.classList.remove('is-selected'));
        c.classList.add('is-selected');
      });
    });
    $('#btn-start-sample').addEventListener('click', () => startVoiceSampling(false));
    $('#btn-mic-sample').addEventListener('click', () => startVoiceSampling(true));
    $('#enroll-save').addEventListener('click', saveEnrolledMember);

    $('#delete-close').addEventListener('click', () => { $('#delete-modal').hidden = true; });
    $('#delete-cancel').addEventListener('click', () => { $('#delete-modal').hidden = true; });
    $('#delete-confirm').addEventListener('click', confirmDeleteMember);

    $('#director-trigger').addEventListener('click', () => { $('#director-drawer').hidden = !$('#director-drawer').hidden; });
    $('#director-close').addEventListener('click', () => { $('#director-drawer').hidden = true; });
    $$('.dp-row').forEach((b) => b.addEventListener('click', () => runDirectorShot(b.dataset.shot)));
    $('#toggle-menubar').addEventListener('change', (e) => { state.showMenubar = e.target.checked; syncChrome(); });
    $('#toggle-zoom').addEventListener('change', (e) => { state.windowZoomed = e.target.checked; syncChrome(); });
    $('#toggle-sound').addEventListener('change', (e) => { state.soundEnabled = e.target.checked; });
    $('#dd-clean-mode').addEventListener('click', () => {
      state.cleanShot = true;
      $('#director-drawer').hidden = true;
      syncChrome();
      showToast(state.lang === 'zh' ? '已进入纯净录屏（按 H 恢复）' : 'Clean frame ON (press H to restore)');
    });
    $('#dd-reset').addEventListener('click', () => {
      const keepLang = state.lang;
      stopQuotePlayback();
      state = window.createInitialRuttaState();
      state.lang = keepLang;
      $('#floating-card').hidden = true;
      $('#director-drawer').hidden = true;
      renderAll();
      showToast(state.lang === 'zh' ? '已重置演示数据' : 'Data reset');
    });

    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'Escape') {
        $('#enroll-modal').hidden = true;
        $('#delete-modal').hidden = true;
        $('#director-drawer').hidden = true;
        $('#floating-card').hidden = true;
        $('#menubar-popover').hidden = true;
        $('#account-menu').hidden = true;
        stopVoiceSampling();
      } else if (e.key.toLowerCase() === 'h') {
        state.cleanShot = !state.cleanShot;
        syncChrome();
      } else if (e.key.toLowerCase() === 'd') {
        $('#director-drawer').hidden = !$('#director-drawer').hidden;
      }
    });
  }

  initGlobalEvents();
  renderAll();

  window.addEventListener('load', () => {
    [
      'assets/openside-silver.webp',
      'assets/openside-midnight.webp',
      'assets/openside-sky.webp',
      'assets/openside-starlight.webp',
      'assets/macro-ready.webp',
      'assets/macro-mute.webp',
      'assets/closedside-1200.webp'
    ].forEach((src) => { const im = new Image(); im.src = src; });
  });
})();
