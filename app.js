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
      state.onboardingOpen = false;
    } else if (roleParam === 'chloe') {
      state.currentAccountId = 'chloe';
      state.activeTab = 'hub';
      state.selectedAssetId = 'asset-notion-shift';
      state.timelineDay = 'week';
      state.onboardingOpen = false;
    } else if (roleParam === 'maya' || roleParam === 'leo') {
      state.currentAccountId = roleParam;
      state.activeTab = 'hub';
      state.selectedAssetId = 'asset-claude-pos';
    }
    const tabParam = params.get('tab');
    if (['hub', 'apps', 'subscribe', 'assets', 'my-r1'].includes(tabParam)) {
      state.activeTab = tabParam;
      state.onboardingOpen = false;
    }
    if (params.get('skip') === '1' || params.get('onboarding') === '0') {
      state.onboardingOpen = false;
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
    spark: '<svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.2"/><path d="M4.6 4.6a4.8 4.8 0 000 6.8M11.4 4.6a4.8 4.8 0 010 6.8M2.5 2.5a7.8 7.8 0 000 11M13.5 2.5a7.8 7.8 0 010 11" opacity="0.72"/></svg>',
    search: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.4"/><path d="M10.4 10.4L13.6 13.6" stroke-linecap="round"/></svg>',
    play: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M3.4 2.2l6.6 3.8-6.6 3.8V2.2z"/></svg>',
    pause: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><rect x="2.6" y="2.2" width="2.3" height="7.6" rx="0.6"/><rect x="7.1" y="2.2" width="2.3" height="7.6" rx="0.6"/></svg>',
    edit: '<svg width="12.5" height="12.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M10.8 2.8l2.4 2.4-7.4 7.4-3 .6.6-3 7.4-7.4z"/></svg>',
    close: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    plus: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
    bolt: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M9.1 2L3.8 9h4.1l-1 5 5.3-7H8.1l1-5z"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>',
    radio: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/><path d="M5.2 5.2a4 4 0 000 5.6M10.8 5.2a4 4 0 010 5.6M3 3a7 7 0 000 10M13 3a7 7 0 010 10"/></svg>',
    copy: '<svg width="12.5" height="12.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 5.5V3.9A1.4 1.4 0 009.1 2.5H3.9A1.4 1.4 0 002.5 3.9v5.2a1.4 1.4 0 001.4 1.4h1.6"/></svg>',
    terminal: '<svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 5.2L6.4 8l-3.2 2.8M8.2 11h4.6"/></svg>',
    sliders: '<svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="5.5" cy="4.5" r="1.5" fill="#FFFFFF"/><circle cx="10.5" cy="8" r="1.5" fill="#FFFFFF"/><circle cx="6.8" cy="11.5" r="1.5" fill="#FFFFFF"/></svg>',
    playCircle: '<svg width="11.5" height="11.5" viewBox="0 0 16 16" fill="currentColor"><path d="M5.2 3.4l8 4.6-8 4.6V3.4z"/></svg>'
  };

  /* Authentic Official Vector Brand SVGs (Zero Letter-in-a-Box Low-Fi Icons!) */
  const BRAND_SVGS = {
    claude: '<svg viewBox="0 0 24 24" fill="none"><g stroke="#D97757" stroke-width="2.1" stroke-linecap="round"><path d="M12 2.8v18.4M2.8 12h18.4M5.5 5.5l13 13M18.5 5.5l-13 13"/><path d="M8.5 3.5l7 17M15.5 3.5l-7 17M3.5 8.5l17 7M20.5 8.5l-17 7" stroke-width="1.45" opacity="0.88"/></g><circle cx="12" cy="12" r="2.2" fill="#D97757"/></svg>',
    chatgpt: '<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.2a3.7 3.7 0 013.6 2.8 3.7 3.7 0 012.7 5 3.7 3.7 0 01-1.6 4.7 3.7 3.7 0 01-4.7 1.1 3.7 3.7 0 01-4.7-1.1 3.7 3.7 0 01-1.6-4.7 3.7 3.7 0 012.7-5A3.7 3.7 0 0112 4.2z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    gmail: '<svg viewBox="0 0 24 24" fill="none"><path d="M3.5 7.4v10.2c0 .9.7 1.6 1.6 1.6h2.1v-7.1l4.8 3.6 4.8-3.6v7.1h2.1c.9 0 1.6-.7 1.6-1.6V7.4c0-1.4-1.6-2.2-2.7-1.3L12 10.5 6.2 6.1C5.1 5.2 3.5 6 3.5 7.4z" fill="#EA4335"/><path d="M3.5 7.4v10.2c0 .9.7 1.6 1.6 1.6h2.1v-7.8L3.5 8.6V7.4z" fill="#4285F4"/><path d="M20.5 7.4v10.2c0 .9-.7 1.6-1.6 1.6h-2.1v-7.8l3.7-2.8V7.4z" fill="#34A853"/><path d="M16.8 11.4V6.9l1-.8c1.1-.9 2.7-.1 2.7 1.3v1.2l-3.7 2.8z" fill="#FBBC04"/><path d="M7.2 11.4V6.9l-1-.8C5.1 5.2 3.5 6 3.5 7.4v1.2l3.7 2.8z" fill="#C5221F"/></svg>',
    gcal: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4" width="17" height="16.5" rx="2.8" fill="#FFFFFF" stroke="#4285F4" stroke-width="1.8"/><path d="M16.5 4h1.2A2.8 2.8 0 0120.5 6.8V8h-4V4z" fill="#EA4335"/><path d="M20.5 16v1.7a2.8 2.8 0 01-2.8 2.8H16V16h4.5z" fill="#34A853"/><path d="M3.5 16H8v4.5H6.3A2.8 2.8 0 013.5 17.7V16z" fill="#FBBC04"/><text x="12" y="15.4" text-anchor="middle" fill="#1A73E8" font-size="9.5" font-weight="800" font-family="-apple-system,sans-serif">31</text></svg>',
    notion: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.8 4.4l10.8-.8c1.1-.1 1.6.1 2.2.6l2.3 1.7c.4.3.5.5.5.9v12.1c0 .8-.3 1.2-1.2 1.3L7.6 21c-.8 0-1.2-.1-1.7-.7l-2-2.6c-.4-.5-.6-.9-.6-1.5V5.7c0-.7.3-1.2 1.5-1.3z" fill="#FFFFFF" stroke="#111214" stroke-width="1.65" stroke-linejoin="round"/><path d="M8.8 16.8V9.2l5.7 7.6h1.2V8.8h-1.4v5.7l-4.5-6H7.5v8.3h1.3z" fill="#111214"/></svg>',
    slack: '<svg viewBox="0 0 24 24" fill="none"><path d="M6.2 14.8a1.9 1.9 0 11-1.9-1.9h1.9v1.9zm1 0a1.9 1.9 0 113.8 0v4.8a1.9 1.9 0 11-3.8 0v-4.8z" fill="#E01E5A"/><path d="M9.1 6.2a1.9 1.9 0 111.9-1.9v1.9H9.1zm0 1a1.9 1.9 0 110 3.8H4.3a1.9 1.9 0 110-3.8h4.8z" fill="#36C5F0"/><path d="M17.8 9.1a1.9 1.9 0 111.9 1.9h-1.9V9.1zm-1 0a1.9 1.9 0 11-3.8 0V4.3a1.9 1.9 0 113.8 0v4.8z" fill="#2EB67D"/><path d="M14.9 17.8a1.9 1.9 0 11-1.9 1.9v-1.9h1.9zm0-1a1.9 1.9 0 110-3.8h4.8a1.9 1.9 0 110 3.8h-4.8z" fill="#ECB22E"/></svg>',
    hubspot: '<svg viewBox="0 0 24 24" fill="none"><circle cx="15.2" cy="13.2" r="4.1" stroke="#FF7A59" stroke-width="2.2"/><circle cx="15.2" cy="5.2" r="1.7" fill="#FF7A59"/><path d="M15.2 6.8v2.3" stroke="#FF7A59" stroke-width="2.1" stroke-linecap="round"/><circle cx="6.2" cy="10.2" r="1.9" fill="#FF7A59"/><path d="M7.9 10.8l3.5 1.3" stroke="#FF7A59" stroke-width="2.1" stroke-linecap="round"/><circle cx="8.2" cy="18.3" r="1.6" fill="#FF7A59"/><path d="M9.6 17.3l2.6-1.7" stroke="#FF7A59" stroke-width="2.1" stroke-linecap="round"/></svg>',
    apple: '<svg viewBox="0 0 24 24" fill="#FFFFFF"><path d="M15.2 3.3c.7-.9 1.2-2.1 1-3.3-1 .1-2.3.7-3 1.6-.6.8-1.2 2-1 3.2 1.2.1 2.3-.6 3-1.5zM18.9 13c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.8-2.1-1.6-.2-3.1 1-3.9 1-.8 0-2.1-.9-3.4-.9-1.8 0-3.4 1-4.3 2.6-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.9 3.4-.9s2 .9 3.4.8c1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.5-3-.1-.1-2.9-1.1-2.9-4.2z" transform="translate(0, 0.8) scale(0.92)" transform-origin="12 12"/></svg>',
    linear: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.2" stroke="#FFFFFF" stroke-width="1.7" opacity="0.3"/><path d="M4.6 14.3l5.1 5.1a8.2 8.2 0 01-5.1-5.1zM4 11.4l8.6 8.6a8.2 8.2 0 01-1.9.2L3.8 13.3c0-.6.1-1.3.2-1.9zm1.2-3.3l10.7 10.7c-.5.3-1 .6-1.6.8L4.4 9.7c.2-.6.5-1.1.8-1.6zm2.5-2.5L18.4 16.3a8.2 8.2 0 00-10.7-10.7z" fill="#FFFFFF"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.2l7.8 4.5v8.6L12 20.8l-7.8-4.5V7.7L12 3.2z" fill="#2A2F3D" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 3.2l7.8 4.5L12 12.2 4.2 7.7 12 3.2z" fill="#FFFFFF" opacity="0.92"/><path d="M12 12.2l7.8-4.5v8.6L12 20.8v-8.6z" fill="#7EF2FC" opacity="0.65"/></svg>'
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
      '24h': state.lang === 'zh' ? '本机内容 24h 后自动清理' : 'Local clips clear in 24h',
      '7d': state.lang === 'zh' ? '本机内容 7 天后自动清理' : 'Local clips clear in 7d',
      '30d': state.lang === 'zh' ? '本机内容 30 天后自动清理' : 'Local clips clear in 30d',
      'text-only': state.lang === 'zh' ? '仅留文字摘要（不存音频）' : 'Text summary only'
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

  /* ---------- V28 Unified 7-App Pool & Personal vs Workspace State Engine ---------- */
  const UNIFIED_APP_POOL = ['claude', 'gmail', 'notion', 'hubspot', 'slack', 'apple', 'cursor'];
  const TEAM_APP_IDS = ['notion', 'hubspot', 'slack'];
  const PERSONAL_APP_IDS = ['claude', 'gmail', 'apple', 'cursor'];

  function isTeamApp(appId) { return TEAM_APP_IDS.includes(appId); }

  function isAppHardwareBlocked(appId) {
    return appId === 'apple' && !myDevice();
  }

  function cloneSubscriptionState(src, uid, hasDev) {
    const s = src || {};
    const mcpClients = (s.mcpClients || [
      { id: 'mcp-claude', appId: 'claude', name: 'Claude Desktop', transport: 'Local MCP · stdio', status: 'connected', latencyMs: 12, callsToday: 2, lastCall: '待命监听本机讨论上下文', configPath: '~/Library/Application Support/Claude/claude_desktop_config.json', enabled: true }
    ]).map((c) => ({ ...c }));
    const endpoints = (s.endpoints || [
      { id: `wh-${uid}-default`, name: '团队飞书通知群', provider: '飞书', url: `https://open.feishu.cn/open-apis/bot/v2/hook/${uid}`, secret: `whsec_rutta_${uid}8f2a9c4e7b1d`, enabled: true, status: 200, latencyMs: 48, successRate: '100%', lastDelivered: '刚刚', events: ['voice.decision.updated', 'voice.topic.stitched'] }
    ]).map((ep) => ({ ...ep, events: [...(ep.events || [])] }));
    const deliveryLogs = (s.deliveryLogs || []).map((lg) => ({
      ...lg,
      payload: lg.payload ? JSON.parse(JSON.stringify(lg.payload)) : {}
    }));
    const validChIds = [...endpoints.map((e) => e.id), ...mcpClients.map((m) => m.id)];
    const selectedChannelId = validChIds.includes(s.selectedChannelId) ? s.selectedChannelId : (validChIds[0] || null);
    const selectedLogId = deliveryLogs.some((l) => l.id === s.selectedLogId) ? s.selectedLogId : (deliveryLogs[0]?.id || null);
    return {
      enabled: s.enabled !== false,
      mcpUri: s.mcpUri || 'mcp://localhost:41730/rutta-r1/stream',
      scope: hasDev ? (s.scope || 'mine') : 'team',
      includeLocalAudioPath: Boolean(s.includeLocalAudioPath && hasDev && state.localAudioCache !== 'text-only'),
      activeSubTab: ['channels', 'logs', 'privacy'].includes(s.activeSubTab) ? s.activeSubTab : 'channels',
      selectedChannelId,
      selectedLogId,
      logFilter: ['all', 'ok', 'blocked'].includes(s.logFilter) ? s.logFilter : 'all',
      mcpClients,
      endpoints,
      deliveryLogs,
      revealedSecrets: { ...(s.revealedSecrets || {}) },
      creatingWebhook: Boolean(s.creatingWebhook),
      newWhDraft: s.newWhDraft
        ? { ...s.newWhDraft, events: [...(s.newWhDraft.events || [])] }
        : { provider: '飞书', name: '', url: '', events: ['voice.decision.updated', 'voice.topic.stitched'] }
    };
  }

  function currentProfile() {
    if (!state.userProfiles) state.userProfiles = {};
    const uid = state.currentAccountId || 'leo';
    if (!state.userProfiles[uid]) {
      state.userProfiles[uid] = {
        personalConnected: { claude: true, gmail: false, apple: Boolean(myDevice()), cursor: false },
        disabledRoutes: [],
        selectedHubApp: 'claude',
        localAudioCache: myDevice() ? '7d' : 'text-only',
        noiseCancel: 'standard',
        usbCallMicMode: Boolean(myDevice()),
        filteredNoiseToday: myDevice() ? 8 : 0,
        obVoiceState: 'done',
        obSelectedApps: ['claude', 'gmail', 'notion', 'slack'],
        guideStripDismissed: false,
        guideDemoWatched: true,
        agentSelectedApps: [],
        subscriptions: cloneSubscriptionState(null, uid, Boolean(myDevice()))
      };
    }
    return state.userProfiles[uid];
  }

  function isAppConnected(appId) {
    if (appId === 'gcal') return isAppConnected('gmail');
    if (appId === 'linear') return isAppConnected('cursor');
    if (isTeamApp(appId)) return Boolean(state.workspaceConnectors?.[appId]);
    if (isAppHardwareBlocked(appId)) return false;
    return Boolean(currentProfile().personalConnected?.[appId]);
  }

  function canManageAppAuth(appId) {
    if (isTeamApp(appId)) return isAdmin();
    if (isAppHardwareBlocked(appId)) return false;
    return true;
  }

  function syncConnectorsAndRoutesForActiveUser() {
    const p = currentProfile();
    const disabled = p.disabledRoutes || [];
    state.connectors.forEach((c) => {
      if (UNIFIED_APP_POOL.includes(c.id) || c.id === 'gcal' || c.id === 'linear') {
        c.connected = isAppConnected(c.id);
      }
    });
    UNIFIED_APP_POOL.forEach((aid) => {
      const conn = isAppConnected(aid);
      (state.appRoutes[aid] || []).forEach((rt) => {
        rt.enabled = conn && !disabled.includes(rt.id);
      });
    });
    state.playbooks.forEach((pb) => {
      const mainId = pb.apps[0];
      if (UNIFIED_APP_POOL.includes(mainId)) {
        pb.enabled = isAppConnected(mainId) && getActiveRouteCount(mainId) > 0;
      }
    });
  }

  function hydrateProfileToState() {
    const p = currentProfile();
    state.selectedHubApp = p.selectedHubApp || 'claude';
    state.localAudioCache = p.localAudioCache || (myDevice() ? '7d' : 'text-only');
    state.noiseCancel = p.noiseCancel || 'standard';
    state.usbCallMicMode = Boolean(p.usbCallMicMode && myDevice());
    state.filteredNoiseToday = myDevice() ? (p.filteredNoiseToday ?? 8) : 0;
    state.obVoiceState = p.obVoiceState || 'idle';
    state.obSelectedApps = [...(p.obSelectedApps || ['claude', 'gmail', 'notion', 'apple'])];
    state.guideStripDismissed = Boolean(p.guideStripDismissed);
    state.guideDemoWatched = Boolean(p.guideDemoWatched);
    state.agentSelectedApps = [...(p.agentSelectedApps || [])];
    const uid = state.currentAccountId || 'leo';
    state.subscriptions = cloneSubscriptionState(p.subscriptions, uid, Boolean(myDevice()));
    syncConnectorsAndRoutesForActiveUser();
    syncAgentSelection();
  }

  function saveStateToProfile() {
    const p = currentProfile();
    p.selectedHubApp = state.selectedHubApp;
    p.localAudioCache = state.localAudioCache;
    p.noiseCancel = state.noiseCancel;
    p.usbCallMicMode = state.usbCallMicMode;
    p.filteredNoiseToday = state.filteredNoiseToday;
    p.obVoiceState = state.obVoiceState;
    p.obSelectedApps = [...(state.obSelectedApps || [])];
    p.guideStripDismissed = state.guideStripDismissed;
    p.guideDemoWatched = state.guideDemoWatched;
    p.agentSelectedApps = [...(state.agentSelectedApps || [])];
    if (state.subscriptions) {
      p.subscriptions = cloneSubscriptionState(state.subscriptions, state.currentAccountId || 'leo', Boolean(myDevice()));
    }
  }

  function getUserAppPool() {
    return UNIFIED_APP_POOL;
  }

  function getUnconnectedApps() {
    return UNIFIED_APP_POOL.filter((id) => !isAppConnected(id));
  }

  function getConnectablePendingApps() {
    return getUnconnectedApps().filter((id) => canManageAppAuth(id));
  }

  function getConnectedApps() {
    return UNIFIED_APP_POOL.filter((id) => isAppConnected(id));
  }

  function getActiveRouteCount(appId) {
    if (!isAppConnected(appId)) return 0;
    const disabled = currentProfile().disabledRoutes || [];
    return ((state.appRoutes && state.appRoutes[appId]) || []).filter((r) => !disabled.includes(r.id)).length;
  }

  function getLiveOrbitalCount() {
    return UNIFIED_APP_POOL.filter((id) => getActiveRouteCount(id) > 0).length;
  }

  function syncAgentSelection() {
    const connectable = getConnectablePendingApps();
    state.agentSelectedApps = (state.agentSelectedApps || []).filter((id) => connectable.includes(id));
  }

  function toggleRoute(appId, rtId) {
    if (!isAppConnected(appId)) return false;
    const p = currentProfile();
    if (!Array.isArray(p.disabledRoutes)) p.disabledRoutes = [];
    const idx = p.disabledRoutes.indexOf(rtId);
    let enabledNow = false;
    if (idx >= 0) {
      p.disabledRoutes.splice(idx, 1);
      enabledNow = true;
    } else {
      p.disabledRoutes.push(rtId);
      enabledNow = false;
    }
    syncConnectorsAndRoutesForActiveUser();
    saveStateToProfile();
    return enabledNow;
  }

  function setAppConnected(appId, connected, opts = {}) {
    const p = currentProfile();
    const routes = state.appRoutes[appId] || [];
    if (!Array.isArray(p.disabledRoutes)) p.disabledRoutes = [];

    if (isTeamApp(appId)) {
      if (isAdmin() || opts.forceWorkspace) {
        state.workspaceConnectors[appId] = Boolean(connected);
        if (connected) {
          p.disabledRoutes = p.disabledRoutes.filter((rid) => !routes.some((r) => r.id === rid));
        }
      } else {
        // Non-admin members only control their OWN personal sync participation on workspace pipelines!
        if (connected) {
          p.disabledRoutes = p.disabledRoutes.filter((rid) => !routes.some((r) => r.id === rid));
        } else {
          routes.forEach((r) => { if (!p.disabledRoutes.includes(r.id)) p.disabledRoutes.push(r.id); });
        }
      }
    } else {
      if (isAppHardwareBlocked(appId) && connected) {
        syncConnectorsAndRoutesForActiveUser();
        return;
      }
      p.personalConnected[appId] = Boolean(connected);
      if (connected) {
        p.disabledRoutes = p.disabledRoutes.filter((rid) => !routes.some((r) => r.id === rid));
      }
    }

    syncConnectorsAndRoutesForActiveUser();

    if (connected) {
      if (state.pendingUnlockAppId === appId) state.pendingUnlockAppId = null;
      if (appId === 'gmail') {
        const gmAsset = state.assets.find((a) => a.id === 'asset-gmail-nudge');
        const isParticipant = gmAsset?.participants?.some((pt) => pt.memberId === state.currentAccountId);
        if (gmAsset && gmAsset.nudge && isParticipant) {
          activateGmailNudgeForAsset(gmAsset, { silentBanner: Boolean(opts.silentBanner), skipRender: true });
        }
      }
      syncAgentSelection();
    } else {
      state.agentStepLog = [];
      state.agentRunState = 'idle';
      state.justConnectedApps = (state.justConnectedApps || []).filter((x) => x !== appId);
      syncAgentSelection();
      if (canManageAppAuth(appId) && !isAppConnected(appId) && !state.agentSelectedApps.includes(appId)) {
        state.agentSelectedApps.push(appId);
      }
    }
    saveStateToProfile();
  }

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
      silver: 'assets/screen-silver.jpg',
      midnight: 'assets/screen-midnight.jpg',
      sky: 'assets/screen-sky.jpg',
      starlight: 'assets/screen-starlight.jpg'
    }[finish] || 'assets/screen-silver.jpg';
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
      return { ledClass: 'is-speaking', zh: '正在整理 · 暖琥珀', en: 'Processing · Warm Amber', shortZh: '处理中', shortEn: 'Active', tagClass: 'tag-amber' };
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

  function renderToolMark(appId, size = 'md') {
    const c = connectorById(appId);
    const cls = c?.cls || 'tm-notion';
    const szCls = size === true || size === 'sm' ? 'tool-mark-sm' : size === 'lg' ? 'tool-mark-lg' : '';
    const svg = BRAND_SVGS[appId] || BRAND_SVGS.notion;
    return `<span class="tool-mark ${szCls} ${cls}" title="${esc(c?.name || appId)}" aria-hidden="true">${svg}</span>`;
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
      showToast(state.lang === 'zh' ? '最近 5 分钟内暂无可撤回的同步内容' : 'No recent synced items to pull back');
      return;
    }
    if (!target._savedDeliveries && target.deliveries?.length) {
      target._savedDeliveries = target.deliveries.map((d) => ({ ...d }));
    }
    if (!target._savedNudge && target.nudge) {
      target._savedNudge = { ...target.nudge };
    }
    if (!target._savedFeedItems) {
      target._savedFeedItems = state.deliveryFeed.filter((f) => f.assetId === target.id).map((f) => ({ ...f }));
    }
    target.visibility = 'private';
    target.deliveries = [];
    target.nudge = null;
    state.deliveryFeed = state.deliveryFeed.filter((f) => f.assetId !== target.id);
    appendAuditLog(
      target,
      state.currentAccountId,
      '通过顶部 R1 菜单栏点击「近 5 分钟转私密」→ 已从外部工具撤回并设为仅自己可见',
      'Pulled back via Menu Bar "Make last 5m private" → revoked external sync'
    );
    state.selectedAssetId = target.id;
    state.activeTab = 'assets';
    $('#menubar-popover').hidden = true;
    renderAll();
    showAmbientBanner({
      kicker: state.lang === 'zh' ? 'Rutta R1 · 已改为私密' : 'Rutta R1 · Made Private',
      title: state.lang === 'zh' ? `已将「${pick(target.shortTitle)}」设为仅自己可见` : `Locked "${pick(target.shortTitle)}" as Private`,
      desc: state.lang === 'zh' ? '已停止同步到外部工具，内容仅留本机 Mac，管理员及其他成员均不可见。' : 'External sync halted; stays strictly on your Mac.',
      primaryLabel: state.lang === 'zh' ? '查看详情' : 'View details',
      onPrimary: () => {}
    });
  }

  function activateGmailNudgeForAsset(asset, opts = {}) {
    const p = currentProfile();
    p.personalConnected.gmail = true;
    p.disabledRoutes = (p.disabledRoutes || []).filter((rid) => rid !== 'rt-gmail-draft' && rid !== 'rt-gcal-hold');
    syncConnectorsAndRoutesForActiveUser();
    syncAgentSelection();
    saveStateToProfile();

    const pb = state.playbooks.find((x) => x.id === 'pb-gmail');
    if (pb) {
      pb.enabled = true;
      pb.deliveriesToday = (pb.deliveriesToday || 0) + 1;
      pb.lastTriggered = { zh: '刚刚 · Gmail 草稿箱 + Google Calendar', en: 'Just now · Gmail Drafts + Calendar' };
    }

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
      '连接 Gmail & Google Calendar 并启用草稿工作流 → 已在 Drafts 生成报价草稿并预占周二日程',
      'Connected Gmail & Calendar → created quote draft & held Tuesday slot'
    );

    if (!opts.skipRender) renderAll();
    if (!opts.silentBanner) {
      showAmbientBanner({
        kicker: state.lang === 'zh' ? 'Rutta R1 · 工作流已生效' : 'Rutta R1 · Workflow Active',
        title: state.lang === 'zh' ? 'Gmail 草稿与周二日程已备好' : 'Gmail Draft & Tuesday Calendar Hold Ready',
        desc: state.lang === 'zh' ? '已按你 45 秒口头原话在 Gmail 草稿箱拟好报价邮件（绝不自动发送），下次口头承诺将自动无感完成。' : 'Drafted in Gmail using your exact verbal quote (never auto-sends).',
        primaryLabel: state.lang === 'zh' ? '去 Gmail 查看 ↗' : 'Open Gmail ↗',
        onPrimary: () => showToast(state.lang === 'zh' ? '已唤起本地 Gmail 草稿箱：To sarah@acme-design.io' : 'Opened Gmail Drafts')
      });
    }
  }

  function switchAccount(accountId, preferredTab = null) {
    stopPlayback();
    saveStateToProfile();
    state.currentAccountId = accountId;
    state.speakerFilterId = null;
    state.editingAssetId = null;
    state.editDraft = null;
    state.appsFilter = 'all';
    state.agentStepLog = [];
    state.agentRunState = 'idle';
    $('#account-menu').hidden = true;
    $('#account-switcher-btn').setAttribute('aria-expanded', 'false');
    $('#hw-quick-popover').hidden = true;

    hydrateProfileToState();

    const m = memberById(accountId);
    if (preferredTab) {
      state.activeTab = preferredTab;
    } else if (!m?.isAdmin && ['overview', 'members', 'devices', 'governance'].includes(state.activeTab)) {
      state.activeTab = 'hub';
    }
    if (!getUserAppPool().includes(state.selectedHubApp)) {
      state.selectedHubApp = 'claude';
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
          <span>${state.lang === 'zh' ? '仅声纹参与 · ' : 'Voice only · '}${me.visibility === 'team' ? t('visTeam') : me.visibility === 'self' ? selfVisShort(me) : t('visPause')}</span>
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
          <div class="mp-title">${dev ? esc(pick(dev.name)) : (state.lang === 'zh' ? '仅声纹参与（无个人 R1）' : 'Voiceprint-only member')}</div>
          <div class="mp-sub">${dev ? `Rutta Bar R1 · ${finishLabel(dev.finish)} · 24h USB-C` : (state.lang === 'zh' ? '由会议室和同事的 R1 识别声音' : 'Recognized by room & team R1s')}</div>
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
      ? `${onlineBars} 台 R1 在线 · 内容留本机`
      : `${onlineBars} R1 online · Local privacy`;

    $('#sb-acc-avatar').innerHTML = renderAvatar(me, 'md');
    $('#sb-acc-name').textContent = me.name;
    const devTag = dev ? `${finishLabel(dev.finish)} R1` : t('finishNone');
    $('#sb-acc-role').textContent = `${pick(me.role).split('·')[0].trim()} · ${devTag}`;

    const demoAccounts = ['leo', 'maya', 'chloe'].map(memberById).filter(Boolean);
    $('#account-menu-items').innerHTML = demoAccounts.map((acc) => {
      const ad = acc.deviceId ? deviceById(acc.deviceId) : null;
      const roleDesc = acc.isAdmin
        ? (state.lang === 'zh' ? '创始人 · 团队管理员' : 'Founder · Admin')
        : (ad ? (state.lang === 'zh' ? `成员 · ${finishLabel(ad.finish)} R1` : `Member · ${finishLabel(ad.finish)} R1`) : (state.lang === 'zh' ? '成员 · 仅声纹参与（无个人 R1）' : 'Member · Voice only'));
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

    // V28 Single-Source-of-Truth Sidebar Counts across ALL 7 Unified Apps
    const appPool = getUserAppPool();
    const pendingAppsCount = getConnectablePendingApps().length;
    const liveHubCount = getLiveOrbitalCount();
    const subLive = Boolean(state.subscriptions?.enabled);
    const subActiveCnt = subLive
      ? ((state.subscriptions?.mcpClients || []).filter((c) => c.enabled).length + (state.subscriptions?.endpoints || []).filter((e) => e.enabled).length)
      : 0;
    const workItems = [
      { id: 'hub', icon: ICONS.spark, label: t('navHub'), count: `${liveHubCount}/${appPool.length}`, unread: pendingAppsCount > 0 },
      { id: 'apps', icon: ICONS.playbooks, label: t('navApps'), count: pendingAppsCount > 0 ? (state.lang === 'zh' ? `${pendingAppsCount} 待连` : `${pendingAppsCount} new`) : `${getConnectedApps().length}/${appPool.length}`, unread: pendingAppsCount > 0 },
      { id: 'subscribe', icon: ICONS.radio, label: t('navSubscribe'), count: subLive && subActiveCnt > 0 ? (state.lang === 'zh' ? `${subActiveCnt} 通道` : `${subActiveCnt} live`) : (state.lang === 'zh' ? '已暂停' : 'Off') },
      { id: 'assets', icon: ICONS.assets, label: t('navAssets'), count: visAssets.length },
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

    // Top macOS Menu Bar Status Sync (Honest for both Personal R1 & Voiceprint-Only Seats!)
    const mbDot = $('#mb-status-dot');
    const mbLabel = $('#mb-status-label');
    if (!dev) {
      mbDot.className = me.visibility === 'pause30' ? 'led-dot is-off' : 'led-dot is-ready';
      mbLabel.textContent = me.visibility === 'pause30'
        ? (state.lang === 'zh' ? '仅声纹参与 · 已暂停 30m' : 'Voice only · Paused 30m')
        : (state.lang === 'zh' ? '仅声纹参与 · 团队 R1 识别' : 'Voice only · Team R1s');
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
          <div class="mp-sub">${dev
            ? (state.lang === 'zh' ? `今日已自动同步 ${myFeedCount} 次 · 过滤 ${state.filteredNoiseToday} 段杂音` : `${myFeedCount} auto syncs · ${state.filteredNoiseToday} noise dropped`)
            : (state.lang === 'zh' ? `无个人硬件 · 由团队与会议室的 R1 识别声音` : `No personal R1 · Recognized by shared & team R1s`)}</div>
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
      mbpMuteBtn.disabled = false;
      if (!dev) {
        mbpMuteBtn.textContent = me.visibility === 'pause30'
          ? (state.lang === 'zh' ? '恢复声纹识别' : 'Resume Voice')
          : (state.lang === 'zh' ? '暂停声纹 30m' : 'Pause 30m');
      } else {
        mbpMuteBtn.textContent = dev.state === 'muted'
          ? (state.lang === 'zh' ? '取消静音' : 'Unmute R1')
          : t('mbpMuteBtn');
      }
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
   * VIEW 1 (DEFAULT HOME!): 分发中枢 — HIGH-TECH ORBITAL ARC DISTRIBUTION HUB
   * ===================================================================== */
  function getOrbitalNodeConfig() {
    const uid = state.currentAccountId;
    const gmailAsset = state.assets.find((a) => a.id === 'asset-gmail-nudge');
    const isGmailParticipant = Boolean(gmailAsset?.participants?.some((pt) => pt.memberId === uid));
    const appleAssetId = uid === 'maya' ? 'asset-maya-private' : uid === 'leo' ? 'asset-private-solo' : null;
    const makeNode = (id, name, x, y, liveZh, liveEn, assetId, playbookId, isPrivate = false) => {
      const isConn = isAppConnected(id);
      const activeCnt = getActiveRouteCount(id);
      const hwBlocked = isAppHardwareBlocked(id);
      const isTeam = isTeamApp(id);
      const isGmailNudgePending = id === 'gmail' && isGmailParticipant && (!isConn || Boolean(gmailAsset?.nudge));
      let mode = 'pending';
      let statusZh = '未连接 · 点此授权';
      let statusEn = 'Not connected';
      if (hwBlocked) {
        mode = 'pending';
        statusZh = '需配发个人 R1';
        statusEn = 'Needs personal R1';
      } else if (!isConn) {
        mode = 'pending';
        if (isTeam && !isAdmin()) {
          statusZh = '管理员已暂停';
          statusEn = 'Paused by Admin';
        } else {
          statusZh = isGmailNudgePending ? '未连接 · 命中报价' : '未连接 · 点此授权';
          statusEn = isGmailNudgePending ? 'Pending · 1 quote match' : 'Not connected';
        }
      } else if (activeCnt === 0) {
        mode = 'pending';
        statusZh = isTeam ? '个人同步已暂停' : '已连接 · 已暂停';
        statusEn = 'Connected · Paused';
      } else if (isGmailNudgePending) {
        mode = 'pending';
        statusZh = '待确认 · 有 1 封报价草稿';
        statusEn = 'Pending · 1 quote match';
      } else {
        mode = isPrivate ? 'private' : 'active';
        statusZh = liveZh;
        statusEn = liveEn;
      }
      return { id, name, x, y, isConn, activeCnt, hwBlocked, isTeam, mode, statusZh, statusEn, assetId, playbookId };
    };

    // Exact 7-node unified optical arc centered at (155, 198) inside viewBox 660x396 (zero overlap!)
    return [
      makeNode('claude', 'Claude', 394, 34, '14:32 已更新项目背景', '14:32 Context synced', 'asset-claude-pos', 'pb-claude'),
      makeNode('gmail', state.lang === 'zh' ? 'Gmail & 日历' : 'Gmail & Cal', 416, 88, '草稿与日程已就绪', 'Draft & hold ready', 'asset-gmail-nudge', 'pb-gmail'),
      makeNode('notion', 'Notion', 430, 142, '已同步排期与待办', 'Roadmap & tasks live', 'asset-notion-shift', 'pb-notion-team'),
      makeNode('hubspot', 'HubSpot', 434, 196, '15:08 已记入复盘备注', '15:08 Post-Zoom note', 'asset-hubspot-debrief', 'pb-hubspot'),
      makeNode('slack', 'Slack', 430, 250, '已通知远程同事', 'Remote team synced', 'asset-notion-shift', 'pb-notion-team'),
      makeNode('apple', 'Apple Notes', 416, 304, '仅本机私密 · 已写入', 'Private · 0ms local', appleAssetId, 'pb-apple-solo', true),
      makeNode('cursor', 'Cursor & Linear', 394, 358, '已同步研发讨论', 'Eng context live', 'asset-acoustics', 'pb-dev-mcp')
    ];
  }

  function humanOpLabel(op) {
    const map = {
      'CREATE': state.lang === 'zh' ? '新建条目' : 'Create',
      'QUERY + UPDATE': state.lang === 'zh' ? '更新原记录' : 'Update',
      'UPDATE': state.lang === 'zh' ? '更新字段' : 'Update',
      'APPEND': state.lang === 'zh' ? '追加进文档' : 'Append',
      'UPSERT': state.lang === 'zh' ? '增量融合' : 'Merge',
      'SUBSCRIBE': state.lang === 'zh' ? '实时读取' : 'Live Sync',
      'CREATE DRAFT': state.lang === 'zh' ? '仅存草稿' : 'Draft Only',
      'INSERT HOLD': state.lang === 'zh' ? '预占空档' : 'Hold Slot',
      'SEARCH + CREATE': state.lang === 'zh' ? '匹配商机写入' : 'Log to Deal',
      'POST CARD': state.lang === 'zh' ? '发送精简卡' : 'Post Card',
      'CREATE (LOCAL)': state.lang === 'zh' ? '本机直写' : 'Local Write',
      'APPEND (LOCAL)': state.lang === 'zh' ? '本机追加' : 'Local Note',
      'MCP CONTEXT': state.lang === 'zh' ? '本机语境同步' : 'Local Context'
    };
    return map[op] || op;
  }

  function compileNaturalRule(rawInput) {
    const q = (rawInput || '').trim();
    const low = q.toLowerCase();
    if (low.includes('hubspot') || q.includes('商机') || q.includes('客户卡点') || q.includes('crm')) {
      return {
        userText: q,
        appId: 'hubspot',
        appName: 'HubSpot',
        op: 'UPDATE',
        opCls: 'op-update',
        name: { zh: '商机卡点 ➔ 同步更新推进动作与 Slack', en: 'Deal Blocker ➔ Update Next Step' },
        trigger: { zh: q || '讨论到客户商机推进卡点与下一步动作', en: 'Deal debriefs' },
        target: 'Deals · Next Step 字段更新',
        targetOpts: ['Deals · Next Step 字段更新', 'Deals · Timeline Notes'],
        fields: ['自动匹配客户商机', '更新下一步推进动作', '顺带通知作战频道'],
        replyText: '明白！以后你和同事挂断客户电话、在桌边复盘商机卡点时，我会直接找到对应的 HubSpot 商机，帮你们把下一步推进动作填好，不会碰合同金额。我用今天下午 Acme 的对话先试跑了一条，落进 HubSpot 会长这样：',
        previewTitle: '商机更新：Acme Corp（10 台早鸟意向）',
        previewProps: [
          { k: '核心卡点', v: '担忧线上录音外泄，要求原声留本机' },
          { k: '下一步动作', v: '今晚发本地安全白皮书，周四 15m 演示' },
          { k: '同步播报', v: 'Slack #deals-war-room' }
        ],
        safetyText: '只更新复盘备注与推进动作，绝不修改合同金额，也不外发私密底价讨论。'
      };
    }
    if (low.includes('gmail') || q.includes('邮件') || q.includes('报价') || q.includes('日历')) {
      return {
        userText: q,
        appId: 'gmail',
        appName: 'Gmail & 日历',
        op: 'CREATE DRAFT',
        opCls: 'op-create',
        name: { zh: '口头承诺发邮件 ➔ 自动拟好草稿并预占日历', en: 'Verbal Promise ➔ Gmail Draft & Hold' },
        trigger: { zh: q || '嘴上答应发报价、发资料或约对齐时间', en: 'Spoken email promises' },
        target: 'Drafts 草稿箱（人工确认发送）',
        targetOpts: ['Drafts 草稿箱（人工确认发送）', 'Label: R1 Follow-ups'],
        fields: ['自动找对收件人', '保留你说的准确数字', '只放草稿箱，绝不代发'],
        replyText: '好的！以后你嘴上答应给谁发邮件或约时间，我都会按你的原话提前写好草稿放进 Gmail 草稿箱，并顺手把日历空档占好，等你亲自点发送。我拿今天上午那段报价承诺试跑了一条，效果如下：',
        previewTitle: '草稿：Updated Rutta Bar R1 Early-Access Quote (10 units)',
        previewProps: [
          { k: '收件人', v: 'sarah@acme-design.io' },
          { k: '报价口径', v: '10 台 $79/台 + 首 3 月 $7.20/人' },
          { k: '附带日历预占', v: '下周二 15:00 – 15:30（含 Alex）' }
        ],
        safetyText: '严格只保存至 Gmail 草稿箱，永远不会未经你点击自动发出邮件。'
      };
    }
    if (low.includes('slack') || low.includes('linear') || q.includes('改期') || q.includes('顺延') || q.includes('排期')) {
      return {
        userText: q,
        appId: 'notion',
        appName: 'Notion',
        op: 'QUERY + UPDATE',
        opCls: 'op-update',
        name: { zh: '办公室口头改期 ➔ 直接改原排期不重复建', en: 'Date Pivot ➔ Update Existing Row' },
        trigger: { zh: q || '桌边或白板前口头敲定上线日期顺延或改期', en: 'Verbal launch date shift' },
        target: 'Q4 Roadmap 排期表 (DB)',
        targetOpts: ['Q4 Roadmap 排期表 (DB)', 'Tasks 团队待办库 (DB)'],
        fields: ['先找到原来的排期卡片', '直接改新日期（绝不重复新建）', '顺手告知 Slack 远程队友'],
        replyText: '没问题！以后你们在办公室口头拍板改期，我会先去你 Notion 排期表里找到原来的那条项目卡片，直接把日期改掉并写上原因，不会多建一条重复待办。用昨天白板改期那段对话试跑效果如下：',
        previewTitle: '原卡片已更新：R1 Firmware Launch（未新建重复项）',
        previewProps: [
          { k: '上线日期', v: '12 月 3 日 ➔ 12 月 10 日' },
          { k: '改期原因', v: '等待硬件小批压测结果' },
          { k: '已联动', v: 'Slack #product · Linear RUT-48' }
        ],
        safetyText: '只更新对应排期日期与备注，绝不删除任何页面，5 分钟内随时可撤回。'
      };
    }
    if (low.includes('apple') || q.includes('提醒') || q.includes('灵感') || q.includes('独处')) {
      const targetId = !isAppHardwareBlocked('apple') ? 'apple' : 'claude';
      return {
        userText: q,
        appId: targetId,
        appName: targetId === 'apple' ? 'Apple 备忘录与提醒' : 'Cursor',
        op: 'CREATE (LOCAL)',
        opCls: 'op-create',
        name: { zh: '独处随口念叨 ➔ 本机自动分拣提醒与灵感', en: 'Solo Thoughts ➔ Local Mac Notes' },
        trigger: { zh: q || '一个人对着电脑自言自语的提醒或灵感', en: 'Solo spoken thoughts' },
        target: targetId === 'apple' ? 'Reminders · 今日行动' : '~/.cursor/mcp.json (Local)',
        targetOpts: targetId === 'apple' ? ['Reminders · 今日行动', 'Notes · R1 24h 灵感收件箱'] : ['~/.cursor/mcp.json (Local)'],
        fields: ['带时间自动设提醒', '零散点子收进灵感箱', '100% 留在本机不出门'],
        replyText: '懂了！以后你一个人自言自语时，我会直接在本机帮你拆开：带时间点的放进提醒事项，零散灵感放进备忘录，全程不走云端，团队管理员完全看不到。用今天早上的独白试跑如下：',
        previewTitle: '本机已拆分为 2 条私密记录（零云端经手）',
        previewProps: [
          { k: '提醒事项', v: '今日 17:00 · 续费 rutta.io 域名' },
          { k: '备忘录灵感', v: '弱网重传退避间隔改 15 秒，省电 20%' },
          { k: '隐私级别', v: '🔒 仅本机可见' }
        ],
        safetyText: '100% 在本机 Mac 完成写入，团队空间和管理员永远不可见。'
      };
    }
    // Default flagship scenario: Notion Voice of Customer (WYSIWYG real card!)
    return {
      userText: q,
      appId: 'notion',
      appName: 'Notion',
      op: 'CREATE',
      opCls: 'op-create',
      name: { zh: '客户吐槽与反馈 ➔ 自动记进「用户原声库」', en: 'Customer Feedback ➔ Notion VoC' },
      trigger: { zh: q || '我和同事聊到的客户吐槽、顾虑或产品原声', en: 'Customer feedback & complaints' },
      target: '用户原声库 VoC (DB)',
      targetOpts: ['用户原声库 VoC (DB)', 'Tasks 团队待办库 (DB)', 'Wiki · 产品定位与决策 (Page)'],
      fields: ['自动填客户名', '自动标紧急程度', '提炼真实原话卡点'],
      replyText: '明白！以后听到你和同事聊到客户吐槽或真实顾虑，我不会把它堆进待办，而是直接记进你 Notion 的「用户原声库」，并顺手填好客户名和紧急度。我拿今天下午 Acme 那段对话先给你试跑了一条，看看合不合你心意：',
      previewTitle: '新记录：客户担忧线上录音外泄，要求原声留存本机 Mac',
      previewProps: [
        { k: '客户', v: 'Acme Corp' },
        { k: '紧急程度', v: '🔴 高紧急' },
        { k: '跟进人', v: 'Maya Lin' },
        { k: '原声来源', v: '今天 15:04 · 桌边复盘' }
      ],
      safetyText: '只往你指定的 Notion 表新建记录，不会碰其他私密页面，也绝不删除旧数据。'
    };
  }

  function renderHubView(root) {
    const dev = myDevice();
    const isMuted = dev?.state === 'muted';
    const r1Img = dev ? (isMuted ? 'assets/switch-photo-mute.webp' : heroFinishPhoto(dev.finish)) : 'assets/hero-silver.webp';
    const nodes = getOrbitalNodeConfig();
    if (!nodes.some((n) => n.id === state.selectedHubApp)) state.selectedHubApp = nodes[0].id;
    const focusNode = nodes.find((n) => n.id === state.selectedHubApp) || nodes[0];
    const focusAsset = focusNode.assetId ? (visibleAssetsForCurrentUser().find((a) => a.id === focusNode.assetId) || null) : null;
    const focusDelivery = focusAsset?.deliveries?.find((d) => d.appId === focusNode.id || (focusNode.id === 'cursor' && d.appId === 'linear')) || null;
    const isGmailParticipant = Boolean(focusAsset?.participants?.some((pt) => pt.memberId === state.currentAccountId));
    const isFocusGmailNudge = focusNode.id === 'gmail' && isGmailParticipant && Boolean(focusAsset?.nudge);
    const focusRoutes = (state.appRoutes && state.appRoutes[focusNode.id]) || [];
    const isFocusConnected = Boolean(focusNode.isConn);
    const activeRouteCount = focusNode.activeCnt;

    const coreX = 155;
    const coreY = 198;
    const APP_ARC_COLORS = {
      claude: { base: 'rgba(232, 139, 106, 0.42)', active: '#F29D7E', flow: '#FFD4C2', dot: '#E88B6A' },
      gmail: { base: 'rgba(90, 169, 255, 0.42)', active: '#60A5FA', flow: '#BFDBFE', dot: '#3B82F6' },
      notion: { base: 'rgba(226, 232, 240, 0.36)', active: '#F8FAFC', flow: '#FFFFFF', dot: '#E2E8F0' },
      hubspot: { base: 'rgba(255, 122, 89, 0.42)', active: '#FF8A6B', flow: '#FFD1C4', dot: '#FF7A59' },
      slack: { base: 'rgba(54, 211, 153, 0.42)', active: '#34D399', flow: '#A7F3D0', dot: '#34D399' },
      apple: { base: 'rgba(165, 180, 252, 0.36)', active: '#C7D2FE', flow: '#E0E7FF', dot: '#A5B4FC' },
      cursor: { base: 'rgba(129, 140, 248, 0.42)', active: '#818CF8', flow: '#C7D2FE', dot: '#818CF8' }
    };
    const svgBeams = nodes.map((nd) => {
      const sel = nd.id === focusNode.id;
      const pal = APP_ARC_COLORS[nd.id] || APP_ARC_COLORS.gmail;
      const dPath = `M ${coreX + 52} ${coreY} C 282 ${coreY}, 318 ${nd.y}, ${nd.x} ${nd.y}`;
      if (nd.mode === 'pending') {
        return `
          <path d="${dPath}" class="arc-beam-pending" style="${sel ? 'stroke-width:2.3;stroke:#FFB340;' : ''}"/>
          <circle cx="${nd.x}" cy="${nd.y}" r="${sel ? 5 : 3.5}" fill="#FF9F0A"/>
        `;
      }
      if (nd.mode === 'private') {
        return `
          <path d="${dPath}" class="arc-beam-private" style="${sel ? `stroke:${pal.active};stroke-width:2;` : `stroke:${pal.base};`}"/>
          <path d="${dPath}" class="arc-beam-private-flow ${state.liveFlowPulse ? 'is-fast' : ''}" style="stroke:${pal.flow};"/>
          <circle cx="${nd.x}" cy="${nd.y}" r="${sel ? 5 : 3.5}" fill="${pal.dot}"/>
        `;
      }
      return `
        <path d="${dPath}" class="arc-beam-active ${sel ? 'is-selected' : ''}" style="stroke:${sel ? pal.active : pal.base};"/>
        <path d="${dPath}" class="arc-beam-flow ${state.liveFlowPulse || sel ? 'is-fast' : ''}" style="stroke:${pal.flow};filter:drop-shadow(0 0 5px ${pal.dot});"/>
        <circle cx="${nd.x}" cy="${nd.y}" r="${sel ? 5 : 3.5}" fill="${pal.dot}"/>
      `;
    }).join('');

    // V32 Right Panel: Live App Sync Mini-Preview + Always-Visible Inline Controls (Zero Dead Void!)
    const canAuthHere = canManageAppAuth(focusNode.id);
    const fConn = connectorById(focusNode.id);
    const liveDemoBtnHTML = `<button type="button" class="oi-v32-demo-btn" data-live-demo="${focusNode.id}:">${ICONS.playCircle}<span>演示</span></button>`;

    const inlineSwitchesHTML = `
      <div class="oi-v32-switches">
        <div class="oi-v32-sw-head">
          <span>自动同步项</span>
          <span>${isFocusConnected ? `${activeRouteCount} / ${focusRoutes.length} 已开启` : (focusNode.hwBlocked ? '需个人 R1' : (focusNode.isTeam && !isAdmin() ? '管理员已暂停' : '连接后可开关'))}</span>
        </div>
        <div class="oi-v32-sw-box">
          ${focusRoutes.map((rt) => `
            <div class="oi-v32-sw-row ${rt.enabled && isFocusConnected ? '' : 'is-off'}">
              <span class="oi-sw-name">${esc(rt.feature || pick(rt.name))}</span>
              ${isFocusConnected
                ? `<button type="button" class="switch" style="transform:scale(0.74);flex-shrink:0;" data-toggle-route="${focusNode.id}:${rt.id}" role="switch" aria-checked="${rt.enabled}" aria-label="${esc(rt.feature || pick(rt.name))}"></button>`
                : `<span style="color:#FCD34D;display:inline-flex;align-items:center;flex-shrink:0;" title="暂不可开关">${ICONS.lock}</span>`}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Build App-flavored miniature destination preview card so every App is visually distinct & immediately understandable
    let statusColor = '#86EFAC';
    let statusSub = '';
    let previewCardHTML = '';
    let footerBtnsHTML = '';

    if (isFocusGmailNudge) {
      statusColor = '#FCD34D';
      statusSub = '● 待连接 · 捕捉到 1 封草稿';
      previewCardHTML = `
        <div class="oi-v32-preview is-pending">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>Drafts · sarah@acme-design.io</span></span>
            <span class="oi-pv-time">11:15</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">发 10 台 R1 早鸟报价，并约下周二 15:00 对齐</div>
            <div class="oi-pv-text">按今天 11:15 桌边原话拟好报价邮件与日历预占，等你确认后亲自点发送。</div>
            <div class="oi-pv-chips">
              <span class="oi-pv-chip is-amber">仅存草稿箱 · 绝不代发</span>
            </div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-glow oi-btn-amber" style="flex:1;" id="btn-hub-fire-gmail">连接并生成草稿</button>
        <button type="button" class="oi-btn-ghost" data-hub-open-timeline="${focusAsset.id}">查看回顾 →</button>
      `;
    } else if (!isFocusConnected) {
      statusColor = '#FCD34D';
      statusSub = focusNode.hwBlocked
        ? '● 需配发个人 R1'
        : focusNode.isTeam && !isAdmin()
          ? '● 管理员已暂停'
          : '● 未连接 · 暂不同步';
      const pvBarLabel = focusNode.hwBlocked
        ? 'Mac 本机备忘录与提醒'
        : (fConn?.target || focusNode.name);
      const pvTitle = focusNode.hwBlocked
        ? '仅声纹参与暂无法直接写入本机'
        : focusNode.isTeam && !isAdmin()
          ? '团队共享同步已由管理员暂停'
          : `连上 ${focusNode.name} 后，讨论完自动整理进去`;
      const pvDesc = focusNode.hwBlocked
        ? '管理员在「团队 R1 设备」为你配发个人 R1 后，即可 0ms 本机私密写入 Apple Notes 与提醒事项。'
        : focusNode.isTeam && !isAdmin()
          ? '由团队管理员 Maya 统一开关；重新开启后下方同步项会自动恢复。'
          : (fConn?.trustBrief || '最小权限授权，随时可单独开关或断开。');
      previewCardHTML = `
        <div class="oi-v32-preview is-pending">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(pvBarLabel)}</span></span>
            <span class="oi-pv-time">${focusNode.isTeam ? '团队共享' : '个人工具'}</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${esc(pvTitle)}</div>
            <div class="oi-pv-text">${esc(pvDesc)}</div>
          </div>
        </div>
      `;
      footerBtnsHTML = canAuthHere
        ? `<button type="button" class="oi-btn-glow oi-btn-amber" style="flex:1;" id="btn-hub-connect-focus" data-connect-app="${focusNode.id}">${focusNode.isTeam ? `开启团队 ${focusNode.name}` : `立即连接 ${focusNode.name}`}</button>
           <button type="button" class="oi-btn-ghost" data-go-apps="manual" data-cw-app="${focusNode.id}">去 App 页</button>`
        : `<button type="button" class="oi-btn-glow" style="flex:1;" data-live-demo="${focusNode.id}:">看效果演示</button>
           <button type="button" class="oi-btn-ghost" data-go-apps="manual" data-cw-app="${focusNode.id}">去 App 页</button>`;
    } else if (activeRouteCount === 0) {
      statusColor = '#FCD34D';
      statusSub = '● 已连接 · 同步已暂停';
      previewCardHTML = `
        <div class="oi-v32-preview is-pending">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(fConn?.target || focusNode.name)}</span></span>
            <span class="oi-pv-time">已暂停</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${esc(focusNode.name)} 已暂停自动写入</div>
            <div class="oi-pv-text">打开下方任意同步开关，下次聊到对应主题就会自动整理进去。</div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-ghost" style="flex:1;" data-go-apps="manual" data-cw-app="${focusNode.id}">在 App 页管理设置 →</button>
      `;
    } else if (focusDelivery && focusAsset) {
      statusColor = '#86EFAC';
      statusSub = `● ${pick(focusDelivery.badge)}`;
      const firstLine = pick(focusDelivery.bodyLines[0] || { zh: '', en: '' }).replace(/^☐\s*/, '');
      let chipsHTML = '';
      if (focusNode.id === 'notion') {
        chipsHTML = `<span class="oi-pv-chip is-accent">12/3 → 12/10</span><span class="oi-pv-chip is-green">原排期已更新</span>`;
      } else if (focusNode.id === 'claude') {
        chipsHTML = `<span class="oi-pv-chip is-accent">可直接接着聊</span><span class="oi-pv-chip is-green">已合并 2 段</span>`;
      } else if (focusNode.id === 'hubspot') {
        chipsHTML = `<span class="oi-pv-chip is-accent">Acme · $1,960</span><span class="oi-pv-chip is-green">金额只读锁定</span>`;
      } else if (focusNode.id === 'slack') {
        chipsHTML = `<span class="oi-pv-chip is-green">远程同事已同步</span><span class="oi-pv-chip">不 @channel</span>`;
      } else if (focusNode.id === 'apple') {
        chipsHTML = `<span class="oi-pv-chip is-accent">0ms 本机写入</span><span class="oi-pv-chip">仅本人可见</span>`;
      } else if (focusNode.id === 'cursor') {
        chipsHTML = `<span class="oi-pv-chip is-accent">R1-108 → Done</span><span class="oi-pv-chip is-green">本机 MCP</span>`;
      } else {
        chipsHTML = `<span class="oi-pv-chip is-green">已自动同步</span>`;
      }
      previewCardHTML = `
        <div class="oi-v32-preview">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(focusDelivery.destTitle)}</span></span>
            <span class="oi-pv-time">${esc(pick(focusAsset.when))}</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${esc(pick(focusAsset.shortTitle))}</div>
            <div class="oi-pv-text">${esc(firstLine)}</div>
            <div class="oi-pv-chips">${chipsHTML}</div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-glow" style="flex:1;" data-hub-ext="${esc(focusDelivery.appName)}" data-hub-dest="${esc(focusDelivery.destTitle)}">${esc(pick(focusDelivery.ctaLabel))}</button>
        <button type="button" class="oi-btn-ghost" data-hub-open-timeline="${focusAsset.id}">查看回顾 →</button>
      `;
    } else {
      statusColor = '#86EFAC';
      statusSub = '● 已连接 · 等待新讨论';
      previewCardHTML = `
        <div class="oi-v32-preview">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(fConn?.target || focusNode.name)}</span></span>
            <span class="oi-pv-time">待命中</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">今天暂无新的同步内容</div>
            <div class="oi-pv-text">已开启下方 ${activeRouteCount} 项自动同步，下次聊到对应主题时会自动整理写入。</div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-glow" style="flex:1;" data-live-demo="${focusNode.id}:">看效果演示</button>
        <button type="button" class="oi-btn-ghost" data-go-apps="manual" data-cw-app="${focusNode.id}">去 App 页</button>
      `;
    }

    const inspectorBody = `
      <div class="oi-head">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          ${renderToolMark(focusNode.id)}
          <div style="min-width:0;">
            <strong style="display:block;font-size:13.5px;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(focusDelivery && isFocusConnected && activeRouteCount > 0 ? focusDelivery.appName : focusNode.name)}</strong>
            <small style="display:block;font-size:11px;color:${statusColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(statusSub)}</small>
          </div>
        </div>
        ${liveDemoBtnHTML}
      </div>
      ${previewCardHTML}
      ${inlineSwitchesHTML}
      <div class="oi-v32-foot">${footerBtnsHTML}</div>
    `;

    const draft = state.compiledRuleDraft;
    const assistOpen = Boolean(state.assistExpanded || draft);
    const voiceDone = state.obVoiceState === 'done';
    const activeAppCount = getLiveOrbitalCount();
    const demoDone = Boolean(state.guideDemoWatched);
    const showGuideStrip = !state.guideStripDismissed && !(voiceDone && activeAppCount >= 1 && demoDone);

    const guideStripHTML = showGuideStrip ? `
      <section class="guide-strip" id="new-user-guide-strip">
        <div class="gs-left">
          <span class="gs-kicker">${ICONS.spark}<span>新手 3 步上手</span></span>
          <div class="gs-steps">
            <button type="button" class="gs-step-chip ${voiceDone ? 'is-done' : ''}" id="gs-step-voice">
              <i>${voiceDone ? '✓' : '1'}</i>
              <span>${voiceDone ? '已绑定本机声纹' : '3 秒录本机声纹'}</span>
            </button>
            <button type="button" class="gs-step-chip ${demoDone ? 'is-done' : ''}" id="gs-step-demo">
              <i>${demoDone ? '✓' : '2'}</i>
              <span>${demoDone ? '已看懂真实写入效果' : '看一次真实写入演示'}</span>
            </button>
            <button type="button" class="gs-step-chip ${activeAppCount >= 1 ? 'is-done' : ''}" id="gs-step-apps">
              <i>${activeAppCount >= 1 ? '✓' : '3'}</i>
              <span>${activeAppCount >= 1 ? `已启用 ${activeAppCount} 个常用 App` : '按需连接常用 App'}</span>
            </button>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="btn btn-ghost btn-sm" id="gs-open-wizard">重看开箱引导</button>
          <button type="button" class="btn-icon" id="gs-dismiss" title="收起新手引导" aria-label="收起">${ICONS.close}</button>
        </div>
      </section>
    ` : '';

    const assistBlockHTML = assistOpen ? `
          <!-- EXPANDED CONVERSATIONAL DISTRIBUTION ASSISTANT -->
          <section class="assist-hub" id="nl-compiler-section">
            <div class="assist-head">
              <div class="assist-title-group">
                <div class="assist-orb">${ICONS.spark}</div>
                <div>
                  <h2>${state.lang === 'zh' ? '自定义同步规则' : 'Custom Sync Rules'}</h2>
                  <p>${state.lang === 'zh' ? '除了常用同步，也可以直接用大白话告诉 R1 你的习惯，确认预览后自动生效。' : 'Describe a custom rule in plain words — preview once and let it run quietly.'}</p>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <button type="button" class="btn btn-ghost btn-sm" data-go-apps="prompt">${state.lang === 'zh' ? '让 AI 自动帮你接入 →' : 'Auto-Connect via AI →'}</button>
                <button type="button" class="btn btn-default btn-sm" id="btn-collapse-assist">收起 ▴</button>
              </div>
            </div>

            <div class="assist-input-bar">
              <input type="text" id="nl-rule-input" value="${esc(state.ruleCompilerInput)}" placeholder="${state.lang === 'zh' ? '例如：以后聊到的客户吐槽，不要进待办，直接写入 Notion「用户原声库」并标出紧急度…' : 'Try: Save customer feedback into my Notion VoC database with Priority…'}">
              <button type="button" class="assist-send-btn" id="btn-compile-rule">${state.lang === 'zh' ? '试跑预览 ↵' : 'Preview ↵'}</button>
            </div>

            <div class="assist-prompts-row">
              <span style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '快捷示例：' : 'Examples:'}</span>
              <button type="button" class="assist-prompt-chip" data-nl-ex="以后我和同事聊到的客户吐槽，不要进待办，直接记进 Notion「用户原声库」并标出紧急度">${renderToolMark('notion', 'sm')}<span>客户吐槽 → Notion「用户原声库」</span></button>
              <button type="button" class="assist-prompt-chip" data-nl-ex="嘴上答应发报价邮件或约时间时，提前帮我写好 Gmail 草稿并占好日历">${renderToolMark('gmail', 'sm')}<span>报价承诺 → Gmail Drafts + Calendar</span></button>
              <button type="button" class="assist-prompt-chip" data-nl-ex="办公室口头改期时，直接改 Notion 原排期日期并通知 Slack，不要重复新建">${renderToolMark('slack', 'sm')}<span>口头改期 → 更新 Roadmap 原行</span></button>
            </div>

            ${draft ? `
              <div class="assist-conversation" id="compiled-rule-preview">
                <div class="assist-user-bubble">${esc(draft.userText)}</div>
                <div class="assist-reply-wrap">
                  <div class="assist-orb" style="width:28px;height:28px;border-radius:9px;">${ICONS.spark}</div>
                  <div class="assist-reply-body">
                    <div class="assist-reply-text">${esc(draft.replyText)}</div>

                    <!-- REAL WYSIWYG APP CARD PREVIEW (ZERO JSON!) -->
                    <div class="wysiwyg-card">
                      <div class="wc-bar">
                        <div style="display:flex;align-items:center;gap:8px;">
                          ${renderToolMark(draft.appId, 'sm')}
                          <strong style="font-size:12.5px;color:var(--ink);">${esc(draft.appName)} · ${esc(humanOpLabel(draft.op))}</strong>
                          <span class="tag tag-green" style="height:20px;font-size:10.5px;">试跑预览</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                          <span style="font-size:11.5px;color:var(--label-3);">写入目标：</span>
                          <select class="wc-target-select" id="sel-draft-target">
                            ${(draft.targetOpts || [draft.target]).map((opt) => `<option value="${esc(opt)}" ${opt === draft.target ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
                          </select>
                        </div>
                      </div>
                      <div class="wc-visual-body">
                        <div class="wc-row-title">${esc(draft.previewTitle)}</div>
                        <div class="wc-props-grid">
                          ${draft.previewProps.map((pr) => `<span class="wc-prop-pill"><small>${esc(pr.k)}</small><strong>${esc(pr.v)}</strong></span>`).join('')}
                        </div>
                      </div>
                      <div class="wc-footer">
                        ${connectorById(draft.appId)?.connected
                          ? `<span style="font-size:11.5px;color:#047857;display:inline-flex;align-items:center;gap:5px;">${ICONS.shield}<span>${esc(draft.safetyText)}</span></span>
                             <div style="display:flex;align-items:center;gap:8px;">
                               <button type="button" class="btn btn-default btn-sm" data-live-demo="${draft.appId}:">${ICONS.playCircle}<span>真实界面演示</span></button>
                               <button type="button" class="btn btn-default btn-sm" id="btn-discard-compiled">取消</button>
                               <button type="button" class="btn btn-primary btn-sm" id="btn-mount-compiled-rule">${ICONS.check}<span>开启自动同步</span></button>
                             </div>`
                          : `<span style="font-size:11.5px;color:#B45309;display:inline-flex;align-items:center;gap:5px;">${ICONS.lock}<span>需先连接 ${esc(draft.appName)} 后启用此规则</span></span>
                             <div style="display:flex;align-items:center;gap:8px;">
                               <button type="button" class="btn btn-default btn-sm" data-live-demo="${draft.appId}:">${ICONS.playCircle}<span>真实界面演示</span></button>
                               <button type="button" class="btn btn-default btn-sm" id="btn-discard-compiled">取消</button>
                               <button type="button" class="btn btn-primary btn-sm" id="btn-connect-then-mount">先连接 ${esc(draft.appName)} 并启用 →</button>
                             </div>`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ` : ''}
          </section>
    ` : `
          <!-- COLLAPSED PROGRESSIVE-DISCLOSURE CUSTOM RULE BAR (FIRST-TIME CLARITY!) -->
          <section class="assist-collapsed-bar" id="nl-compiler-collapsed">
            <div class="assist-title-group">
              <div class="assist-orb" style="width:30px;height:30px;border-radius:9px;">${ICONS.spark}</div>
              <div>
                <strong style="display:block;font-size:13.5px;color:var(--ink);">${state.lang === 'zh' ? '想按自己的习惯加一条同步规则？' : 'Need a Custom Sync Rule?'}</strong>
                <span style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '内置同步已覆盖大部分日常工作；有特殊需求，一句话告诉 R1 就能配好。' : 'Built-in sync covers most daily work. Expand to add a custom rule in plain words.'}</span>
              </div>
            </div>
            <button type="button" class="btn btn-default btn-sm" id="btn-expand-assist">${state.lang === 'zh' ? '添加自定义规则 ▾' : 'Custom Rule ▾'}</button>
          </section>
    `;

    // BREATHABLE V25 TAB 1: Optional New-User Checklist + Orbital Arc + Collapsed Custom Rule Bar
    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navHub'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '看 R1 把你的话同步到了哪 · 平时不用打开这里' : 'See where R1 syncs your voice · Runs quietly in background'}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-go-connect-apps">${ICONS.plus}<span>${state.lang === 'zh' ? '连接 / 管理 App' : 'Connect Apps'}</span></button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap" style="gap:14px;">
          ${guideStripHTML}

          <!-- BLOCK 1: BREATHABLE 3D R1 ORBITAL ARC STAGE -->
          <section class="orbital-hero">
            <div class="orbital-stage-col">
              <div class="os-topbar">
                <div class="os-live-badge">
                  <span class="led-dot ${!dev ? (signedInMember().visibility === 'pause30' ? 'is-off' : 'is-ready') : isMuted ? 'is-muted' : 'is-ready'}"></span>
                  <span>${!dev
                    ? (signedInMember().visibility === 'pause30' ? '声纹已暂停 30m' : '仅声纹参与 · 团队 R1 识别中')
                    : isMuted
                      ? 'R1 已物理静音'
                      : state.deliveryPolicy === 'confirm-first'
                        ? '确认后再发送'
                        : '24h 自动同步中'}</span>
                  <code>${dev ? `今日过滤 ${state.filteredNoiseToday} 段杂音` : '由会议室与同事 R1 识别'}</code>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <button type="button" class="os-btn-pulse" id="btn-fire-pulse">${ICONS.bolt}<span>${state.lang === 'zh' ? '演示同步' : 'Pulse'}</span></button>
                  <button type="button" class="os-btn-connect" id="btn-stage-add-app">${ICONS.plus}<span>${state.lang === 'zh' ? '连接 App' : 'Add App'}</span></button>
                </div>
              </div>

              <div class="orbital-canvas">
                <svg class="orbital-svg" viewBox="0 0 660 396" preserveAspectRatio="none" aria-hidden="true">
                  <circle cx="${coreX}" cy="${coreY}" r="76" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="1"/>
                  <circle cx="${coreX}" cy="${coreY}" r="122" fill="none" stroke="rgba(255,255,255,0.065)" stroke-width="1" stroke-dasharray="2 5"/>
                  <circle cx="${coreX}" cy="${coreY}" r="174" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
                  <path d="M 374 16 A 326 326 0 0 1 374 380" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1" stroke-dasharray="2 5"/>
                  <path d="M 356 34 A 304 304 0 0 1 356 362" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
                  ${svgBeams}
                </svg>

                <div class="orbital-r1-core">
                  <div class="r1-core-halo ${isMuted ? 'is-muted' : ''}">
                    <img src="${r1Img}" alt="Rutta Bar R1 Core">
                  </div>
                  <div class="r1-core-meta">
                    <strong>${dev ? `${finishLabel(dev.finish)} R1` : '共享团队 R1'}</strong>
                    <small>${!dev ? '仅声纹参与' : isMuted ? 'MUTED' : '24H 在线'}</small>
                  </div>
                </div>

                ${nodes.map((nd) => {
                  const badgeTxt = nd.hwBlocked ? '· 需个人R1' : !nd.isConn ? (nd.isTeam && !isAdmin() ? '· 已暂停' : '· 未连接') : nd.activeCnt === 0 ? '· 已暂停' : `· ${nd.activeCnt}项`;
                  return `
                    <button type="button"
                      class="orbital-node ${nd.id === focusNode.id ? 'is-selected' : ''} ${nd.mode === 'pending' ? 'is-pending' : ''}"
                      style="left:${(nd.x / 660 * 100).toFixed(2)}%;top:${(nd.y / 396 * 100).toFixed(2)}%;"
                      data-hub-node="${nd.id}">
                      ${renderToolMark(nd.id, 'sm')}
                      <span class="on-text">
                        <strong>${esc(nd.name)} <span style="font-family:var(--mono);font-size:9.5px;font-weight:500;opacity:0.68;">${badgeTxt}</span></strong>
                        <small class="${nd.mode === 'pending' ? 'is-pending' : nd.mode === 'active' ? 'is-live' : ''}">${esc(state.lang === 'zh' ? nd.statusZh : nd.statusEn)}</small>
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <aside class="orbital-inspector is-app-${esc(focusNode.id)}">${inspectorBody}</aside>
          </section>

          ${assistBlockHTML}
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    const goApps = (action = null, appId = null) => {
      state.appsFilter = 'all';
      if (appId && !connectorById(appId)?.connected) state.pendingUnlockAppId = appId;
      state.activeTab = 'apps';
      renderAll();
      if (action === 'prompt') openPromptPairModal();
    };
    $('#btn-go-connect-apps', root)?.addEventListener('click', () => goApps());
    $('#btn-stage-add-app', root)?.addEventListener('click', () => goApps());
    $$('[data-go-apps]', root).forEach((b) => b.addEventListener('click', () => goApps(b.dataset.goApps, b.dataset.cwApp || null)));

    $('#btn-hub-connect-focus', root)?.addEventListener('click', (e) => {
      const aid = e.currentTarget.dataset.connectApp;
      if (!aid) return;
      setAppConnected(aid, true, { silentBanner: true });
      state.liveFlowPulse = true;
      renderAll();
      showToast(`已连接 ${connectorById(aid)?.name || aid}，光弧与内置工作流已同步开启`);
      setTimeout(() => { state.liveFlowPulse = false; if (state.activeTab === 'hub') renderView(); }, 2000);
    });

    $$('[data-oi-mode]', root).forEach((b) => b.addEventListener('click', () => {
      state.hubInspectorMode = b.dataset.oiMode;
      renderView();
    }));

    $$('[data-toggle-route]', root).forEach((sw) => sw.addEventListener('click', () => {
      const [appId, rtId] = sw.dataset.toggleRoute.split(':');
      const rt = (state.appRoutes[appId] || []).find((r) => r.id === rtId);
      if (!rt) return;
      const enabledNow = toggleRoute(appId, rtId);
      renderAll();
      showToast(`已${enabledNow ? '开启' : '暂停'}「${rt.feature || pick(rt.name)}」`);
    }));

    $$('[data-route-target]', root).forEach((sel) => sel.addEventListener('change', () => {
      const [appId, rtId] = sel.dataset.routeTarget.split(':');
      const rt = (state.appRoutes[appId] || []).find((r) => r.id === rtId);
      if (!rt) return;
      rt.target = sel.value;
      showToast(`已切换发往「${rt.target}」`);
    }));

    $('#btn-oi-focus-compiler', root)?.addEventListener('click', () => {
      state.assistExpanded = true;
      renderView();
      setTimeout(() => {
        const inp = $('#nl-rule-input');
        if (inp) { inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); inp.focus(); }
      }, 40);
    });

    $('#btn-expand-assist', root)?.addEventListener('click', () => {
      state.assistExpanded = true;
      renderView();
      setTimeout(() => { $('#nl-rule-input')?.focus(); }, 30);
    });
    $('#btn-collapse-assist', root)?.addEventListener('click', () => {
      state.assistExpanded = false;
      state.compiledRuleDraft = null;
      renderView();
    });

    // New-user 3-step guide strip actions
    $('#gs-step-voice', root)?.addEventListener('click', () => {
      state.onboardingStep = 1;
      state.onboardingOpen = true;
      renderOnboarding();
    });
    $('#gs-step-apps', root)?.addEventListener('click', () => {
      state.activeTab = 'apps';
      state.appsFilter = getUnconnectedApps().length > 0 ? 'all' : 'all';
      renderAll();
    });
    $('#gs-step-demo', root)?.addEventListener('click', () => {
      openWorkflowLivePreview('notion', 'rt-notion-roadmap');
    });
    $('#gs-open-wizard', root)?.addEventListener('click', () => {
      state.onboardingStep = 1;
      state.onboardingOpen = true;
      renderOnboarding();
    });
    $('#gs-dismiss', root)?.addEventListener('click', () => {
      state.guideStripDismissed = true;
      saveStateToProfile();
      renderView();
    });

    const triggerCompile = (text) => {
      const val = (text !== undefined ? text : ($('#nl-rule-input', root)?.value || '')).trim();
      state.ruleCompilerInput = val || '以后我和同事聊到的客户吐槽，不要进待办，直接记进 Notion「用户原声库」并标出紧急度';
      state.compiledRuleDraft = compileNaturalRule(state.ruleCompilerInput);
      renderView();
    };
    $('#btn-compile-rule', root)?.addEventListener('click', () => triggerCompile());
    $('#nl-rule-input', root)?.addEventListener('keydown', (e) => { if (e.key === 'Enter') triggerCompile(); });
    $$('[data-nl-ex]', root).forEach((b) => b.addEventListener('click', () => triggerCompile(b.dataset.nlEx)));

    $('#sel-draft-target', root)?.addEventListener('change', (e) => {
      if (state.compiledRuleDraft) state.compiledRuleDraft.target = e.target.value;
    });
    $('#btn-discard-compiled', root)?.addEventListener('click', () => {
      state.compiledRuleDraft = null;
      renderView();
    });
    $('#btn-connect-then-mount', root)?.addEventListener('click', () => {
      const d = state.compiledRuleDraft;
      if (!d) return;
      state.pendingUnlockAppId = d.appId;
      state.appsFilter = 'all';
      state.activeTab = 'apps';
      renderAll();
      showToast(`先在「App 与同步」连接 ${d.appName}，连好后即可开启此规则`);
    });
    $$('[data-live-demo]', root).forEach((b) => b.addEventListener('click', () => {
      const [aid, rtId] = b.dataset.liveDemo.split(':');
      openWorkflowLivePreview(aid, rtId || null);
    }));
    $('#btn-mount-compiled-rule', root)?.addEventListener('click', () => {
      const d = state.compiledRuleDraft;
      if (!d) return;
      if (!state.appRoutes[d.appId]) state.appRoutes[d.appId] = [];
      state.appRoutes[d.appId].unshift({
        id: `rt-custom-${Date.now().toString(36)}`,
        enabled: true,
        op: d.op,
        opCls: d.opCls,
        feature: d.appId === 'notion' ? 'Database · VoC' : pick(d.name),
        scopeTag: d.target.replace(/\s*\(DB\)|\s*\(Page\)/g, ''),
        name: d.name,
        capability: { zh: d.previewTitle, en: d.previewTitle },
        trigger: d.trigger,
        target: d.target,
        targetOpts: d.targetOpts,
        fields: d.fields,
        samplePreview: { zh: d.previewTitle, en: d.previewTitle }
      });
      if (!connectorById(d.appId)?.connected) {
        setAppConnected(d.appId, true, { silentBanner: true });
      }
      state.selectedHubApp = d.appId;
      state.hubInspectorMode = 'routes';
      state.compiledRuleDraft = null;
      state.ruleCompilerInput = '';
      state.liveFlowPulse = true;
      renderAll();
      showAmbientBanner({
        kicker: 'Rutta R1 · 新规则已生效',
        title: `已开启「${pick(d.name)}」`,
        desc: `以后聊到相关内容，R1 会 24h 自动整理好写入 ${d.appName}（${d.target}），无需再来操作。`,
        primaryLabel: '好的',
        onPrimary: () => {}
      });
      setTimeout(() => { state.liveFlowPulse = false; if (state.activeTab === 'hub') renderView(); }, 2200);
    });

    $$('[data-hub-node]', root).forEach((btn) => btn.addEventListener('click', () => {
      state.selectedHubApp = btn.dataset.hubNode;
      saveStateToProfile();
      renderView();
    }));

    $('#btn-fire-pulse', root)?.addEventListener('click', () => {
      playSwitchClick(false);
      state.liveFlowPulse = true;
      renderView();
      showAmbientBanner({
        kicker: 'Rutta R1 · 刚刚自动同步',
        title: '刚才与 Maya 的讨论已同步到 Claude 与 Notion',
        desc: '打开 Claude 即可直接接着聊，音频仅留存在你的本机 Mac。',
        secondaryLabel: '近 5 分钟转私密',
        onSecondary: pullbackRecent5mToPrivate,
        primaryLabel: '打开 Claude ↗',
        onPrimary: () => showToast('正在打开 Claude · Project「R1 Product Core」')
      });
      setTimeout(() => { state.liveFlowPulse = false; if (state.activeTab === 'hub') renderView(); }, 2400);
    });

    $('#btn-hub-fire-gmail', root)?.addEventListener('click', () => {
      const gmAsset = state.assets.find((a) => a.id === 'asset-gmail-nudge');
      if (gmAsset) {
        state.liveFlowPulse = true;
        activateGmailNudgeForAsset(gmAsset);
        setTimeout(() => { state.liveFlowPulse = false; if (state.activeTab === 'hub') renderView(); }, 2200);
      }
    });

    $$('[data-hub-ext]', root).forEach((b) => b.addEventListener('click', () => {
      showToast(`正在打开 ${b.dataset.hubExt} → ${b.dataset.hubDest}`);
    }));

    $$('[data-hub-open-timeline]', root).forEach((b) => b.addEventListener('click', () => {
      const target = state.assets.find((a) => a.id === b.dataset.hubOpenTimeline);
      if (target) {
        state.selectedAssetId = target.id;
        state.timelineDay = target.timelineDay || 'today';
      }
      state.activeTab = 'assets';
      renderAll();
    }));
  }

  /* =====================================================================
   * VIEW 2 (UNIFIED 7-APP SINGLE-SURFACE STUDIO!): App 与工作流 (v28)
   * All roles see the EXACT SAME 7 mainstream Apps!
   * Clean distinction: 个人工具 (each member owns independently) vs 团队管道 (workspace-level, Admin-managed)
   * ===================================================================== */
  function renderAppsView(root) {
    const mainAppPool = getUserAppPool();
    const unconnectedIds = getUnconnectedApps();
    const connectedIds = getConnectedApps();
    const connectedCount = connectedIds.length;
    const filter = state.appsFilter || 'all';

    const appLabel = (id) => (id === 'gmail' ? 'Gmail & Google Calendar' : (connectorById(id)?.name || id));

    const visiblePool = mainAppPool.filter((id) => {
      const isConn = isAppConnected(id);
      if (filter === 'personal') return !isTeamApp(id);
      if (filter === 'team') return isTeamApp(id);
      if (filter === 'unconnected') return !isConn;
      return true;
    });

    const discoverTileHTML = filter === 'all' ? `
      <article class="app-discover-card" id="card-discover-more">
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="assist-orb" style="width:34px;height:34px;border-radius:10px;">${ICONS.radio}</span>
          <div>
            <strong style="display:block;font-size:14px;color:var(--ink);">接入自定义 AI Agent 或内部系统？</strong>
            <span style="font-size:11.5px;color:var(--label-3);">以上为开箱即用的成品同步；如需订阅原始讨论流（MCP / Webhook），请前往「开放订阅」</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:4px;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-card-open-subscribe">${ICONS.radio}<span>前往开放订阅 →</span></button>
          <button type="button" class="btn btn-ghost btn-sm" id="btn-card-open-pair">让 AI 自动配对</button>
        </div>
      </article>
    ` : '';

    const gridInnerHTML = visiblePool.length ? (visiblePool.map((aid) => {
      const c = connectorById(aid);
      const routes = (state.appRoutes && state.appRoutes[aid]) || [];
      const isConn = isAppConnected(aid);
      const isTeam = isTeamApp(aid);
      const hwBlocked = isAppHardwareBlocked(aid);
      const highlightPending = state.pendingUnlockAppId === aid && !isConn;
      const justConnected = (state.justConnectedApps || []).includes(aid) && isConn;
      const displayName = appLabel(aid);
      const scopeTooltip = `允许：${(c.allowedScopes || []).join('；')} | 禁止：${(c.deniedScopes || []).join('；')}`;

      let authActionHTML = '';
      if (hwBlocked) {
        authActionHTML = `<span class="asc-team-managed-pill is-paused" title="管理员配发个人 R1 后即可本机私密写入 Apple Notes & Reminders">${ICONS.lock}<span>需配发个人 R1</span></span>`;
      } else if (isTeam && !isAdmin()) {
        authActionHTML = isConn
          ? `<span class="asc-team-managed-pill" title="该团队共享工具由管理员统一连接，你可以在下方自主开关是否同步">${ICONS.shield}<span>团队已接入</span></span>`
          : `<span class="asc-team-managed-pill is-paused" title="团队管理员当前已暂停此工具，联系管理员 Maya 即可重新开启">${ICONS.lock}<span>管理员已暂停</span></span>`;
      } else {
        authActionHTML = `
          <button type="button" class="asc-auth-btn ${isConn ? 'is-connected' : 'is-connect'}" data-manual-auth="${aid}">
            ${isConn ? (isTeam ? '断开团队' : '断开') : (isTeam ? '接入团队' : '连接 App')}
          </button>
        `;
      }

      const lockReason = hwBlocked
        ? '需管理员配发个人 R1 后开启本机写入'
        : isTeam && !isAdmin()
          ? '团队管理员已暂停此工具，恢复后自动可用'
          : `连接后即可开启以下 ${routes.length} 项自动同步`;

      return `
        <article class="app-studio-card ${isConn ? '' : 'is-unconnected'} ${highlightPending ? 'is-highlighted' : ''} ${justConnected ? 'is-just-connected' : ''}" data-app-card="${aid}">
          <div class="asc-header">
            <div class="asc-id">
              ${renderToolMark(aid, 'lg')}
              <div class="asc-meta">
                <div class="asc-name-row">
                  <strong class="asc-name">${esc(displayName)}</strong>
                  <span class="asc-scope-chip ${isTeam ? 'is-team' : ''}">${isTeam ? '团队共享' : '个人'}</span>
                  <span class="asc-status-dot ${isConn ? '' : 'is-off'}">
                    <i></i>
                    ${isConn ? '已连接' : hwBlocked ? '需个人 R1' : (isTeam && !isAdmin() ? '已暂停' : '未连接')}
                  </span>
                </div>
                <div class="asc-trust-sub" title="${esc(scopeTooltip)}">
                  ${ICONS.shield}
                  <span>${esc(c.trustBrief || c.mode)}</span>
                </div>
              </div>
            </div>
            ${authActionHTML}
          </div>

          ${!isConn ? `
            <div class="asc-lock-banner">
              <span>${ICONS.lock}<span>${esc(lockReason)}</span></span>
              <span style="font-size:11px;opacity:0.8;white-space:nowrap;flex-shrink:0;">可先点击「演示」预览效果</span>
            </div>
          ` : ''}

          <div class="asc-wf-list">
            ${routes.map((rt) => `
              <div class="asc-wf-item ${isConn ? '' : 'is-locked'} ${isConn && !rt.enabled ? 'is-disabled' : ''}">
                <div class="asc-wf-main">
                  <div class="asc-wf-title-row">
                    <span class="asc-wf-feature">${esc(rt.feature || pick(rt.name))}</span>
                    ${rt.scopeTag ? `<span class="asc-wf-target">${esc(rt.scopeTag)}</span>` : ''}
                  </div>
                  <div class="asc-wf-desc">${esc(pick(rt.capability || rt.samplePreview))}</div>
                </div>
                <div class="asc-wf-controls">
                  <button type="button" class="asc-demo-trigger" data-wf-demo="${aid}:${rt.id}">
                    ${ICONS.playCircle}<span>演示</span>
                  </button>
                  ${isConn
                    ? `<button type="button" class="switch" style="transform:scale(0.86);" data-apps-toggle-rt="${aid}:${rt.id}" role="switch" aria-checked="${rt.enabled}" aria-label="${esc(rt.feature || pick(rt.name))}"></button>`
                    : `<span class="asc-locked-indicator" title="${esc(lockReason)}">${ICONS.lock}</span>`}
                </div>
              </div>
            `).join('')}
          </div>
        </article>
      `;
    }).join('') + discoverTileHTML) : `
      <div class="studio-empty-state">
        <span class="agent-done-icon">${ICONS.check}</span>
        <strong style="font-size:14px;color:var(--ink);">全部 ${mainAppPool.length} 个常用 App 已连接就绪</strong>
        <p style="font-size:12px;color:var(--label-3);max-width:360px;">当前没有待连接的 App，你可以切回「全部」管理每个 App 的自动同步开关。</p>
        <button type="button" class="btn btn-default btn-sm" id="btn-reset-apps-filter">查看全部 App (${mainAppPool.length})</button>
      </div>
    `;

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navApps'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? `已连 ${connectedCount}/${mainAppPool.length} 个常用工具 · 个人工具各自管理，团队共享工具由管理员统一开关` : `${connectedCount}/${mainAppPool.length} apps connected · Personal & Team scopes cleanly separated`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap" style="gap:13px;">
          <!-- SINGLE SLIM UNIFIED COMMAND BAR (CLEAN, ZERO CHECKBOXES, DIRECT PER-CARD CONNECT!) -->
          <div class="studio-toolbar" id="studio-toolbar">
            <div class="apple-seg" role="tablist">
              <button type="button" class="apple-seg-btn ${filter === 'all' ? 'is-active' : ''}" data-apps-filter="all">全部 ${mainAppPool.length}</button>
              <button type="button" class="apple-seg-btn ${filter === 'personal' ? 'is-active' : ''}" data-apps-filter="personal">个人 ${PERSONAL_APP_IDS.length}</button>
              <button type="button" class="apple-seg-btn ${filter === 'team' ? 'is-active' : ''}" data-apps-filter="team">团队共享 ${TEAM_APP_IDS.length}</button>
              <button type="button" class="apple-seg-btn ${filter === 'unconnected' ? 'is-active' : ''}" data-apps-filter="unconnected">未连接 ${unconnectedIds.length}</button>
            </div>

            <div class="studio-toolbar-right">
              ${unconnectedIds.length === 0 ? `<span class="studio-all-ready-pill">${ICONS.check}<span>全部 ${mainAppPool.length} 个已连接</span></span>` : ''}
              <button type="button" class="btn btn-default btn-sm" id="btn-open-prompt-pair">
                ${ICONS.spark}<span>让 AI 自动接入</span>
              </button>
            </div>
          </div>

          <section class="app-studio-grid" id="app-studio-grid">
            ${gridInnerHTML}
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $('#btn-card-open-subscribe', root)?.addEventListener('click', () => openConnectWizard('subscribe'));
    $('#btn-open-prompt-pair', root)?.addEventListener('click', () => openPromptPairModal());
    $('#btn-card-open-pair', root)?.addEventListener('click', () => openPromptPairModal());
    $$('[data-apps-filter]', root).forEach((b) => b.addEventListener('click', () => {
      state.appsFilter = b.dataset.appsFilter;
      renderView();
    }));
    $('#btn-reset-apps-filter', root)?.addEventListener('click', () => {
      state.appsFilter = 'all';
      renderView();
    });

    // Direct Individual App Connect / Disconnect (respecting Personal vs Admin Team permissions!)
    $$('[data-manual-auth]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.manualAuth;
      if (!canManageAppAuth(id)) return;
      const nextState = !isAppConnected(id);
      setAppConnected(id, nextState, { silentBanner: true });
      if (nextState) {
        state.justConnectedApps = [id];
        if (state.appsFilter === 'unconnected' && getUnconnectedApps().length === 0) {
          state.appsFilter = 'all';
        }
        setTimeout(() => {
          state.justConnectedApps = (state.justConnectedApps || []).filter((x) => x !== id);
          if (state.activeTab === 'apps') renderView();
        }, 2600);
      }
      renderAll();
      const teamPrefix = isTeamApp(id) ? '团队共享工具 ' : '';
      showToast(nextState ? `${teamPrefix}${appLabel(id)} 已连接，同步已开启` : `已断开 ${teamPrefix}${appLabel(id)}，同步已暂停`);
    }));
    $$('[data-apps-toggle-rt]', root).forEach((sw) => sw.addEventListener('click', () => {
      const [aid, rtId] = sw.dataset.appsToggleRt.split(':');
      const rt = (state.appRoutes[aid] || []).find((r) => r.id === rtId);
      if (!rt) return;
      const enabledNow = toggleRoute(aid, rtId);
      renderAll();
      showToast(`已${enabledNow ? '开启' : '暂停'}「${rt.feature || pick(rt.name)}」`);
    }));
    $$('[data-wf-demo]', root).forEach((b) => b.addEventListener('click', () => {
      const [aid, rtId] = b.dataset.wfDemo.split(':');
      openWorkflowLivePreview(aid, rtId);
    }));
  }

  /* =====================================================================
   * VIEW 2.5 (TOP-LEVEL): 开放订阅 — HIGH-FIDELITY PRODUCTION CONSOLE (v33)
   * Stripe Webhooks × Linear × macOS Studio:
   * Dark Telemetry Hero · Master-Detail Channels · Live Delivery Log · Guardrails
   * ===================================================================== */
  function renderSubscribeView(root) {
    const me = signedInMember();
    const dev = myDevice();
    const sub = state.subscriptions;
    const isEnabled = Boolean(sub.enabled);
    const audioPathBlockedByHw = !dev;
    const audioPathBlockedByTextOnly = Boolean(dev && state.localAudioCache === 'text-only');
    const audioPathCanToggle = !audioPathBlockedByHw && !audioPathBlockedByTextOnly && isEnabled;

    const eventCatalog = [
      { id: 'voice.segment.captured', title: '新讨论片段', code: 'segment.captured', desc: '每次讨论整理出新片段时触发' },
      { id: 'voice.topic.stitched', title: '自动合并上下文', code: 'topic.merged', desc: '同话题跨时段自动合并时触发' },
      { id: 'voice.decision.updated', title: '拍板与改期结论', code: 'decision.updated', desc: '讨论敲定方案或调整排期时触发' },
      { id: 'voice.commitment.detected', title: '口头承诺与跟进', code: 'commitment.detected', desc: '口头答应发邮件或约时间时触发' }
    ];

    const providerPresets = [
      { id: '飞书', label: '飞书', cls: 'is-feishu', short: '飞书', sampleName: '飞书产品群 · 讨论播报', sampleUrl: 'https://open.feishu.cn/open-apis/bot/v2/hook/new-channel' },
      { id: '钉钉', label: '钉钉', cls: 'is-dingtalk', short: '钉钉', sampleName: '钉钉研发群 · 决策通知', sampleUrl: 'https://oapi.dingtalk.com/robot/send?access_token=rutta' },
      { id: 'n8n', label: 'n8n', cls: 'is-n8n', short: 'n8n', sampleName: 'n8n 自动化 · 摘要归档', sampleUrl: 'https://n8n.northstar.co/webhook/rutta-flow' },
      { id: 'Zapier', label: 'Zapier', cls: 'is-zapier', short: 'Zap', sampleName: 'Zapier · 客户跟进流', sampleUrl: 'https://hooks.zapier.com/hooks/catch/189402/rutta-new/' },
      { id: '自定义', label: '自定义', cls: 'is-custom', short: 'Hook', sampleName: '内部业务系统回调', sampleUrl: 'https://api.northstar.co/v1/hooks/rutta' }
    ];

    const providerMeta = (p) => providerPresets.find((x) => x.id === p) || providerPresets[4];
    const maskSecret = (sec, revealed) => {
      const s = String(sec || 'whsec_rutta_demo0000');
      if (revealed) return s;
      return `${s.slice(0, 12)}••••••••${s.slice(-4)}`;
    };

    const mcpClients = sub.mcpClients || [];
    const endpoints = sub.endpoints || [];
    const logs = sub.deliveryLogs || [];
    const activeMcpCount = isEnabled ? mcpClients.filter((c) => c.enabled).length : 0;
    const activeWhCount = isEnabled ? endpoints.filter((e) => e.enabled).length : 0;
    const okLogCount = logs.filter((l) => l.status === 'ok').length;
    const blockedLogCount = logs.filter((l) => l.status === 'blocked').length;
    const totalChannels = mcpClients.length + endpoints.length;

    // Ensure valid channel selection
    const allChannelIds = [...endpoints.map((e) => e.id), ...mcpClients.map((c) => c.id)];
    if (!allChannelIds.includes(sub.selectedChannelId)) {
      sub.selectedChannelId = allChannelIds[0] || null;
    }
    const selectedWh = endpoints.find((e) => e.id === sub.selectedChannelId) || null;
    const selectedMcp = mcpClients.find((c) => c.id === sub.selectedChannelId) || null;

    const audioPathControlHTML = audioPathBlockedByHw
      ? `<span class="lock-pill" title="需管理员配发个人 R1 后才能在本机生成音频文件">${ICONS.lock} 需配发个人 R1</span>`
      : audioPathBlockedByTextOnly
        ? `<span class="lock-pill" title="你在「我的 R1 与隐私」中设为仅留文字，未保存音频">${ICONS.lock} 仅留文字模式</span>`
        : `<button type="button" class="switch" style="transform:scale(0.84);" id="sw-sub-audio-path" role="switch" aria-checked="${Boolean(sub.includeLocalAudioPath)}" ${isEnabled ? '' : 'disabled'}></button>`;

    const buildMcpConfigJson = (mc) => {
      const includeAudio = Boolean(sub.includeLocalAudioPath && !audioPathBlockedByHw && !audioPathBlockedByTextOnly);
      if (mc.appId === 'cursor') {
        return JSON.stringify({
          mcpServers: {
            'rutta-r1': {
              url: sub.mcpUri,
              transport: 'sse',
              scope: dev ? sub.scope : 'team',
              includeLocalAudioPath: includeAudio
            }
          }
        }, null, 2);
      }
      return JSON.stringify({
        mcpServers: {
          'rutta-r1': {
            command: '/Applications/Rutta.app/Contents/MacOS/rutta-mcp',
            args: ['--stdio', '--scope', dev ? sub.scope : 'team', ...(includeAudio ? ['--include-audio-path'] : [])]
          }
        }
      }, null, 2);
    };

    const hmacVerifySnippet = `import crypto from 'node:crypto';

export function verifyRuttaWebhook(rawBody, headers, secret) {
  const ts = headers['x-rutta-timestamp'];
  const sig = headers['x-rutta-signature'] || '';
  const expected = 'sha256=' + crypto
    .createHmac('sha256', secret)
    .update(\`\${ts}.\${rawBody}\`)
    .digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(sig),
    Buffer.from(expected)
  );
}`;

    /* ---------- SUB-TAB 1: 订阅通道 (Master-Detail Split) ---------- */
    let rightInspectorHTML = '';
    if (sub.creatingWebhook) {
      const draft = sub.newWhDraft || { provider: '飞书', name: '', url: '', events: ['voice.decision.updated', 'voice.topic.stitched'] };
      const pm = providerMeta(draft.provider);
      rightInspectorHTML = `
        <section class="sub-new-wh-form" id="sub-new-wh-card">
          <div class="sub-insp-head" style="padding-bottom:10px;">
            <div>
              <strong style="font-size:14px;color:var(--ink);">新建 Webhook 实时端点</strong>
              <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">配置接收地址后将自动生成 HMAC-SHA256 签名密钥，原始录音绝不上云</div>
            </div>
            <button type="button" class="sub-ghost-pill" id="btn-cancel-new-wh">取消</button>
          </div>

          <div>
            <div class="sub-field-label"><span>选择目标平台预设</span></div>
            <div class="sub-event-pills">
              ${providerPresets.map((p) => `
                <button type="button" class="sub-ev-pill ${draft.provider === p.id ? 'is-on' : ''}" data-new-wh-provider="${p.id}">${esc(p.label)}</button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="sub-field-label"><span>端点名称</span></div>
            <input type="text" class="sub-webhook-input is-sans" id="inp-new-wh-name" value="${esc(draft.name)}" placeholder="${esc(pm.sampleName)}">
          </div>

          <div>
            <div class="sub-field-label"><span>接收地址（HTTPS POST）</span></div>
            <input type="text" class="sub-webhook-input" id="inp-new-wh-url" value="${esc(draft.url)}" placeholder="${esc(pm.sampleUrl)}">
          </div>

          <div>
            <div class="sub-field-label">
              <span>勾选要推送的事件</span>
              <span style="font-weight:500;color:var(--label-3);">已选 ${(draft.events || []).length} / ${eventCatalog.length}</span>
            </div>
            <div class="sub-event-pills">
              ${eventCatalog.map((ev) => {
                const on = (draft.events || []).includes(ev.id);
                return `<button type="button" class="sub-ev-pill ${on ? 'is-on' : ''}" data-new-wh-ev="${ev.id}">${on ? ICONS.check : ''}<span>${esc(ev.title)}</span></button>`;
              }).join('')}
            </div>
          </div>

          <div class="sub-insp-foot">
            <span style="display:inline-flex;align-items:center;gap:5px;color:#1B7F37;font-weight:520;">${ICONS.shield}<span>自动启用本机隐私拦截</span></span>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" class="btn btn-default btn-sm" id="btn-cancel-new-wh-2">取消</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-new-wh">${ICONS.plus}<span>创建并启用</span></button>
            </div>
          </div>
        </section>
      `;
    } else if (selectedWh) {
      const pm = providerMeta(selectedWh.provider);
      const isRev = Boolean(sub.revealedSecrets?.[selectedWh.id]);
      const epActive = isEnabled && selectedWh.enabled;
      const epLogs = logs.filter((l) => l.channelId === selectedWh.id).slice(0, 3);
      rightInspectorHTML = `
        <section class="sub-inspector-card" id="sub-inspector-panel">
          <div class="sub-insp-head">
            <div class="sub-item-main">
              <span class="sub-provider-badge ${pm.cls}">${esc(pm.short)}</span>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <strong style="font-size:14.5px;color:var(--ink);">${esc(selectedWh.name)}</strong>
                  <span class="sub-status-code ${epActive ? '' : 'is-off'}">${epActive ? `${selectedWh.status || 200} OK · ${selectedWh.latencyMs || 42}ms` : '已暂停'}</span>
                </div>
                <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">
                  HTTPS POST · 7 日成功率 ${esc(selectedWh.successRate || '100%')} · 最近投递 ${esc(selectedWh.lastDelivered || '刚刚')}
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" style="flex-shrink:0;" id="btn-insp-test-wh" ${epActive ? '' : 'disabled'}>${ICONS.bolt}<span>发送测试</span></button>
          </div>

          <div>
            <div class="sub-field-label">
              <span>接收地址（Endpoint URL）</span>
              <span style="font-family:var(--mono);font-size:10.5px;font-weight:500;color:var(--label-3);">POST · JSON</span>
            </div>
            <input type="text" class="sub-webhook-input" id="inp-insp-wh-url" value="${esc(selectedWh.url)}" ${isEnabled ? '' : 'disabled'}>
          </div>

          <div>
            <div class="sub-field-label">
              <span>签名密钥（Signing Secret）</span>
              <span style="font-family:var(--mono);font-size:10.5px;font-weight:500;color:var(--label-3);">HMAC-SHA256</span>
            </div>
            <div class="sub-secret-box">
              <span class="sub-secret-text" id="sub-secret-val">${esc(maskSecret(selectedWh.secret, isRev))}</span>
              <div class="sub-secret-acts">
                <button type="button" class="sub-ghost-pill" id="btn-toggle-secret">${isRev ? '隐藏' : '显示'}</button>
                <button type="button" class="sub-ghost-pill" id="btn-copy-secret">${ICONS.copy}<span>复制</span></button>
              </div>
            </div>
          </div>

          <div>
            <div class="sub-field-label">
              <span>已订阅事件</span>
              <span style="font-weight:500;color:var(--label-3);">已选 ${selectedWh.events.length} / ${eventCatalog.length}</span>
            </div>
            <div class="sub-event-pills">
              ${eventCatalog.map((ev) => {
                const on = selectedWh.events.includes(ev.id);
                return `
                  <button type="button" class="sub-ev-pill ${on ? 'is-on' : ''}" data-wh-ev="${ev.id}" title="${esc(ev.desc)}" ${isEnabled ? '' : 'disabled'}>
                    ${on ? ICONS.check : ''}<span>${esc(ev.title)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div>
            <div class="sub-field-label">
              <span>最近推送记录</span>
              <button type="button" class="dc-expand-link" id="btn-jump-all-logs">查看全部日志 →</button>
            </div>
            <div class="sub-mini-logs">
              ${epLogs.length ? epLogs.map((lg) => `
                <button type="button" class="sub-mini-log-row" data-jump-log="${lg.id}">
                  <span style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                    <span class="sub-status-code ${lg.status === 'blocked' ? 'is-blocked' : ''}">${lg.status === 'blocked' ? '私密拦截' : `${lg.httpCode} OK`}</span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(lg.summary)}</span>
                  </span>
                  <span style="font-family:var(--mono);font-size:10.5px;color:var(--label-3);flex-shrink:0;">${esc(lg.time)}</span>
                </button>
              `).join('') : `<div style="font-size:12px;color:var(--label-3);padding:10px 12px;border-radius:10px;background:#F7F8FA;">暂无投递记录，点击右上角「发送测试」立即验证连通性。</div>`}
            </div>
          </div>

          <div class="sub-insp-foot">
            <span style="display:inline-flex;align-items:center;gap:5px;color:#1B7F37;font-weight:520;">${ICONS.shield}<span>仅推结构化文字，原始音频绝不上云</span></span>
            <button type="button" class="sub-danger-btn" id="btn-insp-del-wh">删除端点</button>
          </div>
        </section>
      `;
    } else if (selectedMcp) {
      const mcActive = isEnabled && selectedMcp.enabled;
      const cfgJson = buildMcpConfigJson(selectedMcp);
      const mcLogs = logs.filter((l) => l.channelId === selectedMcp.id).slice(0, 2);
      rightInspectorHTML = `
        <section class="sub-inspector-card" id="sub-inspector-panel">
          <div class="sub-insp-head">
            <div class="sub-item-main">
              ${renderToolMark(selectedMcp.appId, 'md')}
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <strong style="font-size:14.5px;color:var(--ink);">${esc(selectedMcp.name)}</strong>
                  <span class="sub-status-code ${mcActive ? '' : 'is-off'}">${mcActive ? `本机直连 · ${selectedMcp.latencyMs || 12}ms` : '已暂停'}</span>
                </div>
                <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">
                  ${esc(selectedMcp.transport)} · 零外网 · 今日按需召回 ${selectedMcp.callsToday || 0} 次
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-default btn-sm" style="flex-shrink:0;" id="btn-insp-mcp-pair">${ICONS.spark}<span>AI 自动配对</span></button>
          </div>

          <div>
            <div class="sub-field-label">
              <span>本机客户端配置（一键写入或手动粘贴）</span>
              <span style="font-family:var(--mono);font-size:10.5px;font-weight:500;color:#1B7F37;">100% 本地回环</span>
            </div>
            <div class="sub-code-block">
              <div class="sub-code-bar">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(selectedMcp.configPath)}</span>
                <button type="button" class="sub-code-copy" id="btn-copy-mcp-json">${ICONS.copy}<span>复制配置</span></button>
              </div>
              <pre class="sub-code-pre" id="sub-mcp-json-pre">${esc(cfgJson)}</pre>
            </div>
          </div>

          <div class="sub-recessed-row">
            <div style="min-width:0;">
              <div style="font-size:12.5px;font-weight:600;color:var(--ink);">向本机附带音频文件路径</div>
              <div style="font-size:11px;color:var(--label-3);margin-top:2px;">默认仅返回结构化文字摘要；开启后仅本机进程可读，绝不上云</div>
            </div>
            ${audioPathControlHTML}
          </div>

          <div>
            <div class="sub-field-label"><span>最近本机召回</span></div>
            <div class="sub-mini-logs">
              <div class="sub-mini-log-row" style="cursor:default;">
                <span style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="sub-status-code ${mcActive ? '' : 'is-off'}">${mcActive ? 'LOCAL' : 'OFF'}</span>
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(selectedMcp.lastCall)}</span>
                </span>
                <span style="font-family:var(--mono);font-size:10.5px;color:var(--label-3);">${selectedMcp.latencyMs || 12}ms</span>
              </div>
              ${mcLogs.map((lg) => `
                <button type="button" class="sub-mini-log-row" data-jump-log="${lg.id}">
                  <span style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                    <span class="sub-status-code">MCP 200</span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(lg.summary)}</span>
                  </span>
                  <span style="font-family:var(--mono);font-size:10.5px;color:var(--label-3);">${esc(lg.time)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </section>
      `;
    } else {
      rightInspectorHTML = `
        <section class="sub-inspector-card" style="align-items:center;text-align:center;padding:36px 24px;">
          <strong style="font-size:14px;color:var(--ink);">尚未选择订阅通道</strong>
          <p style="font-size:12px;color:var(--label-3);margin:0;">从左侧选择本机 MCP 客户端或 Webhook 端点，或新建一条实时推送。</p>
          <button type="button" class="btn btn-primary btn-sm" id="btn-empty-add-wh">${ICONS.plus}<span>添加 Webhook</span></button>
        </section>
      `;
    }

    const channelsBodyHTML = `
      <section class="sub-master-split ${isEnabled ? '' : 'is-paused'}">
        <div class="sub-list-panel">
          <!-- Group 1: Webhook Endpoints -->
          <div class="sub-group-card">
            <div class="sub-group-head">
              <span>Webhook 实时端点（${endpoints.length}）</span>
              <small>HTTPS POST · 签名校验</small>
            </div>
            ${endpoints.length ? endpoints.map((ep) => {
              const pm = providerMeta(ep.provider);
              const sel = !sub.creatingWebhook && sub.selectedChannelId === ep.id;
              const live = isEnabled && ep.enabled;
              return `
                <div class="sub-item-row ${sel ? 'is-selected' : ''}" data-select-ch="${ep.id}" role="button" tabindex="0">
                  <div class="sub-item-main">
                    <span class="sub-provider-badge ${pm.cls}">${esc(pm.short)}</span>
                    <div class="sub-item-text">
                      <div class="sub-item-title">${esc(ep.name)}</div>
                      <div class="sub-item-sub">${esc(ep.url)}</div>
                    </div>
                  </div>
                  <div class="sub-item-meta">
                    <span class="sub-status-code ${live ? '' : 'is-off'}">${live ? `${ep.status || 200} · ${ep.latencyMs || 42}ms` : '已暂停'}</span>
                    <button type="button" class="switch" style="transform:scale(0.8);" data-toggle-wh-ep="${ep.id}" role="switch" aria-checked="${Boolean(ep.enabled)}" ${isEnabled ? '' : 'disabled'}></button>
                  </div>
                </div>
              `;
            }).join('') : `
              <div style="padding:20px 16px;text-align:center;font-size:12px;color:var(--label-3);">
                暂无 Webhook 端点，<button type="button" class="dc-expand-link" id="btn-inline-add-wh">点击添加一条</button>
              </div>
            `}
          </div>

          <!-- Group 2: Local MCP Clients -->
          <div class="sub-group-card">
            <div class="sub-group-head">
              <span>本机 MCP 客户端（${mcpClients.length}）</span>
              <small>零外网 · 本机直连</small>
            </div>
            ${mcpClients.map((mc) => {
              const sel = !sub.creatingWebhook && sub.selectedChannelId === mc.id;
              const live = isEnabled && mc.enabled;
              return `
                <div class="sub-item-row ${sel ? 'is-selected' : ''}" data-select-ch="${mc.id}" role="button" tabindex="0">
                  <div class="sub-item-main">
                    ${renderToolMark(mc.appId, 'sm')}
                    <div class="sub-item-text">
                      <div class="sub-item-title">${esc(mc.name)}</div>
                      <div class="sub-item-sub">${esc(mc.transport)} · 今日 ${mc.callsToday || 0} 次</div>
                    </div>
                  </div>
                  <div class="sub-item-meta">
                    <span class="sub-status-code ${live ? '' : 'is-off'}">${live ? `${mc.latencyMs || 12}ms` : '未启用'}</span>
                    <button type="button" class="switch" style="transform:scale(0.8);" data-toggle-mcp-cl="${mc.id}" role="switch" aria-checked="${Boolean(mc.enabled)}" ${isEnabled ? '' : 'disabled'}></button>
                  </div>
                </div>
              `;
            }).join('')}
            <div class="sub-mcp-quickbar">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(sub.mcpUri)}</span>
              <button type="button" class="sub-ghost-pill" id="btn-sub-copy-mcp">${ICONS.copy}<span>复制地址</span></button>
            </div>
          </div>
        </div>

        ${rightInspectorHTML}
      </section>
    `;

    /* ---------- SUB-TAB 2: 实时推送日志 (Filterable Table + JSON Payload Inspector) ---------- */
    const filteredLogs = logs.filter((l) => sub.logFilter === 'all' || l.status === sub.logFilter);
    if (!filteredLogs.some((l) => l.id === sub.selectedLogId)) {
      sub.selectedLogId = filteredLogs[0]?.id || null;
    }
    const selLog = filteredLogs.find((l) => l.id === sub.selectedLogId) || null;
    const logsBodyHTML = `
      <section class="sub-log-split">
        <div class="sub-group-card">
          <div class="sub-group-head">
            <span>投递与拦截记录（${filteredLogs.length}）</span>
            <div class="sub-filter-pills">
              <button type="button" class="sub-filter-pill ${sub.logFilter === 'all' ? 'is-active' : ''}" data-log-filter="all">全部</button>
              <button type="button" class="sub-filter-pill ${sub.logFilter === 'ok' ? 'is-active' : ''}" data-log-filter="ok">成功 (${okLogCount})</button>
              <button type="button" class="sub-filter-pill ${sub.logFilter === 'blocked' ? 'is-active' : ''}" data-log-filter="blocked">私密拦截 (${blockedLogCount})</button>
            </div>
          </div>
          ${filteredLogs.length ? filteredLogs.map((lg) => {
            const isSel = selLog && selLog.id === lg.id;
            const codeCls = lg.status === 'blocked' ? 'is-blocked' : '';
            const codeTxt = lg.status === 'blocked' ? '私密拦截' : lg.channelType === 'mcp' ? 'MCP 200' : `${lg.httpCode} OK`;
            return `
              <button type="button" class="sub-log-row ${isSel ? 'is-selected' : ''}" data-select-log="${lg.id}">
                <span style="font-family:var(--mono);font-size:11px;color:var(--label-3);white-space:nowrap;">${esc(lg.time)}</span>
                <span><span class="sub-status-code ${codeCls}">${esc(codeTxt)}</span></span>
                <span style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(lg.channelName)}</div>
                  <div style="font-size:11px;color:var(--label-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;">${esc(lg.summary)}</div>
                </span>
                <span style="font-family:var(--mono);font-size:11px;color:var(--label-3);text-align:right;">${lg.latencyMs}ms</span>
              </button>
            `;
          }).join('') : `
            <div style="padding:28px 16px;text-align:center;font-size:12px;color:var(--label-3);">当前筛选下暂无投递日志</div>
          `}
        </div>

        ${selLog ? `
          <section class="sub-inspector-card">
            <div class="sub-insp-head">
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <strong style="font-size:14px;color:var(--ink);">${esc(selLog.channelName)}</strong>
                  <span class="sub-status-code ${selLog.status === 'blocked' ? 'is-blocked' : ''}">${selLog.status === 'blocked' ? '本机已拦截' : selLog.channelType === 'mcp' ? 'MCP 200' : `${selLog.httpCode} OK`}</span>
                </div>
                <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;font-family:var(--mono);">
                  ${esc(selLog.event)} · ${esc(selLog.time)}
                </div>
              </div>
              <button type="button" class="btn ${selLog.status === 'blocked' ? 'btn-default' : 'btn-primary'} btn-sm" style="flex-shrink:0;" id="btn-redeliver-log" ${selLog.status === 'blocked' || !isEnabled ? 'disabled' : ''}>
                ${selLog.status === 'blocked' ? `${ICONS.lock}<span>私密不可重推</span>` : `${ICONS.bolt}<span>重新推送</span>`}
              </button>
            </div>

            <div class="sub-meta-grid">
              <div class="sub-meta-cell">
                <small>投递结果</small>
                <strong>${selLog.status === 'blocked' ? '0 外发（拦截）' : selLog.channelType === 'mcp' ? '本机已返回' : `HTTP ${selLog.httpCode} OK`}</strong>
              </div>
              <div class="sub-meta-cell">
                <small>响应耗时</small>
                <strong>${selLog.latencyMs} ms</strong>
              </div>
              <div class="sub-meta-cell">
                <small>安全校验</small>
                <strong>${selLog.status === 'blocked' ? '隐私防火墙' : selLog.channelType === 'mcp' ? 'Local stdio' : 'HMAC-SHA256'}</strong>
              </div>
            </div>

            <div>
              <div class="sub-field-label">
                <span>${selLog.status === 'blocked' ? '拦截审计详情（Payload 未外发）' : '实时推送内容（JSON Payload）'}</span>
                <span style="font-family:var(--mono);font-size:10.5px;font-weight:500;color:var(--label-3);">application/json</span>
              </div>
              <div class="sub-code-block">
                <div class="sub-code-bar">
                  <span>${esc(selLog.event)}</span>
                  <button type="button" class="sub-code-copy" id="btn-copy-log-json">${ICONS.copy}<span>复制 JSON</span></button>
                </div>
                <pre class="sub-code-pre">${esc(JSON.stringify(selLog.payload || {}, null, 2))}</pre>
              </div>
            </div>
          </section>
        ` : `<section class="sub-inspector-card" style="padding:32px;text-align:center;font-size:12px;color:var(--label-3);">点击左侧任意记录查看完整 Payload</section>`}
      </section>
    `;

    /* ---------- SUB-TAB 3: 隐私与权限边界 (Balanced 2-Card Layout, Zero Floating Headers) ---------- */
    const privacyBodyHTML = `
      <section class="sub-master-split">
        <div class="sub-group-card">
          <div class="sub-group-head">
            <span>订阅范围与隐私底线</span>
            <small>按当前账号 ${esc(me.name)} 严格隔离</small>
          </div>
          <div class="sub-privacy-pad">
            <div class="sub-recessed-row">
              <div style="min-width:0;">
                <div style="font-size:12.5px;font-weight:600;color:var(--ink);">可订阅的讨论范围</div>
                <div style="font-size:11px;color:var(--label-3);margin-top:2px;">控制外部 Webhook 与本机 Agent 可读取哪些讨论上下文</div>
              </div>
              ${dev ? `
                <div class="apple-seg" style="flex-shrink:0;">
                  <button type="button" class="apple-seg-btn ${sub.scope === 'mine' ? 'is-active' : ''}" data-sub-scope="mine" ${isEnabled ? '' : 'disabled'}>我的讨论 + 独白</button>
                  <button type="button" class="apple-seg-btn ${sub.scope === 'team' ? 'is-active' : ''}" data-sub-scope="team" ${isEnabled ? '' : 'disabled'}>仅团队共享</button>
                </div>
              ` : `<span class="lock-pill" title="未配发个人 R1，仅可订阅你参与的团队共享讨论">${ICONS.lock} 仅团队共享</span>`}
            </div>

            <div class="sub-recessed-row">
              <div style="min-width:0;">
                <div style="font-size:12.5px;font-weight:600;color:var(--ink);">向本机 MCP 附带音频文件路径</div>
                <div style="font-size:11px;color:var(--label-3);margin-top:2px;">仅对本机 Claude / Cursor 生效，Webhook 永远不含音频</div>
              </div>
              ${audioPathControlHTML}
            </div>

            <div class="sub-privacy-list">
              <div class="sub-privacy-item">${ICONS.shield}<span>物理静音滑键拨下期间，本机 MCP 与所有 Webhook 均为 0 输出。</span></div>
              <div class="sub-privacy-item">${ICONS.shield}<span>在顶部菜单栏点击「近 5 分钟转私密」或设为「仅自己可见」后，立即拦截并记录到推送日志。</span></div>
              <div class="sub-privacy-item">${ICONS.shield}<span>原始音频 100% 留存本人 Mac，外部 Webhook 永远只推送结构化文字摘要。</span></div>
              <div class="sub-privacy-item">${ICONS.shield}<span>严格按当前登录账号（${esc(me.name)}）权限隔离，其他同事的私密记录绝不会进入你的订阅流。</span></div>
            </div>
          </div>
        </div>

        <div class="sub-group-card">
          <div class="sub-group-head">
            <span>Webhook 签名验签指南</span>
            <small>HMAC-SHA256 防伪造</small>
          </div>
          <div class="sub-privacy-pad">
            <div style="font-size:12px;color:var(--label-2);line-height:1.55;">
              每次 Webhook 请求均携带 <code style="font-family:var(--mono);font-size:11px;">X-Rutta-Signature</code> 与 <code style="font-family:var(--mono);font-size:11px;">X-Rutta-Timestamp</code> 请求头，使用各端点的 Signing Secret 校验即可防止重放与伪造。
            </div>
            <div class="sub-code-block">
              <div class="sub-code-bar">
                <span>verify-rutta-webhook.mjs</span>
                <button type="button" class="sub-code-copy" id="btn-copy-hmac-code">${ICONS.copy}<span>复制代码</span></button>
              </div>
              <pre class="sub-code-pre">${esc(hmacVerifySnippet)}</pre>
            </div>
            <div class="sub-meta-grid">
              <div class="sub-meta-cell"><small>签名算法</small><strong>HMAC-SHA256</strong></div>
              <div class="sub-meta-cell"><small>超时重放窗口</small><strong>300s (5m)</strong></div>
              <div class="sub-meta-cell"><small>失败自动重试</small><strong>3 次指数退避</strong></div>
            </div>
          </div>
        </div>
      </section>
    `;

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navSubscribe'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '将 R1 整理的讨论上下文实时开放给 AI Agent、飞书、n8n 或内部系统 · 与成品 App 独立运行' : 'Production MCP & Webhook subscription studio · Independent of built-in apps'}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap" style="gap:14px;">
          <!-- SPACE BLACK LIVE TELEMETRY HERO -->
          <section class="sub-pro-hero">
            <div class="sub-pro-hero-left">
              <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
                <span class="led-dot ${isEnabled ? 'is-ready' : 'is-off'}"></span>
                <strong style="font-size:15px;letter-spacing:-0.015em;">${isEnabled ? '开放订阅运行中' : '开放订阅已暂停'}</strong>
                <span style="font-family:var(--mono);font-size:10.5px;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.72);">localhost:41730 · 仅传文字，原声留本机</span>
              </div>
              <div class="sub-pro-metrics">
                <span><strong>${activeMcpCount}</strong>个本机 Agent 已连</span>
                <span><strong>${activeWhCount}</strong>条 Webhook 在线</span>
                <span><strong>${okLogCount}</strong>次今日投递</span>
                <span><strong>${blockedLogCount}</strong>次私密拦截</span>
              </div>
            </div>
            <div class="sub-pro-hero-right">
              <button type="button" class="os-btn-pulse" id="btn-sub-ai-pair">${ICONS.spark}<span>让 AI 自动配对</span></button>
              <button type="button" class="os-btn-connect" id="btn-sub-add-wh">${ICONS.plus}<span>添加 Webhook</span></button>
              <label class="sub-hero-master-pill">
                <span>总开关</span>
                <button type="button" class="switch" style="transform:scale(0.8);" id="sw-sub-master" role="switch" aria-checked="${isEnabled}"></button>
              </label>
            </div>
          </section>

          <!-- APPLE SEGMENTED SUB-TAB BAR -->
          <div class="sub-pro-subbar">
            <div class="apple-seg" role="tablist">
              <button type="button" class="apple-seg-btn ${sub.activeSubTab === 'channels' ? 'is-active' : ''}" data-sub-tab="channels">订阅通道 (${totalChannels})</button>
              <button type="button" class="apple-seg-btn ${sub.activeSubTab === 'logs' ? 'is-active' : ''}" data-sub-tab="logs">实时推送日志 (${logs.length})</button>
              <button type="button" class="apple-seg-btn ${sub.activeSubTab === 'privacy' ? 'is-active' : ''}" data-sub-tab="privacy">隐私与权限边界</button>
            </div>
            <button type="button" class="sub-account-chip" id="btn-sub-chip-privacy" title="查看隐私与权限边界">
              ${ICONS.lock}
              <strong>${esc(me.name)}</strong>
              <span>· ${sub.scope === 'mine' && dev ? '我的讨论 + 独白' : '仅团队共享'}</span>
            </button>
          </div>

          <!-- ACTIVE SUB-TAB BODY -->
          ${sub.activeSubTab === 'channels' ? channelsBodyHTML : sub.activeSubTab === 'logs' ? logsBodyHTML : privacyBodyHTML}
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    /* ---------- WIRE HERO & NAVIGATION ---------- */
    $('#btn-sub-ai-pair', root)?.addEventListener('click', () => openPromptPairModal());
    $('#btn-insp-mcp-pair', root)?.addEventListener('click', () => openPromptPairModal());
    $('#sw-sub-master', root)?.addEventListener('click', () => {
      sub.enabled = !sub.enabled;
      saveStateToProfile();
      renderAll();
      showToast(sub.enabled ? '已开启对外数据订阅（本机 MCP 与 Webhook 已恢复）' : '已暂停对外数据订阅');
    });

    const openAddWebhook = () => {
      sub.activeSubTab = 'channels';
      sub.creatingWebhook = true;
      sub.newWhDraft = { provider: '飞书', name: '', url: '', events: ['voice.decision.updated', 'voice.topic.stitched'] };
      saveStateToProfile();
      renderView();
      setTimeout(() => { $('#inp-new-wh-name')?.focus(); }, 30);
    };
    $('#btn-sub-add-wh', root)?.addEventListener('click', openAddWebhook);
    $('#btn-inline-add-wh', root)?.addEventListener('click', openAddWebhook);
    $('#btn-empty-add-wh', root)?.addEventListener('click', openAddWebhook);

    $$('[data-sub-tab]', root).forEach((b) => b.addEventListener('click', () => {
      sub.activeSubTab = b.dataset.subTab;
      sub.creatingWebhook = false;
      saveStateToProfile();
      renderView();
    }));
    $('#btn-sub-chip-privacy', root)?.addEventListener('click', () => {
      sub.activeSubTab = 'privacy';
      sub.creatingWebhook = false;
      saveStateToProfile();
      renderView();
    });

    /* ---------- WIRE CHANNELS LIST & INSPECTOR ---------- */
    $$('[data-select-ch]', root).forEach((row) => row.addEventListener('click', (e) => {
      if (e.target.closest('button.switch')) return;
      sub.creatingWebhook = false;
      sub.selectedChannelId = row.dataset.selectCh;
      saveStateToProfile();
      renderView();
    }));

    $$('[data-toggle-wh-ep]', root).forEach((sw) => sw.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isEnabled) return;
      const ep = endpoints.find((x) => x.id === sw.dataset.toggleWhEp);
      if (!ep) return;
      ep.enabled = !ep.enabled;
      saveStateToProfile();
      renderAll();
      showToast(`已${ep.enabled ? '启用' : '暂停'}「${ep.name}」`);
    }));

    $$('[data-toggle-mcp-cl]', root).forEach((sw) => sw.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isEnabled) return;
      const mc = mcpClients.find((x) => x.id === sw.dataset.toggleMcpCl);
      if (!mc) return;
      mc.enabled = !mc.enabled;
      mc.status = mc.enabled ? 'connected' : 'standby';
      if (mc.enabled && !mc.latencyMs) mc.latencyMs = 13;
      saveStateToProfile();
      renderAll();
      showToast(`已${mc.enabled ? '开启' : '暂停'}本机 MCP 客户端「${mc.name}」`);
    }));

    $('#btn-sub-copy-mcp', root)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(sub.mcpUri).catch(() => {});
      showToast('已复制本机 MCP 接口地址');
    });

    // Selected Webhook Inspector events
    $('#inp-insp-wh-url', root)?.addEventListener('input', (e) => {
      if (!selectedWh) return;
      selectedWh.url = e.target.value;
      saveStateToProfile();
    });
    $('#btn-toggle-secret', root)?.addEventListener('click', () => {
      if (!selectedWh) return;
      if (!sub.revealedSecrets) sub.revealedSecrets = {};
      sub.revealedSecrets[selectedWh.id] = !sub.revealedSecrets[selectedWh.id];
      saveStateToProfile();
      renderView();
    });
    $('#btn-copy-secret', root)?.addEventListener('click', () => {
      if (!selectedWh) return;
      navigator.clipboard?.writeText(selectedWh.secret).catch(() => {});
      showToast('已复制 Signing Secret（请妥善保管）');
    });
    $$('[data-wh-ev]', root).forEach((btn) => btn.addEventListener('click', () => {
      if (!selectedWh || !isEnabled) return;
      const id = btn.dataset.whEv;
      if (selectedWh.events.includes(id)) selectedWh.events = selectedWh.events.filter((x) => x !== id);
      else selectedWh.events.push(id);
      saveStateToProfile();
      renderView();
    }));
    $('#btn-insp-test-wh', root)?.addEventListener('click', () => {
      if (!selectedWh || !isEnabled || !selectedWh.enabled) return;
      const evId = selectedWh.events[0] || 'voice.decision.updated';
      const evCode = (eventCatalog.find((x) => x.id === evId)?.code) || 'decision.updated';
      const nowStr = `${nextEditTime()}:24`;
      const includePath = Boolean(sub.includeLocalAudioPath && audioPathCanToggle);
      const newLog = {
        id: `dl-test-${Date.now().toString(36)}`,
        time: nowStr,
        channelId: selectedWh.id,
        channelName: selectedWh.name,
        channelType: 'webhook',
        event: evCode,
        status: 'ok',
        httpCode: 200,
        latencyMs: 36,
        summary: `手动测试推送成功 · 已验签 HMAC-SHA256`,
        payload: {
          event: evCode,
          test: true,
          delivery_id: `evt_test_${Date.now().toString(36).slice(-5)}`,
          account: me.name,
          scope: dev ? sub.scope : 'team',
          source: dev ? `Rutta Bar R1 (${finishLabel(dev.finish)})` : 'Shared Team R1 (Voice-Only)',
          raw_audio_cloud_upload: false,
          local_audio_ref: includePath ? `/Users/${me.id}/Library/Rutta/2026-12-07_1420.m4a` : null,
          summary: 'Rutta Bar R1 测试事件：确认端点连通且签名校验通过'
        }
      };
      sub.deliveryLogs.unshift(newLog);
      selectedWh.lastDelivered = '刚刚';
      selectedWh.status = 200;
      selectedWh.latencyMs = 36;
      sub.selectedLogId = newLog.id;
      saveStateToProfile();
      renderView();
      showToast(`测试推送已送达「${selectedWh.name}」（200 OK · 36ms）`);
    });
    $('#btn-insp-del-wh', root)?.addEventListener('click', () => {
      if (!selectedWh) return;
      const removedName = selectedWh.name;
      sub.endpoints = endpoints.filter((x) => x.id !== selectedWh.id);
      sub.selectedChannelId = sub.endpoints[0]?.id || mcpClients[0]?.id || null;
      saveStateToProfile();
      renderAll();
      showToast(`已删除端点「${removedName}」`);
    });

    // Inline Create New Webhook form
    const cancelNewWh = () => {
      sub.creatingWebhook = false;
      saveStateToProfile();
      renderView();
    };
    $('#btn-cancel-new-wh', root)?.addEventListener('click', cancelNewWh);
    $('#btn-cancel-new-wh-2', root)?.addEventListener('click', cancelNewWh);
    $$('[data-new-wh-provider]', root).forEach((b) => b.addEventListener('click', () => {
      sub.newWhDraft.provider = b.dataset.newWhProvider;
      saveStateToProfile();
      renderView();
    }));
    $('#inp-new-wh-name', root)?.addEventListener('input', (e) => {
      sub.newWhDraft.name = e.target.value;
    });
    $('#inp-new-wh-url', root)?.addEventListener('input', (e) => {
      sub.newWhDraft.url = e.target.value;
    });
    $$('[data-new-wh-ev]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.newWhEv;
      const evs = sub.newWhDraft.events || [];
      if (evs.includes(id)) sub.newWhDraft.events = evs.filter((x) => x !== id);
      else sub.newWhDraft.events = [...evs, id];
      saveStateToProfile();
      renderView();
    }));
    $('#btn-confirm-new-wh', root)?.addEventListener('click', () => {
      const d = sub.newWhDraft || {};
      const pm = providerMeta(d.provider || '飞书');
      const finalName = (d.name || '').trim() || pm.sampleName;
      const finalUrl = (d.url || '').trim() || pm.sampleUrl;
      const randHex = Math.random().toString(16).slice(2, 10) + Date.now().toString(16).slice(-8);
      const newEp = {
        id: `wh-${Date.now().toString(36)}`,
        name: finalName,
        provider: d.provider || '飞书',
        url: finalUrl,
        secret: `whsec_rutta_${randHex}`,
        enabled: true,
        status: 200,
        latencyMs: 44,
        successRate: '100%',
        lastDelivered: '待首次触发',
        events: (d.events && d.events.length) ? [...d.events] : ['voice.decision.updated']
      };
      sub.endpoints.push(newEp);
      sub.creatingWebhook = false;
      sub.selectedChannelId = newEp.id;
      saveStateToProfile();
      renderAll();
      showToast(`已创建并启用 Webhook「${newEp.name}」`);
    });

    // MCP Inspector & Privacy Controls
    $('#btn-copy-mcp-json', root)?.addEventListener('click', () => {
      if (!selectedMcp) return;
      navigator.clipboard?.writeText(buildMcpConfigJson(selectedMcp)).catch(() => {});
      showToast(`已复制 ${selectedMcp.name} 的 MCP 配置 JSON`);
    });
    $('#sw-sub-audio-path', root)?.addEventListener('click', () => {
      if (!audioPathCanToggle) return;
      sub.includeLocalAudioPath = !sub.includeLocalAudioPath;
      saveStateToProfile();
      renderView();
      showToast(sub.includeLocalAudioPath ? '已允许向本机 MCP 附带本地音频路径（绝不上云）' : '已切换为仅输出文字摘要');
    });

    // Jump to logs
    $('#btn-jump-all-logs', root)?.addEventListener('click', () => {
      sub.activeSubTab = 'logs';
      sub.logFilter = 'all';
      saveStateToProfile();
      renderView();
    });
    $$('[data-jump-log]', root).forEach((b) => b.addEventListener('click', () => {
      sub.activeSubTab = 'logs';
      sub.logFilter = 'all';
      sub.selectedLogId = b.dataset.jumpLog;
      saveStateToProfile();
      renderView();
    }));

    /* ---------- WIRE DELIVERY LOGS TAB ---------- */
    $$('[data-log-filter]', root).forEach((b) => b.addEventListener('click', () => {
      sub.logFilter = b.dataset.logFilter;
      saveStateToProfile();
      renderView();
    }));
    $$('[data-select-log]', root).forEach((b) => b.addEventListener('click', () => {
      sub.selectedLogId = b.dataset.selectLog;
      saveStateToProfile();
      renderView();
    }));
    $('#btn-copy-log-json', root)?.addEventListener('click', () => {
      if (!selLog) return;
      navigator.clipboard?.writeText(JSON.stringify(selLog.payload || {}, null, 2)).catch(() => {});
      showToast('已复制完整 JSON Payload');
    });
    $('#btn-redeliver-log', root)?.addEventListener('click', () => {
      if (!selLog || selLog.status === 'blocked' || !isEnabled) return;
      const reLog = {
        ...selLog,
        id: `dl-re-${Date.now().toString(36)}`,
        time: `${nextEditTime()}:08`,
        latencyMs: selLog.channelType === 'mcp' ? 11 : 34,
        summary: `[已重推] ${selLog.summary.replace(/^\[已重推\]\s*/, '')}`,
        payload: { ...(selLog.payload || {}), redelivered: true }
      };
      sub.deliveryLogs.unshift(reLog);
      sub.selectedLogId = reLog.id;
      saveStateToProfile();
      renderView();
      showToast(`已重新推送至「${selLog.channelName}」（200 OK · ${reLog.latencyMs}ms）`);
    });

    /* ---------- WIRE PRIVACY TAB ---------- */
    $$('[data-sub-scope]', root).forEach((b) => b.addEventListener('click', () => {
      if (!isEnabled || !dev) return;
      sub.scope = b.dataset.subScope;
      saveStateToProfile();
      renderView();
      showToast(sub.scope === 'mine' ? '订阅范围已设为「我的讨论 + 个人独白」' : '订阅范围已设为「仅团队共享讨论」');
    }));
    $('#btn-copy-hmac-code', root)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(hmacVerifySnippet).catch(() => {});
      showToast('已复制 HMAC-SHA256 验签代码');
    });
  }

  /* =====================================================================
   * VIEW 2: 24h 语音时间轴 — TRUE CONTINUOUS 24-HOUR ALWAYS-ON ACOUSTIC RIBBON
   * ===================================================================== */
  function renderAssetsView(root) {
    const me = signedInMember();
    const vis = visibleAssetsForCurrentUser();
    const dayAssets = vis.filter((a) => (a.timelineDay || 'today') === state.timelineDay);
    const activePool = dayAssets.length ? dayAssets : vis;
    if (!activePool.some((a) => a.id === state.selectedAssetId)) {
      state.selectedAssetId = activePool[0]?.id || vis[0]?.id || null;
    }
    const asset = vis.find((a) => a.id === state.selectedAssetId) || activePool[0] || null;
    const isEditing = Boolean(asset && state.editingAssetId === asset.id && state.editDraft);

    // Position nodes gracefully on the 00:00 — 24:00 continuous ribbon with zero overlap
    const isToday = state.timelineDay === 'today';
    const noiseHours = [8.7, 9.1, 10.0, 10.6, 10.9, 11.8, 12.4, 12.8, 13.2, 13.6, 13.9, 14.6, 14.8, 15.0];
    const sortedDay = [...activePool].sort((a, b) => (a.hourPos || 12) - (b.hourPos || 12));

    // TRUE chronological 24h positioning with alternating upper/lower lanes around the y=66px baseline (zero collisions!)
    const nodePlots = sortedDay.map((a, idx) => {
      let pct = Math.max(12, Math.min(88, ((a.hourPos || 12) / 24) * 100));
      let lane = idx % 2 === 0 ? 'lower' : 'upper';
      if (isToday) {
        if (a.id === 'asset-private-solo') { pct = 39.8; lane = 'lower'; }      // 09:42
        else if (a.id === 'asset-gmail-nudge') { pct = 46.5; lane = 'upper'; }  // 11:15
        else if (a.id === 'asset-claude-pos') { pct = 58.6; lane = 'lower'; }   // 14:20
        else if (a.id === 'asset-hubspot-debrief') { pct = 61.8; lane = 'upper'; } // 15:04
      } else {
        pct = 24 + idx * 26;
        lane = idx % 2 === 0 ? 'lower' : 'upper';
      }
      const rowTop = lane === 'upper' ? 20 : 80;
      return { asset: a, pct, lane, rowTop };
    });

    const hasClaudeToday = isToday && nodePlots.some((p) => p.asset.id === 'asset-claude-pos');
    const claudePlot = nodePlots.find((p) => p.asset.id === 'asset-claude-pos');

    let leftColHTML = '';
    let rightColHTML = '';
    if (asset) {
      const canEdit = canEditAsset(asset);
      const canAudio = canAccessRawAudio(asset);
      const showAllTx = state.expandedTranscriptAssetId === asset.id;
      const showAudit = state.expandedAuditAssetId === asset.id;
      const scopeTag = asset.visibility === 'private'
        ? `<span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅自己可见' : 'Private'}</span>`
        : `<span class="tag tag-teal">${state.lang === 'zh' ? '团队共享' : 'Team Shared'}</span>`;

      const editBoxHTML = isEditing ? `
        <div class="inline-edit-box">
          <div class="ie-head">${ICONS.edit} ${state.lang === 'zh' ? '修改这段讨论摘要（保存后自动同步更新）' : 'Edit Summary'}</div>
          <label class="ie-field"><span>${state.lang === 'zh' ? '标题' : 'Title'}</span><input type="text" id="ie-title" value="${esc(state.editDraft.title)}"></label>
          <div class="ie-grid">
            <label class="ie-field"><span>${state.lang === 'zh' ? '主要结论' : 'Key Outcome'}</span><input type="text" id="ie-after" value="${esc(state.editDraft.after)}"></label>
            <label class="ie-field"><span>${state.lang === 'zh' ? '补充说明' : 'Note'}</span><input type="text" id="ie-note" value="${esc(state.editDraft.note)}"></label>
          </div>
          <div class="ie-actions">
            <button type="button" class="btn btn-default btn-sm" id="btn-ie-cancel">${t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-ie-save">${state.lang === 'zh' ? '保存修改' : 'Save'}</button>
          </div>
        </div>
      ` : '';

      let audioBlockHTML = '';
      if (!canAudio) {
        audioBlockHTML = `
          <div class="tl-audio-slim">
            <div class="locked-pane-card" style="padding:12px 10px;">
              <div class="locked-icon-circle">${ICONS.lock}</div>
              <strong style="font-size:13px;">${state.lang === 'zh' ? '仅在场参与的同事可回听本机片段' : 'Audio Locked to Attendees'}</strong>
              <p style="font-size:12px;color:var(--label-3);line-height:1.55;max-width:440px;">
                ${state.lang === 'zh'
                  ? `你当前是 ${me.name}，未参与本场讨论。音频只存在当事人的 Mac 上，下方可查看已同步到团队工具的文字重点。`
                  : `You (${me.name}) were not present. Audio stays on attendees’ Macs; team summaries appear below.`}
              </p>
            </div>
          </div>
        `;
      } else if (state.localAudioCache === 'text-only') {
        const keyTurn = asset.transcript[Math.min(1, asset.transcript.length - 1)] || asset.transcript[0];
        const keySpk = keyTurn ? memberById(keyTurn.speakerId) : null;
        audioBlockHTML = `
          <div class="tl-audio-slim">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <span class="tl-local-note">${ICONS.shield}<span>已设为「仅留文字」，未在本机保存音频片段</span></span>
              <span style="font-size:11px;color:var(--label-3);">可在「我的 R1 与隐私」随时调整</span>
            </div>
            ${!showAllTx && keyTurn ? `
              <div class="tl-quote-highlight">
                <small>
                  <span><strong style="color:${keySpk?.color || 'var(--ink)'};font-weight:600;">${esc(keySpk?.name || '')}</strong> · 关键摘录</span>
                  <span style="font-family:var(--mono);">${esc(keyTurn.ts)}</span>
                </small>
                <p>“${esc(pick(keyTurn))}”</p>
              </div>
            ` : ''}
            ${showAllTx ? `
              <div class="transcript-list" style="margin-top:2px;">
                ${asset.transcript.map((tr, idx) => {
                  const spk = memberById(tr.speakerId);
                  return `
                    <div class="tx-turn">
                      <div class="tx-head">
                        <span class="tx-spk">${renderAvatar(spk, 'sm')}<span style="color:${spk?.color || 'var(--ink)'};">${esc(spk?.name || tr.speakerId)}</span></span>
                        <span class="tx-ts">${esc(tr.ts)}</span>
                      </div>
                      <div class="tx-body">${esc(pick(tr))}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}
          </div>
        `;
      } else {
        const barColors = asset.participants.map((p) => memberById(p.memberId)?.color || '#007AFF');
        const heights = [18, 34, 48, 26, 62, 76, 42, 30, 68, 84, 52, 38, 66, 78, 44, 28, 56, 70, 88, 46, 36, 60, 74, 50, 32, 64, 80, 48, 28, 58, 72, 44, 34, 66, 78, 50, 36, 54, 66, 40];
        const barsHTML = heights.map((h, i) => {
          const c = barColors[i % barColors.length];
          const played = (i / heights.length) * 100 < quotePlayPct;
          return `<span style="height:${Math.round(h * 0.34)}px;background:${c};" class="${played ? 'is-played' : ''}" data-seek-bar="${Math.round((i / heights.length) * 100)}"></span>`;
        }).join('');

        const keyTurn = asset.transcript[Math.min(1, asset.transcript.length - 1)] || asset.transcript[0];
        const keySpk = keyTurn ? memberById(keyTurn.speakerId) : null;
        const localRetentionShort = state.localAudioCache === '24h'
          ? '24 小时后清理'
          : state.localAudioCache === '7d'
            ? '7 天后自动清理'
            : '30 天后自动清理';

        audioBlockHTML = `
          <div class="${!showAllTx && keyTurn ? 'tl-audio-row-split' : ''}">
            <div class="tl-audio-slim" style="justify-content:space-between;">
              <div class="audio-strip">
                <button type="button" class="audio-play" id="btn-audio-play" aria-label="Play/Pause">${playingAssetId === asset.id ? ICONS.pause : ICONS.play}</button>
                <div class="audio-bars" id="audio-bars">${barsHTML}</div>
                <div class="audio-meta-col">
                  <span class="audio-time" id="audio-time-label">${formatSec((quotePlayPct / 100) * asset.durationSec)} / ${esc(asset.duration)}</span>
                  <button type="button" class="speed-pill" id="btn-speed">${state.playbackSpeed}x</button>
                </div>
              </div>
              <div class="tl-audio-foot">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  ${showAllTx ? `<button type="button" class="spk-filter-chip ${!state.speakerFilterId ? 'is-active' : ''}" data-filter-spk="">${state.lang === 'zh' ? '全部' : 'All'}</button>` : ''}
                  ${asset.participants.map((p) => {
                    const pm = memberById(p.memberId);
                    return `<button type="button" class="spk-filter-chip ${state.speakerFilterId === p.memberId ? 'is-active' : ''}" data-filter-spk="${p.memberId}"><i class="spk-dot" style="background:${pm?.color || '#007AFF'};"></i><span>${esc(pm?.name.split(' ')[0] || p.memberId)} ${p.sharePct}%</span></button>`;
                  }).join('')}
                </div>
                <span class="tl-local-note">${ICONS.shield}<span>${state.lang === 'zh' ? `仅存本机 · ${localRetentionShort}` : `Local Mac · ${localRetentionShort}`}</span></span>
              </div>
              ${showAllTx ? `
                <div class="transcript-list" style="margin-top:4px;">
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
              ` : ''}
            </div>
            ${!showAllTx && keyTurn ? `
              <div class="tl-quote-highlight" style="justify-content:center;">
                <small>
                  <span><strong style="color:${keySpk?.color || 'var(--ink)'};font-weight:600;">${esc(keySpk?.name || '')}</strong> · 关键摘录</span>
                  <span style="font-family:var(--mono);">${esc(keyTurn.ts)}</span>
                </small>
                <p>“${esc(pick(keyTurn))}”</p>
              </div>
            ` : ''}
          </div>
        `;
      }

      const logs = asset.auditLogs || [];
      leftColHTML = `
        <article class="tl-sheet-clean">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${scopeTag}
              <span class="doc-byline">${esc(pick(asset.dateFull))} · ${asset.participants.map((p) => memberById(p.memberId)?.name || p.memberId).join(' · ')} · ${esc(asset.duration)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              ${canEdit ? `<button type="button" class="btn btn-default btn-sm" id="btn-toggle-edit">${ICONS.edit} ${isEditing ? (state.lang === 'zh' ? '收起' : 'Close') : (state.lang === 'zh' ? '修改摘要' : 'Edit')}</button>` : ''}
              ${canEdit ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-priv">${asset.visibility === 'private' ? (state.lang === 'zh' ? '共享给团队' : 'Share') : (state.lang === 'zh' ? '改为私密' : 'Make Private')}</button>` : ''}
            </div>
          </div>

          <div>
            <h1 class="doc-title" style="margin:0;font-size:19px;">${esc(pick(asset.title))}</h1>
            ${!isEditing && asset.keyFact ? `<p style="margin:6px 0 0;font-size:13px;line-height:1.58;color:var(--label-2);">${esc(pick(asset.keyFact.note))}</p>` : ''}
          </div>

          ${editBoxHTML}

          ${audioBlockHTML}

          <div class="tl-disclosure-bar">
            ${canAudio ? `
              <button type="button" class="tl-disclosure-btn ${showAllTx ? 'is-open' : ''}" id="btn-toggle-tx">
                <span>${showAllTx ? `收起完整对话 (${asset.transcript.length} 段) ▴` : `展开完整对话 (${asset.transcript.length} 段) ▾`}</span>
              </button>
            ` : ''}
            <button type="button" class="tl-disclosure-btn ${showAudit ? 'is-open' : ''}" id="btn-toggle-audit">
              <span>${showAudit ? `收起操作记录 ▴` : `操作记录 (${logs.length}) ▾`}</span>
            </button>
          </div>

          ${showAudit ? `
            <div class="rev-log-list" style="padding-top:4px;">
              ${logs.map((lg) => {
                const actor = lg.actorId ? memberById(lg.actorId) : null;
                return `<div class="rev-log-item"><span class="rev-dot ${actor ? '' : 'is-sys'}"></span><span class="rev-time">${esc(lg.time)}</span><div style="flex:1;min-width:0;">${actor ? `<span class="rev-actor">${esc(actor.name)}</span>` : `<span class="rev-actor" style="color:var(--label-3);">R1</span>`}<span>${esc(pick(lg))}</span></div></div>`;
              }).join('')}
            </div>
          ` : ''}
        </article>
      `;

      const resolvePoolId = (appId) => (appId === 'gcal' ? 'gmail' : appId === 'linear' ? 'cursor' : appId);
      // STRICT REAL-WORLD PRIVACY: Non-participants NEVER see colleagues' personal tools (Claude / Gmail / Apple Notes)!
      const visibleDeliveries = (asset.deliveries || []).filter((d) => isTeamApp(resolvePoolId(d.appId)) || canEdit);
      const destCount = visibleDeliveries.length;

      if (asset.nudge) {
        if (canEdit) {
          rightColHTML = `
            <section class="tl-sync-section">
              <div class="tl-sync-head">
                <strong style="font-size:13px;color:var(--ink);">待确认同步</strong>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-jump-hub">${state.lang === 'zh' ? '返回同步中心 →' : 'Sync Hub →'}</button>
              </div>
              <div class="nudge-card" id="contextual-nudge-card">
                <div class="nc-kicker">${ICONS.spark} ${esc(pick(asset.nudge.kicker))}</div>
                <div class="nc-title">${esc(pick(asset.nudge.title))}</div>
                <div class="nc-desc">${esc(pick(asset.nudge.desc))}</div>
                <div class="nc-safety">${ICONS.lock} ${state.lang === 'zh' ? '只存进 Gmail 草稿箱和日历预占，绝不代发邮件' : 'Drafts only — never sends emails automatically'}</div>
                <div style="display:flex;align-items:center;gap:8px;margin-top:2px;">
                  <button type="button" class="btn btn-primary btn-sm" id="btn-activate-nudge">${esc(pick(asset.nudge.cta))}</button>
                </div>
              </div>
            </section>
          `;
        } else {
          rightColHTML = `
            <section class="tl-sync-section">
              <div class="private-shield-card">
                <span class="tag tag-neutral">${ICONS.lock} 个人邮件草稿 · 仅本人可见</span>
                <strong style="font-size:14px;color:var(--ink);">这段口头承诺由当事人（Leo Park）本人邮箱处理</strong>
                <p style="font-size:12px;color:var(--label-2);line-height:1.6;">你当前登录为 ${esc(me.name)}（未参与本场讨论），不会误发到你的个人 Gmail 草稿箱。</p>
              </div>
            </section>
          `;
        }
      } else if (asset.visibility === 'private' && destCount === 0) {
        rightColHTML = `
          <section class="tl-sync-section">
            <div class="private-shield-card">
              <span class="tag tag-neutral">${ICONS.lock} ${state.lang === 'zh' ? '仅存本机 · 未对外同步' : 'Local Only · Strictly Private'}</span>
              <strong style="font-size:14.5px;color:var(--ink);">${state.lang === 'zh' ? '这段讨论未发送到任何团队工具' : 'Not shared with any team apps'}</strong>
              <p style="font-size:12px;color:var(--label-2);line-height:1.6;">${state.lang === 'zh' ? '已留在你自己的本机，HubSpot、Notion、Slack 和团队管理员都看不到。' : 'Kept strictly on your Mac — invisible to team tools and Admins.'}</p>
              ${canEdit ? `<button type="button" class="btn btn-tinted btn-sm" id="btn-push-personal-claude">${ICONS.spark} ${state.lang === 'zh' ? '仅发给我的个人 Claude' : 'Send to Private Claude only'}</button>` : ''}
            </div>
          </section>
        `;
      } else if (destCount === 0) {
        rightColHTML = `
          <section class="tl-sync-section">
            <div class="private-shield-card">
              <span class="tag tag-teal">${ICONS.shield} 团队共享 · 暂未匹配外部工具</span>
              <strong style="font-size:14px;color:var(--ink);">这条记录已对团队开放，当前没有匹配的外部 App 规则</strong>
              <p style="font-size:12px;color:var(--label-2);line-height:1.6;">可以前往同步中心调整规则，或直接打开已连接的常用工具查看。</p>
              <div><button type="button" class="btn btn-default btn-sm" id="btn-jump-hub">前往同步中心 →</button></div>
            </div>
          </section>
        `;
      } else {
        const isDeliveryActive = (d) => {
          const pid = resolvePoolId(d.appId);
          return isAppConnected(pid) && getActiveRouteCount(pid) > 0;
        };
        const activeCount = visibleDeliveries.filter(isDeliveryActive).length;
        rightColHTML = `
          <section class="tl-sync-section">
            <div class="tl-sync-head">
              <strong style="font-size:13px;color:var(--ink);">${activeCount > 0
                ? (state.lang === 'zh' ? `已同步到 ${activeCount} 个 App` : `Synced to ${activeCount} Apps`)
                : (state.lang === 'zh' ? '当前仅存本机 · 开启后自动同步' : 'Local Only · Enable Apps to Auto-Sync')}</strong>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-jump-hub">${state.lang === 'zh' ? '返回同步中心 →' : 'Sync Hub →'}</button>
            </div>
            <div class="tl-sync-grid">
              ${visibleDeliveries.map((d, dIdx) => {
                const poolId = resolvePoolId(d.appId);
                const isConn = isAppConnected(poolId);
                const isActive = isDeliveryActive(d);
                const canAuth = canManageAppAuth(poolId);
                const isTeam = isTeamApp(poolId);
                const statusText = !isConn
                  ? (isTeam && !isAdmin() ? '管理员已暂停' : '未连接 · 仅存本机')
                  : '已暂停 · 仅存本机';
                const canReenable = isConn || canAuth;
                const dKey = `${asset.id}:${d.appId}:${dIdx}`;
                const isExp = Boolean((state.expandedDeliveryKeys || {})[dKey]);
                const hasMore = d.bodyLines.length > 1 || Boolean(d.promptHint);
                const firstLine = pick(d.bodyLines[0] || { zh: '', en: '' });
                return `
                <article class="dest-card is-${esc(d.appId)}" style="${isActive ? '' : 'border:1px dashed rgba(245,158,11,0.42);background:#FFFDF7;'}">
                  <div class="dc-head">
                    <div class="dc-app-id">${renderToolMark(d.appId)}<div class="dc-app-meta"><strong>${esc(d.appName)}</strong><small>${esc(d.destTitle)}</small></div></div>
                    ${isActive
                      ? `<span class="tag tag-green">✓ ${esc(pick(d.badge))}</span>`
                      : `<span class="tag tag-amber">${esc(statusText)}</span>`}
                  </div>
                  <div class="dc-body" style="${isActive ? '' : 'opacity:0.86;'}">
                    ${isExp
                      ? `<div class="dc-lines">${d.bodyLines.map((ln) => `<div class="dc-line">${esc(pick(ln))}</div>`).join('')}</div>
                         ${d.promptHint ? `<div class="dest-prompt-pill">${esc(pick(d.promptHint))}</div>` : ''}`
                      : `<div class="dc-glance-summary">${esc(firstLine)}</div>`}
                  </div>
                  <div class="dc-foot">
                    ${hasMore
                      ? `<button type="button" class="dc-expand-link" data-expand-delivery="${esc(dKey)}">${isExp ? '收起详情 ▴' : `查看全部 ${d.bodyLines.length} 条 ▾`}</button>`
                      : `<span style="font-size:11px;color:var(--label-3);">${isActive ? '已自动同步' : (canReenable ? '开启后自动写入' : '需管理员开启或配发 R1')}</span>`}
                    ${isActive
                      ? `<button type="button" class="btn btn-default btn-sm" data-open-ext="${esc(d.appName)}" data-ext-dest="${esc(d.destTitle)}">${esc(pick(d.ctaLabel))}</button>`
                      : canReenable
                        ? `<button type="button" class="btn btn-primary btn-sm" data-timeline-connect="${esc(poolId)}">${isConn ? `恢复同步 →` : `连接 ${esc(d.appName)} →`}</button>`
                        : `<span class="tag tag-neutral">${ICONS.lock} 仅预览</span>`}
                  </div>
                </article>
              `;
              }).join('')}
            </div>
          </section>
        `;
      }
    }

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navAssets'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '按时间回顾聊过的重点，确认每条同步去了哪 · 音频仅存本机' : 'Review key takeaways along the timeline · Audio stays on Mac'}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <!-- COMPACT 24-HOUR TIMELINE RIBBON -->
          <section class="timeline-24h-deck">
            <div class="tl24-head">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <span class="os-live-badge"><span class="led-dot ${myDevice() ? 'is-ready' : (me.visibility === 'pause30' ? 'is-off' : 'is-ready')}"></span><span>${myDevice() ? (state.lang === 'zh' ? 'R1 已全天在线' : 'R1 Online 24h') : '仅声纹参与 · 团队 R1 识别'}</span></span>
                <span style="font-size:11.5px;color:rgba(255,255,255,0.58);">${state.lang === 'zh' ? '点击时间点查看讨论重点与同步状态' : 'Click any moment to review takeaways & sync status'}</span>
              </div>
              <div class="apple-seg" style="background:rgba(255,255,255,0.10);">
                <button type="button" class="apple-seg-btn ${isToday ? 'is-active' : ''}" style="${isToday ? '' : 'color:rgba(255,255,255,0.75);'}" data-tl-day="today">${state.lang === 'zh' ? '今天' : 'Today'}</button>
                <button type="button" class="apple-seg-btn ${!isToday ? 'is-active' : ''}" style="${!isToday ? '' : 'color:rgba(255,255,255,0.75);'}" data-tl-day="week">${state.lang === 'zh' ? '本周' : 'This Week'}</button>
              </div>
            </div>

            <div class="tl24-track-wrap">
              ${isToday ? `<div class="tl24-sleep-zone"><span class="tl24-sleep-label">00:00 – 08:30 · ${state.lang === 'zh' ? '合盖待机' : 'Standby'}</span></div>` : ''}
              ${isToday ? `<div class="tl24-future-zone" style="left:69.5%;"><span class="tl24-future-label">${state.lang === 'zh' ? '持续待命中' : 'Standing by'}</span></div>` : ''}
              <div class="tl24-baseline"></div>

              ${isToday ? noiseHours.map((h) => `<span class="tl24-noise-tick" style="left:${(h / 24 * 100).toFixed(1)}%;" title="${state.lang === 'zh' ? '自动过滤杂音与访客' : 'Filtered ambient noise'}"></span>`).join('') : ''}

              ${hasClaudeToday && claudePlot ? `
                <svg class="tl24-stitch-svg" viewBox="0 0 1000 138" preserveAspectRatio="none">
                  <path d="M 427 66 Q 508 34, ${Math.round(claudePlot.pct * 10)} 66" fill="none" stroke="#5AC8FA" stroke-width="1.8" stroke-dasharray="3 4"/>
                  <circle cx="427" cy="66" r="4" fill="#5AC8FA"/>
                </svg>
                <span class="tl24-stitch-tag" style="left:53.0%;">10:15 ⌒ 14:20 ${state.lang === 'zh' ? '合并讨论' : 'Combined'}</span>
              ` : ''}

              ${isToday ? `<div class="tl24-now-line" style="left:69.5%;"><span class="tl24-now-pill">NOW · 15:10</span></div>` : ''}

              ${nodePlots.map(({ asset: a, pct, lane, rowTop }) => {
                const cls = a.nudge ? 'is-nudge' : a.visibility === 'private' ? 'is-private' : '';
                const uniqueApps = [...new Set(a.deliveries.map((d) => d.appId))];
                const stemTop = lane === 'upper' ? 49 : 66;
                const stemH = lane === 'upper' ? 17 : 14;
                const shortTxt = pick(a.shortTitle).length > 8 ? `${pick(a.shortTitle).slice(0, 8)}…` : pick(a.shortTitle);
                return `
                  <span class="tl24-stem ${cls}" style="left:${pct}%;top:${stemTop}px;height:${stemH}px;"></span>
                  <span class="tl24-anchor-dot ${cls}" style="left:${pct}%;"></span>
                  <button type="button" class="tl24-node ${cls} ${asset?.id === a.id ? 'is-selected' : ''}" style="left:${pct}%;top:${rowTop}px;" data-select-asset="${a.id}">
                    <span style="font-family:var(--mono);font-size:10px;opacity:0.86;">${esc(pick(a.when))}</span>
                    <span style="display:inline-flex;align-items:center;gap:3px;">${a.visibility === 'private' ? ICONS.lock : ''}${esc(shortTxt)}</span>
                    ${uniqueApps[0] ? renderToolMark(uniqueApps[0], 'sm') : ''}
                  </button>
                `;
              }).join('')}

              <div class="tl24-ruler">
                <span>00:00</span><span>03:00</span><span>06:00</span><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span><span>24:00</span>
              </div>
            </div>
          </section>

          <!-- ZERO-BLANK-VOID UNIFIED RECAP + BALANCED SYNC GRID -->
          <section class="tl-unified-stack">
            ${leftColHTML}
            ${rightColHTML}
          </section>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-tl-day]', root).forEach((b) => b.addEventListener('click', () => {
      state.timelineDay = b.dataset.tlDay;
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

    $('#btn-toggle-tx', root)?.addEventListener('click', () => {
      state.expandedTranscriptAssetId = state.expandedTranscriptAssetId === asset.id ? null : asset.id;
      renderView();
    });
    $('#btn-toggle-audit', root)?.addEventListener('click', () => {
      state.expandedAuditAssetId = state.expandedAuditAssetId === asset.id ? null : asset.id;
      renderView();
    });
    $$('[data-expand-delivery]', root).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.expandDelivery;
      state.expandedDeliveryKeys = state.expandedDeliveryKeys || {};
      state.expandedDeliveryKeys[k] = !state.expandedDeliveryKeys[k];
      renderView();
    }));

    $('#btn-toggle-edit', root)?.addEventListener('click', () => {
      if (state.editingAssetId === asset.id) { state.editingAssetId = null; state.editDraft = null; }
      else {
        state.editingAssetId = asset.id;
        state.editDraft = { title: pick(asset.title), after: asset.keyFact ? pick(asset.keyFact.after) : '', note: asset.keyFact ? pick(asset.keyFact.note) : '' };
      }
      renderView();
    });
    $('#btn-ie-cancel', root)?.addEventListener('click', () => { state.editingAssetId = null; state.editDraft = null; renderView(); });
    $('#btn-ie-save', root)?.addEventListener('click', () => {
      const nt = $('#ie-title', root)?.value.trim();
      const na = $('#ie-after', root)?.value.trim();
      const nn = $('#ie-note', root)?.value.trim();
      const changes = [];
      if (nt && nt !== pick(asset.title)) { asset.title[state.lang] = nt; asset.shortTitle[state.lang] = nt.slice(0, 26); changes.push(`标题修改为「${nt}」`); }
      if (asset.keyFact && na && na !== pick(asset.keyFact.after)) { const prev = pick(asset.keyFact.after); asset.keyFact.after[state.lang] = na; changes.push(`结论修改为「${na}」`); }
      if (asset.keyFact && nn !== undefined) asset.keyFact.note[state.lang] = nn;
      appendAuditLog(asset, state.currentAccountId, changes.length ? `${changes.join('；')}（已同步更新已连接的 App）` : '核对并更新摘要', 'Updated summary & refreshed apps');
      state.editingAssetId = null; state.editDraft = null; renderAll();
      showToast(state.lang === 'zh' ? '摘要已保存并同步更新' : 'Summary updated');
    });

    $('#btn-toggle-priv', root)?.addEventListener('click', () => {
      if (asset.visibility === 'team') {
        if (!asset._savedDeliveries && asset.deliveries?.length) {
          asset._savedDeliveries = asset.deliveries.map((d) => ({ ...d }));
        }
        if (!asset._savedNudge && asset.nudge) {
          asset._savedNudge = { ...asset.nudge };
        }
        if (!asset._savedFeedItems) {
          asset._savedFeedItems = state.deliveryFeed.filter((f) => f.assetId === asset.id).map((f) => ({ ...f }));
        }
        asset.visibility = 'private'; asset.deliveries = []; asset.nudge = null;
        state.deliveryFeed = state.deliveryFeed.filter((f) => f.assetId !== asset.id);
        appendAuditLog(asset, state.currentAccountId, '改为「仅自己可见」，停止同步到团队工具', 'Changed to Private');
        renderAll(); showToast(state.lang === 'zh' ? '已改为仅自己可见，停止同步到团队工具' : 'Changed to Private');
      } else {
        asset.visibility = 'team';
        if (asset._savedDeliveries?.length) {
          asset.deliveries = asset._savedDeliveries.map((d) => ({ ...d }));
        }
        if (asset._savedNudge) {
          asset.nudge = { ...asset._savedNudge };
        }
        if (asset._savedFeedItems?.length) {
          asset._savedFeedItems.forEach((fi) => {
            if (!state.deliveryFeed.some((x) => x.assetId === fi.assetId && x.appId === fi.appId)) {
              state.deliveryFeed.unshift({ ...fi });
            }
          });
        }
        appendAuditLog(asset, state.currentAccountId, '恢复为「团队共享」，同步状态已恢复', 'Shared to Team');
        renderAll(); showToast(state.lang === 'zh' ? '已恢复为团队共享' : 'Shared to Team');
      }
    });

    $('#btn-activate-nudge', root)?.addEventListener('click', () => activateGmailNudgeForAsset(asset));
    $('#btn-jump-hub', root)?.addEventListener('click', () => { state.activeTab = 'hub'; renderAll(); });
    $('#btn-push-personal-claude', root)?.addEventListener('click', () => {
      asset.deliveries = [{
        appId: 'claude', appName: 'Claude (个人私密)',
        badge: { zh: '已发送到个人对话 · 刚刚', en: 'Personal Private Claude' },
        destTitle: 'Personal Chat · 50 台阶梯成本内部测算',
        bodyLines: [{ zh: '已发送到你的个人 Claude 对话，绝不会进入团队空间或管理员后台。', en: 'Loaded into personal private Claude only.' }],
        ctaLabel: { zh: '打开个人 Claude ↗', en: 'Open Personal Claude ↗' }
      }];
      appendAuditLog(asset, state.currentAccountId, '手动发送到本人个人 Claude（团队不可见）', 'Sent to personal private Claude');
      renderAll(); showToast(state.lang === 'zh' ? '已发送到你的个人 Claude' : 'Sent to Personal Claude');
    });

    $$('[data-open-ext]', root).forEach((btn) => btn.addEventListener('click', () => showToast(state.lang === 'zh' ? `正在打开 ${btn.dataset.openExt} → ${btn.dataset.extDest}` : `Opening ${btn.dataset.openExt}`)));
    $$('[data-timeline-connect]', root).forEach((btn) => btn.addEventListener('click', () => {
      const aid = btn.dataset.timelineConnect;
      setAppConnected(aid, true, { silentBanner: true });
      renderAll();
      showToast(`已连接 ${connectorById(aid)?.name || aid}，内容已同步写入`);
    }));
    $('#btn-audio-play', root)?.addEventListener('click', () => { if (playingAssetId === asset.id) { stopPlayback(); updatePlaybackDOM(asset); } else { if (quotePlayPct >= 98) quotePlayPct = 0; startPlayback(asset); } });
    $('#btn-speed', root)?.addEventListener('click', () => { const steps = [1, 1.25, 1.5, 2]; state.playbackSpeed = steps[(steps.indexOf(state.playbackSpeed) + 1) % steps.length]; renderView(); });
    $$('[data-seek-bar]', root).forEach((bar) => bar.addEventListener('click', () => { quotePlayPct = Number(bar.dataset.seekBar); updatePlaybackDOM(asset); }));
    $$('[data-filter-spk]', root).forEach((b) => b.addEventListener('click', () => {
      state.speakerFilterId = b.dataset.filterSpk || null;
      state.expandedTranscriptAssetId = asset.id;
      renderView();
    }));
    $$('[data-jump-sec]', root).forEach((b) => b.addEventListener('click', () => { quotePlayPct = Math.min(99, Math.round((Number(b.dataset.jumpSec) / (asset.durationSec || 120)) * 100)); activeTurnIdx = Number(b.dataset.turnIdx); startPlayback(asset); }));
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
          <strong style="color:var(--ink);font-size:14px;">${state.lang === 'zh' ? '仅声纹参与 · 没有个人 R1 也能同步' : 'Voice-Only Member · No Personal R1 Required'}</strong>
          <p style="max-width:340px;line-height:1.55;">${state.lang === 'zh' ? '你目前没有分配个人 R1。在会议室或桌边讨论时，同事的 R1 会识别你的声音，自动同步团队结论到 Notion / Slack。' : 'No personal R1 needed — team & room R1 units recognize your opt-in voiceprint and sync team outcomes automatically.'}</p>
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
          <span class="pb-meta">${dev ? `查看 ${finishLabel(dev.finish)} R1 状态与静音开关，设置声纹范围与内容保留时间` : (state.lang === 'zh' ? '仅声纹参与 · 设置谁的 R1 可以识别你的声音' : 'Voice-only member · Manage who can match your voice')}</span>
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

                ${dev ? `
                  <div class="db-meter-card" style="margin-top:12px;">
                    <div class="db-top">
                      <span>${state.lang === 'zh' ? '麦克风实时检测' : 'Live Mic Check'}</span>
                      <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? '已静音（硬件断电）' : '-26 dB · 正常待机'}</span>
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
                    <div class="rr-desc">${state.lang === 'zh' ? '桌边讨论时多台 R1 自动去重合并，按设置整理到常用工具。' : 'Multi-R1 desk talks deduplicate and sync cleanly to your tools.'}</div>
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
                    <div class="rr-desc">${state.lang === 'zh' ? '午休或私密谈话时一键暂停，30 分钟内全团队 R1 忽略你的声音，到期自动恢复。' : 'All workspace R1 units ignore your voice for 30 minutes.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
              </div>

              <div class="apple-section-label" style="margin-top:2px;">
                <span>${state.lang === 'zh' ? '本机隐私与内容存储' : 'Local Privacy & Storage'}</span>
              </div>

              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '个人声纹样本' : 'Personal voiceprint'}</span>
                  <span style="display:inline-flex;align-items:center;gap:10px;">
                    <span class="mini-sig">${(me.bars || [48, 72, 60, 82, 54, 76, 62]).map((h) => `<span style="height:${Math.round(h * 0.16)}px;"></span>`).join('')}</span>
                    <button type="button" class="btn btn-default btn-sm" id="btn-recalibrate-self">${state.lang === 'zh' ? '重新校准' : 'Recalibrate'}</button>
                  </span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '本机内容保留时间' : 'Local Mac retention'}</span>
                  <div class="apple-seg">
                    ${cacheOpts.map((co) => `<button type="button" class="apple-seg-btn ${state.localAudioCache === co.k ? 'is-active' : ''}" data-cache-opt="${co.k}">${esc(co.l)}</button>`).join('')}
                  </div>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '今天自动过滤访客与杂音' : 'Unmatched voices & noise filtered today'}</span>
                  <span style="font-family:var(--mono);color:var(--ink);">${state.filteredNoiseToday} ${state.lang === 'zh' ? '段 · 未保存' : 'dropped'}</span>
                </div>
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '音频隐私保护' : 'Audio privacy'}</span>
                  <span class="lock-pill">${ICONS.lock} ${state.lang === 'zh' ? '仅存本机 · 管理员不可听' : 'Local only · Blocked from Admins'}</span>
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
    $('#sw-usb-mic', root)?.addEventListener('click', () => { state.usbCallMicMode = !state.usbCallMicMode; saveStateToProfile(); renderView(); });
    $$('[data-r1-nc]', root).forEach((b) => b.addEventListener('click', () => { state.noiseCancel = b.dataset.r1Nc; saveStateToProfile(); renderView(); }));
    $('#sw-lid', root)?.addEventListener('click', () => { if (dev) { dev.lidStandby = !dev.lidStandby; renderView(); } });
    $('#btn-fw-check', root)?.addEventListener('click', () => showToast(state.lang === 'zh' ? 'Rutta Bar R1 固件 v1.4.2 已是最新' : 'Firmware v1.4.2 up to date'));
    $$('[data-my-vis]', root).forEach((b) => b.addEventListener('click', () => { me.visibility = b.dataset.myVis; renderAll(); }));
    $$('[data-cache-opt]', root).forEach((b) => b.addEventListener('click', () => { state.localAudioCache = b.dataset.cacheOpt; saveStateToProfile(); renderView(); showToast(retentionLabel()); }));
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

    // STRICT PRIVACY: Admin Overview ONLY counts Workspace Shared Pipelines — NEVER personal Claude/Gmail/Apple Notes!
    const ws = state.workspaceConnectors || { notion: true, hubspot: true, slack: true };
    const activeTeamPipes = TEAM_APP_IDS.filter((id) => Boolean(ws[id])).length;
    const destFlows = [
      { id: 'notion', name: 'Notion 团队库', pct: ws.notion ? 90 : 12, val: ws.notion ? (isWeek ? '26 次' : '98 次') : '已暂停', color: ws.notion ? '#1D1D1F' : '#AEAEB2' },
      { id: 'slack', name: 'Slack 公开频道', pct: ws.slack ? 72 : 12, val: ws.slack ? (isWeek ? '19 次' : '74 次') : '已暂停', color: ws.slack ? '#34C759' : '#AEAEB2' },
      { id: 'hubspot', name: 'HubSpot 商机 CRM', pct: ws.hubspot ? 48 : 12, val: ws.hubspot ? (isWeek ? '12 次' : '46 次') : '已暂停', color: ws.hubspot ? '#FF7A59' : '#AEAEB2' },
      { id: 'linear', name: 'Linear 团队迭代', pct: 32, val: isWeek ? '7 次' : '34 次', color: '#5E5CE6' }
    ];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navOverview'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '查看团队共享同步与硬件状态 · 成员本机内容与个人工具完全不可见' : 'Team shared sync & hardware overview · Private data invisible'}</span>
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
          <!-- CLEAN 3-CARD OVERVIEW STRIP (ZERO JARGON, 1-SCREEN BREATHABLE!) -->
          <section class="pipeline-flow-hero">
            <div class="pf-stage">
              <span class="pf-step-k">在线 R1 硬件</span>
              <div class="pf-val">${onlineBars} / ${state.devices.length} <span style="font-size:13px;font-weight:540;color:var(--label-3);">${state.lang === 'zh' ? '台在线' : 'online'}</span></div>
              <div class="pf-sub">${state.lang === 'zh' ? `含 ${mutedBars} 台静音 · 已录声纹 ${enrolledCount}/${state.members.length} 人` : `${mutedBars} muted · ${enrolledCount}/${state.members.length} enrolled`}</div>
            </div>
            <div class="pf-arrow">→</div>
            <div class="pf-stage">
              <span class="pf-step-k">本机隐私过滤</span>
              <div class="pf-val">${state.filteredNoiseToday} <span style="font-size:13px;font-weight:540;color:var(--label-3);">${state.lang === 'zh' ? '段杂音已忽略' : 'filtered today'}</span></div>
              <div class="pf-sub">${state.lang === 'zh' ? '原始音频 100% 留各人本机 · 管理员调取 0 次' : '100% local Mac audio · 0 Admin reads'}</div>
            </div>
            <div class="pf-arrow">→</div>
            <div class="pf-stage is-teal">
              <span class="pf-step-k">团队共享工具</span>
              <div class="pf-val">${activeTeamPipes} / ${TEAM_APP_IDS.length} <span style="font-size:13px;font-weight:540;color:var(--teal-hover);">个运行中</span></div>
              <div class="pf-sub">${state.lang === 'zh' ? 'Notion · HubSpot · Slack（成员个人工具不可见）' : 'Notion · HubSpot · Slack only'}</div>
            </div>
          </section>

          <section class="ov-mid-grid">
            <div class="ov-panel">
              <div class="ov-panel-head">
                <div>
                  <h3>${state.lang === 'zh' ? '团队共享同步统计' : 'Team Shared Sync Volume'}</h3>
                  <p>${state.lang === 'zh' ? '仅统计团队共享工具，不含成员个人 Claude、Gmail 或备忘录' : 'Team tools only — personal apps strictly excluded'}</p>
                </div>
              </div>

              <div class="ov-chart-focus">
                <span><strong>${esc(focusBar.label)}</strong> · ${state.lang === 'zh' ? `共整理 ${focusBar.total} 次团队讨论，自动同步 ${focusBar.delivered} 次` : `${focusBar.total} team talks · ${focusBar.delivered} synced`}</span>
                <span class="tag tag-teal">${Math.round((focusBar.delivered / focusBar.total) * 100)}% ${state.lang === 'zh' ? '同步率' : 'synced'}</span>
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
                  <h3>${state.lang === 'zh' ? '最近团队同步记录' : 'Recent Team Syncs'}</h3>
                  <p>${state.lang === 'zh' ? '仅显示团队共享内容，成员私密记录不会出现在这里' : 'Team deliveries only — private items never appear here'}</p>
                </div>
                <span class="lock-pill">${ICONS.lock} ${state.lang === 'zh' ? '个人隐私隔离' : 'Private isolated'}</span>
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
                <strong>${ICONS.shield} ${state.lang === 'zh' ? '管理员权限说明' : 'Admin Privacy Boundary'}</strong>
                <span>${state.lang === 'zh' ? '管理员仅管理团队共享工具、成员声纹和 R1 设备，永远无法听取成员本机音频，也看不到个人备忘录、邮件草稿或 1v1 私密对话。' : 'Admins manage team tools, voiceprints & R1 units only — never personal audio, drafts, or private 1v1s.'}</span>
              </div>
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
          <span class="pb-meta">${state.lang === 'zh' ? '只识别已加入并授权的团队成员，外部访客自动忽略' : 'Opt-in team roster · Unmatched visitors ignored'}</span>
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
                    <div class="prop-row"><span>${state.lang === 'zh' ? '声纹状态' : 'Status'}</span><span>${statusTag(sel.status)}</span></div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '本人设定范围（只读）' : 'Scope (Read-only)'}</span><span>${esc(visLabel(sel))}</span></div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '分配的 R1 硬件' : 'Assigned R1'}</span><span>${selDev ? `${finishLabel(selDev.finish)} R1 (${selDev.firmware})` : t('finishNone')}</span></div>
                    <div class="prop-row"><span>${state.lang === 'zh' ? '最近活跃' : 'Last Heard'}</span><span>${esc(pick(sel.lastHeard))}</span></div>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:7px;">
                    <button type="button" class="btn btn-default btn-sm" id="btn-mem-recal">${state.lang === 'zh' ? '当面校准声纹' : 'Calibrate'}</button>
                    <button type="button" class="btn btn-default btn-sm" id="btn-mem-toggle">${sel.status === 'paused' ? (state.lang === 'zh' ? '恢复识别' : 'Resume') : (state.lang === 'zh' ? '暂停识别' : 'Pause')}</button>
                    ${!sel.isAdmin ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--red);margin-left:auto;" id="btn-mem-remove">${state.lang === 'zh' ? '移除成员' : 'Remove'}</button>` : ''}
                  </div>
                </div>
                <div class="early-perk-box">
                  <strong>${ICONS.lock} ${state.lang === 'zh' ? '管理员权限边界' : 'Admin Boundary'}</strong>
                  <span>${state.lang === 'zh' ? '管理员只管理成员名单与硬件分配，无法修改成员个人识别范围，也看不到任何人的个人工具或本机录音。' : 'Admins manage roster and hardware only — personal scope, apps, and local Mac audio are strictly off-limits.'}</span>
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
        ? `确认移除「${sel.name}」的声纹？${selDev ? `其名下 ${finishLabel(selDev.finish)} R1 将自动解绑。` : ''}`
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
          <span class="pb-meta">${state.lang === 'zh' ? `${state.devices.length} 台 R1 硬件 · 查看在线状态与分配给哪位同事` : `${state.devices.length} 24h R1 units · Read-only mute & owner assignment`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default btn-sm" id="btn-sim-visitor">${state.lang === 'zh' ? '检查杂音过滤' : 'Check Noise Filter'}</button>
          <button type="button" class="btn btn-tinted btn-sm" id="btn-sim-multibar">${state.lang === 'zh' ? '测试多机去重' : 'Test Multi-R1'}</button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          ${state.multiBarSync ? `
            <div class="sync-banner">
              <span class="led-dot is-speaking"></span>
              <span>${state.lang === 'zh' ? '多机自动去重正常：Maya · Leo · Sam 的 3 台 R1 在同一房间自动合并为 1 份记录，不会重复发到 Notion / Slack。' : 'Multi-R1 dedup healthy: 3 nearby R1s merge into 1 single record with zero duplicates.'}</span>
              <button type="button" class="btn btn-default btn-sm" style="margin-left:auto;" id="btn-close-multibar">${state.lang === 'zh' ? '收起' : 'Dismiss'}</button>
            </div>
          ` : ''}

          ${state.visitorGateActive ? `
            <div class="sync-banner is-visitor">
              <span class="led-dot is-ready"></span>
              <span>${state.lang === 'zh' ? `杂音与访客过滤正常：检测到未授权的访客声音已即时忽略不保存，今天共过滤 ${state.filteredNoiseToday} 段。` : `Noise filter healthy: unmatched voice ignored immediately (${state.filteredNoiseToday} today).`}</span>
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
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="apple-section-label"><span>${state.lang === 'zh' ? '设备分配与状态' : 'Owner & Device Status'}</span></div>
              <div class="prop-group">
                <div class="prop-row">
                  <span>${state.lang === 'zh' ? '分配给（可转派）' : 'Assigned Owner'}</span>
                  <select id="sel-dev-owner" style="height:28px;padding:0 9px;border-radius:7px;border:0.5px solid var(--sep-strong);background:#FFFFFF;font-size:12px;font-weight:560;">
                    <option value="" ${!dev.ownerId ? 'selected' : ''}>${state.lang === 'zh' ? '公共会议室共享设备' : 'Shared Conference Room'}</option>
                    ${enrolledList.map((em) => `<option value="${em.id}" ${dev.ownerId === em.id ? 'selected' : ''}>${esc(em.name)} (${esc(pick(em.role).split('·')[0].trim())})</option>`).join('')}
                  </select>
                </div>
                <div class="prop-row">
                  <div>
                    <div style="font-weight:580;color:var(--ink);">${state.lang === 'zh' ? '物理机械静音滑键状态' : 'Mechanical Mute Slider'}</div>
                    <div style="font-size:11.5px;color:var(--label-3);">${state.lang === 'zh' ? '物理电路断开，管理员绝无法远程取消静音' : 'Hardware cutoff — zero remote override'}</div>
                  </div>
                  <span class="tag ${dev.state === 'muted' ? 'tag-orange' : 'tag-green'}">${ICONS.lock} ${dev.state === 'muted' ? (state.lang === 'zh' ? '已静音（只读）' : 'Muted (Read-only)') : (state.lang === 'zh' ? '未静音（只读）' : 'Live (Read-only)')}</span>
                </div>
                <div class="prop-row"><span>${state.lang === 'zh' ? 'Mac 合盖 24h 低功耗待机' : '24h Lid-Closed Standby'}</span><span>${dev.lidStandby ? (state.lang === 'zh' ? '已开启' : 'On') : (state.lang === 'zh' ? '已关闭' : 'Off')}</span></div>
                <div class="prop-row"><span>${state.lang === 'zh' ? '音频处理位置' : 'Processing Location'}</span><span class="tag tag-teal">${owner ? `${esc(owner.name.split(' ')[0])} 本机 Mac` : (state.lang === 'zh' ? '会议室 B 公共 MacBook' : 'Room B Shared MacBook')}</span></div>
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
      syncConnectorsAndRoutesForActiveUser();
      renderAll();
    });
  }

  /* =====================================================================
   * VIEW 7: 团队规则与隐私 (ADMIN TEAM PIPELINE GOVERNANCE — 100% TWO-WAY SYNCED!)
   * ===================================================================== */
  function renderGovernanceView(root) {
    const teamPipeDefs = [
      {
        appId: 'notion',
        title: 'Notion · 团队待办 / 排期表 / 决策 Wiki',
        desc: '办公室多台 R1 讨论拍板或改期后，自动去重更新团队 Notion 排期库与决策页（不触碰任何成员个人私密页）。',
        enabled: Boolean(state.workspaceConnectors.notion)
      },
      {
        appId: 'hubspot',
        title: 'HubSpot · 商机复盘备注与下一步推进',
        desc: '挂断客户 Zoom 后桌边 3 分钟真实复盘，自动关联对应商机写入 Notes 与 Next Step（锁定合同金额不改动）。',
        enabled: Boolean(state.workspaceConnectors.hubspot)
      },
      {
        appId: 'slack',
        title: 'Slack · #product 与 #deals 频道精简播报',
        desc: '办公室口头变动自动同步至指定公开频道告知远程同事，严禁读取私聊 DM，绝不 @channel 打扰全员。',
        enabled: Boolean(state.workspaceConnectors.slack)
      }
    ];

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navGovernance'))}</span>
          <span class="pb-meta">${state.lang === 'zh' ? '统一开关团队共享工具与发送方式 · 修改后实时同步给全员' : 'Manage team shared apps & privacy guardrails'}</span>
        </div>
        ${renderHardwareCapsuleHTML()}
      </header>

      <div class="scroll-y">
        <div class="page-wrap">
          <div class="two-col-section">
            <!-- Left Column: Real Workspace Shared Tools (Directly Bound to workspaceConnectors!) -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '团队共享工具开关（关闭后全员暂停同步）' : 'Team Shared Tool Controls'}</span>
              </div>

              <div class="setting-group">
                ${teamPipeDefs.map((tp) => `
                  <div class="setting-row">
                    <div class="sr-left">
                      <div style="margin-top:2px;">${renderToolMark(tp.appId, 'md')}</div>
                      <div style="min-width:0;">
                        <div class="sr-title">
                          <span>${esc(tp.title)}</span>
                          <span class="tag ${tp.enabled ? 'tag-green' : 'tag-amber'}" style="height:19px;font-size:10px;">${tp.enabled ? '已开启' : '已暂停'}</span>
                        </div>
                        <div class="sr-desc">${esc(tp.desc)}</div>
                      </div>
                    </div>
                    <button type="button" class="switch" data-gov-pipe="${tp.appId}" role="switch" aria-checked="${tp.enabled}"></button>
                  </div>
                `).join('')}
              </div>

              <div class="early-perk-box">
                <strong>${ICONS.lock} ${state.lang === 'zh' ? '成员个人工具不受管理员控制' : 'Personal Apps Stay Private'}</strong>
                <span>${state.lang === 'zh' ? '每位成员自己的 Claude、Gmail & 日历、Apple Notes 和 Cursor 完全由本人独立管理，管理员既看不到状态，也看不到任何内容。' : 'Personal apps (Claude, Gmail, Apple Notes, Cursor) are owned strictly by each member and invisible to Admins.'}</span>
              </div>

              <div class="apple-section-label" style="margin-top:2px;">
                <span>${state.lang === 'zh' ? '团队内容发送方式' : 'How Team Summaries Send'}</span>
              </div>
              <div class="apple-radio-group">
                <button type="button" class="apple-radio-row ${state.deliveryPolicy === 'auto-grace' ? 'is-selected' : ''}" data-del-policy="auto-grace">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '自动发送，5 分钟内随时改为私密（推荐）' : 'Auto-Send + 5m Private Undo (Recommended)'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '讨论结束自动更新到 Notion / Slack / HubSpot，5 分钟内任何参会人可从菜单栏撤回。' : 'Seamless auto-sync with a 5-minute Menu Bar private undo.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
                <button type="button" class="apple-radio-row ${state.deliveryPolicy === 'confirm-first' ? 'is-selected' : ''}" data-del-policy="confirm-first">
                  <div>
                    <div class="rr-title">${state.lang === 'zh' ? '弹窗确认后再发送' : 'Confirm on Banner Before Sending'}</div>
                    <div class="rr-desc">${state.lang === 'zh' ? '桌面右上角先弹出轻提醒，任一参会人点一下确认后才同步到团队工具。' : 'Awaits a single click on the macOS banner before syncing.'}</div>
                  </div>
                  <span class="rr-check">✓</span>
                </button>
              </div>
            </div>

            <!-- Right Column: 4 Hardware-Locked Privacy Guardrails -->
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div class="apple-section-label">
                <span>${state.lang === 'zh' ? '默认开启的隐私保护（不可关闭）' : 'Always-On Privacy Protections'}</span>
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
                    <span class="lock-pill">${ICONS.lock} ${state.lang === 'zh' ? '已保护' : 'Locked On'}</span>
                  </div>
                `).join('')}
              </div>

              <div class="early-perk-box">
                <strong>${state.lang === 'zh' ? 'Rutta Bar R1 团队方案（bar.rutta.io/product/r1）' : 'Rutta Bar R1 Team Plan'}</strong>
                <span>${state.lang === 'zh' ? '标准价 $79 / 台 + $12 / 人 / 月 · 早鸟赠 1 台 R1 + 首 3 月 6 折（$7.20/人/月）+ 18 个月质保' : 'Built for 3–15 person teams · $79/unit + $12/member/mo (Early Access: 1 free R1 + 40% off first 3 mo)'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-gov-pipe]', root).forEach((sw) => sw.addEventListener('click', () => {
      const appId = sw.dataset.govPipe;
      const next = !Boolean(state.workspaceConnectors[appId]);
      setAppConnected(appId, next, { forceWorkspace: true, silentBanner: true });
      renderAll();
      const label = connectorById(appId)?.name || appId;
      showToast(next ? `已为全员开启团队工具「${label}」` : `已为全员暂停团队工具「${label}」`);
    }));

    $$('[data-del-policy]', root).forEach((b) => b.addEventListener('click', () => {
      state.deliveryPolicy = b.dataset.delPolicy;
      renderAll();
      showToast(state.deliveryPolicy === 'confirm-first' ? '已切换为「确认后再发送」，成员端已实时更新' : '已切换为「自动发送 + 5 分钟可撤回」');
    }));
  }

  /* =====================================================================
   * V21: PHOTOREALISTIC FULL-CHROME ANIMATED REAL-APP DEMO STAGE (#playbook-preview-modal)
   * ===================================================================== */
  let lastPreviewArgs = null;

  function buildRealAppMockupHTML(appId, route) {
    const rtId = route?.id || '';
    const dots = '<div class="ld-dots"><i style="background:#FF5F57;"></i><i style="background:#FEBC2E;"></i><i style="background:#28C840;"></i></div>';

    if (appId === 'claude') {
      const isMcp = rtId === 'rt-claude-mcp';
      if (isMcp) {
        return {
          sceneTime: '15:18 · 随手新开一个普通对话，临时反查刚聊过的细节',
          spokenHTML: '不需要提前把所有聊天都塞进项目知识库——在 <span class="ld-hl">任意普通新对话</span> 里随口提问，Claude 现场向本机 <span class="ld-hl-amber">Rutta R1 扩展工具</span> 查出对应原话。',
          extracts: ['适用场景：临时跨项目反查，不占 Project 知识库容量', '触发方式：在任意新对话直接发问即可', '本机检索延迟：12 ms · 原始录音绝不上云'],
          relatedAssetId: 'asset-claude-pos',
          appMockHTML: `
            <div class="real-app-win real-claude">
              <div class="raw-titlebar">
                ${dots}
                <span>Claude — New Chat（普通对话 · 非固定项目）</span>
                <span class="raw-sync-pill"><i></i>本机实时反查 · 12 ms</span>
              </div>
              <div class="rc-shell-chat">
                <aside class="rc-sidebar">
                  <div class="rc-new-chat">+ New chat</div>
                  <div style="font-size:9.5px;color:#8E8A80;padding:4px 6px 2px;font-weight:600;">RECENTS</div>
                  <div class="rc-nav-item is-active">查 Acme 报价与排期</div>
                  <div class="rc-nav-item">Console Architecture</div>
                  <div class="rc-nav-item">15.7mm Acoustic Spec</div>
                  <div style="font-size:9.5px;color:#8E8A80;padding:8px 6px 2px;font-weight:600;">PROJECTS</div>
                  <div class="rc-nav-item">R1 Product Core</div>
                </aside>
                <main class="rc-chat">
                  <div class="rc-chat-head">
                    <strong style="color:#1F1E1B;">New Chat</strong>
                    <span style="font-size:10.5px;">Claude 3.7 Sonnet ▾</span>
                  </div>
                  <div class="rc-user-msg ld-anim-1">刚才和 Sam 聊给 Acme 报的早鸟价是多少来着？另外昨天白板拍板 Q4 上线改到哪天了？</div>
                  <div class="rc-ai-msg ld-anim-2">
                    <span style="width:20px;height:20px;flex-shrink:0;margin-top:1px;">${BRAND_SVGS.claude}</span>
                    <div style="min-width:0;flex:1;">
                      <div class="rc-tool-card">
                        <div class="rc-tool-head">
                          <span>已调用本机 Rutta R1 · 查到 2 条原话</span>
                          <span style="color:#15803D;font-family:var(--mono);font-size:10px;">12 ms</span>
                        </div>
                        <div class="rc-tool-hit"><strong>今天 11:15（工位旁）</strong>：10 台 R1 按 $79/台，首 3 个月 $7.20/人/月，0 预付</div>
                        <div class="rc-tool-hit"><strong>昨天 16:40（白板前）</strong>：等硬件小批压测，Q4 上线由 12 月 3 日顺延至 12 月 10 日</div>
                      </div>
                      <div class="ld-anim-3" style="line-height:1.6;">
                        根据你本机 R1 的两段沟通记录：<br>
                        • <strong>Acme 报价</strong>：10 台 R1 早鸟价 <strong>$79/台</strong> + 团队版首 3 月 <strong>$7.20/人/月</strong>；<br>
                        • <strong>Q4 上线日期</strong>：已从 12 月 3 日顺延至 <strong>12 月 10 日</strong>。
                      </div>
                    </div>
                  </div>
                  <div class="rc-composer ld-anim-3">
                    <span>继续追问任何历史讨论…</span>
                    <span style="display:inline-flex;align-items:center;gap:5px;color:#15803D;font-weight:600;"><i style="width:6px;height:6px;border-radius:50%;background:#22C55E;"></i>Rutta R1 工具已就绪</span>
                  </div>
                </main>
              </div>
            </div>
          `
        };
      }

      return {
        sceneTime: '10:15 灵感 ⌒ 14:20 与 Maya 桌边对齐（自动同步进项目知识库）',
        spokenHTML: '“R1 后台千万别做成重型会议软件，平时安静在后台待着，把刚聊完的结论直接同步进 <span class="ld-hl">Claude 项目知识库</span>，打开就能直接接着聊。”',
        extracts: ['适用场景：长期推进同一项目，免去反复交代前情', '写入位置：右侧 Project knowledge 自动融合更新', '隐私边界：绝不读取其他项目或私人对话'],
        relatedAssetId: 'asset-claude-pos',
        appMockHTML: `
          <div class="real-app-win real-claude">
            <div class="raw-titlebar">
              ${dots}
              <span>Claude — Projects / R1 Product Core</span>
              <span class="raw-sync-pill"><i></i>Project Knowledge 已同步</span>
            </div>
            <div class="rc-shell">
              <aside class="rc-sidebar">
                <div class="rc-new-chat">+ New chat</div>
                <div style="font-size:9.5px;color:#8E8A80;padding:4px 6px 2px;font-weight:600;">PROJECTS</div>
                <div class="rc-nav-item is-active">R1 Product Core</div>
                <div class="rc-nav-item">Q4 GTM Launch</div>
                <div style="font-size:9.5px;color:#8E8A80;padding:8px 6px 2px;font-weight:600;">RECENTS</div>
                <div class="rc-nav-item">Console Architecture</div>
                <div class="rc-nav-item">15.7mm Acoustic Spec</div>
              </aside>
              <main class="rc-chat">
                <div class="rc-chat-head">
                  <strong style="color:#1F1E1B;">R1 Product Core</strong>
                  <span style="font-size:10.5px;">Claude 3.7 Sonnet ▾</span>
                </div>
                <div class="rc-user-msg ld-anim-1">按刚才我和 Maya 聊的定位，帮我列出极简控制台的三层核心模块与官网首屏主张。</div>
                <div class="rc-ai-msg ld-anim-2">
                  <span style="width:20px;height:20px;flex-shrink:0;margin-top:1px;">${BRAND_SVGS.claude}</span>
                  <div style="min-width:0;flex:1;">
                    <div>已自动结合右侧知识库中 <strong>10:15 与 14:20</strong> 的最新共识（无需补充背景）：</div>
                    <div style="margin-top:5px;padding:8px 10px;border-radius:8px;background:#FFFFFF;box-shadow:inset 0 0 0 0.5px #E5E2D8;line-height:1.6;">
                      1. <strong>同步中心</strong>：随时一眼看清讨论同步到了哪些 App；<br>
                      2. <strong>讨论回顾</strong>：内容只留本机，相关讨论自动合并；<br>
                      3. <strong>物理隐私边界</strong>：机械静音橙标 + 管理员零窥探隔离。
                    </div>
                  </div>
                </div>
                <div class="rc-composer ld-anim-3">
                  <span>在 R1 Product Core 中继续讨论…</span>
                  <span style="color:#B85233;font-weight:600;">3 份项目知识已生效</span>
                </div>
              </main>
              <aside class="rc-kb-rail">
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:10.5px;font-weight:650;color:#3D3A34;">
                  <span>Project knowledge</span>
                  <span style="color:#8E8A80;font-weight:500;">32%</span>
                </div>
                <div style="height:3px;border-radius:99px;background:#E5E2D8;overflow:hidden;"><div style="width:32%;height:100%;background:#D97757;"></div></div>
                <div class="rc-kb-file">
                  <strong style="display:block;font-size:10.5px;">R1-Hardware-Spec.md</strong>
                  <span style="font-size:9.5px;color:#8E8A80;">18 KB · Yesterday</span>
                </div>
                <div class="rc-kb-file">
                  <strong style="display:block;font-size:10.5px;">Pricing-EarlyAccess.md</strong>
                  <span style="font-size:9.5px;color:#8E8A80;">6 KB · Dec 1</span>
                </div>
                <div class="rc-kb-file is-live ld-anim-2">
                  <strong style="display:block;font-size:10.5px;color:#B85233;">Rutta R1 · Live Memory</strong>
                  <span style="font-size:9.5px;color:#15803D;font-weight:600;">刚刚更新 14:32 · 10:15⌒14:20</span>
                </div>
              </aside>
            </div>
          </div>
        `
      };
    }

    if (appId === 'gmail') {
      const focusCal = rtId === 'rt-gcal-hold';
      if (focusCal) {
        return {
          sceneTime: '11:15 · 工位旁口头约下周对齐时间',
          spokenHTML: '“行，今晚发报价给 Acme 的 Sarah，顺手再约个 <span class="ld-hl">下周二下午三点</span>，拉上 <span class="ld-hl-amber">Alex</span> 一起过一下本地部署方案。”',
          extracts: ['先检查下周二已有日程，自动避开 14:00 冲突会议', '在 15:00 – 15:30 空档预占待确认日程', '自动填入参会人 Sarah 与 Alex，等你点击发送邀请'],
          relatedAssetId: 'asset-gmail-nudge',
          appMockHTML: `
            <div class="real-app-win real-gcal">
              <div class="raw-titlebar">
                ${dots}
                <span>Google Calendar — Primary Calendar</span>
                <span class="raw-sync-pill"><i></i>已避开冲突并预占</span>
              </div>
              <div class="rgc-bar">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="width:18px;height:18px;display:inline-block;">${BRAND_SVGS.gcal}</span>
                  <strong>Calendar</strong>
                  <span class="rgc-pill">Today</span>
                  <span style="font-weight:600;color:#202124;">December 2026</span>
                </div>
                <span class="rgc-pill">Week ▾</span>
              </div>
              <div class="rgc-grid-wrap">
                <div style="border-bottom:0.5px solid #DADCE0;"></div>
                <div class="rgc-col-head">MON<strong>7</strong></div>
                <div class="rgc-col-head is-target">TUE<strong>8</strong></div>
                <div class="rgc-col-head">WED<strong>9</strong></div>

                <div class="rgc-time-col">
                  <div class="rgc-time-cell">14:00</div>
                  <div class="rgc-time-cell">15:00</div>
                  <div class="rgc-time-cell">16:00</div>
                  <div class="rgc-time-cell">17:00</div>
                </div>
                <div class="rgc-day-col">
                  <div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div>
                  <div class="rgc-busy-ev"><strong>Design Review</strong><br>14:00 – 14:45</div>
                </div>
                <div class="rgc-day-col" style="background:#FAFCFF;">
                  <div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div>
                  <div class="rgc-busy-ev ld-anim-1"><strong>Product Weekly</strong><br>14:00 – 14:50 · 已有会议</div>
                  <div class="rgc-new-ev ld-anim-2">
                    <strong>Acme 本地部署复盘</strong><br>15:00 – 15:30 · 待确认
                  </div>
                </div>
                <div class="rgc-day-col">
                  <div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div>
                </div>

                <div class="rgc-popover ld-anim-3">
                  <div style="display:flex;align-items:center;justify-content:space-between;">
                    <strong style="font-size:12px;color:#202124;">Acme 本地部署复盘</strong>
                    <span style="font-size:9.5px;color:#047857;font-weight:600;">via Rutta R1</span>
                  </div>
                  <div style="color:#5F6368;">周二, 12 月 8 日 · 15:00 – 15:30</div>
                  <div style="color:#3C4043;">参会人：Sarah (Acme)、Alex、Leo</div>
                  <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:4px;border-top:0.5px solid #ECEFF1;">
                    <span style="padding:3px 9px;border-radius:6px;background:#1A73E8;color:#FFFFFF;font-weight:600;font-size:10px;">确认并发送邀请</span>
                  </div>
                </div>
              </div>
            </div>
          `
        };
      }

      return {
        sceneTime: '11:15 · 工位旁 45 秒站立对话（销售报价跟进）',
        spokenHTML: '“行，今晚我把 <span class="ld-hl-amber">10 台 R1 早鸟报价（$79/台 + 首 3 月 $7.20/人）</span> 发邮件给 Acme 的 <span class="ld-hl">Sarah</span>，别忘了写上 0 预付和 18 个月质保。”',
        extracts: ['匹配通讯录：sarah@acme-design.io', '按原话准确填入报价数字与早鸟条款', '严格仅存 Gmail 草稿箱，绝不代发邮件'],
        relatedAssetId: 'asset-gmail-nudge',
        appMockHTML: `
          <div class="real-app-win real-gmail">
            <div class="raw-titlebar">
              ${dots}
              <span>Gmail — Drafts（草稿箱）</span>
              <span class="raw-sync-pill"><i></i>仅存草稿 · 绝不自动发信</span>
            </div>
            <div class="rg-topbar">
              <span style="display:inline-flex;align-items:center;gap:6px;font-weight:680;font-size:12.5px;color:#444746;">
                <span style="width:18px;height:18px;display:inline-block;">${BRAND_SVGS.gmail}</span>Gmail
              </span>
              <div class="rg-search">${ICONS.search}<span>Search mail</span></div>
              <span style="margin-left:auto;width:22px;height:22px;border-radius:50%;background:#1E293B;color:#FFFFFF;font-size:9.5px;font-weight:700;display:grid;place-items:center;">LP</span>
            </div>
            <div class="rg-shell" style="grid-template-columns:118px minmax(0,1fr);">
              <aside class="rg-nav">
                <div class="rg-compose-btn">Compose</div>
                <div class="rg-nav-row"><span>Inbox</span><span>12</span></div>
                <div class="rg-nav-row"><span>Starred</span></div>
                <div class="rg-nav-row"><span>Sent</span></div>
                <div class="rg-nav-row is-draft ld-anim-1"><span>Drafts</span><span>1</span></div>
              </aside>
              <main class="rg-center">
                <div class="rg-inbox-bg">
                  <div class="rg-inbox-row"><strong>Sarah Chen (Acme)</strong><span>Re: R1 Local Audio Spec · 10:42</span></div>
                  <div class="rg-inbox-row"><strong>Maya Lin</strong><span>Q4 Roadmap update · 09:18</span></div>
                  <div class="rg-inbox-row"><strong>Linear</strong><span>[R1-108] Status updated · Mon</span></div>
                </div>
                <div class="rg-compose-win ld-anim-2" style="box-shadow:0 -2px 22px rgba(11,87,208,0.16), inset 0 0 0 1.2px #1A73E8;">
                  <div class="rg-cw-head">
                    <span>New Message · Draft</span>
                    <span style="font-size:10px;color:#047857;font-weight:600;">via Rutta R1</span>
                  </div>
                  <div class="rg-cw-line"><span style="width:42px;">To</span><span class="rg-chip">Sarah Chen &lt;sarah@acme-design.io&gt;</span></div>
                  <div class="rg-cw-line"><span style="width:42px;">Subject</span><strong style="color:#202124;">Updated Rutta Bar R1 Early-Access Quote (10 units)</strong></div>
                  <div class="rg-cw-body">
                    Hi Sarah,<br>
                    Following up on our chat — here is the early-access quote for Acme:<br>
                    • <strong>10× Rutta Bar R1</strong> at <strong>$79/unit</strong> (1 complimentary unit included)<br>
                    • Team plan at <strong>$7.20/member/mo</strong> for first 3 months ($0 upfront, 18-mo warranty)
                  </div>
                  <div class="rg-cw-foot">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span class="rg-send-pill">Send ▾</span>
                      <span style="font-size:10px;color:#5F6368;letter-spacing:3px;">B I U</span>
                    </div>
                    <span style="font-size:10px;color:#047857;font-weight:600;">停在草稿箱，等你亲自核对发送</span>
                  </div>
                </div>
              </main>
            </div>
          </div>
        `
      };
    }

    if (appId === 'notion') {
      const isTasks = rtId === 'rt-notion-tasks';
      const isWiki = rtId === 'rt-notion-wiki';
      const isVoc = rtId && rtId.startsWith('rt-custom');
      const pageName = isVoc ? '用户原声库 VoC' : isTasks ? 'Tasks' : isWiki ? 'Wiki · 产品定位与决策' : 'Q4 Roadmap';

      const mainBodyHTML = isWiki ? `
        <div class="rn-page-title ld-anim-1"><span>Wiki · 产品定位与决策</span></div>
        <div style="font-size:11.5px;color:#787774;border-bottom:1px solid #EFEFED;padding-bottom:8px;">Northstar Product OS · Last synced via Rutta R1 · 14:32</div>
        <div style="font-size:11.5px;color:#5F5E5B;line-height:1.6;">
          <strong style="color:#37352F;display:block;margin-bottom:3px;">历史背景</strong>
          早期版本尝试将控制台设计为独立会议纪要工具，团队反馈打开成本高，更希望信息直接进入日常工作软件。
        </div>
        <div class="rn-wiki-callout ld-anim-2">
          <span class="rn-callout-ico" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#37352F" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2.5h5.6L13 5.9V13.5H4V2.5z"/><path d="M9.4 2.5V6H13"/><path d="M6.2 8.6h4.6M6.2 11h3.2"/></svg>
          </span>
          <div class="rn-callout-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="color:#37352F;font-size:12px;">2026-12-03 拍板结论 · 定位升级</strong>
              <span class="rn-prop-pill rn-pill-green">Rutta R1 · 14:20</span>
            </div>
            <div style="color:#37352F;">R1 后台明确保持轻量化：原始录音只留本机，聊完自动把结论同步进 Claude / Notion / Gmail / HubSpot。</div>
            <div style="font-size:10.5px;color:#787774;display:inline-flex;align-items:center;gap:5px;">
              <span>溯源锚点 · 10:15 灵感片段 + 14:20 桌边对齐（Maya Lin, Leo Park）</span>
            </div>
          </div>
        </div>
        <div class="rn-toast ld-anim-3"><i style="width:6px;height:6px;border-radius:50%;background:#34C759;display:inline-block;"></i>已追加结论卡片至 Wiki 文档</div>
      ` : `
        <div class="rn-page-title ld-anim-1"><span>${esc(pageName)}</span></div>
        <div class="rn-toolbar ld-anim-1">
          <div class="rn-views">
            <span class="rn-view-tab is-active">Table</span>
            <span class="rn-view-tab">Board</span>
            <span class="rn-view-tab">Timeline</span>
          </div>
          <div class="rn-tools-right">
            <span>Filter</span><span>Sort</span><span class="rn-new-btn">New ▾</span>
          </div>
        </div>
        <table class="rn-db-table ld-anim-2">
          <thead>
            <tr>
              <th>Aa ${isVoc ? 'Feedback' : 'Name'}</th>
              <th>${isVoc ? 'Priority' : 'Target Date'}</th>
              <th>Status</th>
              <th>Assignee</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="color:#787774;">Mac 本地声纹 0.86 门禁压测</td>
              <td style="color:#787774;">Nov 28</td>
              <td><span class="rn-prop-pill rn-pill-blue">Done</span></td>
              <td style="color:#787774;">Sam</td>
            </tr>
            <tr>
              <td style="color:#787774;">USB-C 合盖低功耗待机验证</td>
              <td style="color:#787774;">Dec 1</td>
              <td><span class="rn-prop-pill rn-pill-blue">Done</span></td>
              <td style="color:#787774;">Leo</td>
            </tr>
            <tr class="rn-row-live ld-anim-3">
              <td><strong>${isVoc ? 'Acme：IT 顾虑云端录音外泄，要求原声留本机' : isTasks ? '补齐 4 色 R1 官方 3D 机身实图' : 'R1 Firmware Launch'}</strong></td>
              <td>${isVoc ? '<span class="rn-prop-pill rn-pill-red">P0 High</span>' : isTasks ? '<strong>Dec 5</strong>' : '<s style="color:#9B9A97;">Dec 3</s> → <span class="rn-prop-pill rn-pill-green">Dec 10</span>'}</td>
              <td><span class="rn-prop-pill ${isVoc ? 'rn-pill-amber' : isTasks ? 'rn-pill-amber' : 'rn-pill-green'}">${isVoc ? 'In Triage' : isTasks ? 'To Do' : 'Rescheduled'}</span></td>
              <td><strong>${isVoc ? 'Maya' : isTasks ? 'Leo' : 'Maya, Leo'}</strong></td>
            </tr>
          </tbody>
        </table>
        <div class="rn-toast ld-anim-3">
          ${isTasks ? 'Rutta R1 已在 Tasks 待办库新建 1 条任务' : isVoc ? 'Rutta R1 已写入用户原声库 VoC · 标定 P0' : 'Rutta R1 已原地更新原排期日期（0 重复行）'}
        </div>
      `;

      return {
        sceneTime: isTasks ? '14:20 · 桌边产品评审分工' : isWiki ? '14:20 · 定位讨论拍板结论' : '昨天 16:40 · 白板前 2 分钟口头改期',
        spokenHTML: isTasks
          ? '“这周把 <span class="ld-hl">4 色阳极铝 R1 官方 3D 实图</span> 补齐到控制台，<span class="ld-hl-amber">Leo 负责</span>，<span class="ld-hl">周五前</span> 落库。”'
          : isWiki
            ? '“R1 后台保持轻量，<span class="ld-hl">平时不用打开，聊完自动同步到常用工具</span>，结论直接记进团队 Wiki。”'
            : '“等硬件小批压测结果吧，<span class="ld-hl">R1 Firmware Launch</span> 上线从 <span class="ld-hl-amber">12 月 3 号顺延到 12 月 10 号</span>，直接改原排期表，不要新建重复任务。”',
        extracts: isTasks
          ? ['自动在 Tasks 待办库新建任务行', '自动填好负责人（Leo）与截止日（Dec 5）', '不触碰未授权的个人页面']
          : isWiki
            ? ['向团队决策文档追加结构化结论块', '自动附带 24h 时间轴原声溯源', '权限边界：绝不删除任何历史内容']
            : ['先检索原项目行：R1 Firmware Launch', '原地更新上线日期：Dec 3 → Dec 10', '绝不新建重复的垃圾待办项'],
        relatedAssetId: isTasks || isWiki ? 'asset-claude-pos' : 'asset-notion-shift',
        appMockHTML: `
          <div class="real-app-win real-notion">
            <div class="raw-titlebar">
              ${dots}
              <span>Notion — Northstar / ${esc(pageName)}</span>
              <span class="raw-sync-pill"><i></i>已按表头同步</span>
            </div>
            <div class="rn-shell">
              <aside class="rn-sidebar">
                <div class="rn-ws"><span class="rn-ws-badge">N</span><span>Northstar</span></div>
                <div class="rn-nav-item">Search</div>
                <div class="rn-nav-item">Inbox</div>
                <div class="rn-nav-sec">Teamspaces</div>
                <div class="rn-nav-item ${isTasks ? 'is-active' : ''}">Tasks</div>
                <div class="rn-nav-item ${!isTasks && !isWiki && !isVoc ? 'is-active' : ''}">Q4 Roadmap</div>
                <div class="rn-nav-item ${isWiki ? 'is-active' : ''}">Wiki · 产品决策</div>
                <div class="rn-nav-item ${isVoc ? 'is-active' : ''}">用户原声库 VoC</div>
              </aside>
              <main class="rn-main">
                <div class="rn-crumb">
                  <span>Northstar / Teamspaces / <strong style="color:#37352F;">${esc(pageName)}</strong></span>
                  <span>Share · •••</span>
                </div>
                ${mainBodyHTML}
              </main>
            </div>
          </div>
        `
      };
    }

    if (appId === 'slack') {
      const isDeals = rtId === 'rt-slack-deals';
      return {
        sceneTime: isDeals ? '15:04 · 挂断 Acme 客户电话后 3 分钟桌边复盘' : '昨天 16:40 · 办公室白板前 2 分钟口头改期',
        spokenHTML: isDeals
          ? '“刚电话里客户没直说，其实 Acme 根本不是嫌贵，真正卡点是 <span class="ld-hl-amber">IT 安全部怕云端录音外泄</span>。今晚先发 <span class="ld-hl">本地安全白皮书</span>，让作战频道里大家都同步一下。”'
          : '“等硬件小批压测结果吧，<span class="ld-hl">Q4 上线从 12 月 3 号顺延到 12 月 10 号</span>，别忘了顺手在 <span class="ld-hl-amber">#product</span> 告诉远程的 Chloe，免得大家信息差。”',
        extracts: isDeals
          ? ['即时同步至 Slack #deals-war-room 商机频道', '只发 3 行核心卡点与支援动作，不刷屏', '自动附带 HubSpot 商机卡片链接']
          : ['办公室口头改期自动通知远程同事', '发送至 #product 公开频道，绝不 @channel 打扰', '附带 Notion Q4 排期表联动链接'],
        relatedAssetId: isDeals ? 'asset-hubspot-debrief' : 'asset-notion-shift',
        appMockHTML: `
          <div class="real-app-win real-slack">
            <div class="raw-titlebar">
              ${dots}
              <span>Slack — Northstar / ${isDeals ? '#deals-war-room' : '#product'}</span>
              <span style="font-size:10px;color:#6EE7B7;font-weight:600;">已同步 · 不 @channel</span>
            </div>
            <div class="rsl-shell">
              <aside class="rsl-sidebar">
                <div class="rsl-ws">Northstar ▾</div>
                <div class="rsl-sec">CHANNELS</div>
                <div class="rsl-ch ${!isDeals ? 'is-active' : ''}"><span>#</span><span>product</span></div>
                <div class="rsl-ch ${isDeals ? 'is-active' : ''}"><span>#</span><span>deals-war-room</span></div>
                <div class="rsl-ch"><span>#</span><span>engineering-r1</span></div>
                <div class="rsl-sec">DIRECT MESSAGES</div>
                <div class="rsl-ch"><span>●</span><span>Maya Lin</span></div>
                <div class="rsl-ch"><span>●</span><span>Chloe Wu (Remote)</span></div>
              </aside>
              <main class="rsl-main">
                <div class="rsl-head">
                  <strong># ${isDeals ? 'deals-war-room' : 'product'}</strong>
                  <span style="font-size:10.5px;color:#6B7280;">6 members</span>
                </div>
                <div class="rsl-feed">
                  <div class="rsl-msg ld-anim-1">
                    <span class="rsl-av" style="background:#D97706;">CW</span>
                    <div>
                      <div><strong>Chloe Wu</strong> <span style="font-size:10px;color:#6B7280;">${isDeals ? '14:50' : '16:15'}</span></div>
                      <div style="color:#374151;margin-top:2px;">${isDeals ? '刚跟 Acme 约完 Zoom，等你们复盘完说一声卡点是什么～' : '远程在家写发布推文，Q4 上线还是 12 月 3 号不变吧？'}</div>
                    </div>
                  </div>
                  <div class="rsl-msg ld-anim-2">
                    ${renderToolMark('slack', 'md')}
                    <div style="min-width:0;flex:1;">
                      <div><strong>Rutta R1</strong> <span style="font-size:9.5px;padding:1px 5px;border-radius:4px;background:#EEF2F6;color:#475569;font-weight:600;">APP</span> <span style="font-size:10px;color:#6B7280;">${isDeals ? '15:08' : '16:42'}</span></div>
                      <div class="rsl-card" style="${isDeals ? 'border-left-color:#FF7A59;' : ''}">
                        <strong style="display:block;margin-bottom:2px;">${isDeals ? 'Acme Corp 商机卡点更新（10× R1）' : '办公室白板改期同步：R1 Firmware Launch'}</strong>
                        ${isDeals
                          ? '• <strong>真实顾虑</strong>：并非价格问题，IT 要求原声 100% 留存本机 Mac<br>• <strong>下一步</strong>：今晚发本地安全白皮书，周四 15m 演示 · <span style="color:#1164A3;">查看 HubSpot ↗</span>'
                          : '• <strong>上线日期变更</strong>：12 月 3 日 → <strong>12 月 10 日</strong>（等硬件小批压测）<br>• <strong>已联动更新</strong>：Notion Q4 排期表 & Linear RUT-48 · <span style="color:#1164A3;">查看 Notion ↗</span>'}
                      </div>
                      <div class="rsl-reacts ld-anim-3">
                        <span class="rsl-react">👀 2</span>
                        <span class="rsl-react">👍 3</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="rsl-composer">
                  <span>Message #${isDeals ? 'deals-war-room' : 'product'}</span>
                  <span>⌘↵</span>
                </div>
              </main>
            </div>
          </div>
        `
      };
    }

    if (appId === 'hubspot') {
      const focusNext = rtId === 'rt-hs-nextstep';
      return {
        sceneTime: '15:04 · 挂断 Acme 客户 Zoom 后 3 分钟桌边真话复盘',
        spokenHTML: '“刚电话里客户没直说，其实 Acme 根本不是嫌 $79 贵，真正卡点是 <span class="ld-hl-amber">IT 安全部担忧云端录音外泄</span>。我们 <span class="ld-hl">今晚发本地安全白皮书，周四再演示 15 分钟</span>。”',
        extracts: focusNext
          ? ['精准识别下一步推进动作并刷新 Next Step 字段', '合同金额 $2,950 严格只读锁定，绝不改动', '省去销售会后手动翻 CRM 填字段']
          : ['Zoom 挂断后，24h R1 自动接住桌边真实复盘', '按客户名自动匹配商机：Acme Corp (10 units)', '直接写入 Notes 时间线备注，不遗漏真实卡点'],
        relatedAssetId: 'asset-hubspot-debrief',
        appMockHTML: `
          <div class="real-app-win real-hubspot">
            <div class="raw-titlebar">
              ${dots}
              <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:15px;height:15px;display:inline-block;">${BRAND_SVGS.hubspot}</span>HubSpot CRM · Deals / Acme Corp</span>
              <span style="font-size:10px;color:#FF9F87;font-weight:600;">Synced 15:08</span>
            </div>
            <div class="rh-shell">
              <aside class="rh-left" style="${focusNext ? 'box-shadow:inset -2px 0 0 #10B981;background:#FBFEFC;' : ''}">
                <div>
                  <strong style="font-size:13px;color:#33475B;display:block;">Acme Corp — 10× R1</strong>
                  <span style="font-size:10.5px;color:#7C98B6;">Early Access Pipeline</span>
                </div>
                <div class="rh-prop"><small>STAGE</small><strong>Security Review</strong></div>
                <div class="rh-prop">
                  <small>AMOUNT (只读保护)</small>
                  <strong>$2,950 · 锁定不改</strong>
                </div>
                <div class="rh-prop is-updated ld-anim-2">
                  <small style="color:#047857;">NEXT STEP · 已更新</small>
                  ${focusNext ? `<span style="font-size:10px;color:#6B7280;text-decoration:line-through;">等待客户回复早鸟报价</span>` : ''}
                  <strong style="color:#065F46;line-height:1.45;">今晚发本地安全架构白皮书，周四 15m 技术验证</strong>
                </div>
              </aside>
              <main class="rh-right">
                <div class="rh-tabs">
                  <span>Overview</span><span>Activities</span><span class="rh-tab is-active">Notes</span><span>Emails</span>
                </div>
                <div class="rh-note-card ld-anim-1" style="${focusNext ? 'opacity:0.84;' : 'box-shadow:0 4px 16px rgba(255,122,89,0.16), inset 0 0 0 1.2px #FF7A59;'}">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;">
                    <span style="font-size:10px;font-weight:700;color:#FF7A59;">NOTE · VIA RUTTA R1</span>
                    <span style="font-size:10px;color:#7C98B6;">Today 15:08</span>
                  </div>
                  <div><strong>真实卡点：</strong>并非价格顾虑，IT InfoSec 要求原始录音 100% 留存本机 Mac，禁止上传云端。</div>
                  <div style="margin-top:4px;"><strong>推进动作：</strong>Sam 今晚发出本地存储白皮书，预约周四 15m 实机演示。</div>
                </div>
                <div style="padding:9px 11px;border-radius:8px;background:#FFFFFF;box-shadow:inset 0 0 0 0.5px #CBD6E2;font-size:11px;color:#516F90;line-height:1.5;" class="ld-anim-3">
                  <strong style="color:#33475B;display:block;margin-bottom:2px;">上一条记录 · Today 14:30</strong>
                  Zoom 通话结束（客户口头表示需要内部再评估一下，未提及核心顾虑）。
                </div>
              </main>
            </div>
          </div>
        `
      };
    }

    if (appId === 'apple') {
      const focusNotes = rtId === 'rt-apple-note';
      return {
        sceneTime: '09:42 · 独自在工位对着 Mac 随口自言自语',
        spokenHTML: '“对了，<span class="ld-hl-amber">今天下午五点前</span> 一定记得把 <span class="ld-hl">rutta.io 域名续费了</span>；另外 <span class="ld-hl">弱网重传退避间隔改 15 秒</span> 应该能省电 20%，先记下来。”',
        extracts: ['100% 在本机 Mac 本地拆分（0 ms · 零云端）', '带时间动作 → macOS Reminders 定时提醒', '技术灵感 → Apple Notes 24h 灵感箱'],
        relatedAssetId: 'asset-private-solo',
        appMockHTML: `
          <div class="real-app-win real-apple">
            <div class="raw-titlebar">
              ${dots}
              <span>macOS 原生联动 · Reminders & Notes</span>
              <span class="raw-sync-pill"><i></i>0 ms 仅本机</span>
            </div>
            <div class="ra-split">
              <div class="ra-win ld-anim-1" style="${!focusNotes ? 'box-shadow:0 6px 20px rgba(255,149,0,0.16), inset 0 0 0 1px rgba(255,149,0,0.45);' : 'opacity:0.78;'}">
                <div class="ra-win-top"><span>Reminders</span><span style="color:#FF9500;">今日行动</span></div>
                <div class="ra-rem-tiles">
                  <div class="ra-rem-tile"><span>今天</span><strong>1</strong></div>
                  <div class="ra-rem-tile"><span>计划</span><strong>3</strong></div>
                </div>
                <div class="ra-rem-body">
                  <div style="font-size:15px;font-weight:720;color:#FF9500;">今日行动</div>
                  <div class="ra-rem-item ld-anim-2">
                    <span class="ra-radio"></span>
                    <div>
                      <strong style="display:block;font-size:12px;color:#1C1C1E;">续费 rutta.io 域名</strong>
                      <span style="font-size:10.5px;color:#FF3B30;font-weight:600;">今天 17:00 · 定时提醒</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="ra-win ld-anim-2" style="${focusNotes ? 'box-shadow:0 6px 20px rgba(234,179,8,0.20), inset 0 0 0 1px rgba(234,179,8,0.55);' : 'opacity:0.78;'}">
                <div class="ra-win-top"><span>Notes</span><span style="color:#B45309;">24h 灵感箱</span></div>
                <div class="ra-note-canvas">
                  <div style="font-size:10px;color:#A1A1AA;text-align:center;">今天 09:42 · via Rutta R1</div>
                  <strong style="font-size:13px;color:#1C1C1E;">弱网固件省电优化</strong>
                  <div style="font-size:11.5px;line-height:1.6;color:#3F3A2D;" class="ld-anim-3">
                    将弱网重传退避间隔调整为 <strong>15 秒</strong>，预计合盖待机功耗可再降低约 <strong>20%</strong>。
                  </div>
                  <div style="margin-top:auto;padding-top:8px;border-top:0.5px solid #F3E8C8;font-size:10px;color:#047857;display:flex;align-items:center;gap:4px;">
                    ${ICONS.lock}<span>仅存本机 · 管理员与团队不可见</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `
      };
    }

    // Cursor IDE & Linear Full Chrome
    const focusLinear = rtId === 'rt-linear-sync';
    return {
      sceneTime: '周一 16:20 · 工位旁讨论双孔键盘声抑噪验证结果',
      spokenHTML: '“<span class="ld-hl">15.7mm 双孔基线</span> 的键盘声门禁阈值调到 <span class="ld-hl">0.86</span> 后误触发已归零，<span class="ld-hl-amber">Linear R1-108</span> 可以直接结单，参数同步给 Cursor 写下一版固件。”',
      extracts: ['在 Cursor 写代码时直接引用 @rutta-r1 评审结论', '自动匹配并将 Linear R1-108 状态改为 Done', '严格不读取或上传任何本地源代码仓库'],
      relatedAssetId: 'asset-acoustics',
      appMockHTML: `
        <div class="real-app-win real-cursor">
          <div class="raw-titlebar">
            ${dots}
            <span>Cursor Composer + Linear Sprint R1</span>
            <span style="font-size:10px;color:#7EF2FC;font-family:var(--mono);">12 ms local</span>
          </div>
          <div class="rcu-stack">
            <div class="rcu-ide-pane ld-anim-1" style="${!focusLinear ? 'border-color:rgba(103,223,233,0.55);' : 'opacity:0.75;'}">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:11px;font-weight:620;color:#F8FAFC;">Cursor · Composer</span>
                <span class="rcu-mcp-tag">@rutta-r1 · 16:20 声学评审结论</span>
              </div>
              <div class="rcu-code ld-anim-2">
                <span style="color:#64748B;">// 引用自本机 R1 评审摘要（零源码上传）</span><br>
                const DUAL_MIC_BASELINE_MM = <span style="color:#7EF2FC;">15.7</span>;<br>
                const KEYBOARD_GATE_THRESHOLD = <span style="color:#6EE7B7;">0.86</span>; <span style="color:#64748B;">// 误触发 0%</span>
              </div>
            </div>
            <div class="rcu-linear-pane ld-anim-2" style="${focusLinear ? 'border-color:rgba(129,140,248,0.8);box-shadow:0 0 20px rgba(94,106,210,0.24);' : 'opacity:0.75;'}">
              <div style="display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#A5B4FC;">
                <span>Northstar / Sprint R1 / <strong>R1-108</strong></span>
                <span>Updated via Rutta R1</span>
              </div>
              <div class="rcu-lin-row ld-anim-3">
                <div>
                  <strong style="font-size:12px;color:#FFFFFF;">R1-108 · 双孔键盘声抑制阈值调优</strong>
                  <div style="font-size:10.5px;color:#94A3B8;margin-top:2px;">已附 16:20 实测数据摘要：阈值 0.86 误触发率 0%</div>
                </div>
                <span class="rn-prop-pill rn-pill-green">In Progress → Done</span>
              </div>
            </div>
          </div>
        </div>
      `
    };
  }

  function openWorkflowLivePreview(appId, routeId = null) {
    const modal = $('#playbook-preview-modal');
    if (!modal) return;
    state.guideDemoWatched = true;
    const conn = connectorById(appId);
    const routes = (state.appRoutes && state.appRoutes[appId]) || [];
    const route = (routeId && routes.find((r) => r.id === routeId)) || routes[0] || null;
    lastPreviewArgs = { appId, routeId: route?.id || null };
    const isConn = Boolean(conn?.connected);
    const spec = buildRealAppMockupHTML(appId, route);
    const relatedAsset = visibleAssetsForCurrentUser().find((a) => a.id === spec.relatedAssetId);
    const displayName = appId === 'gmail' ? 'Gmail & Google Calendar' : (conn?.name || appId);

    const routeFeature = route ? (route.feature || pick(route.name)) : '';
    const selfNamed = /^(Gmail|Google Calendar|Reminders|Notes|Cursor|Linear|#)/.test(routeFeature);
    const iconId = route?.id === 'rt-gcal-hold' ? 'gcal' : route?.id === 'rt-linear-sync' ? 'linear' : appId;
    $('#pbp-app-icon').innerHTML = renderToolMark(iconId, 'lg');
    $('#pbp-title').textContent = routeFeature ? (selfNamed ? routeFeature : `${displayName} · ${routeFeature}`) : displayName;
    $('#pbp-sub').textContent = spec.sceneTime;

    const tabsEl = $('#pbp-route-tabs');
    if (tabsEl) {
      if (routes.length > 1) {
        tabsEl.hidden = false;
        tabsEl.innerHTML = routes.map((r) => `
          <button type="button" class="ld-route-tab ${r.id === route?.id ? 'is-active' : ''}" data-switch-demo-rt="${r.id}">${esc(r.feature || pick(r.name))}</button>
        `).join('');
        $$('[data-switch-demo-rt]', tabsEl).forEach((btn) => btn.addEventListener('click', () => {
          openWorkflowLivePreview(appId, btn.dataset.switchDemoRt);
        }));
      } else {
        tabsEl.hidden = true;
        tabsEl.innerHTML = '';
      }
    }

    const isRecallMode = appId === 'claude' && route?.id === 'rt-claude-mcp';
    const step1Txt = isRecallMode ? '任意新对话随口提问' : 'R1 现场语音捕获';
    const step2Txt = isRecallMode ? '12 ms 检索本机原话' : '语义解析与字段映射';
    const step3Txt = isRecallMode ? 'Claude 结合原话作答' : `实时写入 ${route?.id === 'rt-gcal-hold' ? 'Google Calendar' : displayName}`;
    const waveDelays = [0, 0.12, 0.28, 0.08, 0.36, 0.18, 0.42, 0.05, 0.24, 0.38, 0.14, 0.30, 0.06, 0.22, 0.34, 0.10];
    $('#pbp-body').innerHTML = `
      <div class="ld-timeline-bar">
        <div class="ld-phase ld-phase-1">
          <div class="ld-phase-label"><code>01</code><span>${esc(step1Txt)}</span></div>
          <div class="ld-phase-track"><div class="ld-phase-fill"></div></div>
        </div>
        <div class="ld-phase ld-phase-2">
          <div class="ld-phase-label"><code>02</code><span>${esc(step2Txt)}</span></div>
          <div class="ld-phase-track"><div class="ld-phase-fill"></div></div>
        </div>
        <div class="ld-phase ld-phase-3">
          <div class="ld-phase-label"><code>03</code><span>${esc(step3Txt)}</span></div>
          <div class="ld-phase-track"><div class="ld-phase-fill"></div></div>
        </div>
      </div>

      <div class="ld-stage">
        <div class="ld-source-panel">
          <div class="ld-r1-pill"><span class="led-dot is-ready"></span><span>${isRecallMode ? '本机讨论回顾 · 实时检索' : 'Rutta Bar R1 · 实时记录'}</span></div>
          <div class="ld-wave" aria-hidden="true">
            ${waveDelays.map((d) => `<span style="animation-delay:${d}s;"></span>`).join('')}
          </div>
          <div style="font-size:10.5px;color:rgba(255,255,255,0.52);letter-spacing:0.02em;">${isRecallMode ? '如何与项目知识库互补' : '工作现场原话'}</div>
          <div class="ld-quote-card">${spec.spokenHTML}</div>
          <div class="ld-extract-list">
            ${spec.extracts.map((ex) => `<div class="ld-extract-item"><i></i><span>${esc(ex)}</span></div>`).join('')}
          </div>
        </div>

        <div class="ld-bridge" aria-hidden="true">
          <div class="ld-bridge-line"><span class="ld-bridge-packet"></span></div>
        </div>

        ${spec.appMockHTML}
      </div>
    `;

    const canAuthPreview = canManageAppAuth(appId);
    const hwBlockedPreview = isAppHardwareBlocked(appId);
    $('#pbp-actions').innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;margin-right:auto;font-size:12px;color:${isConn ? '#1B7F37' : '#B25E00'};">
        ${isConn ? ICONS.shield : ICONS.lock}
        <span>${isConn
          ? `${esc(displayName)} 已连接 · ${esc(conn?.trustBrief || '最小权限安全运行')}`
          : hwBlockedPreview
            ? '仅声纹参与：管理员配发个人 R1 后即可开启本机写入'
            : isTeamApp(appId) && !isAdmin()
              ? '该团队共享工具已由管理员暂停'
              : `需先连接 ${esc(displayName)}，连好后自动解锁全部工作流`}</span>
      </div>
      ${relatedAsset ? `<button type="button" class="btn btn-default" id="btn-pbp-real-record">查看 24h 时间轴原声 →</button>` : ''}
      ${isConn
        ? `<button type="button" class="btn btn-primary" id="btn-pbp-toggle-enable">${route?.enabled ? '已完成预览' : '立即开启此工作流'}</button>`
        : canAuthPreview
          ? `<button type="button" class="btn btn-primary" id="btn-pbp-connect-unlock">连接 ${esc(appId === 'gmail' ? 'Gmail & 日历' : displayName)} 并启用</button>`
          : `<button type="button" class="btn btn-default" id="btn-pbp-toggle-enable">关闭预览</button>`}
    `;

    $('#btn-pbp-real-record')?.addEventListener('click', () => {
      modal.hidden = true;
      if (state.onboardingOpen) {
        state.onboardingOpen = false;
        const obOverlay = $('#onboarding-overlay');
        if (obOverlay) obOverlay.hidden = true;
      }
      state.selectedAssetId = relatedAsset.id;
      state.timelineDay = relatedAsset.timelineDay || 'today';
      state.activeTab = 'assets';
      renderAll();
    });

    $('#btn-pbp-toggle-enable')?.addEventListener('click', () => {
      if (isConn && route && !route.enabled) {
        toggleRoute(appId, route.id);
        renderAll();
        showToast(`已开启「${route.feature || pick(route.name)}」`);
      } else if (state.activeTab === 'hub') {
        renderView();
      }
      modal.hidden = true;
      if (state.onboardingOpen) renderOnboarding();
    });

    $('#btn-pbp-connect-unlock')?.addEventListener('click', () => {
      modal.hidden = true;
      setAppConnected(appId, true, { silentBanner: true });
      state.justConnectedApps = [appId];
      renderAll();
      showToast(`已连接 ${displayName}，内置工作流已解锁`);
      setTimeout(() => {
        state.justConnectedApps = (state.justConnectedApps || []).filter((x) => x !== appId);
        if (state.activeTab === 'apps') renderView();
      }, 2800);
    });

    modal.hidden = false;
  }

  /* =====================================================================
   * V26: FIRST-PLUG 3-STEP VALUE-FIRST NEW USER ONBOARDING (#onboarding-overlay)
   * Step 1: 3s Local Voiceprint -> Step 2: See How R1 Works (Value First!) -> Step 3: Pick Apps (or Local-Only)
   * ===================================================================== */
  let obVoiceTimer = null;

  function closeOnboarding(mode = 'finish') {
    if (obVoiceTimer) { clearTimeout(obVoiceTimer); obVoiceTimer = null; }
    state.onboardingOpen = false;
    state.obConnecting = false;
    const overlay = $('#onboarding-overlay');
    if (overlay) overlay.hidden = true;

    if (mode === 'skip') {
      const defaults = window.createInitialRuttaState().userProfiles[state.currentAccountId];
      if (defaults) {
        state.userProfiles[state.currentAccountId] = JSON.parse(JSON.stringify(defaults));
        state.userProfiles[state.currentAccountId].obVoiceState = state.obVoiceState;
        state.userProfiles[state.currentAccountId].guideDemoWatched = state.guideDemoWatched;
      }
      hydrateProfileToState();
      state.activeTab = 'hub';
      renderAll();
      return;
    }

    if (mode === 'local-only') {
      const pool = getUserAppPool();
      pool.forEach((id) => setAppConnected(id, false, { silentBanner: true }));
      saveStateToProfile();
      state.activeTab = 'assets';
      state.timelineDay = 'today';
      renderAll();
      showToast(state.lang === 'zh'
        ? '已开启纯本机模式：原声仅保存在你的 Mac 24h 时间轴，随时可在「App 与工作流」按需连接'
        : 'Local-only mode active — voice stays on your Mac 24h Timeline; connect apps anytime');
      return;
    }

    saveStateToProfile();
    const activeNodes = getUserAppPool().filter((id) => getActiveRouteCount(id) > 0);
    if (activeNodes.length > 0 && !activeNodes.includes(state.selectedHubApp)) {
      state.selectedHubApp = activeNodes[0];
      saveStateToProfile();
    }
    state.activeTab = 'hub';
    renderAll();
    showToast(state.lang === 'zh'
      ? '开箱完成！平时合上窗口正常办公即可，R1 会在后台 24h 静默整理同步'
      : 'All set! Close this window and work normally — R1 runs quietly 24/7');
  }

  function renderOnboarding() {
    const overlay = $('#onboarding-overlay');
    if (!overlay) return;
    if (!state.onboardingOpen) {
      overlay.hidden = true;
      return;
    }
    overlay.hidden = false;

    const me = signedInMember();
    const dev = myDevice();
    const step = state.onboardingStep || 1;
    const pool = getUserAppPool();

    if (!Array.isArray(state.obSelectedApps)) state.obSelectedApps = ['claude', 'notion', 'gmail', 'apple'];
    state.obSelectedApps = state.obSelectedApps.filter((id, idx, arr) => pool.includes(id) && !isAppHardwareBlocked(id) && arr.indexOf(id) === idx);

    const stepPill = $('#ob-step-pill');
    if (stepPill) stepPill.textContent = `第 ${step} / 3 步`;

    const stepper = $('#ob-stepper');
    if (stepper) {
      const stepsMeta = [
        { n: 1, label: '录 3 秒声纹', done: step > 1 || state.obVoiceState === 'done' },
        { n: 2, label: '看 R1 怎么干活', done: step > 2 || Boolean(state.obDemoPlayed) },
        { n: 3, label: '选要送去的 App', done: false }
      ];
      stepper.innerHTML = stepsMeta.map((s) => `
        <button type="button" class="ob-step-node ${step === s.n ? 'is-active' : s.done ? 'is-done' : ''}" data-ob-jump="${s.n}">
          <i>${s.done && step !== s.n ? '✓' : s.n}</i>
          <span>${esc(s.label)}</span>
        </button>
      `).join('');
      $$('[data-ob-jump]', stepper).forEach((b) => b.addEventListener('click', () => {
        const targetStep = Number(b.dataset.obJump);
        if (targetStep && targetStep !== state.onboardingStep && !state.obConnecting) {
          state.onboardingStep = targetStep;
          renderOnboarding();
        }
      }));
    }

    const body = $('#ob-body');
    const footer = $('#ob-footer');

    // STEP 1: 3-SECOND LOCAL VOICEPRINT CALIBRATION
    if (step === 1) {
      const vState = state.obVoiceState || 'idle';
      const waveHeights = [7, 13, 19, 11, 24, 17, 10, 22, 16, 26, 14, 21, 12, 25, 18, 13, 22, 15, 9, 18, 13, 8];
      const waveDelays = [0, 0.08, 0.16, 0.04, 0.24, 0.12, 0.28, 0.06, 0.20, 0.30, 0.10, 0.22, 0.05, 0.18, 0.26, 0.14, 0.09, 0.21, 0.11, 0.25, 0.07, 0.15];

      body.innerHTML = `
        <div class="ob-head">
          <h2 id="ob-heading">欢迎插上 Rutta Bar R1 · 30 秒完成首次开箱</h2>
          <p>先花 3 秒让 R1 记住你的声音。以后办公室旁人闲聊和键盘声都会自动过滤，只接住你自己的工作对话。</p>
        </div>

        <div class="ob-s1-grid">
          <div class="ob-hw-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:rgba(255,255,255,0.88);">
                <span class="led-dot is-ready"></span>
                <span>${dev ? `已连接 ${finishLabel(dev.finish)} R1` : '已接入团队会议室 R1'}</span>
              </span>
              <span style="font-family:var(--mono);font-size:10px;color:rgba(255,255,255,0.50);letter-spacing:0.04em;">USB-C · 24H</span>
            </div>
            <div class="ob-hw-visual">
              <img src="${heroFinishPhoto(dev?.finish || 'midnight')}" alt="Rutta Bar R1">
            </div>
            <div class="ob-hw-facts">
              <div class="ob-hw-fact">${ICONS.shield}<span>原声 100% 留存本机 Mac，绝不上传云端</span></div>
              <div class="ob-hw-fact">${ICONS.check}<span>旁人与键盘声自动忽略，只听你的声纹</span></div>
              <div class="ob-hw-fact">${ICONS.lock}<span>拨动机身侧面橙标滑键，硬件级物理断电</span></div>
            </div>
          </div>

          <div class="ob-voice-card ${vState === 'sampling' ? 'is-sampling' : vState === 'done' ? 'is-done' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-size:14px;color:var(--ink);">自然朗读下面这句话（约 3 秒）</strong>
              <span class="tag ${vState === 'done' ? 'tag-green' : vState === 'sampling' ? 'tag-teal' : 'tag-neutral'}" style="height:22px;font-size:11px;">
                ${vState === 'done' ? '✓ 已记住你的声纹' : vState === 'sampling' ? '正在采集声纹…' : '待录入'}
              </span>
            </div>

            <div class="ob-quote-box">
              “你好 Rutta，我是 ${esc(me.name)}。平时讨论时帮我记下重点并同步到常用 App，随时可以一键静音。”
            </div>

            <div class="ob-wave" aria-hidden="true">
              ${waveHeights.map((h, i) => `<span style="${vState === 'done' ? `height:${h}px;` : vState === 'sampling' ? `animation-delay:${waveDelays[i]}s;` : ''}"></span>`).join('')}
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;flex-wrap:wrap;">
              <button type="button" class="btn ${vState === 'done' ? 'btn-default' : 'btn-primary'}" id="btn-ob-voice-sample" ${vState === 'sampling' ? 'disabled' : ''}>
                ${vState === 'sampling' ? '正在采集 3 秒声纹…' : vState === 'done' ? '重新校准声纹' : '点击试录 3 秒声纹'}
              </button>
              <span style="font-size:11.5px;color:${vState === 'done' ? '#15803D' : 'var(--label-3)'};font-weight:${vState === 'done' ? '600' : '400'};">
                ${vState === 'done' ? '声纹特征已加密存在你的 Mac 本地' : '不存云端，仅用于区分你与旁人声音'}
              </span>
            </div>
          </div>
        </div>
      `;

      footer.innerHTML = `
        <span style="font-size:11.5px;color:var(--label-3);">随时可在侧边栏「我的 R1 与声纹」里重新校准或关闭</span>
        <button type="button" class="btn btn-primary" id="btn-ob-next-1">
          ${vState === 'done' ? '下一步：10 秒看 R1 怎么干活 →' : '稍后再录，先看 R1 怎么干活 →'}
        </button>
      `;

      $('#btn-ob-voice-sample', body)?.addEventListener('click', () => {
        if (obVoiceTimer) clearTimeout(obVoiceTimer);
        state.obVoiceState = 'sampling';
        renderOnboarding();
        obVoiceTimer = setTimeout(() => {
          state.obVoiceState = 'done';
          playSwitchClick(false);
          renderOnboarding();
          if (state.activeTab === 'hub') renderView();
        }, 1050);
      });

      $('#btn-ob-next-1', footer)?.addEventListener('click', () => {
        state.onboardingStep = 2;
        renderOnboarding();
      });
      return;
    }

    // STEP 2: VALUE FIRST — SEE HOW R1 ROUTES VOICE INTO YOUR EVERYDAY APPS BEFORE ASKING FOR ACCESS
    if (step === 2) {
      const demos = {
        notion: {
          appId: 'notion',
          appName: 'Notion',
          routeId: 'rt-notion-roadmap',
          pillLabel: 'Notion · 口头改期',
          scene: '模拟场景 · 办公室白板前随口改期',
          spoken: '“等硬件小批压测结果吧，R1 Firmware Launch 上线从 12 月 3 号顺延到 12 月 10 号，直接改原排期表就行。”',
          destTitle: 'Q4 Roadmap · 已原地更新原项目行',
          rows: [
            { k: '匹配原行', v: 'R1 Firmware Launch（0 重复新建）' },
            { k: '上线日期', v: '12 月 3 日 → 12 月 10 日' },
            { k: '状态标签', v: 'Rescheduled · 已附原声出处' }
          ],
          safety: '绝不新建重复待办，也不会触碰未授权的个人页面'
        },
        gmail: {
          appId: 'gmail',
          appName: 'Gmail & 日历',
          routeId: 'rt-gmail-draft',
          pillLabel: 'Gmail · 报价草稿',
          scene: '模拟场景 · 工位旁口头答应发报价',
          spoken: '“行，今晚我把 10 台 R1 早鸟报价（$79/台 + 首 3 月 $7.20/人）发邮件给 Acme 的 Sarah，顺手约下周二下午三点。”',
          destTitle: 'Gmail 草稿箱 + Google Calendar 预占',
          rows: [
            { k: '草稿收件人', v: 'Sarah Chen <sarah@acme-design.io>' },
            { k: '准确报价', v: '10× R1 ($79/台) + 首 3 月 $7.20/人' },
            { k: '日历预占', v: '下周二 15:00 – 15:30（待你确认）' }
          ],
          safety: '仅停留在草稿箱等你亲自核对点击发送，绝不代发邮件'
        },
        claude: {
          appId: 'claude',
          appName: 'Claude',
          routeId: 'rt-claude-project',
          pillLabel: 'Claude · 项目续聊',
          scene: '模拟场景 · 上午灵感 + 下午桌边对齐',
          spoken: '“我觉得 R1 后台不该做成重型会议软件，平时不用打开，聊完直接同步进我的 Claude，我回去就能接着写方案。”',
          destTitle: 'Projects · R1 Product Core 知识库',
          rows: [
            { k: '自动合并', v: '已合并 10:15 想法与 14:20 讨论结论' },
            { k: '回 Claude 直接问', v: '“按刚才和 Maya 聊的定位，输出首屏结构”' },
            { k: '隐私边界', v: '仅写入你授权的项目，不读其他私聊' }
          ],
          safety: '原始录音保留在你的本机 Mac，绝不用于训练任何 AI 模型'
        },
        hubspot: {
          appId: 'hubspot',
          appName: 'HubSpot CRM',
          routeId: 'rt-hs-note',
          pillLabel: 'HubSpot · 客户复盘',
          scene: '模拟场景 · 挂断客户 Zoom 后 3 分钟复盘',
          spoken: '“其实 Acme 根本不是嫌贵，真正卡点是 IT 怕录音上传云端。今晚发一份本地安全白皮书，周四再演示 15 分钟。”',
          destTitle: 'Deals · Acme Corp 商机备注与下一步',
          rows: [
            { k: '真实卡点', v: 'IT InfoSec 要求原声 100% 留存本机 Mac' },
            { k: '下一步动作', v: '今晚发白皮书，周四 15m 技术验证' },
            { k: '合同金额', v: '$2,950 · 严格只读保护，绝不改动' }
          ],
          safety: '只写备注与下一步，绝不修改合同金额或删除商机'
        }
      };
      const kind = demos[state.obDemoKind] ? state.obDemoKind : 'notion';
      const demo = demos[kind];
      const played = Boolean(state.obDemoPlayed);

      body.innerHTML = `
        <div class="ob-head">
          <h2 id="ob-heading">R1 不做另一套笔记软件，而是把话直接送回你正在用的 App</h2>
          <p>平时聊完不用再来这里翻纪要。选一个常见办公瞬间点「试说一句」，亲眼看 R1 怎么替你处理：</p>
        </div>

        <div class="ob-try-tabs">
          ${Object.entries(demos).map(([k, d]) => `
            <button type="button" class="ob-try-pill ${k === kind ? 'is-active' : ''}" data-ob-demo="${k}">
              ${renderToolMark(d.appId, 'sm')}
              <span>${esc(d.pillLabel)}</span>
            </button>
          `).join('')}
        </div>

        <div class="ob-try-stage">
          <div class="ob-hw-card" style="padding:15px;gap:11px;">
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:rgba(255,255,255,0.86);">
              <span class="led-dot is-ready"></span>
              <span>${esc(demo.scene)}</span>
            </span>
            <div style="padding:11px 13px;border-radius:10px;background:rgba(255,255,255,0.07);box-shadow:inset 0 0 0 0.5px rgba(255,255,255,0.12);font-size:12.5px;line-height:1.62;color:rgba(255,255,255,0.92);">
              ${esc(demo.spoken)}
            </div>
            <button type="button" class="oi-btn-glow" id="btn-ob-run-demo" style="margin-top:auto;">
              ${played ? '↻ 再试说一次' : '▶ 试说这句话，看 R1 怎么处理'}
            </button>
          </div>

          <div style="display:grid;place-items:center;color:${played ? 'var(--teal)' : '#CBD5E1'};" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5"/></svg>
          </div>

          <div class="ob-try-result ${played ? 'is-live' : ''}" id="ob-try-result-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                ${renderToolMark(demo.appId, 'md')}
                <strong style="font-size:13px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(demo.destTitle)}</strong>
              </div>
              <span class="tag ${played ? 'tag-green' : 'tag-neutral'}" style="height:21px;font-size:10.5px;flex-shrink:0;">
                ${played ? '✓ 已自动写入' : '等待触发'}
              </span>
            </div>

            ${played ? `
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${demo.rows.map((r) => `
                  <div style="display:flex;align-items:baseline;gap:8px;padding:7px 10px;border-radius:8px;background:#F6F8FA;font-size:12px;">
                    <span style="color:var(--label-3);width:76px;flex-shrink:0;">${esc(r.k)}</span>
                    <strong style="color:var(--ink);font-weight:600;">${esc(r.v)}</strong>
                  </div>
                `).join('')}
              </div>
              <div style="margin-top:auto;font-size:11px;color:#15803D;display:flex;align-items:center;gap:5px;">
                ${ICONS.shield}<span>${esc(demo.safety)}</span>
              </div>
            ` : `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:18px 12px;border-radius:10px;border:1px dashed rgba(15,23,42,0.12);background:#FFFFFF;">
                <strong style="font-size:12.5px;color:var(--ink);">点左侧「试说这句话」看真实落库结果</strong>
                <span style="font-size:11.5px;color:var(--label-3);line-height:1.5;">R1 会听懂上下文、提取关键信息，直接更新进 ${esc(demo.appName)}，不用你再手动整理纪要或建待办。</span>
              </div>
            `}
          </div>
        </div>

        <div class="ob-bridge-strip">
          ${ICONS.spark}
          <span><strong>为什么下一步要选 App？</strong>因为 R1 自己不让你多维护一套笔记库——你告诉它把话送去哪几个工具，它就只对接那几个；如果暂不想连，下一步也可以选「仅存本机时间轴」。</span>
        </div>
      `;

      footer.innerHTML = `
        <button type="button" class="btn btn-default" id="btn-ob-prev-2">← 上一步</button>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default" id="btn-ob-open-full-demo">看完整 App 界面演示</button>
          <button type="button" class="btn btn-primary" id="btn-ob-next-2">
            ${played ? '明白了，下一步选要送去的 App →' : '跳过试说，直接选要送去的 App →'}
          </button>
        </div>
      `;

      $$('[data-ob-demo]', body).forEach((b) => b.addEventListener('click', () => {
        state.obDemoKind = b.dataset.obDemo;
        state.obDemoPlayed = false;
        renderOnboarding();
      }));

      $('#btn-ob-run-demo', body)?.addEventListener('click', () => {
        playSwitchClick(false);
        state.obDemoPlayed = true;
        state.guideDemoWatched = true;
        renderOnboarding();
      });

      $('#btn-ob-prev-2', footer)?.addEventListener('click', () => {
        state.onboardingStep = 1;
        renderOnboarding();
      });

      $('#btn-ob-open-full-demo', footer)?.addEventListener('click', () => {
        state.obDemoPlayed = true;
        state.guideDemoWatched = true;
        openWorkflowLivePreview(demo.appId, demo.routeId);
      });

      $('#btn-ob-next-2', footer)?.addEventListener('click', () => {
        state.onboardingStep = 3;
        renderOnboarding();
      });
      return;
    }

    // STEP 3: PICK APPS TO ROUTE TO (AFTER SEEING VALUE) + NON-COERCIVE LOCAL-ONLY OPTION
    const appCopy = {
      claude: { name: 'Claude', desc: '聊完项目自动同步背景，回 Claude 直接续聊不重复交代' },
      gmail: { name: 'Gmail & Google Calendar', desc: '口头答应发邮件或约时间，自动备好草稿与预占日程' },
      notion: { name: 'Notion', desc: '讨论定下的任务、改期与决策，自动写入原排期表和待办' },
      hubspot: { name: 'HubSpot CRM', desc: '挂断客户电话后的真实复盘，自动记入商机备注与下一步' },
      slack: { name: 'Slack', desc: '办公室口头定下的变动，顺手同步给远程同事不遗漏' },
      apple: { name: 'Apple Notes & Reminders', desc: '工位随口自言自语，0 云端直接存进本机备忘录与提醒' },
      cursor: { name: 'Cursor & Linear', desc: '技术评审定下的参数与任务状态，直接回写研发流' }
    };
    const picked = state.obSelectedApps;

    body.innerHTML = `
      <div class="ob-head">
        <h2 id="ob-heading">最后一步 · 告诉 R1 把你的话送去哪几个 App</h2>
        <p>就像把工具的门钥匙交给后台助理——只勾选你希望 R1 自动写入的软件，未勾选的绝不触碰，并只申请最小安全权限。</p>
      </div>

      <div class="ob-app-grid">
        ${pool.map((aid) => {
          const info = appCopy[aid] || { name: connectorById(aid)?.name || aid, desc: '自动同步工作重点' };
          const hwBlocked = isAppHardwareBlocked(aid);
          const isTeam = isTeamApp(aid);
          const on = !hwBlocked && picked.includes(aid);
          return `
            <button type="button" class="ob-app-tile ${on ? 'is-selected' : ''}" data-ob-app="${aid}" ${state.obConnecting || hwBlocked ? 'disabled' : ''} style="${hwBlocked ? 'opacity:0.58;cursor:not-allowed;' : ''}">
              ${renderToolMark(aid, 'lg')}
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong>${esc(info.name)}</strong>
                  <span class="asc-scope-chip ${isTeam ? 'is-team' : ''}">${isTeam ? '团队' : '个人'}</span>
                </div>
                <small>${esc(hwBlocked ? '仅声纹参与：管理员配发个人 R1 后即可开启本机写入' : info.desc)}</small>
              </div>
              <span class="ob-check-circle">${ICONS.check}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="ob-reassure-strip">
        ${ICONS.shield}
        <span><strong>平时不用打开这个后台：</strong>连好之后合上窗口照常在你的 App 里办公即可，R1 会在 Mac 后台 24h 静默运转；后续随时可增减工具。</span>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="btn btn-default" id="btn-ob-prev-3" ${state.obConnecting ? 'disabled' : ''}>← 回看效果演示</button>
      <div style="display:flex;align-items:center;gap:8px;">
        <button type="button" class="btn btn-ghost" id="btn-ob-local-only" ${state.obConnecting ? 'disabled' : ''}>先不连，仅存本机时间轴</button>
        <button type="button" class="btn btn-primary" id="btn-ob-finish-connect" ${state.obConnecting || picked.length === 0 ? 'disabled' : ''}>
          ${state.obConnecting ? '正在安全连接并开启静默同步…' : picked.length > 0 ? `连接选中的 ${picked.length} 个 App，开始静默运行 →` : '请至少勾选 1 个 App'}
        </button>
      </div>
    `;

    $$('[data-ob-app]', body).forEach((btn) => btn.addEventListener('click', () => {
      const aid = btn.dataset.obApp;
      if (state.obSelectedApps.includes(aid)) {
        state.obSelectedApps = state.obSelectedApps.filter((x) => x !== aid);
      } else {
        state.obSelectedApps.push(aid);
      }
      renderOnboarding();
    }));

    $('#btn-ob-prev-3', footer)?.addEventListener('click', () => {
      state.onboardingStep = 2;
      renderOnboarding();
    });

    $('#btn-ob-local-only', footer)?.addEventListener('click', () => {
      closeOnboarding('local-only');
    });

    $('#btn-ob-finish-connect', footer)?.addEventListener('click', () => {
      state.obConnecting = true;
      renderOnboarding();
      setTimeout(() => {
        const chosen = [...state.obSelectedApps];
        pool.forEach((id) => setAppConnected(id, chosen.includes(id), { silentBanner: true }));
        closeOnboarding('finish');
      }, 520);
    });
  }

  /* =====================================================================
   * V23: CLAUDE / OPENCLAW REVERSE HANDSHAKE PAIR SHEET (#prompt-pair-modal)
   * ===================================================================== */
  function openPromptPairModal() {
    const modal = $('#prompt-pair-modal');
    if (!modal) return;
    modal.hidden = false;
    renderPromptPairModal();
  }

  function renderPromptPairModal() {
    const modal = $('#prompt-pair-modal');
    if (!modal || modal.hidden) return;
    const bodyEl = $('#pp-body');
    const actEl = $('#pp-actions');
    const unconnectedIds = getConnectablePendingApps();
    const hostName = state.promptHost === 'openclaw' ? 'OpenClaw' : state.promptHost === 'cursor' ? 'Cursor' : 'Claude';
    const pendingNames = unconnectedIds.map((id) => (id === 'gmail' ? 'Gmail Drafts & Calendar' : connectorById(id).name));
    const pendingClause = pendingNames.length
      ? `\n\n请同时帮我授权并开启以下尚未连接的工具：\n${pendingNames.map((n, idx) => `${idx + 1}. ${n}`).join('\n')}`
      : '\n\n如果我想接入飞书、钉钉、Zapier 或其他内部系统，也请直接帮我完成配置。';
    const promptText = `请帮我自动接入本机 Rutta Bar R1（一次性配对码：rutta_pair_9f2a8c，5 分钟内有效；仅同步文字摘要，原始录音保留在本地 Mac）。${state.promptIncludeRoutes ? pendingClause : ''}`;

    bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:12px;font-weight:600;color:var(--ink);">选择要配对的 AI 客户端</span>
        <div class="apple-seg">
          <button type="button" class="apple-seg-btn ${state.promptHost === 'claude' ? 'is-active' : ''}" data-pp-host="claude">Claude</button>
          <button type="button" class="apple-seg-btn ${state.promptHost === 'openclaw' ? 'is-active' : ''}" data-pp-host="openclaw">OpenClaw</button>
          <button type="button" class="apple-seg-btn ${state.promptHost === 'cursor' ? 'is-active' : ''}" data-pp-host="cursor">Cursor</button>
        </div>
      </div>

      <div class="prompt-3step-row">
        <div class="p3-step"><span>1</span><div>选择 AI 宿主</div></div>
        <div class="p3-step"><span>2</span><div>复制指令发给它</div></div>
        <div class="p3-step"><span>3</span><div>等待雷达自动握手</div></div>
      </div>

      <div class="cw-prompt-box" id="pp-prompt-text" style="font-family:var(--sans);font-size:12.5px;line-height:1.68;">${esc(promptText)}</div>

      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--label-2);cursor:pointer;">
        <input type="checkbox" id="chk-pp-routes" ${state.promptIncludeRoutes ? 'checked' : ''}>
        <span>${pendingNames.length ? `顺便自动连接当前未连的 ${pendingNames.length} 个工具（${esc(pendingNames.join('、'))}）` : '支持顺便接入飞书、钉钉、Zapier 等自定义工具'}</span>
      </label>

      <div class="cw-radar-bar ${state.promptHandshakeState === 'paired' ? 'is-paired' : ''}" id="pp-radar-bar">
        <div>
          <strong>${state.promptHandshakeState === 'paired' ? `已与 ${hostName} 自动配对成功，相关工具已解锁` : state.promptHandshakeState === 'handshaking' ? `正在核对 ${hostName} 配对码…` : `等待 ${hostName} 自动连接…`}</strong>
          <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">
            ${state.promptHandshakeState === 'paired' ? '现在可直接回到 AI 客户端接着聊，不用重讲背景' : '粘贴发送后自动完成配置，不用手动填地址或端口'}
          </div>
        </div>
        <button type="button" class="btn btn-default btn-sm" id="btn-pp-sim-pair">${state.promptHandshakeState === 'paired' ? '重新测试握手' : '模拟反向握手'}</button>
      </div>
    `;

    actEl.innerHTML = `
      <button type="button" class="btn btn-default" id="btn-pp-done">关闭</button>
      <button type="button" class="btn btn-primary" id="btn-pp-copy">${ICONS.copy}<span>复制指令给 ${esc(hostName)}</span></button>
    `;

    $$('[data-pp-host]', bodyEl).forEach((b) => b.addEventListener('click', () => {
      state.promptHost = b.dataset.ppHost;
      renderPromptPairModal();
    }));
    $('#chk-pp-routes', bodyEl)?.addEventListener('change', (e) => {
      state.promptIncludeRoutes = e.target.checked;
      renderPromptPairModal();
    });
    $('#btn-pp-sim-pair', bodyEl)?.addEventListener('click', () => {
      state.promptHandshakeState = 'handshaking';
      renderPromptPairModal();
      setTimeout(() => {
        state.promptHandshakeState = 'paired';
        const hostId = state.promptHost === 'cursor' && getUserAppPool().includes('cursor') ? 'cursor' : 'claude';
        const toConnect = state.promptIncludeRoutes ? [...new Set([hostId, ...getConnectablePendingApps()])] : [hostId];
        const newlyConnected = toConnect.filter((id) => !connectorById(id)?.connected);
        toConnect.forEach((id) => setAppConnected(id, true, { silentBanner: true }));
        state.justConnectedApps = [...newlyConnected];
        renderAll();
        renderPromptPairModal();
        showToast(newlyConnected.length ? `反向握手成功，已解锁 ${newlyConnected.length} 个待连工具` : '反向握手成功，本机上下文已刷新');
        setTimeout(() => {
          state.justConnectedApps = [];
          if (state.activeTab === 'apps') renderView();
        }, 3000);
      }, 480);
    });
    $('#btn-pp-copy', actEl)?.addEventListener('click', () => {
      const txt = $('#pp-prompt-text', bodyEl)?.textContent || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      showToast(`已复制配对指令，直接粘贴发给 ${hostName} 即可`);
    });
    $('#btn-pp-done', actEl)?.addEventListener('click', () => { modal.hidden = true; });
  }

  /* =====================================================================
   * V18: DEVELOPER EVENT SUBSCRIPTION SHEET (#connect-wizard-modal)
   * ===================================================================== */
  function openConnectWizard() {
    state.activeTab = 'subscribe';
    renderAll();
  }

  function renderConnectWizard() {
    const modal = $('#connect-wizard-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    state.activeTab = 'subscribe';
    renderAll();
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
          <strong>${state.lang === 'zh' ? `已为你匹配 ${matched.length} 项自动同步：` : `Matched ${matched.length} auto-syncs:`}</strong>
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
    state.onboardingOpen = false;
    const obOverlay = $('#onboarding-overlay');
    if (obOverlay) obOverlay.hidden = true;
    stopPlayback();

    if (shotId === 'shotHubArc') {
      state.currentAccountId = 'leo';
      state.activeTab = 'hub';
      state.selectedHubApp = 'claude';
      state.hubInspectorMode = 'live';
    } else if (shotId === 'shotConnectWizard') {
      state.currentAccountId = 'leo';
      state.activeTab = 'apps';
      state.appsFilter = 'all';
    } else if (shotId === 'shotNotionCrud') {
      state.currentAccountId = 'leo';
      state.activeTab = 'hub';
      state.selectedHubApp = 'notion';
      state.hubInspectorMode = 'routes';
      state.assistExpanded = true;
      state.ruleCompilerInput = '以后我和同事聊到的客户吐槽，不要进待办，直接记进 Notion「用户原声库」并标出紧急度';
      state.compiledRuleDraft = compileNaturalRule(state.ruleCompilerInput);
    } else if (shotId === 'shotHubNudge') {
      state.currentAccountId = 'leo';
      state.activeTab = 'hub';
      state.selectedHubApp = 'gmail';
      state.hubInspectorMode = 'live';
    } else if (shotId === 'shotTimeline24h') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.timelineDay = 'today';
      state.selectedAssetId = 'asset-claude-pos';
    } else if (shotId === 'shotHubspot') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.timelineDay = 'today';
      state.selectedAssetId = 'asset-hubspot-debrief';
    } else if (shotId === 'shotSolo') {
      state.currentAccountId = 'leo';
      state.activeTab = 'assets';
      state.timelineDay = 'today';
      state.selectedAssetId = 'asset-private-solo';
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
      state.activeTab = 'hub';
      state.selectedHubApp = 'claude';
      renderAll();
      showAmbientBanner({
        kicker: state.lang === 'zh' ? 'Rutta R1 · 刚刚沿圆弧静默送达' : 'Rutta R1 · Silently Delivered',
        title: state.lang === 'zh' ? '刚与 Maya 的讨论已注入 Claude 项目记忆' : 'Sync with Maya injected into Claude Project',
        desc: state.lang === 'zh' ? '已合并今天 10:15 与 14:20 两段讨论并更新到 Notion 待办，打开 Claude 就能接着聊。' : 'Combined 10:15 + 14:20 discussions into Claude Project & Notion.',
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
  let lastRenderedTab = null;

  function renderView() {
    const root = $('#view-container');
    if (!root) return;
    const sameTab = lastRenderedTab === state.activeTab;
    const prevScroll = sameTab ? ($('.scroll-y', root)?.scrollTop || 0) : 0;

    if (state.activeTab === 'hub') renderHubView(root);
    else if (state.activeTab === 'apps') renderAppsView(root);
    else if (state.activeTab === 'subscribe') renderSubscribeView(root);
    else if (state.activeTab === 'assets') renderAssetsView(root);
    else if (state.activeTab === 'my-r1') renderMyR1View(root);
    else if (state.activeTab === 'overview' && isAdmin()) renderOverviewView(root);
    else if (state.activeTab === 'members' && isAdmin()) renderMembersView(root);
    else if (state.activeTab === 'devices' && isAdmin()) renderDevicesView(root);
    else if (state.activeTab === 'governance' && isAdmin()) renderGovernanceView(root);
    else { state.activeTab = 'hub'; renderHubView(root); }

    lastRenderedTab = state.activeTab;
    if (sameTab && prevScroll > 0) {
      const sc = $('.scroll-y', root);
      if (sc) sc.scrollTop = prevScroll;
    }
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
        ro.textContent = state.lang === 'zh' ? `${db} dB · ${isWorking ? '正在处理' : '正常待机'}` : `${db} dB · ${isWorking ? 'Processing' : 'Standby'}`;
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
      if (dev) {
        setDevicePhysicalState(dev, dev.state === 'muted' ? 'online' : 'muted');
      } else {
        const me = signedInMember();
        me.visibility = me.visibility === 'pause30' ? 'team' : 'pause30';
        renderAll();
        showToast(me.visibility === 'pause30' ? '已暂停你的声纹识别 30 分钟' : '已恢复团队 R1 声纹识别');
      }
    });

    // V25 First-Plug Onboarding Skip & Replay
    $('#ob-skip-btn')?.addEventListener('click', () => closeOnboarding('skip'));
    $('#btn-replay-onboarding')?.addEventListener('click', () => {
      state.onboardingStep = 1;
      state.obConnecting = false;
      state.onboardingOpen = true;
      renderOnboarding();
    });

    // V20 Live App Effect Preview Modal & Replay + Developer Subscribe Modal close
    $('#pbp-close')?.addEventListener('click', () => {
      $('#playbook-preview-modal').hidden = true;
      if (state.onboardingOpen) renderOnboarding();
      else if (state.activeTab === 'hub') renderView();
    });
    $('#pbp-replay')?.addEventListener('click', () => {
      if (lastPreviewArgs) openWorkflowLivePreview(lastPreviewArgs.appId, lastPreviewArgs.routeId);
    });
    $('#cw-close')?.addEventListener('click', () => { $('#connect-wizard-modal').hidden = true; });
    $('#pp-close')?.addEventListener('click', () => { $('#prompt-pair-modal').hidden = true; });

    // Stack Picker Modal
    $('#stack-close')?.addEventListener('click', () => { $('#stack-modal').hidden = true; });
    $('#stack-cancel')?.addEventListener('click', () => { $('#stack-modal').hidden = true; });
    $('#stack-apply')?.addEventListener('click', () => {
      const picks = state.selectedStackOnboarding;
      getUserAppPool().forEach((aid) => {
        if (picks.includes(aid) && canManageAppAuth(aid)) {
          setAppConnected(aid, true, { silentBanner: true });
        }
      });
      $('#stack-modal').hidden = true;
      renderAll();
      showToast(state.lang === 'zh' ? '已开启常用工具自动同步，平时不用打开后台' : 'Auto-sync enabled for your selected apps');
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
      state.onboardingOpen = false;
      hydrateProfileToState();
      $('#director-drawer').hidden = true;
      $('#floating-card').hidden = true;
      renderAll();
      renderOnboarding();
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
      if (m?.deviceId) {
        const d = deviceById(m.deviceId);
        if (d) {
          d.ownerId = null;
          d.kind = 'shared';
          d.name = { zh: `公共会议室 · ${finishLabel(d.finish)} R1`, en: `Shared Room · ${finishLabel(d.finish)} R1` };
        }
      }
      state.members = state.members.filter((x) => x.id !== pendingDeleteMemberId);
      state.selectedMemberId = state.members[0]?.id || null;
      syncConnectorsAndRoutesForActiveUser();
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
        if (!$('#playbook-preview-modal').hidden) {
          $('#playbook-preview-modal').hidden = true;
          if (state.onboardingOpen) renderOnboarding();
          else if (state.activeTab === 'hub') renderView();
          return;
        }
        if (state.onboardingOpen) closeOnboarding('skip');
        $('#director-drawer').hidden = true;
        $('#playbook-preview-modal').hidden = true;
        $('#prompt-pair-modal').hidden = true;
        $('#connect-wizard-modal').hidden = true;
        $('#stack-modal').hidden = true;
        $('#enroll-modal').hidden = true;
        $('#delete-modal').hidden = true;
        $('#hw-quick-popover').hidden = true;
        $('#menubar-popover').hidden = true;
        $('#account-menu').hidden = true;
      }
    });
  }

  hydrateProfileToState();
  initListeners();
  renderAll();
  renderOnboarding();
  setInterval(tickMeters, 340);
})();
