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
  let editClockMin = 24;

  function nextEditTime() {
    const label = `14:${String(editClockMin).padStart(2, '0')}`;
    editClockMin = editClockMin < 59 ? editClockMin + 1 : 24;
    return label;
  }

  function appendEditLog(dec, actorId, zhText, enText) {
    if (!dec.editLogs) dec.editLogs = [];
    dec.editLogs.push({
      time: nextEditTime(),
      actorId,
      zh: zhText,
      en: enText || zhText
    });
  }

  function retentionLabel() {
    const map = {
      '24h': state.lang === 'zh' ? '24 小时后自动抹除' : 'auto-purges in 24h',
      '7d': state.lang === 'zh' ? '7 天后自动抹除' : 'auto-purges in 7d',
      '30d': state.lang === 'zh' ? '30 天后自动抹除' : 'auto-purges in 30d',
      'text-only': state.lang === 'zh' ? '仅保留结构化文字（不存原声）' : 'text-only mode (no raw audio)'
    };
    return map[state.audioRetention] || map['7d'];
  }

  function selfVisShort(member) {
    return member?.deviceId ? t('visSelf') : t('visRoomOnly');
  }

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
    // STRICT 3-STATE PRIVACY:
    // 'synced' (Team Shared) visible to all teammates (audio still restricted to participants).
    // 'pending' (Draft) and 'private' (Private Backup) strictly visible ONLY to present participants — invisible to admins!
    return state.decisions.filter((d) => {
      if (d.status === 'synced') return true;
      return d.participants.some((p) => p.memberId === state.currentAccountId);
    });
  }

  function sharedMemoryNotes() {
    return state.decisions.filter((d) => d.status === 'synced');
  }

  function canPlayAudioAndTranscript(dec) {
    // STRICT HARDWARE/PRIVACY RULE: Even Workspace Admin (Maya) CANNOT unlock raw audio/transcript if she was not present!
    return dec.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function switchAccount(accountId, preferredTab = null) {
    stopPlayback();
    state.currentAccountId = accountId;
    state.speakerFilterId = null;
    state.editingNoteId = null;
    state.editDraft = null;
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
          <span>${state.lang === 'zh' ? '纯声纹席位 · ' : 'Voice seat · '}${me.visibility === 'team' ? t('visTeam') : me.visibility === 'self' ? selfVisShort(me) : t('visPause')}</span>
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
          <button type="button" class="apple-seg-btn ${me.visibility === 'self' ? 'is-active' : ''}" data-hqp-vis="self">${selfVisShort(me)}</button>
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
    const visShort = me.visibility === 'team' ? (state.lang === 'zh' ? '互通' : 'Team') : me.visibility === 'self' ? selfVisShort(me) : '30m';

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
      if (b.dataset.setVis === 'self') b.textContent = selfVisShort(me);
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
   * VIEW 1: PLAUD + HIDOCK 3-COLUMN RECORDINGS & TRANSCRIPT WORKSPACE
   * ===================================================================== */
  function renderNotesWorkspace() {
    const visibleAll = visibleNotesForCurrentUser();
    const q = state.noteSearch.trim().toLowerCase();
    const list = visibleAll.filter((d) => {
      if (state.noteFilter === 'pending' && d.status !== 'pending') return false;
      if (state.noteFilter === 'private' && d.status !== 'private') return false;
      if (state.noteFilter === 'synced' && d.status !== 'synced') return false;
      if (!q) return true;
      return pick(d.title).toLowerCase().includes(q)
        || pick(d.shortTitle).toLowerCase().includes(q)
        || pick(d.summary).toLowerCase().includes(q)
        || d.transcript.some((tx) => pick(tx).toLowerCase().includes(q));
    });

    let selected = list.find((d) => d.id === state.selectedNoteId) || list[0] || null;
    if (selected) state.selectedNoteId = selected.id;
    if (!selected || state.editingNoteId !== selected.id) {
      state.editingNoteId = null;
      state.editDraftTasks = null;
    }

    const grouped = [];
    list.forEach((d) => {
      const grp = pick(d.dayGroup);
      let bucket = grouped.find((g) => g.label === grp);
      if (!bucket) { bucket = { label: grp, items: [] }; grouped.push(bucket); }
      bucket.items.push(d);
    });

    const pendingCnt = visibleAll.filter((d) => d.status === 'pending').length;
    const privateCnt = visibleAll.filter((d) => d.status === 'private').length;
    const syncedCnt = visibleAll.filter((d) => d.status === 'synced').length;
    const canEditSelected = selected && canPlayAudioAndTranscript(selected);

    const statusBadgeHTML = (d) => {
      if (d.status === 'pending') return `<span class="tag tag-amber">${state.lang === 'zh' ? '待澄清 · 仅在场人可见' : 'Needs clarification'}</span>`;
      if (d.status === 'private') {
        return `<span class="tag tag-purple">${ICONS.lock} ${d.participants.length === 1
          ? (state.lang === 'zh' ? '私密备份 · 仅本人可见' : 'Personal private')
          : (state.lang === 'zh' ? `私密备份 · 仅在场 ${d.participants.length} 人可见` : `Private (${d.participants.length})`)}</span>`;
      }
      return `<span class="tag tag-green">${state.lang === 'zh' ? '团队共享 · 原声仅在场人可听' : 'Team Shared'}</span>`;
    };

    return `
      <div class="pane-bar">
        <div class="pb-title">
          <span>${t('navNotes')}</span>
          <span class="pb-meta">${state.lang === 'zh'
            ? `${pendingCnt} 条待澄清 · ${privateCnt} 条私密备份 · ${syncedCnt} 条团队共享`
            : `${pendingCnt} pending · ${privateCnt} private · ${syncedCnt} shared`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${renderHardwareCapsuleHTML()}
        </div>
      </div>

      <div class="notes-tri-grid">
        <!-- Column 1: Chronological Recordings Timeline -->
        <section class="tri-col tri-timeline">
          <div class="col-subbar">
            <div class="search-field">
              ${ICONS.search}
              <input type="search" id="note-search-input" value="${esc(state.noteSearch)}" placeholder="${state.lang === 'zh' ? '搜索记录或原话…' : 'Search notes or transcript…'}">
            </div>
            <div class="apple-seg" style="width:100%;">
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'all' ? 'is-active' : ''}" data-note-filter="all">${state.lang === 'zh' ? '全部' : 'All'}</button>
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'pending' ? 'is-active' : ''}" data-note-filter="pending">${state.lang === 'zh' ? '待澄清' : 'Draft'}</button>
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'private' ? 'is-active' : ''}" data-note-filter="private">${state.lang === 'zh' ? '私密' : 'Private'}</button>
              <button type="button" class="apple-seg-btn ${state.noteFilter === 'synced' ? 'is-active' : ''}" data-note-filter="synced">${state.lang === 'zh' ? '团队共享' : 'Shared'}</button>
            </div>
          </div>

          <div class="scroll-y">
            <div class="feed-pad">
              ${grouped.length === 0 ? `
                <div style="padding:36px 14px;text-align:center;color:var(--label-3);font-size:12px;">
                  ${state.lang === 'zh' ? '没有匹配的对话记录' : 'No matching recordings'}
                </div>
              ` : grouped.map((g) => `
                <div class="day-head">${esc(g.label)}</div>
                ${g.items.map((d) => {
                  const dotCls = d.status === 'pending' ? 'is-speaking' : d.status === 'private' ? 'is-off' : 'is-ready';
                  const avatars = d.participants.map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
                  const rightMeta = d.status === 'private'
                    ? (state.lang === 'zh' ? '私密备份' : 'Private')
                    : (d.projectTag ? pick(d.projectTag) : pick(d.place));
                  return `
                    <button type="button" class="note-row ${selected && selected.id === d.id ? 'is-selected' : ''}" data-pick-note="${d.id}">
                      <div class="nr-meta">
                        <span style="display:inline-flex;align-items:center;gap:5px;"><span class="led-dot ${dotCls}"></span>${esc(pick(d.when))}</span>
                        <span class="nr-dur">${esc(d.duration)}</span>
                      </div>
                      <div class="nr-title">${esc(pick(d.shortTitle || d.title))}</div>
                      <div class="nr-sub">
                        <span class="avatar-stack">${avatars}</span>
                        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(rightMeta)}</span>
                      </div>
                    </button>
                  `;
                }).join('')}
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Column 2: Structured Conclusions, Editable Clarification & Audit Log -->
        <section class="tri-col tri-summary">
          <div class="col-subbar-row">
            <span style="font-size:12px;font-weight:600;color:var(--label-2);">${state.lang === 'zh' ? '结论、分工与修订日志' : 'Summary, Tasks & Audit Log'}</span>
            <div style="display:flex;align-items:center;gap:7px;">
              ${selected ? statusBadgeHTML(selected) : ''}
              ${canEditSelected && state.editingNoteId !== selected.id ? `
                <button type="button" class="btn btn-default btn-sm" style="height:23px;padding:0 9px;font-size:11.5px;" id="btn-start-edit">${state.lang === 'zh' ? '编辑' : 'Edit'}</button>
              ` : ''}
            </div>
          </div>
          <div class="scroll-y">
            ${selected ? renderSummaryColumn(selected) : ''}
          </div>
        </section>

        <!-- Column 3: Contextual Right Pane — Voiceprint Transcript | Ask Agent -->
        <section class="tri-col tri-transcript">
          <div class="col-subbar-row">
            <div class="apple-seg" style="width:100%;">
              <button type="button" class="apple-seg-btn ${state.rightPaneMode === 'transcript' ? 'is-active' : ''}" data-right-mode="transcript">
                ${state.lang === 'zh' ? '声纹逐字稿与原声' : 'Transcript & Audio'}
              </button>
              <button type="button" class="apple-seg-btn ${state.rightPaneMode === 'agent' ? 'is-active' : ''}" data-right-mode="agent">
                ${state.lang === 'zh' ? 'Ask Agent' : 'Ask Agent'}
              </button>
            </div>
          </div>
          ${state.rightPaneMode === 'transcript'
            ? (selected ? renderTranscriptColumn(selected) : '')
            : renderSideAgentColumn(selected)}
        </section>
      </div>
    `;
  }

  function renderVisualFactStrip(dec) {
    const v = dec.visual;
    if (!v) return '';
    if (v.kind === 'diff') {
      return `
        <div class="mac-fact-strip">
          <span class="mfs-kicker">${esc(pick(v.kicker))}</span>
          <div class="mfs-diff-row">
            <span class="mfs-from">${esc(pick(v.from))}</span>
            <span class="mfs-arrow" aria-hidden="true">→</span>
            <span class="mfs-to">${esc(pick(v.to))}</span>
          </div>
          <p class="mfs-caption">${esc(pick(v.caption))}</p>
        </div>
      `;
    }
    if (v.kind === 'gauge') {
      return `
        <div class="mac-fact-strip">
          <div class="mfs-gauge-top">
            <span class="mfs-kicker">${esc(pick(v.kicker))}</span>
            <span class="mfs-gauge-val">${esc(v.value)}</span>
          </div>
          <div class="mfs-gauge-track">
            <div class="mfs-gauge-active" style="width:${100 - v.pct}%;"></div>
            <div class="mfs-gauge-pin" style="left:${v.pct}%;"></div>
          </div>
          <div class="mfs-gauge-labels">
            <span>${esc(pick(v.leftLabel))} (&lt; ${esc(v.value)})</span>
            <span style="color:var(--apple-green-text);font-weight:580;">${esc(pick(v.rightLabel))} (≥ ${esc(v.value)})</span>
          </div>
          <p class="mfs-caption">${esc(pick(v.caption))}</p>
        </div>
      `;
    }
    return `
      <div class="mac-fact-strip">
        <div class="mfs-hw-row">
          <img class="mfs-hw-thumb ${v.photo.includes('closed') ? 'is-closed' : ''}" src="${esc(v.photo)}" alt="">
          <div style="min-width:0;flex:1;">
            <span class="mfs-kicker">${esc(pick(v.kicker))}</span>
            <div class="mfs-hw-title">
              ${v.swatch ? `<i class="swatch sw-${v.swatch}" style="width:12px;height:12px;"></i>` : ''}
              <span>${esc(pick(v.headline))}</span>
            </div>
            <p class="mfs-caption" style="margin-top:3px;">${esc(pick(v.caption))}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderMultiBarProvenanceHTML(dec) {
    const bars = (dec.capturedBars || []).map((id) => deviceById(id)).filter(Boolean);
    const pCount = dec.participants.length;
    if (bars.length > 1) {
      const ownerLabels = bars.map((b) => {
        const owner = b.ownerId ? memberById(b.ownerId) : null;
        return owner ? owner.name.split(' ')[0] : (state.lang === 'zh' ? '会议室' : 'Room');
      }).join(' · ');
      return `
        <div class="sync-provenance ${dec.status === 'private' ? 'is-private' : ''}">
          <span class="sp-bars">
            ${bars.map((b) => `<i class="swatch sw-${b.finish}"></i>`).join('')}
            <span>${state.lang === 'zh' ? `${bars.length} 台 Rutta Bar 同频合并（${ownerLabels}）` : `${bars.length} Bars merged (${ownerLabels})`}</span>
          </span>
          <span>${state.lang === 'zh' ? `${pCount} 位在场人共享同一份备份` : `${pCount} attendees share 1 backup`}</span>
        </div>
      `;
    }
    if (dec.status === 'private' && pCount === 1) {
      return `
        <div class="sync-provenance is-private">
          <span class="sp-bars">${ICONS.lock} <span>${state.lang === 'zh' ? '个人本机随口备忘' : 'Personal solo memo'}</span></span>
          <span>${state.lang === 'zh' ? '默认仅本人私密留存，管理员不可见' : 'Private to you · invisible to admins'}</span>
        </div>
      `;
    }
    return '';
  }

  function renderInlineEditPanel(dec) {
    const v = dec.visual || {};
    const draft = state.editDraft || {
      title: pick(dec.title),
      factVal: v.kind === 'diff' ? pick(v.to) : v.kind === 'gauge' ? v.value : pick(v.headline),
      caption: pick(v.caption),
      tasks: dec.tasks.map((x) => ({
        id: x.id,
        done: x.done,
        text: pick(x.text),
        ownerId: x.ownerId || '',
        due: pick(x.due)
      }))
    };
    const factLabel = v.kind === 'diff'
      ? (state.lang === 'zh' ? '变更后结论值' : 'Updated value')
      : v.kind === 'gauge'
        ? (state.lang === 'zh' ? '阈值数值' : 'Threshold value')
        : (state.lang === 'zh' ? '选定结论项' : 'Headline');
    const tasks = draft.tasks;
    const enrolledMembers = state.members.filter((m) => m.status === 'enrolled');

    return `
      <div class="inline-edit-box" id="inline-edit-panel">
        <div class="ie-head">
          <span>${state.lang === 'zh' ? '在线澄清与修订（保存后自动记入修订日志）' : 'Edit & Clarify (writes to Revision Log)'}</span>
          <span style="font-weight:450;font-size:11px;color:var(--label-3);">${state.lang === 'zh' ? `同步给全部 ${dec.participants.length} 位参会人` : `Syncs to all ${dec.participants.length} attendees`}</span>
        </div>

        <label class="ie-field">
          <span>${state.lang === 'zh' ? '会议 / 决定标题' : 'Title'}</span>
          <input type="text" id="edit-title" value="${esc(draft.title)}">
        </label>

        ${dec.visual ? `
          <div class="ie-grid">
            <label class="ie-field">
              <span>${factLabel}</span>
              <input type="text" id="edit-fact-val" value="${esc(draft.factVal)}">
            </label>
            <label class="ie-field">
              <span>${state.lang === 'zh' ? '一句话背景说明' : 'Short rationale'}</span>
              <input type="text" id="edit-fact-caption" value="${esc(draft.caption)}">
            </label>
          </div>
        ` : ''}

        <div class="ie-field">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span>${state.lang === 'zh' ? '分工事项与负责人' : 'Action items & owners'}</span>
            <button type="button" class="btn btn-ghost btn-sm" style="height:20px;font-size:11px;color:var(--apple-blue);" id="btn-edit-add-task">+ ${state.lang === 'zh' ? '添加一条遗漏分工' : 'Add task'}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;" id="edit-task-rows">
            ${tasks.map((tk, idx) => `
              <div class="ie-task-row" data-edit-task-idx="${idx}">
                <input type="text" data-et-field="text" value="${esc(tk.text)}" placeholder="${state.lang === 'zh' ? '输入具体分工内容…' : 'Task description…'}">
                <select data-et-field="ownerId">
                  <option value="">${state.lang === 'zh' ? '待认领' : 'Unassigned'}</option>
                  ${enrolledMembers.map((m) => `<option value="${m.id}" ${tk.ownerId === m.id ? 'selected' : ''}>${esc(m.name.split(' ')[0])}</option>`).join('')}
                </select>
                <input type="text" data-et-field="due" value="${esc(tk.due)}" placeholder="${state.lang === 'zh' ? '截止时间' : 'Due'}">
                <button type="button" class="btn-icon" style="width:24px;height:24px;color:var(--label-3);" data-et-remove="${idx}" aria-label="Remove">${ICONS.close}</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="ie-actions">
          <span style="font-size:11px;color:var(--label-3);">${state.lang === 'zh' ? '所有修订自动留痕，原声仍保留供核对' : 'All edits logged; source audio intact'}</span>
          <div style="display:flex;gap:7px;">
            <button type="button" class="btn btn-default btn-sm" id="btn-cancel-edit">${t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-save-edit">${state.lang === 'zh' ? '保存并记入日志' : 'Save & log edit'}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSummaryColumn(dec) {
    const dev = deviceById(dec.deviceId);
    const myPart = dec.participants.find((p) => p.memberId === state.currentAccountId);
    const canDel = canPlayAudioAndTranscript(dec);
    const isEditing = state.editingNoteId === dec.id;
    const dotColorFor = (tg) => tg.startsWith('Linear') ? '#5856D6' : tg.startsWith('Notion') ? '#1D1D1F' : '#611F69';
    const logs = dec.editLogs || [];

    return `
      <div class="summary-pad">
        <article class="doc-sheet">
          ${renderMultiBarProvenanceHTML(dec)}

          ${isEditing ? renderInlineEditPanel(dec) : `
            <header>
              <div class="doc-byline">
                <span>${esc(pick(dec.dateFull))}</span>
                <span>·</span>
                <span>${esc(pick(dec.place))}</span>
                <span>·</span>
                <span>${esc(dec.duration)}</span>
                ${dec.projectTag ? `<span>·</span><span style="color:var(--apple-blue);font-weight:560;">#${esc(pick(dec.projectTag))}</span>` : ''}
                ${!dec.capturedBars || dec.capturedBars.length <= 1 ? (dev ? `<span>·</span><span style="display:inline-flex;align-items:center;gap:4px;"><i class="swatch sw-${dev.finish}"></i>${esc(pick(dev.name))}</span>` : '') : ''}
              </div>
              <h1 class="doc-title">${esc(pick(dec.title))}</h1>
            </header>

            ${renderVisualFactStrip(dec)}

            ${dec.status === 'pending' ? `
              <div class="draft-gate-bar">
                <div class="dgb-status">
                  ${dec.participants.map((p) => {
                    const m = memberById(p.memberId);
                    return `
                      <span class="participant-chip ${p.confirmed ? 'is-confirmed' : ''}">
                        ${renderAvatar(m, 'sm')}
                        <span>${esc(m ? m.name.split(' ')[0] : '?')} · ${p.confirmed ? (state.lang === 'zh' ? '已确认 ✓' : 'Confirmed ✓') : (state.lang === 'zh' ? '待澄清' : 'Pending')}</span>
                      </span>
                    `;
                  }).join('')}
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-default btn-sm" data-make-private="${dec.id}">${state.lang === 'zh' ? '仅存私密备份' : 'Keep private'}</button>
                  ${myPart && !myPart.confirmed ? `
                    <button type="button" class="btn btn-primary btn-sm" data-confirm-self="${dec.id}">${state.lang === 'zh' ? '确认并团队共享' : 'Publish to Team'}</button>
                  ` : `
                    <button type="button" class="btn btn-primary btn-sm" data-confirm-self="${dec.id}">${state.lang === 'zh' ? '立即团队共享' : 'Publish now'}</button>
                  `}
                </div>
              </div>
            ` : dec.status === 'private' ? `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 12px;border-radius:10px;background:rgba(88,86,214,0.06);box-shadow:inset 0 0 0 0.5px rgba(88,86,214,0.18);">
                <span style="font-size:12px;color:#4A48B8;display:inline-flex;align-items:center;gap:6px;font-weight:520;">
                  ${ICONS.lock}
                  ${state.lang === 'zh' ? '已存为私密备份 · 管理员不可见，不推送外部工具' : 'Saved privately · invisible to admins & tools'}
                </span>
                <button type="button" class="btn btn-default btn-sm" data-promote-shared="${dec.id}">${state.lang === 'zh' ? '转为团队共享' : 'Share with team'}</button>
              </div>
            ` : `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${dec.syncedTargets.map((tg) => `<span class="sync-tool-pill"><i class="sync-tool-dot" style="background:${dotColorFor(tg)};"></i>${esc(tg)}</span>`).join('')}
                </div>
                <button type="button" class="btn btn-tinted btn-sm" data-open-side-agent="${dec.id}">${state.lang === 'zh' ? '在右侧问 Agent →' : 'Ask Agent →'}</button>
              </div>
            `}

            <section class="doc-section">
              <div class="ds-label">
                <span>${state.lang === 'zh' ? '澄清后的分工事项' : 'Clarified Action Items'}</span>
                <span style="font-weight:450;">${dec.status === 'private'
                  ? (state.lang === 'zh' ? '仅挂入本人待办清单' : 'Personal action list only')
                  : (state.lang === 'zh' ? '同步至全员备份与待办清单' : 'Synced to attendees & Action Items')}</span>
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
                          <select class="btn btn-default btn-sm" style="height:23px;padding:0 6px;font-size:11px;border-color:rgba(255,159,10,0.45);color:var(--apple-amber-text);" data-assign-task="${dec.id}:${task.id}">
                            <option value="">${state.lang === 'zh' ? '待澄清负责人…' : 'Assign owner…'}</option>
                            ${state.members.filter((m) => m.status === 'enrolled').map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
                          </select>
                        ` : `
                          <span style="display:inline-flex;align-items:center;gap:4px;">${renderAvatar(owner, 'sm')}<span>${esc(owner.name.split(' ')[0])}</span></span>
                        `}
                        <span style="color:var(--label-3);font-family:var(--mono);font-size:10.5px;">${esc(pick(task.due))}</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>
          `}

          <!-- Immutable Revision & Clarification Audit Log -->
          <section class="doc-section">
            <div class="ds-label">
              <span>${state.lang === 'zh' ? '修订与澄清日志' : 'Revision & Clarification Log'}</span>
              <span style="font-weight:450;font-family:var(--mono);">${logs.length} ${state.lang === 'zh' ? '条留痕' : 'entries'}</span>
            </div>
            <div class="rev-log-list">
              ${logs.map((entry) => {
                const actor = entry.actorId ? memberById(entry.actorId) : null;
                return `
                  <div class="rev-log-item">
                    <span class="rev-dot ${actor ? '' : 'is-sys'}"></span>
                    <span class="rev-time">${esc(entry.time)}</span>
                    <div style="min-width:0;flex:1;">
                      ${actor ? `<span class="rev-actor">${esc(actor.name)}</span>` : ''}
                      <span>${esc(pick(entry))}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;border-top:0.5px solid var(--sep-soft);font-size:11.5px;color:var(--label-3);">
            <span style="display:inline-flex;align-items:center;gap:5px;">${ICONS.lock} ${state.lang === 'zh' ? `原始录音 ${retentionLabel()}，保留结论与修订日志` : `Raw audio ${retentionLabel()}; log retained`}</span>
            ${canDel ? `
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--apple-red);" data-delete-dec="${dec.id}">
                ${state.lang === 'zh' ? '丢弃并销毁' : 'Delete'}
              </button>
            ` : ''}
          </div>
        </article>
      </div>
    `;
  }

  function renderTranscriptColumn(dec) {
    const canPlay = canPlayAudioAndTranscript(dec);
    const partNames = dec.participants.map((p) => memberById(p.memberId)?.name.split(' ')[0]).filter(Boolean).join('、');

    if (!canPlay) {
      const firstPresent = dec.participants[0]?.memberId || 'leo';
      const firstName = memberById(firstPresent)?.name.split(' ')[0] || 'Leo';
      return `
        <div class="scroll-y">
          <div class="locked-pane-card locked-audio-line">
            <div class="locked-icon-circle">${ICONS.lock}</div>
            <strong style="font-size:13.5px;color:var(--label);">${state.lang === 'zh' ? '原声与逐字稿仅对在场成员开放' : 'Audio & transcript restricted to participants'}</strong>
            <p style="font-size:12px;color:var(--label-3);line-height:1.58;">
              ${isAdmin()
                ? (state.lang === 'zh'
                    ? `你未参与本场对话：即使作为空间管理员，也仅可查阅左侧已确认的文字结论，无权调取 ${partNames} 的原始录音与逐字稿。`
                    : `You were not present: even as Workspace Admin, raw audio & transcript remain locked to ${partNames}.`)
                : (state.lang === 'zh'
                    ? `你未参与本场对话：左侧团队文字结论对你公开，原声与逐字稿仅对当时在场的 ${partNames} 开放。`
                    : `You were not present in this huddle: summary text is shared, while audio is locked to ${partNames}.`)}
            </p>
            <button type="button" class="btn btn-default btn-sm" data-switch-present="${firstPresent}">
              ${state.lang === 'zh' ? `切到在场人 (${firstName}) 试听原声` : `Switch to ${firstName} to play`}
            </button>
          </div>
        </div>
      `;
    }

    const isPlaying = playingNoteId === dec.id;
    const spkColors = dec.participants.map((p) => memberById(p.memberId)?.color || '#007AFF');

    return `
      <!-- Top Audio Player + HiDock Speaker Talk-Time Breakdown -->
      <div class="player-dock">
        <div class="audio-strip">
          <button type="button" class="audio-play" data-play-note="${dec.id}" aria-label="Play audio">
            ${isPlaying ? ICONS.pause : ICONS.play}
          </button>
          <div class="audio-bars" id="qd-wave-${dec.id}" data-scrub-note="${dec.id}">
            ${Array.from({ length: 48 }, (_, i) => {
              const h = 24 + ((i * 37 + 15) % 72);
              const played = isPlaying ? (i / 48) <= quotePlayPct : (activeTurnIdx > 0 ? (i / 48) <= (dec.transcript[activeTurnIdx]?.sec || 0) / dec.durationSec : i < 10);
              const color = spkColors[Math.floor((i / 48) * spkColors.length)] || '#007AFF';
              return `<span class="${played ? 'is-played' : ''}" style="height:${h}%;background:${color};"></span>`;
            }).join('')}
          </div>
          <div class="audio-meta-col">
            <span class="audio-time" id="qd-time-${dec.id}">${isPlaying ? formatSec(Math.round(dec.durationSec * quotePlayPct)) : '00:00'} / ${esc(dec.duration)}</span>
            <button type="button" class="speed-pill" id="btn-speed">${state.playbackSpeed}x</button>
          </div>
        </div>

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
            ${dec.visitorDropped > 0 ? `<span class="tag tag-neutral" style="font-size:10.5px;">${state.lang === 'zh' ? `已过滤 ${dec.visitorDropped} 位访客` : `${dec.visitorDropped} filtered`}</span>` : ''}
            ${dec.pinLabel ? `
              <button type="button" class="audio-pin-chip" data-jump-pin="${dec.id}:${(dec.pinPct || 45) / 100}">
                <span>★ ${esc(pick(dec.pinLabel))}</span>
              </button>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- Click-to-Seek Full Timestamped Transcript -->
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
    const isolatedCnt = visibleNotesForCurrentUser().filter((d) => d.status !== 'synced').length;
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
            <span style="display:inline-flex;align-items:center;gap:5px;"><span class="led-dot is-ready"></span>${state.lang === 'zh' ? `已挂载 ${confirmedCnt} 条团队共享` : `${confirmedCnt} Team Shared`}</span>
            <span>${state.lang === 'zh' ? `严格隔离 ${isolatedCnt} 条私密 / 草稿` : `${isolatedCnt} private/drafts isolated`}</span>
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
        <div class="page-wrap">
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
                    ${dec.status === 'pending' ? `<span class="tag tag-amber">${state.lang === 'zh' ? '待澄清' : 'Draft'}</span>` : dec.status === 'private' ? `<span class="tag tag-purple">${ICONS.lock} ${state.lang === 'zh' ? '私密' : 'Private'}</span>` : ''}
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
        title: dev
          ? (state.lang === 'zh' ? '仅我本机（及公共会议室设备）可识别' : 'My own Mac & shared meeting rooms only')
          : (state.lang === 'zh' ? '仅公共会议室设备可识别（纯声纹席位）' : 'Shared meeting rooms only (voice seat)'),
        desc: dev
          ? (state.lang === 'zh'
              ? '与同事开小会时，同事个人电脑上的 Rutta Bar 遇到你的声音保持熄灯、不转写、不保存，也不参与多机去重合并。'
              : 'Colleagues’ personal Bars keep LEDs dark and drop your speech.')
          : (state.lang === 'zh'
              ? '未配备个人硬件时，仅在公共会议室 B 发言会被识别；同事个人电脑上的 Rutta Bar 保持熄灯、不转写。'
              : 'Without personal hardware, only Room B recognizes your voice; colleagues’ personal Bars stay dark.')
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

              <div>
                <div class="apple-section-label">
                  <span>${state.lang === 'zh' ? '最近声纹门禁与识别实况' : 'Recent Voiceprint Activity'}</span>
                  <span class="tag tag-green">${state.lang === 'zh' ? '端侧阈值 0.86' : 'Gate 0.86'}</span>
                </div>
                <div class="prop-group">
                  <div class="prop-row">
                    <span style="display:inline-flex;align-items:center;gap:7px;"><span class="led-dot is-ready"></span>${state.lang === 'zh' ? '今天 14:19 · Q4 项目对齐会' : 'Today 14:19 · Q4 Project Sync'}</span>
                    <span style="color:var(--label-2);font-weight:500;">${me.visibility === 'self' ? (state.lang === 'zh' ? '隔离模式 · 同事 Bar 已跳过' : 'Isolated · Colleague Bars skipped') : (state.lang === 'zh' ? '3 台 Bar 同频合并 · 已下发备份' : '3 Bars merged · Backup synced')}</span>
                  </div>
                  <div class="prop-row">
                    <span style="display:inline-flex;align-items:center;gap:7px;"><span class="led-dot is-off"></span>${state.lang === 'zh' ? '今天 12:05 · 未入库外部访客' : 'Today 12:05 · Unenrolled visitor'}</span>
                    <span style="color:var(--label-3);font-weight:480;">${state.lang === 'zh' ? '置信度 0.41 · 熄灯 0 留存' : 'Score 0.41 · 0 saved'}</span>
                  </div>
                  <div class="prop-row">
                    <span style="display:inline-flex;align-items:center;gap:7px;"><span class="led-dot is-ready"></span>${state.lang === 'zh' ? '今天 11:32 · 1v1 客户条款评估' : 'Today 11:32 · Private 1v1'}</span>
                    <span style="color:var(--label-2);font-weight:500;">${state.lang === 'zh' ? '已存私密备份 · 管理员不可见' : 'Private backup · Hidden from admin'}</span>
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
              ? '脱敏统计声明：空间概览仅统计「团队共享」会议效率与硬件门禁健康度，严禁查看员工私密备份，不记录任何成员的个人发言时长或排名。'
              : 'Privacy pledge: Overview aggregates Team Shared efficiency & gate health only—private backups and individual speaking rankings are never visible.'}</span>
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
      return `<span class="tag tag-neutral">${ICONS.lock} ${m.deviceId ? (state.lang === 'zh' ? '仅本机' : 'My Mac only') : (state.lang === 'zh' ? '仅会议室' : 'Rooms only')}</span>`;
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
              <div class="apple-section-label"><span>${state.lang === 'zh' ? '设备资产分配与硬件实况' : 'Asset Assignment & Hardware State'}</span></div>
              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '设备归属与转派' : 'Assigned owner'}</span>
                  <select class="btn btn-default btn-sm" style="height:26px;padding:0 8px;font-size:12px;" id="sel-dev-owner">
                    <option value="__shared__" ${selDev.kind === 'shared' ? 'selected' : ''}>${state.lang === 'zh' ? '公共会议室常驻' : 'Shared Meeting Room'}</option>
                    ${state.members.filter((m) => m.status !== 'paused').map((m) => `<option value="${m.id}" ${selDev.ownerId === m.id ? 'selected' : ''}>${esc(m.name)}（${esc(pick(m.role).split('·')[0].trim())}）</option>`).join('')}
                  </select>
                </div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '固件与供电' : 'Firmware & power'}</span><span>${selDev.firmware} · USB-C ${state.lang === 'zh' ? '无电池直连' : 'bus-powered'}</span></div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '物理静音滑键（仅只读）' : 'Physical mute (read-only)'}</span>
                  <span class="tag ${isMuted ? 'tag-orange' : 'tag-green'}">
                    ${ICONS.lock} ${isMuted ? (state.lang === 'zh' ? '机主已手动静音 · 远程不可控' : 'Manually muted · No remote override') : (state.lang === 'zh' ? '开启待机 · 硬件硬开关' : 'Open · Physical hardware switch')}
                  </span>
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
        state.editingNoteId = null;
        state.editDraftTasks = null;
        state.speakerFilterId = null;
        activeTurnIdx = 0;
        renderCurrentView();
      });
    });

    $('#btn-start-edit', root)?.addEventListener('click', () => {
      const dec = state.decisions.find((d) => d.id === state.selectedNoteId);
      if (!dec) return;
      const v = dec.visual || {};
      state.editingNoteId = dec.id;
      state.editDraft = {
        title: pick(dec.title),
        factVal: v.kind === 'diff' ? pick(v.to) : v.kind === 'gauge' ? v.value : pick(v.headline),
        caption: pick(v.caption),
        tasks: dec.tasks.map((tk) => ({
          id: tk.id,
          done: tk.done,
          text: pick(tk.text),
          ownerId: tk.ownerId || '',
          due: pick(tk.due)
        }))
      };
      renderCurrentView();
    });

    $('#btn-cancel-edit', root)?.addEventListener('click', () => {
      state.editingNoteId = null;
      state.editDraft = null;
      renderCurrentView();
    });

    const syncDraftFromDOM = () => {
      if (!state.editDraft) return;
      const titleEl = $('#edit-title', root);
      const valEl = $('#edit-fact-val', root);
      const capEl = $('#edit-fact-caption', root);
      if (titleEl) state.editDraft.title = titleEl.value;
      if (valEl) state.editDraft.factVal = valEl.value;
      if (capEl) state.editDraft.caption = capEl.value;
      $$('[data-edit-task-idx]', root).forEach((row) => {
        const idx = Number(row.dataset.editTaskIdx);
        if (!state.editDraft.tasks[idx]) return;
        state.editDraft.tasks[idx].text = $('[data-et-field="text"]', row)?.value || '';
        state.editDraft.tasks[idx].ownerId = $('[data-et-field="ownerId"]', row)?.value || '';
        state.editDraft.tasks[idx].due = $('[data-et-field="due"]', row)?.value || '';
      });
    };

    $('#btn-edit-add-task', root)?.addEventListener('click', () => {
      syncDraftFromDOM();
      if (!state.editDraft) return;
      state.editDraft.tasks.push({
        id: 't-' + Date.now(),
        done: false,
        text: '',
        ownerId: '',
        due: state.lang === 'zh' ? '本周五' : 'By Fri'
      });
      renderCurrentView();
      const rows = $$('#edit-task-rows [data-et-field="text"]');
      rows[rows.length - 1]?.focus();
    });

    $$('[data-et-remove]', root).forEach((b) => {
      b.addEventListener('click', () => {
        syncDraftFromDOM();
        const idx = Number(b.dataset.etRemove);
        if (state.editDraft) state.editDraft.tasks.splice(idx, 1);
        renderCurrentView();
      });
    });

    $('#btn-save-edit', root)?.addEventListener('click', () => {
      const dec = state.decisions.find((d) => d.id === state.editingNoteId);
      if (!dec || !state.editDraft) return;
      syncDraftFromDOM();

      const changesZh = [];
      const changesEn = [];

      const newTitle = state.editDraft.title.trim();
      const oldTitle = pick(dec.title);
      if (newTitle && newTitle !== oldTitle) {
        dec.title[state.lang] = newTitle;
        dec.shortTitle[state.lang] = newTitle.length > 18 ? newTitle.slice(0, 18) + '…' : newTitle;
        changesZh.push(`标题更新为「${newTitle}」`);
        changesEn.push(`updated title to "${newTitle}"`);
      }

      if (dec.visual) {
        const newVal = state.editDraft.factVal.trim();
        const newCap = state.editDraft.caption.trim();
        if (dec.visual.kind === 'diff' && newVal && newVal !== pick(dec.visual.to)) {
          const prevVal = pick(dec.visual.to);
          dec.visual.to[state.lang] = newVal;
          changesZh.push(`结论值由「${prevVal}」修订为「${newVal}」`);
          changesEn.push(`changed key value "${prevVal}" → "${newVal}"`);
        } else if (dec.visual.kind === 'gauge' && newVal && newVal !== dec.visual.value) {
          const prevVal = dec.visual.value;
          dec.visual.value = newVal;
          const num = parseFloat(newVal);
          if (!Number.isNaN(num) && num > 0 && num <= 1) dec.visual.pct = Math.round(num * 100);
          changesZh.push(`阈值由「${prevVal}」修订为「${newVal}」`);
          changesEn.push(`changed threshold ${prevVal} → ${newVal}`);
        } else if (dec.visual.kind === 'hardware' && newVal && newVal !== pick(dec.visual.headline)) {
          const prevVal = pick(dec.visual.headline);
          dec.visual.headline[state.lang] = newVal;
          changesZh.push(`选定项由「${prevVal}」修订为「${newVal}」`);
          changesEn.push(`changed selection "${prevVal}" → "${newVal}"`);
        }
        if (newCap && newCap !== pick(dec.visual.caption)) {
          dec.visual.caption[state.lang] = newCap;
          changesZh.push('更新背景说明');
          changesEn.push('updated rationale');
        }
      }

      const nextTasks = (state.editDraft.tasks || []).filter((x) => x.text.trim().length > 0);
      const oldMap = new Map(dec.tasks.map((tk) => [tk.id, tk]));
      let addedCnt = 0;
      let updatedTasks = 0;
      nextTasks.forEach((nt) => {
        const prev = oldMap.get(nt.id);
        if (!prev) {
          addedCnt += 1;
        } else if (pick(prev.text) !== nt.text.trim() || (prev.ownerId || '') !== nt.ownerId || pick(prev.due) !== nt.due.trim()) {
          updatedTasks += 1;
        }
      });
      const removedCnt = Math.max(0, dec.tasks.length - nextTasks.filter((nt) => oldMap.has(nt.id)).length);
      if (addedCnt > 0) {
        changesZh.push(`新增 ${addedCnt} 项分工`);
        changesEn.push(`added ${addedCnt} task(s)`);
      }
      if (updatedTasks > 0) {
        changesZh.push(`澄清修订 ${updatedTasks} 项分工/负责人`);
        changesEn.push(`updated ${updatedTasks} task(s)/owner(s)`);
      }
      if (removedCnt > 0) {
        changesZh.push(`移除 ${removedCnt} 项分工`);
        changesEn.push(`removed ${removedCnt} task(s)`);
      }

      dec.tasks = nextTasks.map((nt) => {
        const prev = oldMap.get(nt.id);
        return {
          id: nt.id,
          done: nt.done,
          text: prev ? { ...prev.text, [state.lang]: nt.text.trim() } : { zh: nt.text.trim(), en: nt.text.trim() },
          ownerId: nt.ownerId || null,
          due: prev ? { ...prev.due, [state.lang]: nt.due.trim() } : { zh: nt.due.trim() || '待定', en: nt.due.trim() || 'TBD' }
        };
      });

      if (changesZh.length > 0) {
        appendEditLog(
          dec,
          state.currentAccountId,
          `修订：${changesZh.join('；')}（已同步至全部 ${dec.participants.length} 位参会人备份）`,
          `Edited: ${changesEn.join('; ')} (synced to all ${dec.participants.length} attendees)`
        );
        showToast(state.lang === 'zh'
          ? `已保存修订并同步至 ${dec.participants.length} 人备份（已写入修订日志）`
          : `Saved & logged revision for all ${dec.participants.length} attendees`);
      }

      state.editingNoteId = null;
      state.editDraft = null;
      renderAll();
    });

    $$('[data-make-private]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const dec = state.decisions.find((d) => d.id === b.dataset.makePrivate);
        if (!dec) return;
        dec.status = 'private';
        dec.syncedTargets = [];
        appendEditLog(
          dec,
          state.currentAccountId,
          `设为「私密备份」（仅在场 ${dec.participants.length} 人留存，不进入团队共享库与外部工具）`,
          `Saved as Private Backup (${dec.participants.length} participants only; hidden from Team Shared)`
        );
        showToast(state.lang === 'zh' ? '已存为私密备份（仅在场人可见）' : 'Saved as Private Backup');
        renderAll();
      });
    });

    $$('[data-promote-shared]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const dec = state.decisions.find((d) => d.id === b.dataset.promoteShared);
        if (!dec) return;
        dec.status = 'synced';
        dec.participants.forEach((p) => { p.confirmed = true; });
        if (!dec.syncedTargets || dec.syncedTargets.length === 0) {
          dec.syncedTargets = ['Linear', 'Notion · 团队共享'];
        }
        appendEditLog(
          dec,
          state.currentAccountId,
          '由「私密备份」转为「团队共享」，已同步至团队记忆与关联工具（原声仍仅限在场人可听）',
          'Promoted from Private Backup to Team Shared (audio remains restricted to participants)'
        );
        showToast(state.lang === 'zh' ? '已转为团队共享并记入修订日志' : 'Promoted to Team Shared & logged');
        renderAll();
      });
    });

    $$('[data-right-mode]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.rightPaneMode = b.dataset.rightMode;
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
        state.rightPaneMode = 'agent';
        renderAll();
      });
    });

    $('#btn-nudge-peer', root)?.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? '已向对方发送待确认提醒' : 'Reminder sent');
    });

    $$('[data-open-side-agent]', root).forEach((b) => {
      b.addEventListener('click', () => {
        buildAgentDraft(b.dataset.openSideAgent === 'dec-silver' ? 'linear-task' : 'client-email');
        state.rightPaneMode = 'agent';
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
        if (dec && task) {
          task.done = !task.done;
          appendEditLog(
            dec,
            state.currentAccountId,
            `${task.done ? '标记完成' : '重新打开'}分工「${pick(task.text)}」`,
            `${task.done ? 'Completed' : 'Reopened'} task "${pick(task.text)}"`
          );
          renderAll();
        }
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
          appendEditLog(
            dec,
            state.currentAccountId,
            `澄清分工：将「${pick(task.text)}」指派给 ${m.name}（已同步至全部 ${dec.participants.length} 位参会人备份）`,
            `Clarified owner: assigned "${pick(task.text)}" to ${m.name} (synced to all ${dec.participants.length} attendees)`
          );
          showToast(state.lang === 'zh' ? `已指派给 ${m.name} 并记入修订日志` : `Assigned to ${m.name} & logged`);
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
    $('#sel-dev-owner', root)?.addEventListener('change', (e) => {
      const dev = deviceById(state.selectedDeviceId);
      if (!dev) return;
      const val = e.target.value;
      // Unbind previous owner
      if (dev.ownerId) {
        const prevOwner = memberById(dev.ownerId);
        if (prevOwner && prevOwner.deviceId === dev.id) prevOwner.deviceId = null;
      }
      if (val === '__shared__') {
        dev.kind = 'shared';
        dev.ownerId = null;
        dev.name = { zh: '公共会议室 · Mac mini', en: 'Shared Meeting Room' };
        showToast(state.lang === 'zh' ? `已将${finishLabel(dev.finish)} Bar 设为公共会议室设备` : `Set ${finishLabel(dev.finish)} Bar as shared room hardware`);
      } else {
        const nextOwner = memberById(val);
        if (nextOwner) {
          // If new owner already had a different Bar, unbind that Bar too
          if (nextOwner.deviceId && nextOwner.deviceId !== dev.id) {
            const oldBar = deviceById(nextOwner.deviceId);
            if (oldBar) {
              oldBar.kind = 'shared';
              oldBar.ownerId = null;
              oldBar.name = { zh: '公共会议室 · 备用 Bar', en: 'Shared Room · Spare Bar' };
            }
          }
          nextOwner.deviceId = dev.id;
          dev.kind = 'personal';
          dev.ownerId = nextOwner.id;
          const shortName = nextOwner.name.split(' ')[0];
          dev.name = { zh: `${shortName} 的 MacBook Air`, en: `${shortName}’s MacBook Air` };
          showToast(state.lang === 'zh' ? `已将${finishLabel(dev.finish)} Bar 转派给 ${nextOwner.name}` : `Reassigned ${finishLabel(dev.finish)} Bar to ${nextOwner.name}`);
        }
      }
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
      appendEditLog(
        dec,
        memberId,
        `确认澄清无误并归档至「团队共享」，已同步全部 ${dec.participants.length} 位参会人备份及 Linear / Notion / Slack`,
        `Confirmed & published to Team Shared (synced to all ${dec.participants.length} attendees & tools)`
      );
      showToast(state.lang === 'zh' ? '已确认归档至团队共享，并同步至 Linear / Notion / Slack' : 'Published to Team Shared & synced');
    } else {
      appendEditLog(
        dec,
        memberId,
        '已核对本人分工并确认，等待其他在场成员确认后归档团队共享',
        'Confirmed personal review; waiting for remaining participants'
      );
      showToast(state.lang === 'zh' ? '已记录你的确认，等待其他在场成员确认' : 'Confirmed—waiting for peers');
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
      if (removed.deviceId) {
        const dev = deviceById(removed.deviceId);
        if (dev) {
          dev.ownerId = null;
          dev.kind = 'shared';
          dev.name = { zh: '公共会议室 · 待分配 Bar', en: 'Unassigned · Shared Bar' };
        }
      }
      if (state.selectedMemberId === removed.id) state.selectedMemberId = state.members[0]?.id || null;
      showToast(state.lang === 'zh' ? `已移除 ${removed.name} 并解绑名下硬件` : `Removed ${removed.name}`);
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
      state.noteFilter = 'all';
      state.rightPaneMode = 'transcript';
      switchAccount('leo', 'notes');
      showDraftBanner('dec-launch');
    } else if (shot === 'scenePeerBlock') {
      state.selectedNoteId = 'dec-1v1';
      state.noteFilter = 'private';
      switchAccount('leo', 'notes');
    } else if (shot === 'sceneC') {
      state.selectedNoteId = 'dec-silver';
      state.rightPaneMode = 'transcript';
      switchAccount('maya', 'notes');
      startPlayback('dec-silver', 0.14);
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
      state.rightPaneMode = 'agent';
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
