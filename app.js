/* Rutta for Mac v8 · Plaud + HiDock + DJI Mic Interaction Architecture × Apple macOS HIG */
(() => {
  'use strict';

  let state = window.createInitialRuttaState();
  try {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'admin') {
      state.currentAccountId = 'maya';
      state.activeTab = 'overview';
    } else if (roleParam === 'maya' || roleParam === 'chloe' || roleParam === 'leo') {
      state.currentAccountId = roleParam;
      if (roleParam === 'chloe') state.selectedNoteId = 'dec-silver';
    }
  } catch (_) {}

  let audioCtx = null;
  let sampleTimer = null;
  let micStream = null;
  let quotePlayTimer = null;
  let quotePlayPct = 0;
  let playingNoteId = null;
  let activeTurnIdx = 0;
  let pendingDeleteMemberId = null;
  let reenrollMemberId = null;
  let sampledVoiceReady = false;
  let lastDeletedDecision = null;
  let vuTick = 0;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const t = (key) => (window.RUTTA_I18N[state.lang] && window.RUTTA_I18N[state.lang][key]) || key;
  const pick = (obj) => (typeof obj === 'string' ? obj : (obj && (obj[state.lang] || obj.zh)) || '');

  const ICONS = {
    notes: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="2.6" y="2.2" width="10.8" height="11.6" rx="1.8"/><path d="M5.4 5.6h5.2M5.4 8.2h5.2M5.4 10.8h3.2"/></svg>',
    todo: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.6"/><path d="M5.6 8.1l1.6 1.6 3.3-3.4"/></svg>',
    wave: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M3 8v0M5.5 5.4v5.2M8 3.2v9.6M10.5 5.4v5.2M13 8v0"/></svg>',
    chart: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3.5 12.8V8.4M8 12.8V4M12.5 12.8V6.4"/></svg>',
    users: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="6.2" cy="5.5" r="2.3"/><path d="M2.3 13c.7-2 2.1-3 3.9-3s3.2 1 3.9 3"/><circle cx="11.4" cy="6" r="1.7"/><path d="M11.6 10.2c1.2.2 2.1 1 2.6 2.5"/></svg>',
    bar: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="5.3" width="12.4" height="5.4" rx="2"/><circle cx="5" cy="8" r="0.9" fill="currentColor" stroke="none"/><path d="M8.8 8h2.8"/></svg>',
    sliders: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="5.5" cy="4.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="10.5" cy="8" r="1.5" fill="currentColor" stroke="none"/><circle cx="6.8" cy="11.5" r="1.5" fill="currentColor" stroke="none"/></svg>',
    spark: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 2l1.4 4.1L13.5 7.5 9.4 8.9 8 13 6.6 8.9 2.5 7.5 6.6 6.1 8 2z"/></svg>',
    search: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.4"/><path d="M10.4 10.4L13.6 13.6" stroke-linecap="round"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.3" width="8" height="5.5" rx="1.4"/><path d="M4.8 6.3V4.6a2.2 2.2 0 014.4 0v1.7"/></svg>',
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

  function memberById(id) { return state.members.find((m) => m.id === id) || null; }
  function deviceById(id) { return state.devices.find((d) => d.id === id) || null; }
  function signedInMember() { return memberById(state.currentAccountId) || state.members[0]; }
  function isAdmin() { return Boolean(signedInMember()?.isAdmin); }
  function myDevice() { const m = signedInMember(); return m?.deviceId ? deviceById(m.deviceId) : null; }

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
    if (!member) return `<span class="${cls}">?</span>`;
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
  function visibleNotesForCurrentUser() {
    // Pending drafts ONLY visible to present participants. Confirmed Team Memory visible to all teammates!
    return state.decisions.filter((d) => {
      if (d.status !== 'pending') return true;
      return d.participants.some((p) => p.memberId === state.currentAccountId);
    });
  }

  function sharedMemoryNotes() {
    return state.decisions.filter((d) => d.status === 'synced' || d.status === 'followup');
  }

  function canPlayAudioAndTranscript(dec) {
    // STRICT HARDWARE/PRIVACY RULE: Even Workspace Admin (Maya) CANNOT unlock raw audio/transcript if she was not present!
    return dec.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function switchAccount(accountId, preferredTab = null) {
    stopPlayback();
    state.currentAccountId = accountId;
    state.speakerFilterId = null;
    $('#account-menu').hidden = true;
    $('#account-switcher-btn').setAttribute('aria-expanded', 'false');
    $('#hw-quick-popover').hidden = true;

    const m = memberById(accountId);
    if (preferredTab) {
      state.activeTab = preferredTab;
    } else if (!m?.isAdmin && ['overview', 'members', 'devices', 'workspace'].includes(state.activeTab)) {
      state.activeTab = 'notes';
    }

    const vis = visibleNotesForCurrentUser();
    if (!vis.some((d) => d.id === state.selectedNoteId)) {
      state.selectedNoteId = vis[0]?.id || null;
    }
    renderAll();
  }

  /* =====================================================================
   * LIVE HARDWARE CAPSULE (TOP-RIGHT TOOLBAR) + DJI/HIDOCK POPOVER
   * ===================================================================== */
  function renderHardwareCapsuleHTML() {
    const me = signedInMember();
    const dev = myDevice();
    const isMuted = dev?.state === 'muted';

    if (!dev) {
      return `
        <button type="button" class="hw-live-pill" id="hw-quick-btn">
          <span class="led-dot is-off"></span>
          <span>${state.lang === 'zh' ? '纯声纹席位 · ' : 'Voice seat · '}${me.visibility === 'team' ? t('visTeam') : me.visibility === 'self' ? t('visSelf') : t('visPause')}</span>
        </button>
      `;
    }

    return `
      <button type="button" class="hw-live-pill ${isMuted ? 'is-muted' : ''}" id="hw-quick-btn" title="${state.lang === 'zh' ? '打开 Rutta Bar 硬件与降噪控制' : 'Open Rutta Bar hardware controls'}">
        <span class="led-dot ${isMuted ? 'is-muted' : me.visibility === 'pause30' ? 'is-off' : 'is-ready'}"></span>
        <span>${finishLabel(dev.finish)} Bar</span>
        <span class="micro-vu" data-micro-vu>
          <span style="height:4px"></span><span style="height:8px"></span><span style="height:10px"></span><span style="height:6px"></span><span style="height:4px"></span>
        </span>
        <span style="font-size:11px;color:${isMuted ? '#C94608' : 'var(--label-3)'};">${isMuted
          ? (state.lang === 'zh' ? '静音' : 'Muted')
          : (me.visibility === 'team' ? (state.lang === 'zh' ? '互通' : 'Team') : me.visibility === 'self' ? (state.lang === 'zh' ? '仅本机' : 'Self') : '30m')}</span>
      </button>
    `;
  }

  function renderHardwarePopover() {
    const pop = $('#hw-quick-popover');
    const me = signedInMember();
    const dev = myDevice();
    const isMuted = dev?.state === 'muted';
    const ncMap = { off: state.lang === 'zh' ? '关闭' : 'Off', standard: state.lang === 'zh' ? '室内标准' : 'Standard', strong: state.lang === 'zh' ? '强效' : 'Strong' };

    pop.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <img class="mp-thumb" src="${dev ? mountedPhoto(dev.finish) : 'assets/openside-starlight.webp'}" alt="">
        <div style="min-width:0;flex:1;">
          <div class="mp-title">${dev ? esc(pick(dev.name)) : (state.lang === 'zh' ? '未连接个人 Rutta Bar' : 'No personal Rutta Bar')}</div>
          <div class="mp-sub">${dev ? `${finishLabel(dev.finish)} · USB-C · ${dev.firmware}` : (state.lang === 'zh' ? '可在公共会议室与同事设备识别' : 'Voiceprint-only member seat')}</div>
        </div>
        ${dev ? `<button type="button" class="btn ${isMuted ? 'btn-primary' : 'btn-default'} btn-sm" id="hqp-mute">${isMuted ? (state.lang === 'zh' ? '取消静音' : 'Unmute') : (state.lang === 'zh' ? '物理静音' : 'Mute')}</button>` : ''}
      </div>

      ${dev ? `
        <div class="db-meter-card">
          <div class="db-top">
            <span>${state.lang === 'zh' ? '实时拾音电平' : 'Live Input Level'}</span>
            <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? '-∞ dB · 物理静音' : '-24 dB · 正常'}</span>
          </div>
          <div class="db-segs" data-db-segs>
            ${Array.from({ length: 22 }, (_, i) => `<span class="${i >= 18 ? 'is-peak' : i >= 14 ? 'is-warm' : ''}"></span>`).join('')}
          </div>
          <div class="db-scale"><span>-60</span><span>-36</span><span>-18</span><span>-6</span><span>0 dB</span></div>
        </div>

        <div>
          <div class="mp-label">${state.lang === 'zh' ? '环境降噪档位' : 'Noise Cancellation'}</div>
          <div class="apple-seg" style="width:100%;">
            ${['off', 'standard', 'strong'].map((k) => `<button type="button" class="apple-seg-btn ${state.noiseCancel === k ? 'is-active' : ''}" data-hqp-nc="${k}">${ncMap[k]}</button>`).join('')}
          </div>
        </div>
      ` : ''}

      <div>
        <div class="mp-label">${t('visLabel')}</div>
        <div class="apple-seg" style="width:100%;">
          <button type="button" class="apple-seg-btn ${me.visibility === 'team' ? 'is-active' : ''}" data-hqp-vis="team">${t('visTeam')}</button>
          <button type="button" class="apple-seg-btn ${me.visibility === 'self' ? 'is-active' : ''}" data-hqp-vis="self">${t('visSelf')}</button>
          <button type="button" class="apple-seg-btn ${me.visibility === 'pause30' ? 'is-active' : ''}" data-hqp-vis="pause30">${t('visPause')}</button>
        </div>
      </div>

      <button type="button" class="btn btn-tinted btn-sm" id="hqp-open-full" style="width:100%;">
        ${state.lang === 'zh' ? '打开完整硬件与声纹控制台 →' : 'Open full hardware & voice console →'}
      </button>
    `;

    $('#hqp-mute', pop)?.addEventListener('click', () => {
      if (!dev) return;
      dev.state = dev.state === 'muted' ? 'online' : 'muted';
      playSwitchClick(dev.state === 'muted');
      renderAll();
      renderHardwarePopover();
    });
    $$('[data-hqp-nc]', pop).forEach((b) => {
      b.addEventListener('click', () => {
        state.noiseCancel = b.dataset.hqpNc;
        renderHardwarePopover();
        if (state.activeTab === 'my-bar') renderCurrentView();
      });
    });
    $$('[data-hqp-vis]', pop).forEach((b) => {
      b.addEventListener('click', () => {
        me.visibility = b.dataset.hqpVis;
        if (me.visibility === 'self') showGateBanner('peer');
        renderAll();
        renderHardwarePopover();
      });
    });
    $('#hqp-open-full', pop)?.addEventListener('click', () => {
      pop.hidden = true;
      state.activeTab = 'my-bar';
      renderAll();
    });
    updateLiveVuMeters();
  }

  function updateLiveVuMeters() {
    const dev = myDevice();
    const isMuted = !dev || dev.state === 'muted' || !state.micCheckActive;
    vuTick += 1;
    const waveLevel = isMuted ? 0 : (0.36 + 0.24 * Math.sin(vuTick * 0.7) + 0.16 * Math.sin(vuTick * 1.9));
    const litCount = isMuted ? 0 : Math.max(3, Math.min(18, Math.round(waveLevel * 20)));
    const dbVal = isMuted ? null : Math.round(-42 + litCount * 1.6);

    $$('[data-micro-vu]').forEach((wrap) => {
      const bars = $$('span', wrap);
      bars.forEach((b, i) => {
        if (isMuted) { b.style.height = '2px'; return; }
        const h = 3 + Math.round(((Math.sin(vuTick * 0.8 + i * 1.3) + 1) * 0.5) * 8);
        b.style.height = `${h}px`;
      });
    });

    $$('[data-db-segs]').forEach((wrap) => {
      const segs = $$('span', wrap);
      segs.forEach((s, i) => s.classList.toggle('is-lit', i < litCount));
    });

    $$('[data-db-readout]').forEach((el) => {
      el.classList.toggle('is-muted', isMuted);
      el.textContent = isMuted
        ? (state.lang === 'zh' ? '-∞ dB · 物理静音' : '-∞ dB · Muted')
        : `${dbVal} dB · ${state.lang === 'zh' ? '拾音正常' : 'Active'}`;
    });
  }

  /* =====================================================================
   * SIDEBAR, WORKSPACE SHELL & MACOS MENU BAR SYNC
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

    const onlineDevs = state.devices.filter((d) => d.state !== 'muted').length;
    $('#sb-ws-sub').textContent = state.lang === 'zh'
      ? `团队空间 · ${onlineDevs} 台 Bar 在线`
      : `Team Workspace · ${onlineDevs} Bars online`;

    // Bottom Profile & Discreet Account Switcher
    const me = signedInMember();
    const accounts = [
      { id: 'leo', label: 'Leo Park', desc: state.lang === 'zh' ? '普通成员 · 午夜色 Bar（无管理菜单）' : 'Member · Midnight Bar', member: memberById('leo') },
      { id: 'maya', label: 'Maya Lin', desc: state.lang === 'zh' ? '空间管理员 · 银色 Bar（含团队管理）' : 'Workspace Admin · Silver Bar', member: memberById('maya') },
      { id: 'chloe', label: 'Chloe Wu', desc: state.lang === 'zh' ? '普通成员 · 无硬件纯声纹席位' : 'Member · Voice seat only', member: memberById('chloe') }
    ];
    $('#sb-acc-avatar').innerHTML = renderAvatar(me);
    $('#sb-acc-name').textContent = me.name;
    $('#sb-acc-role').textContent = me.isAdmin
      ? (state.lang === 'zh' ? '空间管理员 · 银色 Bar' : 'Admin · Silver Bar')
      : me.deviceId
        ? `${pick(me.role)} · ${finishLabel(deviceById(me.deviceId)?.finish)}`
        : (state.lang === 'zh' ? '纯声纹席位 · 成员' : 'Voice seat · Member');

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

    // Source List Navigation (Clean Plaud / HiDock Structure: Workspace + Admin-only Team Admin)
    const navEl = $('#rail-nav');
    const visNotes = visibleNotesForCurrentUser();
    const pendingMine = visNotes.filter((d) => d.status === 'pending').length;
    const openTodos = visNotes.flatMap((d) => d.tasks).filter((x) => !x.done).length;
    const enrolledCnt = state.members.filter((m) => m.status === 'enrolled').length;
    const visShort = me.visibility === 'team' ? (state.lang === 'zh' ? '互通' : 'Team') : me.visibility === 'self' ? (state.lang === 'zh' ? '仅本机' : 'Self') : '30m';

    navEl.innerHTML = `
      <div class="sb-group-title">${t('grpWork')}</div>
      <button type="button" class="sb-item ${state.activeTab === 'notes' ? 'is-active' : ''}" data-tab="notes">
        <span class="sb-squircle sq-blue">${ICONS.notes}</span>
        <span>${t('navNotes')}</span>
        ${pendingMine > 0 ? `<span class="sb-count is-unread" id="nav-count-inbox">${pendingMine}</span>` : `<span class="sb-count">${visNotes.length}</span>`}
      </button>
      <button type="button" class="sb-item ${state.activeTab === 'todos' ? 'is-active' : ''}" data-tab="todos">
        <span class="sb-squircle sq-amber">${ICONS.todo}</span>
        <span>${t('navTodos')}</span>
        <span class="sb-count">${openTodos}</span>
      </button>
      <button type="button" class="sb-item ${state.activeTab === 'my-bar' ? 'is-active' : ''}" data-tab="my-bar">
        <span class="sb-squircle sq-green">${ICONS.wave}</span>
        <span>${t('navMyBar')}</span>
        <span class="sb-count">${visShort}</span>
      </button>

      ${isAdmin() ? `
        <div class="sb-group-title">${t('grpAdmin')}</div>
        <button type="button" class="sb-item ${state.activeTab === 'overview' ? 'is-active' : ''}" data-tab="overview">
          <span class="sb-squircle sq-teal">${ICONS.chart}</span>
          <span>${t('navOverview')}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'members' ? 'is-active' : ''}" data-tab="members">
          <span class="sb-squircle sq-indigo">${ICONS.users}</span>
          <span>${t('navMembers')}</span>
          <span class="sb-count" id="nav-count-members">${enrolledCnt}/${state.members.length}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'devices' ? 'is-active' : ''}" data-tab="devices">
          <span class="sb-squircle sq-purple">${ICONS.bar}</span>
          <span>${t('navDevices')}</span>
          <span class="sb-count">${state.devices.length}</span>
        </button>
        <button type="button" class="sb-item ${state.activeTab === 'workspace' ? 'is-active' : ''}" data-tab="workspace">
          <span class="sb-squircle sq-gray">${ICONS.sliders}</span>
          <span>${t('navWorkspace')}</span>
        </button>
      ` : ''}
    `;

    $$('.sb-item', navEl).forEach((b) => {
      b.addEventListener('click', () => {
        stopPlayback();
        $('#hw-quick-popover').hidden = true;
        state.activeTab = b.dataset.tab;
        renderAll();
      });
    });

    // Top macOS Menu Bar Sync
    const barUnit = myDevice() || state.devices[0];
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
        <div class="mp-sub">${finishLabel(barUnit.finish)} · ${barUnit.firmware} · ${barMuted ? (state.lang === 'zh' ? '静音' : 'Muted') : 'USB-C'}</div>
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
    const myPart = dec.participants.find((p) => p.memberId === state.currentAccountId);

    const fc = $('#floating-card');
    fc.hidden = false;
    fc.innerHTML = `
      <div class="mb-head">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-speaking"></span>Rutta · ${esc(pick(dec.dateFull))}</span>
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
        <button type="button" class="btn btn-default btn-sm" id="fc-view-btn">${state.lang === 'zh' ? '打开对照逐字稿' : 'Open note'}</button>
        ${myPart && !myPart.confirmed && dec.status === 'pending'
          ? `<button type="button" class="btn btn-primary btn-sm" id="fc-confirm-self">${state.lang === 'zh' ? '确认并共享' : 'Confirm & share'}</button>`
          : ''}
      </div>
    `;
    $('#fc-close-btn', fc).addEventListener('click', () => { fc.hidden = true; });
    $('#fc-view-btn', fc).addEventListener('click', () => {
      fc.hidden = true;
      state.activeTab = 'notes';
      state.selectedNoteId = dec.id;
      renderAll();
    });
    $('#fc-confirm-self', fc)?.addEventListener('click', () => {
      confirmForMember(dec.id, state.currentAccountId);
      fc.hidden = true;
    });
  }

  function showGateBanner(kind) {
    const fc = $('#floating-card');
    fc.hidden = false;
    const isPeer = kind === 'peer';
    fc.innerHTML = `
      <div class="mb-head">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-off"></span>Rutta · ${state.lang === 'zh' ? '声纹门禁提示' : 'Voiceprint Gate'}</span>
        <button type="button" class="btn-icon" id="fc-close-btn" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="mb-title">${isPeer
        ? (state.lang === 'zh' ? '同事设备已忽略你的发言' : 'Teammates’ Bars now ignore your voice')
        : (state.lang === 'zh' ? '外部访客未匹配白名单（0 留存）' : 'Unenrolled visitor ignored (0 saved)')}</div>
      <div class="mb-desc">${isPeer
        ? (state.lang === 'zh' ? '已切换为「仅本机」：在工位小会中，同事的 Rutta Bar 遇到你的声音保持熄灯、不转写，亦不参与多机去重。' : 'Set to My Mac only. Colleagues’ personal Bars keep LEDs dark and drop your speech.')
        : (state.lang === 'zh' ? '声纹置信度低于 0.86，所有 Rutta Bar 指示灯保持熄灭，音频片段在内存中实时丢弃。' : 'Voice score below 0.86 threshold. All top LEDs stayed dark and audio was discarded.')}</div>
    `;
    $('#fc-close-btn', fc).addEventListener('click', () => { fc.hidden = true; });
  }

  /* =====================================================================
   * VIEW 1: VOICE STAGE + VISUAL DECISION CARDS + ON-DEMAND DRAWER
   * ===================================================================== */
  function renderNotesWorkspace() {
    const visibleAll = visibleNotesForCurrentUser();
    const q = state.noteSearch.trim().toLowerCase();
    const list = visibleAll.filter((d) => {
      if (state.noteFilter === 'pending' && d.status !== 'pending') return false;
      if (state.noteFilter === 'synced' && d.status === 'pending') return false;
      if (!q) return true;
      return pick(d.title).toLowerCase().includes(q)
        || pick(d.shortTitle).toLowerCase().includes(q)
        || pick(d.summary).toLowerCase().includes(q)
        || d.transcript.some((tx) => pick(tx).toLowerCase().includes(q));
    });

    let selected = list.find((d) => d.id === state.selectedNoteId) || list[0] || null;
    if (selected) state.selectedNoteId = selected.id;

    const grouped = [];
    list.forEach((d) => {
      const grp = pick(d.dayGroup);
      let bucket = grouped.find((g) => g.label === grp);
      if (!bucket) { bucket = { label: grp, items: [] }; grouped.push(bucket); }
      bucket.items.push(d);
    });

    const hasDrawer = Boolean(state.drawerMode);

    return `
      <div class="pane-bar">
        <div class="pb-title">
          <span>${t('navNotes')}</span>
          <span class="pb-meta">${state.lang === 'zh'
            ? `${visibleAll.filter((d) => d.status === 'pending').length} 条待确认 · ${sharedMemoryNotes().length} 条团队记忆`
            : `${visibleAll.filter((d) => d.status === 'pending').length} pending · ${sharedMemoryNotes().length} shared`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn ${state.drawerMode === 'transcript' ? 'btn-primary' : 'btn-default'} btn-sm" data-toggle-drawer="transcript">
            ${ICONS.notes}
            <span>${state.lang === 'zh' ? '完整逐字稿' : 'Transcript'}</span>
          </button>
          <button type="button" class="btn ${state.drawerMode === 'agent' ? 'btn-primary' : 'btn-tinted'} btn-sm" data-toggle-drawer="agent">
            ${ICONS.spark}
            <span>Ask Agent</span>
          </button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </div>

      <div class="notes-stage-grid ${hasDrawer ? 'has-drawer' : ''}">
        <!-- Column 1: Audio-First Voice Stream (Mini Waveforms + Concise Titles) -->
        <section class="tri-col tri-timeline">
          <div class="col-subbar">
            <div class="search-field">
              ${ICONS.search}
              <input type="search" id="note-search-input" value="${esc(state.noteSearch)}" placeholder="${state.lang === 'zh' ? '搜索语音或决定…' : 'Search recordings…'}">
            </div>
            <div class="apple-seg" style="width:100%;">
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'all' ? 'is-active' : ''}" data-note-filter="all">${state.lang === 'zh' ? '全部' : 'All'}</button>
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'pending' ? 'is-active' : ''}" data-note-filter="pending">${state.lang === 'zh' ? '待确认' : 'Pending'}</button>
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'synced' ? 'is-active' : ''}" data-note-filter="synced">${state.lang === 'zh' ? '已归档' : 'Archived'}</button>
            </div>
          </div>

          <div class="scroll-y">
            <div class="feed-pad">
              ${grouped.length === 0 ? `
                <div style="padding:36px 14px;text-align:center;color:var(--label-3);font-size:12px;">
                  ${state.lang === 'zh' ? '没有匹配的语音记录' : 'No matching recordings'}
                </div>
              ` : grouped.map((g) => `
                <div class="day-head">${esc(g.label)}</div>
                ${g.items.map((d) => {
                  const dotCls = d.status === 'pending' ? 'is-speaking' : 'is-ready';
                  const spkColors = d.participants.map((p) => memberById(p.memberId)?.color || '#007AFF');
                  const avatars = d.participants.map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
                  const waveArr = d.miniWave || [32, 56, 78, 44, 88, 60, 42, 74, 52, 84, 66, 38, 70, 48, 62, 40, 50, 30];
                  return `
                    <button type="button" class="note-row ${selected && selected.id === d.id ? 'is-selected' : ''}" data-pick-note="${d.id}">
                      <div class="nr-meta">
                        <span style="display:inline-flex;align-items:center;gap:5px;"><span class="led-dot ${dotCls}"></span>${esc(pick(d.when))} · ${esc(pick(d.place))}</span>
                        <span class="nr-dur">${esc(d.duration)}</span>
                      </div>
                      <div class="nr-title">${esc(pick(d.shortTitle || d.title))}</div>
                      <div class="nr-audio-row">
                        <span class="mini-wave">
                          ${waveArr.map((h, i) => `<span style="height:${Math.max(22, h)}%;background:${spkColors[i % spkColors.length]};"></span>`).join('')}
                        </span>
                        <span class="avatar-stack">${avatars}</span>
                      </div>
                    </button>
                  `;
                }).join('')}
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Main Stage: Visual Decision Card + Wide Dual-Track Voiceprint Stage -->
        <section class="tri-col tri-stage">
          <div class="scroll-y">
            ${selected ? renderMainVisualStage(selected) : ''}
          </div>
        </section>

        <!-- On-Demand Slide-Out Right Drawer (Full Transcript OR Ask Agent) -->
        ${hasDrawer ? `
          <aside class="tri-col tri-drawer">
            <div class="col-subbar-row">
              <div class="apple-seg" style="flex:1;">
                <button type="button" class="apple-seg-btn ${state.drawerMode === 'transcript' ? 'is-active' : ''}" data-set-drawer="transcript">
                  ${state.lang === 'zh' ? '完整逐字稿' : 'Transcript'}
                </button>
                <button type="button" class="apple-seg-btn ${state.drawerMode === 'agent' ? 'is-active' : ''}" data-set-drawer="agent">
                  Ask Agent
                </button>
              </div>
              <button type="button" class="btn-icon" id="btn-close-drawer" aria-label="Close drawer">${ICONS.close}</button>
            </div>
            ${state.drawerMode === 'transcript'
              ? (selected ? renderDrawerTranscript(selected) : '')
              : renderSideAgentColumn(selected)}
          </aside>
        ` : ''}
      </div>
    `;
  }

  function renderVisualPayload(dec) {
    const v = dec.visual;
    if (!v) return '';
    if (v.kind === 'diff') {
      return `
        <div class="vis-diff-box">
          <span class="dh-kicker">${esc(pick(v.kicker))}</span>
          <div class="vis-diff-row">
            <span class="vis-from">${esc(pick(v.from))}</span>
            <span class="vis-arrow" aria-hidden="true">→</span>
            <span class="vis-to">${esc(pick(v.to))}</span>
          </div>
          <p class="vis-caption">${esc(pick(v.caption))}</p>
        </div>
      `;
    }
    if (v.kind === 'gauge') {
      return `
        <div class="vis-gauge-box">
          <div class="vis-gauge-top">
            <span class="dh-kicker">${esc(pick(v.kicker))}</span>
            <span class="vis-gauge-num">${esc(v.value)}</span>
          </div>
          <div class="vis-gauge-track">
            <div class="vis-gauge-active" style="width:${100 - v.pct}%;"></div>
            <div class="vis-gauge-pin" style="left:${v.pct}%;"></div>
          </div>
          <div class="vis-gauge-labels">
            <span>${esc(pick(v.leftLabel))} (&lt; ${esc(v.value)})</span>
            <span style="color:var(--apple-green-text);font-weight:580;">${esc(pick(v.rightLabel))} (≥ ${esc(v.value)})</span>
          </div>
          <p class="vis-caption">${esc(pick(v.caption))}</p>
        </div>
      `;
    }
    return `
      <div class="vis-hw-box">
        <img class="vis-hw-thumb ${v.photo.includes('closed') ? 'is-closed' : ''}" src="${esc(v.photo)}" alt="">
        <div style="min-width:0;flex:1;">
          <span class="dh-kicker">${esc(pick(v.kicker))}</span>
          <div class="vis-hw-title">
            ${v.swatch ? `<i class="swatch sw-${v.swatch}" style="width:14px;height:14px;"></i>` : ''}
            <span>${esc(pick(v.headline))}</span>
          </div>
          <p class="vis-caption" style="margin-top:4px;">${esc(pick(v.caption))}</p>
        </div>
      </div>
    `;
  }

  function renderMainVisualStage(dec) {
    const dev = deviceById(dec.deviceId);
    const canPlay = canPlayAudioAndTranscript(dec);
    const myPart = dec.participants.find((p) => p.memberId === state.currentAccountId);
    const partNames = dec.participants.map((p) => memberById(p.memberId)?.name.split(' ')[0]).filter(Boolean).join('、');
    const isPlaying = playingNoteId === dec.id;
    const spkColors = dec.participants.map((p) => memberById(p.memberId)?.color || '#007AFF');
    const keyIndices = dec.keyTurnIndices || [0, 1];
    const keyTurns = keyIndices.map((idx) => ({ idx, turn: dec.transcript[idx] })).filter((x) => x.turn);

    return `
      <div class="stage-pad">
        <!-- HERO CARD 1: Visual Decision Card + Action Outcome Tiles -->
        <article class="decision-hero">
          <div class="dh-top">
            <div class="dh-byline">
              <span>${esc(pick(dec.dateFull))}</span>
              <span>·</span>
              <span>${esc(pick(dec.place))}</span>
              ${dev ? `<span>·</span><span style="display:inline-flex;align-items:center;gap:5px;"><i class="swatch sw-${dev.finish}"></i>${esc(pick(dev.name))}</span>` : ''}
            </div>
            <span class="tag ${dec.status === 'pending' ? 'tag-amber' : 'tag-green'}">
              ${dec.status === 'pending' ? (state.lang === 'zh' ? '私密草稿 · 待本人确认' : 'Private draft') : (state.lang === 'zh' ? '已归档团队记忆' : 'Team Memory')}
            </span>
          </div>

          ${renderVisualPayload(dec)}

          ${dec.status === 'pending' ? `
            <div class="draft-gate-bar">
              <div class="dgb-status">
                ${dec.participants.map((p) => {
                  const m = memberById(p.memberId);
                  return `
                    <span class="participant-chip ${p.confirmed ? 'is-confirmed' : ''}">
                      ${renderAvatar(m, 'sm')}
                      <span>${esc(m ? m.name.split(' ')[0] : '?')} · ${p.confirmed ? (state.lang === 'zh' ? '已确认 ✓' : 'Confirmed ✓') : (state.lang === 'zh' ? '待确认' : 'Pending')}</span>
                    </span>
                  `;
                }).join('')}
              </div>
              <div style="display:flex;align-items:center;gap:7px;">
                ${myPart && !myPart.confirmed ? `
                  <button type="button" class="btn btn-default btn-sm" data-confirm-and-agent="${dec.id}">${state.lang === 'zh' ? '确认并问 Agent' : 'Confirm & Ask'}</button>
                  <button type="button" class="btn btn-primary btn-sm" data-confirm-self="${dec.id}">${state.lang === 'zh' ? '我已确认归档' : 'Confirm & share'}</button>
                ` : `
                  <button type="button" class="btn btn-default btn-sm" id="btn-nudge-peer">${state.lang === 'zh' ? '提醒对方确认' : 'Remind peer'}</button>
                `}
              </div>
            </div>
          ` : `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${dec.syncedTargets.map((tg) => `<span class="tag tag-blue">✓ ${esc(tg)}</span>`).join('')}
              </div>
              <button type="button" class="btn btn-tinted btn-sm" data-open-side-agent="${dec.id}">${ICONS.spark}<span>${state.lang === 'zh' ? '交给 Agent 跟进 →' : 'Ask Agent →'}</span></button>
            </div>
          `}

          <!-- Action Outcome Tiles (Compact Visual Cards instead of Wordy Lists) -->
          <div class="outcome-grid">
            ${dec.tasks.map((task) => {
              const owner = memberById(task.ownerId);
              return `
                <div class="outcome-tile">
                  <div class="ot-top">
                    <button type="button" class="ti-check ${task.done ? 'is-checked' : ''}" data-toggle-task="${dec.id}:${task.id}" aria-label="Toggle task">${task.done ? '✓' : ''}</button>
                    <span class="ti-text ${task.done ? 'is-done' : ''}">${esc(pick(task.text))}</span>
                  </div>
                  <div class="ot-foot">
                    ${!owner ? `
                      <select class="btn btn-default btn-sm" style="height:22px;padding:0 6px;font-size:11px;" data-assign-task="${dec.id}:${task.id}">
                        <option value="">${state.lang === 'zh' ? '认领或指派…' : 'Assign…'}</option>
                        ${state.members.filter((m) => m.status === 'enrolled').map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
                      </select>
                    ` : `
                      <span style="display:inline-flex;align-items:center;gap:5px;">${renderAvatar(owner, 'sm')}<span>${esc(owner.name.split(' ')[0])}</span></span>
                    `}
                    <span style="font-family:var(--mono);font-size:11px;">${esc(pick(task.due))}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </article>

        <!-- HERO CARD 2: Wide Dual-Track Voiceprint Waveform Stage -->
        <section class="voice-stage-card">
          ${canPlay ? `
            <div class="vs-controls">
              <div class="vs-play-cluster">
                <button type="button" class="audio-play" data-play-note="${dec.id}" aria-label="Play audio">
                  ${isPlaying ? ICONS.pause : ICONS.play}
                </button>
                <div>
                  <div class="audio-time" id="qd-time-${dec.id}">${isPlaying ? formatSec(Math.round(dec.durationSec * quotePlayPct)) : '00:00'} / ${esc(dec.duration)}</div>
                  <div style="font-size:11px;color:var(--label-3);">${state.lang === 'zh' ? '双轨声纹原声 · 仅在场成员可回放' : 'Dual-track source audio · Participants only'}</div>
                </div>
                <button type="button" class="speed-pill" id="btn-speed">${state.playbackSpeed}x</button>
              </div>

              <div class="talk-chips">
                ${dec.participants.map((p) => {
                  const m = memberById(p.memberId);
                  return `
                    <span class="spk-filter-chip">
                      ${renderAvatar(m, 'sm')}
                      <span style="color:${m?.color || 'var(--label)'};font-weight:600;">${esc(m ? m.name.split(' ')[0] : '?')}</span>
                      <span>${p.sharePct}%</span>
                    </span>
                  `;
                }).join('')}
                ${dec.visitorDropped > 0 ? `<span class="tag tag-neutral">${state.lang === 'zh' ? `已滤 ${dec.visitorDropped} 访客` : `${dec.visitorDropped} ignored`}</span>` : ''}
                <button type="button" class="btn btn-default btn-sm" data-open-transcript="1">
                  ${state.lang === 'zh' ? `全部逐字稿 (${dec.transcript.length})` : `Transcript (${dec.transcript.length})`}
                </button>
              </div>
            </div>

            <!-- Wide 84-Bar Interactive Waveform + Anchored Decision Pin -->
            <div class="wide-wave-box">
              ${dec.pinLabel ? `
                <button type="button" class="wave-pin" style="left:${dec.pinPct || 45}%;" data-jump-pin="${dec.id}:${(dec.pinPct || 45) / 100}">
                  <span>★ ${esc(pick(dec.pinLabel))}</span>
                </button>
              ` : ''}
              <div class="wide-wave-bars" id="qd-wave-${dec.id}" data-scrub-note="${dec.id}">
                ${Array.from({ length: 84 }, (_, i) => {
                  const h = 22 + ((i * 41 + 19) % 74);
                  const played = isPlaying ? (i / 84) <= quotePlayPct : (i / 84) <= ((dec.pinPct || 45) / 100);
                  const color = spkColors[Math.floor((i / 84) * spkColors.length)] || '#007AFF';
                  return `<span class="${played ? 'is-played' : ''}" style="height:${h}%;background:${color};"></span>`;
                }).join('')}
              </div>
            </div>

            <!-- Focused 2-Line Key Decisive Quotes (No Text Wall!) -->
            <div class="key-quotes">
              ${keyTurns.map(({ idx, turn }) => {
                const spk = memberById(turn.speakerId);
                const isAct = isPlaying && activeTurnIdx === idx;
                return `
                  <button type="button" class="kq-card ${isAct ? 'is-active' : ''}" data-seek-turn="${dec.id}:${idx}">
                    <div class="kq-head">
                      <span style="display:inline-flex;align-items:center;gap:6px;color:${spk?.color || 'var(--apple-blue)'};">
                        <span class="spk-dot" style="background:${spk?.color || 'var(--apple-blue)'}"></span>
                        <span>${esc(spk ? spk.name.split(' ')[0] : '')}</span>
                      </span>
                      <span class="tx-ts">${esc(turn.ts)}</span>
                    </div>
                    <div class="kq-body">“${esc(pick(turn))}”</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--label-3);">
              <span style="display:inline-flex;align-items:center;gap:5px;">${ICONS.lock} ${state.lang === 'zh' ? '点波形书签或原话可秒听核对 · 7 天后自动抹除音频' : 'Click waveform pin or quote to verify · Auto-purges in 7d'}</span>
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--apple-red);" data-delete-dec="${dec.id}">
                ${state.lang === 'zh' ? '删除记录与原声' : 'Delete audio'}
              </button>
            </div>
          ` : `
            <!-- Frosted Blurred Locked Waveform Stage (Dramatic Visual Proof of Zero Admin Surveillance!) -->
            <div class="locked-wave-stage locked-audio-line">
              <div class="locked-wave-bg" aria-hidden="true">
                ${Array.from({ length: 56 }, (_, i) => `<span style="height:${24 + ((i * 37 + 13) % 72)}%;"></span>`).join('')}
              </div>
              <div class="locked-wave-fg">
                <div class="locked-icon-circle">${ICONS.lock}</div>
                <strong style="font-size:13.5px;color:var(--label);">${state.lang === 'zh' ? '原声波形与逐字稿仅对在场成员开放' : 'Source audio locked to present participants'}</strong>
                <p style="font-size:12px;color:var(--label-3);line-height:1.52;">
                  ${isAdmin()
                    ? (state.lang === 'zh'
                        ? `你未参与本场讨论：即使作为空间管理员，也仅可查阅上方已确认的团队决定，无权解锁 ${partNames} 的原始录音。`
                        : `Not present: even as Workspace Admin, raw audio stays locked to ${partNames}.`)
                    : (state.lang === 'zh'
                        ? `你未参与本场讨论：上方团队决定对你公开，原始波形与逐字稿仅对在场的 ${partNames} 开放。`
                        : `Not present: confirmed decision is visible, audio is restricted to ${partNames}.`)}
                </p>
                <button type="button" class="btn btn-default btn-sm" data-switch-present="${dec.participants[0]?.memberId || 'leo'}">
                  ${state.lang === 'zh' ? `切到在场人 (${memberById(dec.participants[0]?.memberId)?.name.split(' ')[0] || 'Leo'}) 试听原声` : 'Switch to participant'}
                </button>
              </div>
            </div>
          `}
        </section>
      </div>
    `;
  }

  function renderDrawerTranscript(dec) {
    const canPlay = canPlayAudioAndTranscript(dec);
    const partNames = dec.participants.map((p) => memberById(p.memberId)?.name.split(' ')[0]).filter(Boolean).join('、');

    if (!canPlay) {
      return `
        <div class="scroll-y" style="padding:20px 16px;text-align:center;color:var(--label-3);font-size:12px;line-height:1.6;">
          <div style="margin-bottom:8px;">${ICONS.lock}</div>
          ${state.lang === 'zh' ? `完整逐字稿仅对当时在场的 ${partNames} 开放。` : `Full transcript restricted to ${partNames}.`}
        </div>
      `;
    }

    const isPlaying = playingNoteId === dec.id;
    return `
      <div style="padding:10px 12px;border-bottom:0.5px solid var(--sep);background:#FAFAFC;">
        <div class="talk-bar-wrap">
          <div class="talk-bar">
            ${dec.participants.map((p) => {
              const m = memberById(p.memberId);
              return `<i style="width:${p.sharePct}%;background:${m?.color || '#007AFF'};"></i>`;
            }).join('')}
          </div>
          <div class="talk-chips">
            ${dec.participants.map((p) => {
              const m = memberById(p.memberId);
              const active = state.speakerFilterId === p.memberId;
              return `
                <button type="button" class="spk-filter-chip ${active ? 'is-active' : ''}" data-filter-spk="${p.memberId}">
                  <span class="spk-dot" style="background:${m?.color || '#007AFF'}"></span>
                  <span>${esc(m ? m.name.split(' ')[0] : '?')} ${p.sharePct}%</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="scroll-y">
        <div class="transcript-list">
          ${dec.transcript.map((turn, idx) => {
            const spk = memberById(turn.speakerId);
            const isDim = state.speakerFilterId && state.speakerFilterId !== turn.speakerId;
            const isAct = (isPlaying || activeTurnIdx > 0) && activeTurnIdx === idx;
            return `
              <button type="button" class="tx-turn ${isAct ? 'is-active' : ''} ${isDim ? 'is-dimmed' : ''}" data-seek-turn="${dec.id}:${idx}">
                <div class="tx-head">
                  <span class="tx-spk" style="color:${spk?.color || 'var(--apple-blue)'};">
                    <span class="spk-dot" style="background:${spk?.color || 'var(--apple-blue)'}"></span>
                    <span>${esc(spk ? spk.name : '')}</span>
                  </span>
                  <span class="tx-ts">${esc(turn.ts)}</span>
                </div>
                <div class="tx-body">${esc(pick(turn))}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderSideAgentColumn(selected) {
    if (!state.agentDraft) buildAgentDraft(state.agentPreset || 'client-email');
    const confirmedCnt = sharedMemoryNotes().length;
    const pendingCnt = state.decisions.filter((d) => d.status === 'pending').length;
    const presets = state.lang === 'zh'
      ? [
          { id: 'client-email', label: '根据已确认排期起草客户延期邮件' },
          { id: 'linear-task', label: '生成周五银色样机固件 Linear 任务单' },
          { id: 'why-silver', label: '查一下为什么首轮测试选了银色样机？' }
        ]
      : [
          { id: 'client-email', label: 'Draft customer update from launch shift' },
          { id: 'linear-task', label: 'Create Linear issue spec for Silver build' },
          { id: 'why-silver', label: 'Why did the team pick the Silver finish?' }
        ];

    return `
      <div class="scroll-y">
        <div class="side-agent-pad">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:var(--label-3);padding:0 2px;">
            <span style="display:inline-flex;align-items:center;gap:5px;"><span class="led-dot is-ready"></span>${state.lang === 'zh' ? `已挂载 ${confirmedCnt} 条团队记忆` : `${confirmedCnt} Team Memory notes`}</span>
            <span>${state.lang === 'zh' ? `隔离 ${pendingCnt} 条未确认草稿` : `${pendingCnt} drafts isolated`}</span>
          </div>

          <form class="spotlight-box" id="agent-form">
            <span style="color:var(--apple-blue);display:inline-grid;place-items:center;">${ICONS.spark}</span>
            <input type="text" id="agent-input" placeholder="${state.lang === 'zh' ? '基于当前或团队记忆提问…' : 'Ask about this note or Team Memory…'}" autocomplete="off">
            <button type="submit" class="btn btn-primary btn-sm" style="height:26px;padding:0 11px;">${state.lang === 'zh' ? '运行' : 'Run'}</button>
          </form>

          <div class="prompt-chips">
            ${presets.map((p) => `
              <button type="button" class="prompt-chip ${state.agentPreset === p.id ? 'is-active' : ''}" data-agent-preset="${p.id}">${esc(p.label)}</button>
            `).join('')}
          </div>

          ${state.agentDraft ? `
            <div class="draft-paper">
              <div class="dp-cite">
                <span style="color:var(--label-2);font-weight:560;">${esc(state.agentDraft.source)}</span>
                <span class="tag tag-blue" style="align-self:flex-start;">${esc(state.agentDraft.target)}</span>
              </div>
              <div class="dp-text">${esc(state.agentDraft.body)}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding-top:9px;border-top:0.5px solid var(--sep);font-size:11px;color:var(--label-3);">
                <span>${state.lang === 'zh' ? '本地 MCP · 不接触原声' : 'Local MCP · Text only'}</span>
                <button type="button" class="btn btn-primary btn-sm" id="btn-agent-send" ${state.agentSent ? 'disabled' : ''}>
                  ${state.agentSent ? (state.lang === 'zh' ? '已执行 ✓' : 'Done ✓') : (state.lang === 'zh' ? '确认执行' : 'Approve')}
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function formatSec(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /* =====================================================================
   * VIEW 2: GLOBAL ACTION ITEMS (HIDOCK TO-DO AGGREGATOR)
   * ===================================================================== */
  function renderTodosView() {
    const allItems = visibleNotesForCurrentUser().flatMap((dec) =>
      dec.tasks.map((task) => ({ dec, task }))
    );

    const rows = allItems.filter(({ task }) => {
      if (state.todoFilter === 'mine') return !task.done && task.ownerId === state.currentAccountId;
      if (state.todoFilter === 'unassigned') return !task.done && !task.ownerId;
      if (state.todoFilter === 'done') return task.done;
      return true;
    });

    return `
      <div class="pane-bar">
        <div class="pb-title">
          <span>${t('navTodos')}</span>
          <span class="pb-meta">${state.lang === 'zh'
            ? `跨对话自动聚合 ${allItems.filter((x) => !x.task.done).length} 项待完成行动`
            : `${allItems.filter((x) => !x.task.done).length} open action items across recordings`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="apple-seg">
            <button type="button" class="apple-seg-btn ${state.todoFilter === 'all' ? 'is-active' : ''}" data-todo-filter="all">${state.lang === 'zh' ? '全部' : 'All'}</button>
            <button type="button" class="apple-seg-btn ${state.todoFilter === 'mine' ? 'is-active' : ''}" data-todo-filter="mine">${state.lang === 'zh' ? '分配给我' : 'Mine'}</button>
            <button type="button" class="apple-seg-btn ${state.todoFilter === 'unassigned' ? 'is-active' : ''}" data-todo-filter="unassigned">${state.lang === 'zh' ? '待认领' : 'Unassigned'}</button>
            <button type="button" class="apple-seg-btn ${state.todoFilter === 'done' ? 'is-active' : ''}" data-todo-filter="done">${state.lang === 'zh' ? '已完成' : 'Done'}</button>
          </div>
          ${renderHardwareCapsuleHTML()}
        </div>
      </div>

      <div class="scroll-y">
        <div class="page-wrap" style="max-width:860px;">
          <div class="apple-card">
            ${rows.length === 0 ? `
              <div style="padding:40px 20px;text-align:center;color:var(--label-3);font-size:13px;">
                ${state.lang === 'zh' ? '当前筛选下没有待办事项' : 'No matching action items'}
              </div>
            ` : rows.map(({ dec, task }) => {
              const owner = memberById(task.ownerId);
              return `
                <div class="todo-row">
                  <div class="ti-left" style="align-items:flex-start;">
                    <button type="button" class="ti-check ${task.done ? 'is-checked' : ''}" style="margin-top:2px;" data-toggle-task="${dec.id}:${task.id}">${task.done ? '✓' : ''}</button>
                    <div>
                      <div class="ti-text ${task.done ? 'is-done' : ''}" style="font-weight:540;">${esc(pick(task.text))}</div>
                      <button type="button" class="todo-src-link" data-jump-note="${dec.id}">
                        ${state.lang === 'zh' ? '源自：' : 'From: '}${esc(pick(dec.title))} · ${esc(pick(dec.dateFull))} →
                      </button>
                    </div>
                  </div>
                  <div class="ti-right">
                    ${dec.status === 'pending' ? `<span class="tag tag-amber">${state.lang === 'zh' ? '草稿未确认' : 'Draft'}</span>` : ''}
                    ${!owner ? `
                      <select class="btn btn-default btn-sm" style="height:24px;padding:0 7px;font-size:11.5px;" data-assign-task="${dec.id}:${task.id}">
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
        </div>
      </div>
    `;
  }

  /* =====================================================================
   * VIEW 3: MY BAR & VOICE (DJI MIC ACOUSTIC CONSOLE + HIDOCK + AIRDROP)
   * ===================================================================== */
  function renderMyBarView() {
    const me = signedInMember();
    const dev = myDevice();
    const isMuted = dev?.state === 'muted';
    const ncLabels = { off: state.lang === 'zh' ? '关闭' : 'Off', standard: state.lang === 'zh' ? '室内标准' : 'Standard', strong: state.lang === 'zh' ? '强效' : 'Strong' };

    let photoSrc = dev ? mountedPhoto(dev.finish) : 'assets/openside-silver.webp';
    if (dev && state.hwPhotoMode === 'macro') photoSrc = isMuted ? 'assets/macro-mute.webp' : 'assets/macro-ready.webp';
    else if (dev && state.hwPhotoMode === 'closed') photoSrc = 'assets/closedside-1200.webp';

    const scopeOptions = [
      {
        id: 'team',
        title: state.lang === 'zh' ? '允许同团队成员的设备识别我（默认）' : 'Allow teammates’ Rutta Bars (Default)',
        desc: state.lang === 'zh'
          ? '工位旁小会时同事的 Rutta Bar 可识别你的声纹；生成的草稿会同步到你的全部记录，确认后才归档团队记忆。'
          : 'During huddles, a colleague’s Bar can recognize you and send a private draft for your confirmation.'
      },
      {
        id: 'self',
        title: state.lang === 'zh' ? '仅我本机（及公共会议室设备）可识别' : 'My own Mac & shared meeting rooms only',
        desc: state.lang === 'zh'
          ? '与同事开小会时，同事个人电脑上的 Rutta Bar 遇到你的声音保持熄灯、不转写、不保存，也不参与多机去重合并。'
          : 'Colleagues’ personal Bars keep LEDs dark and drop your speech.'
      },
      {
        id: 'pause30',
        title: state.lang === 'zh' ? '临时暂停识别 30 分钟' : 'Pause my voiceprint for 30 minutes',
        desc: state.lang === 'zh'
          ? '聊私人话题时一键开启，30 分钟内团队所有 Rutta Bar 均忽略你的声音，到期自动恢复。'
          : 'All Bars ignore your voice for the next 30 minutes.'
      }
    ];

    return `
      <div class="pane-bar">
        <div class="pb-title">
          <span>${t('navMyBar')} · ${esc(me.name)}</span>
          <span class="pb-meta">${dev ? `${finishLabel(dev.finish)} Rutta Bar · USB-C · ${dev.firmware}` : (state.lang === 'zh' ? '纯声纹席位（无个人硬件）' : 'Voiceprint-only seat')}</span>
        </div>
        <button type="button" class="btn btn-default btn-sm" id="btn-sim-peer-huddle">${state.lang === 'zh' ? '测试同事工位小会效果' : 'Test huddle at colleague’s desk'}</button>
      </div>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <!-- Left: DJI Mic + HiDock Acoustic Hardware Console -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <div class="apple-section-label">
                  <span>${state.lang === 'zh' ? '硬件实况与声学控制' : 'Hardware & Acoustic Console'}</span>
                  ${dev ? `
                    <div class="apple-seg">
                      <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'mounted' ? 'is-active' : ''}" data-photo-mode="mounted">${state.lang === 'zh' ? '装机' : 'Mounted'}</button>
                      <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'macro' ? 'is-active' : ''}" data-photo-mode="macro">${state.lang === 'zh' ? '静音滑键' : 'Switch'}</button>
                      <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'closed' ? 'is-active' : ''}" data-photo-mode="closed">${state.lang === 'zh' ? '合盖' : 'Closed'}</button>
                    </div>
                  ` : ''}
                </div>

                ${dev ? `
                  <div class="apple-card">
                    <div style="padding:12px 12px 8px;display:flex;flex-direction:column;gap:10px;">
                      <div class="hw-frame is-${state.hwPhotoMode}">
                        <img src="${photoSrc}" alt="${finishLabel(dev.finish)} Rutta Bar">
                        <span class="hw-glass-pill">
                          <span class="led-dot ${isMuted ? 'is-muted' : 'is-ready'}"></span>
                          <span>${isMuted ? (state.lang === 'zh' ? '物理静音 · 橙标露出' : 'Muted · Orange mark') : `${finishLabel(dev.finish)} · ${dev.firmware}`}</span>
                        </span>
                        ${state.hwPhotoMode !== 'mounted' && dev.finish !== 'silver' ? `<span class="hw-caption">${state.lang === 'zh' ? '银色机身结构特写示意' : 'Silver detail'}</span>` : ''}
                      </div>

                      <!-- DJI-Style Real-Time dB Input Meter -->
                      <div class="db-meter-card" style="background:var(--canvas);box-shadow:inset 0 0 0 0.5px var(--sep);">
                        <div class="db-top">
                          <span>${state.lang === 'zh' ? '麦克风阵列实时拾音电平' : 'Live Mic Array Input Level'}</span>
                          <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? '-∞ dB · 物理静音' : '-24 dB · 拾音正常'}</span>
                        </div>
                        <div class="db-segs" data-db-segs>
                          ${Array.from({ length: 22 }, (_, i) => `<span class="${i >= 18 ? 'is-peak' : i >= 14 ? 'is-warm' : ''}"></span>`).join('')}
                        </div>
                        <div class="db-scale"><span>-60 dB</span><span>-36</span><span>-18</span><span>-6</span><span>0 dB</span></div>
                      </div>
                    </div>

                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '侧边机械静音滑键' : 'Physical mute switch'}</span>
                      <span style="display:inline-flex;align-items:center;gap:8px;">
                        <span class="tag ${isMuted ? 'tag-orange' : 'tag-green'}">${isMuted ? (state.lang === 'zh' ? '硬件断电静音' : 'Mic cut') : (state.lang === 'zh' ? '呼吸绿灯待机' : 'Ready')}</span>
                        <button type="button" class="btn btn-default btn-sm" id="btn-toggle-my-mute">${isMuted ? (state.lang === 'zh' ? '推回开启' : 'Unmute') : (state.lang === 'zh' ? '拨下静音' : 'Slide mute')}</button>
                      </span>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '环境降噪档位' : 'Noise cancellation'}</span>
                      <div class="apple-seg">
                        ${['off', 'standard', 'strong'].map((k) => `<button type="button" class="apple-seg-btn ${state.noiseCancel === k ? 'is-active' : ''}" data-set-nc="${k}">${ncLabels[k]}</button>`).join('')}
                      </div>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '防爆音自动限幅（Auto Limiter）' : 'Auto clipping limiter'}</span>
                      <button type="button" class="switch" role="switch" aria-checked="${state.autoLimiter}" id="btn-toggle-limiter"></button>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? 'Mac 合盖休眠继续待机' : 'Lid-closed standby'}</span>
                      <button type="button" class="switch" role="switch" aria-checked="${dev.lidStandby}" id="btn-toggle-my-lid"></button>
                    </div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '固件版本' : 'Firmware'}</span>
                      <span style="display:inline-flex;align-items:center;gap:8px;">
                        <span style="font-family:var(--mono);font-size:12px;color:var(--label-2);">${dev.firmware}</span>
                        <button type="button" class="btn btn-default btn-sm" id="btn-check-fw">${state.lang === 'zh' ? '检查更新' : 'Check'}</button>
                      </span>
                    </div>
                  </div>
                ` : `
                  <div class="apple-card apple-card-pad">
                    <div class="hw-frame-empty">
                      <strong style="color:var(--label);font-size:13.5px;">${state.lang === 'zh' ? '当前账号未绑定个人 Rutta Bar' : 'No personal Rutta Bar assigned'}</strong>
                      <span>${state.lang === 'zh' ? '你的声纹已加入团队白名单：在「会议室 B」公共设备或开启互通后的同事工位旁讨论时，依然可以准确识别并生成待办。' : 'Recognized via Room B hardware or opted-in huddles.'}</span>
                    </div>
                  </div>
                `}
              </div>
            </div>

            <!-- Right: AirDrop-Style Scope + Personal Voiceprint & Audio Retention -->
            <div style="display:flex;flex-direction:column;gap:18px;">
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
              </div>

              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '我的声纹与原声留存' : 'Voiceprint & Audio Retention'}</span></div>
                <div class="prop-group">
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '个人声纹特征样本' : 'My voice profile'}</span>
                    <span style="display:inline-flex;align-items:center;gap:10px;">
                      <span class="mini-sig">${me.bars.map((h) => `<span style="height:${Math.round(h * 0.15)}px"></span>`).join('')}</span>
                      <button type="button" class="btn btn-default btn-sm" id="btn-self-recalibrate">${state.lang === 'zh' ? '重新校准' : 'Recalibrate'}</button>
                    </span>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '原始录音自动销毁周期' : 'Auto-delete raw audio'}</span>
                    <div class="apple-seg">
                      ${[
                        { id: '24h', label: '24h' },
                        { id: '7d', label: state.lang === 'zh' ? '7 天' : '7d' },
                        { id: '30d', label: state.lang === 'zh' ? '30 天' : '30d' },
                        { id: 'text-only', label: state.lang === 'zh' ? '仅留文字' : 'Text only' }
                      ].map((opt) => `<button type="button" class="apple-seg-btn ${state.audioRetention === opt.id ? 'is-active' : ''}" data-set-ret="${opt.id}">${opt.label}</button>`).join('')}
                    </div>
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
   * ADMIN VIEW 0: TEAM SPACE OVERVIEW (APPLE SCREEN TIME / HEALTH STYLE)
   * ===================================================================== */
  function renderAdminOverviewView() {
    const isWeek = state.overviewRange === 'week';
    const syncedBonus = Math.max(0, state.decisions.filter((d) => d.status === 'synced').length - 2);
    const visitorBonus = Math.max(0, state.droppedUnmatchedToday - 3);
    const onlineDevs = state.devices.filter((d) => d.state !== 'muted').length;
    const retLabels = {
      '24h': state.lang === 'zh' ? '24 小时自动抹除' : '24h auto-purge',
      '7d': state.lang === 'zh' ? '7 天自动抹除' : '7-day auto-purge',
      '30d': state.lang === 'zh' ? '30 天自动抹除' : '30-day auto-purge',
      'text-only': state.lang === 'zh' ? '仅保留结构化文字' : 'Text-only mode'
    };

    const dataset = isWeek
      ? {
          captured: 28,
          confirmed: 19 + syncedBonus,
          todos: 14 + syncedBonus,
          hoursSaved: (4.6 + syncedBonus * 0.2).toFixed(1),
          mcpCalls: 34 + (state.agentSent ? 1 : 0),
          deltaCaptured: '+18%',
          deltaTodos: '92%',
          deltaMcp: '+26%',
          visitorBlocked: 18 + visitorBonus,
          deduped: 6 + (state.multiBarSync ? 1 : 0),
          maxY: 6,
          gridLabels: ['6', '3', '0'],
          avgText: state.lang === 'zh' ? '日均 4.0 场口头讨论 · 68% 确认归档' : 'Avg 4.0 huddles/day · 68% confirmed',
          bars: [
            { label: { zh: '周一', en: 'Mon' }, total: 5, confirmed: 4, todos: 3 },
            { label: { zh: '周二', en: 'Tue' }, total: 4, confirmed: 3, todos: 2 },
            { label: { zh: '周三', en: 'Wed' }, total: 5, confirmed: 3, todos: 2 },
            { label: { zh: '周四', en: 'Thu' }, total: 6, confirmed: Math.min(6, 4 + syncedBonus), todos: 3 + syncedBonus },
            { label: { zh: '周五', en: 'Fri' }, total: 5, confirmed: 3, todos: 3 },
            { label: { zh: '周六', en: 'Sat' }, total: 2, confirmed: 1, todos: 1 },
            { label: { zh: '周日', en: 'Sun' }, total: 1, confirmed: 1, todos: 0 }
          ],
          flows: [
            { name: 'Linear', val: 9 + syncedBonus, unit: state.lang === 'zh' ? '条建单' : 'issues', pct: 68, color: '#5856D6' },
            { name: 'Notion', val: 7 + syncedBonus, unit: state.lang === 'zh' ? '篇归档' : 'docs', pct: 54, color: '#1D1D1F' },
            { name: 'Slack', val: 5 + syncedBonus, unit: state.lang === 'zh' ? '条简讯' : 'posts', pct: 40, color: '#611F69' },
            { name: 'MCP / Agent', val: 34 + (state.agentSent ? 1 : 0), unit: state.lang === 'zh' ? '次检索' : 'calls', pct: 92, color: '#007AFF' }
          ]
        }
      : {
          captured: 114,
          confirmed: 82 + syncedBonus,
          todos: 58 + syncedBonus,
          hoursSaved: (19.2 + syncedBonus * 0.2).toFixed(1),
          mcpCalls: 142 + (state.agentSent ? 1 : 0),
          deltaCaptured: '+31%',
          deltaTodos: '94%',
          deltaMcp: '+44%',
          visitorBlocked: 74 + visitorBonus,
          deduped: 24 + (state.multiBarSync ? 1 : 0),
          maxY: 36,
          gridLabels: ['36', '18', '0'],
          avgText: state.lang === 'zh' ? '周均 28.5 场口头讨论 · 72% 确认归档' : 'Avg 28.5 huddles/wk · 72% confirmed',
          bars: [
            { label: { zh: '第 1 周', en: 'Wk 1' }, total: 24, confirmed: 17, todos: 12 },
            { label: { zh: '第 2 周', en: 'Wk 2' }, total: 29, confirmed: 21, todos: 15 },
            { label: { zh: '第 3 周', en: 'Wk 3' }, total: 33, confirmed: 25, todos: 17 },
            { label: { zh: '本周', en: 'This Wk' }, total: 28, confirmed: 19 + syncedBonus, todos: 14 + syncedBonus }
          ],
          flows: [
            { name: 'Linear', val: 38 + syncedBonus, unit: state.lang === 'zh' ? '条建单' : 'issues', pct: 74, color: '#5856D6' },
            { name: 'Notion', val: 29 + syncedBonus, unit: state.lang === 'zh' ? '篇归档' : 'docs', pct: 58, color: '#1D1D1F' },
            { name: 'Slack', val: 21 + syncedBonus, unit: state.lang === 'zh' ? '条简讯' : 'posts', pct: 42, color: '#611F69' },
            { name: 'MCP / Agent', val: 142 + (state.agentSent ? 1 : 0), unit: state.lang === 'zh' ? '次检索' : 'calls', pct: 95, color: '#007AFF' }
          ]
        };

    const activeIdx = Math.min(state.selectedChartIdx, dataset.bars.length - 1);
    const activeBar = dataset.bars[activeIdx] || dataset.bars[0];

    return `
      <div class="pane-bar">
        <div class="pb-title">
          <span>${t('navOverview')}</span>
          <span class="pb-meta">${state.lang === 'zh'
            ? 'Northstar 团队价值与隐私边界摘要（脱敏聚合 · 零个人考核）'
            : 'Team value & privacy boundary summary (aggregate only · zero individual tracking)'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="apple-seg">
            <button type="button" class="apple-seg-btn ${isWeek ? 'is-active' : ''}" data-ov-range="week">${state.lang === 'zh' ? '本周' : 'This Week'}</button>
            <button type="button" class="apple-seg-btn ${!isWeek ? 'is-active' : ''}" data-ov-range="month">${state.lang === 'zh' ? '近 30 天' : 'Last 30 Days'}</button>
          </div>
          ${renderHardwareCapsuleHTML()}
        </div>
      </div>

      <div class="scroll-y">
        <div class="ov-wrap">
          <!-- Row 1: 4 Pure-White Apple Value Metric Cards -->
          <div class="ov-kpi-grid">
            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '捕捉口头讨论' : 'Spoken Huddles Captured'}</span>
                <span class="ov-kpi-delta">${dataset.deltaCaptured}</span>
              </div>
              <div class="ov-kpi-val">${dataset.captured}<small>${state.lang === 'zh' ? '场' : ''}</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? `经当事人确认归档 ${dataset.confirmed} 条决定` : `${dataset.confirmed} confirmed into Team Memory`}</div>
            </div>

            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '自动落地待办' : 'Action Items Synced'}</span>
                <span class="ov-kpi-delta">${dataset.deltaTodos} ${state.lang === 'zh' ? '闭环' : 'synced'}</span>
              </div>
              <div class="ov-kpi-val">${dataset.todos}<small>${state.lang === 'zh' ? '项' : ''}</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '已自动流转至 Linear / Notion' : 'Pushed to Linear & Notion automatically'}</div>
            </div>

            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '预计节省整理时间' : 'Est. Time Saved'}</span>
              </div>
              <div class="ov-kpi-val">${dataset.hoursSaved}<small>${state.lang === 'zh' ? '小时' : 'hrs'}</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '替代会后写纪要与反复确认' : 'No manual note-taking or recaps'}</div>
            </div>

            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? 'MCP / Agent 记忆调用' : 'MCP / Agent Queries'}</span>
                <span class="ov-kpi-delta">${dataset.deltaMcp}</span>
              </div>
              <div class="ov-kpi-val">${dataset.mcpCalls}<small>${state.lang === 'zh' ? '次' : ''}</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '基于已确认团队记忆起草与建单' : 'Grounded in confirmed Team Memory'}</div>
            </div>
          </div>

          <!-- Row 2: 7-Day Screen Time Trend Chart + Scene & Downstream Flow Breakdown -->
          <div class="ov-mid-grid">
            <div class="ov-panel">
              <div class="ov-panel-head">
                <div>
                  <h3>${state.lang === 'zh' ? '口头讨论捕捉与确认归档趋势' : 'Capture & Confirmation Activity'}</h3>
                  <p>${dataset.avgText}</p>
                </div>
                <div class="ov-legend">
                  <span><i style="background:rgba(0,122,255,0.26);"></i>${state.lang === 'zh' ? '捕捉讨论' : 'Captured'}</span>
                  <span><i style="background:#007AFF;"></i>${state.lang === 'zh' ? '确认归档' : 'Confirmed'}</span>
                </div>
              </div>

              <div class="ov-chart-focus">
                <span><strong>${esc(pick(activeBar.label))}</strong> · ${state.lang === 'zh'
                  ? `捕捉 ${activeBar.total} 场讨论，经确认归档 ${activeBar.confirmed} 条团队决定`
                  : `${activeBar.total} huddles captured, ${activeBar.confirmed} confirmed`}</span>
                <span class="tag tag-blue">${state.lang === 'zh' ? `落地 ${activeBar.todos} 项待办` : `${activeBar.todos} tasks`}</span>
              </div>

              <div class="ov-chart-area">
                <div class="ov-grid-lines">
                  ${dataset.gridLabels.map((lbl) => `<div class="ov-grid-line"><span>${lbl}</span><i></i></div>`).join('')}
                </div>
                <div class="ov-bars-row" style="grid-template-columns:repeat(${dataset.bars.length}, 1fr);">
                  ${dataset.bars.map((b, idx) => {
                    const totalPct = Math.max(12, Math.round((b.total / dataset.maxY) * 100));
                    const confRatio = b.total > 0 ? Math.round((b.confirmed / b.total) * 100) : 0;
                    return `
                      <button type="button" class="ov-bar-col ${idx === activeIdx ? 'is-active' : ''}" data-ov-bar="${idx}">
                        <div class="ov-bar-track">
                          <div class="ov-bar-total" style="height:${totalPct}%;">
                            <div class="ov-bar-confirmed" style="height:${confRatio}%;"></div>
                          </div>
                        </div>
                        <span class="ov-bar-label">${esc(pick(b.label))}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="ov-panel" style="justify-content:space-between;">
              <div style="display:flex;flex-direction:column;gap:11px;">
                <div class="ov-panel-head">
                  <div>
                    <h3>${state.lang === 'zh' ? '捕捉场景构成' : 'Where Decisions Happen'}</h3>
                    <p>${state.lang === 'zh' ? '过半团队决定发生在工位旁 2–5 分钟随口讨论' : 'Over half happen in 2–5 min desk huddles'}</p>
                  </div>
                </div>
                <div class="ov-storage-bar">
                  <i style="width:54%;background:#007AFF;"></i>
                  <i style="width:29%;background:#5856D6;"></i>
                  <i style="width:17%;background:#30B0C7;"></i>
                </div>
                <div class="ov-scene-list">
                  <div class="ov-scene-row">
                    <span class="ov-scene-left"><span class="ov-scene-dot" style="background:#007AFF;"></span>${state.lang === 'zh' ? '工位旁临场讨论（个人侧插 Bar）' : 'Desk huddles (Personal Bars)'}</span>
                    <span class="ov-scene-pct">54%</span>
                  </div>
                  <div class="ov-scene-row">
                    <span class="ov-scene-left"><span class="ov-scene-dot" style="background:#5856D6;"></span>${state.lang === 'zh' ? '公共会议室 B（共享 Mac mini）' : 'Shared Room B (Mac mini)'}</span>
                    <span class="ov-scene-pct">29%</span>
                  </div>
                  <div class="ov-scene-row">
                    <span class="ov-scene-left"><span class="ov-scene-dot" style="background:#30B0C7;"></span>${state.lang === 'zh' ? 'Mac 合盖休眠低功耗拾音' : 'Lid-closed standby capture'}</span>
                    <span class="ov-scene-pct">17%</span>
                  </div>
                </div>
              </div>

              <div class="ov-divider"></div>

              <div style="display:flex;flex-direction:column;gap:10px;">
                <div style="font-size:12px;font-weight:620;color:var(--label-3);">${state.lang === 'zh' ? '下游工作流与 Agent 流转分布' : 'Workflow & MCP Distribution'}</div>
                <div class="ov-flow-list">
                  ${dataset.flows.map((f) => `
                    <div class="ov-flow-row">
                      <span class="ov-flow-name">${esc(f.name)}</span>
                      <div class="ov-flow-track"><div class="ov-flow-fill" style="width:${f.pct}%;background:${f.color};"></div></div>
                      <span class="ov-flow-val">${f.val} ${f.unit}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- Row 3: Privacy Gate & Hardware Health Trust Strip -->
          <div>
            <div class="apple-section-label">
              <span>${state.lang === 'zh' ? '隐私门禁与硬件健康实况' : 'Privacy Gate & Hardware Health'}</span>
              <span class="tag tag-green">${state.lang === 'zh' ? '白名单门禁正常运行' : 'Voiceprint gate active'}</span>
            </div>
            <div class="ov-trust-card">
              <div class="ov-trust-cell">
                <span class="ov-trust-title"><span class="led-dot is-off"></span>${state.lang === 'zh' ? '未入库访客拦截' : 'Unenrolled Visitors Ignored'}</span>
                <span class="ov-trust-val">${dataset.visitorBlocked} <small style="font-size:12px;font-weight:500;color:var(--label-3);">${state.lang === 'zh' ? '次' : ''}</small></span>
                <span class="ov-trust-note">${state.lang === 'zh' ? `顶灯保持熄灭 · 0 留存（今日 ${state.droppedUnmatchedToday} 次）` : `LED dark · 0 saved (${state.droppedUnmatchedToday} today)`}</span>
              </div>
              <div class="ov-trust-cell">
                <span class="ov-trust-title"><span class="led-dot is-speaking"></span>${state.lang === 'zh' ? '多台 Mac 同频去重' : 'Multi-Mac Deduplicated'}</span>
                <span class="ov-trust-val">${dataset.deduped} <small style="font-size:12px;font-weight:500;color:var(--label-3);">${state.lang === 'zh' ? '场' : ''}</small></span>
                <span class="ov-trust-note">${state.lang === 'zh' ? '邻近设备自动合并，避免重复建单' : 'Merged nearby opted-in Bars cleanly'}</span>
              </div>
              <div class="ov-trust-cell">
                <span class="ov-trust-title">${ICONS.lock} ${state.lang === 'zh' ? '原声按期销毁率' : 'Audio Auto-Purge'}</span>
                <span class="ov-trust-val" style="color:var(--apple-green-text);">100%</span>
                <span class="ov-trust-note">${retLabels[state.audioRetention] || retLabels['7d']}</span>
              </div>
              <div class="ov-trust-cell">
                <span class="ov-trust-title"><span class="led-dot is-ready"></span>${state.lang === 'zh' ? '硬件在线与固件' : 'Hardware & Firmware'}</span>
                <span class="ov-trust-val">${onlineDevs} / ${state.devices.length}</span>
                <span class="ov-trust-note">${state.lang === 'zh' ? '全部运行 v1.4.2 稳定固件' : 'All units on firmware v1.4.2'}</span>
              </div>
            </div>
          </div>

          <div class="ov-privacy-pledge">
            ${ICONS.lock}
            <span>${state.lang === 'zh'
              ? '脱敏统计声明：空间概览仅聚合团队级效率与隐私门禁状态，系统绝不记录或展示任何成员的个人发言时长、频次或活跃度排名。'
              : 'Privacy pledge: Overview shows aggregate team value and gate metrics only—individual speaking time or activity rankings are never tracked.'}</span>
          </div>
        </div>
      </div>
    `;
  }

  function bindAdminOverviewEvents(root) {
    $$('[data-ov-range]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.overviewRange = b.dataset.ovRange;
        state.selectedChartIdx = state.overviewRange === 'week' ? 3 : 3;
        renderCurrentView();
      });
    });
    $$('[data-ov-bar]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedChartIdx = Number(b.dataset.ovBar);
        renderCurrentView();
      });
    });
  }

  /* =====================================================================
   * ADMIN VIEWS (PLAUD TEAM ADMIN CONSOLE · VISIBLE TO WORKSPACE ADMIN)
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
      <div class="split-layout">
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
            <div class="search-field" style="max-width:200px;">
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
                    <th>${state.lang === 'zh' ? '声纹白名单' : 'Voiceprint'}</th>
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
                          <div style="display:inline-flex;align-items:center;gap:7px;">
                            ${m.bars.length > 0 ? `<span class="mini-sig">${m.bars.slice(0, 7).map((h) => `<span style="height:${Math.round(h * 0.15)}px"></span>`).join('')}</span>` : ''}
                            ${statusTag(m)}
                          </div>
                        </td>
                        <td>${scopeCell(m)}</td>
                        <td style="font-size:12px;color:var(--label-2);">
                          ${dev ? `<span style="display:inline-flex;align-items:center;gap:5px;"><i class="swatch sw-${dev.finish}"></i>${finishLabel(dev.finish)}</span>` : `<span style="color:var(--label-3);">${state.lang === 'zh' ? '无个人硬件' : 'Voice seat'}</span>`}
                        </td>
                        <td style="text-align:right;" onclick="event.stopPropagation()">
                          ${m.status === 'invited'
                            ? `<button type="button" class="btn btn-tinted btn-sm" style="height:23px;padding:0 8px;font-size:11px;" data-complete-invite="${m.id}">${state.lang === 'zh' ? '当面录入' : 'Calibrate'}</button>`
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
            ${inspected && ['leo', 'maya', 'chloe'].includes(inspected.id) && inspected.id !== state.currentAccountId ? `
              <button type="button" class="btn btn-tinted btn-sm" data-impersonate="${inspected.id}">
                ${state.lang === 'zh' ? `切到 ${inspected.name.split(' ')[0]} 视角` : `View as ${inspected.name.split(' ')[0]}`}
              </button>
            ` : ''}
          </div>

          ${inspected ? `
            <div class="scroll-y inspector-pad">
              <div class="apple-card apple-card-pad" style="display:flex;flex-direction:column;gap:12px;">
                <div class="member-cell">
                  ${renderAvatar(inspected, 'lg')}
                  <div>
                    <div style="font-weight:620;font-size:14.5px;">${esc(inspected.name)}</div>
                    <div style="font-size:12px;color:var(--label-3);">${esc(inspected.email)} · ${esc(pick(inspected.role))}</div>
                  </div>
                </div>
                ${insDev ? `
                  <div class="hw-frame">
                    <img src="${mountedPhoto(insDev.finish)}" alt="${finishLabel(insDev.finish)}">
                    <span class="hw-glass-pill"><span class="led-dot ${insDev.state === 'muted' ? 'is-muted' : 'is-ready'}"></span>${finishLabel(insDev.finish)} Bar · ${insDev.firmware}</span>
                  </div>
                ` : `
                  <div class="hw-frame-empty">
                    <strong style="color:var(--label);">${inspected.status === 'invited' ? (state.lang === 'zh' ? '等待成员本人在 Mac 完成录入' : 'Waiting for self-enrollment') : (state.lang === 'zh' ? '纯声纹席位 · 未绑定专属硬件' : 'Voiceprint-only seat')}</strong>
                    <span>${inspected.status === 'invited' ? (state.lang === 'zh' ? '管理员无法代替不在场成员录入；若成员在旁，可点下方当面校准。' : 'Admins cannot record on behalf of absent members.') : (state.lang === 'zh' ? '可在「会议室 B」公共设备或开启互通的同事设备旁被识别。' : 'Recognized via Room B or opted-in huddles.')}</span>
                  </div>
                `}
              </div>

              <div class="prop-group">
                <div class="prop-row"><span>${state.lang === 'zh' ? '声纹状态' : 'Status'}</span><span>${statusTag(inspected)}</span></div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '最近识别' : 'Last seen'}</span><span>${esc(pick(inspected.lastHeard))}</span></div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '跨设备识别范围' : 'Scope'}</span><span>${scopeCell(inspected)}</span></div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '管理员边界' : 'Admin boundary'}</span><span style="color:var(--label-3);font-weight:450;">${state.lang === 'zh' ? '不可改范围 · 不可听原声' : 'No scope or audio access'}</span></div>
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

  function renderAdminDevicesView() {
    let selDev = deviceById(state.selectedDeviceId) || state.devices[0];
    state.selectedDeviceId = selDev.id;
    const isMuted = selDev.state === 'muted';

    let stageSrc = mountedPhoto(selDev.finish);
    if (state.hwPhotoMode === 'macro') stageSrc = isMuted ? 'assets/macro-mute.webp' : 'assets/macro-ready.webp';
    else if (state.hwPhotoMode === 'closed') stageSrc = 'assets/closedside-1200.webp';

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
            ? `共 4 台硬件（3 台个人 + 1 台会议室） · 今日静默拦截 ${state.droppedUnmatchedToday} 次未入库人声`
            : `4 units (3 personal + 1 room) · ${state.droppedUnmatchedToday} unenrolled voices ignored`}</span>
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
                : `${syncingDevs.length} opted-in Bars syncing into 1 deduplicated note (My-Mac-only and muted units excluded).`}</span>
            </div>
          ` : state.visitorGateActive ? `
            <div class="sync-banner is-visitor">
              <span class="led-dot is-off"></span>
              <span>${state.lang === 'zh' ? '访客门禁实况：未匹配声纹库（< 0.86）时，全部设备顶灯熄灭，不转写、不落盘。' : 'Visitor gate active: unenrolled speech leaves all LEDs dark.'}</span>
            </div>
          ` : ''}

          <div class="device-cards">
            ${state.devices.map((d) => {
              const owner = d.ownerId ? memberById(d.ownerId) : null;
              const inSync = state.multiBarSync && isDevSyncEligible(d);
              const dotCls = d.state === 'muted' ? 'is-muted' : inSync ? 'is-speaking' : state.visitorGateActive ? 'is-off' : 'is-ready';
              const stateNote = d.state === 'muted' ? (state.lang === 'zh' ? '物理静音' : 'Muted')
                : inSync ? (state.lang === 'zh' ? '同频合并中' : 'Syncing')
                : owner && owner.visibility === 'self' ? (state.lang === 'zh' ? '仅识别机主' : 'Owner only')
                : d.state === 'lid_closed' ? (state.lang === 'zh' ? '合盖待机' : 'Lid closed')
                : (state.lang === 'zh' ? '在线待机' : 'Ready');

              return `
                <button type="button" class="dev-card ${selDev.id === d.id ? 'is-selected' : ''} ${inSync ? 'is-syncing' : ''}" data-pick-dev="${d.id}">
                  <img class="dc-photo" src="${mountedPhoto(d.finish)}" alt="${finishLabel(d.finish)}">
                  <div class="dc-body">
                    <div class="dc-top">
                      <span style="display:inline-flex;align-items:center;gap:5px;min-width:0;">
                        <span class="led-dot ${dotCls}"></span>
                        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(d.name))}</span>
                      </span>
                    </div>
                    <div class="dc-sub">${finishLabel(d.finish)} · ${stateNote} · ${d.firmware}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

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
                  <span class="hw-glass-pill"><span class="led-dot ${isMuted ? 'is-muted' : 'is-ready'}"></span>${isMuted ? (state.lang === 'zh' ? '物理静音 · 橙标露出' : 'Muted · Orange mark') : `USB-C · ${selDev.firmware}`}</span>
                  ${state.hwPhotoMode !== 'mounted' && selDev.finish !== 'silver' ? `<span class="hw-caption">${state.lang === 'zh' ? '银色机身结构特写示意' : 'Silver detail'}</span>` : ''}
                </div>
              </div>
            </div>

            <div>
              <div class="apple-section-label"><span>${state.lang === 'zh' ? '设备参数与物理状态' : 'Hardware Controls'}</span></div>
              <div class="prop-group">
                <div class="prop-row"><span>${state.lang === 'zh' ? '部署类型' : 'Assignment'}</span><span>${selDev.kind === 'shared' ? (state.lang === 'zh' ? '公共会议室常驻' : 'Shared room') : (state.lang === 'zh' ? '成员个人 MacBook Air' : 'Personal MacBook Air')}</span></div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '固件与供电' : 'Firmware & power'}</span><span>${selDev.firmware} · USB-C ${state.lang === 'zh' ? '无电池直连' : 'bus-powered'}</span></div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '侧边机械静音滑键' : 'Physical mute'}</span>
                  <button type="button" class="btn btn-default btn-sm" id="btn-dev-mute">${isMuted ? (state.lang === 'zh' ? '已静音（点击推回）' : 'Muted (Unmute)') : (state.lang === 'zh' ? '拨下物理静音（露橙标）' : 'Slide to mute')}</button>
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

  function renderAdminWorkspaceView() {
    const activeSeats = state.members.filter((m) => m.status !== 'paused').length;

    return `
      <div class="pane-bar">
        <span class="pb-title">${t('navWorkspace')}</span>
        <span class="pb-meta">${state.lang === 'zh'
          ? `方案测算：${state.devices.length} 台硬件 ($79/台) + ${activeSeats} 个席位 ($12/人/月)`
          : `Plan ref: ${state.devices.length} Bars ($79 ea) + ${activeSeats} seats ($12/mo)`}</span>
      </div>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <div style="display:flex;flex-direction:column;gap:18px;">
              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '已连接的工作流与 MCP' : 'Connected Tools & MCP'}</span></div>
                <div class="setting-group">
                  ${state.integrations.map((tool) => `
                    <div class="setting-row">
                      <div class="sr-left">
                        <span class="tool-mark tm-${tool.id}">${TOOL_ICONS[tool.id] || ICONS.sliders}</span>
                        <div>
                          <div class="sr-title"><span>${esc(tool.name)}</span><span class="tag tag-neutral" style="font-family:var(--mono);font-size:10.5px;">${esc(tool.target)}</span></div>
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
                      <p class="rr-desc">${state.lang === 'zh' ? '任一在场人未点确认前，记录仅留在双方私密草稿，不进入团队记忆。' : 'Private until all present participants confirm.'}</p>
                    </div>
                    <span class="rr-check">✓</span>
                  </button>
                  <button type="button" class="apple-radio-row ${state.confirmPolicy === 'any' ? 'is-selected' : ''}" data-confirm-policy="any">
                    <div>
                      <div class="rr-title">${state.lang === 'zh' ? '任一在场成员确认即可归档（高效率）' : 'Any 1 present participant can confirm'}</div>
                      <p class="rr-desc">${state.lang === 'zh' ? '适合快节奏小团队；其他在场人仍可随时撤回或删除记录。' : 'Faster sharing; participants can still delete anytime.'}</p>
                    </div>
                    <span class="rr-check">✓</span>
                  </button>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:18px;">
              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '硬件与协议硬锁边界' : 'Locked Privacy Boundaries'}</span></div>
                <div class="setting-group">
                  ${state.rules.map((r) => `
                    <div class="setting-row">
                      <div>
                        <div class="sr-title"><span>${esc(pick(r.title))}</span><span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '系统锁定' : 'Locked'}</span></div>
                        <p class="sr-desc">${esc(pick(r.desc))}</p>
                      </div>
                      <button type="button" class="switch" role="switch" aria-checked="true" disabled></button>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div>
                <div class="apple-section-label"><span>${state.lang === 'zh' ? '全员原声留存与方案参考' : 'Audio Retention & Plan'}</span></div>
                <div class="prop-group">
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '原声片段自动抹除周期' : 'Audio clip retention'}</span>
                    <div class="apple-seg">
                      ${[{ id: '24h', label: '24h' }, { id: '7d', label: state.lang === 'zh' ? '7 天' : '7d' }, { id: '30d', label: state.lang === 'zh' ? '30 天' : '30d' }].map((o) => `
                        <button type="button" class="apple-seg-btn ${state.audioRetention === o.id ? 'is-active' : ''}" data-set-ret="${o.id}">${o.label}</button>
                      `).join('')}
                    </div>
                  </div>
                  <div class="prop-row"><span>${state.lang === 'zh' ? 'Rutta Bar 硬件' : 'Hardware'}</span><span>${state.devices.length} ${state.lang === 'zh' ? '台（$79/台）' : 'units ($79 ea)'}</span></div>
                  <div class="prop-row"><span>${state.lang === 'zh' ? '活跃声纹席位' : 'Active seats'}</span><span>${activeSeats} ${state.lang === 'zh' ? '人（$12/人/月）' : 'seats ($12/mo)'}</span></div>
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
    if (state.activeTab === 'notes') {
      root.innerHTML = renderNotesWorkspace();
      bindNotesEvents(root);
    } else if (state.activeTab === 'todos') {
      root.innerHTML = renderTodosView();
      bindTodosEvents(root);
    } else if (state.activeTab === 'my-bar') {
      root.innerHTML = renderMyBarView();
      bindMyBarEvents(root);
    } else if (state.activeTab === 'overview') {
      root.innerHTML = renderAdminOverviewView();
      bindAdminOverviewEvents(root);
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
    bindToolbarHardwareCapsule(root);
    updateLiveVuMeters();
  }

  function renderAll() {
    syncChrome();
    renderCurrentView();
  }

  function bindToolbarHardwareCapsule(root) {
    $('#hw-quick-btn', root)?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('#hw-quick-popover');
      const willOpen = pop.hidden;
      pop.hidden = !willOpen;
      if (willOpen) renderHardwarePopover();
    });
  }

  function bindNotesEvents(root) {
    $$('[data-note-filter]', root).forEach((b) => {
      b.addEventListener('click', () => { state.noteFilter = b.dataset.noteFilter; renderCurrentView(); });
    });

    const sInput = $('#note-search-input', root);
    if (sInput) {
      sInput.addEventListener('input', (e) => {
        state.noteSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderCurrentView();
        const next = $('#note-search-input');
        if (next) { next.focus(); next.setSelectionRange(pos, pos); }
      });
    }

    $$('[data-pick-note]', root).forEach((b) => {
      b.addEventListener('click', () => {
        stopPlayback();
        state.selectedNoteId = b.dataset.pickNote;
        state.speakerFilterId = null;
        activeTurnIdx = 0;
        renderCurrentView();
      });
    });

    $$('[data-toggle-drawer]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const mode = b.dataset.toggleDrawer;
        state.drawerMode = state.drawerMode === mode ? null : mode;
        renderCurrentView();
      });
    });

    $$('[data-set-drawer]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.drawerMode = b.dataset.setDrawer;
        renderCurrentView();
      });
    });

    $('#btn-close-drawer', root)?.addEventListener('click', () => {
      state.drawerMode = null;
      renderCurrentView();
    });

    $$('[data-open-transcript]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.drawerMode = 'transcript';
        renderCurrentView();
      });
    });

    $$('[data-jump-pin]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const [nid, pctStr] = b.dataset.jumpPin.split(':');
        startPlayback(nid, Number(pctStr) || 0.45);
      });
    });

    $$('[data-confirm-self]', root).forEach((b) => {
      b.addEventListener('click', () => confirmForMember(b.dataset.confirmSelf, state.currentAccountId));
    });

    $$('[data-confirm-and-agent]', root).forEach((b) => {
      b.addEventListener('click', () => {
        confirmForMember(b.dataset.confirmAndAgent, state.currentAccountId, true);
        buildAgentDraft('client-email');
        state.drawerMode = 'agent';
        renderAll();
      });
    });

    $('#btn-nudge-peer', root)?.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? '已向对方发送待确认提醒' : 'Reminder sent');
    });

    $$('[data-open-side-agent]', root).forEach((b) => {
      b.addEventListener('click', () => {
        buildAgentDraft(b.dataset.openSideAgent === 'dec-silver' ? 'linear-task' : 'client-email');
        state.drawerMode = 'agent';
        renderCurrentView();
      });
    });

    bindTaskControls(root);

    $$('[data-play-note]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.playNote;
        if (playingNoteId === id) { stopPlayback(); renderCurrentView(); }
        else startPlayback(id, quotePlayPct > 0.96 ? 0 : quotePlayPct);
      });
    });

    $$('[data-scrub-note]', root).forEach((el) => {
      el.addEventListener('click', (e) => {
        const rect = el.getBoundingClientRect();
        const pct = Math.max(0, Math.min(0.98, (e.clientX - rect.left) / rect.width));
        startPlayback(el.dataset.scrubNote, pct);
      });
    });

    $('#btn-speed', root)?.addEventListener('click', () => {
      state.playbackSpeed = state.playbackSpeed === 1 ? 1.5 : state.playbackSpeed === 1.5 ? 2 : 1;
      renderCurrentView();
    });

    $$('[data-filter-spk]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const sid = b.dataset.filterSpk;
        state.speakerFilterId = state.speakerFilterId === sid ? null : sid;
        renderCurrentView();
      });
    });

    $$('[data-seek-turn]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const [nid, idxStr] = b.dataset.seekTurn.split(':');
        const idx = Number(idxStr);
        const dec = state.decisions.find((d) => d.id === nid);
        if (!dec || !dec.transcript[idx]) return;
        activeTurnIdx = idx;
        startPlayback(nid, dec.transcript[idx].sec / dec.durationSec);
      });
    });

    $$('[data-switch-present]', root).forEach((b) => {
      b.addEventListener('click', () => switchAccount(b.dataset.switchPresent, 'notes'));
    });

    $$('[data-delete-dec]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const idx = state.decisions.findIndex((d) => d.id === b.dataset.deleteDec);
        if (idx === -1) return;
        lastDeletedDecision = { item: state.decisions.splice(idx, 1)[0], idx };
        renderAll();
        showToast(state.lang === 'zh' ? '已删除该条记录与关联原声' : 'Deleted note & audio', t('undo'), () => {
          if (lastDeletedDecision) {
            state.decisions.splice(lastDeletedDecision.idx, 0, lastDeletedDecision.item);
            lastDeletedDecision = null;
            renderAll();
          }
        });
      });
    });

    // Contextual Side Agent bindings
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
      b.addEventListener('click', () => { buildAgentDraft(b.dataset.agentPreset); renderCurrentView(); });
    });
    $('#btn-agent-send', root)?.addEventListener('click', () => {
      state.agentSent = true;
      renderCurrentView();
      showToast(state.lang === 'zh' ? '已通过 MCP 执行并写入记录' : 'Executed via MCP');
    });
  }

  function bindTaskControls(root) {
    $$('[data-toggle-task]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const [did, tid] = b.dataset.toggleTask.split(':');
        const dec = state.decisions.find((d) => d.id === did);
        const task = dec?.tasks.find((x) => x.id === tid);
        if (task) { task.done = !task.done; renderAll(); }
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
          showToast(state.lang === 'zh' ? `已指派给 ${m.name} 并同步至 Linear` : `Assigned to ${m.name}`);
          renderAll();
        }
      });
    });
  }

  function bindTodosEvents(root) {
    $$('[data-todo-filter]', root).forEach((b) => {
      b.addEventListener('click', () => { state.todoFilter = b.dataset.todoFilter; renderCurrentView(); });
    });
    $$('[data-jump-note]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedNoteId = b.dataset.jumpNote;
        state.activeTab = 'notes';
        renderAll();
      });
    });
    bindTaskControls(root);
  }

  function bindMyBarEvents(root) {
    const me = signedInMember();
    const dev = myDevice();
    $$('[data-pick-vis]', root).forEach((b) => {
      b.addEventListener('click', () => {
        me.visibility = b.dataset.pickVis;
        if (me.visibility === 'self') showGateBanner('peer');
        else showToast(state.lang === 'zh' ? '已更新声纹识别范围' : 'Updated voice scope');
        renderAll();
      });
    });
    $$('[data-photo-mode]', root).forEach((b) => {
      b.addEventListener('click', () => { state.hwPhotoMode = b.dataset.photoMode; renderCurrentView(); });
    });
    $$('[data-set-nc]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.noiseCancel = b.dataset.setNc;
        showToast(state.lang === 'zh' ? '已切换环境降噪档位' : 'Updated noise cancellation');
        renderCurrentView();
      });
    });
    $$('[data-set-ret]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.audioRetention = b.dataset.setRet;
        showToast(state.lang === 'zh' ? '已更新原始音频保留周期' : 'Updated retention');
        renderCurrentView();
      });
    });
    $('#btn-toggle-limiter', root)?.addEventListener('click', () => {
      state.autoLimiter = !state.autoLimiter;
      renderCurrentView();
    });
    $('#btn-toggle-my-mute', root)?.addEventListener('click', () => {
      if (!dev) return;
      dev.state = dev.state === 'muted' ? 'online' : 'muted';
      playSwitchClick(dev.state === 'muted');
      renderAll();
    });
    $('#btn-toggle-my-lid', root)?.addEventListener('click', () => {
      if (!dev) return;
      dev.lidStandby = !dev.lidStandby;
      renderCurrentView();
    });
    $('#btn-check-fw', root)?.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? 'Rutta Bar 固件 v1.4.2 已是最新版本' : 'Firmware v1.4.2 is up to date');
    });
    $('#btn-self-recalibrate', root)?.addEventListener('click', () => openEnrollModal(me.id, 'live'));
    $('#btn-sim-peer-huddle', root)?.addEventListener('click', () => {
      if (me.visibility === 'team') showDraftBanner('dec-launch');
      else showGateBanner('peer');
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
        showToast(state.lang === 'zh' ? `${m.name} 席位已${m.status === 'enrolled' ? '启用' : '停用'}` : `${m.name} updated`);
        renderAll();
      });
    });
    $$('[data-complete-invite]', root).forEach((b) => b.addEventListener('click', () => openEnrollModal(b.dataset.completeInvite, 'live')));
    $$('[data-calibrate-member]', root).forEach((b) => b.addEventListener('click', () => openEnrollModal(b.dataset.calibrateMember, 'live')));
    $$('[data-remove-member]', root).forEach((b) => b.addEventListener('click', () => openDeleteModal(b.dataset.removeMember)));
    $$('[data-impersonate]', root).forEach((b) => b.addEventListener('click', () => switchAccount(b.dataset.impersonate, 'my-bar')));
  }

  function bindAdminDevicesEvents(root) {
    $$('[data-pick-dev]', root).forEach((b) => b.addEventListener('click', () => { state.selectedDeviceId = b.dataset.pickDev; renderCurrentView(); }));
    $$('[data-photo-mode]', root).forEach((b) => b.addEventListener('click', () => { state.hwPhotoMode = b.dataset.photoMode; renderCurrentView(); }));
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
        showToast(state.lang === 'zh' ? '已更新团队确认规则' : 'Updated confirmation rule');
        renderCurrentView();
      });
    });
    $$('[data-set-ret]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.audioRetention = b.dataset.setRet;
        showToast(state.lang === 'zh' ? '已更新全员原声留存周期' : 'Updated retention');
        renderCurrentView();
      });
    });
  }

  /* ---------- Core Actions: Confirm, Synchronized Audio Playback, Agent Drafts ---------- */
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
      showToast(state.lang === 'zh' ? '已确认归档至团队记忆，并同步至 Linear / Notion / Slack' : 'Archived to Team Memory & synced');
    } else {
      showToast(state.lang === 'zh' ? '已记录你的确认，等待另一位在场成员确认' : 'Confirmed—waiting for peer');
    }
    renderAll();
  }

  function stopPlayback() {
    if (quotePlayTimer) clearInterval(quotePlayTimer);
    quotePlayTimer = null;
    playingNoteId = null;
  }

  function startPlayback(noteId, startPct = 0) {
    stopPlayback();
    playingNoteId = noteId;
    quotePlayPct = startPct;
    const dec = state.decisions.find((d) => d.id === noteId);
    if (!dec) return;
    syncActiveTurnFromPct(dec, quotePlayPct);
    renderCurrentView();

    quotePlayTimer = setInterval(() => {
      quotePlayPct += 0.015 * state.playbackSpeed;
      if (quotePlayPct >= 1) { stopPlayback(); quotePlayPct = 0; renderCurrentView(); return; }
      const prevTurn = activeTurnIdx;
      syncActiveTurnFromPct(dec, quotePlayPct);
      const wave = $(`#qd-wave-${noteId}`);
      const timeEl = $(`#qd-time-${noteId}`);
      if (wave) {
        const bars = $$('span', wave);
        bars.forEach((b, i) => b.classList.toggle('is-played', (i / bars.length) <= quotePlayPct));
      }
      if (timeEl) timeEl.textContent = `${formatSec(Math.round(dec.durationSec * quotePlayPct))} / ${dec.duration}`;
      if (prevTurn !== activeTurnIdx) {
        $$('.tx-turn').forEach((el, idx) => el.classList.toggle('is-active', idx === activeTurnIdx));
      }
    }, 150);
  }

  function syncActiveTurnFromPct(dec, pct) {
    const curSec = dec.durationSec * pct;
    let found = 0;
    dec.transcript.forEach((tx, idx) => {
      if (curSec >= tx.sec - 2) found = idx;
    });
    activeTurnIdx = found;
  }

  function buildAgentDraft(presetId) {
    const launchSynced = state.decisions.find((d) => d.id === 'dec-launch')?.status === 'synced';
    const map = {
      'client-email': {
        zh: {
          source: launchSynced
            ? '引用团队记忆：上线日期顺延至 12 月 10 日（已确认）'
            : '引用团队记忆：银色样机外测（12/10 草稿待确认）',
          target: '邮件草稿 · Mail',
          body: launchSynced
            ? 'Hi 各位，\n\n刚与工程团队对齐，为留出完整一周完成最终回归测试，我们将上线日期由 12 月 3 日调整至 12 月 10 日。Linear 里程碑（RUT-48）已同步更新。\n\n如有协作节奏需调整请随时告知。\n— Maya'
            : 'Hi 测试组同事，\n\n本周五首轮用户测试我们将使用银色款样机，配套固件 v1.4.2 将于周四中午前发出。\n\n（注：如需引用「12 月 10 日上线延期」，请先在左侧点击确认归档。）'
        },
        en: {
          source: launchSynced
            ? 'Cited Team Memory: Launch shifted to Dec 10 (Confirmed)'
            : 'Cited Team Memory: Silver unit test (Dec 10 draft pending)',
          target: 'Email Draft · Mail',
          body: launchSynced
            ? 'Hi everyone,\n\nAfter syncing with engineering, we are moving our target launch from Dec 3 to Dec 10 to preserve a full QA week. Linear milestone RUT-48 is updated.\n\n— Maya'
            : 'Hi team,\n\nWe will bring the Silver unit to Friday’s user test; firmware v1.4.2 will be ready Thursday noon.\n\n(Note: Confirm the Dec 10 shift first to include it in MCP queries.)'
        }
      },
      'linear-task': {
        zh: {
          source: '引用团队记忆：周五首轮用户测试采用银色样机',
          target: 'Linear · RUT-54',
          body: '标题：准备周五银色样机用户测试固件 v1.4.2\n负责人：Leo Park · 截止：周四 12:00\n背景：设计评审确认首轮外测统一使用银色机身，需提前完成固件打包与端侧阈值 0.86 校验。'
        },
        en: {
          source: 'Cited Team Memory: Silver unit for Friday test',
          target: 'Linear · RUT-54',
          body: 'Title: Prepare Silver unit firmware v1.4.2\nAssignee: Leo Park · Due: Thu 12:00\nContext: Design review picked Silver for Friday’s external test session.'
        }
      },
      'why-silver': {
        zh: {
          source: '检索团队记忆：周二 10:42 设计评审',
          target: '知识问答 · MCP',
          body: '周二设计评审（Maya、Leo 在场）对比四款阳极氧化铝外壳后，一致认为银色与常见银色 MacBook Air 侧边融为一体，不显突兀，遂定为首轮外测样机（Linear RUT-42）。'
        },
        en: {
          source: 'Matched Team Memory: Tue 10:42 Design Review',
          target: 'Q&A · MCP',
          body: 'Maya and Leo compared all four finishes on Tuesday and chose Silver because it blends most seamlessly with MacBook Air units (Linear RUT-42).'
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
    $('#enroll-save').disabled = isInvite ? false : !sampledVoiceReady;
    $('#enroll-save').textContent = isInvite ? (state.lang === 'zh' ? '发送录入邀请' : 'Send invite') : (state.lang === 'zh' ? '完成声纹绑定' : 'Save voiceprint');
  }

  function openEnrollModal(memberId = null, mode = 'invite') {
    reenrollMemberId = memberId;
    state.enrollMode = memberId ? 'live' : mode;
    sampledVoiceReady = false;
    stopVoiceSampling();
    const m = memberId ? memberById(memberId) : null;

    $('#enroll-mode-tabs').parentElement.hidden = Boolean(m);
    $('#enroll-modal-title').textContent = m ? (state.lang === 'zh' ? `声纹校准 · ${m.name}` : `Calibrate · ${m.name}`) : (state.lang === 'zh' ? '添加团队成员' : 'Add team member');
    $('#enroll-modal-sub').textContent = m ? (state.lang === 'zh' ? '由成员本人自然朗读一句短语完成声纹生成。' : 'Read one phrase naturally to calibrate.') : (state.lang === 'zh' ? '发送邀请让成员在本人电脑录入，或在当前 Mac 当面录入。' : 'Send an invite link or calibrate on this Mac.');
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
        .catch(() => { showToast(state.lang === 'zh' ? '未获取麦克风权限，已使用模拟采样' : 'Using simulated sample'); run(null); });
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
        showToast(state.lang === 'zh' ? `已完成 ${m.name} 的声纹校准` : `Calibrated ${m.name}`);
      }
    } else {
      const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'NS';
      const newId = 'm-' + Date.now();
      state.members.unshift({
        id: newId, name, email, isAdmin: false, color: '#007AFF',
        role: { zh: role, en: role }, avatar: null, initials, tint: '#E1E7F0',
        status: isInvite ? 'invited' : 'enrolled', deviceId: assignedDevId, visibility: 'team',
        lastHeard: isInvite ? { zh: '刚刚发送邀请 · 待本人录入', en: 'Invite sent · Pending' } : { zh: '刚刚当面录入', en: 'Enrolled just now' },
        bars
      });
      state.selectedMemberId = newId;
      showToast(isInvite ? (state.lang === 'zh' ? `已向 ${name} 发送声纹录入邀请` : `Invited ${name}`) : (state.lang === 'zh' ? `已录入 ${name} 的声纹` : `Enrolled ${name}`));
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
    $('#hw-quick-popover').hidden = true;

    if (shot === 'sceneA') {
      const dec = state.decisions.find((d) => d.id === 'dec-launch');
      if (dec) { dec.status = 'pending'; dec.participants[0].confirmed = true; dec.participants[1].confirmed = false; }
      state.selectedNoteId = 'dec-launch';
      state.drawerMode = null;
      switchAccount('leo', 'notes');
      showDraftBanner('dec-launch');
    } else if (shot === 'scenePeerBlock') {
      const leo = memberById('leo');
      if (leo) leo.visibility = 'self';
      switchAccount('leo', 'my-bar');
      showGateBanner('peer');
    } else if (shot === 'sceneC') {
      state.selectedNoteId = 'dec-silver';
      state.drawerMode = 'transcript';
      switchAccount('maya', 'notes');
      startPlayback('dec-silver', 0.31);
    } else if (shot === 'sceneAdminOverview') {
      switchAccount('maya', 'overview');
    } else if (shot === 'sceneAdminMembers') {
      state.selectedMemberId = 'linxi';
      switchAccount('maya', 'members');
    } else if (shot === 'sceneS1') {
      const silverBar = deviceById('bar-silver');
      if (silverBar) silverBar.state = 'muted';
      state.hwPhotoMode = 'macro';
      playSwitchClick(true);
      switchAccount('maya', 'my-bar');
    } else if (shot === 'sceneD') {
      state.multiBarSync = false;
      state.visitorGateActive = true;
      state.droppedUnmatchedToday += 1;
      switchAccount('maya', 'devices');
      showGateBanner('visitor');
    } else if (shot === 'sceneL4') {
      state.multiBarSync = true;
      state.visitorGateActive = false;
      switchAccount('maya', 'devices');
    } else if (shot === 'sceneE') {
      const dec = state.decisions.find((d) => d.id === 'dec-launch');
      if (dec) { dec.status = 'synced'; dec.participants.forEach((p) => { p.confirmed = true; }); }
      state.selectedNoteId = 'dec-launch';
      state.drawerMode = 'agent';
      buildAgentDraft('client-email');
      switchAccount('maya', 'notes');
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
      const hqp = $('#hw-quick-popover');
      const hqb = $('#hw-quick-btn');
      if (!hqp.hidden && !hqp.contains(e.target) && (!hqb || !hqb.contains(e.target))) {
        hqp.hidden = true;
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
      const dev = myDevice() || state.devices[0];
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

    $$('#enroll-mode-tabs .apple-seg-btn').forEach((b) => {
      b.addEventListener('click', () => { state.enrollMode = b.dataset.enrollMode; syncEnrollModalMode(); });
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
      showToast(state.lang === 'zh' ? '已进入纯净录屏（按 H 恢复）' : 'Clean frame ON (press H)');
    });
    $('#dd-reset').addEventListener('click', () => {
      const keepLang = state.lang;
      stopPlayback();
      state = window.createInitialRuttaState();
      state.lang = keepLang;
      $('#floating-card').hidden = true;
      $('#director-drawer').hidden = true;
      $('#hw-quick-popover').hidden = true;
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
        $('#hw-quick-popover').hidden = true;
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
  setInterval(updateLiveVuMeters, 220);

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
