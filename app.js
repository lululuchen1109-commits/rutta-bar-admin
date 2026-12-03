/* Rutta for Mac (R1 Edition) · Aligned with official bar.rutta.io, /product/r1 & /waitlist/r1
 * 2 Core Scenarios (Multi-R1 Project Sync + Private Backup)
 * Editable Anytime + Immutable Revision Log · Local Mac Audio · Team Voice Assets · Agent Handoff
 */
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
      state.activeTab = 'capture';
      state.selectedNoteId = 'dec-launch';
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
  let editClockMin = 26;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const t = (key) => (window.RUTTA_I18N[state.lang] && window.RUTTA_I18N[state.lang][key]) || key;
  const pick = (obj) => (typeof obj === 'string' ? obj : (obj && (obj[state.lang] || obj.zh)) || '');

  const ICONS = {
    capture: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="2.4" y="2.2" width="11.2" height="11.6" rx="2.2"/><path d="M5.2 5.7h5.6M5.2 8.2h5.6M5.2 10.7h3.4"/></svg>',
    knowledge: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.2A1.7 1.7 0 014.2 2.5h9.3v11H4.2a1.7 1.7 0 01-1.7-1.7V4.2z"/><path d="M2.5 11.4c0-.9.7-1.6 1.7-1.6h9.3"/><path d="M6 5.8h4.6"/></svg>',
    tasks: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.6"/><path d="M5.6 8.1l1.6 1.6 3.3-3.4"/></svg>',
    r1: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="5.1" width="12.4" height="5.8" rx="2.1"/><circle cx="5" cy="8" r="0.95" fill="currentColor" stroke="none"/><path d="M8.6 8h3"/></svg>',
    chart: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.4 12.8V8.4M8 12.8V3.8M12.6 12.8V6.2"/></svg>',
    users: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><circle cx="6.2" cy="5.5" r="2.3"/><path d="M2.3 13c.7-2 2.1-3 3.9-3s3.2 1 3.9 3"/><circle cx="11.4" cy="6" r="1.7"/><path d="M11.6 10.2c1.2.2 2.1 1 2.6 2.5"/></svg>',
    devices: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.8" width="11.6" height="7.6" rx="1.6"/><path d="M1.4 12.6h13.2"/></svg>',
    sliders: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M2.5 4.4h11M2.5 8h11M2.5 11.6h11"/><circle cx="5.5" cy="4.4" r="1.4" fill="currentColor" stroke="none"/><circle cx="10.4" cy="8" r="1.4" fill="currentColor" stroke="none"/><circle cx="6.8" cy="11.6" r="1.4" fill="currentColor" stroke="none"/></svg>',
    spark: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 2l1.4 4.1L13.5 7.5 9.4 8.9 8 13 6.6 8.9 2.5 7.5 6.6 6.1 8 2z"/></svg>',
    search: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.4"/><path d="M10.4 10.4L13.6 13.6" stroke-linecap="round"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.3" width="8" height="5.5" rx="1.4"/><path d="M4.8 6.3V4.6a2.2 2.2 0 014.4 0v1.7"/></svg>',
    shield: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2l4.8 1.9v3.6c0 3.1-2 5.4-4.8 6.3-2.8-.9-4.8-3.2-4.8-6.3V4.1L8 2.2z"/><path d="M5.9 8.1l1.4 1.4 2.9-3"/></svg>',
    play: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M3.4 2.2l6.6 3.8-6.6 3.8V2.2z"/></svg>',
    pause: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><rect x="2.6" y="2.2" width="2.3" height="7.6" rx="0.6"/><rect x="7.1" y="2.2" width="2.3" height="7.6" rx="0.6"/></svg>',
    edit: '<svg width="12.5" height="12.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M10.8 2.8l2.4 2.4-7.4 7.4-3 .6.6-3 7.4-7.4z"/></svg>',
    close: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    plus: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>'
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function nextEditTime() {
    const label = `14:${String(editClockMin).padStart(2, '0')}`;
    editClockMin = editClockMin < 59 ? editClockMin + 1 : 26;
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
      '24h': state.lang === 'zh' ? '本机缓存 24h 后自动抹除' : 'Local cache auto-purges in 24h',
      '7d': state.lang === 'zh' ? '本机缓存 7 天后自动抹除' : 'Local cache auto-purges in 7d',
      '30d': state.lang === 'zh' ? '本机缓存 30 天后自动抹除' : 'Local cache auto-purges in 30d',
      'text-only': state.lang === 'zh' ? '仅保留文字（本机不存原声）' : 'Text-only (no local raw audio)'
    };
    return map[state.localAudioCache] || map['7d'];
  }

  function selfVisShort(member) {
    return member?.deviceId ? t('visSelf') : t('visRoomOnly');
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
      osc.frequency.setValueAtTime(isMute ? 280 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(isMute ? 100 : 170, now + 0.024);
      gain.gain.setValueAtTime(0.05, now);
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
    return {
      silver: t('finishSilver'),
      sky: t('finishSky'),
      starlight: t('finishStarlight'),
      midnight: t('finishMidnight')
    }[f] || f;
  }

  function mountedPhoto(finish) {
    return {
      silver: 'assets/openside-silver.webp',
      midnight: 'assets/openside-midnight.webp',
      sky: 'assets/openside-sky.webp',
      starlight: 'assets/openside-starlight.webp'
    }[finish] || 'assets/openside-silver.webp';
  }

  function studioStatePhoto(devState) {
    if (devState === 'muted') return 'assets/switch-photo-mute.webp';
    if (devState === 'working') return 'assets/switch-photo-input.webp';
    return 'assets/switch-photo-ready.webp';
  }

  function r1StateMeta(devState) {
    if (devState === 'muted') {
      return {
        ledClass: 'is-muted',
        zh: '已静音 · 机械橙标',
        en: 'Muted · Orange Flag',
        shortZh: '已静音',
        shortEn: 'Muted',
        tagClass: 'tag-orange'
      };
    }
    if (devState === 'working') {
      return {
        ledClass: 'is-speaking',
        zh: '工作中 · 暖琥珀',
        en: 'Working · Warm Amber',
        shortZh: '工作中',
        shortEn: 'Working',
        tagClass: 'tag-amber'
      };
    }
    if (devState === 'lid_closed') {
      return {
        ledClass: 'is-ready',
        zh: '合盖低功耗待机',
        en: 'Lid-closed standby',
        shortZh: '合盖待机',
        shortEn: 'Standby',
        tagClass: 'tag-teal'
      };
    }
    return {
      ledClass: 'is-ready',
      zh: '就绪 · 呼吸绿灯',
      en: 'Ready · Breathing Green',
      shortZh: '就绪',
      shortEn: 'Ready',
      tagClass: 'tag-green'
    };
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
    if (!stack) return;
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
    }, actionLabel ? 3800 : 2400);
  }

  /* ---------- Strict Permission & Privacy Boundaries ---------- */
  function visibleNotesForCurrentUser() {
    // STRICT 3-STATE PRIVACY:
    // 'synced' (Team Voice Assets) visible to all teammates (raw audio still locked to participants).
    // 'pending' (Draft) & 'private' (Private Backup) visible ONLY to present participants — invisible to Admins!
    return state.decisions.filter((d) => {
      if (d.status === 'synced') return true;
      return d.participants.some((p) => p.memberId === state.currentAccountId);
    });
  }

  function voiceAssetNotes() {
    return state.decisions.filter((d) => d.status === 'synced');
  }

  function canPlayAudioAndTranscript(dec) {
    // STRICT HARDWARE/PRIVACY RULE: Even Admin (Maya) CANNOT unlock raw audio/transcript if not present!
    return dec.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function canEditDecision(dec) {
    return dec.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function setDevicePhysicalState(dev, newState) {
    if (!dev) return;
    const wasMuted = dev.state === 'muted';
    dev.state = newState;
    if (myDevice()?.id === dev.id) {
      state.r1PreviewState = newState === 'muted' ? 'muted' : newState === 'working' ? 'working' : 'ready';
    }
    playSwitchClick(newState === 'muted' || (!wasMuted && newState === 'muted'));
    renderAll();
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
    const dev = m?.deviceId ? deviceById(m.deviceId) : null;
    state.r1PreviewState = dev ? (dev.state === 'muted' ? 'muted' : dev.state === 'working' ? 'working' : 'ready') : 'ready';

    if (preferredTab) {
      state.activeTab = preferredTab;
    } else if (!m?.isAdmin && ['overview', 'members', 'devices', 'workspace'].includes(state.activeTab)) {
      state.activeTab = 'capture';
    }

    const vis = visibleNotesForCurrentUser();
    if (!vis.some((d) => d.id === state.selectedNoteId)) {
      state.selectedNoteId = vis[0]?.id || null;
    }
    renderAll();
  }

  /* =====================================================================
   * LIVE R1 HARDWARE CAPSULE & QUICK CONTROL POPOVER
   * ===================================================================== */
  function renderHardwareCapsuleHTML() {
    const me = signedInMember();
    const dev = myDevice();

    if (!dev) {
      return `
        <button type="button" class="hw-live-pill" id="hw-quick-btn">
          <span class="led-dot is-off"></span>
          <span>${state.lang === 'zh' ? '纯声纹席位 · ' : 'Voice seat · '}${me.visibility === 'team' ? t('visTeam') : me.visibility === 'self' ? selfVisShort(me) : t('visPause')}</span>
        </button>
      `;
    }

    const meta = r1StateMeta(dev.state);
    const isMuted = dev.state === 'muted';
    return `
      <button type="button" class="hw-live-pill ${isMuted ? 'is-muted' : ''}" id="hw-quick-btn" title="${state.lang === 'zh' ? '打开 Rutta Bar R1 状态与拾音控制' : 'Open Rutta Bar R1 quick controls'}">
        <span class="led-dot ${me.visibility === 'pause30' && !isMuted ? 'is-off' : meta.ledClass}"></span>
        <span>${finishLabel(dev.finish)} R1</span>
        <span class="micro-vu" data-micro-vu>
          <span style="height:4px"></span><span style="height:8px"></span><span style="height:10px"></span><span style="height:6px"></span><span style="height:4px"></span>
        </span>
        <span style="font-size:11px;color:${isMuted ? '#C2410C' : 'var(--label-3)'};">${state.lang === 'zh' ? meta.shortZh : meta.shortEn}</span>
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
        <img class="mp-thumb" style="object-fit:contain;background:#EAECEF;padding:3px;" src="${dev ? studioStatePhoto(dev.state) : 'assets/switch-photo-ready.webp'}" alt="">
        <div style="min-width:0;flex:1;">
          <div class="mp-title">${dev ? esc(pick(dev.name)) : (state.lang === 'zh' ? '纯声纹席位（无个人 R1）' : 'Voiceprint-only seat')}</div>
          <div class="mp-sub">${dev ? `Rutta Bar R1 · ${finishLabel(dev.finish)} · ${dev.firmware}` : (state.lang === 'zh' ? '可在公共会议室与同事 R1 识别' : 'Works in rooms & team R1s')}</div>
        </div>
      </div>

      ${dev ? `
        <div>
          <div class="mp-label">${state.lang === 'zh' ? 'R1 三态灯语与物理静音滑键' : 'R1 3-State LED & Mechanical Mute'}</div>
          <div class="apple-seg" style="width:100%;">
            <button type="button" class="apple-seg-btn ${dev.state === 'online' || dev.state === 'lid_closed' ? 'is-active' : ''}" data-hqp-state="online">${state.lang === 'zh' ? '就绪绿灯' : 'Ready'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'working' ? 'is-active' : ''}" data-hqp-state="working">${state.lang === 'zh' ? '工作中' : 'Working'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'muted' ? 'is-active' : ''}" data-hqp-state="muted">${state.lang === 'zh' ? '静音橙标' : 'Muted'}</button>
          </div>
        </div>

        <div class="db-meter-card">
          <div class="db-top">
            <span>${state.lang === 'zh' ? '双孔 15.7 mm 拾音电平' : 'Dual-Mic 15.7 mm Input'}</span>
            <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? (state.lang === 'zh' ? '-∞ dB · 硬件断电' : '-∞ dB · Hardware off') : (state.lang === 'zh' ? '-24 dB · 本机处理' : '-24 dB · Local')}</span>
          </div>
          <div class="db-segs" data-db-segs>
            ${Array.from({ length: 22 }, (_, i) => `<span class="${i >= 18 ? 'is-peak' : i >= 14 ? 'is-warm' : ''}"></span>`).join('')}
          </div>
          <div class="db-scale"><span>-60</span><span>-36</span><span>-18</span><span>-6</span><span>0 dB</span></div>
        </div>

        <div>
          <div class="mp-label">${state.lang === 'zh' ? '环境降噪档位（抑制键盘声）' : 'Noise Cancellation'}</div>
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

      <div style="display:flex;align-items:center;justify-content:space-between;padding-top:4px;border-top:0.5px solid var(--sep);">
        <span style="font-size:11px;color:var(--label-3);">${state.lang === 'zh' ? '原始录音留在本机 Mac' : 'Raw audio stays on Mac'}</span>
        <button type="button" class="btn btn-tinted btn-sm" id="hqp-open-r1">${state.lang === 'zh' ? '管理我的 R1 →' : 'Open My R1 →'}</button>
      </div>
    `;

    $$('[data-hqp-state]', pop).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!dev) return;
        setDevicePhysicalState(dev, btn.dataset.hqpState);
        renderHardwarePopover();
      });
    });

    $$('[data-hqp-nc]', pop).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.noiseCancel = btn.dataset.hqpNc;
        renderHardwarePopover();
        if (state.activeTab === 'my-r1') renderView();
        showToast(state.lang === 'zh' ? `降噪档位已切至：${ncMap[state.noiseCancel]}` : `Noise cancel: ${ncMap[state.noiseCancel]}`);
      });
    });

    $$('[data-hqp-vis]', pop).forEach((btn) => {
      btn.addEventListener('click', () => {
        me.visibility = btn.dataset.hqpVis;
        renderAll();
        renderHardwarePopover();
        showToast(state.lang === 'zh' ? '已更新本机声纹识别范围' : 'Voiceprint scope updated');
      });
    });

    $('#hqp-open-r1', pop)?.addEventListener('click', () => {
      pop.hidden = true;
      state.activeTab = 'my-r1';
      renderAll();
    });
  }

  function wireHardwareCapsule(root) {
    const btn = $('#hw-quick-btn', root);
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('#hw-quick-popover');
      const open = pop.hidden;
      $('#menubar-popover').hidden = true;
      $('#account-menu').hidden = true;
      pop.hidden = !open;
      if (open) renderHardwarePopover();
    });
  }

  /* =====================================================================
   * GLOBAL CHROME: SIDEBAR, MACOS MENU BAR & ACCOUNT SWITCHER
   * ===================================================================== */
  function syncChrome() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.body.classList.toggle('has-menubar', state.showMenubar);
    document.body.classList.toggle('clean-shot', state.cleanShot);
    $('#macos-menubar').hidden = !state.showMenubar;
    $('#desktop-stage').classList.toggle('is-zoomed', state.windowZoomed);

    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('.lang-link').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === state.lang));

    const me = signedInMember();
    const dev = myDevice();
    const visNotes = visibleNotesForCurrentUser();
    const pendingCount = visNotes.filter((d) => d.status === 'pending').length;
    const assetsCount = voiceAssetNotes().length;
    const openTaskCount = visNotes.reduce((sum, d) => sum + d.tasks.filter((x) => !x.done).length, 0);
    const enrolledCount = state.members.filter((m) => m.status === 'enrolled').length;
    const onlineBars = state.devices.filter((d) => d.state !== 'muted').length;

    $('#sb-ws-sub').textContent = state.lang === 'zh'
      ? `${state.members.length} 人团队空间 · ${onlineBars} 台 R1 在线`
      : `${state.members.length}-person team · ${onlineBars} R1 online`;

    // Profile bottom card
    $('#sb-acc-avatar').innerHTML = renderAvatar(me, 'md');
    $('#sb-acc-name').textContent = me.name;
    const devTag = dev ? `${finishLabel(dev.finish)} R1` : t('finishNone');
    $('#sb-acc-role').textContent = `${pick(me.role).split('·')[0].trim()} · ${devTag}`;

    // Account switcher dropdown
    const demoAccounts = ['leo', 'maya', 'chloe'].map(memberById).filter(Boolean);
    $('#account-menu-items').innerHTML = demoAccounts.map((acc) => {
      const ad = acc.deviceId ? deviceById(acc.deviceId) : null;
      const roleDesc = acc.isAdmin
        ? (state.lang === 'zh' ? '项目负责人 + 空间管理员' : 'Project Lead + Admin')
        : (ad ? (state.lang === 'zh' ? `成员 · ${finishLabel(ad.finish)} R1` : `Member · ${finishLabel(ad.finish)} R1`) : (state.lang === 'zh' ? '成员 · 纯声纹席位（无个人 R1）' : 'Member · Voice seat only'));
      return `
        <button type="button" class="acc-option ${acc.id === state.currentAccountId ? 'is-current' : ''}" data-switch-acc="${acc.id}">
          ${renderAvatar(acc, 'md')}
          <span class="acc-opt-meta">
            <span>${esc(acc.name)}</span>
            <small>${esc(roleDesc)}</small>
          </span>
          ${acc.id === state.currentAccountId ? '<span class="acc-check">✓</span>' : ''}
        </button>
      `;
    }).join('');
    $$('[data-switch-acc]').forEach((b) => b.addEventListener('click', () => switchAccount(b.dataset.switchAcc)));

    // Sidebar Navigation (Clean elevated white pill active items, monochrome -> Rutta Teal icons)
    const r1StatusShort = dev
      ? (state.lang === 'zh' ? r1StateMeta(dev.state).shortZh : r1StateMeta(dev.state).shortEn)
      : (me.visibility === 'self' ? selfVisShort(me) : (state.lang === 'zh' ? '声纹' : 'Voice'));

    const workItems = [
      { id: 'capture', icon: ICONS.capture, label: t('navCapture'), count: pendingCount || null, unread: pendingCount > 0 },
      { id: 'knowledge', icon: ICONS.knowledge, label: t('navKnowledge'), count: assetsCount },
      { id: 'tasks', icon: ICONS.tasks, label: t('navTasks'), count: openTaskCount || null },
      { id: 'my-r1', icon: ICONS.r1, label: t('navMyR1'), count: r1StatusShort }
    ];

    const adminItems = [
      { id: 'overview', icon: ICONS.chart, label: t('navOverview') },
      { id: 'members', icon: ICONS.users, label: t('navMembers'), count: enrolledCount },
      { id: 'devices', icon: ICONS.devices, label: t('navDevices'), count: `${onlineBars}/${state.devices.length}` },
      { id: 'workspace', icon: ICONS.sliders, label: t('navWorkspace') }
    ];

    const renderNavList = (items) => items.map((it) => `
      <button type="button" class="sb-item ${state.activeTab === it.id ? 'is-active' : ''}" data-tab="${it.id}">
        <span class="sb-icon">${it.icon}</span>
        <span>${esc(it.label)}</span>
        ${it.count !== undefined && it.count !== null ? `<span class="sb-count ${it.unread ? 'is-unread' : ''}">${esc(it.count)}</span>` : ''}
      </button>
    `).join('');

    $('#rail-nav').innerHTML = `
      <div class="sb-group-title">${esc(t('grpWork'))}</div>
      ${renderNavList(workItems)}
      ${isAdmin() ? `<div class="sb-group-title">${esc(t('grpAdmin'))}</div>${renderNavList(adminItems)}` : ''}
    `;

    $$('[data-tab]', $('#rail-nav')).forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPlayback();
        state.activeTab = btn.dataset.tab;
        state.editingNoteId = null;
        state.editDraft = null;
        $('#hw-quick-popover').hidden = true;
        renderAll();
      });
    });

    // macOS Menu Bar Status Sync
    const mbDot = $('#mb-status-dot');
    const mbLabel = $('#mb-status-label');
    if (!dev) {
      mbDot.className = 'led-dot is-off';
      mbLabel.textContent = state.lang === 'zh' ? '纯声纹席位 · 已就绪' : 'Voice seat · Ready';
    } else {
      const meta = r1StateMeta(dev.state);
      mbDot.className = `led-dot ${me.visibility === 'pause30' && dev.state !== 'muted' ? 'is-off' : meta.ledClass}`;
      mbLabel.textContent = state.lang === 'zh' ? meta.zh : meta.en;
    }

    // Menu Bar Popover content
    const mpHeader = $('#mp-header');
    if (mpHeader) {
      mpHeader.innerHTML = `
        <img class="mp-thumb" style="object-fit:contain;background:#EAECEF;padding:3px;" src="${dev ? studioStatePhoto(dev.state) : 'assets/switch-photo-ready.webp'}" alt="">
        <div style="min-width:0;flex:1;">
          <div class="mp-title">${esc(me.name)} · ${dev ? `${finishLabel(dev.finish)} R1` : t('finishNone')}</div>
          <div class="mp-sub">${dev ? (state.lang === 'zh' ? r1StateMeta(dev.state).zh : r1StateMeta(dev.state).en) : (state.lang === 'zh' ? '原声仅在采集端本机 Mac 处理' : 'Audio processed locally on Mac')}</div>
        </div>
      `;
    }

    const visSelfBtn = $('[data-set-vis="self"]', $('#mbp-vis-grid'));
    if (visSelfBtn) visSelfBtn.textContent = selfVisShort(me);
    $$('[data-set-vis]', $('#mbp-vis-grid')).forEach((b) => {
      b.classList.toggle('is-active', b.dataset.setVis === me.visibility);
    });
    const mbpMuteBtn = $('#mbp-toggle-mute');
    if (mbpMuteBtn) {
      mbpMuteBtn.disabled = !dev;
      mbpMuteBtn.textContent = dev?.state === 'muted'
        ? (state.lang === 'zh' ? '取消静音' : 'Unmute R1')
        : t('mbpMuteBtn');
    }
  }

  /* =====================================================================
   * AUDIO WAVEFORM PLAYBACK HELPERS
   * ===================================================================== */
  function stopPlayback() {
    if (quotePlayTimer) {
      clearInterval(quotePlayTimer);
      quotePlayTimer = null;
    }
    playingNoteId = null;
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function updatePlaybackDOM(dec) {
    const barsWrap = $('#audio-bars');
    if (!barsWrap) return;
    const bars = $$('span', barsWrap);
    const lit = Math.round((quotePlayPct / 100) * bars.length);
    bars.forEach((b, i) => b.classList.toggle('is-played', i < lit));

    const elapsedSec = Math.round((quotePlayPct / 100) * (dec.durationSec || 240));
    const timeEl = $('#audio-time-label');
    if (timeEl) timeEl.textContent = `${formatSec(elapsedSec)} / ${dec.duration}`;

    const playBtn = $('#btn-audio-play');
    if (playBtn) playBtn.innerHTML = playingNoteId === dec.id ? ICONS.pause : ICONS.play;

    // Highlight active transcript turn
    let idx = 0;
    (dec.transcript || []).forEach((tr, i) => {
      if (elapsedSec >= tr.sec) idx = i;
    });
    activeTurnIdx = idx;
    $$('.tx-turn').forEach((el, i) => el.classList.toggle('is-active', i === activeTurnIdx));
  }

  function startPlayback(dec) {
    stopPlayback();
    playingNoteId = dec.id;
    updatePlaybackDOM(dec);
    quotePlayTimer = setInterval(() => {
      quotePlayPct += (1.2 * state.playbackSpeed);
      if (quotePlayPct >= 100) {
        quotePlayPct = 100;
        stopPlayback();
      }
      updatePlaybackDOM(dec);
    }, 180);
  }

  /* =====================================================================
   * VIEW 1: 当事确认与记录 (CAPTURE & CONFIRMATION)
   * ===================================================================== */
  function renderVisualFactStrip(dec) {
    const v = dec.visual;
    if (!v) return '';
    if (v.kind === 'diff') {
      return `
        <div class="mac-fact-strip">
          <div class="mfs-kicker">${esc(pick(v.kicker))}</div>
          <div class="mfs-diff-row">
            <span class="mfs-from">${esc(pick(v.from))}</span>
            <span class="mfs-arrow">→</span>
            <span class="mfs-to">${esc(pick(v.to))}</span>
          </div>
          <div class="mfs-caption">${esc(pick(v.caption))}</div>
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
            <span>${esc(pick(v.leftLabel))}</span>
            <span>${esc(pick(v.rightLabel))}</span>
          </div>
          <div class="mfs-caption">${esc(pick(v.caption))}</div>
        </div>
      `;
    }
    if (v.kind === 'hardware') {
      return `
        <div class="mac-fact-strip">
          <div class="mfs-hw-row">
            <img class="mfs-hw-thumb" src="${esc(v.photo)}" alt="">
            <div style="min-width:0;flex:1;">
              <div class="mfs-kicker">${esc(pick(v.kicker))}</div>
              <div class="mfs-hw-title">
                ${v.swatch ? `<i class="swatch sw-${esc(v.swatch)}"></i>` : ''}
                <span>${esc(pick(v.headline))}</span>
              </div>
              <div class="mfs-caption" style="margin-top:3px;">${esc(pick(v.caption))}</div>
            </div>
          </div>
        </div>
      `;
    }
    return '';
  }

  function createEditDraftFromDecision(dec) {
    let factVal = '';
    if (dec.visual?.kind === 'diff') factVal = pick(dec.visual.to);
    else if (dec.visual?.kind === 'hardware') factVal = pick(dec.visual.headline);
    else if (dec.visual?.kind === 'gauge') factVal = dec.visual.value;

    return {
      title: pick(dec.title),
      factVal,
      caption: dec.visual ? pick(dec.visual.caption) : pick(dec.summary),
      tasks: dec.tasks.map((tk) => ({
        id: tk.id,
        done: Boolean(tk.done),
        autoCompleted: Boolean(tk.autoCompleted),
        autoNote: tk.autoNote || null,
        text: pick(tk.text),
        ownerId: tk.ownerId || '',
        due: pick(tk.due),
        tool: tk.tool || null
      }))
    };
  }

  function syncEditDraftFromDOM(root) {
    if (!state.editDraft) return;
    const titleInput = $('#ie-title', root);
    const factInput = $('#ie-fact-val', root);
    const capInput = $('#ie-caption', root);
    if (titleInput) state.editDraft.title = titleInput.value;
    if (factInput) state.editDraft.factVal = factInput.value;
    if (capInput) state.editDraft.caption = capInput.value;
    $$('.ie-task-row', root).forEach((row, idx) => {
      if (!state.editDraft.tasks[idx]) return;
      state.editDraft.tasks[idx].text = row.querySelector('[data-ie-t-text]')?.value ?? '';
      state.editDraft.tasks[idx].ownerId = row.querySelector('[data-ie-t-owner]')?.value ?? '';
      state.editDraft.tasks[idx].due = row.querySelector('[data-ie-t-due]')?.value ?? '';
    });
  }

  function renderSideAgentAnswer(dec) {
    const preset = state.agentPreset;
    if (preset === 'launch-check') {
      const statusText = dec.status === 'synced'
        ? (state.lang === 'zh' ? '已确认入库团队录音资产' : 'Confirmed in Team Voice Assets')
        : dec.status === 'private'
          ? (state.lang === 'zh' ? '当前为私密备份（仅当事人可见）' : 'Private Backup (participants only)')
          : (state.lang === 'zh' ? '当前为待确认草稿（待核对后同步）' : 'Pending confirmation draft');
      const openTasks = dec.tasks.filter((x) => !x.done);
      const unassigned = openTasks.filter((x) => !x.ownerId).length;
      return state.lang === 'zh'
        ? `记录状态：${statusText}\n核心结论：${pick(dec.title)}\n未完成分工：${openTasks.length} 条${unassigned ? `（其中 ${unassigned} 条尚待认领负责人）` : '（负责人已全部明确）'}\n关联流向：${dec.syncedTargets.length ? dec.syncedTargets.join(' · ') : '仅本机留底（未同步外部工具）'}`
        : `Status: ${statusText}\nDecision: ${pick(dec.title)}\nOpen items: ${openTasks.length} (${unassigned} unassigned)\nTargets: ${dec.syncedTargets.length ? dec.syncedTargets.join(' · ') : 'Local private only'}`;
    }
    if (preset === 'client-mail') {
      return state.lang === 'zh'
        ? `主题：关于「${pick(dec.shortTitle)}」的进展同步\n\n各位好，\n刚刚项目组完成了阶段对齐，现同步最新结论：${pick(dec.title)}。\n\n后续分工安排：\n${dec.tasks.map((tk) => `· ${pick(tk.text)}（${tk.ownerId ? memberById(tk.ownerId)?.name : '待认领'} · ${pick(tk.due)}）`).join('\n')}\n\n如有疑问欢迎随时沟通！`
        : `Subject: Update on ${pick(dec.shortTitle)}\n\nHi team,\nFollowing our sync, here is the confirmed update: ${pick(dec.title)}.\n\nNext actions:\n${dec.tasks.map((tk) => `• ${pick(tk.text)} (${tk.ownerId ? memberById(tk.ownerId)?.name : 'Unassigned'} · ${pick(tk.due)})`).join('\n')}`;
    }
    return state.lang === 'zh'
      ? `风险与跟进建议（仅基于当前可见记录与修订日志）：\n1. 共经过 ${dec.editLogs?.length || 1} 次采集/澄清记录，所有编辑均留痕可回溯。\n2. ${dec.tasks.some((tk) => !tk.ownerId) ? '存在未指定负责人的待办项，建议在左侧直接指派后再点击「确认同步」。' : '全部行动项均已明确负责人，可交由接入 MCP 的 Agent 继续跟进。'}\n3. 本条原始录音默认保存在当事人的本地 Mac，不会上传云端或用于模型训练。`
      : `Follow-up check:\n1. ${dec.editLogs?.length || 1} immutable capture/revision log entries.\n2. ${dec.tasks.some((tk) => !tk.ownerId) ? 'Assign the unassigned task before confirming.' : 'All tasks have clear owners and are ready for MCP Agent handoff.'}\n3. Raw audio stays strictly local on participants’ Macs.`;
  }

  function renderCaptureView(root) {
    const me = signedInMember();
    const vis = visibleNotesForCurrentUser();
    const query = state.noteSearch.trim().toLowerCase();

    const filtered = vis.filter((d) => {
      if (state.noteFilter === 'pending' && d.status !== 'pending') return false;
      if (state.noteFilter === 'private' && d.status !== 'private') return false;
      if (state.noteFilter === 'synced' && d.status !== 'synced') return false;
      if (!query) return true;
      return (pick(d.title) + pick(d.shortTitle) + pick(d.summary) + pick(d.place)).toLowerCase().includes(query);
    });

    if (!filtered.some((d) => d.id === state.selectedNoteId)) {
      state.selectedNoteId = filtered[0]?.id || vis[0]?.id || null;
    }
    const dec = vis.find((d) => d.id === state.selectedNoteId) || null;
    const isEditing = Boolean(dec && state.editingNoteId === dec.id && state.editDraft);

    const statusBadge = (d) => {
      if (d.status === 'pending') return `<span class="tag tag-amber">${state.lang === 'zh' ? '待确认' : 'Pending'}</span>`;
      if (d.status === 'private') return `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '私密备份' : 'Private'}</span>`;
      return `<span class="tag tag-teal">${state.lang === 'zh' ? '已入库' : 'Synced'}</span>`;
    };

    const groupedHTML = (() => {
      if (!filtered.length) {
        return `<div style="padding:28px 14px;text-align:center;color:var(--label-3);font-size:12px;">${state.lang === 'zh' ? '当前筛选下暂无可见记录' : 'No visible captures match this filter'}</div>`;
      }
      const groups = new Map();
      filtered.forEach((d) => {
        const g = pick(d.dayGroup);
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(d);
      });
      let html = '';
      groups.forEach((list, gName) => {
        html += `<div class="day-head">${esc(gName)}</div>`;
        list.forEach((d) => {
          const avatars = d.participants.slice(0, 4).map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
          const barBadge = d.capturedBars.length > 1
            ? (state.lang === 'zh' ? `${d.capturedBars.length} 台 R1 合并` : `${d.capturedBars.length} R1s`)
            : (state.lang === 'zh' ? '本机 R1' : 'Local R1');
          html += `
            <button type="button" class="note-row ${dec?.id === d.id ? 'is-selected' : ''}" data-select-note="${d.id}">
              <div class="nr-meta">
                <span>${esc(pick(d.when))} · ${esc(barBadge)}</span>
                <span class="nr-dur">${esc(d.duration)}</span>
              </div>
              <div class="nr-title">${esc(pick(d.shortTitle))}</div>
              <div class="nr-sub">
                <span class="avatar-stack">${avatars}</span>
                ${statusBadge(d)}
              </div>
            </button>
          `;
        });
      });
      return html;
    })();

    const pendingTotal = vis.filter((d) => d.status === 'pending').length;
    const enrolledList = state.members.filter((m) => m.status === 'enrolled');

    // Center Sheet HTML
    let centerHTML = '';
    if (!dec) {
      centerHTML = `<div style="padding:48px 24px;text-align:center;color:var(--label-3);">${state.lang === 'zh' ? '请选择左侧一条记录查看详情' : 'Select a capture from the left'}</div>`;
    } else {
      const canEdit = canEditDecision(dec);
      const isMulti = dec.capturedBars.length > 1;
      const barNames = dec.capturedBars.map((bid) => {
        const bd = deviceById(bid);
        const owner = bd?.ownerId ? memberById(bd.ownerId) : null;
        return owner ? owner.name.split(' ')[0] : (state.lang === 'zh' ? '会议室 B' : 'Room B');
      }).join(' · ');

      const provenanceHTML = dec.status === 'private'
        ? `
          <div class="sync-provenance is-private">
            <span class="sp-bars">${ICONS.lock} ${state.lang === 'zh'
              ? (dec.participants.length === 1 ? '场景 2 · 个人本机私密备份' : `场景 2 · ${dec.participants.length} 人私密备份（${barNames} R1 合并）`)
              : `Scenario 2 · Private Backup (${dec.participants.length} present)`}</span>
            <span>${state.lang === 'zh' ? '空间管理员不可见 · 不进入团队录音资产' : 'Hidden from Admins · Excluded from Voice Assets'}</span>
          </div>
        `
        : `
          <div class="sync-provenance">
            <span class="sp-bars">${ICONS.r1} ${state.lang === 'zh'
              ? (isMulti ? `场景 1 · ${dec.capturedBars.length} 台 R1 同频合并（${barNames}）` : `场景 1 · ${barNames} R1 采集`)
              : `Scenario 1 · ${dec.capturedBars.length} R1s merged (${barNames})`}</span>
            <span>${state.lang === 'zh'
              ? `${dec.participants.length} 位在场人共享同一份备份（含纯声纹成员）`
              : `${dec.participants.length} attendees share 1 unified backup`}</span>
          </div>
        `;

      const agentHandoffHTML = dec.agentHandoffs?.length ? `
        <div class="agent-handoff-box">
          <div class="ah-head">
            <span>${ICONS.spark} ${state.lang === 'zh' ? '拍板入库 → Agent 接着往下做（MCP / CLI）' : 'Confirmed → Agent Picked Up (MCP / CLI)'}</span>
            <span class="tag tag-teal">${dec.agentHandoffs.length} ${state.lang === 'zh' ? '项产出' : 'outputs'}</span>
          </div>
          <div class="ah-list">
            ${dec.agentHandoffs.map((h) => `
              <div class="ah-row">
                <span class="ah-tool">${esc(h.tool)}</span>
                <span style="flex:1;min-width:0;font-weight:530;color:var(--ink);">${esc(pick(h.title))}</span>
                <span class="tag tag-green">${esc(pick(h.status))}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : '';

      const confirmGateHTML = dec.status === 'pending' ? `
        <div class="draft-gate-bar">
          <div class="dgb-status">
            ${dec.participants.map((p) => {
              const pm = memberById(p.memberId);
              return `
                <span class="participant-chip ${p.confirmed ? 'is-confirmed' : ''}">
                  ${renderAvatar(pm, 'sm')}
                  <span>${esc(pm?.name.split(' ')[0] || p.memberId)} ${p.confirmed ? '✓' : (state.lang === 'zh' ? '待核对' : 'pending')}</span>
                </span>
              `;
            }).join('')}
          </div>
          <div style="display:flex;align-items:center;gap:7px;">
            <button type="button" class="btn btn-default btn-sm" id="btn-save-private">${state.lang === 'zh' ? '仅存私密备份' : 'Keep Private'}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-sync">${state.lang === 'zh' ? '确认同步' : 'Confirm & Sync'}</button>
          </div>
        </div>
      ` : '';

      const editBoxHTML = isEditing ? `
        <div class="inline-edit-box" id="inline-edit-box">
          <div class="ie-head">
            <span>${ICONS.edit} ${state.lang === 'zh' ? '在线澄清与编辑（保存后自动写入不可篡改修订日志）' : 'Inline Clarification (appends to immutable revision log)'}</span>
          </div>
          <label class="ie-field">
            <span>${state.lang === 'zh' ? '决策 / 备份标题' : 'Decision / Backup Title'}</span>
            <input type="text" id="ie-title" value="${esc(state.editDraft.title)}">
          </label>
          <div class="ie-grid">
            <label class="ie-field">
              <span>${state.lang === 'zh' ? '核心拍板结论 / 日期' : 'Key Decision Value'}</span>
              <input type="text" id="ie-fact-val" value="${esc(state.editDraft.factVal)}">
            </label>
            <label class="ie-field">
              <span>${state.lang === 'zh' ? '背景说明' : 'Context Caption'}</span>
              <input type="text" id="ie-caption" value="${esc(state.editDraft.caption)}">
            </label>
          </div>
          <div class="ie-field">
            <span>${state.lang === 'zh' ? '分工事项与负责人' : 'Action Items & Owners'}</span>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${state.editDraft.tasks.map((tk, idx) => `
                <div class="ie-task-row">
                  <input type="text" data-ie-t-text value="${esc(tk.text)}" placeholder="${state.lang === 'zh' ? '输入具体分工…' : 'Task description…'}">
                  <select data-ie-t-owner>
                    <option value="">${state.lang === 'zh' ? '待认领' : 'Unassigned'}</option>
                    ${enrolledList.map((em) => `<option value="${em.id}" ${tk.ownerId === em.id ? 'selected' : ''}>${esc(em.name.split(' ')[0])}</option>`).join('')}
                  </select>
                  <input type="text" data-ie-t-due value="${esc(tk.due)}" placeholder="${state.lang === 'zh' ? '截止时间' : 'Due'}">
                  <button type="button" class="btn-icon" data-ie-del-task="${idx}" title="${state.lang === 'zh' ? '移除此项' : 'Remove'}">${ICONS.close}</button>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="ie-actions">
            <button type="button" class="btn btn-default btn-sm" id="btn-ie-add-task">${ICONS.plus} ${state.lang === 'zh' ? '新增分工' : 'Add task'}</button>
            <div style="display:flex;gap:7px;">
              <button type="button" class="btn btn-default btn-sm" id="btn-ie-cancel">${t('cancel')}</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-ie-save">${state.lang === 'zh' ? '保存并记入日志' : 'Save & Log'}</button>
            </div>
          </div>
        </div>
      ` : '';

      const tasksHTML = `
        <div class="doc-section">
          <div class="ds-label">
            <span>${state.lang === 'zh' ? '澄清后的分工事项' : 'Clarified Action Items'} (${dec.tasks.length})</span>
            ${dec.tasks.some((tk) => !tk.ownerId) ? `<span class="tag tag-amber">${state.lang === 'zh' ? '1 项待认领' : 'Unassigned'}</span>` : ''}
          </div>
          <div class="task-list">
            ${dec.tasks.map((tk) => {
              const owner = tk.ownerId ? memberById(tk.ownerId) : null;
              return `
                <div class="task-item">
                  <div class="ti-left">
                    <button type="button" class="ti-check ${tk.done ? 'is-checked' : ''}" data-toggle-task="${tk.id}" data-note-id="${dec.id}">${tk.done ? '✓' : ''}</button>
                    <div style="min-width:0;">
                      <div class="ti-text ${tk.done ? 'is-done' : ''}">${esc(pick(tk.text))}</div>
                      ${tk.autoCompleted && tk.autoNote ? `<div class="ti-auto-note">${esc(pick(tk.autoNote))}</div>` : ''}
                    </div>
                  </div>
                  <div class="ti-right">
                    ${owner
                      ? `<span style="display:inline-flex;align-items:center;gap:5px;">${renderAvatar(owner, 'sm')}<span>${esc(owner.name.split(' ')[0])}</span></span>`
                      : `<select data-quick-assign="${tk.id}" data-note-id="${dec.id}" style="height:24px;padding:0 6px;border-radius:6px;border:0.5px solid var(--teal-border);background:var(--teal-surface);color:var(--teal-hover);font-size:11px;font-weight:580;">
                          <option value="">${state.lang === 'zh' ? '指派负责人…' : 'Assign…'}</option>
                          ${enrolledList.map((em) => `<option value="${em.id}">${esc(em.name.split(' ')[0])}</option>`).join('')}
                        </select>`}
                    <span style="color:var(--label-3);font-size:11px;">${esc(pick(tk.due))}</span>
                    ${tk.tool ? `<span class="sync-tool-pill">${esc(tk.tool)}</span>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const targetsHTML = dec.status === 'synced' && dec.syncedTargets?.length ? `
        <div class="doc-section">
          <div class="ds-label">
            <span>${state.lang === 'zh' ? '已自动流向团队工具' : 'Synced to Team Tools'}</span>
            <span style="font-weight:450;">${state.lang === 'zh' ? '含修订日志同步' : 'Includes revision trail'}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${dec.syncedTargets.map((tgt) => `<span class="sync-tool-pill"><i class="sync-tool-dot" style="background:var(--teal);"></i>${esc(tgt)}</span>`).join('')}
          </div>
        </div>
      ` : '';

      const logs = dec.editLogs || [];
      const revLogHTML = `
        <div class="doc-section">
          <div class="ds-label">
            <span>${state.lang === 'zh' ? '修订与澄清日志（不可篡改）' : 'Immutable Revision & Clarification Log'}</span>
            <span style="font-family:var(--mono);font-size:11px;">${logs.length} ${state.lang === 'zh' ? '条' : 'entries'}</span>
          </div>
          <div class="rev-log-list">
            ${logs.map((lg) => {
              const actor = lg.actorId ? memberById(lg.actorId) : null;
              return `
                <div class="rev-log-item">
                  <span class="rev-dot ${actor ? '' : 'is-sys'}"></span>
                  <span class="rev-time">${esc(lg.time)}</span>
                  <div style="flex:1;min-width:0;">
                    ${actor ? `<span class="rev-actor">${esc(actor.name)}</span>` : `<span class="rev-actor" style="color:var(--label-3);">${state.lang === 'zh' ? 'R1 系统' : 'R1 System'}</span>`}
                    <span>${esc(pick(lg))}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      centerHTML = `
        <div class="col-subbar-row">
          <div style="display:flex;align-items:center;gap:7px;">
            ${statusBadge(dec)}
            ${dec.projectTag ? `<span class="tag tag-neutral">${esc(pick(dec.projectTag))}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${canEdit ? `<button type="button" class="btn btn-default btn-sm" id="btn-toggle-edit">${ICONS.edit} ${isEditing ? (state.lang === 'zh' ? '收起编辑' : 'Close edit') : (state.lang === 'zh' ? '编辑与澄清' : 'Edit & Clarify')}</button>` : ''}
            ${canEdit && dec.status === 'private' ? `<button type="button" class="btn btn-primary btn-sm" id="btn-promote-sync">${state.lang === 'zh' ? '确认同步入库' : 'Confirm & Sync'}</button>` : ''}
            ${canEdit && dec.status === 'synced' ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-demote-private">${state.lang === 'zh' ? '撤回为私密' : 'Make Private'}</button>` : ''}
            ${canEdit ? `<button type="button" class="btn-icon" id="btn-delete-note" title="${state.lang === 'zh' ? '删除此备份' : 'Delete backup'}">${ICONS.close}</button>` : ''}
          </div>
        </div>

        <div class="scroll-y">
          <div class="summary-pad">
            <article class="doc-sheet">
              <div>
                <div class="doc-byline">
                  <span>${esc(pick(dec.dateFull))}</span>
                  <span>·</span>
                  <span>${esc(pick(dec.place))}</span>
                  <span>·</span>
                  <span>${esc(retentionLabel())}</span>
                </div>
                <h1 class="doc-title">${esc(pick(dec.title))}</h1>
              </div>

              ${provenanceHTML}
              ${editBoxHTML}
              ${!isEditing ? renderVisualFactStrip(dec) : ''}
              ${confirmGateHTML}
              ${agentHandoffHTML}

              <p style="font-size:12.5px;color:var(--label-2);line-height:1.6;">${esc(pick(dec.summary))}</p>

              ${tasksHTML}
              ${targetsHTML}
              ${revLogHTML}
            </article>
          </div>
        </div>
      `;
    }

    // Right Column HTML (Local Mac Audio + Transcript OR Team Agent)
    let rightHTML = '';
    if (dec) {
      const canAccessRaw = canPlayAudioAndTranscript(dec);
      const isAgent = state.rightPaneMode === 'agent';

      let rightBody = '';
      if (isAgent) {
        const answerText = renderSideAgentAnswer(dec);
        rightBody = `
          <div class="scroll-y">
            <div class="side-agent-pad">
              <div class="spotlight-box">
                <span style="color:var(--teal);">${ICONS.spark}</span>
                <input type="text" id="side-agent-input" placeholder="${state.lang === 'zh' ? '基于本条与已入库资产提问…' : 'Ask Team Agent about this note…'}" value="">
                <button type="button" class="btn btn-primary btn-sm" id="btn-side-ask">${state.lang === 'zh' ? '提问' : 'Ask'}</button>
              </div>
              <div class="prompt-chips">
                <button type="button" class="prompt-chip ${state.agentPreset === 'launch-check' ? 'is-active' : ''}" data-agent-preset="launch-check">${state.lang === 'zh' ? '梳理本次决策状态与未认领分工' : 'Summarize status & open owners'}</button>
                <button type="button" class="prompt-chip ${state.agentPreset === 'client-mail' ? 'is-active' : ''}" data-agent-preset="client-mail">${state.lang === 'zh' ? '基于当前结论起草对外同步邮件' : 'Draft external sync email'}</button>
                <button type="button" class="prompt-chip ${state.agentPreset === 'risk-check' ? 'is-active' : ''}" data-agent-preset="risk-check">${state.lang === 'zh' ? '核查修订日志与隐私存储边界' : 'Audit revision log & privacy boundary'}</button>
              </div>
              <div class="draft-paper">
                <div class="dp-cite">
                  <strong style="color:var(--ink);">${state.lang === 'zh' ? 'Team Agent 引用出处' : 'Team Agent Cited Answer'}</strong>
                  <span>${esc(pick(dec.shortTitle))} · ${esc(pick(dec.dateFull))} · ${dec.editLogs?.length || 1} ${state.lang === 'zh' ? '条日志' : 'logs'}</span>
                </div>
                <div class="dp-text">${esc(answerText)}</div>
                <div style="display:flex;justify-content:flex-end;gap:7px;">
                  <button type="button" class="btn btn-default btn-sm" id="btn-copy-draft">${state.lang === 'zh' ? '复制内容' : 'Copy'}</button>
                  <button type="button" class="btn btn-teal btn-sm" id="btn-send-slack-draft">${state.lang === 'zh' ? '发到 Slack 草稿' : 'Draft to Slack'}</button>
                </div>
              </div>
            </div>
          </div>
        `;
      } else if (!canAccessRaw) {
        rightBody = `
          <div class="scroll-y">
            <div class="locked-pane-card">
              <div class="locked-icon-circle">${ICONS.lock}</div>
              <strong style="font-size:14px;">${state.lang === 'zh' ? '仅在场当事人可回放本机原声与逐字稿' : 'Local Raw Audio & Transcript Restricted to Attendees'}</strong>
              <p style="font-size:12px;color:var(--label-3);line-height:1.6;max-width:290px;">
                ${state.lang === 'zh'
                  ? `你当前身份为 ${me.name}（${me.isAdmin ? '空间管理员' : '团队成员'}），未参与本场讨论。依据 Rutta 底层架构，原始录音留在当事人的本地 Mac，管理员亦无法调取。你可查阅左侧已确认入库的文字结论与修订日志。`
                  : `You (${me.name}) were not present. Raw audio stays on participants' Macs and cannot be accessed even by Workspace Admins.`}
              </p>
              <button type="button" class="btn btn-tinted btn-sm" id="btn-jump-side-agent">${ICONS.spark} ${state.lang === 'zh' ? '改用团队 Agent 提问' : 'Ask Team Agent instead'}</button>
            </div>
          </div>
        `;
      } else {
        const barColors = dec.participants.map((p) => memberById(p.memberId)?.color || '#2F95A0');
        const heights = [18, 34, 48, 26, 60, 74, 42, 30, 68, 86, 52, 38, 66, 80, 44, 28, 56, 70, 90, 46, 36, 62, 76, 50, 32, 64, 82, 48, 28, 58, 72, 44, 34, 66, 78, 52, 36, 54, 68, 42, 30, 56, 62, 38, 24, 34];
        const barsHTML = heights.map((h, i) => {
          const c = barColors[i % barColors.length];
          const played = (i / heights.length) * 100 < quotePlayPct;
          return `<span style="height:${Math.round(h * 0.42)}px;background:${c};" class="${played ? 'is-played' : ''}" data-seek-bar="${Math.round((i / heights.length) * 100)}"></span>`;
        }).join('');

        rightBody = `
          <div class="local-audio-badge">
            <span>${ICONS.shield} ${state.lang === 'zh' ? '原声仅留本机 Mac · 默认不上传 · 不用于训练模型' : 'Audio stays on local Mac · Never trains AI'}</span>
            <span style="font-family:var(--mono);font-size:10px;">${state.localAudioCache === 'text-only' ? (state.lang === 'zh' ? '仅文字' : 'Text-only') : state.localAudioCache.toUpperCase()}</span>
          </div>

          <div class="player-dock">
            <div class="audio-strip">
              <button type="button" class="audio-play" id="btn-audio-play" aria-label="Play/Pause">
                ${playingNoteId === dec.id ? ICONS.pause : ICONS.play}
              </button>
              <div class="audio-bars" id="audio-bars">${barsHTML}</div>
              <div class="audio-meta-col">
                <span class="audio-time" id="audio-time-label">${formatSec((quotePlayPct / 100) * dec.durationSec)} / ${esc(dec.duration)}</span>
                <button type="button" class="speed-pill" id="btn-speed">${state.playbackSpeed}x</button>
              </div>
            </div>

            <div class="talk-bar-wrap">
              <div class="talk-bar">
                ${dec.participants.map((p) => {
                  const pm = memberById(p.memberId);
                  return `<i style="width:${p.sharePct}%;background:${pm?.color || '#2F95A0'};"></i>`;
                }).join('')}
              </div>
              <div class="talk-chips">
                <button type="button" class="spk-filter-chip ${!state.speakerFilterId ? 'is-active' : ''}" data-filter-spk="">${state.lang === 'zh' ? '全部发言' : 'All'}</button>
                ${dec.participants.map((p) => {
                  const pm = memberById(p.memberId);
                  return `
                    <button type="button" class="spk-filter-chip ${state.speakerFilterId === p.memberId ? 'is-active' : ''}" data-filter-spk="${p.memberId}">
                      <i class="spk-dot" style="background:${pm?.color || '#2F95A0'};"></i>
                      <span>${esc(pm?.name.split(' ')[0] || p.memberId)} ${p.sharePct}%</span>
                    </button>
                  `;
                }).join('')}
                <button type="button" class="audio-pin-chip" id="btn-jump-pin">⌖ ${esc(pick(dec.pinLabel))}</button>
              </div>
            </div>
          </div>

          <div class="scroll-y">
            <div class="transcript-list">
              ${dec.transcript.map((tr, idx) => {
                const spk = memberById(tr.speakerId);
                const dimmed = Boolean(state.speakerFilterId && state.speakerFilterId !== tr.speakerId);
                return `
                  <button type="button" class="tx-turn ${idx === activeTurnIdx ? 'is-active' : ''} ${dimmed ? 'is-dimmed' : ''}" data-jump-sec="${tr.sec}" data-turn-idx="${idx}">
                    <div class="tx-head">
                      <span class="tx-spk">
                        ${renderAvatar(spk, 'sm')}
                        <span style="color:${spk?.color || 'var(--ink)'};">${esc(spk?.name || tr.speakerId)}</span>
                      </span>
                      <span class="tx-ts">${esc(tr.ts)}</span>
                    </div>
                    <div class="tx-body">${esc(pick(tr))}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      rightHTML = `
        <div class="col-subbar-row">
          <div class="apple-seg" style="width:100%;">
            <button type="button" class="apple-seg-btn ${!isAgent ? 'is-active' : ''}" data-right-mode="transcript">${state.lang === 'zh' ? '原声与逐字稿' : 'Audio & Transcript'}</button>
            <button type="button" class="apple-seg-btn ${isAgent ? 'is-active' : ''}" data-right-mode="agent">${state.lang === 'zh' ? '问团队 Agent' : 'Ask Team Agent'}</button>
          </div>
        </div>
        ${rightBody}
      `;
    }

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navCapture'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? `${pendingTotal} 条待确认 · 原始录音仅留本机 Mac` : `${pendingTotal} pending · Audio stays on Mac`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="notes-tri-grid">
        <section class="tri-col tri-timeline">
          <div class="col-subbar">
            <div class="search-field">
              ${ICONS.search}
              <input type="search" id="note-search" placeholder="${state.lang === 'zh' ? '搜索会议备份、决策或分工…' : 'Search captures & decisions…'}" value="${esc(state.noteSearch)}">
            </div>
            <div class="apple-seg" style="width:100%;">
              ${[
                { k: 'all', zh: '全部', en: 'All' },
                { k: 'pending', zh: '待确认', en: 'Pending' },
                { k: 'private', zh: '私密', en: 'Private' },
                { k: 'synced', zh: '已入库', en: 'Synced' }
              ].map((f) => `<button type="button" class="apple-seg-btn ${state.noteFilter === f.k ? 'is-active' : ''}" data-note-filter="${f.k}">${state.lang === 'zh' ? f.zh : f.en}</button>`).join('')}
            </div>
          </div>
          <div class="scroll-y"><div class="feed-pad">${groupedHTML}</div></div>
        </section>

        <section class="tri-col tri-summary">${centerHTML}</section>
        <section class="tri-col tri-transcript">${rightHTML}</section>
      </div>
    `;

    wireHardwareCapsule(root);

    // Search & filter
    $('#note-search', root)?.addEventListener('input', (e) => {
      state.noteSearch = e.target.value;
      renderView();
      const inp = $('#note-search', root);
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    $$('[data-note-filter]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.noteFilter = b.dataset.noteFilter;
        state.editingNoteId = null;
        state.editDraft = null;
        renderView();
      });
    });
    $$('[data-select-note]', root).forEach((b) => {
      b.addEventListener('click', () => {
        stopPlayback();
        quotePlayPct = 0;
        activeTurnIdx = 0;
        state.speakerFilterId = null;
        state.editingNoteId = null;
        state.editDraft = null;
        state.selectedNoteId = b.dataset.selectNote;
        renderView();
      });
    });

    if (!dec) return;

    // Inline edit toggle & handlers
    $('#btn-toggle-edit', root)?.addEventListener('click', () => {
      if (state.editingNoteId === dec.id) {
        state.editingNoteId = null;
        state.editDraft = null;
      } else {
        state.editingNoteId = dec.id;
        state.editDraft = createEditDraftFromDecision(dec);
      }
      renderView();
    });

    $('#btn-ie-add-task', root)?.addEventListener('click', () => {
      syncEditDraftFromDOM(root);
      state.editDraft.tasks.push({
        id: `t-${Date.now().toString(36)}`,
        done: false,
        text: '',
        ownerId: state.currentAccountId,
        due: state.lang === 'zh' ? '本周五' : 'This Fri',
        tool: dec.status === 'private' ? null : 'Linear'
      });
      renderView();
    });

    $$('[data-ie-del-task]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        syncEditDraftFromDOM(root);
        const idx = Number(btn.dataset.ieDelTask);
        state.editDraft.tasks.splice(idx, 1);
        renderView();
      });
    });

    $('#btn-ie-cancel', root)?.addEventListener('click', () => {
      state.editingNoteId = null;
      state.editDraft = null;
      renderView();
    });

    $('#btn-ie-save', root)?.addEventListener('click', () => {
      syncEditDraftFromDOM(root);
      const draft = state.editDraft;
      const changesZh = [];
      const changesEn = [];

      const oldTitle = pick(dec.title);
      if (draft.title.trim() && draft.title.trim() !== oldTitle) {
        dec.title[state.lang] = draft.title.trim();
        dec.shortTitle[state.lang] = draft.title.trim().slice(0, 26);
        changesZh.push(`修订标题为「${draft.title.trim()}」`);
        changesEn.push(`updated title to "${draft.title.trim()}"`);
      }

      if (dec.visual) {
        if (dec.visual.kind === 'diff' && draft.factVal.trim() !== pick(dec.visual.to)) {
          const prev = pick(dec.visual.to);
          dec.visual.to[state.lang] = draft.factVal.trim();
          changesZh.push(`澄清核心结论「${prev} → ${draft.factVal.trim()}」`);
          changesEn.push(`clarified key value "${prev} → ${draft.factVal.trim()}"`);
        } else if (dec.visual.kind === 'hardware' && draft.factVal.trim() !== pick(dec.visual.headline)) {
          dec.visual.headline[state.lang] = draft.factVal.trim();
          changesZh.push(`更新结论标签为「${draft.factVal.trim()}」`);
          changesEn.push(`updated headline to "${draft.factVal.trim()}"`);
        } else if (dec.visual.kind === 'gauge' && draft.factVal.trim() !== dec.visual.value) {
          const prev = dec.visual.value;
          dec.visual.value = draft.factVal.trim();
          changesZh.push(`修订阈值为「${prev} → ${draft.factVal.trim()}」`);
          changesEn.push(`updated threshold "${prev} → ${draft.factVal.trim()}"`);
        }
        if (draft.caption.trim() !== pick(dec.visual.caption)) {
          dec.visual.caption[state.lang] = draft.caption.trim();
        }
      }

      const cleanedTasks = draft.tasks
        .filter((tk) => tk.text.trim())
        .map((tk) => ({
          id: tk.id,
          done: tk.done,
          autoCompleted: tk.autoCompleted,
          autoNote: tk.autoNote,
          text: { zh: tk.text.trim(), en: tk.text.trim() },
          ownerId: tk.ownerId || null,
          due: { zh: tk.due.trim() || '本周', en: tk.due.trim() || 'This week' },
          tool: tk.tool || (dec.status === 'private' ? null : 'Linear')
        }));
      if (cleanedTasks.length !== dec.tasks.length || cleanedTasks.some((tk, i) => !dec.tasks[i] || pick(dec.tasks[i].text) !== tk.text.zh || dec.tasks[i].ownerId !== tk.ownerId)) {
        dec.tasks = cleanedTasks;
        changesZh.push(`更新分工事项（共 ${cleanedTasks.length} 条）`);
        changesEn.push(`updated action items (${cleanedTasks.length} total)`);
      }

      appendEditLog(
        dec,
        state.currentAccountId,
        changesZh.length ? changesZh.join('；') : '核对内容与分工并保存澄清记录',
        changesEn.length ? changesEn.join('; ') : 'Verified backup details and saved clarification'
      );

      state.editingNoteId = null;
      state.editDraft = null;
      renderAll();
      showToast(state.lang === 'zh' ? '已保存澄清修订，并写入不可篡改日志' : 'Saved changes to immutable revision log');
    });

    // Confirm Sync / Keep Private / Demote / Delete
    $('#btn-confirm-sync', root)?.addEventListener('click', () => {
      const mePart = dec.participants.find((p) => p.memberId === state.currentAccountId);
      if (mePart) mePart.confirmed = true;
      const allConfirmed = dec.participants.every((p) => p.confirmed);

      if (state.confirmPolicy === 'all' && !allConfirmed) {
        appendEditLog(dec, state.currentAccountId, '标记本人已核对确认（当前空间策略为全员确认，等待其他在场成员）', 'Marked confirmed (waiting on remaining attendees per workspace policy)');
        renderAll();
        showToast(state.lang === 'zh' ? '你已确认，等待其余在场成员核对后自动入库' : 'Confirmed — waiting on other attendees');
        return;
      }

      dec.status = 'synced';
      if (!dec.syncedTargets.length) dec.syncedTargets = ['Notion · Team Voice Assets', 'Linear · Northstar'];
      appendEditLog(
        dec,
        state.currentAccountId,
        `点击「确认同步」，正式入库「团队录音资产」并推送至 ${dec.syncedTargets.join(' / ')}`,
        `Confirmed & synced to Team Voice Assets (${dec.syncedTargets.join(', ')})`
      );
      renderAll();
      showToast(state.lang === 'zh' ? '已确认同步至「团队录音资产」与关联工具' : 'Confirmed & synced to Team Voice Assets');
    });

    $('#btn-save-private', root)?.addEventListener('click', () => {
      dec.status = 'private';
      dec.syncedTargets = [];
      appendEditLog(dec, state.currentAccountId, '转为「私密备份」（仅在场成员可见，管理员与团队资产不可见）', 'Saved as Private Backup (hidden from Admins & Voice Assets)');
      renderAll();
      showToast(state.lang === 'zh' ? '已转为私密备份，仅在场当事人可见' : 'Saved strictly as Private Backup');
    });

    $('#btn-promote-sync', root)?.addEventListener('click', () => {
      dec.status = 'synced';
      if (!dec.syncedTargets.length) dec.syncedTargets = ['Notion · Team Voice Assets', 'Linear · Northstar'];
      appendEditLog(dec, state.currentAccountId, '由私密备份确认同步至「团队录音资产」', 'Promoted from Private Backup to Team Voice Assets');
      renderAll();
      showToast(state.lang === 'zh' ? '已确认同步至团队录音资产' : 'Synced to Team Voice Assets');
    });

    $('#btn-demote-private', root)?.addEventListener('click', () => {
      dec.status = 'private';
      appendEditLog(dec, state.currentAccountId, '从团队录音资产撤回为「私密备份」（仅当事人可见）', 'Reverted from Voice Assets to Private Backup');
      renderAll();
      showToast(state.lang === 'zh' ? '已撤回为私密备份' : 'Reverted to Private Backup');
    });

    $('#btn-delete-note', root)?.addEventListener('click', () => {
      const idx = state.decisions.findIndex((d) => d.id === dec.id);
      if (idx === -1) return;
      lastDeletedDecision = { dec: state.decisions[idx], idx };
      state.decisions.splice(idx, 1);
      state.selectedNoteId = visibleNotesForCurrentUser()[0]?.id || null;
      renderAll();
      showToast(state.lang === 'zh' ? '已移除该条备份记录' : 'Backup removed', t('undo'), () => {
        if (!lastDeletedDecision) return;
        state.decisions.splice(lastDeletedDecision.idx, 0, lastDeletedDecision.dec);
        state.selectedNoteId = lastDeletedDecision.dec.id;
        lastDeletedDecision = null;
        renderAll();
      });
    });

    // Task toggle & quick assign
    $$('[data-toggle-task]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = dec.tasks.find((x) => x.id === btn.dataset.toggleTask);
        if (!tk) return;
        tk.done = !tk.done;
        appendEditLog(
          dec,
          state.currentAccountId,
          `${tk.done ? '完成' : '重新打开'}分工「${pick(tk.text)}」`,
          `${tk.done ? 'Completed' : 'Reopened'} task "${pick(tk.text)}"`
        );
        renderAll();
      });
    });

    $$('[data-quick-assign]', root).forEach((sel) => {
      sel.addEventListener('change', () => {
        const tk = dec.tasks.find((x) => x.id === sel.dataset.quickAssign);
        if (!tk || !sel.value) return;
        tk.ownerId = sel.value;
        const owner = memberById(sel.value);
        appendEditLog(
          dec,
          state.currentAccountId,
          `将分工「${pick(tk.text)}」指派给 ${owner?.name || sel.value}`,
          `Assigned "${pick(tk.text)}" to ${owner?.name || sel.value}`
        );
        renderAll();
        showToast(state.lang === 'zh' ? `已指派给 ${owner?.name} 并写入修订日志` : `Assigned to ${owner?.name}`);
      });
    });

    // Right pane mode switch & audio interactions
    $$('[data-right-mode]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.rightPaneMode = b.dataset.rightMode;
        renderView();
      });
    });

    $('#btn-jump-side-agent', root)?.addEventListener('click', () => {
      state.rightPaneMode = 'agent';
      renderView();
    });

    $('#btn-audio-play', root)?.addEventListener('click', () => {
      if (playingNoteId === dec.id) {
        stopPlayback();
        updatePlaybackDOM(dec);
      } else {
        if (quotePlayPct >= 98) quotePlayPct = 0;
        startPlayback(dec);
      }
    });

    $('#btn-speed', root)?.addEventListener('click', () => {
      const steps = [1, 1.25, 1.5, 2];
      state.playbackSpeed = steps[(steps.indexOf(state.playbackSpeed) + 1) % steps.length];
      renderView();
    });

    $$('[data-seek-bar]', root).forEach((bar) => {
      bar.addEventListener('click', () => {
        quotePlayPct = Number(bar.dataset.seekBar);
        updatePlaybackDOM(dec);
      });
    });

    $('#btn-jump-pin', root)?.addEventListener('click', () => {
      quotePlayPct = dec.pinPct || 40;
      startPlayback(dec);
    });

    $$('[data-filter-spk]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.speakerFilterId = b.dataset.filterSpk || null;
        renderView();
      });
    });

    $$('[data-jump-sec]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const sec = Number(b.dataset.jumpSec);
        quotePlayPct = Math.min(99, Math.round((sec / (dec.durationSec || 240)) * 100));
        activeTurnIdx = Number(b.dataset.turnIdx);
        startPlayback(dec);
      });
    });

    // Side Agent controls
    $$('[data-agent-preset]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.agentPreset = b.dataset.agentPreset;
        renderView();
      });
    });
    $('#btn-side-ask', root)?.addEventListener('click', () => {
      const q = $('#side-agent-input', root)?.value.trim();
      if (!q) return;
      state.agentPreset = q.includes('邮件') || q.toLowerCase().includes('mail') ? 'client-mail' : q.includes('日志') || q.includes('风险') ? 'risk-check' : 'launch-check';
      renderView();
      showToast(state.lang === 'zh' ? 'Team Agent 已基于当前记录生成回答' : 'Team Agent answered');
    });
    $('#btn-copy-draft', root)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(renderSideAgentAnswer(dec)).catch(() => {});
      showToast(state.lang === 'zh' ? '已复制带出处草稿' : 'Copied cited draft');
    });
    $('#btn-send-slack-draft', root)?.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? '已生成 Slack #product 同步草稿（待人工发送）' : 'Prepared Slack #product draft');
    });
  }

  /* =====================================================================
   * VIEW 2: 团队录音资产 (TEAM VOICE ASSETS · bar.rutta.io)
   * ===================================================================== */
  function computeKbAnswer(queryStr) {
    const q = (queryStr || '').trim().toLowerCase();
    const synced = voiceAssetNotes();
    const launch = state.decisions.find((d) => d.id === 'dec-launch');

    if (q.includes('sso') || q.includes('方案') || q.includes('企业') || q.includes('pr')) {
      const d = synced.find((x) => x.id === 'dec-sso');
      if (d) {
        return {
          noteId: d.id,
          zh: '根据已确认入库的「周三 16:40 · 会议室 B」共识：因试点客户安全团队硬性要求 SAML/OIDC 单点登录，团队采用方案 B 优先交付企业版 SSO；入库后接入 MCP 的 Coding Agent 已自动产出 Notion 技术方案、4 条 Linear 子任务与 GitHub PR #42（待 Leo Review）。',
          en: 'From confirmed Voice Asset (Wed 16:40 · Room B): Team chose Plan B to prioritize enterprise SSO for pilot security approval. Connected MCP Agent drafted the Notion spec, created 4 Linear issues, and opened GitHub PR #42.'
        };
      }
    }
    if (q.includes('报价') || q.includes('客户') || q.includes('quote')) {
      const d = synced.find((x) => x.id === 'dec-quote');
      if (d) {
        return {
          noteId: d.id,
          zh: '已发出并自动结单 ✓：周二站会由 Sam 认领更新后的早鸟团队报价单（$79/台 + 首 3 月 $7.20/人），周三 09:42 晨会中 Sam 口头确认「更新后的报价已经发过去了」，系统已自动勾掉待办并同步 Linear RUT-44。',
          en: 'Sent & auto-completed ✓: Claimed by Sam on Tuesday and auto-completed Wednesday at 09:42 when Sam said "Just sent the updated quote" (synced to Linear RUT-44).'
        };
      }
    }
    if (q.includes('上线') || q.includes('日期') || q.includes('launch') || q.includes('12')) {
      if (launch && launch.status === 'synced') {
        return {
          noteId: launch.id,
          zh: `最新已确认上线日期为「${pick(launch.visual.to)}」（原定 12 月 3 日顺延一周），已同步更新 Notion 排期与 Linear 里程碑 RUT-48，为最终固件回归留出完整一周。`,
          en: `Confirmed launch date is ${pick(launch.visual.to)} (shifted from Dec 3), synced to Notion and Linear milestone RUT-48.`
        };
      }
      return {
        noteId: launch?.id || 'dec-sso',
        zh: '当前「团队录音资产」中尚无已确认的 12 月上线变更记录——今天 14:19 Q4 项目对齐会草稿（拟顺延至 12 月 10 日）正处于「当事确认」阶段，待在场成员点击「确认同步」后才会正式入库对外生效。',
        en: 'No confirmed Dec launch shift in Voice Assets yet — today’s 14:19 Q4 Sync draft (proposing Dec 10) is still pending participant confirmation.'
      };
    }
    return {
      noteId: synced[0]?.id || null,
      zh: `已在 ${synced.length} 条已确认「团队录音资产」中完成检索（自动排除所有个人/1v1 私密备份与未确认草稿）。建议点击下方具体资产卡片查看完整修订日志与原声出处。`,
      en: `Searched across ${synced.length} confirmed Team Voice Assets (private backups and unconfirmed drafts are strictly excluded).`
    };
  }

  function renderKnowledgeView(root) {
    const assets = voiceAssetNotes();
    const projectTags = ['all', 'Q4 发布', '企业版', '硬件研发'];
    const filtered = assets.filter((d) => {
      if (state.kbProjectFilter === 'all') return true;
      return d.projectTag?.zh === state.kbProjectFilter;
    });

    const quickPrompts = state.lang === 'zh'
      ? ['为什么优先做企业版 SSO？', '现在我们什么时候上线？', '客户报价发出了吗？']
      : ['Why prioritize Enterprise SSO?', 'When are we launching?', 'Was the updated quote sent?'];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navKnowledge'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? `${assets.length} 条已确认团队资产 · 仅包含当事确认内容` : `${assets.length} confirmed assets · Participant-approved only`}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <section class="kb-hero-bar">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <h2 style="font-family:var(--display);font-size:16px;font-weight:680;letter-spacing:-0.02em;">${state.lang === 'zh' ? '随口问团队记忆 · 让接入的 Agent 直接查真凭实据' : 'Ask Team Voice Assets · Grounded for Your Team & Agents'}</h2>
                <p style="font-size:12px;color:var(--label-3);margin-top:2px;">${state.lang === 'zh' ? '私密备份与未确认草稿绝不进入资产库；所有回答均附具体会议出处与不可篡改修订日志。' : 'Private backups and drafts never enter here; every answer links back to source decisions & revision logs.'}</p>
              </div>
              <span class="tag tag-teal">${ICONS.shield} ${state.lang === 'zh' ? '仅检索已确认资产' : 'Confirmed assets only'}</span>
            </div>

            <div class="spotlight-box">
              <span style="color:var(--teal);">${ICONS.spark}</span>
              <input type="text" id="kb-query-input" placeholder="${state.lang === 'zh' ? '例如：为什么优先做企业版 SSO？客户报价发出了吗？' : 'Ask: Why prioritize SSO? Was the quote sent?'}" value="${esc(state.kbQuery)}">
              <button type="button" class="btn btn-primary btn-sm" id="kb-query-submit">${state.lang === 'zh' ? '检索资产' : 'Search'}</button>
            </div>

            <div class="kb-quick-chips">
              ${quickPrompts.map((qp) => `<button type="button" class="kb-chip" data-kb-chip="${esc(qp)}">${esc(qp)}</button>`).join('')}
            </div>

            ${state.kbAnswer ? `
              <div class="kb-answer-strip">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="color:var(--teal-hover);font-size:12px;">${ICONS.spark} ${state.lang === 'zh' ? '团队录音资产检索结果' : 'Team Voice Asset Answer'}</strong>
                  ${state.kbAnswer.noteId ? `<button type="button" class="btn btn-default btn-sm" data-open-capture="${state.kbAnswer.noteId}">${state.lang === 'zh' ? '定位来源记录 →' : 'Open source →'}</button>` : ''}
                </div>
                <div>${esc(pick(state.kbAnswer))}</div>
              </div>
            ` : ''}
          </section>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div class="apple-seg">
              ${projectTags.map((pt) => {
                const lbl = pt === 'all' ? (state.lang === 'zh' ? '全部项目资产' : 'All Assets') : pt;
                return `<button type="button" class="apple-seg-btn ${state.kbProjectFilter === pt ? 'is-active' : ''}" data-kb-proj="${esc(pt)}">${esc(lbl)}</button>`;
              }).join('')}
            </div>
            <span style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '新成员入职可一键回溯项目来龙去脉，无需翻聊天记录' : 'New hires catch up on project context without chasing chat threads'}</span>
          </div>

          <section class="kb-grid">
            ${filtered.map((d) => {
              const avatars = d.participants.map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
              const highlight = d.visual?.kind === 'diff'
                ? `${pick(d.visual.from)} → ${pick(d.visual.to)}`
                : d.visual?.kind === 'hardware'
                  ? pick(d.visual.headline)
                  : d.visual?.kind === 'gauge'
                    ? `${state.lang === 'zh' ? '本地声纹门禁' : 'Voice Gate'} ${d.visual.value}`
                    : '';
              return `
                <article class="kb-card">
                  <div class="kb-card-top">
                    <div style="display:flex;align-items:center;gap:6px;">
                      ${d.projectTag ? `<span class="tag tag-teal">${esc(pick(d.projectTag))}</span>` : ''}
                      <span>${esc(pick(d.dateFull))} · ${esc(pick(d.place))}</span>
                    </div>
                    <span class="avatar-stack">${avatars}</span>
                  </div>
                  <h3 class="kb-card-title">${esc(pick(d.title))}</h3>
                  ${highlight ? `<div style="display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:3px 10px;border-radius:8px;background:var(--canvas);box-shadow:inset 0 0 0 0.5px var(--sep);font-size:12px;font-weight:620;color:var(--ink);">${esc(highlight)}</div>` : ''}
                  <p style="font-size:12.5px;color:var(--label-2);line-height:1.58;">${esc(pick(d.summary))}</p>

                  ${d.agentHandoffs?.length ? `
                    <div class="agent-handoff-box" style="padding:10px 12px;">
                      <div class="ah-head"><span>${ICONS.spark} ${state.lang === 'zh' ? 'Agent 自动化产出' : 'Agent Handoff Outputs'}</span></div>
                      <div class="ah-list">
                        ${d.agentHandoffs.map((h) => `
                          <div class="ah-row" style="padding:5.5px 9px;">
                            <span class="ah-tool">${esc(h.tool)}</span>
                            <span style="flex:1;min-width:0;font-size:11.5px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(h.title))}</span>
                            <span class="tag tag-green">${esc(pick(h.status))}</span>
                          </div>
                        `).join('')}
                      </div>
                    </div>
                  ` : ''}

                  <div class="kb-card-foot">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span style="font-family:var(--mono);font-size:11px;color:var(--label-3);">${d.editLogs?.length || 1} ${state.lang === 'zh' ? '条修订日志' : 'logs'}</span>
                      ${d.syncedTargets.slice(0, 2).map((tgt) => `<span class="sync-tool-pill">${esc(tgt)}</span>`).join('')}
                    </div>
                    <button type="button" class="btn btn-tinted btn-sm" data-open-capture="${d.id}">${state.lang === 'zh' ? '查看出处与日志 →' : 'View source →'}</button>
                  </div>
                </article>
              `;
            }).join('')}
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    const runQuery = (q) => {
      state.kbQuery = q;
      state.kbAnswer = computeKbAnswer(q);
      renderView();
    };
    $('#kb-query-submit', root)?.addEventListener('click', () => runQuery($('#kb-query-input', root)?.value || ''));
    $('#kb-query-input', root)?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runQuery(e.target.value);
    });
    $$('[data-kb-chip]', root).forEach((b) => b.addEventListener('click', () => runQuery(b.dataset.kbChip)));
    $$('[data-kb-proj]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.kbProjectFilter = b.dataset.kbProj;
        renderView();
      });
    });
    $$('[data-open-capture]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedNoteId = b.dataset.openCapture;
        state.activeTab = 'capture';
        renderAll();
      });
    });
  }

  /* =====================================================================
   * VIEW 3: 待办与每周跟进 (TASKS & WEEKLY FOLLOW-UP DIGEST)
   * ===================================================================== */
  function renderTasksView(root) {
    const vis = visibleNotesForCurrentUser();
    const enrolledList = state.members.filter((m) => m.status === 'enrolled');
    const allTasks = [];
    vis.forEach((d) => {
      d.tasks.forEach((tk) => allTasks.push({ dec: d, task: tk }));
    });

    const openCount = allTasks.filter((x) => !x.task.done).length;
    const autoDoneCount = allTasks.filter((x) => x.task.autoCompleted).length;
    const unassignedCount = allTasks.filter((x) => !x.task.done && !x.task.ownerId).length;

    const filtered = allTasks.filter(({ task }) => {
      if (state.todoFilter === 'mine') return task.ownerId === state.currentAccountId;
      if (state.todoFilter === 'unassigned') return !task.done && !task.ownerId;
      if (state.todoFilter === 'auto-done') return Boolean(task.autoCompleted);
      if (state.todoFilter === 'done') return Boolean(task.done);
      return true;
    });

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navTasks'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '任务自己有人跟 · 再次口头提及自动结单' : 'Tasks follow up themselves · Spoken auto-complete'}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <section class="digest-strip">
            <button type="button" class="digest-tile ${state.todoFilter === 'all' ? 'is-active' : ''}" data-todo-filter="all">
              <div>
                <div class="dt-label">${state.lang === 'zh' ? '本周待跟进清单' : 'Weekly Open Follow-ups'}</div>
                <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">${state.lang === 'zh' ? '含待确认会议与个人备忘' : 'Across meetings & solo memos'}</div>
              </div>
              <span class="dt-num">${openCount}</span>
            </button>
            <button type="button" class="digest-tile ${state.todoFilter === 'auto-done' ? 'is-active' : ''}" data-todo-filter="auto-done">
              <div>
                <div class="dt-label">${state.lang === 'zh' ? '口头提及自动完成 ✓' : 'Spoken Auto-Completed ✓'}</div>
                <div style="font-size:11.5px;color:var(--green-text);margin-top:2px;">${state.lang === 'zh' ? '无需手动勾表，自动回写 Linear' : 'Zero manual check-off needed'}</div>
              </div>
              <span class="dt-num" style="color:var(--green-text);">${autoDoneCount}</span>
            </button>
            <button type="button" class="digest-tile ${state.todoFilter === 'unassigned' ? 'is-active' : ''}" data-todo-filter="unassigned">
              <div>
                <div class="dt-label">${state.lang === 'zh' ? '待认领负责人' : 'Awaiting Owner'}</div>
                <div style="font-size:11.5px;color:var(--amber-text);margin-top:2px;">${state.lang === 'zh' ? '一键指派并写入会议修订日志' : '1-click assign logged to source'}</div>
              </div>
              <span class="dt-num" style="color:${unassignedCount ? 'var(--amber-text)' : 'var(--ink)'};">${unassignedCount}</span>
            </button>
          </section>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div class="apple-seg">
              ${[
                { k: 'all', zh: '全部任务', en: 'All' },
                { k: 'mine', zh: '分配给我', en: 'Mine' },
                { k: 'unassigned', zh: '待认领', en: 'Unassigned' },
                { k: 'auto-done', zh: '口头自动完成', en: 'Auto-done' },
                { k: 'done', zh: '已完成', en: 'Done' }
              ].map((f) => `<button type="button" class="apple-seg-btn ${state.todoFilter === f.k ? 'is-active' : ''}" data-todo-filter="${f.k}">${state.lang === 'zh' ? f.zh : f.en}</button>`).join('')}
            </div>
            <span style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '私密备份中的待办仅本人/双方可见，绝不出现在管理员视图' : 'Private backup tasks remain strictly hidden from workspace admins'}</span>
          </div>

          <section class="apple-card">
            ${filtered.length ? filtered.map(({ dec, task }) => {
              const owner = task.ownerId ? memberById(task.ownerId) : null;
              const srcTag = dec.status === 'pending'
                ? `<span class="tag tag-amber">${state.lang === 'zh' ? '待确认草稿' : 'Draft'}</span>`
                : dec.status === 'private'
                  ? `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '私密' : 'Private'}</span>`
                  : `<span class="tag tag-teal">${state.lang === 'zh' ? '已入库' : 'Synced'}</span>`;
              return `
                <div class="todo-row">
                  <div class="ti-left" style="flex:1;">
                    <button type="button" class="ti-check ${task.done ? 'is-checked' : ''}" data-td-toggle="${task.id}" data-td-note="${dec.id}">${task.done ? '✓' : ''}</button>
                    <div style="min-width:0;">
                      <div class="ti-text ${task.done ? 'is-done' : ''}" style="font-weight:520;">${esc(pick(task.text))}</div>
                      ${task.autoCompleted && task.autoNote ? `<div class="ti-auto-note">${esc(pick(task.autoNote))}</div>` : ''}
                      <div style="display:flex;align-items:center;gap:7px;margin-top:4px;flex-wrap:wrap;">
                        ${srcTag}
                        <button type="button" class="todo-src-link" data-td-open="${dec.id}">${esc(pick(dec.shortTitle))} · ${esc(pick(dec.dateFull))} →</button>
                      </div>
                    </div>
                  </div>
                  <div class="ti-right">
                    ${owner
                      ? `<span style="display:inline-flex;align-items:center;gap:5px;">${renderAvatar(owner, 'sm')}<span>${esc(owner.name.split(' ')[0])}</span></span>`
                      : `<select data-td-assign="${task.id}" data-td-note="${dec.id}" style="height:25px;padding:0 7px;border-radius:7px;border:0.5px solid var(--teal-border);background:var(--teal-surface);color:var(--teal-hover);font-size:11.5px;font-weight:580;">
                          <option value="">${state.lang === 'zh' ? '认领 / 指派…' : 'Assign…'}</option>
                          ${enrolledList.map((em) => `<option value="${em.id}">${esc(em.name.split(' ')[0])}</option>`).join('')}
                        </select>`}
                    <span style="color:var(--label-3);font-size:11.5px;">${esc(pick(task.due))}</span>
                    ${task.tool ? `<span class="sync-tool-pill">${esc(task.tool)}</span>` : ''}
                  </div>
                </div>
              `;
            }).join('') : `<div style="padding:36px;text-align:center;color:var(--label-3);">${state.lang === 'zh' ? '该分类下暂无任务' : 'No tasks in this filter'}</div>`}
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-todo-filter]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.todoFilter = b.dataset.todoFilter;
        renderView();
      });
    });

    $$('[data-td-toggle]', root).forEach((b) => {
      b.addEventListener('click', () => {
        const dec = state.decisions.find((d) => d.id === b.dataset.tdNote);
        const tk = dec?.tasks.find((x) => x.id === b.dataset.tdToggle);
        if (!tk) return;
        tk.done = !tk.done;
        appendEditLog(dec, state.currentAccountId, `${tk.done ? '完成' : '重启'}待办「${pick(tk.text)}」`, `${tk.done ? 'Completed' : 'Reopened'} "${pick(tk.text)}"`);
        renderAll();
      });
    });

    $$('[data-td-assign]', root).forEach((sel) => {
      sel.addEventListener('change', () => {
        const dec = state.decisions.find((d) => d.id === sel.dataset.tdNote);
        const tk = dec?.tasks.find((x) => x.id === sel.dataset.tdAssign);
        if (!tk || !sel.value) return;
        tk.ownerId = sel.value;
        const owner = memberById(sel.value);
        appendEditLog(dec, state.currentAccountId, `在待办清单中将「${pick(tk.text)}」指派给 ${owner?.name}`, `Assigned "${pick(tk.text)}" to ${owner?.name}`);
        renderAll();
        showToast(state.lang === 'zh' ? `已指派给 ${owner?.name}，同步记录至来源会议日志` : `Assigned to ${owner?.name}`);
      });
    });

    $$('[data-td-open]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedNoteId = b.dataset.tdOpen;
        state.activeTab = 'capture';
        renderAll();
      });
    });
  }

  /* =====================================================================
   * VIEW 4: 我的 R1 与声纹 (/product/r1 ALIGNED)
   * ===================================================================== */
  function renderMyR1View(root) {
    const me = signedInMember();
    const dev = myDevice();
    const isMuted = dev?.state === 'muted';
    const meta = dev ? r1StateMeta(dev.state) : null;
    const ncMap = { off: state.lang === 'zh' ? '关闭' : 'Off', standard: state.lang === 'zh' ? '室内标准' : 'Standard', strong: state.lang === 'zh' ? '强效' : 'Strong' };

    let hwVisualHTML = '';
    if (dev) {
      const frameClass = state.hwPhotoMode === 'studio' ? 'is-studio' : state.hwPhotoMode === 'closed' ? 'is-closed' : isMuted ? 'is-macro' : '';
      const photoSrc = state.hwPhotoMode === 'studio'
        ? studioStatePhoto(dev.state)
        : state.hwPhotoMode === 'closed'
          ? 'assets/closedside-1200.webp'
          : isMuted ? 'assets/macro-mute.webp' : mountedPhoto(dev.finish);
      const capText = dev.state === 'muted'
        ? (state.lang === 'zh' ? '物理机械滑键已断电 · 露出高饱和橙标（拔下后仍保持）' : 'Mechanical slider cuts mic circuit · Vivid orange flag')
        : dev.state === 'working'
          ? (state.lang === 'zh' ? '暖琥珀常亮 · 正在 Mac 本机处理团队拾音' : 'Warm amber steady · Processing locally on Mac')
          : (state.lang === 'zh' ? '呼吸绿灯待机 · 32.0 × 5.4 mm 铝合金无电池设计' : 'Breathing green LED · 32.0 × 5.4 mm battery-free aluminum');

      hwVisualHTML = `
        <div class="hw-frame ${frameClass}">
          <img src="${photoSrc}" alt="Rutta Bar R1">
          <div class="hw-glass-pill">
            <span class="led-dot ${meta.ledClass}"></span>
            <span>${finishLabel(dev.finish)} R1 · ${state.lang === 'zh' ? meta.zh : meta.en}</span>
          </div>
          <div class="hw-caption">${esc(capText)}</div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:600;color:var(--label-2);">${state.lang === 'zh' ? 'R1 三态灯语与物理静音演示' : 'R1 3-State LED & Mechanical Mute'}</span>
          <div class="apple-seg">
            <button type="button" class="apple-seg-btn ${dev.state === 'online' || dev.state === 'lid_closed' ? 'is-active' : ''}" data-r1-state="online">${state.lang === 'zh' ? '就绪 · 呼吸绿灯' : 'Ready'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'working' ? 'is-active' : ''}" data-r1-state="working">${state.lang === 'zh' ? '工作中 · 暖琥珀' : 'Working'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'muted' ? 'is-active' : ''}" data-r1-state="muted">${state.lang === 'zh' ? '已静音 · 机械橙标' : 'Muted'}</button>
          </div>
        </div>
      `;
    } else {
      hwVisualHTML = `
        <div class="hw-frame-empty">
          <strong style="color:var(--ink);font-size:14px;">${state.lang === 'zh' ? '纯声纹席位 · 无需个人 R1 亦可参与同步' : 'Voiceprint-Only Seat · No Personal R1 Required'}</strong>
          <p style="max-width:340px;line-height:1.55;">${state.lang === 'zh' ? '你当前未配发个人 Rutta Bar R1。在会议室 B 或项目组多人开会时，同事的 R1 会识别你的本地声纹并将同一份会议备份同步给你。' : 'No personal R1 assigned. Team & Room R1 units recognize your opt-in voiceprint and share the unified meeting backup with you.'}</p>
        </div>
      `;
    }

    const specsStripHTML = `
      <div class="r1-specs-strip" style="margin-top:12px;">
        <div class="r1-spec-pill"><strong>32.0 × 5.4 mm</strong><small>${state.lang === 'zh' ? '铝合金 · 侧探 5.5mm' : 'Aluminum · 5.5 mm'}</small></div>
        <div class="r1-spec-pill"><strong>Ø 0.40 mm ×2</strong><small>${state.lang === 'zh' ? '双独立 MEMS 拾音孔' : 'Dual MEMS pinholes'}</small></div>
        <div class="r1-spec-pill"><strong>15.7 mm 基线</strong><small>${state.lang === 'zh' ? '3D 双麦抑制键盘声' : '3D keyboard rejection'}</small></div>
        <div class="r1-spec-pill"><strong>USB-C 无电池</strong><small>${state.lang === 'zh' ? '免充电 · 即插即用' : 'Battery-free · Direct'}</small></div>
      </div>
    `;

    // Strictly distinguish R1-owner vs voiceprint-only member ("仅公共会议室设备可识别")
    const selfOptionTitle = dev
      ? (state.lang === 'zh' ? '仅我本机（及公共会议室 R1）可识别' : 'My Mac & Room R1s only')
      : (state.lang === 'zh' ? '仅公共会议室设备可识别' : 'Shared Room R1s only');
    const selfOptionDesc = dev
      ? (state.lang === 'zh' ? '与同事在工位旁私聊时，同事电脑上的 R1 遇到你的声音保持静默、不转写也不合并。' : 'Colleagues’ personal R1 units ignore your voice; only your Mac and Room B can capture you.')
      : (state.lang === 'zh' ? '你当前无个人 R1：选择此项后，仅公共会议室 B 的 R1 可识别你，同事个人电脑上的 R1 均忽略你的声音。' : 'No personal R1: only Room B shared R1 recognizes your voice; teammates’ personal R1s ignore you.');

    const cacheOpts = [
      { k: '24h', l: '24h' },
      { k: '7d', l: state.lang === 'zh' ? '7 天' : '7d' },
      { k: '30d', l: state.lang === 'zh' ? '30 天' : '30d' },
      { k: 'text-only', l: state.lang === 'zh' ? '仅留文字' : 'Text only' }
    ];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navMyR1'))} · ${esc(me.name)}</span>
          <span class="pb-meta">${dev ? `Rutta Bar R1 · ${finishLabel(dev.finish)} · USB-C · ${dev.firmware}` : (state.lang === 'zh' ? '纯声纹席位 · 本地加密' : 'Voiceprint-only seat')}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <!-- Left Column: R1 Hardware Studio, 3-State LED & Acoustic Controls -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? 'Rutta Bar R1 硬件实况与声学规格' : 'Rutta Bar R1 Hardware & Specs'}</span>
                ${dev ? `
                  <div class="apple-seg">
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'studio' ? 'is-active' : ''}" data-hw-photo="studio">${state.lang === 'zh' ? 'R1 特写' : 'Studio'}</button>
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'mounted' ? 'is-active' : ''}" data-hw-photo="mounted">${state.lang === 'zh' ? '装机' : 'Mounted'}</button>
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'closed' ? 'is-active' : ''}" data-hw-photo="closed">${state.lang === 'zh' ? '合盖' : 'Lid closed'}</button>
                  </div>
                ` : ''}
              </div>

              <div class="apple-card apple-card-pad">
                ${hwVisualHTML}
                ${specsStripHTML}

                ${dev ? `
                  <div class="db-meter-card" style="margin-top:12px;">
                    <div class="db-top">
                      <span>${state.lang === 'zh' ? '麦克风阵列实时拾音电平（2–4 人桌面覆盖）' : 'Dual-Mic Array Live Level (2–4 person desk)'}</span>
                      <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? (state.lang === 'zh' ? '-∞ dB · 物理静音断电' : '-∞ dB · Muted') : (state.lang === 'zh' ? '-26 dB · 拾音正常' : '-26 dB · Ready')}</span>
                    </div>
                    <div class="db-segs" data-db-segs>
                      ${Array.from({ length: 22 }, (_, i) => `<span class="${i >= 18 ? 'is-peak' : i >= 14 ? 'is-warm' : ''}"></span>`).join('')}
                    </div>
                    <div class="db-scale"><span>-60</span><span>-36</span><span>-18</span><span>-6</span><span>0 dB</span></div>
                  </div>
                ` : ''}
              </div>

              ${dev ? `
                <div class="prop-group">
                  <div class="prop-row">
                    <div>
                      <div style="font-weight:580;color:var(--ink);">${state.lang === 'zh' ? 'macOS 原生 USB 麦克风模式' : 'Native macOS USB Microphone Mode'}</div>
                      <div style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '直接作为 Zoom / Google Meet / Teams / Slack 系统输入麦' : 'Works directly in Zoom, Google Meet, Teams & Slack'}</div>
                    </div>
                    <button type="button" class="switch" id="sw-usb-mic" role="switch" aria-checked="${state.usbCallMicMode}"></button>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '环境降噪档位（15.7 mm 键盘声抑制）' : 'Noise Cancellation'}</span>
                    <div class="apple-seg">
                      ${['off', 'standard', 'strong'].map((k) => `<button type="button" class="apple-seg-btn ${state.noiseCancel === k ? 'is-active' : ''}" data-r1-nc="${k}">${ncMap[k]}</button>`).join('')}
                    </div>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '防爆音自动限幅 (Auto Limiter)' : 'Auto Limiter'}</span>
                    <button type="button" class="switch" id="sw-limiter" role="switch" aria-checked="${state.autoLimiter}"></button>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? 'Mac 合盖休眠继续低功耗待机' : 'Continue standby when lid closed'}</span>
                    <button type="button" class="switch" id="sw-lid" role="switch" aria-checked="${dev.lidStandby}"></button>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? 'R1 固件版本' : 'R1 Firmware'}</span>
                    <span style="display:inline-flex;align-items:center;gap:8px;">
                      <span style="font-family:var(--mono);">${esc(dev.firmware)}</span>
                      <button type="button" class="btn btn-default btn-sm" id="btn-fw-check">${state.lang === 'zh' ? '检查更新' : 'Check'}</button>
                    </span>
                  </div>
                </div>
              ` : ''}
            </div>

            <!-- Right Column: Voiceprint Sovereignty, Local Mac Storage & Live Log -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${esc(t('visLabel'))}</span>
                <span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅本人可改' : 'Personal only'}</span>
              </div>

              <div class="apple-radio-group">
                <button type="button" class="apple-radio-row ${me.visibility === 'team' ? 'is-selected' : ''}" data-my-vis="team">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '允许同团队成员的 R1 识别我（默认）' : 'Allow teammates’ R1 units to recognize me (Default)'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '多人项目会或工位讨论时，同事的 R1 可协同识别并生成唯一共享备份，确认后才入团队录音资产。' : 'Nearby R1 units merge multi-person discussions into 1 shared draft; only enters Voice Assets after confirmation.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
                <button type="button" class="apple-radio-row ${me.visibility === 'self' ? 'is-selected' : ''}" data-my-vis="self">
                  <div>
                    <div class="rr-title">${esc(selfOptionTitle)}</div>
                    <div class="rr-desc">${esc(selfOptionDesc)}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
                <button type="button" class="apple-radio-row ${me.visibility === 'pause30' ? 'is-selected' : ''}" data-my-vis="pause30">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '临时暂停识别 30 分钟' : 'Pause voice recognition for 30 minutes'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '聊私人话题时一键开启，30 分钟内团队所有 R1 均忽略你的声音，到期自动恢复。' : 'All workspace R1 units ignore your voice for 30 minutes, then resume automatically.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
              </div>

              <div class="apple-section-label" style="margin-top:4px;">
                <span>${state.lang === 'zh' ? '本机声纹与本地原声缓存' : 'Local Voiceprint & Mac Audio Cache'}</span>
              </div>

              <div class="prop-group">
                <div class="prop-row" style="background:var(--teal-surface);">
                  <span style="color:var(--teal-hover);font-weight:560;">${ICONS.shield} ${state.lang === 'zh' ? '原始录音留在本机 Mac，默认不上传、不用于训练 AI 模型' : 'Raw audio stays on your Mac · Never uploaded · Never trains AI'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '个人声纹特征样本' : 'Personal voiceprint sample'}</span>
                  <span style="display:inline-flex;align-items:center;gap:10px;">
                    <span class="mini-sig">${(me.bars || [48, 72, 60, 82, 54, 76, 62]).map((h) => `<span style="height:${Math.round(h * 0.16)}px;"></span>`).join('')}</span>
                    <button type="button" class="btn btn-default btn-sm" id="btn-recalibrate-self">${state.lang === 'zh' ? '重新校准' : 'Recalibrate'}</button>
                  </span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '本机原声缓存保留周期' : 'Local Mac audio retention'}</span>
                  <div class="apple-seg">
                    ${cacheOpts.map((co) => `<button type="button" class="apple-seg-btn ${state.localAudioCache === co.k ? 'is-active' : ''}" data-cache-opt="${co.k}">${esc(co.l)}</button>`).join('')}
                  </div>
                </div>
              </div>

              <div class="apple-section-label" style="margin-top:4px;">
                <span>${state.lang === 'zh' ? '本机声纹门禁与最近同步实况' : 'Local Voiceprint Gate Activity'}</span>
              </div>
              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '今日 14:19 · Q4 项目对齐会' : 'Today 14:19 · Q4 Project Sync'}</span>
                  <span class="tag tag-teal">${state.lang === 'zh' ? '3 台 R1 合并 · 0 重复' : '3 R1s merged'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '未入库访客声音本机拦截（阈值 0.86）' : 'Unmatched visitor voices dropped (0.86)'}</span>
                  <span style="font-family:var(--mono);color:var(--label-2);">${state.droppedUnmatchedToday} ${state.lang === 'zh' ? '次 · 0 留存' : 'dropped'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '空间管理员原声访问权限' : 'Admin raw audio access'}</span>
                  <span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '架构级禁止' : 'Blocked by design'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-hw-photo]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.hwPhotoMode = b.dataset.hwPhoto;
        renderView();
      });
    });

    $$('[data-r1-state]', root).forEach((b) => {
      b.addEventListener('click', () => {
        if (!dev) return;
        setDevicePhysicalState(dev, b.dataset.r1State);
      });
    });

    $('#sw-usb-mic', root)?.addEventListener('click', () => {
      state.usbCallMicMode = !state.usbCallMicMode;
      renderView();
      showToast(state.lang === 'zh'
        ? (state.usbCallMicMode ? '已启用 macOS 原生 USB 麦克风模式（支持 Zoom/Meet/Slack）' : '已关闭原生 USB 麦克风模式')
        : `macOS USB mic mode ${state.usbCallMicMode ? 'enabled' : 'disabled'}`);
    });

    $$('[data-r1-nc]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.noiseCancel = b.dataset.r1Nc;
        renderView();
      });
    });

    $('#sw-limiter', root)?.addEventListener('click', () => {
      state.autoLimiter = !state.autoLimiter;
      renderView();
    });

    $('#sw-lid', root)?.addEventListener('click', () => {
      if (!dev) return;
      dev.lidStandby = !dev.lidStandby;
      renderView();
    });

    $('#btn-fw-check', root)?.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? 'Rutta Bar R1 固件 v1.4.2 已是最新版本' : 'R1 firmware v1.4.2 is up to date');
    });

    $$('[data-my-vis]', root).forEach((b) => {
      b.addEventListener('click', () => {
        me.visibility = b.dataset.myVis;
        renderAll();
        showToast(state.lang === 'zh' ? '已更新个人声纹识别范围' : 'Updated voiceprint scope');
      });
    });

    $$('[data-cache-opt]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.localAudioCache = b.dataset.cacheOpt;
        renderView();
        showToast(state.lang === 'zh' ? `已切换为：${retentionLabel()}` : retentionLabel());
      });
    });

    $('#btn-recalibrate-self', root)?.addEventListener('click', () => openEnrollModal(me.id));
  }

  /* =====================================================================
   * VIEW 5: 空间概览 (ADMIN OVERVIEW · 100% FLUID WIDTH, RUTTA TEAL)
   * ===================================================================== */
  function renderOverviewView(root) {
    const isWeek = state.overviewRange === 'week';
    const chartData = isWeek
      ? [
          { label: state.lang === 'zh' ? '周一' : 'Mon', total: 8, confirmed: 7 },
          { label: state.lang === 'zh' ? '周二' : 'Tue', total: 11, confirmed: 9 },
          { label: state.lang === 'zh' ? '周三' : 'Wed', total: 14, confirmed: 12 },
          { label: state.lang === 'zh' ? '周四' : 'Thu', total: 12, confirmed: 10 },
          { label: state.lang === 'zh' ? '周五' : 'Fri', total: 9, confirmed: 8 },
          { label: state.lang === 'zh' ? '周六' : 'Sat', total: 2, confirmed: 2 },
          { label: state.lang === 'zh' ? '周日' : 'Sun', total: 1, confirmed: 1 }
        ]
      : [
          { label: 'W1', total: 38, confirmed: 31 },
          { label: 'W2', total: 46, confirmed: 39 },
          { label: 'W3', total: 52, confirmed: 44 },
          { label: 'W4', total: 57, confirmed: 49 }
        ];

    const safeIdx = Math.min(state.selectedChartIdx, chartData.length - 1);
    const focusBar = chartData[safeIdx];
    const maxVal = Math.max(...chartData.map((d) => d.total), 10);
    const syncedCount = voiceAssetNotes().length;
    const mutedBars = state.devices.filter((d) => d.state === 'muted').length;
    const enrolledCount = state.members.filter((m) => m.status === 'enrolled').length;

    const scenes = [
      { color: '#2F95A0', pct: 46, zh: '工位旁 2 分钟口头决策与快速对齐', en: '2-min desk chats & corridor decisions' },
      { color: '#111214', pct: 34, zh: '多人多 R1 项目对齐会（同频去重）', en: 'Multi-R1 project team syncs' },
      { color: '#F59E0B', pct: 20, zh: 'USB 原生线上会议与会议室 B', en: 'USB online calls & Room B' }
    ];

    const flows = [
      { name: 'Notion', pct: 86, val: isWeek ? '22 篇' : '89 篇', color: '#111214' },
      { name: 'Linear', pct: 94, val: isWeek ? '34 条' : '132 条', color: '#2F95A0' },
      { name: 'Slack', pct: 72, val: isWeek ? '19 条' : '74 条', color: '#4A154B' },
      { name: 'GitHub / Jira', pct: 58, val: isWeek ? '11 PR/单' : '43 PR/单', color: '#0052CC' },
      { name: 'MCP / Agent', pct: 66, val: isWeek ? '16 次调用' : '61 次调用', color: '#22C55E' }
    ];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navOverview'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '脱敏协作 ROI 与本地原声合规 · 零员工监控' : 'Aggregated ROI & Local Privacy · Zero Surveillance'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="apple-seg">
            <button type="button" class="apple-seg-btn ${isWeek ? 'is-active' : ''}" data-ov-range="week">${state.lang === 'zh' ? '近 7 天' : '7 Days'}</button>
            <button type="button" class="apple-seg-btn ${!isWeek ? 'is-active' : ''}" data-ov-range="month">${state.lang === 'zh' ? '近 30 天' : '30 Days'}</button>
          </div>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="ov-wrap">
          <section class="ov-kpi-grid">
            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '已确认团队录音资产' : 'Confirmed Voice Assets'}</span>
                <span class="ov-kpi-delta">+18%</span>
              </div>
              <div class="ov-kpi-val">${isWeek ? (46 + syncedCount) : (160 + syncedCount)}<small>${state.lang === 'zh' ? '条' : 'assets'}</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '仅统计当事确认后的结构化共识' : 'Participant-confirmed consensus only'}</div>
            </div>
            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '当事确认入库率' : 'Participant Confirm Rate'}</span>
                <span class="ov-kpi-delta">84%</span>
              </div>
              <div class="ov-kpi-val">84<small>%</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '其余 16% 保留为个人/1v1 私密备份' : 'Remaining 16% kept strictly private'}</div>
            </div>
            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '待办自动跟进与结单' : 'Auto-Tracked Actions'}</span>
                <span class="ov-kpi-delta">92%</span>
              </div>
              <div class="ov-kpi-val">92<small>%</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '含口头提及「已发/已做」自动勾掉' : 'Includes spoken auto-completions'}</div>
            </div>
            <div class="ov-kpi">
              <div class="ov-kpi-head">
                <span>${state.lang === 'zh' ? '多 R1 同频合并去重' : 'Multi-R1 Deduplication'}</span>
                <span class="ov-kpi-delta">0 重复</span>
              </div>
              <div class="ov-kpi-val">${isWeek ? 14 : 58}<small>${state.lang === 'zh' ? '场' : 'syncs'}</small></div>
              <div class="ov-kpi-sub">${state.lang === 'zh' ? '多台 R1 在场仅生成 1 份统一备份' : 'Nearby R1s merge into 1 backup'}</div>
            </div>
          </section>

          <section class="ov-mid-grid">
            <div class="ov-panel">
              <div class="ov-panel-head">
                <div>
                  <h3>${state.lang === 'zh' ? '团队录音资产沉淀趋势' : 'Confirmed Voice Asset Trend'}</h3>
                  <p>${state.lang === 'zh' ? '点击柱形查看当日采集备份与当事确认入库对比' : 'Click any bar to inspect captures vs confirmed assets'}</p>
                </div>
                <div class="ov-legend">
                  <span><i style="background:rgba(47,149,160,0.24);"></i>${state.lang === 'zh' ? '草稿与私密' : 'Draft/Private'}</span>
                  <span><i style="background:var(--teal);"></i>${state.lang === 'zh' ? '已确认入库' : 'Confirmed'}</span>
                </div>
              </div>

              <div class="ov-chart-focus">
                <span><strong>${esc(focusBar.label)}</strong> · ${state.lang === 'zh' ? `共产生 ${focusBar.total} 份备份，其中 ${focusBar.confirmed} 份经当事确认入库` : `${focusBar.total} backups, ${focusBar.confirmed} confirmed`}</span>
                <span class="tag tag-teal">${Math.round((focusBar.confirmed / focusBar.total) * 100)}% ${state.lang === 'zh' ? '入库' : 'synced'}</span>
              </div>

              <div class="ov-chart-area">
                <div class="ov-grid-lines">
                  <div class="ov-grid-line"><span>${maxVal}</span><i></i></div>
                  <div class="ov-grid-line"><span>${Math.round(maxVal / 2)}</span><i></i></div>
                  <div class="ov-grid-line"><span>0</span><i></i></div>
                </div>
                <div class="ov-bars-row" style="grid-template-columns:repeat(${chartData.length},1fr);">
                  ${chartData.map((d, idx) => {
                    const totH = Math.max(12, Math.round((d.total / maxVal) * 124));
                    const confPct = Math.round((d.confirmed / d.total) * 100);
                    return `
                      <button type="button" class="ov-bar-col ${idx === safeIdx ? 'is-active' : ''}" data-chart-idx="${idx}">
                        <div class="ov-bar-track">
                          <div class="ov-bar-total" style="height:${totH}px;">
                            <div class="ov-bar-confirmed" style="height:${confPct}%;"></div>
                          </div>
                        </div>
                        <span class="ov-bar-label">${esc(d.label)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="ov-panel">
              <div class="ov-panel-head">
                <div>
                  <h3>${state.lang === 'zh' ? '协作场景分布与工具流向' : 'Capture Scenes & Downstream Flow'}</h3>
                  <p>${state.lang === 'zh' ? '从桌边口头拍板到 Notion / Linear / GitHub 自动流转' : 'From desk conversations to connected tools & Agents'}</p>
                </div>
              </div>

              <div class="ov-storage-bar">
                ${scenes.map((s) => `<i style="width:${s.pct}%;background:${s.color};"></i>`).join('')}
              </div>
              <div class="ov-scene-list">
                ${scenes.map((s) => `
                  <div class="ov-scene-row">
                    <span class="ov-scene-left"><i class="ov-scene-dot" style="background:${s.color};"></i>${esc(state.lang === 'zh' ? s.zh : s.en)}</span>
                    <span class="ov-scene-pct">${s.pct}%</span>
                  </div>
                `).join('')}
              </div>

              <div class="ov-divider"></div>

              <div class="ov-flow-list">
                ${flows.map((fl) => `
                  <div class="ov-flow-row">
                    <span class="ov-flow-name">${esc(fl.name)}</span>
                    <div class="ov-flow-track"><div class="ov-flow-fill" style="width:${fl.pct}%;background:${fl.color};"></div></div>
                    <span class="ov-flow-val">${esc(fl.val)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <section class="ov-trust-card">
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${ICONS.shield} ${state.lang === 'zh' ? '原声本机留存率' : 'Local Mac Audio Rate'}</div>
              <div class="ov-trust-val">100%</div>
              <div class="ov-trust-note">${esc(retentionLabel())}</div>
            </div>
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${state.lang === 'zh' ? '今日拦截未入库访客' : 'Unmatched Voices Dropped'}</div>
              <div class="ov-trust-val">${state.droppedUnmatchedToday} ${state.lang === 'zh' ? '次' : ''}</div>
              <div class="ov-trust-note">${state.lang === 'zh' ? '声纹阈值 0.86 · 内存即弃' : '0.86 gate · Discarded in RAM'}</div>
            </div>
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${state.lang === 'zh' ? '当前物理静音 R1' : 'Hardware-Muted R1s'}</div>
              <div class="ov-trust-val">${mutedBars} / ${state.devices.length}</div>
              <div class="ov-trust-note">${state.lang === 'zh' ? '机械断电 · 管理员仅只读' : 'Mechanical cutoff · Read-only'}</div>
            </div>
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${state.lang === 'zh' ? '已授权白名单席位' : 'Active Voiceprint Seats'}</div>
              <div class="ov-trust-val">${enrolledCount} / ${state.members.length}</div>
              <div class="ov-trust-note">${state.lang === 'zh' ? '支持纯声纹席位随时退出' : 'Opt-in only · Revocable anytime'}</div>
            </div>
          </section>

          <div class="ov-privacy-pledge">
            ${ICONS.lock}
            <span>${state.lang === 'zh' ? '零员工监控承诺：本页仅呈现聚合协作效能指标。空间管理员无法调取任何成员的本机原始录音、未确认草稿、个人备忘或 1v1 私密备份。' : 'Zero-surveillance pledge: Only aggregated workspace metrics are shown. Admins can never view raw Mac audio, unconfirmed drafts, or private backups.'}</span>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-ov-range]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.overviewRange = b.dataset.ovRange;
        state.selectedChartIdx = 0;
        renderView();
      });
    });
    $$('[data-chart-idx]', root).forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedChartIdx = Number(b.dataset.chartIdx);
        renderView();
      });
    });
  }

  /* =====================================================================
   * VIEW 6: 声纹白名单 (ADMIN VOICEPRINT ROSTER)
   * ===================================================================== */
  function renderMembersView(root) {
    const q = state.memberSearch.trim().toLowerCase();
    const filtered = state.members.filter((m) => {
      if (state.memberFilter !== 'all' && m.status !== state.memberFilter) return false;
      if (!q) return true;
      return (m.name + m.email + pick(m.role)).toLowerCase().includes(q);
    });

    if (!filtered.some((m) => m.id === state.selectedMemberId)) {
      state.selectedMemberId = filtered[0]?.id || state.members[0]?.id;
    }
    const sel = memberById(state.selectedMemberId);
    const selDev = sel?.deviceId ? deviceById(sel.deviceId) : null;

    const statusTag = (st) => {
      if (st === 'enrolled') return `<span class="tag tag-green">${state.lang === 'zh' ? '已生效' : 'Enrolled'}</span>`;
      if (st === 'invited') return `<span class="tag tag-amber">${state.lang === 'zh' ? '待本机校准' : 'Invited'}</span>`;
      return `<span class="tag tag-neutral">${state.lang === 'zh' ? '已停用' : 'Paused'}</span>`;
    };

    const visLabel = (m) => {
      if (m.visibility === 'team') return t('visTeam');
      if (m.visibility === 'self') return selfVisShort(m);
      return t('visPause');
    };

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navMembers'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '仅识别已同意加入成员 · 未入库访客自动忽略' : 'Opt-in teammates only · Unmatched voices ignored'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-enroll">${ICONS.plus} ${state.lang === 'zh' ? '添加成员' : 'Add Member'}</button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="split-layout">
        <section class="col-list">
          <div class="list-filter-row">
            <div class="apple-seg">
              ${[
                { k: 'all', zh: '全部', en: 'All' },
                { k: 'enrolled', zh: '已生效', en: 'Enrolled' },
                { k: 'invited', zh: '待校准', en: 'Invited' },
                { k: 'paused', zh: '已停用', en: 'Paused' }
              ].map((f) => `<button type="button" class="apple-seg-btn ${state.memberFilter === f.k ? 'is-active' : ''}" data-mem-filter="${f.k}">${state.lang === 'zh' ? f.zh : f.en}</button>`).join('')}
            </div>
            <div class="search-field" style="max-width:210px;">
              ${ICONS.search}
              <input type="search" id="mem-search" placeholder="${state.lang === 'zh' ? '搜索姓名或岗位…' : 'Search roster…'}" value="${esc(state.memberSearch)}">
            </div>
          </div>

          <div class="scroll-y">
            <div class="roster-pad">
              <div class="apple-card">
                <table class="roster-table">
                  <thead>
                    <tr>
                      <th>${state.lang === 'zh' ? '成员' : 'Member'}</th>
                      <th>${state.lang === 'zh' ? '配发 R1' : 'Assigned R1'}</th>
                      <th>${state.lang === 'zh' ? '个人识别范围' : 'Scope'}</th>
                      <th>${state.lang === 'zh' ? '状态' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered.map((m) => {
                      const md = m.deviceId ? deviceById(m.deviceId) : null;
                      return `
                        <tr class="${sel?.id === m.id ? 'is-selected' : ''} ${m.status === 'paused' ? 'is-inactive' : ''}" data-sel-mem="${m.id}">
                          <td>
                            <div class="member-cell">
                              ${renderAvatar(m, 'md')}
                              <div>
                                <div class="mc-name">${esc(m.name)}</div>
                                <div class="mc-sub">${esc(pick(m.role))}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            ${md
                              ? `<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;"><i class="swatch sw-${md.finish}"></i>${finishLabel(md.finish)} R1</span>`
                              : `<span style="font-size:12px;color:var(--label-3);">${t('finishNone')}</span>`}
                          </td>
                          <td><span class="tag tag-neutral">${esc(visLabel(m))}</span></td>
                          <td>${statusTag(m.status)}</td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <aside class="col-detail">
          <div class="scroll-y">
            <div class="inspector-pad">
              ${sel ? `
                <div class="apple-card apple-card-pad" style="display:flex;flex-direction:column;gap:14px;">
                  <div style="display:flex;align-items:center;gap:12px;">
                    ${renderAvatar(sel, 'lg')}
                    <div style="min-width:0;flex:1;">
                      <div style="font-family:var(--display);font-size:16px;font-weight:660;">${esc(sel.name)}</div>
                      <div style="font-size:12px;color:var(--label-3);">${esc(pick(sel.role))}</div>
                      <div style="font-size:11.5px;color:var(--label-3);font-family:var(--mono);">${esc(sel.email)}</div>
                    </div>
                  </div>

                  <div class="prop-group" style="box-shadow:inset 0 0 0 0.5px var(--sep);">
                    <div class="prop-row"><span>${state.lang === 'zh' ? '声纹白名单状态' : 'Voiceprint Status'}</span><span>${statusTag(sel.status)}</span></div>
                    <div class="prop-row">
                      <span>${state.lang === 'zh' ? '声纹特征摘要' : 'Signature'}</span>
                      <span>${sel.bars?.length ? `<span class="mini-sig">${sel.bars.map((h) => `<span style="height:${Math.round(h * 0.16)}px;"></span>`).join('')}</span>` : (state.lang === 'zh' ? '待本人 Mac 校准' : 'Pending local calibration')}</span>
                    </div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '本人设定范围（只读）' : 'Member Scope (Read-only)'}</span><span>${esc(visLabel(sel))}</span></div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '绑定 R1 硬件' : 'Assigned R1'}</span><span>${selDev ? `${finishLabel(selDev.finish)} R1 (${selDev.firmware})` : t('finishNone')}</span></div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '最近活跃' : 'Last Heard'}</span><span>${esc(pick(sel.lastHeard))}</span></div>
                  </div>

                  <div style="display:flex;flex-wrap:wrap;gap:7px;">
                    <button type="button" class="btn btn-default btn-sm" id="btn-mem-recal">${state.lang === 'zh' ? '当面校准声纹' : 'Calibrate'}</button>
                    <button type="button" class="btn btn-default btn-sm" id="btn-mem-toggle">${sel.status === 'paused' ? (state.lang === 'zh' ? '恢复识别' : 'Resume') : (state.lang === 'zh' ? '暂停席位' : 'Pause')}</button>
                    ${!sel.isAdmin ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--red);margin-left:auto;" id="btn-mem-remove">${state.lang === 'zh' ? '移除声纹' : 'Remove'}</button>` : ''}
                  </div>
                </div>

                <div class="early-perk-box">
                  <strong>${ICONS.lock} ${state.lang === 'zh' ? '管理员权限边界' : 'Admin Boundary'}</strong>
                  <span>${state.lang === 'zh' ? '你只能维护声纹白名单与配发 R1 硬件；无法更改成员的「个人识别范围」，亦无法查看任何人的私密备份或本机原始录音。' : 'Admins manage seats and hardware assignment only — personal voice scope, private backups, and local Mac audio are strictly off-limits.'}</span>
                </div>
              ` : ''}
            </div>
          </div>
        </aside>
      </div>
    `;

    wireHardwareCapsule(root);

    $('#btn-open-enroll', root)?.addEventListener('click', () => openEnrollModal(null));
    $$('[data-mem-filter]', root).forEach((b) => {
      b.addEventListener('click', () => { state.memberFilter = b.dataset.memFilter; renderView(); });
    });
    $('#mem-search', root)?.addEventListener('input', (e) => {
      state.memberSearch = e.target.value;
      renderView();
      const inp = $('#mem-search', root);
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    $$('[data-sel-mem]', root).forEach((tr) => {
      tr.addEventListener('click', () => { state.selectedMemberId = tr.dataset.selMem; renderView(); });
    });

    if (!sel) return;
    $('#btn-mem-recal', root)?.addEventListener('click', () => openEnrollModal(sel.id));
    $('#btn-mem-toggle', root)?.addEventListener('click', () => {
      sel.status = sel.status === 'paused' ? 'enrolled' : 'paused';
      renderAll();
      showToast(state.lang === 'zh' ? `${sel.name} 席位状态已更新` : `Updated ${sel.name}`);
    });
    $('#btn-mem-remove', root)?.addEventListener('click', () => {
      pendingDeleteMemberId = sel.id;
      $('#delete-desc').textContent = state.lang === 'zh'
        ? `确认将「${sel.name}」移出声纹白名单？${selDev ? `其名下的 ${finishLabel(selDev.finish)} R1 将自动解绑为公共待分配设备。` : ''}`
        : `Remove ${sel.name} from the voiceprint roster?`;
      $('#delete-modal').hidden = false;
    });
  }

  /* =====================================================================
   * VIEW 7: R1 设备池 (ADMIN R1 FLEET · STRICT READ-ONLY MUTE + REASSIGN)
   * ===================================================================== */
  function renderDevicesView(root) {
    const dev = deviceById(state.selectedDeviceId) || state.devices[0];
    const owner = dev.ownerId ? memberById(dev.ownerId) : null;
    const meta = r1StateMeta(dev.state);
    const enrolledList = state.members.filter((m) => m.status === 'enrolled');

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navDevices'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? `${state.devices.length} 台 Rutta Bar R1 · 硬件静音仅只读，支持设备资产转派` : `${state.devices.length} R1 units · Read-only physical mute & asset transfer`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default btn-sm" id="btn-sim-visitor">${state.lang === 'zh' ? '模拟访客拦截' : 'Test Visitor Gate'}</button>
          <button type="button" class="btn btn-tinted btn-sm" id="btn-sim-multibar">${state.lang === 'zh' ? '模拟 3 台 R1 同频合并' : 'Test Multi-R1 Dedup'}</button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          ${state.multiBarSync ? `
            <div class="sync-banner">
              <span class="led-dot is-speaking"></span>
              <span>${state.lang === 'zh' ? '多机同频协同中：Maya · Leo · Sam 的 3 台 R1 检测到处于同一会议室，已自动选举最优信号源合并为唯一 1 份备份，绝不产生重复记录。' : 'Multi-R1 Dedup Active: 3 nearby R1 units detected in the same room and merged into 1 single backup with zero duplicates.'}</span>
              <button type="button" class="btn btn-default btn-sm" style="margin-left:auto;" id="btn-close-multibar">${state.lang === 'zh' ? '结束演示' : 'Dismiss'}</button>
            </div>
          ` : ''}

          ${state.visitorGateActive ? `
            <div class="sync-banner is-visitor">
              <span class="led-dot is-ready"></span>
              <span>${state.lang === 'zh' ? `本机门禁生效：检测到 1 位未入库访客声音（相似度 0.41 < 0.86），已在 Mac 内存即时丢弃，全组 R1 保持绿灯待机（今日累计拦截 ${state.droppedUnmatchedToday} 次）。` : `Local Voice Gate: 1 unmatched visitor voice (0.41 < 0.86) discarded in Mac RAM (${state.droppedUnmatchedToday} dropped today).`}</span>
              <button type="button" class="btn btn-default btn-sm" style="margin-left:auto;" id="btn-close-visitor">${state.lang === 'zh' ? '关闭提示' : 'Dismiss'}</button>
            </div>
          ` : ''}

          <section class="device-cards">
            ${state.devices.map((d) => {
              const dm = r1StateMeta(d.state);
              const dOwner = d.ownerId ? memberById(d.ownerId) : null;
              const isSyncing = state.multiBarSync && ['bar-silver', 'bar-midnight', 'bar-sky'].includes(d.id);
              return `
                <button type="button" class="dev-card ${dev.id === d.id ? 'is-selected' : ''} ${isSyncing ? 'is-syncing' : ''}" data-sel-dev="${d.id}">
                  <img class="dc-photo" src="${d.state === 'muted' ? 'assets/macro-mute.webp' : mountedPhoto(d.finish)}" alt="${esc(pick(d.name))}">
                  <div class="dc-body">
                    <div class="dc-top">
                      <span class="led-dot ${isSyncing ? 'is-speaking' : dm.ledClass}"></span>
                      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(d.name))}</span>
                    </div>
                    <div class="dc-sub" style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                      <span><i class="swatch sw-${d.finish}" style="margin-right:4px;vertical-align:-1px;"></i>${dOwner ? esc(dOwner.name.split(' ')[0]) : (state.lang === 'zh' ? '公共会议室' : 'Shared Room')}</span>
                      <span style="font-family:var(--mono);font-size:10px;">${esc(d.firmware)}</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </section>

          <section class="two-col-section">
            <div class="apple-card apple-card-pad" style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div>
                  <h3 style="font-family:var(--display);font-size:16px;font-weight:660;">${esc(pick(dev.name))}</h3>
                  <p style="font-size:12px;color:var(--label-3);margin-top:2px;">Rutta Bar R1 · ${finishLabel(dev.finish)} · ${esc(pick(dev.location))}</p>
                </div>
                <span class="tag ${meta.tagClass}">${state.lang === 'zh' ? meta.zh : meta.en}</span>
              </div>
              <div class="hw-frame is-studio">
                <img src="${studioStatePhoto(dev.state)}" alt="Rutta Bar R1">
                <div class="hw-glass-pill"><span class="led-dot ${meta.ledClass}"></span><span>${state.lang === 'zh' ? meta.zh : meta.en}</span></div>
              </div>
              <div class="r1-specs-strip">
                <div class="r1-spec-pill"><strong>32.0 × 5.4 mm</strong><small>${state.lang === 'zh' ? '机身尺寸' : 'Dimensions'}</small></div>
                <div class="r1-spec-pill"><strong>Ø 0.40 mm ×2</strong><small>${state.lang === 'zh' ? '双孔阵列' : 'Dual pinholes'}</small></div>
                <div class="r1-spec-pill"><strong>${esc(dev.firmware)}</strong><small>${state.lang === 'zh' ? '固件版本' : 'Firmware'}</small></div>
                <div class="r1-spec-pill"><strong>USB-C</strong><small>${state.lang === 'zh' ? '无电池直连' : 'Battery-free'}</small></div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '硬件资产归属与只读遥测' : 'Asset Reassignment & Read-Only Telemetry'}</span>
              </div>

              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '当前分配归属（可转派）' : 'Assigned Owner (Transferable)'}</span>
                  <select id="sel-dev-owner" style="height:28px;padding:0 9px;border-radius:7px;border:0.5px solid var(--sep-strong);background:#FFFFFF;font-size:12px;font-weight:560;">
                    <option value="" ${!dev.ownerId ? 'selected' : ''}>${state.lang === 'zh' ? '公共会议室共享设备' : 'Shared Conference Room'}</option>
                    ${enrolledList.map((em) => `<option value="${em.id}" ${dev.ownerId === em.id ? 'selected' : ''}>${esc(em.name)} (${esc(pick(em.role).split('·')[0].trim())})</option>`).join('')}
                  </select>
                </div>
                <div class="prop-row">
                  <div>
                    <div style="font-weight:580;color:var(--ink);">${state.lang === 'zh' ? '物理机械静音滑键状态' : 'Physical Mechanical Mute Slider'}</div>
                    <div style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '硬件级电路断开，管理员绝无法远程取消或强制开启麦克风' : 'Hardware circuit cutoff — admins can never remotely toggle mute'}</div>
                  </div>
                  <span class="tag ${dev.state === 'muted' ? 'tag-orange' : 'tag-green'}">${ICONS.lock} ${dev.state === 'muted' ? (state.lang === 'zh' ? '已静音（只读）' : 'Muted (Read-only)') : (state.lang === 'zh' ? '未静音（只读）' : 'Live (Read-only)')}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? 'macOS 原生 USB 麦克风' : 'macOS Native USB Mic'}</span>
                  <span>${dev.usbMicActive ? (state.lang === 'zh' ? '已就绪 · Zoom/Meet/Teams' : 'Ready') : (state.lang === 'zh' ? '未启用' : 'Off')}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? 'Mac 合盖低功耗待机' : 'Lid-Closed Standby'}</span>
                  <span>${dev.lidStandby ? (state.lang === 'zh' ? '已开启' : 'Enabled') : (state.lang === 'zh' ? '已关闭' : 'Off')}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '设备音频处理位置' : 'Audio Processing Location'}</span>
                  <span class="tag tag-teal">${owner ? `${esc(owner.name.split(' ')[0])} 本机 Mac` : (state.lang === 'zh' ? '会议室 B Mac mini 本机' : 'Room B Mac mini')}</span>
                </div>
              </div>

              <div class="early-perk-box">
                <strong>${ICONS.shield} ${state.lang === 'zh' ? 'R1 硬件安全边界说明' : 'R1 Hardware Security Guarantee'}</strong>
                <span>${state.lang === 'zh' ? 'Rutta Bar R1 没有任何远程唤醒或后台静默录音通道。每台 R1 顶部 LED 与侧边机械橙标均直接受物理电路控制，员工一眼即可确认当前状态。' : 'R1 has no remote wake or silent capture channel. Both the LED indicator and vivid orange mute flag are hardware-driven.'}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-sel-dev]', root).forEach((b) => {
      b.addEventListener('click', () => { state.selectedDeviceId = b.dataset.selDev; renderView(); });
    });

    $('#btn-sim-multibar', root)?.addEventListener('click', () => {
      state.multiBarSync = !state.multiBarSync;
      renderView();
    });
    $('#btn-close-multibar', root)?.addEventListener('click', () => {
      state.multiBarSync = false;
      renderView();
    });

    $('#btn-sim-visitor', root)?.addEventListener('click', () => {
      state.visitorGateActive = true;
      state.droppedUnmatchedToday += 1;
      renderView();
      showToast(state.lang === 'zh' ? '本机门禁已实时丢弃 1 条未入库访客声音' : 'Local gate dropped 1 unmatched visitor voice');
    });
    $('#btn-close-visitor', root)?.addEventListener('click', () => {
      state.visitorGateActive = false;
      renderView();
    });

    $('#sel-dev-owner', root)?.addEventListener('change', (e) => {
      const newOwnerId = e.target.value || null;
      // Clear previous owner's binding to this device
      state.members.forEach((m) => { if (m.deviceId === dev.id) m.deviceId = null; });
      if (newOwnerId) {
        const nextOwner = memberById(newOwnerId);
        // Unbind any old device that nextOwner had
        if (nextOwner?.deviceId) {
          const oldDev = deviceById(nextOwner.deviceId);
          if (oldDev) { oldDev.ownerId = null; oldDev.kind = 'shared'; }
        }
        dev.ownerId = newOwnerId;
        dev.kind = 'personal';
        dev.name = { zh: `${nextOwner.name.split(' ')[0]} 的 MacBook Air`, en: `${nextOwner.name.split(' ')[0]}’s MacBook Air` };
        nextOwner.deviceId = dev.id;
        showToast(state.lang === 'zh' ? `已将该台 ${finishLabel(dev.finish)} R1 转派给 ${nextOwner.name}` : `Reassigned R1 to ${nextOwner.name}`);
      } else {
        dev.ownerId = null;
        dev.kind = 'shared';
        dev.name = { zh: `公共会议室 · ${finishLabel(dev.finish)} R1`, en: `Shared Room · ${finishLabel(dev.finish)} R1` };
        showToast(state.lang === 'zh' ? `已将该台 ${finishLabel(dev.finish)} R1 设为公共会议室设备` : 'Assigned R1 as Shared Room unit');
      }
      renderAll();
    });
  }

  /* =====================================================================
   * VIEW 8: 隐私与集成 (ADMIN WORKSPACE PRIVACY, TOOLS & EARLY-BIRD PLAN)
   * ===================================================================== */
  function renderWorkspaceView(root) {
    const toolBrandClass = {
      notion: 'tm-notion',
      linear: 'tm-linear',
      slack: 'tm-slack',
      jira: 'tm-jira',
      github: 'tm-github'
    };
    const toolMark = { notion: 'N', linear: 'L', slack: '#', jira: 'J', github: 'GH' };

    const agents = [
      { name: 'Claude', role: state.lang === 'zh' ? '方案起草 & 检索' : 'Specs & Q&A' },
      { name: 'Codex', role: state.lang === 'zh' ? '自动开初始 PR' : 'Scaffold PRs' },
      { name: 'Gemini', role: state.lang === 'zh' ? '多维决策核对' : 'Decision Review' },
      { name: 'Cursor', role: state.lang === 'zh' ? '代码上下文注入' : 'IDE Context' }
    ];

    const localInterfaces = [
      { badge: 'MCP', code: 'rutta-mcp --source local-voice-assets --confirmed-only' },
      { badge: 'CLI', code: 'rutta assets query "企业版 SSO" --with-logs' },
      { badge: 'IPC', code: '~/Library/Application Support/Rutta/local-assets.sock' }
    ];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navWorkspace'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '确认后流向 Notion/Linear/Slack/Jira/GitHub · 本地优先隐私边界' : 'Sync confirmed assets to tools & local Agents · Privacy locked'}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <!-- Left Column: Official Tool Integrations & Local Agent Interfaces -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '团队工作流工具集成（仅同步已确认入库资产）' : 'Connected Workspace Tools (Confirmed Assets Only)'}</span>
              </div>
              <div class="setting-group">
                ${state.integrations.map((it) => `
                  <div class="setting-row">
                    <div class="sr-left">
                      <span class="tool-mark ${toolBrandClass[it.id] || 'tm-notion'}">${toolMark[it.id] || it.name[0]}</span>
                      <div style="min-width:0;">
                        <div class="sr-title">
                          <span>${esc(it.name)}</span>
                          <span class="tag tag-neutral" style="font-family:var(--mono);font-size:10.5px;">${esc(it.target)}</span>
                        </div>
                        <div class="sr-desc">${esc(pick(it.desc))}</div>
                      </div>
                    </div>
                    <button type="button" class="switch" data-toggle-int="${it.id}" role="switch" aria-checked="${it.enabled}"></button>
                  </div>
                `).join('')}
              </div>

              <div class="apple-section-label" style="margin-top:4px;">
                <span>${state.lang === 'zh' ? '接入 AI Agent 与本地开放协议（MCP / CLI）' : 'Connected AI Agents & Local Protocols (MCP / CLI)'}</span>
              </div>
              <div class="setting-group">
                <div class="agent-pills-row">
                  ${agents.map((ag) => `
                    <span class="agent-pill">
                      <span class="led-dot is-ready"></span>
                      <strong>${esc(ag.name)}</strong>
                      <span style="color:var(--label-3);font-weight:450;">${esc(ag.role)}</span>
                    </span>
                  `).join('')}
                </div>
                <div style="border-top:0.5px solid var(--sep);">
                  ${localInterfaces.map((li) => `
                    <div class="dev-route-row">
                      <span class="dr-badge">${esc(li.badge)}</span>
                      <code class="dr-code">${esc(li.code)}</code>
                      <button type="button" class="btn btn-default btn-sm" data-copy-cmd="${esc(li.code)}">${state.lang === 'zh' ? '复制' : 'Copy'}</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- Right Column: Locked Privacy Rules, Confirmation Policy & Early-Bird Plan -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '底层隐私护栏（硬件与本机架构锁定）' : 'Locked Privacy Guardrails'}</span>
                <span class="tag tag-teal">${ICONS.lock} ${state.lang === 'zh' ? '不可关闭' : 'Locked on'}</span>
              </div>
              <div class="setting-group">
                ${state.rules.map((r) => `
                  <div class="setting-row">
                    <div class="sr-left">
                      <div style="min-width:0;">
                        <div class="sr-title">${esc(pick(r.title))}</div>
                        <div class="sr-desc">${esc(pick(r.desc))}</div>
                      </div>
                    </div>
                    <button type="button" class="switch" role="switch" aria-checked="true" disabled title="${state.lang === 'zh' ? '底层架构锁定，管理员不可关闭' : 'Locked by hardware architecture'}"></button>
                  </div>
                `).join('')}
              </div>

              <div class="apple-section-label" style="margin-top:4px;">
                <span>${state.lang === 'zh' ? '项目组会议确认入库规则' : 'Meeting Confirmation Policy'}</span>
              </div>
              <div class="apple-radio-group">
                <button type="button" class="apple-radio-row ${state.confirmPolicy === 'any' ? 'is-selected' : ''}" data-confirm-policy="any">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '任一在场成员核对后即可确认同步（推荐）' : 'Any present attendee can Confirm & Sync (Recommended)'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '适合 3–15 人快节奏小团队：会议结束任意参会人澄清分工后一键同步，所有后续修改均留存修订日志。' : 'Fastest for 3–15 person teams; any edit afterwards appends to the immutable revision log.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
                <button type="button" class="apple-radio-row ${state.confirmPolicy === 'all' ? 'is-selected' : ''}" data-confirm-policy="all">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '需全体在场成员共同确认后才入库' : 'Require all present attendees to confirm'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '适合高敏感合规团队：在所有参会人均核对确认前，备份不会进入团队录音资产或外部工具。' : 'Stricter compliance: stays pending until every attendee confirms.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
              </div>

              <div class="early-perk-box">
                <strong>${state.lang === 'zh' ? 'Rutta Bar R1 团队方案与早鸟权益（bar.rutta.io/product/r1）' : 'Rutta Bar R1 Team Plan & Early Access'}</strong>
                <span>${state.lang === 'zh' ? '专为 3–15 人线下协作团队打造 · 标准价 $79 / 台 + $12 / 人 / 月' : 'Built for 3–15 person co-located teams · Standard $79/device + $12/member/mo'}</span>
                <span style="color:var(--ink);font-weight:580;">${state.lang === 'zh' ? '早鸟试享：赠 1 台 R1 + 首 3 月 6 折（$7.20/人/月）+ $0 预付 + 18 个月质保' : 'Early Access: 1 free R1 + 40% off first 3 mo ($7.20/seat/mo) + $0 upfront + 18-mo warranty'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-toggle-int]', root).forEach((sw) => {
      sw.addEventListener('click', () => {
        const it = state.integrations.find((x) => x.id === sw.dataset.toggleInt);
        if (!it) return;
        it.enabled = !it.enabled;
        renderView();
        showToast(state.lang === 'zh' ? `${it.name} 集成已${it.enabled ? '开启' : '暂停'}` : `${it.name} ${it.enabled ? 'enabled' : 'paused'}`);
      });
    });

    $$('[data-copy-cmd]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copyCmd).catch(() => {});
        showToast(state.lang === 'zh' ? '已复制本地集成命令' : 'Copied local command');
      });
    });

    $$('[data-confirm-policy]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.confirmPolicy = btn.dataset.confirmPolicy;
        renderView();
        showToast(state.lang === 'zh' ? '已更新会议确认入库规则' : 'Updated confirmation policy');
      });
    });
  }

  /* =====================================================================
   * MODAL SHEETS: ENROLL / CALIBRATE VOICEPRINT & REMOVE MEMBER
   * ===================================================================== */
  function stopMicStream() {
    if (sampleTimer) { clearInterval(sampleTimer); sampleTimer = null; }
    if (micStream) {
      micStream.getTracks().forEach((tr) => tr.stop());
      micStream = null;
    }
  }

  function syncEnrollModalMode() {
    const isLive = state.enrollMode === 'live';
    $$('[data-enroll-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.enrollMode === state.enrollMode));
    $('#enroll-invite-box').hidden = isLive;
    $('#voice-capture-box').hidden = !isLive;
    $('#enroll-save').textContent = isLive
      ? (reenrollMemberId ? (state.lang === 'zh' ? '保存新声纹' : 'Save Voiceprint') : (state.lang === 'zh' ? '完成录入并加入' : 'Add Member'))
      : (state.lang === 'zh' ? '发送本地声纹邀请' : 'Send Invite');
  }

  function openEnrollModal(targetMemberId = null) {
    stopMicStream();
    reenrollMemberId = targetMemberId;
    sampledVoiceReady = false;

    const modal = $('#enroll-modal');
    const target = targetMemberId ? memberById(targetMemberId) : null;
    state.enrollMode = target ? 'live' : 'invite';

    $('#enroll-modal-title').textContent = target
      ? (state.lang === 'zh' ? `重新校准声纹 · ${target.name}` : `Recalibrate Voiceprint · ${target.name}`)
      : (state.lang === 'zh' ? '添加团队成员' : 'Add Team Member');

    $('#enroll-name').value = target ? target.name : '';
    $('#enroll-role').value = target ? pick(target.role) : '';
    $('#enroll-email').value = target ? target.email : '';
    $('#enroll-name').disabled = Boolean(target);

    const vcBox = $('#voice-capture-box');
    vcBox.dataset.state = 'idle';
    $('#vc-status-text').textContent = t('vcIdle');
    $('#btn-sample-label').textContent = t('vcStartBtn');
    $('#vc-wave').innerHTML = Array.from({ length: 24 }, () => '<span></span>').join('');

    $$('.finish-opt').forEach((b) => b.classList.toggle('is-selected', b.dataset.finish === 'none'));
    syncEnrollModalMode();
    modal.hidden = false;
  }

  function runVoiceSample(useRealMic = false) {
    stopMicStream();
    const box = $('#voice-capture-box');
    const bars = $$('#vc-wave span');
    box.dataset.state = 'sampling';
    $('#vc-status-text').textContent = t('vcSampling');

    const startAnim = () => {
      let ticks = 0;
      sampleTimer = setInterval(() => {
        ticks += 1;
        bars.forEach((sp) => { sp.style.height = `${6 + Math.round(Math.random() * 20)}px`; });
        if (ticks >= 18) {
          stopMicStream();
          sampledVoiceReady = true;
          box.dataset.state = 'done';
          $('#vc-status-text').textContent = t('vcDone');
          $('#btn-sample-label').textContent = t('vcResampleBtn');
          bars.forEach((sp, i) => { sp.style.height = `${8 + ((i * 7) % 16)}px`; });
        }
      }, 120);
    };

    if (useRealMic && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => { micStream = stream; startAnim(); })
        .catch(() => startAnim());
    } else {
      startAnim();
    }
  }

  /* =====================================================================
   * SHOT DIRECTOR PRESETS (8 OFFICIAL R1 SCENES)
   * ===================================================================== */
  function runDirectorShot(shotId) {
    $('#director-drawer').hidden = true;
    $('#hw-quick-popover').hidden = true;
    $('#menubar-popover').hidden = true;
    stopPlayback();

    if (shotId === 'sceneA') {
      state.currentAccountId = 'leo';
      state.activeTab = 'capture';
      state.noteFilter = 'all';
      state.selectedNoteId = 'dec-launch';
      state.rightPaneMode = 'transcript';
      state.editingNoteId = null;
    } else if (shotId === 'sceneKnowledge') {
      state.currentAccountId = 'leo';
      state.activeTab = 'knowledge';
      state.kbProjectFilter = 'all';
      state.kbQuery = state.lang === 'zh' ? '为什么优先做企业版 SSO？' : 'Why prioritize Enterprise SSO?';
      state.kbAnswer = computeKbAnswer(state.kbQuery);
    } else if (shotId === 'sceneTasks') {
      state.currentAccountId = 'leo';
      state.activeTab = 'tasks';
      state.todoFilter = 'all';
    } else if (shotId === 'scenePeerBlock') {
      state.currentAccountId = 'leo';
      state.activeTab = 'capture';
      state.noteFilter = 'all';
      state.selectedNoteId = 'dec-1v1';
      state.rightPaneMode = 'transcript';
    } else if (shotId === 'sceneS1') {
      state.currentAccountId = 'leo';
      state.activeTab = 'my-r1';
      state.hwPhotoMode = 'studio';
      const d = deviceById('bar-midnight');
      if (d) { d.state = 'muted'; state.r1PreviewState = 'muted'; }
      playSwitchClick(true);
    } else if (shotId === 'sceneAdminOverview') {
      state.currentAccountId = 'maya';
      state.activeTab = 'overview';
      state.overviewRange = 'week';
      state.selectedChartIdx = 3;
    } else if (shotId === 'sceneWorkspace') {
      state.currentAccountId = 'maya';
      state.activeTab = 'workspace';
    } else if (shotId === 'sceneL4') {
      state.currentAccountId = 'maya';
      state.activeTab = 'devices';
      state.selectedDeviceId = 'bar-silver';
      state.multiBarSync = true;
      state.visitorGateActive = false;
    }

    renderAll();
  }

  /* =====================================================================
   * MASTER RENDER & LIVE dB METER ANIMATION LOOP
   * ===================================================================== */
  function renderView() {
    const root = $('#view-container');
    if (!root) return;
    if (state.activeTab === 'capture') renderCaptureView(root);
    else if (state.activeTab === 'knowledge') renderKnowledgeView(root);
    else if (state.activeTab === 'tasks') renderTasksView(root);
    else if (state.activeTab === 'my-r1') renderMyR1View(root);
    else if (state.activeTab === 'overview' && isAdmin()) renderOverviewView(root);
    else if (state.activeTab === 'members' && isAdmin()) renderMembersView(root);
    else if (state.activeTab === 'devices' && isAdmin()) renderDevicesView(root);
    else if (state.activeTab === 'workspace' && isAdmin()) renderWorkspaceView(root);
    else {
      state.activeTab = 'capture';
      renderCaptureView(root);
    }
  }

  function renderAll() {
    syncChrome();
    renderView();
  }

  function tickMeters() {
    vuTick += 1;
    const dev = myDevice();
    const isMuted = !dev || dev.state === 'muted';
    const isWorking = dev?.state === 'working';

    $$('[data-micro-vu]').forEach((vu) => {
      $$('span', vu).forEach((bar, i) => {
        if (isMuted) {
          bar.style.height = '2px';
        } else {
          const base = isWorking ? 6 : 3;
          const amp = isWorking ? 5 : 4;
          const h = Math.max(2, Math.min(10, Math.round(base + Math.sin(vuTick * 0.7 + i * 1.1) * amp)));
          bar.style.height = `${h}px`;
        }
      });
    });

    $$('[data-db-segs]').forEach((segBox) => {
      const spans = $$('span', segBox);
      const lit = isMuted ? 0 : Math.max(4, Math.min(20, Math.round((isWorking ? 14 : 9) + Math.sin(vuTick * 0.6) * 4)));
      spans.forEach((sp, i) => sp.classList.toggle('is-lit', i < lit));
    });

    $$('[data-db-readout]').forEach((ro) => {
      if (isMuted) {
        ro.textContent = state.lang === 'zh' ? '-∞ dB · 物理静音断电' : '-∞ dB · Hardware Muted';
      } else {
        const db = Math.round((isWorking ? -18 : -27) + Math.sin(vuTick * 0.5) * 3);
        ro.textContent = state.lang === 'zh'
          ? `${db} dB · ${isWorking ? '本机拾音中' : '就绪待机'}`
          : `${db} dB · ${isWorking ? 'Capturing locally' : 'Ready'}`;
      }
    });
  }

  /* =====================================================================
   * STATIC CHROME EVENT WIRING
   * ===================================================================== */
  function initListeners() {
    // Language toggle
    $$('.lang-link').forEach((b) => {
      b.addEventListener('click', () => {
        state.lang = b.dataset.lang;
        if (state.kbQuery) state.kbAnswer = computeKbAnswer(state.kbQuery);
        renderAll();
      });
    });

    // Window zoom traffic light
    $('#tl-zoom')?.addEventListener('click', () => {
      state.windowZoomed = !state.windowZoomed;
      $('#toggle-zoom').checked = state.windowZoomed;
      syncChrome();
    });

    // Account switcher
    $('#account-switcher-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#account-menu');
      const open = menu.hidden;
      $('#menubar-popover').hidden = true;
      $('#hw-quick-popover').hidden = true;
      menu.hidden = !open;
      $('#account-switcher-btn').setAttribute('aria-expanded', String(open));
    });

    // Top macOS menu bar R1 popover
    $('#menubar-rutta-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('#menubar-popover');
      const open = pop.hidden;
      $('#account-menu').hidden = true;
      $('#hw-quick-popover').hidden = true;
      pop.hidden = !open;
      $('#menubar-rutta-btn').setAttribute('aria-expanded', String(open));
    });

    $$('[data-set-vis]', $('#mbp-vis-grid')).forEach((b) => {
      b.addEventListener('click', () => {
        signedInMember().visibility = b.dataset.setVis;
        renderAll();
        showToast(state.lang === 'zh' ? '已更新声纹识别范围' : 'Voiceprint scope updated');
      });
    });

    $('#mbp-toggle-mute')?.addEventListener('click', () => {
      const dev = myDevice();
      if (!dev) return;
      setDevicePhysicalState(dev, dev.state === 'muted' ? 'online' : 'muted');
    });

    $('#mbp-latest-card')?.addEventListener('click', () => {
      $('#menubar-popover').hidden = true;
      const pending = visibleNotesForCurrentUser().find((d) => d.status === 'pending') || visibleNotesForCurrentUser()[0];
      if (pending) state.selectedNoteId = pending.id;
      state.activeTab = 'capture';
      renderAll();
    });

    // Shot Director Drawer
    $('#director-trigger')?.addEventListener('click', () => {
      $('#director-drawer').hidden = !$('#director-drawer').hidden;
    });
    $('#director-close')?.addEventListener('click', () => { $('#director-drawer').hidden = true; });
    $$('[data-shot]').forEach((b) => b.addEventListener('click', () => runDirectorShot(b.dataset.shot)));

    $('#toggle-menubar')?.addEventListener('change', (e) => { state.showMenubar = e.target.checked; syncChrome(); });
    $('#toggle-zoom')?.addEventListener('change', (e) => { state.windowZoomed = e.target.checked; syncChrome(); });
    $('#toggle-sound')?.addEventListener('change', (e) => { state.soundEnabled = e.target.checked; });
    $('#dd-clean-mode')?.addEventListener('click', () => {
      state.cleanShot = !state.cleanShot;
      $('#director-drawer').hidden = true;
      syncChrome();
    });
    $('#dd-reset')?.addEventListener('click', () => {
      stopPlayback();
      state = window.createInitialRuttaState();
      $('#director-drawer').hidden = true;
      renderAll();
      showToast(state.lang === 'zh' ? '已重置演示数据' : 'Demo state reset');
    });

    // Enroll modal wiring
    $$('[data-enroll-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        state.enrollMode = b.dataset.enrollMode;
        syncEnrollModalMode();
      });
    });
    $$('.finish-opt').forEach((b) => {
      b.addEventListener('click', () => {
        $$('.finish-opt').forEach((x) => x.classList.remove('is-selected'));
        b.classList.add('is-selected');
      });
    });
    $('#btn-start-sample')?.addEventListener('click', () => runVoiceSample(false));
    $('#btn-mic-sample')?.addEventListener('click', () => runVoiceSample(true));
    $('#enroll-close')?.addEventListener('click', () => { stopMicStream(); $('#enroll-modal').hidden = true; });
    $('#enroll-cancel')?.addEventListener('click', () => { stopMicStream(); $('#enroll-modal').hidden = true; });

    $('#enroll-save')?.addEventListener('click', () => {
      const name = $('#enroll-name').value.trim();
      const role = $('#enroll-role').value.trim() || (state.lang === 'zh' ? '团队成员' : 'Teammate');
      const email = $('#enroll-email').value.trim() || 'member@northstar.co';
      if (!name) { showToast(state.lang === 'zh' ? '请填写成员姓名' : 'Please enter a name'); return; }

      if (reenrollMemberId) {
        const target = memberById(reenrollMemberId);
        if (target) {
          target.status = 'enrolled';
          target.bars = [56, 78, 64, 88, 52, 74, 84, 62, 70, 50];
          target.lastHeard = { zh: '刚刚 · 本机重新校准声纹', en: 'Just now · Recalibrated' };
        }
        stopMicStream();
        $('#enroll-modal').hidden = true;
        renderAll();
        showToast(state.lang === 'zh' ? '本地声纹已重新校准生效' : 'Voiceprint recalibrated');
        return;
      }

      const id = `m-${Date.now().toString(36)}`;
      const isLive = state.enrollMode === 'live';
      const chosenFinish = $('.finish-opt.is-selected')?.dataset.finish || 'none';
      let assignedDevId = null;

      if (chosenFinish !== 'none') {
        assignedDevId = `bar-${Date.now().toString(36)}`;
        state.devices.push({
          id: assignedDevId,
          model: 'Rutta Bar R1',
          name: { zh: `${name.split(' ')[0]} 的 MacBook Air`, en: `${name.split(' ')[0]}’s MacBook Air` },
          kind: 'personal',
          ownerId: id,
          finish: chosenFinish,
          firmware: 'v1.4.2',
          state: 'online',
          lidStandby: true,
          usbMicActive: true,
          location: { zh: '新配发 · USB-C', en: 'Newly assigned · USB-C' }
        });
      }

      state.members.push({
        id,
        name,
        email,
        isAdmin: false,
        color: '#2F95A0',
        role: { zh: role, en: role },
        avatar: null,
        initials: name.slice(0, 2).toUpperCase(),
        tint: '#E0ECEF',
        status: isLive ? 'enrolled' : 'invited',
        deviceId: assignedDevId,
        visibility: 'team',
        lastHeard: isLive
          ? { zh: '刚刚 · 当前 Mac 校准完成', en: 'Just now · Calibrated' }
          : { zh: '刚刚发送本地声纹邀请', en: 'Invite sent' },
        bars: isLive ? [54, 76, 62, 84, 58, 72, 80, 60, 68, 48] : []
      });
      state.selectedMemberId = id;
      stopMicStream();
      $('#enroll-modal').hidden = true;
      renderAll();
      showToast(state.lang === 'zh' ? (isLive ? `已录入 ${name} 的本地声纹` : `已向 ${name} 发送本地声纹校准邀请`) : `Added ${name}`);
    });

    // Delete member modal
    const closeDel = () => { pendingDeleteMemberId = null; $('#delete-modal').hidden = true; };
    $('#delete-close')?.addEventListener('click', closeDel);
    $('#delete-cancel')?.addEventListener('click', closeDel);
    $('#delete-confirm')?.addEventListener('click', () => {
      if (!pendingDeleteMemberId) return;
      const m = memberById(pendingDeleteMemberId);
      if (m?.deviceId) {
        const d = deviceById(m.deviceId);
        if (d) { d.ownerId = null; d.kind = 'shared'; }
      }
      state.members = state.members.filter((x) => x.id !== pendingDeleteMemberId);
      state.selectedMemberId = state.members[0]?.id || null;
      closeDel();
      renderAll();
      showToast(state.lang === 'zh' ? '已注销该成员本地声纹并解绑硬件' : 'Voiceprint revoked');
    });

    // Dismiss floating popovers on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#account-menu') && !e.target.closest('#account-switcher-btn')) {
        $('#account-menu').hidden = true;
        $('#account-switcher-btn')?.setAttribute('aria-expanded', 'false');
      }
      if (!e.target.closest('#menubar-popover') && !e.target.closest('#menubar-rutta-btn')) {
        $('#menubar-popover').hidden = true;
        $('#menubar-rutta-btn')?.setAttribute('aria-expanded', 'false');
      }
      if (!e.target.closest('#hw-quick-popover') && !e.target.closest('#hw-quick-btn')) {
        $('#hw-quick-popover').hidden = true;
      }
    });

    // Keyboard shortcuts (D = Shot Director, H = Clean Frame, Esc = Close overlays)
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'd' || e.key === 'D') {
        $('#director-drawer').hidden = !$('#director-drawer').hidden;
      } else if (e.key === 'h' || e.key === 'H') {
        state.cleanShot = !state.cleanShot;
        syncChrome();
      } else if (e.key === 'Escape') {
        $('#director-drawer').hidden = true;
        $('#enroll-modal').hidden = true;
        $('#delete-modal').hidden = true;
        $('#hw-quick-popover').hidden = true;
        $('#menubar-popover').hidden = true;
        $('#account-menu').hidden = true;
      }
    });
  }

  initListeners();
  renderAll();
  setInterval(tickMeters, 340);
})();
