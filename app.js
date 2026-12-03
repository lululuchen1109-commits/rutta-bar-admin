/* Rutta Bar R1 (v15) · 24h Always-On Voice Data Source & Seamless Workflow Distribution Console
 * 3-Stage Spine: 24h Ambient Voice Stream -> Trustworthy Local Source Ledger -> Embedded Real App Destinations
 * Guided Overseas Playbooks · Live Contextual Nudge · Menu Bar 5m Private Pullback · Zero-Surveillance Admin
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
    } else if (roleParam === 'chloe') {
      state.currentAccountId = 'chloe';
      state.activeTab = 'assets';
      state.selectedAssetId = 'asset-notion-shift';
    } else if (roleParam === 'maya' || roleParam === 'leo') {
      state.currentAccountId = roleParam;
      state.activeTab = 'assets';
      state.selectedAssetId = 'asset-claude-pos';
    }
  } catch (_) {}

  let audioCtx = null;
  let sampleTimer = null;
  let micStream = null;
  let quotePlayTimer = null;
  let quotePlayPct = 0;
  let playingAssetId = null;
  let activeTurnIdx = 0;
  let pendingDeleteMemberId = null;
  let reenrollMemberId = null;
  let bannerTimer = null;
  let vuTick = 0;
  let editClockMin = 12;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const t = (key) => (window.RUTTA_I18N[state.lang] && window.RUTTA_I18N[state.lang][key]) || key;
  const pick = (obj) => (typeof obj === 'string' ? obj : (obj && (obj[state.lang] || obj.zh)) || '');

  const ICONS = {
    assets: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 8v0M5.2 5v6M8 2.8v10.4M10.8 5v6M13.5 8v0"/></svg>',
    playbooks: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h4.2l2.6 7H13"/><path d="M11.2 9.7L13 11.5l-1.8 1.8"/><path d="M3 11.5h2.2M10.4 4.5H13"/><path d="M11.2 2.7L13 4.5l-1.8 1.8"/></svg>',
    r1: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="5.1" width="12.4" height="5.8" rx="2.1"/><circle cx="5" cy="8" r="0.95" fill="currentColor" stroke="none"/><path d="M8.6 8h3"/></svg>',
    chart: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.4 12.8V8.4M8 12.8V3.8M12.6 12.8V6.2"/></svg>',
    users: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><circle cx="6.2" cy="5.5" r="2.3"/><path d="M2.3 13c.7-2 2.1-3 3.9-3s3.2 1 3.9 3"/><circle cx="11.4" cy="6" r="1.7"/><path d="M11.6 10.2c1.2.2 2.1 1 2.6 2.5"/></svg>',
    devices: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.8" width="11.6" height="7.6" rx="1.6"/><path d="M1.4 12.6h13.2"/></svg>',
    shield: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2l4.8 1.9v3.6c0 3.1-2 5.4-4.8 6.3-2.8-.9-4.8-3.2-4.8-6.3V4.1L8 2.2z"/><path d="M5.9 8.1l1.4 1.4 2.9-3"/></svg>',
    lock: '<svg width="12.5" height="12.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.3" width="8" height="5.5" rx="1.4"/><path d="M4.8 6.3V4.6a2.2 2.2 0 014.4 0v1.7"/></svg>',
    spark: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 2l1.4 4.1L13.5 7.5 9.4 8.9 8 13 6.6 8.9 2.5 7.5 6.6 6.1 8 2z"/></svg>',
    search: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.4"/><path d="M10.4 10.4L13.6 13.6" stroke-linecap="round"/></svg>',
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
    const label = `15:${String(editClockMin).padStart(2, '0')}`;
    editClockMin = editClockMin < 59 ? editClockMin + 1 : 12;
    return label;
  }

  function appendAuditLog(asset, actorId, zhText, enText) {
    if (!asset.auditLogs) asset.auditLogs = [];
    asset.auditLogs.push({ time: nextEditTime(), actorId, zh: zhText, en: enText || zhText });
  }

  function retentionLabel() {
    const map = {
      '24h': state.lang === 'zh' ? '本机原声 24h 后自动抹除' : 'Local audio purges in 24h',
      '7d': state.lang === 'zh' ? '本机原声 7 天后自动抹除' : 'Local audio purges in 7d',
      '30d': state.lang === 'zh' ? '本机原声 30 天后自动抹除' : 'Local audio purges in 30d',
      'text-only': state.lang === 'zh' ? '仅留文字底账（不存原声）' : 'Text ledger only (no raw audio)'
    };
    return map[state.localAudioCache] || map['7d'];
  }

  function selfVisShort(member) { return member?.deviceId ? t('visSelf') : t('visRoomOnly'); }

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
  function connectorById(id) { return state.connectors.find((c) => c.id === id) || null; }
  function signedInMember() { return memberById(state.currentAccountId) || state.members[0]; }
  function isAdmin() { return Boolean(signedInMember()?.isAdmin); }
  function myDevice() { const m = signedInMember(); return m?.deviceId ? deviceById(m.deviceId) : null; }

  function finishLabel(f) {
    if (!f || f === 'none') return t('finishNone');
    return { silver: t('finishSilver'), sky: t('finishSky'), starlight: t('finishStarlight'), midnight: t('finishMidnight') }[f] || f;
  }

  function heroFinishPhoto(finish) {
    return {
      silver: 'assets/hero-silver.webp',
      midnight: 'assets/hero-midnight.webp',
      sky: 'assets/hero-sky.webp',
      starlight: 'assets/hero-starlight.webp'
    }[finish] || 'assets/hero-silver.webp';
  }

  function mountedPhoto(finish) {
    return {
      silver: 'assets/openside-silver.webp',
      midnight: 'assets/openside-midnight.webp',
      sky: 'assets/openside-sky.webp',
      starlight: 'assets/openside-starlight.webp'
    }[finish] || 'assets/openside-silver.webp';
  }

  function switchMacroPhoto(devState) {
    if (devState === 'muted') return 'assets/switch-photo-mute.webp';
    if (devState === 'working') return 'assets/switch-photo-input.webp';
    return 'assets/switch-photo-ready.webp';
  }

  function r1StateMeta(devState) {
    if (devState === 'muted') {
      return { ledClass: 'is-muted', zh: '物理静音 · 露橙标', en: 'Muted · Orange Flag', shortZh: '静音', shortEn: 'Muted', tagClass: 'tag-orange' };
    }
    if (devState === 'working') {
      return { ledClass: 'is-speaking', zh: '拾音处理中 · 暖琥珀', en: 'Capturing · Warm Amber', shortZh: '拾音中', shortEn: 'Active', tagClass: 'tag-amber' };
    }
    if (devState === 'lid_closed') {
      return { ledClass: 'is-ready', zh: '24h 合盖低功耗待机', en: '24h Lid-Closed Standby', shortZh: '合盖待机', shortEn: 'Standby', tagClass: 'tag-teal' };
    }
    return { ledClass: 'is-ready', zh: '24h 静默在线 · 呼吸绿灯', en: '24h Online · Breathing Green', shortZh: '24h 在线', shortEn: '24h On', tagClass: 'tag-green' };
  }

  function renderAvatar(member, size = 'md') {
    const cls = size === 'lg' ? 'avatar avatar-lg' : size === 'sm' ? 'avatar avatar-sm' : 'avatar';
    if (!member) return `<span class="${cls}">?</span>`;
    if (member.avatar) return `<img class="${cls}" src="${member.avatar}" alt="${esc(member.name)}">`;
    const bgStyle = member.tint ? ` style="background:${esc(member.tint)};"` : '';
    return `<span class="${cls}"${bgStyle}>${esc(member.initials)}</span>`;
  }

  function renderToolMark(appId, small = false) {
    const c = connectorById(appId);
    const cls = c?.cls || 'tm-notion';
    const mark = c?.mark || appId.slice(0, 1).toUpperCase();
    return `<span class="tool-mark ${small ? 'tool-mark-sm' : ''} ${cls}" title="${esc(c?.name || appId)}">${esc(mark)}</span>`;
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
    }, actionLabel ? 4000 : 2500);
  }

  /* ---------- Subtle macOS Corner Ambient Delivery Banner (#floating-card) ---------- */
  function showAmbientBanner({ kicker, title, desc, primaryLabel, onPrimary, secondaryLabel, onSecondary }) {
    const box = $('#floating-card');
    if (!box) return;
    if (bannerTimer) clearTimeout(bannerTimer);
    box.innerHTML = `
      <div class="mb-head">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-ready"></span>${esc(kicker)}</span>
        <button type="button" class="btn-icon" id="mb-close-x" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="mb-title">${esc(title)}</div>
      <div class="mb-desc">${esc(desc)}</div>
      <div class="mb-actions">
        ${secondaryLabel ? `<button type="button" class="btn btn-default btn-sm" id="mb-act-sec">${esc(secondaryLabel)}</button>` : ''}
        ${primaryLabel ? `<button type="button" class="btn btn-primary btn-sm" id="mb-act-pri">${esc(primaryLabel)}</button>` : ''}
      </div>
    `;
    box.hidden = false;
    $('#mb-close-x', box)?.addEventListener('click', () => { box.hidden = true; });
    $('#mb-act-pri', box)?.addEventListener('click', () => { box.hidden = true; onPrimary?.(); });
    $('#mb-act-sec', box)?.addEventListener('click', () => { box.hidden = true; onSecondary?.(); });
    bannerTimer = setTimeout(() => { box.hidden = true; }, 8500);
  }

  /* ---------- Strict Privacy Visibility Boundaries ---------- */
  function visibleAssetsForCurrentUser() {
    // STRICT ISOLATION:
    // 'team' assets visible to workspace members (raw audio still locked to participants!)
    // 'private' assets strictly visible ONLY to participants — completely invisible to Admins!
    return state.assets.filter((a) => {
      if (a.visibility === 'team') return true;
      return a.participants.some((p) => p.memberId === state.currentAccountId);
    });
  }

  function visibleDeliveryFeedForCurrentUser(teamOnly = false) {
    return state.deliveryFeed.filter((item) => {
      if (item.scope === 'team') return true;
      if (teamOnly) return false;
      return item.ownerId === state.currentAccountId;
    });
  }

  function canAccessRawAudio(asset) {
    return asset.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function canEditAsset(asset) {
    return asset.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function setDevicePhysicalState(dev, newState) {
    if (!dev) return;
    dev.state = newState;
    playSwitchClick(newState === 'muted');
    renderAll();
  }

  function pullbackRecent5mToPrivate() {
    const target = visibleAssetsForCurrentUser().find((a) => a.visibility === 'team' && canEditAsset(a));
    if (!target) {
      showToast(state.lang === 'zh' ? '最近 5 分钟内暂无可撤回的外发片段' : 'No recent outbound clips to pull back');
      return;
    }
    target.visibility = 'private';
    target.deliveries = [];
    target.nudge = null;
    state.deliveryFeed = state.deliveryFeed.filter((f) => f.assetId !== target.id);
    appendAuditLog(
      target,
      state.currentAccountId,
      '通过顶部 R1 菜单栏点击「近 5 分钟转私密」→ 已从外部工具撤回并锁定为当事人本机私密',
      'Pulled back via Menu Bar "Make last 5m private" → revoked external delivery'
    );
    state.selectedAssetId = target.id;
    state.activeTab = 'assets';
    $('#menubar-popover').hidden = true;
    renderAll();
    showAmbientBanner({
      kicker: state.lang === 'zh' ? 'Rutta R1 · 隐私撤回生效' : 'Rutta R1 · Privacy Pullback',
      title: state.lang === 'zh' ? `已将「${pick(target.shortTitle)}」锁定为私密` : `Locked "${pick(target.shortTitle)}" as Private`,
      desc: state.lang === 'zh' ? '已停止外部工作流同步，原声仅留本机 Mac，空间管理员及其他成员均不可见。' : 'External sync halted; raw audio stays strictly on your Mac.',
      primaryLabel: state.lang === 'zh' ? '查看溯源日志' : 'View audit log',
      onPrimary: () => {}
    });
  }

  function activateGmailNudgeForAsset(asset) {
    const pb = state.playbooks.find((p) => p.id === 'pb-gmail');
    if (pb) {
      pb.enabled = true;
      pb.deliveriesToday = (pb.deliveriesToday || 0) + 1;
      pb.lastTriggered = { zh: '刚刚 · Gmail 草稿箱 + Google Calendar', en: 'Just now · Gmail Drafts + Calendar' };
    }
    const gm = connectorById('gmail');
    const gc = connectorById('gcal');
    if (gm) gm.connected = true;
    if (gc) gc.connected = true;

    asset.nudge = null;
    asset.deliveries = [
      {
        appId: 'gmail',
        appName: 'Gmail',
        badge: { zh: '草稿已备好 · 绝不自动发送', en: 'Draft Ready · Never Auto-Sent' },
        destTitle: 'Drafts · To: sarah@acme-design.io',
        bodyLines: [
          { zh: '主题：Updated Rutta Bar R1 Early-Access Quote (10 units)', en: 'Subject: Updated Rutta Bar R1 Early-Access Quote (10 units)' },
          { zh: '正文：Hi Sarah, 按刚同步的早鸟口径：10 台 R1 按 $79/台（含 1 台免费赠机）+ 首 3 个月 $7.20/人/月，0 预付且含 18 个月硬件质保。下周二 15:00 我也已拉上 Alex 预留了对齐时段…', en: 'Body: Hi Sarah — as promised: 10 R1 units at $79/unit (1 complimentary unit included) + $7.20/member/mo for first 3 months, $0 upfront. Also held Tuesday 3 PM with Alex…' }
        ],
        ctaLabel: { zh: '打开 Gmail 发送 ↗', en: 'Open Gmail Draft ↗' }
      },
      {
        appId: 'gcal',
        appName: 'Google Calendar',
        badge: { zh: '下周二空档已预占', en: 'Tuesday Slot Held' },
        destTitle: '周二 15:00 – 15:30 · Acme 本地部署复盘',
        bodyLines: [
          { zh: '参会人：Sarah (Acme) · Alex · Leo Park · 状态：待你一键确认发送邀请', en: 'Guests: Sarah (Acme), Alex, Leo Park · Waiting for your 1-click confirm' }
        ],
        ctaLabel: { zh: '在 Google Calendar 确认 ↗', en: 'Confirm in Calendar ↗' }
      }
    ];

    state.deliveryFeed.unshift({
      time: nextEditTime(),
      appId: 'gmail',
      appName: 'Gmail & Calendar',
      scope: 'private',
      ownerId: state.currentAccountId,
      assetId: asset.id,
      zh: '生成发给 Sarah (Acme) 的早鸟报价草稿并预占下周二 15:00 日程',
      en: 'Prepared Acme quote draft in Gmail & held Tuesday 3 PM Calendar slot'
    });

    appendAuditLog(
      asset,
      state.currentAccountId,
      '响应事后轻推，一键启用「嘴上一说，邮箱与日历兜底」配方 → 已在 Gmail 草稿箱与 Google Calendar 生成草稿',
      'Enabled Gmail Draft & Calendar Playbook from contextual nudge → created drafts'
    );

    renderAll();
    showAmbientBanner({
      kicker: state.lang === 'zh' ? 'Rutta R1 · 配方已生效' : 'Rutta R1 · Playbook Active',
      title: state.lang === 'zh' ? 'Gmail 草稿与周二日程已备好' : 'Gmail Draft & Tuesday Calendar Hold Ready',
      desc: state.lang === 'zh' ? '已按你 45 秒口头原话在 Gmail 草稿箱拟好报价邮件（绝不自动发送），下次口头承诺将自动无感完成。' : 'Drafted in Gmail using your exact verbal quote (never auto-sends).',
      primaryLabel: state.lang === 'zh' ? '去 Gmail 查看 ↗' : 'Open Gmail ↗',
      onPrimary: () => showToast(state.lang === 'zh' ? '已唤起本地 Gmail 草稿箱：To sarah@acme-design.io' : 'Opened Gmail Drafts')
    });
  }

  function switchAccount(accountId, preferredTab = null) {
    stopPlayback();
    state.currentAccountId = accountId;
    state.speakerFilterId = null;
    state.editingAssetId = null;
    state.editDraft = null;
    $('#account-menu').hidden = true;
    $('#account-switcher-btn').setAttribute('aria-expanded', 'false');
    $('#hw-quick-popover').hidden = true;

    const m = memberById(accountId);
    if (preferredTab) {
      state.activeTab = preferredTab;
    } else if (!m?.isAdmin && ['overview', 'members', 'devices', 'governance'].includes(state.activeTab)) {
      state.activeTab = 'assets';
    }

    const vis = visibleAssetsForCurrentUser();
    if (!vis.some((a) => a.id === state.selectedAssetId)) {
      state.selectedAssetId = vis[0]?.id || null;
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
      <button type="button" class="hw-live-pill ${isMuted ? 'is-muted' : ''}" id="hw-quick-btn" title="${state.lang === 'zh' ? '打开 R1 24h 状态与拾音控制' : 'Open R1 24h hardware control'}">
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
        <img class="mp-thumb" src="${dev ? (isMuted ? 'assets/switch-photo-mute.webp' : heroFinishPhoto(dev.finish)) : 'assets/hero-silver.webp'}" alt="">
        <div style="min-width:0;flex:1;">
          <div class="mp-title">${dev ? esc(pick(dev.name)) : (state.lang === 'zh' ? '纯声纹席位（无个人 R1）' : 'Voiceprint-only seat')}</div>
          <div class="mp-sub">${dev ? `Rutta Bar R1 · ${finishLabel(dev.finish)} · 24h USB-C` : (state.lang === 'zh' ? '可在公共会议室与同事 R1 识别' : 'Works in rooms & team R1s')}</div>
        </div>
      </div>

      ${dev ? `
        <div>
          <div class="mp-label">${state.lang === 'zh' ? 'R1 物理状态与灯光' : 'R1 Physical State & LED'}</div>
          <div class="apple-seg" style="width:100%;">
            <button type="button" class="apple-seg-btn ${dev.state === 'online' || dev.state === 'lid_closed' ? 'is-active' : ''}" data-hqp-state="online">${state.lang === 'zh' ? '24h 绿灯' : 'Ready'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'working' ? 'is-active' : ''}" data-hqp-state="working">${state.lang === 'zh' ? '拾音暖灯' : 'Active'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'muted' ? 'is-active' : ''}" data-hqp-state="muted">${state.lang === 'zh' ? '静音橙标' : 'Muted'}</button>
          </div>
        </div>

        <div class="db-meter-card">
          <div class="db-top">
            <span>${state.lang === 'zh' ? '双孔 15.7 mm 实时拾音' : 'Dual-Mic 15.7 mm Input'}</span>
            <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? '-∞ dB · 硬件断电' : '-25 dB · 本机处理'}</span>
          </div>
          <div class="db-segs" data-db-segs>
            ${Array.from({ length: 22 }, (_, i) => `<span class="${i >= 18 ? 'is-peak' : i >= 14 ? 'is-warm' : ''}"></span>`).join('')}
          </div>
          <div class="db-scale"><span>-60</span><span>-36</span><span>-18</span><span>-6</span><span>0 dB</span></div>
        </div>

        <div>
          <div class="mp-label">${state.lang === 'zh' ? '键盘声抑制降噪' : 'Noise Cancellation'}</div>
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
        <button type="button" class="btn btn-default btn-sm" id="hqp-pullback">${t('mbpPullbackBtn')}</button>
        <button type="button" class="btn btn-tinted btn-sm" id="hqp-open-r1">${state.lang === 'zh' ? '硬件与声纹 →' : 'My R1 →'}</button>
      </div>
    `;

    $$('[data-hqp-state]', pop).forEach((btn) => btn.addEventListener('click', () => {
      if (!dev) return;
      setDevicePhysicalState(dev, btn.dataset.hqpState);
      renderHardwarePopover();
    }));
    $$('[data-hqp-nc]', pop).forEach((btn) => btn.addEventListener('click', () => {
      state.noiseCancel = btn.dataset.hqpNc;
      renderHardwarePopover();
      if (state.activeTab === 'my-r1') renderView();
    }));
    $$('[data-hqp-vis]', pop).forEach((btn) => btn.addEventListener('click', () => {
      me.visibility = btn.dataset.hqpVis;
      renderAll();
      renderHardwarePopover();
    }));
    $('#hqp-pullback', pop)?.addEventListener('click', () => { pop.hidden = true; pullbackRecent5mToPrivate(); });
    $('#hqp-open-r1', pop)?.addEventListener('click', () => { pop.hidden = true; state.activeTab = 'my-r1'; renderAll(); });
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
   * GLOBAL CHROME: SIDEBAR, MACOS 24H MENU BAR & ACCOUNT SWITCHER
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
    const visAssets = visibleAssetsForCurrentUser();
    const nudgeCount = visAssets.filter((a) => Boolean(a.nudge)).length;
    const activePlaybooks = state.playbooks.filter((p) => p.enabled).length;
    const enrolledCount = state.members.filter((m) => m.status === 'enrolled').length;
    const onlineBars = state.devices.filter((d) => d.state !== 'muted').length;

    $('#sb-ws-sub').textContent = state.lang === 'zh'
      ? `${onlineBars} 台 24h R1 在线 · 原声留本机`
      : `${onlineBars} 24h R1 online · Audio local`;

    $('#sb-acc-avatar').innerHTML = renderAvatar(me, 'md');
    $('#sb-acc-name').textContent = me.name;
    const devTag = dev ? `${finishLabel(dev.finish)} R1` : t('finishNone');
    $('#sb-acc-role').textContent = `${pick(me.role).split('·')[0].trim()} · ${devTag}`;

    const demoAccounts = ['leo', 'maya', 'chloe'].map(memberById).filter(Boolean);
    $('#account-menu-items').innerHTML = demoAccounts.map((acc) => {
      const ad = acc.deviceId ? deviceById(acc.deviceId) : null;
      const roleDesc = acc.isAdmin
        ? (state.lang === 'zh' ? '创始人 + 空间治理管理员' : 'Founder + Admin')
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

    const r1StatusShort = dev
      ? (state.lang === 'zh' ? r1StateMeta(dev.state).shortZh : r1StateMeta(dev.state).shortEn)
      : (me.visibility === 'self' ? selfVisShort(me) : (state.lang === 'zh' ? '声纹' : 'Voice'));

    // Slimmed-down 3-item Workspace Nav + 4-item Admin Governance Nav
    const workItems = [
      { id: 'assets', icon: ICONS.assets, label: t('navAssets'), count: nudgeCount || visAssets.length, unread: nudgeCount > 0 },
      { id: 'playbooks', icon: ICONS.playbooks, label: t('navPlaybooks'), count: `${activePlaybooks}/${state.playbooks.length}` },
      { id: 'my-r1', icon: ICONS.r1, label: t('navMyR1'), count: r1StatusShort }
    ];

    const adminItems = [
      { id: 'overview', icon: ICONS.chart, label: t('navOverview') },
      { id: 'members', icon: ICONS.users, label: t('navMembers'), count: enrolledCount },
      { id: 'devices', icon: ICONS.devices, label: t('navDevices'), count: `${onlineBars}/${state.devices.length}` },
      { id: 'governance', icon: ICONS.shield, label: t('navGovernance') }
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
        state.editingAssetId = null;
        state.editDraft = null;
        $('#hw-quick-popover').hidden = true;
        renderAll();
      });
    });

    // Top macOS Menu Bar Status Sync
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

    // Menu Bar Lightweight Remote Popover
    const mpHeader = $('#mp-header');
    if (mpHeader) {
      const myFeedCount = visibleDeliveryFeedForCurrentUser().length;
      mpHeader.innerHTML = `
        <img class="mp-thumb" src="${dev ? (dev.state === 'muted' ? 'assets/switch-photo-mute.webp' : heroFinishPhoto(dev.finish)) : 'assets/hero-silver.webp'}" alt="">
        <div style="min-width:0;flex:1;">
          <div class="mp-title">${esc(me.name)} · ${dev ? `${finishLabel(dev.finish)} R1` : t('finishNone')}</div>
          <div class="mp-sub">${state.lang === 'zh' ? `今日已静默分发 ${myFeedCount} 次 · 本地过滤 ${state.filteredNoiseToday} 段杂音` : `${myFeedCount} silent deliveries · ${state.filteredNoiseToday} noise dropped`}</div>
        </div>
      `;
    }

    const latestFeed = visibleDeliveryFeedForCurrentUser()[0];
    const mpLatest = $('#mp-latest-delivery');
    if (mpLatest) {
      mpLatest.innerHTML = latestFeed ? `
        <div class="mp-label">${state.lang === 'zh' ? '最近一条无感送达（无需开主窗口）' : 'Latest Silent Delivery'}</div>
        <button type="button" class="mp-receipt" id="mbp-open-latest">
          <span style="display:inline-flex;align-items:center;gap:7px;min-width:0;">
            ${renderToolMark(latestFeed.appId, true)}
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong>${esc(latestFeed.appName)}</strong> · ${esc(pick(latestFeed))}</span>
          </span>
          <span style="color:var(--teal-hover);flex-shrink:0;">↗</span>
        </button>
      ` : `<div style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '24h 静默待机中，暂无外发记录' : 'Quietly standing by 24h'}</div>`;

      $('#mbp-open-latest', mpLatest)?.addEventListener('click', () => {
        $('#menubar-popover').hidden = true;
        state.selectedAssetId = latestFeed.assetId;
        state.activeTab = 'assets';
        renderAll();
      });
    }

    const visSelfBtn = $('[data-set-vis="self"]', $('#mbp-vis-grid'));
    if (visSelfBtn) visSelfBtn.textContent = selfVisShort(me);
    $$('[data-set-vis]', $('#mbp-vis-grid')).forEach((b) => b.classList.toggle('is-active', b.dataset.setVis === me.visibility));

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
    if (quotePlayTimer) { clearInterval(quotePlayTimer); quotePlayTimer = null; }
    playingAssetId = null;
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function updatePlaybackDOM(asset) {
    const barsWrap = $('#audio-bars');
    if (!barsWrap) return;
    const bars = $$('span', barsWrap);
    const lit = Math.round((quotePlayPct / 100) * bars.length);
    bars.forEach((b, i) => b.classList.toggle('is-played', i < lit));
    const elapsedSec = Math.round((quotePlayPct / 100) * (asset.durationSec || 120));
    const timeEl = $('#audio-time-label');
    if (timeEl) timeEl.textContent = `${formatSec(elapsedSec)} / ${asset.duration}`;
    const playBtn = $('#btn-audio-play');
    if (playBtn) playBtn.innerHTML = playingAssetId === asset.id ? ICONS.pause : ICONS.play;
    let idx = 0;
    (asset.transcript || []).forEach((tr, i) => { if (elapsedSec >= tr.sec) idx = i; });
    activeTurnIdx = idx;
    $$('.tx-turn').forEach((el, i) => el.classList.toggle('is-active', i === activeTurnIdx));
  }

  function startPlayback(asset) {
    stopPlayback();
    playingAssetId = asset.id;
    updatePlaybackDOM(asset);
    quotePlayTimer = setInterval(() => {
      quotePlayPct += (1.3 * state.playbackSpeed);
      if (quotePlayPct >= 100) { quotePlayPct = 100; stopPlayback(); }
      updatePlaybackDOM(asset);
    }, 180);
  }

  /* =====================================================================
   * VIEW 1: 24H VOICE ASSETS & WHERE IT LANDED (3-STAGE VISUAL SPINE)
   * ===================================================================== */
  function renderAssetsView(root) {
    const me = signedInMember();
    const vis = visibleAssetsForCurrentUser();
    const query = state.assetSearch.trim().toLowerCase();

    const filtered = vis.filter((a) => {
      if (state.assetFilter === 'delivered' && !(a.deliveries && a.deliveries.length > 0)) return false;
      if (state.assetFilter === 'nudge' && !a.nudge) return false;
      if (state.assetFilter === 'private' && a.visibility !== 'private') return false;
      if (!query) return true;
      return (pick(a.title) + pick(a.shortTitle) + pick(a.stitchedSpan) + a.deliveries.map((d) => d.appName).join(' ')).toLowerCase().includes(query);
    });

    if (!filtered.some((a) => a.id === state.selectedAssetId)) {
      state.selectedAssetId = filtered[0]?.id || vis[0]?.id || null;
    }
    const asset = vis.find((a) => a.id === state.selectedAssetId) || null;
    const isEditing = Boolean(asset && state.editingAssetId === asset.id && state.editDraft);

    // Left 24h Ambient Stream HTML
    const groupedHTML = (() => {
      if (!filtered.length) {
        return `<div style="padding:28px 14px;text-align:center;color:var(--label-3);font-size:12px;">${state.lang === 'zh' ? '当前筛选下暂无可见语音资产' : 'No voice assets match this filter'}</div>`;
      }
      const groups = new Map();
      filtered.forEach((a) => {
        const g = pick(a.dayGroup);
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(a);
      });
      let html = '';
      groups.forEach((list, gName) => {
        html += `<div class="day-head">${esc(gName)}</div>`;
        list.forEach((a) => {
          const avatars = a.participants.slice(0, 4).map((p) => renderAvatar(memberById(p.memberId), 'sm')).join('');
          const uniqueAppIds = [...new Set(a.deliveries.map((d) => d.appId))];
          const destDots = a.nudge
            ? `<span class="tag tag-teal">${ICONS.spark} ${state.lang === 'zh' ? '可生成草稿' : 'Nudge'}</span>`
            : uniqueAppIds.length
              ? `<span class="ar-dest-dots">${uniqueAppIds.slice(0, 3).map((aid) => renderToolMark(aid, true)).join('')}</span>`
              : `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅本机私密' : 'Private'}</span>`;
          html += `
            <button type="button" class="asset-row ${asset?.id === a.id ? 'is-selected' : ''}" data-select-asset="${a.id}">
              <div class="ar-meta">
                <span>${esc(pick(a.when))} · ${a.visibility === 'private' ? (state.lang === 'zh' ? '🔒 私密' : '🔒 Private') : (a.capturedBars.length > 1 ? `${a.capturedBars.length} 台 R1` : '本机 R1')}</span>
                <span style="font-family:var(--mono);font-size:10px;">${esc(a.duration)}</span>
              </div>
              <div class="ar-title">${esc(pick(a.shortTitle))}</div>
              <div class="ar-foot">
                <span class="avatar-stack">${avatars}</span>
                ${destDots}
              </div>
            </button>
          `;
        });
      });
      return html;
    })();

    // Center Column: Lightweight Source Record + Compact Local Audio + Audit Trail
    let centerHTML = '';
    let rightHTML = '';

    if (!asset) {
      centerHTML = `<div style="padding:48px 24px;text-align:center;color:var(--label-3);">${state.lang === 'zh' ? '请选择左侧一条 24h 语音资产' : 'Select a 24h voice asset'}</div>`;
    } else {
      const canEdit = canEditAsset(asset);
      const canAudio = canAccessRawAudio(asset);
      const scopeTag = asset.visibility === 'private'
        ? `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '本机私密资产' : 'Private Asset'}</span>`
        : `<span class="tag tag-teal">${state.lang === 'zh' ? '团队流转资产' : 'Team Stream'}</span>`;

      const editBoxHTML = isEditing ? `
        <div class="inline-edit-box">
          <div class="ie-head">${ICONS.edit} ${state.lang === 'zh' ? '修正底账事实（保存后自动记入溯源日志并同步刷新下游）' : 'Clarify Source Record (appends to audit log & refreshes destinations)'}</div>
          <label class="ie-field">
            <span>${state.lang === 'zh' ? '语音资产摘要标题' : 'Asset Summary Title'}</span>
            <input type="text" id="ie-title" value="${esc(state.editDraft.title)}">
          </label>
          <div class="ie-grid">
            <label class="ie-field">
              <span>${state.lang === 'zh' ? '关键结论 / 日期' : 'Key Outcome / Date'}</span>
              <input type="text" id="ie-after" value="${esc(state.editDraft.after)}">
            </label>
            <label class="ie-field">
              <span>${state.lang === 'zh' ? '补充说明' : 'Note'}</span>
              <input type="text" id="ie-note" value="${esc(state.editDraft.note)}">
            </label>
          </div>
          <div class="ie-actions">
            <button type="button" class="btn btn-default btn-sm" id="btn-ie-cancel">${t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-ie-save">${state.lang === 'zh' ? '保存并记入日志' : 'Save & Log'}</button>
          </div>
        </div>
      ` : '';

      // Compact Local Audio & Verbatim Quotes inside Center Source Sheet
      let audioBlockHTML = '';
      if (!canAudio) {
        audioBlockHTML = `
          <div class="local-player-box">
            <div class="locked-pane-card">
              <div class="locked-icon-circle">${ICONS.lock}</div>
              <strong style="font-size:13px;">${state.lang === 'zh' ? '仅在场当事人可回放本机原声与逐字稿' : 'Local Raw Audio Locked to Present Attendees'}</strong>
              <p style="font-size:11.5px;color:var(--label-3);line-height:1.55;max-width:300px;">
                ${state.lang === 'zh'
                  ? `你当前身份为 ${me.name}（${me.isAdmin ? '空间管理员' : '成员'}），未参与本场对话。原声 100% 留存在当事人的本地 Mac，管理员亦无法调取。右侧可查阅已同步至团队工具的结构化结论。`
                  : `You (${me.name}) were not present. Raw audio stays on attendees’ Macs and is unreachable even by Admins.`}
              </p>
            </div>
          </div>
        `;
      } else {
        const barColors = asset.participants.map((p) => memberById(p.memberId)?.color || '#2F95A0');
        const heights = [18, 34, 48, 26, 62, 76, 42, 30, 68, 84, 52, 38, 66, 78, 44, 28, 56, 70, 88, 46, 36, 60, 74, 50, 32, 64, 80, 48, 28, 58, 72, 44, 34, 66, 78, 50, 36, 54, 66, 40];
        const barsHTML = heights.map((h, i) => {
          const c = barColors[i % barColors.length];
          const played = (i / heights.length) * 100 < quotePlayPct;
          return `<span style="height:${Math.round(h * 0.34)}px;background:${c};" class="${played ? 'is-played' : ''}" data-seek-bar="${Math.round((i / heights.length) * 100)}"></span>`;
        }).join('');

        audioBlockHTML = `
          <div class="local-player-box">
            <div class="local-audio-badge">
              <span>${ICONS.shield} ${state.lang === 'zh' ? '原始录音 100% 留存本机 Mac · 不用于训练模型' : 'Raw audio stays 100% on Mac · Never trains AI'}</span>
              <span style="font-family:var(--mono);font-size:10px;">${state.localAudioCache.toUpperCase()}</span>
            </div>
            <div class="player-dock">
              <div class="audio-strip">
                <button type="button" class="audio-play" id="btn-audio-play" aria-label="Play/Pause">
                  ${playingAssetId === asset.id ? ICONS.pause : ICONS.play}
                </button>
                <div class="audio-bars" id="audio-bars">${barsHTML}</div>
                <div class="audio-meta-col">
                  <span class="audio-time" id="audio-time-label">${formatSec((quotePlayPct / 100) * asset.durationSec)} / ${esc(asset.duration)}</span>
                  <button type="button" class="speed-pill" id="btn-speed">${state.playbackSpeed}x</button>
                </div>
              </div>
              <div class="talk-chips">
                <button type="button" class="spk-filter-chip ${!state.speakerFilterId ? 'is-active' : ''}" data-filter-spk="">${state.lang === 'zh' ? '全部原声' : 'All'}</button>
                ${asset.participants.map((p) => {
                  const pm = memberById(p.memberId);
                  return `
                    <button type="button" class="spk-filter-chip ${state.speakerFilterId === p.memberId ? 'is-active' : ''}" data-filter-spk="${p.memberId}">
                      <i class="spk-dot" style="background:${pm?.color || '#2F95A0'};"></i>
                      <span>${esc(pm?.name.split(' ')[0] || p.memberId)} ${p.sharePct}%</span>
                    </button>
                  `;
                }).join('')}
                <button type="button" class="audio-pin-chip" id="btn-jump-pin">⌖ ${esc(pick(asset.pinLabel))}</button>
              </div>
            </div>
            <div class="transcript-list">
              ${asset.transcript.map((tr, idx) => {
                const spk = memberById(tr.speakerId);
                const dimmed = Boolean(state.speakerFilterId && state.speakerFilterId !== tr.speakerId);
                return `
                  <button type="button" class="tx-turn ${idx === activeTurnIdx ? 'is-active' : ''} ${dimmed ? 'is-dimmed' : ''}" data-jump-sec="${tr.sec}" data-turn-idx="${idx}">
                    <div class="tx-head">
                      <span class="tx-spk">${renderAvatar(spk, 'sm')}<span style="color:${spk?.color || 'var(--ink)'};">${esc(spk?.name || tr.speakerId)}</span></span>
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

      const logs = asset.auditLogs || [];
      centerHTML = `
        <div class="col-subbar-row">
          <div style="display:flex;align-items:center;gap:7px;">
            ${scopeTag}
            <span style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '真实数据源底账' : 'Source Record'}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${canEdit ? `<button type="button" class="btn btn-default btn-sm" id="btn-toggle-edit">${ICONS.edit} ${isEditing ? (state.lang === 'zh' ? '收起' : 'Close') : (state.lang === 'zh' ? '修正底账' : 'Clarify')}</button>` : ''}
            ${canEdit ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-priv">${asset.visibility === 'private' ? (state.lang === 'zh' ? '开放至团队流转' : 'Share to Team') : (state.lang === 'zh' ? '撤回为私密' : 'Make Private')}</button>` : ''}
          </div>
        </div>

        <div class="scroll-y">
          <div class="source-pad">
            <article class="source-sheet">
              <div>
                <div class="doc-byline">
                  <span>${esc(pick(asset.dateFull))}</span>
                  <span>·</span>
                  <span>${esc(retentionLabel())}</span>
                </div>
                <h1 class="doc-title">${esc(pick(asset.title))}</h1>
              </div>

              <div class="sync-provenance ${asset.visibility === 'private' ? 'is-private' : ''}">
                <span class="sp-bars">${asset.visibility === 'private' ? ICONS.lock : ICONS.r1} ${esc(pick(asset.stitchedSpan))}</span>
              </div>

              ${editBoxHTML}

              ${!isEditing && asset.keyFact ? `
                <div class="mac-fact-strip">
                  <div class="mfs-kicker">${esc(pick(asset.keyFact.kicker))}</div>
                  <div class="mfs-diff-row">
                    <span class="mfs-from">${esc(pick(asset.keyFact.before))}</span>
                    <span class="mfs-arrow">→</span>
                    <span class="mfs-to">${esc(pick(asset.keyFact.after))}</span>
                  </div>
                  <div class="mfs-caption">${esc(pick(asset.keyFact.note))}</div>
                </div>
              ` : ''}

              ${audioBlockHTML}

              <div class="doc-section">
                <div class="ds-label">
                  <span>${state.lang === 'zh' ? '溯源与修订日志（不可篡改）' : 'Immutable Source & Audit Log'}</span>
                  <span style="font-family:var(--mono);font-size:10.5px;">${logs.length} ${state.lang === 'zh' ? '条' : 'entries'}</span>
                </div>
                <div class="rev-log-list">
                  ${logs.map((lg) => {
                    const actor = lg.actorId ? memberById(lg.actorId) : null;
                    return `
                      <div class="rev-log-item">
                        <span class="rev-dot ${actor ? '' : 'is-sys'}"></span>
                        <span class="rev-time">${esc(lg.time)}</span>
                        <div style="flex:1;min-width:0;">
                          ${actor ? `<span class="rev-actor">${esc(actor.name)}</span>` : `<span class="rev-actor" style="color:var(--label-3);">R1</span>`}
                          <span>${esc(pick(lg))}</span>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </article>
          </div>
        </div>
      `;

      // Right Column: "Where It Landed ✓" — Real Embedded Destination App Cards!
      const destCount = asset.deliveries.length;
      let destBodyHTML = '';

      if (asset.nudge) {
        destBodyHTML = `
          <div class="nudge-card" id="contextual-nudge-card">
            <div class="nc-kicker">${ICONS.spark} ${esc(pick(asset.nudge.kicker))}</div>
            <div class="nc-title">${esc(pick(asset.nudge.title))}</div>
            <div class="nc-desc">${esc(pick(asset.nudge.desc))}</div>
            <div class="nc-safety">${ICONS.lock} ${state.lang === 'zh' ? '仅保存至 Gmail 草稿箱与日历预占，绝不替你自动发送邮件' : 'Drafts only — never sends emails automatically'}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-top:2px;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-activate-nudge">${esc(pick(asset.nudge.cta))}</button>
              <button type="button" class="btn btn-default btn-sm" id="btn-open-playbooks-from-nudge">${state.lang === 'zh' ? '查看全部配方' : 'All Playbooks'}</button>
            </div>
          </div>

          <div class="dest-intro">
            ${state.lang === 'zh'
              ? '平时你不需要频繁打开 Rutta 后台：当你口头说出重要承诺而尚未连接对应工具时，R1 仅在真实命中的这一刻轻推一次；启用后往后全天无感送达。'
              : 'R1 never forces heavy Day-1 setup — it gently suggests a Playbook only when you actually speak a matching moment.'}
          </div>
        `;
      } else if (asset.visibility === 'private' && destCount === 0) {
        destBodyHTML = `
          <div class="private-shield-card">
            <span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '零外发 · 严格私密隔离' : 'Zero Outbound · Strictly Private'}</span>
            <strong style="font-size:14.5px;color:var(--ink);">${state.lang === 'zh' ? '本段语音未推向任何团队工具或外部 CRM' : 'Blocked from all team tools & CRM'}</strong>
            <p style="font-size:12px;color:var(--label-2);line-height:1.6;">
              ${state.lang === 'zh'
                ? '由于已标记为私密资产（或通过顶部 R1 菜单栏撤回），这段对话彻底锁死在当事人本机与底账中，HubSpot、Notion、Slack 及空间管理员均无任何记录。'
                : 'Marked private — excluded from HubSpot, Notion, Slack, and Workspace Admins.'}
            </p>
            ${canEdit ? `<button type="button" class="btn btn-tinted btn-sm" id="btn-push-personal-claude">${ICONS.spark} ${state.lang === 'zh' ? '仅导入我的个人 Claude 私密会话' : 'Send to my Private Claude only'}</button>` : ''}
          </div>
        `;
      } else {
        destBodyHTML = `
          <div class="dest-intro">
            ${asset.visibility === 'private'
              ? (state.lang === 'zh' ? '🔒 仅推向你授权的个人本机 App，团队成员与空间管理员完全不可见。' : '🔒 Delivered strictly to your personal apps — invisible to team & Admins.')
              : (state.lang === 'zh' ? '无需在 Rutta 后台继续操作——R1 已将本次真实语境丝滑送达以下常用工作流，点击即可回到你熟悉的工具接着往下做：' : 'No need to work inside Rutta — context is already live in your daily tools below:')}
          </div>
          ${asset.deliveries.map((d) => `
            <article class="dest-card is-${esc(d.appId)}">
              <div class="dc-head">
                <div class="dc-app-id">
                  ${renderToolMark(d.appId)}
                  <div class="dc-app-meta">
                    <strong>${esc(d.appName)}</strong>
                    <small>${esc(d.destTitle)}</small>
                  </div>
                </div>
                <span class="tag tag-green">✓ ${esc(pick(d.badge))}</span>
              </div>
              <div class="dc-body">
                <div class="dc-lines">
                  ${d.bodyLines.map((ln) => `<div class="dc-line">${esc(pick(ln))}</div>`).join('')}
                </div>
                ${d.promptHint ? `<div class="dest-prompt-pill">${esc(pick(d.promptHint))}</div>` : ''}
              </div>
              <div class="dc-foot">
                <span style="font-size:11px;color:var(--label-3);font-family:var(--mono);">via Rutta R1</span>
                <button type="button" class="btn btn-default btn-sm" data-open-ext="${esc(d.appName)}" data-ext-dest="${esc(d.destTitle)}">${esc(pick(d.ctaLabel))}</button>
              </div>
            </article>
          `).join('')}
        `;
      }

      rightHTML = `
        <div class="col-subbar-row">
          <div style="display:flex;align-items:center;gap:7px;">
            <strong style="font-size:12.5px;color:var(--ink);">${state.lang === 'zh' ? '已自动流向你的日常 App' : 'Where It Landed'}</strong>
            <span class="tag ${asset.nudge ? 'tag-amber' : destCount ? 'tag-teal' : 'tag-neutral'}">
              ${asset.nudge
                ? (state.lang === 'zh' ? '1 条轻推建议' : '1 nudge')
                : destCount
                  ? `${destCount} ${state.lang === 'zh' ? '处已送达' : 'delivered'}`
                  : (state.lang === 'zh' ? '零外发' : 'Isolated')}
            </span>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-jump-playbooks">${state.lang === 'zh' ? '配置配方 →' : 'Playbooks →'}</button>
        </div>
        <div class="scroll-y"><div class="dest-pad">${destBodyHTML}</div></div>
      `;
    }

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navAssets'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '24h 静默采集 · 轻量数据源底账 · 丝滑送达日常工作流' : '24h ambient capture · Lightweight ledger · Seamless app delivery'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default btn-sm" id="btn-top-stack-picker">${ICONS.spark} ${state.lang === 'zh' ? '10 秒选日常工具' : 'Pick Stack'}</button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="assets-tri-grid">
        <section class="tri-col tri-timeline">
          <div class="col-subbar">
            <div class="ambient-24h-strip">
              <span style="display:inline-flex;align-items:center;gap:6px;"><span class="led-dot is-ready"></span>${state.lang === 'zh' ? '24h 静默在线' : '24h Quietly On'}</span>
              <span style="font-family:var(--mono);font-size:10px;">${state.lang === 'zh' ? `已滤除 ${state.filteredNoiseToday} 段杂音` : `${state.filteredNoiseToday} noise dropped`}</span>
            </div>
            <div class="search-field">
              ${ICONS.search}
              <input type="search" id="asset-search" placeholder="${state.lang === 'zh' ? '搜语音片段或终点 App…' : 'Search assets or apps…'}" value="${esc(state.assetSearch)}">
            </div>
            <div class="apple-seg" style="width:100%;">
              ${[
                { k: 'all', zh: '全部', en: 'All' },
                { k: 'delivered', zh: '已送达', en: 'Sent' },
                { k: 'nudge', zh: '轻推', en: 'Nudge' },
                { k: 'private', zh: '私密', en: 'Private' }
              ].map((f) => `<button type="button" class="apple-seg-btn ${state.assetFilter === f.k ? 'is-active' : ''}" data-asset-filter="${f.k}">${state.lang === 'zh' ? f.zh : f.en}</button>`).join('')}
            </div>
          </div>
          <div class="scroll-y"><div class="feed-pad">${groupedHTML}</div></div>
        </section>

        <section class="tri-col tri-source">${centerHTML}</section>
        <section class="tri-col tri-dest">${rightHTML}</section>
      </div>
    `;

    wireHardwareCapsule(root);

    $('#btn-top-stack-picker', root)?.addEventListener('click', openStackModal);
    $('#asset-search', root)?.addEventListener('input', (e) => {
      state.assetSearch = e.target.value;
      renderView();
      const inp = $('#asset-search', root);
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    $$('[data-asset-filter]', root).forEach((b) => b.addEventListener('click', () => {
      state.assetFilter = b.dataset.assetFilter;
      state.editingAssetId = null;
      renderView();
    }));
    $$('[data-select-asset]', root).forEach((b) => b.addEventListener('click', () => {
      stopPlayback();
      quotePlayPct = 0;
      activeTurnIdx = 0;
      state.speakerFilterId = null;
      state.editingAssetId = null;
      state.editDraft = null;
      state.selectedAssetId = b.dataset.selectAsset;
      renderView();
    }));

    if (!asset) return;

    // Inline source clarification
    $('#btn-toggle-edit', root)?.addEventListener('click', () => {
      if (state.editingAssetId === asset.id) {
        state.editingAssetId = null;
        state.editDraft = null;
      } else {
        state.editingAssetId = asset.id;
        state.editDraft = {
          title: pick(asset.title),
          after: asset.keyFact ? pick(asset.keyFact.after) : '',
          note: asset.keyFact ? pick(asset.keyFact.note) : ''
        };
      }
      renderView();
    });
    $('#btn-ie-cancel', root)?.addEventListener('click', () => { state.editingAssetId = null; state.editDraft = null; renderView(); });
    $('#btn-ie-save', root)?.addEventListener('click', () => {
      const nt = $('#ie-title', root)?.value.trim();
      const na = $('#ie-after', root)?.value.trim();
      const nn = $('#ie-note', root)?.value.trim();
      const changes = [];
      if (nt && nt !== pick(asset.title)) {
        asset.title[state.lang] = nt;
        asset.shortTitle[state.lang] = nt.slice(0, 26);
        changes.push(`标题修正为「${nt}」`);
      }
      if (asset.keyFact && na && na !== pick(asset.keyFact.after)) {
        const prev = pick(asset.keyFact.after);
        asset.keyFact.after[state.lang] = na;
        changes.push(`结论澄清「${prev} → ${na}」`);
      }
      if (asset.keyFact && nn !== undefined) asset.keyFact.note[state.lang] = nn;
      appendAuditLog(
        asset,
        state.currentAccountId,
        changes.length ? `${changes.join('；')}（已同步刷新下游已送达工具）` : '核对数据源底账并记录澄清',
        changes.length ? `Clarified record & refreshed destinations` : 'Verified source ledger'
      );
      state.editingAssetId = null;
      state.editDraft = null;
      renderAll();
      showToast(state.lang === 'zh' ? '底账已修正并记入不可篡改日志' : 'Source updated & logged');
    });

    // Pull back to private / reopen to team
    $('#btn-toggle-priv', root)?.addEventListener('click', () => {
      if (asset.visibility === 'team') {
        asset.visibility = 'private';
        asset.deliveries = [];
        asset.nudge = null;
        state.deliveryFeed = state.deliveryFeed.filter((f) => f.assetId !== asset.id);
        appendAuditLog(asset, state.currentAccountId, '撤回为「本机私密资产」，停止向外部团队工具分发', 'Reverted to Private Asset — stopped external team delivery');
        renderAll();
        showToast(state.lang === 'zh' ? '已撤回为本机私密，停止外部团队分发' : 'Reverted to Private');
      } else {
        asset.visibility = 'team';
        appendAuditLog(asset, state.currentAccountId, '开放至「团队流转资产」，允许命中团队分发配方', 'Opened to Team Stream');
        renderAll();
        showToast(state.lang === 'zh' ? '已开放至团队流转资产' : 'Opened to Team Stream');
      }
    });

    // Contextual Nudge CTA!
    $('#btn-activate-nudge', root)?.addEventListener('click', () => activateGmailNudgeForAsset(asset));
    $('#btn-open-playbooks-from-nudge', root)?.addEventListener('click', () => { state.activeTab = 'playbooks'; renderAll(); });
    $('#btn-jump-playbooks', root)?.addEventListener('click', () => { state.activeTab = 'playbooks'; renderAll(); });

    // Private 1v1 optional personal Claude push
    $('#btn-push-personal-claude', root)?.addEventListener('click', () => {
      asset.deliveries = [
        {
          appId: 'claude',
          appName: 'Claude (Private)',
          badge: { zh: '仅导入你的个人私密会话 · 刚刚', en: 'Imported to Personal Private Claude' },
          destTitle: 'Personal Chat · 50 台阶梯成本内部测算',
          bodyLines: [
            { zh: '已安全载入你的个人 Claude 私密上下文，绝不进入团队 Project、HubSpot 或管理员后台。', en: 'Loaded into your personal Claude context only — excluded from team spaces & CRM.' }
          ],
          ctaLabel: { zh: '在个人 Claude 中打开 ↗', en: 'Open Personal Claude ↗' }
        }
      ];
      appendAuditLog(asset, state.currentAccountId, '手动授权仅导入本人个人 Claude 私密会话（团队不可见）', 'Sent to personal private Claude chat only');
      renderAll();
      showToast(state.lang === 'zh' ? '已安全导入你的个人 Claude 私密会话' : 'Sent to Personal Claude');
    });

    // External App Open CTA
    $$('[data-open-ext]', root).forEach((btn) => btn.addEventListener('click', () => {
      showToast(state.lang === 'zh' ? `正在唤起 ${btn.dataset.openExt} → ${btn.dataset.extDest}` : `Opening ${btn.dataset.openExt} → ${btn.dataset.extDest}`);
    }));

    // Compact Audio Player controls
    $('#btn-audio-play', root)?.addEventListener('click', () => {
      if (playingAssetId === asset.id) { stopPlayback(); updatePlaybackDOM(asset); }
      else { if (quotePlayPct >= 98) quotePlayPct = 0; startPlayback(asset); }
    });
    $('#btn-speed', root)?.addEventListener('click', () => {
      const steps = [1, 1.25, 1.5, 2];
      state.playbackSpeed = steps[(steps.indexOf(state.playbackSpeed) + 1) % steps.length];
      renderView();
    });
    $$('[data-seek-bar]', root).forEach((bar) => bar.addEventListener('click', () => {
      quotePlayPct = Number(bar.dataset.seekBar);
      updatePlaybackDOM(asset);
    }));
    $('#btn-jump-pin', root)?.addEventListener('click', () => { quotePlayPct = asset.pinPct || 45; startPlayback(asset); });
    $$('[data-filter-spk]', root).forEach((b) => b.addEventListener('click', () => {
      state.speakerFilterId = b.dataset.filterSpk || null;
      renderView();
    }));
    $$('[data-jump-sec]', root).forEach((b) => b.addEventListener('click', () => {
      quotePlayPct = Math.min(99, Math.round((Number(b.dataset.jumpSec) / (asset.durationSec || 120)) * 100));
      activeTurnIdx = Number(b.dataset.turnIdx);
      startPlayback(asset);
    }));
  }

  /* =====================================================================
   * VIEW 2: 分发配方与连接器 (PLAYBOOKS & OVERSEAS CONNECTORS)
   * ===================================================================== */
  function renderPlaybooksView(root) {
    const filteredPbs = state.playbooks.filter((p) => state.playbookScopeFilter === 'all' || p.scope === state.playbookScopeFilter);
    const feed = visibleDeliveryFeedForCurrentUser(false);

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navPlaybooks'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '选好你的标杆配方，24h 后台静默把语音送到日常 App' : 'Pick Playbooks once — R1 silently routes context into your daily apps 24/7'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-stack-picker">${ICONS.spark} ${state.lang === 'zh' ? '10 秒按日常工具选配方' : '10s Stack Picker'}</button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <section class="pb-banner">
            <div style="min-width:0;flex:1;">
              <h2 style="font-family:var(--display);font-size:15.5px;font-weight:680;letter-spacing:-0.02em;">${state.lang === 'zh' ? '不用配置复杂规则——直接认领海外高频工作流配方' : 'Zero complex routing rules — activate ready-made Playbooks'}</h2>
              <p style="font-size:12px;color:var(--label-3);margin-top:2px;">${state.lang === 'zh' ? '平时无需打开 R1 后台：你继续在 Claude / ChatGPT / Gmail / Notion / HubSpot / Apple Notes 里干活，R1 作为 24h 数据源悄悄把上下文铺好。' : 'Keep living in Claude, ChatGPT, Gmail, Notion, HubSpot & Apple Notes while R1 silently feeds fresh context.'}</p>
            </div>
            <div class="apple-seg">
              ${[
                { k: 'all', zh: '全部配方', en: 'All' },
                { k: 'personal', zh: '个人私密', en: 'Personal' },
                { k: 'team', zh: '团队协作', en: 'Team' }
              ].map((f) => `<button type="button" class="apple-seg-btn ${state.playbookScopeFilter === f.k ? 'is-active' : ''}" data-pb-scope="${f.k}">${state.lang === 'zh' ? f.zh : f.en}</button>`).join('')}
            </div>
          </section>

          <section class="playbook-grid">
            ${filteredPbs.map((pb) => {
              const relatedAsset = visibleAssetsForCurrentUser().find((a) => a.playbookId === pb.id);
              return `
                <article class="playbook-card ${pb.enabled ? 'is-on' : ''}">
                  <div class="pc-top">
                    <div style="min-width:0;">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <span class="pc-apps">${pb.apps.map((aid) => renderToolMark(aid, true)).join('')}</span>
                        <span class="tag ${pb.scope === 'personal' ? 'tag-neutral' : 'tag-teal'}">${pb.scope === 'personal' ? (state.lang === 'zh' ? '🔒 个人私密' : '🔒 Personal') : (state.lang === 'zh' ? '团队共享' : 'Team')}</span>
                      </div>
                      <h3 class="pc-title">${esc(pick(pb.title))}</h3>
                    </div>
                    <button type="button" class="switch" data-toggle-pb="${pb.id}" role="switch" aria-checked="${pb.enabled}"></button>
                  </div>

                  <div class="pc-flow">
                    <div class="pc-flow-row"><span class="pc-flow-k">${state.lang === 'zh' ? '捕获' : 'WHEN'}</span><span>${esc(pick(pb.trigger))}</span></div>
                    <div class="pc-flow-row"><span class="pc-flow-k">${state.lang === 'zh' ? '送达' : 'SEND'}</span><span style="color:var(--ink);font-weight:530;">${esc(pick(pb.action))}</span></div>
                  </div>

                  <div class="pc-safety">${ICONS.lock} <span>${esc(pick(pb.safety))}</span></div>

                  <div class="pc-foot">
                    <span>${esc(pick(pb.lastTriggered))}</span>
                    ${relatedAsset ? `<button type="button" class="btn btn-tinted btn-sm" data-pb-jump="${relatedAsset.id}">${state.lang === 'zh' ? '看真实效果 →' : 'Inspect →'}</button>` : ''}
                  </div>
                </article>
              `;
            }).join('')}
          </section>

          <div>
            <div class="apple-section-label">
              <span>${state.lang === 'zh' ? '已接入的海外主流终点 App 与 Agent（MCP / OAuth）' : 'Mainstream Destination Apps & AI Agents (MCP / OAuth)'}</span>
              <span style="font-weight:460;">${state.lang === 'zh' ? '点击卡片一键授权或复制 MCP 命令' : 'Click any card to connect or copy MCP'}</span>
            </div>
            <div class="connector-grid">
              ${state.connectors.map((c) => `
                <button type="button" class="connector-tile" data-toggle-conn="${c.id}">
                  <div class="ct-top">
                    ${renderToolMark(c.id)}
                    <span class="tag ${c.connected ? 'tag-green' : 'tag-neutral'}" style="height:19px;font-size:10px;padding:0 7px;">${c.connected ? (state.lang === 'zh' ? '已连通' : 'Live') : (state.lang === 'zh' ? '待授权' : 'Connect')}</span>
                  </div>
                  <div>
                    <div class="ct-name">${esc(c.name)}</div>
                    <div class="ct-sub">${esc(c.target)}</div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="apple-section-label">
              <span>${state.lang === 'zh' ? '最近 24h 静默投递流水' : 'Recent 24h Silent Deliveries'}</span>
              <span style="font-weight:460;">${state.lang === 'zh' ? '个人私密投递仅本人可见' : 'Private deliveries visible only to you'}</span>
            </div>
            <div class="delivery-feed-list">
              ${feed.map((item) => `
                <button type="button" class="df-row" data-feed-open="${item.assetId}">
                  <span class="df-time">${esc(item.time)}</span>
                  ${renderToolMark(item.appId, true)}
                  <strong style="min-width:96px;color:var(--ink);">${esc(item.appName)}</strong>
                  <span style="flex:1;min-width:0;color:var(--label-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(item))}</span>
                  <span class="tag ${item.scope === 'private' ? 'tag-neutral' : 'tag-teal'}">${item.scope === 'private' ? (state.lang === 'zh' ? '🔒 仅你可见' : '🔒 Private') : (state.lang === 'zh' ? '团队管道' : 'Team')}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $('#btn-open-stack-picker', root)?.addEventListener('click', openStackModal);
    $$('[data-pb-scope]', root).forEach((b) => b.addEventListener('click', () => {
      state.playbookScopeFilter = b.dataset.pbScope;
      renderView();
    }));
    $$('[data-toggle-pb]', root).forEach((sw) => sw.addEventListener('click', () => {
      const pb = state.playbooks.find((p) => p.id === sw.dataset.togglePb);
      if (!pb) return;
      if (pb.id === 'pb-gmail' && !pb.enabled) {
        const gmailAsset = state.assets.find((a) => a.id === 'asset-gmail-nudge');
        if (gmailAsset && gmailAsset.nudge) {
          activateGmailNudgeForAsset(gmailAsset);
          return;
        }
      }
      pb.enabled = !pb.enabled;
      if (pb.enabled) pb.apps.forEach((aid) => { const c = connectorById(aid); if (c) c.connected = true; });
      renderAll();
      showToast(state.lang === 'zh' ? `配方「${pick(pb.title)}」已${pb.enabled ? '开启后台静默运行' : '暂停'}` : `Playbook ${pb.enabled ? 'enabled' : 'paused'}`);
    }));
    $$('[data-pb-jump]', root).forEach((b) => b.addEventListener('click', () => {
      state.selectedAssetId = b.dataset.pbJump;
      state.activeTab = 'assets';
      renderAll();
    }));
    $$('[data-toggle-conn]', root).forEach((b) => b.addEventListener('click', () => {
      const c = connectorById(b.dataset.toggleConn);
      if (!c) return;
      c.connected = !c.connected;
      renderView();
      showToast(state.lang === 'zh' ? `${c.name} 已${c.connected ? '连通（' + c.mode + '）' : '断开授权'}` : `${c.name} ${c.connected ? 'connected' : 'disconnected'}`);
    }));
    $$('[data-feed-open]', root).forEach((b) => b.addEventListener('click', () => {
      state.selectedAssetId = b.dataset.feedOpen;
      state.activeTab = 'assets';
      renderAll();
    }));
  }

  /* =====================================================================
   * VIEW 3: 我的 R1 与声纹 (AUTHENTIC 4-FINISH 3D + BALANCED HEIGHT)
   * ===================================================================== */
  function renderMyR1View(root) {
    const me = signedInMember();
    const dev = myDevice();
    const isMuted = dev?.state === 'muted';
    const meta = dev ? r1StateMeta(dev.state) : null;
    const ncMap = { off: state.lang === 'zh' ? '关闭' : 'Off', standard: state.lang === 'zh' ? '室内标准' : 'Standard', strong: state.lang === 'zh' ? '强效' : 'Strong' };

    let hwVisualHTML = '';
    if (dev) {
      const showSwitchMacro = state.hwPhotoMode === 'switch' || (state.hwPhotoMode === 'finish' && (dev.state === 'muted' || dev.state === 'working'));
      const frameClass = (state.hwPhotoMode === 'finish' || state.hwPhotoMode === 'switch') ? 'is-studio' : state.hwPhotoMode === 'closed' ? 'is-closed' : '';
      const photoSrc = showSwitchMacro
        ? switchMacroPhoto(dev.state)
        : state.hwPhotoMode === 'finish'
          ? heroFinishPhoto(dev.finish)
          : state.hwPhotoMode === 'closed'
            ? 'assets/closedside-1200.webp'
            : mountedPhoto(dev.finish);

      const capText = dev.state === 'muted'
        ? (state.lang === 'zh' ? '机械滑键物理断电 · 露高饱和橙标（拔下重插仍静音）' : 'Mechanical cutoff · Vivid orange flag persists unplugged')
        : dev.state === 'working'
          ? (state.lang === 'zh' ? '暖琥珀常亮 · 正在本机 Mac 实时处理团队声纹' : 'Steady amber · Processing locally on Mac')
          : state.hwPhotoMode === 'finish'
            ? (state.lang === 'zh' ? `${finishLabel(dev.finish)}阳极氧化铝 3D 本色 · 24h USB-C 无电池直连` : `${finishLabel(dev.finish)} anodized aluminum · 24h battery-free USB-C`)
            : (state.lang === 'zh' ? '齐平贴合 MacBook 侧面 · 合盖低功耗待机' : 'Flush on MacBook side · Lid-closed standby');

      hwVisualHTML = `
        <div class="hw-frame ${frameClass}">
          <img src="${photoSrc}" alt="Rutta Bar R1">
          <div class="hw-glass-pill">
            <span class="led-dot ${meta.ledClass}"></span>
            <span>${finishLabel(dev.finish)} R1 · ${state.lang === 'zh' ? meta.zh : meta.en}</span>
          </div>
          <div class="hw-caption">${esc(capText)}</div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:11px;flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:600;color:var(--label-2);">${state.lang === 'zh' ? 'R1 三态灯光与物理滑键自检' : 'R1 3-State LED & Mechanical Check'}</span>
          <div class="apple-seg">
            <button type="button" class="apple-seg-btn ${dev.state === 'online' || dev.state === 'lid_closed' ? 'is-active' : ''}" data-r1-state="online">${state.lang === 'zh' ? '24h 呼吸绿' : 'Ready'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'working' ? 'is-active' : ''}" data-r1-state="working">${state.lang === 'zh' ? '拾音暖琥珀' : 'Active'}</button>
            <button type="button" class="apple-seg-btn ${dev.state === 'muted' ? 'is-active' : ''}" data-r1-state="muted">${state.lang === 'zh' ? '物理静音橙标' : 'Muted'}</button>
          </div>
        </div>
      `;
    } else {
      hwVisualHTML = `
        <div class="hw-frame-empty">
          <strong style="color:var(--ink);font-size:14px;">${state.lang === 'zh' ? '纯声纹席位 · 无需个人 R1 亦可同步' : 'Voiceprint-Only Seat · No Personal R1 Required'}</strong>
          <p style="max-width:340px;line-height:1.55;">${state.lang === 'zh' ? '你当前未配发个人 Rutta Bar R1。在会议室或桌边讨论时，同事的 24h R1 会识别你的授权声纹，并将团队结论丝滑同步至 Notion / Slack。' : 'No personal R1 needed — team & room R1 units recognize your opt-in voiceprint and route team outcomes automatically.'}</p>
        </div>
      `;
    }

    const selfOptionTitle = dev
      ? (state.lang === 'zh' ? '仅我本机（及公共会议室 R1）可识别' : 'My Mac & Room R1s only')
      : (state.lang === 'zh' ? '仅公共会议室设备可识别' : 'Shared Room R1s only');
    const selfOptionDesc = dev
      ? (state.lang === 'zh' ? '在同事工位旁聊私事时，同事电脑上的 R1 遇到你的声音保持静默，绝不转写或进入团队流。' : 'Colleagues’ personal R1s ignore your voice; only your Mac & Room B recognize you.')
      : (state.lang === 'zh' ? '你当前无个人 R1：开启后仅公共会议室 B 的 R1 可识别你，同事个人 Mac 上的 R1 均忽略你的声音。' : 'No personal R1: only Room B recognizes your voice; personal R1s ignore you.');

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
          <span class="pb-meta">${dev ? `Rutta Bar R1 · ${finishLabel(dev.finish)} · 24h USB-C · ${dev.firmware}` : (state.lang === 'zh' ? '纯声纹席位 · 本地加密' : 'Voiceprint-only seat')}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? 'Rutta Bar R1 24h 硬件实况' : 'Rutta Bar R1 24h Hardware'}</span>
                ${dev ? `
                  <div class="apple-seg">
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'finish' ? 'is-active' : ''}" data-hw-photo="finish">${state.lang === 'zh' ? '本色机身' : '3D Finish'}</button>
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'mounted' ? 'is-active' : ''}" data-hw-photo="mounted">${state.lang === 'zh' ? '装机' : 'On Mac'}</button>
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'switch' ? 'is-active' : ''}" data-hw-photo="switch">${state.lang === 'zh' ? '滑键特写' : 'Switch'}</button>
                    <button type="button" class="apple-seg-btn ${state.hwPhotoMode === 'closed' ? 'is-active' : ''}" data-hw-photo="closed">${state.lang === 'zh' ? '合盖' : 'Closed'}</button>
                  </div>
                ` : ''}
              </div>

              <div class="apple-card apple-card-pad">
                ${hwVisualHTML}
                <div class="r1-specs-strip" style="margin-top:11px;">
                  <div class="r1-spec-pill"><strong>32.0 × 5.4 mm</strong><small>${state.lang === 'zh' ? '铝合金 · 侧探 5.5mm' : 'Aluminum · 5.5mm'}</small></div>
                  <div class="r1-spec-pill"><strong>Ø 0.40 mm ×2</strong><small>${state.lang === 'zh' ? '双孔独立 MEMS' : 'Dual MEMS'}</small></div>
                  <div class="r1-spec-pill"><strong>15.7 mm 基线</strong><small>${state.lang === 'zh' ? '3D 抑制键盘声' : 'Keyboard reject'}</small></div>
                  <div class="r1-spec-pill"><strong>24h 无电池</strong><small>${state.lang === 'zh' ? 'USB-C 常驻直连' : 'USB-C always-on'}</small></div>
                </div>

                ${dev ? `
                  <div class="db-meter-card" style="margin-top:11px;">
                    <div class="db-top">
                      <span>${state.lang === 'zh' ? '双孔拾音实时电平（2–4 人桌面覆盖）' : 'Dual-Mic Live Level (2–4 person desk)'}</span>
                      <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? '-∞ dB · 物理静音断电' : '-26 dB · 24h 待机'}</span>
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
                      <div style="font-weight:580;color:var(--ink);">${state.lang === 'zh' ? 'macOS 原生 USB 麦克风模式' : 'macOS Native USB Mic Mode'}</div>
                      <div style="font-size:11px;color:var(--label-3);">${state.lang === 'zh' ? 'Zoom / Google Meet / Teams 直接调用，挂断后无缝接续桌边复盘' : 'Works in Zoom/Meet/Teams, then continues seamlessly after hangup'}</div>
                    </div>
                    <button type="button" class="switch" id="sw-usb-mic" role="switch" aria-checked="${state.usbCallMicMode}"></button>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '环境降噪档位（15.7 mm 抑制键盘声）' : 'Keyboard Noise Suppression'}</span>
                    <div class="apple-seg">
                      ${['off', 'standard', 'strong'].map((k) => `<button type="button" class="apple-seg-btn ${state.noiseCancel === k ? 'is-active' : ''}" data-r1-nc="${k}">${ncMap[k]}</button>`).join('')}
                    </div>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? 'Mac 合盖 24h 低功耗待机' : '24h Lid-Closed Low-Power Standby'}</span>
                    <button type="button" class="switch" id="sw-lid" role="switch" aria-checked="${dev.lidStandby}"></button>
                  </div>
                  <div class="prop-row">
                    <span>${state.lang === 'zh' ? '防爆音限幅 · R1 固件版本' : 'Auto Limiter · Firmware'}</span>
                    <span style="display:inline-flex;align-items:center;gap:8px;">
                      <span style="font-family:var(--mono);">${esc(dev.firmware)}</span>
                      <button type="button" class="btn btn-default btn-sm" id="btn-fw-check">${state.lang === 'zh' ? '检查更新' : 'Check'}</button>
                    </span>
                  </div>
                </div>
              ` : ''}
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="apple-section-label">
                <span>${esc(t('visLabel'))}</span>
                <span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅本人可改' : 'Personal only'}</span>
              </div>

              <div class="apple-radio-group">
                <button type="button" class="apple-radio-row ${me.visibility === 'team' ? 'is-selected' : ''}" data-my-vis="team">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '允许同团队成员的 R1 识别我（默认）' : 'Allow teammates’ R1 units to recognize me (Default)'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '桌边协作时多台 R1 自动去重合并为 1 份真实资产，按团队配方丝滑送达常用工具。' : 'Multi-R1 desk talks deduplicate into 1 asset and route per team playbooks.'}</div>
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
                    <div class="rr-desc">${state.lang === 'zh' ? '午休或私密谈话时一键静音声纹，30 分钟内全团队 R1 忽略你的声音，到期自动恢复。' : 'All workspace R1 units ignore your voice for 30 minutes.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
              </div>

              <div class="apple-section-label" style="margin-top:2px;">
                <span>${state.lang === 'zh' ? '本机声纹与本地原声存储' : 'Local Voiceprint & Mac Storage'}</span>
              </div>

              <div class="prop-group">
                <div class="prop-row" style="background:var(--teal-surface);">
                  <span style="color:var(--teal-hover);font-weight:560;">${ICONS.shield} ${state.lang === 'zh' ? '原始录音 100% 留在本机 Mac，默认不上传、绝不用于训练模型' : 'Raw audio stays 100% on Mac · Never trains AI'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '个人声纹特征样本' : 'Personal voiceprint'}</span>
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

              <div class="apple-section-label" style="margin-top:2px;">
                <span>${state.lang === 'zh' ? '24h 本机声纹门禁实况' : '24h Local Voiceprint Gate'}</span>
              </div>
              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '今日拦截未入库访客与键盘杂音（阈值 0.86）' : 'Unmatched voices & noise dropped today (0.86)'}</span>
                  <span style="font-family:var(--mono);color:var(--ink);">${state.filteredNoiseToday} ${state.lang === 'zh' ? '段 · 0 落盘' : 'dropped'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '空间管理员原声与私密资产权限' : 'Admin access to raw audio / private'}</span>
                  <span class="lock-pill">${ICONS.lock} ${state.lang === 'zh' ? '架构级禁止' : 'Blocked by design'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-hw-photo]', root).forEach((b) => b.addEventListener('click', () => { state.hwPhotoMode = b.dataset.hwPhoto; renderView(); }));
    $$('[data-r1-state]', root).forEach((b) => b.addEventListener('click', () => { if (dev) setDevicePhysicalState(dev, b.dataset.r1State); }));
    $('#sw-usb-mic', root)?.addEventListener('click', () => { state.usbCallMicMode = !state.usbCallMicMode; renderView(); });
    $$('[data-r1-nc]', root).forEach((b) => b.addEventListener('click', () => { state.noiseCancel = b.dataset.r1Nc; renderView(); }));
    $('#sw-lid', root)?.addEventListener('click', () => { if (dev) { dev.lidStandby = !dev.lidStandby; renderView(); } });
    $('#btn-fw-check', root)?.addEventListener('click', () => showToast(state.lang === 'zh' ? 'Rutta Bar R1 固件 v1.4.2 已是最新' : 'Firmware v1.4.2 up to date'));
    $$('[data-my-vis]', root).forEach((b) => b.addEventListener('click', () => { me.visibility = b.dataset.myVis; renderAll(); }));
    $$('[data-cache-opt]', root).forEach((b) => b.addEventListener('click', () => { state.localAudioCache = b.dataset.cacheOpt; renderView(); showToast(retentionLabel()); }));
    $('#btn-recalibrate-self', root)?.addEventListener('click', () => openEnrollModal(me.id));
  }

  /* =====================================================================
   * VIEW 4: 管道与流转总览 (ADMIN 3-STAGE DATA FLOW GOVERNANCE VIEW)
   * ===================================================================== */
  function renderOverviewView(root) {
    const isWeek = state.overviewRange === 'week';
    const onlineBars = state.devices.filter((d) => d.state !== 'muted').length;
    const mutedBars = state.devices.length - onlineBars;
    const enrolledCount = state.members.filter((m) => m.status === 'enrolled').length;
    const teamFeed = visibleDeliveryFeedForCurrentUser(true); // Strictly ZERO private entries!

    const chartData = isWeek
      ? [
          { label: state.lang === 'zh' ? '周一' : 'Mon', total: 10, delivered: 8 },
          { label: state.lang === 'zh' ? '周二' : 'Tue', total: 14, delivered: 12 },
          { label: state.lang === 'zh' ? '周三' : 'Wed', total: 17, delivered: 14 },
          { label: state.lang === 'zh' ? '周四' : 'Thu', total: 15, delivered: 13 },
          { label: state.lang === 'zh' ? '周五' : 'Fri', total: 12, delivered: 10 },
          { label: state.lang === 'zh' ? '周六' : 'Sat', total: 4, delivered: 3 },
          { label: state.lang === 'zh' ? '周日' : 'Sun', total: 5, delivered: 4 }
        ]
      : [
          { label: 'W1', total: 52, delivered: 44 },
          { label: 'W2', total: 64, delivered: 55 },
          { label: 'W3', total: 71, delivered: 61 },
          { label: 'W4', total: 77, delivered: 64 }
        ];

    const safeIdx = Math.min(state.selectedChartIdx, chartData.length - 1);
    const focusBar = chartData[safeIdx];
    const maxVal = Math.max(...chartData.map((d) => d.total), 12);

    const destFlows = [
      { name: 'Claude / ChatGPT', pct: 92, val: isWeek ? '22 次' : '84 次', color: '#D97757' },
      { name: 'Notion', pct: 80, val: isWeek ? '18 次' : '71 次', color: '#111214' },
      { name: 'Slack', pct: 68, val: isWeek ? '14 次' : '54 次', color: '#4A154B' },
      { name: 'HubSpot', pct: 46, val: isWeek ? '6 次' : '25 次', color: '#FF7A59' },
      { name: 'Linear / Asana', pct: 34, val: isWeek ? '4 次' : '18 次', color: '#5E6AD2' }
    ];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navOverview'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '24h 语音数据源健康度与团队管道投递实况 · 零员工监控' : '24h Voice Data Source Health & Team Pipeline Deliveries'}</span>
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
          <!-- 3-Stage Architecture Strip Communicating R1 Middleware Positioning in 1 Second! -->
          <section class="pipeline-flow-hero">
            <div class="pf-stage">
              <span class="pf-step-k">01 · 24H VOICE SOURCE</span>
              <div class="pf-val">${onlineBars} / ${state.devices.length} <span style="font-size:13px;font-weight:540;color:var(--label-3);">${state.lang === 'zh' ? '台 R1 在线' : 'R1 online'}</span></div>
              <div class="pf-sub">${state.lang === 'zh' ? 'USB-C 无电池 24h 常驻，含合盖待机与多机自动同频去重' : '24h battery-free USB-C presence with multi-R1 deduplication'}</div>
            </div>
            <div class="pf-arrow">→</div>
            <div class="pf-stage">
              <span class="pf-step-k">02 · LOCAL PRIVACY GATE</span>
              <div class="pf-val">${state.filteredNoiseToday} <span style="font-size:13px;font-weight:540;color:var(--label-3);">${state.lang === 'zh' ? '段今日即弃' : 'dropped today'}</span></div>
              <div class="pf-sub">${state.lang === 'zh' ? '原声 100% 留各成员本机 Mac，私人独白与 1v1 彻底隔离不出墙' : '100% local Mac audio · Private thoughts never touch team pipes'}</div>
            </div>
            <div class="pf-arrow">→</div>
            <div class="pf-stage is-teal">
              <span class="pf-step-k">03 · SILENT APP DELIVERY</span>
              <div class="pf-val">${isWeek ? 64 : 252} <span style="font-size:13px;font-weight:540;color:var(--teal-hover);">${state.lang === 'zh' ? '次丝滑送达' : 'deliveries'}</span></div>
              <div class="pf-sub">${state.lang === 'zh' ? '直接流入团队日常在用的 Claude · Notion · Slack · HubSpot · Linear' : 'Delivered directly into Claude, Notion, Slack, HubSpot & Linear'}</div>
            </div>
          </section>

          <section class="ov-mid-grid">
            <div class="ov-panel">
              <div class="ov-panel-head">
                <div>
                  <h3>${state.lang === 'zh' ? '团队工作流投递趋势与终点分布' : 'Team Pipeline Volume & Destination Mix'}</h3>
                  <p>${state.lang === 'zh' ? '仅统计进入团队共享管道的投递事件（不含个人私密配方）' : 'Aggregated team pipeline events only (personal playbooks excluded)'}</p>
                </div>
              </div>

              <div class="ov-chart-focus">
                <span><strong>${esc(focusBar.label)}</strong> · ${state.lang === 'zh' ? `共捕获 ${focusBar.total} 次团队协作切片，静默送达外部工具 ${focusBar.delivered} 次` : `${focusBar.total} team captures · ${focusBar.delivered} delivered`}</span>
                <span class="tag tag-teal">${Math.round((focusBar.delivered / focusBar.total) * 100)}% ${state.lang === 'zh' ? '直达率' : 'routed'}</span>
              </div>

              <div class="ov-chart-area">
                <div class="ov-grid-lines">
                  <div class="ov-grid-line"><span>${maxVal}</span><i></i></div>
                  <div class="ov-grid-line"><span>${Math.round(maxVal / 2)}</span><i></i></div>
                  <div class="ov-grid-line"><span>0</span><i></i></div>
                </div>
                <div class="ov-bars-row" style="grid-template-columns:repeat(${chartData.length},1fr);">
                  ${chartData.map((d, idx) => {
                    const totH = Math.max(12, Math.round((d.total / maxVal) * 104));
                    const confPct = Math.round((d.delivered / d.total) * 100);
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

              <div class="ov-flow-list">
                ${destFlows.map((fl) => `
                  <div class="ov-flow-row">
                    <span class="ov-flow-name">${esc(fl.name)}</span>
                    <div class="ov-flow-track"><div class="ov-flow-fill" style="width:${fl.pct}%;background:${fl.color};"></div></div>
                    <span class="ov-flow-val">${esc(fl.val)}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="ov-panel">
              <div class="ov-panel-head">
                <div>
                  <h3>${state.lang === 'zh' ? '团队共享管道最近投递流水' : 'Live Team Pipeline Feed'}</h3>
                  <p>${state.lang === 'zh' ? '只呈现团队共享资产流转回执，成员个人私密配方绝不进入此列表' : 'Team deliveries only — personal/1v1 private items never appear here'}</p>
                </div>
                <span class="lock-pill">${ICONS.lock} ${state.lang === 'zh' ? '私密零透出' : 'Private isolated'}</span>
              </div>

              <div class="delivery-feed-list" style="box-shadow:inset 0 0 0 0.5px var(--sep);">
                ${teamFeed.map((item) => `
                  <button type="button" class="df-row" data-ov-feed="${item.assetId}">
                    <span class="df-time">${esc(item.time)}</span>
                    ${renderToolMark(item.appId, true)}
                    <div style="flex:1;min-width:0;">
                      <div style="font-weight:600;color:var(--ink);font-size:12px;">${esc(item.appName)}</div>
                      <div style="font-size:11.5px;color:var(--label-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(item))}</div>
                    </div>
                    <span style="color:var(--teal-hover);font-size:11px;">↗</span>
                  </button>
                `).join('')}
              </div>

              <div class="early-perk-box" style="margin-top:auto;">
                <strong>${ICONS.shield} ${state.lang === 'zh' ? '数据底座合规边界（管理员视角）' : 'Admin Data Source Boundary'}</strong>
                <span>${state.lang === 'zh' ? '管理员只能观测团队级管道健康度、维护声纹白名单和 R1 硬件资产，无法查看任何成员的本机原声、个人 Apple Notes / Gmail 草稿或 1v1 私密对话。' : 'Admins oversee pipeline health, voiceprints, and R1 fleet only — never personal audio, drafts, or private 1v1s.'}</span>
              </div>
            </div>
          </section>

          <section class="ov-trust-card">
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${ICONS.shield} ${state.lang === 'zh' ? '原声本机留存率' : 'Local Mac Audio'}</div>
              <div class="ov-trust-val">100%</div>
              <div class="ov-trust-note">${esc(retentionLabel())}</div>
            </div>
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${state.lang === 'zh' ? '管理员调取私人原声' : 'Admin Raw Audio Reads'}</div>
              <div class="ov-trust-val">0 ${state.lang === 'zh' ? '次' : ''}</div>
              <div class="ov-trust-note">${state.lang === 'zh' ? '底层架构级物理隔离' : 'Blocked by architecture'}</div>
            </div>
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${state.lang === 'zh' ? '物理静音 R1（只读）' : 'Muted R1s (Read-only)'}</div>
              <div class="ov-trust-val">${mutedBars} / ${state.devices.length}</div>
              <div class="ov-trust-note">${state.lang === 'zh' ? '硬件断电 · 不可远程取消' : 'Mechanical cutoff'}</div>
            </div>
            <div class="ov-trust-cell">
              <div class="ov-trust-title">${state.lang === 'zh' ? '活跃白名单席位' : 'Active Voice Seats'}</div>
              <div class="ov-trust-val">${enrolledCount} / ${state.members.length}</div>
              <div class="ov-trust-note">${state.lang === 'zh' ? '支持纯声纹席位随时退出' : 'Opt-in only · Revocable'}</div>
            </div>
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-ov-range]', root).forEach((b) => b.addEventListener('click', () => { state.overviewRange = b.dataset.ovRange; state.selectedChartIdx = 0; renderView(); }));
    $$('[data-chart-idx]', root).forEach((b) => b.addEventListener('click', () => { state.selectedChartIdx = Number(b.dataset.chartIdx); renderView(); }));
    $$('[data-ov-feed]', root).forEach((b) => b.addEventListener('click', () => { state.selectedAssetId = b.dataset.ovFeed; state.activeTab = 'assets'; renderAll(); }));
  }

  /* =====================================================================
   * VIEW 5: 声纹白名单 (ADMIN VOICEPRINT ROSTER)
   * ===================================================================== */
  function renderMembersView(root) {
    const q = state.memberSearch.trim().toLowerCase();
    const filtered = state.members.filter((m) => {
      if (state.memberFilter !== 'all' && m.status !== state.memberFilter) return false;
      if (!q) return true;
      return (m.name + m.email + pick(m.role)).toLowerCase().includes(q);
    });

    if (!filtered.some((m) => m.id === state.selectedMemberId)) state.selectedMemberId = filtered[0]?.id || state.members[0]?.id;
    const sel = memberById(state.selectedMemberId);
    const selDev = sel?.deviceId ? deviceById(sel.deviceId) : null;

    const statusTag = (st) => st === 'enrolled'
      ? `<span class="tag tag-green">${state.lang === 'zh' ? '已生效' : 'Enrolled'}</span>`
      : st === 'invited'
        ? `<span class="tag tag-amber">${state.lang === 'zh' ? '待本机校准' : 'Invited'}</span>`
        : `<span class="tag tag-neutral">${state.lang === 'zh' ? '已停用' : 'Paused'}</span>`;
    const visLabel = (m) => m.visibility === 'team' ? t('visTeam') : m.visibility === 'self' ? selfVisShort(m) : t('visPause');

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navMembers'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '24h 声纹白名单 · 仅处理已同意加入的团队成员' : '24h opt-in roster · Unmatched visitors ignored'}</span>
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
                              <div><div class="mc-name">${esc(m.name)}</div><div class="mc-sub">${esc(pick(m.role))}</div></div>
                            </div>
                          </td>
                          <td>${md ? `<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;"><i class="swatch sw-${md.finish}"></i>${finishLabel(md.finish)} R1</span>` : `<span style="font-size:12px;color:var(--label-3);">${t('finishNone')}</span>`}</td>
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
                    <div class="prop-row"><span>${state.lang === 'zh' ? '声纹白名单状态' : 'Status'}</span><span>${statusTag(sel.status)}</span></div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '本人设定范围（只读）' : 'Scope (Read-only)'}</span><span>${esc(visLabel(sel))}</span></div>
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
                  <span>${state.lang === 'zh' ? '管理员只维护团队声纹席位与硬件配发，无法修改成员个人识别范围，也无法访问任何人的个人私密配方或本机原声。' : 'Admins manage seats and hardware only — personal scope, playbooks, and local Mac audio are strictly off-limits.'}</span>
                </div>
              ` : ''}
            </div>
          </div>
        </aside>
      </div>
    `;

    wireHardwareCapsule(root);

    $('#btn-open-enroll', root)?.addEventListener('click', () => openEnrollModal(null));
    $$('[data-mem-filter]', root).forEach((b) => b.addEventListener('click', () => { state.memberFilter = b.dataset.memFilter; renderView(); }));
    $('#mem-search', root)?.addEventListener('input', (e) => {
      state.memberSearch = e.target.value; renderView();
      const inp = $('#mem-search', root); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    $$('[data-sel-mem]', root).forEach((tr) => tr.addEventListener('click', () => { state.selectedMemberId = tr.dataset.selMem; renderView(); }));
    if (!sel) return;
    $('#btn-mem-recal', root)?.addEventListener('click', () => openEnrollModal(sel.id));
    $('#btn-mem-toggle', root)?.addEventListener('click', () => { sel.status = sel.status === 'paused' ? 'enrolled' : 'paused'; renderAll(); });
    $('#btn-mem-remove', root)?.addEventListener('click', () => {
      pendingDeleteMemberId = sel.id;
      $('#delete-desc').textContent = state.lang === 'zh'
        ? `确认将「${sel.name}」移出声纹白名单？${selDev ? `其名下 ${finishLabel(selDev.finish)} R1 将自动解绑。` : ''}`
        : `Remove ${sel.name} from the voiceprint roster?`;
      $('#delete-modal').hidden = false;
    });
  }

  /* =====================================================================
   * VIEW 6: 24H R1 设备池 (4-FINISH 3D RENDERS + STRICT READ-ONLY MUTE)
   * ===================================================================== */
  function renderDevicesView(root) {
    const dev = deviceById(state.selectedDeviceId) || state.devices[0];
    const owner = dev.ownerId ? memberById(dev.ownerId) : null;
    const meta = r1StateMeta(dev.state);
    const enrolledList = state.members.filter((m) => m.status === 'enrolled');
    const detailImg = dev.state === 'muted' ? 'assets/switch-photo-mute.webp' : heroFinishPhoto(dev.finish);

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navDevices'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? `${state.devices.length} 台 24h R1 · 硬件静音严格只读，支持设备资产转派` : `${state.devices.length} 24h R1 units · Read-only mute & asset transfer`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default btn-sm" id="btn-sim-visitor">${state.lang === 'zh' ? '声纹门禁自检' : 'Check Voice Gate'}</button>
          <button type="button" class="btn btn-tinted btn-sm" id="btn-sim-multibar">${state.lang === 'zh' ? '多机同频校验' : 'Verify Multi-R1'}</button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          ${state.multiBarSync ? `
            <div class="sync-banner">
              <span class="led-dot is-speaking"></span>
              <span>${state.lang === 'zh' ? '多机同频去重正常：Maya · Leo · Sam 的 3 台 24h R1 在同一房间自动合并为唯一 1 份语音资产，绝不向 Notion / Slack 重复推送。' : 'Multi-R1 dedup healthy: 3 nearby R1s merge into 1 single asset with zero duplicate app pushes.'}</span>
              <button type="button" class="btn btn-default btn-sm" style="margin-left:auto;" id="btn-close-multibar">${state.lang === 'zh' ? '收起' : 'Dismiss'}</button>
            </div>
          ` : ''}

          ${state.visitorGateActive ? `
            <div class="sync-banner is-visitor">
              <span class="led-dot is-ready"></span>
              <span>${state.lang === 'zh' ? `24h 门禁自检通过：检测到未入库访客语音（0.41 < 0.86）已在各 Mac 内存即时丢弃，今日累计本地过滤 ${state.filteredNoiseToday} 段。` : `Voice gate healthy: unmatched voice (0.41 < 0.86) dropped in Mac RAM (${state.filteredNoiseToday} today).`}</span>
              <button type="button" class="btn btn-default btn-sm" style="margin-left:auto;" id="btn-close-visitor">${state.lang === 'zh' ? '收起' : 'Dismiss'}</button>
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
                  <div class="dc-card-body">
                    <div class="dc-top">
                      <span class="led-dot ${isSyncing ? 'is-speaking' : dm.ledClass}"></span>
                      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(d.name))}</span>
                    </div>
                    <div class="dc-sub" style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                      <span><i class="swatch sw-${d.finish}" style="margin-right:4px;vertical-align:-1px;"></i>${dOwner ? esc(dOwner.name.split(' ')[0]) : (state.lang === 'zh' ? '公共会议室' : 'Shared Room')}</span>
                      <span style="font-family:var(--mono);font-size:10px;">24h · ${esc(d.firmware)}</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </section>

          <section class="two-col-section">
            <div class="apple-card apple-card-pad" style="display:flex;flex-direction:column;gap:11px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div>
                  <h3 style="font-family:var(--display);font-size:15.5px;font-weight:660;">${esc(pick(dev.name))}</h3>
                  <p style="font-size:12px;color:var(--label-3);margin-top:2px;">Rutta Bar R1 · ${finishLabel(dev.finish)} · ${esc(pick(dev.location))}</p>
                </div>
                <span class="tag ${meta.tagClass}">${state.lang === 'zh' ? meta.zh : meta.en}</span>
              </div>
              <div class="hw-frame is-studio">
                <img src="${detailImg}" alt="Rutta Bar R1 ${dev.finish}">
                <div class="hw-glass-pill"><span class="led-dot ${meta.ledClass}"></span><span>${finishLabel(dev.finish)} R1 · ${state.lang === 'zh' ? meta.shortZh : meta.shortEn}</span></div>
              </div>
              <div class="r1-specs-strip">
                <div class="r1-spec-pill"><strong>32.0 × 5.4 mm</strong><small>${state.lang === 'zh' ? '铝合金机身' : 'Aluminum'}</small></div>
                <div class="r1-spec-pill"><strong>Ø 0.40 mm ×2</strong><small>${state.lang === 'zh' ? '双孔 MEMS' : 'Dual MEMS'}</small></div>
                <div class="r1-spec-pill"><strong>${esc(dev.firmware)}</strong><small>${state.lang === 'zh' ? '固件版本' : 'Firmware'}</small></div>
                <div class="r1-spec-pill"><strong>24h USB-C</strong><small>${state.lang === 'zh' ? '无电池常驻' : 'Battery-free'}</small></div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="apple-section-label"><span>${state.lang === 'zh' ? '硬件资产归属与只读遥测' : 'Asset Reassignment & Read-Only Telemetry'}</span></div>
              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '当前分配归属（可转派）' : 'Assigned Owner'}</span>
                  <select id="sel-dev-owner" style="height:28px;padding:0 9px;border-radius:7px;border:0.5px solid var(--sep-strong);background:#FFFFFF;font-size:12px;font-weight:560;">
                    <option value="" ${!dev.ownerId ? 'selected' : ''}>${state.lang === 'zh' ? '公共会议室共享设备' : 'Shared Conference Room'}</option>
                    ${enrolledList.map((em) => `<option value="${em.id}" ${dev.ownerId === em.id ? 'selected' : ''}>${esc(em.name)} (${esc(pick(em.role).split('·')[0].trim())})</option>`).join('')}
                  </select>
                </div>
                <div class="prop-row">
                  <div>
                    <div style="font-weight:580;color:var(--ink);">${state.lang === 'zh' ? '物理机械静音滑键状态' : 'Mechanical Mute Slider'}</div>
                    <div style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '物理电路断开，管理员绝无法远程取消或静默开启拾音' : 'Hardware cutoff — zero remote override'}</div>
                  </div>
                  <span class="tag ${dev.state === 'muted' ? 'tag-orange' : 'tag-green'}">${ICONS.lock} ${dev.state === 'muted' ? (state.lang === 'zh' ? '已静音（只读）' : 'Muted (Read-only)') : (state.lang === 'zh' ? '未静音（只读）' : 'Live (Read-only)')}</span>
                </div>
                <div class="prop-row"><span>${state.lang === 'zh' ? 'Mac 合盖 24h 低功耗待机' : '24h Lid-Closed Standby'}</span><span>${dev.lidStandby ? (state.lang === 'zh' ? '已开启' : 'On') : (state.lang === 'zh' ? '已关闭' : 'Off')}</span></div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '原声处理位置' : 'Audio Processing'}</span><span class="tag tag-teal">${owner ? `${esc(owner.name.split(' ')[0])} 本机 Mac` : (state.lang === 'zh' ? '会议室 B Mac mini' : 'Room B Mac mini')}</span></div>
              </div>
              <div class="early-perk-box">
                <strong>${ICONS.shield} ${state.lang === 'zh' ? '24h 常驻硬件信任承诺' : '24h Always-On Hardware Trust'}</strong>
                <span>${state.lang === 'zh' ? '顶部 LED 与侧边机械橙标均受物理电路硬连线控制，没有任何远程静默唤醒通道，团队成员敢 24 小时插在电脑侧面放心工作。' : 'Both the top LED and vivid orange mute flag are hardware-wired with zero silent remote wake.'}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-sel-dev]', root).forEach((b) => b.addEventListener('click', () => { state.selectedDeviceId = b.dataset.selDev; renderView(); }));
    $('#btn-sim-multibar', root)?.addEventListener('click', () => { state.multiBarSync = !state.multiBarSync; renderView(); });
    $('#btn-close-multibar', root)?.addEventListener('click', () => { state.multiBarSync = false; renderView(); });
    $('#btn-sim-visitor', root)?.addEventListener('click', () => { state.visitorGateActive = true; state.filteredNoiseToday += 1; renderView(); });
    $('#btn-close-visitor', root)?.addEventListener('click', () => { state.visitorGateActive = false; renderView(); });
    $('#sel-dev-owner', root)?.addEventListener('change', (e) => {
      const newOwnerId = e.target.value || null;
      state.members.forEach((m) => { if (m.deviceId === dev.id) m.deviceId = null; });
      if (newOwnerId) {
        const nextOwner = memberById(newOwnerId);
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
        showToast(state.lang === 'zh' ? '已设为公共会议室共享设备' : 'Set as shared room unit');
      }
      renderAll();
    });
  }

  /* =====================================================================
   * VIEW 7: 团队规则与隐私 (ADMIN TEAM PLAYBOOK GOVERNANCE & LOCKED PILLS)
   * ===================================================================== */
  function renderGovernanceView(root) {
    const teamPbs = state.playbooks.filter((p) => p.scope === 'team');

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navGovernance'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '管理团队默认推荐配方与不可关闭的底层隐私护栏' : 'Manage team default Playbooks & hardware-locked privacy guardrails'}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <!-- Left Column: Team Recommended Playbooks & Personal Sovereignty Wall -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '团队默认推荐配方（新成员加入自动同步）' : 'Team Default Recommended Playbooks'}</span>
              </div>

              <div class="setting-group">
                ${teamPbs.map((pb) => `
                  <div class="setting-row">
                    <div class="sr-left">
                      <div style="display:flex;gap:4px;margin-top:2px;">${pb.apps.slice(0, 2).map((aid) => renderToolMark(aid, true)).join('')}</div>
                      <div style="min-width:0;">
                        <div class="sr-title"><span>${esc(pick(pb.title))}</span></div>
                        <div class="sr-desc">${esc(pick(pb.action))}</div>
                      </div>
                    </div>
                    <button type="button" class="switch" data-gov-pb="${pb.id}" role="switch" aria-checked="${pb.enabled}"></button>
                  </div>
                `).join('')}
              </div>

              <div class="early-perk-box">
                <strong>${ICONS.lock} ${state.lang === 'zh' ? '个人私密配方主权边界（管理员不可见）' : 'Personal Playbook Sovereignty'}</strong>
                <span>${state.lang === 'zh' ? '成员自主启用的个人私密配方（如个人 Claude 记忆、Gmail 草稿兜底、Apple Notes / Reminders 随口分拣盒）完全归成员个人掌控，空间管理员无法查看开关状态或任何内容。' : 'Personal Playbooks (personal Claude, Gmail Drafts, Apple Notes) are controlled solely by each member and invisible to Admins.'}</span>
              </div>

              <div class="apple-section-label" style="margin-top:2px;">
                <span>${state.lang === 'zh' ? '团队工作流流转节奏' : 'Team Delivery Guardrail'}</span>
              </div>
              <div class="apple-radio-group">
                <button type="button" class="apple-radio-row ${state.deliveryPolicy === 'auto-grace' ? 'is-selected' : ''}" data-del-policy="auto-grace">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '24h 静默自动流转 + 5 分钟随时撤回为私密（推荐）' : '24h Silent Delivery + 5m Private Pullback (Recommended)'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '最大程度贴合“不用开后台”体验：多台 R1 捕获团队共识后直接推向 Notion / Slack / HubSpot，5 分钟内任一参会人可从菜单栏一键撤回。' : 'Zero-friction silent delivery with a 5-minute Menu Bar private pullback safety valve.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
                <button type="button" class="apple-radio-row ${state.deliveryPolicy === 'confirm-first' ? 'is-selected' : ''}" data-del-policy="confirm-first">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '当事人在通知条轻点确认后再流转' : 'Confirm on macOS Banner Before Team Delivery'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '适合高合规要求团队：桌面右上角弹出极轻通知，任一参会人点一下确认后才推往外部团队工具。' : 'Stricter mode: awaits a single tap on the macOS notification banner before syncing.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
              </div>
            </div>

            <!-- Right Column: 4 Hardware-Locked Privacy Guardrails (Crisp Lock Pills!) + Early-Bird Offer -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '底层隐私护栏（硬件与本机架构永久锁定）' : 'Hardware & Architecture Locked Privacy'}</span>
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
                    <span class="lock-pill">${ICONS.lock} ${state.lang === 'zh' ? '架构锁定已开启' : 'Locked On'}</span>
                  </div>
                `).join('')}
              </div>

              <div class="early-perk-box">
                <strong>${state.lang === 'zh' ? 'Rutta Bar R1 团队方案与早鸟权益（bar.rutta.io/product/r1）' : 'Rutta Bar R1 Team Plan & Early Access'}</strong>
                <span>${state.lang === 'zh' ? '专为 3–15 人线下高频沟通团队打造 · 标准价 $79 / 台 + $12 / 人 / 月' : 'Built for 3–15 person co-located teams · $79/unit + $12/member/mo'}</span>
                <span style="color:var(--ink);font-weight:580;">${state.lang === 'zh' ? '早鸟试享：赠 1 台 R1 + 首 3 月 6 折（$7.20/人/月）+ $0 预付 + 18 个月质保' : 'Early Access: 1 free R1 + 40% off first 3 mo ($7.20/mo) + $0 upfront + 18-mo warranty'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-gov-pb]', root).forEach((sw) => sw.addEventListener('click', () => {
      const pb = state.playbooks.find((p) => p.id === sw.dataset.govPb);
      if (!pb) return;
      pb.enabled = !pb.enabled;
      renderAll();
      showToast(state.lang === 'zh' ? `团队配方「${pick(pb.title)}」已${pb.enabled ? '启用' : '暂停'}` : `Team Playbook updated`);
    }));

    $$('[data-del-policy]', root).forEach((b) => b.addEventListener('click', () => {
      state.deliveryPolicy = b.dataset.delPolicy;
      renderView();
      showToast(state.lang === 'zh' ? '已更新团队流转保护模式' : 'Delivery policy updated');
    }));
  }

  /* =====================================================================
   * 10-SECOND ONBOARDING STACK PICKER SHEET (#stack-modal)
   * ===================================================================== */
  function openStackModal() {
    const stackApps = ['claude', 'chatgpt', 'gmail', 'notion', 'slack', 'hubspot', 'apple', 'linear'];
    const body = $('#stack-modal-body');

    const renderBody = () => {
      const matched = state.playbooks.filter((pb) => pb.apps.some((a) => state.selectedStackOnboarding.includes(a)));
      body.innerHTML = `
        <div class="stack-grid">
          ${stackApps.map((aid) => {
            const c = connectorById(aid);
            const on = state.selectedStackOnboarding.includes(aid);
            return `
              <button type="button" class="stack-opt ${on ? 'is-selected' : ''}" data-pick-stack="${aid}">
                ${renderToolMark(aid)}
                <div style="min-width:0;">
                  <div style="font-weight:620;font-size:12.5px;line-height:1.2;">${esc(c.name)}</div>
                  <div style="font-size:10.5px;color:var(--label-3);">${esc(c.kind)}</div>
                </div>
                <span class="so-check">✓</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="early-perk-box">
          <strong>${state.lang === 'zh' ? `已为你自动匹配 ${matched.length} 条海外高频静默配方：` : `Matched ${matched.length} Playbooks automatically:`}</strong>
          <span>${matched.map((p) => `· ${pick(p.title)}`).join('　') || (state.lang === 'zh' ? '请至少选择 1 个常用工具' : 'Pick at least 1 tool')}</span>
        </div>
      `;
      $$('[data-pick-stack]', body).forEach((b) => b.addEventListener('click', () => {
        const id = b.dataset.pickStack;
        if (state.selectedStackOnboarding.includes(id)) {
          state.selectedStackOnboarding = state.selectedStackOnboarding.filter((x) => x !== id);
        } else {
          state.selectedStackOnboarding.push(id);
        }
        renderBody();
      }));
    };

    renderBody();
    $('#stack-modal').hidden = false;
  }

  /* =====================================================================
   * ENROLL / CALIBRATE & DELETE MEMBER SHEETS
   * ===================================================================== */
  function stopMicStream() {
    if (sampleTimer) { clearInterval(sampleTimer); sampleTimer = null; }
    if (micStream) { micStream.getTracks().forEach((tr) => tr.stop()); micStream = null; }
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
    const target = targetMemberId ? memberById(targetMemberId) : null;
    state.enrollMode = target ? 'live' : 'invite';
    $('#enroll-modal-title').textContent = target ? (state.lang === 'zh' ? `重新校准声纹 · ${target.name}` : `Recalibrate · ${target.name}`) : (state.lang === 'zh' ? '添加团队成员' : 'Add Team Member');
    $('#enroll-name').value = target ? target.name : '';
    $('#enroll-role').value = target ? pick(target.role) : '';
    $('#enroll-email').value = target ? target.email : '';
    $('#enroll-name').disabled = Boolean(target);
    $('#voice-capture-box').dataset.state = 'idle';
    $('#vc-status-text').textContent = t('vcIdle');
    $('#btn-sample-label').textContent = t('vcStartBtn');
    $('#vc-wave').innerHTML = Array.from({ length: 24 }, () => '<span></span>').join('');
    $$('.finish-opt').forEach((b) => b.classList.toggle('is-selected', b.dataset.finish === 'none'));
    syncEnrollModalMode();
    $('#enroll-modal').hidden = false;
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
          box.dataset.state = 'done';
          $('#vc-status-text').textContent = t('vcDone');
          $('#btn-sample-label').textContent = t('vcResampleBtn');
          bars.forEach((sp, i) => { sp.style.height = `${8 + ((i * 7) % 16)}px`; });
        }
      }, 120);
    };
    if (useRealMic && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => { micStream = s; startAnim(); }).catch(startAnim);
    } else startAnim();
  }

  /* =====================================================================
   * WALKTHROUGH SHOT DIRECTOR (8 OVERSEAS BENCHMARK PRESETS)
   * ===================================================================== */
  function runDirectorShot(shotId) {
    $('#director-drawer').hidden = true;
    $('#hw-quick-popover').hidden = true;
    $('#menubar-popover').hidden = true;
    stopPlayback();

    if (shotId === 'shotClaude') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.assetFilter = 'all';
      state.selectedAssetId = 'asset-claude-pos';
    } else if (shotId === 'shotGmailNudge') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.assetFilter = 'all';
      state.selectedAssetId = 'asset-gmail-nudge';
    } else if (shotId === 'shotHubspot') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.assetFilter = 'all';
      state.selectedAssetId = 'asset-hubspot-debrief';
    } else if (shotId === 'shotSolo') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.assetFilter = 'all';
      state.selectedAssetId = 'asset-private-solo';
    } else if (shotId === 'shotPlaybooks') {
      state.currentAccountId = 'leo';
      state.activeTab = 'playbooks';
      state.playbookScopeFilter = 'all';
    } else if (shotId === 'shotMyR1') {
      state.currentAccountId = 'leo';
      state.activeTab = 'my-r1';
      state.hwPhotoMode = 'finish';
      const d = deviceById('bar-midnight');
      if (d) d.state = 'muted';
      playSwitchClick(true);
    } else if (shotId === 'shotAdminFlow') {
      state.currentAccountId = 'maya';
      state.activeTab = 'overview';
    } else if (shotId === 'shotBanner') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.selectedAssetId = 'asset-claude-pos';
      renderAll();
      showAmbientBanner({
        kicker: state.lang === 'zh' ? 'Rutta R1 · 刚刚静默送达' : 'Rutta R1 · Silently Delivered',
        title: state.lang === 'zh' ? '刚与 Maya 的讨论已注入 Claude 项目记忆' : 'Sync with Maya injected into Claude Project',
        desc: state.lang === 'zh' ? '已缝合今天 10:15 与 14:20 两段语境并同步写入 Notion 团队待办，无需打开后台即可回 Claude 接着聊。' : 'Stitched 10:15 + 14:20 fragments into Claude Project & Notion.',
        secondaryLabel: state.lang === 'zh' ? '转为私密' : 'Make Private',
        onSecondary: pullbackRecent5mToPrivate,
        primaryLabel: state.lang === 'zh' ? '在 Claude 中继续 ↗' : 'Open Claude ↗',
        onPrimary: () => showToast(state.lang === 'zh' ? '正在唤起 Claude Desktop · Project「R1 Product Core」' : 'Opening Claude Desktop')
      });
      return;
    }
    renderAll();
  }

  /* =====================================================================
   * MASTER RENDER & LIVE dB METER LOOP
   * ===================================================================== */
  function renderView() {
    const root = $('#view-container');
    if (!root) return;
    if (state.activeTab === 'assets') renderAssetsView(root);
    else if (state.activeTab === 'playbooks') renderPlaybooksView(root);
    else if (state.activeTab === 'my-r1') renderMyR1View(root);
    else if (state.activeTab === 'overview' && isAdmin()) renderOverviewView(root);
    else if (state.activeTab === 'members' && isAdmin()) renderMembersView(root);
    else if (state.activeTab === 'devices' && isAdmin()) renderDevicesView(root);
    else if (state.activeTab === 'governance' && isAdmin()) renderGovernanceView(root);
    else { state.activeTab = 'assets'; renderAssetsView(root); }
  }

  function renderAll() { syncChrome(); renderView(); }

  function tickMeters() {
    vuTick += 1;
    const dev = myDevice();
    const isMuted = !dev || dev.state === 'muted';
    const isWorking = dev?.state === 'working';

    $$('[data-micro-vu]').forEach((vu) => {
      $$('span', vu).forEach((bar, i) => {
        bar.style.height = isMuted ? '2px' : `${Math.max(2, Math.min(10, Math.round((isWorking ? 6 : 3) + Math.sin(vuTick * 0.7 + i * 1.1) * (isWorking ? 5 : 4))))}px`;
      });
    });

    $$('[data-db-segs]').forEach((segBox) => {
      const lit = isMuted ? 0 : Math.max(4, Math.min(20, Math.round((isWorking ? 14 : 9) + Math.sin(vuTick * 0.6) * 4)));
      $$('span', segBox).forEach((sp, i) => sp.classList.toggle('is-lit', i < lit));
    });

    $$('[data-db-readout]').forEach((ro) => {
      if (isMuted) ro.textContent = state.lang === 'zh' ? '-∞ dB · 物理静音断电' : '-∞ dB · Hardware Muted';
      else {
        const db = Math.round((isWorking ? -18 : -27) + Math.sin(vuTick * 0.5) * 3);
        ro.textContent = state.lang === 'zh' ? `${db} dB · ${isWorking ? '本机拾音中' : '24h 静默待机'}` : `${db} dB · ${isWorking ? 'Capturing locally' : '24h Standby'}`;
      }
    });
  }

  /* =====================================================================
   * STATIC CHROME EVENT WIRING
   * ===================================================================== */
  function initListeners() {
    $$('.lang-link').forEach((b) => b.addEventListener('click', () => { state.lang = b.dataset.lang; renderAll(); }));
    $('#tl-zoom')?.addEventListener('click', () => { state.windowZoomed = !state.windowZoomed; $('#toggle-zoom').checked = state.windowZoomed; syncChrome(); });

    $('#account-switcher-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#account-menu');
      const open = menu.hidden;
      $('#menubar-popover').hidden = true;
      $('#hw-quick-popover').hidden = true;
      menu.hidden = !open;
      $('#account-switcher-btn').setAttribute('aria-expanded', String(open));
    });

    $('#menubar-rutta-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('#menubar-popover');
      const open = pop.hidden;
      $('#account-menu').hidden = true;
      $('#hw-quick-popover').hidden = true;
      pop.hidden = !open;
      $('#menubar-rutta-btn').setAttribute('aria-expanded', String(open));
    });

    $$('[data-set-vis]', $('#mbp-vis-grid')).forEach((b) => b.addEventListener('click', () => {
      signedInMember().visibility = b.dataset.setVis;
      renderAll();
      showToast(state.lang === 'zh' ? '已更新本机声纹识别范围' : 'Voiceprint scope updated');
    }));

    $('#mbp-pullback-5m')?.addEventListener('click', pullbackRecent5mToPrivate);
    $('#mbp-toggle-mute')?.addEventListener('click', () => {
      const dev = myDevice();
      if (dev) setDevicePhysicalState(dev, dev.state === 'muted' ? 'online' : 'muted');
    });

    // Stack Picker Modal
    $('#stack-close')?.addEventListener('click', () => { $('#stack-modal').hidden = true; });
    $('#stack-cancel')?.addEventListener('click', () => { $('#stack-modal').hidden = true; });
    $('#stack-apply')?.addEventListener('click', () => {
      const picks = state.selectedStackOnboarding;
      state.playbooks.forEach((pb) => {
        const hit = pb.apps.some((a) => picks.includes(a));
        if (hit) {
          pb.enabled = true;
          pb.apps.forEach((a) => { const c = connectorById(a); if (c) c.connected = true; });
        }
      });
      if (picks.includes('gmail')) {
        const gmAsset = state.assets.find((a) => a.id === 'asset-gmail-nudge');
        if (gmAsset && gmAsset.nudge) activateGmailNudgeForAsset(gmAsset);
      }
      $('#stack-modal').hidden = true;
      renderAll();
      showToast(state.lang === 'zh' ? '已按你的常用工具激活静默分发配方，平时无需打开后台' : 'Activated Playbooks matching your stack');
    });

    // Director Drawer
    $('#director-trigger')?.addEventListener('click', () => { $('#director-drawer').hidden = !$('#director-drawer').hidden; });
    $('#director-close')?.addEventListener('click', () => { $('#director-drawer').hidden = true; });
    $$('[data-shot]').forEach((b) => b.addEventListener('click', () => runDirectorShot(b.dataset.shot)));
    $('#toggle-menubar')?.addEventListener('change', (e) => { state.showMenubar = e.target.checked; syncChrome(); });
    $('#toggle-zoom')?.addEventListener('change', (e) => { state.windowZoomed = e.target.checked; syncChrome(); });
    $('#toggle-sound')?.addEventListener('change', (e) => { state.soundEnabled = e.target.checked; });
    $('#dd-clean-mode')?.addEventListener('click', () => { state.cleanShot = !state.cleanShot; $('#director-drawer').hidden = true; syncChrome(); });
    $('#dd-reset')?.addEventListener('click', () => {
      stopPlayback();
      state = window.createInitialRuttaState();
      $('#director-drawer').hidden = true;
      $('#floating-card').hidden = true;
      renderAll();
      showToast(state.lang === 'zh' ? '已重置体验数据' : 'Demo reset');
    });

    // Enroll Modal
    $$('[data-enroll-mode]').forEach((b) => b.addEventListener('click', () => { state.enrollMode = b.dataset.enrollMode; syncEnrollModalMode(); }));
    $$('.finish-opt').forEach((b) => b.addEventListener('click', () => { $$('.finish-opt').forEach((x) => x.classList.remove('is-selected')); b.classList.add('is-selected'); }));
    $('#btn-start-sample')?.addEventListener('click', () => runVoiceSample(false));
    $('#btn-mic-sample')?.addEventListener('click', () => runVoiceSample(true));
    $('#enroll-close')?.addEventListener('click', () => { stopMicStream(); $('#enroll-modal').hidden = true; });
    $('#enroll-cancel')?.addEventListener('click', () => { stopMicStream(); $('#enroll-modal').hidden = true; });
    $('#enroll-save')?.addEventListener('click', () => {
      const name = $('#enroll-name').value.trim();
      const role = $('#enroll-role').value.trim() || (state.lang === 'zh' ? '团队成员' : 'Teammate');
      const email = $('#enroll-email').value.trim() || 'member@northstar.co';
      if (!name) { showToast(state.lang === 'zh' ? '请填写成员姓名' : 'Enter name'); return; }
      if (reenrollMemberId) {
        const target = memberById(reenrollMemberId);
        if (target) { target.status = 'enrolled'; target.bars = [56, 78, 64, 88, 52, 74, 84, 62, 70, 50]; }
        stopMicStream(); $('#enroll-modal').hidden = true; renderAll();
        showToast(state.lang === 'zh' ? '本地声纹已重新校准' : 'Recalibrated');
        return;
      }
      const id = `m-${Date.now().toString(36)}`;
      const isLive = state.enrollMode === 'live';
      const chosenFinish = $('.finish-opt.is-selected')?.dataset.finish || 'none';
      let assignedDevId = null;
      if (chosenFinish !== 'none') {
        assignedDevId = `bar-${Date.now().toString(36)}`;
        state.devices.push({
          id: assignedDevId, model: 'Rutta Bar R1',
          name: { zh: `${name.split(' ')[0]} 的 MacBook Air`, en: `${name.split(' ')[0]}’s MacBook Air` },
          kind: 'personal', ownerId: id, finish: chosenFinish, firmware: 'v1.4.2', state: 'online',
          lidStandby: true, usbMicActive: true, uptimeHours: 24, location: { zh: '24h 在线 · USB-C', en: '24h online · USB-C' }
        });
      }
      state.members.push({
        id, name, email, isAdmin: false, color: '#2F95A0', role: { zh: role, en: role },
        avatar: null, initials: name.slice(0, 2).toUpperCase(), tint: '#DCE8F2',
        status: isLive ? 'enrolled' : 'invited', deviceId: assignedDevId, visibility: 'team',
        lastHeard: isLive ? { zh: '刚刚 · 当前 Mac 校准完成', en: 'Just calibrated' } : { zh: '刚刚发送本地声纹邀请', en: 'Invite sent' },
        bars: isLive ? [54, 76, 62, 84, 58, 72, 80, 60, 68, 48] : []
      });
      state.selectedMemberId = id;
      stopMicStream(); $('#enroll-modal').hidden = true; renderAll();
      showToast(state.lang === 'zh' ? `已添加成员 ${name}` : `Added ${name}`);
    });

    // Delete Modal
    const closeDel = () => { pendingDeleteMemberId = null; $('#delete-modal').hidden = true; };
    $('#delete-close')?.addEventListener('click', closeDel);
    $('#delete-cancel')?.addEventListener('click', closeDel);
    $('#delete-confirm')?.addEventListener('click', () => {
      if (!pendingDeleteMemberId) return;
      const m = memberById(pendingDeleteMemberId);
      if (m?.deviceId) { const d = deviceById(m.deviceId); if (d) { d.ownerId = null; d.kind = 'shared'; } }
      state.members = state.members.filter((x) => x.id !== pendingDeleteMemberId);
      state.selectedMemberId = state.members[0]?.id || null;
      closeDel(); renderAll();
      showToast(state.lang === 'zh' ? '已注销该成员本地声纹并解绑硬件' : 'Voiceprint revoked');
    });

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

    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'd' || e.key === 'D') $('#director-drawer').hidden = !$('#director-drawer').hidden;
      else if (e.key === 'h' || e.key === 'H') { state.cleanShot = !state.cleanShot; syncChrome(); }
      else if (e.key === 'Escape') {
        $('#director-drawer').hidden = true;
        $('#stack-modal').hidden = true;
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
