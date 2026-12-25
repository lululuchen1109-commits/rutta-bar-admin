/* Rutta Bar R1 (v15) · 24h Always-On Voice Data Source & Seamless Workflow Distribution Console
 * 3-Stage Spine: 24h Ambient Voice Stream -> Trustworthy Local Source Ledger -> Embedded Real App Destinations
 * Guided Overseas Playbooks · Live Contextual Nudge · Menu Bar 5m Private Pullback · Zero-Surveillance Admin
 */
(() => {
  'use strict';

  let state = window.createInitialRuttaState();
  let autoOpenSubscribeSheet = false;
  try {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'admin') {
      state.currentAccountId = 'maya';
      state.activeTab = 'overview';
      state.onboardingOpen = false;
    } else if (roleParam === 'chloe') {
      state.currentAccountId = 'chloe';
      state.activeTab = 'today';
      state.selectedAssetId = 'asset-notion-shift';
      state.timelineDay = 'week';
      state.onboardingOpen = false;
    } else if (roleParam === 'maya' || roleParam === 'leo') {
      state.currentAccountId = roleParam;
      state.activeTab = 'today';
      state.selectedAssetId = roleParam === 'leo' ? 'asset-quick-codex' : 'asset-hubspot-debrief';
    }
    const tabParam = params.get('tab');
    if (tabParam === 'subscribe') {
      state.activeTab = 'apps';
      state.onboardingOpen = false;
      autoOpenSubscribeSheet = true;
    } else if (['hub', 'today', 'assets', 'capture'].includes(tabParam)) {
      state.activeTab = 'today';
      state.onboardingOpen = false;
    } else if (['voiceprints', 'settings'].includes(tabParam)) {
      state.activeTab = 'my-r1';
      state.onboardingOpen = false;
    } else if (tabParam === 'prism') {
      state.activeTab = 'agent';
      state.onboardingOpen = false;
    } else if (['agent', 'apps', 'my-r1', 'overview', 'members', 'devices', 'governance'].includes(tabParam)) {
      state.activeTab = tabParam;
      state.onboardingOpen = false;
    }
    if (params.get('first') === '1' || params.get('onboarding') === '1') {
      state.onboardingOpen = true;
      state.onboardingStep = 1;
    } else if (params.get('skip') === '1' || params.get('onboarding') === '0') {
      state.onboardingOpen = false;
    }
  } catch (_) {}

  let audioCtx = null;
  let liveAudioEl = null;
  let liveInitialized = false;
  let oneClickAuthInFlight = false;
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

  // V64 Native macOS Desktop App Bridge (True single-window in-process BarsModel state stream!)
  const isDesktopAppHost = () => Boolean(
    window.webkit?.messageHandlers?.ruttaNative ||
    new URLSearchParams(window.location.search).get('desktop') === '1'
  );
  if (isDesktopAppHost()) {
    document.body.classList.add('is-mac-desktop');
  }
  const postNativeCmd = (action, payload = {}) => {
    try {
      if (window.webkit?.messageHandlers?.ruttaNative) {
        window.webkit.messageHandlers.ruttaNative.postMessage({ action, ...payload });
        return true;
      }
    } catch (_) {}
    return false;
  };
  const getNativeState = () => window.__ruttaNativeState || null;

  let lastNativeStructuralKey = '';
  let primaryRecPending = false;
  let primaryRecPendingTimer = null;
  let wasNativeRecording = false;
  let lastMicDeniedToastAt = 0;

  const restorePrimaryRecordButtons = () => {
    const liveRec = Boolean(getNativeState()?.recording);
    const topBtn = document.getElementById('btn-toggle-primary-rec');
    if (topBtn) {
      const lbl = topBtn.querySelector('span:last-child');
      if (lbl) lbl.textContent = liveRec ? L('停止录音', 'Stop') : L('开始录音', 'Start Recording');
    }
    const sbPill = document.getElementById('btn-sb-quick-mute');
    if (sbPill) {
      const tag = sbPill.querySelector('.sb-pill-tag');
      if (tag) tag.textContent = liveRec ? L('停止', 'Stop') : L('录音', 'Rec');
    }
  };

  const triggerPrimaryRecordToggle = () => {
    // Strict debounce while a start/stop command is awaiting native receipt
    if (primaryRecPending) return true;
    const cur = getNativeState();
    if (cur?.micDenied) {
      postNativeCmd('openMicSettings');
      showToast(L('已打开 macOS 系统设置 → 请勾选 Rutta Bar 麦克风权限', 'Opened System Settings → allow Rutta Bar mic access'));
      return true;
    }
    const goingRec = !Boolean(cur?.recording);
    primaryRecPending = true;
    if (primaryRecPendingTimer) clearTimeout(primaryRecPendingTimer);
    primaryRecPendingTimer = setTimeout(() => {
      primaryRecPending = false;
      primaryRecPendingTimer = null;
      restorePrimaryRecordButtons();
      showToast(L('主音源暂未返回状态回执，请检查麦克风权限后重试', 'No confirmation from primary mic — check mic permission and retry'));
    }, 3500);
    // Instant <16ms optimistic visual feedback on both top button and sidebar pill
    const topBtn = document.getElementById('btn-toggle-primary-rec');
    if (topBtn) {
      const lbl = topBtn.querySelector('span:last-child');
      if (lbl) lbl.textContent = goingRec ? L('启动中…', 'Starting…') : L('停止中…', 'Stopping…');
    }
    const sbPill = document.getElementById('btn-sb-quick-mute');
    if (sbPill) {
      const tag = sbPill.querySelector('.sb-pill-tag');
      if (tag) tag.textContent = goingRec ? L('启动…', '…') : L('停止…', '…');
    }
    // Idempotent explicit command prevents double-click inversions
    const sent = postNativeCmd(goingRec ? 'startPrimaryRecording' : 'stopPrimaryRecording');
    if (!sent) {
      primaryRecPending = false;
      if (primaryRecPendingTimer) { clearTimeout(primaryRecPendingTimer); primaryRecPendingTimer = null; }
      restorePrimaryRecordButtons();
    }
    return sent;
  };

  const getPrimaryRecDisplay = (ns) => {
    const rawStatus = String(ns?.micError || ns?.status || '').trim();
    const isMicError = Boolean(ns?.micError || /(正在恢复|没有可用|不可用|采集中断|启动失败)/.test(rawStatus));
    const lvl = Math.max(0, Math.min(1, Number(ns?.level || 0)));
    const hasPcm = Boolean(ns?.pcmActive || ns?.hasActiveRound || lvl > 0.001);
    if (isMicError) {
      return {
        isMicError: true,
        hasPcm: false,
        errorText: rawStatus || L('麦克风异常，正在恢复', 'Mic error, recovering'),
        topLabel: L('麦克风异常 · 正在恢复', 'Mic Error · Recovering'),
        pillLabel: L('正在恢复', 'Recovering')
      };
    }
    if (ns?.speechActive) {
      return {
        isMicError: false,
        hasPcm: true,
        errorText: '',
        topLabel: L('检测到人声', 'Voice Detected'),
        pillLabel: L('检测到人声', 'Speaking…')
      };
    }
    if (hasPcm) {
      return {
        isMicError: false,
        hasPcm: true,
        errorText: '',
        topLabel: L('正在录音', 'Recording'),
        pillLabel: L('正在录音', 'Recording')
      };
    }
    return {
      isMicError: false,
      hasPcm: false,
      errorText: '',
      topLabel: L('麦克风启动中…', 'Starting Mic…'),
      pillLabel: L('启动中…', 'Starting…')
    };
  };

  window.__ruttaNativeUpdate = (next) => {
    if (!next || typeof next !== 'object') return;
    const prev = window.__ruttaNativeState || {};
    // Keep micDenied sticky across follow-up status polls until macOS actually reports authorized === true
    const resolvedMicDenied = next.authorized === true
      ? false
      : (next.micDenied === true || Boolean(prev.micDenied));
    const normalized = { ...next, micDenied: resolvedMicDenied };
    window.__ruttaNativeState = normalized;
    if (normalized.inDesktopApp) document.body.classList.add('is-mac-desktop');

    const isRec = Boolean(normalized.recording);
    if (isRec !== Boolean(prev.recording) || resolvedMicDenied) {
      primaryRecPending = false;
      if (primaryRecPendingTimer) { clearTimeout(primaryRecPendingTimer); primaryRecPendingTimer = null; }
    } else if (primaryRecPending && !isRec && normalized.status && normalized.status !== prev.status) {
      primaryRecPending = false;
      if (primaryRecPendingTimer) { clearTimeout(primaryRecPendingTimer); primaryRecPendingTimer = null; }
      restorePrimaryRecordButtons();
      showToast(String(normalized.status));
    }

    if (resolvedMicDenied && !prev.micDenied && (Date.now() - lastMicDeniedToastAt) > 2500) {
      lastMicDeniedToastAt = Date.now();
      showToast(L('系统尚未允许麦克风权限，再次点击按钮可直达系统设置', 'Mic permission denied — click again to open System Settings'));
    }

    const recDisp = getPrimaryRecDisplay(normalized);

    // 1. Update 8Hz live mic waveform bars & elapsed clock ONLY when recording (or once on stop)
    if (isRec || wasNativeRecording) {
      const lvl = Math.max(0, Math.min(1, Number(normalized.level || 0)));
      document.querySelectorAll('[data-native-vu]').forEach((wrap) => {
        const bars = wrap.querySelectorAll('i');
        const mid = (bars.length - 1) / 2;
        bars.forEach((bar, idx) => {
          const dist = 1 - Math.abs(idx - mid) / Math.max(1, mid + 0.6);
          const jitter = 0.72 + 0.56 * Math.abs(Math.sin(Date.now() * 0.012 + idx * 1.37));
          const h = (isRec && recDisp.hasPcm)
            ? Math.round(Math.max(4, Math.min(22, 4 + lvl * 28 * dist * jitter)))
            : 4;
          bar.style.height = `${h}px`;
        });
      });
      const clk = document.getElementById('native-live-clock');
      if (clk && isRec) {
        const s = Number(normalized.elapsedSec || 0);
        clk.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      }
      const recLbl = document.querySelector('.v64-rec-label');
      if (recLbl && isRec) {
        recLbl.textContent = recDisp.topLabel;
      }
      const sbPillTxt = document.querySelector('#btn-sb-quick-mute .sb-pill-txt');
      if (sbPillTxt && isRec) {
        sbPillTxt.textContent = recDisp.pillLabel;
      }
      const partialEl = document.getElementById('native-live-partial');
      if (partialEl) {
        const p = String(normalized.partial || '').trim();
        partialEl.textContent = p ? `“${p.slice(-42)}”` : '';
        partialEl.hidden = !p;
      }
      wasNativeRecording = isRec;
    }

    // In-place progress text update during first-launch slim-DMG model download (0 DOM rebuild!)
    if (normalized.modelDownloading) {
      const dlEl = document.getElementById('native-model-dl-label');
      if (dlEl) {
        dlEl.textContent = normalized.modelDownloadLabel || L(`首次准备离线语音模型 · ${Number(normalized.modelDownloadProgress || 0)}%（仅首次）`, `Preparing offline speech model · ${Number(normalized.modelDownloadProgress || 0)}%`);
      }
    }

    // 2. Only re-render full UI when a meaningful structural state edge flips (never on speechActive!)
    const key = `${isRec}|${Boolean(recDisp.hasPcm)}|${Boolean(recDisp.isMicError)}|${recDisp.isMicError ? recDisp.errorText : ''}|${Boolean(normalized.hasActiveRound)}|${Boolean(normalized.ready)}|${Boolean(normalized.authorized)}|${Boolean(resolvedMicDenied)}|${Boolean(normalized.modelDownloading)}|${String(normalized.modelDownloadError || '')}|${Number(normalized.voiceprintCount || 0)}`;
    if (key !== lastNativeStructuralKey) {
      lastNativeStructuralKey = key;
      try { renderAll(); } catch (_) {}
    }
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const t = (key, vars) => (window.RuttaI18n ? window.RuttaI18n.t(state.lang, key, vars) : key);
  const pick = (obj) => {
    if (typeof obj === 'string') return obj;
    if (Array.isArray(obj)) return obj;
    if (obj && typeof obj === 'object') return obj[state.lang] ?? obj.en ?? obj.zh ?? '';
    return '';
  };
  const L = (zh, en) => (state.lang === 'en' ? en : zh);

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
    playCircle: '<svg width="11.5" height="11.5" viewBox="0 0 16 16" fill="currentColor"><path d="M5.2 3.4l8 4.6-8 4.6V3.4z"/></svg>',
    agent: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2v11.6M4.8 5v6M11.2 5v6M2.2 7.2v1.6M13.8 7.2v1.6"/></svg>',
    send: '<svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12.6V3.4M4 7.4L8 3.4l4 4"/></svg>',
    refresh: '<svg width="12.5" height="12.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 8a5.2 5.2 0 101.4-3.6L2.5 6"/><path d="M2.5 2.8V6h3.2"/></svg>',
    download: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.6v7.4M5 7.4L8 10.4l3-3M2.8 12.8h10.4"/></svg>',
    headphones: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 9.2V8a5.2 5.2 0 0110.4 0v1.2"/><rect x="2.2" y="8.8" width="2.5" height="4.2" rx="1"/><rect x="11.3" y="8.8" width="2.5" height="4.2" rx="1"/></svg>',
    mic: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="5.8" y="2.2" width="4.4" height="7.2" rx="2.2"/><path d="M3.6 7.8a4.4 4.4 0 008.8 0M8 12.2v1.8"/></svg>'
  };

  /* 100% Authentic Official Brand Marks (Real macOS App Icons + Exact Official Brand SVGs) */
  const BRAND_SVGS = {
    antigravity: '<img class="tm-img" src="assets/icons/antigravity.png?v=57" alt="Antigravity">',
    claude: '<img class="tm-img tm-img-bleed" src="assets/icons/claude.png?v=57" alt="Claude">',
    chatgpt: '<img class="tm-img tm-img-bleed" src="assets/icons/openai.png?v=57" alt="ChatGPT">',
    codex: '<svg viewBox="0 0 24 24" fill="#FFFFFF" fill-rule="evenodd"><path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>',
    notion: '<img class="tm-img" src="assets/icons/notion.png?v=57" alt="Notion">',
    slack: '<svg viewBox="0 0 512 512"><path d="M107.9 323.6c0 29.7-24 53.8-53.8 53.8S.3 353.4.3 323.6c0-29.7 24-53.8 53.8-53.8h53.8zm26.9 0c0-29.7 24-53.8 53.8-53.8s53.8 24 53.8 53.8V458c0 29.7-24 53.8-53.8 53.8s-53.8-24-53.8-53.8z" fill="#E01E5A"/><path d="M188.6 107.7c-29.7 0-53.8-24-53.8-53.8S158.8.1 188.6.1s53.8 24 53.8 53.8v53.8zm0 27.3c29.7 0 53.8 24 53.8 53.8s-24 53.8-53.8 53.8H53.8C24 242.6 0 218.5 0 188.8S24 135 53.8 135z" fill="#36C5F0"/><path d="M404.1 188.8c0-29.7 24-53.8 53.8-53.8s53.8 24 53.8 53.8-24 53.8-53.8 53.8h-53.8zm-26.9 0c0 29.7-24 53.8-53.8 53.8-29.7 0-53.8-24-53.8-53.8V54c0-29.7 24-53.8 53.8-53.8s53.8 24 53.8 53.8z" fill="#2EB67D"/><path d="M323.4 404.3c29.7 0 53.8 24 53.8 53.8 0 29.7-24 53.8-53.8 53.8-29.7 0-53.8-24-53.8-53.8v-53.8zm0-26.9c-29.7 0-53.8-24-53.8-53.8s24-53.8 53.8-53.8h134.8c29.7 0 53.8 24 53.8 53.8 0 29.7-24 53.8-53.8 53.8z" fill="#ECB22E"/></svg>',
    hubspot: '<svg viewBox="0 0 24 24" fill="#FF7A59"><path d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z"/></svg>',
    gmail: '<svg viewBox="0 0 512 512"><path d="M34.9 448h81.5V250.2L0 163v250.2C0 432.5 15.7 448 34.9 448" fill="#4285F4"/><path d="M395.6 448h81.5c19.3 0 34.9-15.7 34.9-34.9V163l-116.4 87.3" fill="#34A853"/><path d="M395.6 99v151.3L512 163v-46.5c0-43.2-49.3-67.8-83.8-41.9" fill="#FBBC04"/><path d="M116.4 250.2V99L256 203.7 395.6 99v151.3L256 355" fill="#EA4335"/><path d="M0 116.4V163l116.4 87.3V99L83.8 74.5C49.2 48.6 0 73.2 0 116.4" fill="#C5221F"/></svg>',
    gcal: '<svg viewBox="0 0 512 512"><path d="M387 117.5 265.7 104l-148.2 13.5L104 252.2 117.5 387l134.7 16.8L387 387l13.5-138.1z" fill="#FFFFFF" transform="translate(3.75 3.75)"/><path d="M176.55 330.35c-10.1-6.8-17-16.7-20.9-29.9l23.4-9.6c2.1 8.1 5.8 14.3 11.1 18.8 5.3 4.4 11.7 6.6 19.1 6.6 7.6 0 14.2-2.3 19.7-7s8.3-10.6 8.3-17.8q0-10.95-8.7-18c-5.8-4.6-13.1-7-21.8-7h-13.5v-23.1h12.1c7.5 0 13.8-2 18.9-6.1 5.1-4 7.7-9.6 7.7-16.6q0-9.45-6.9-15c-4.6-3.7-10.4-5.6-17.4-5.6-6.9 0-12.3 1.8-16.4 5.5-4 3.7-7 8.2-8.8 13.5l-23.1-9.6c3.1-8.7 8.7-16.4 16.9-23 8.3-6.6 18.8-10 31.6-10 9.5 0 18 1.8 25.5 5.5s13.5 8.8 17.8 15.2c4.3 6.5 6.4 13.8 6.4 21.9 0 8.3-2 15.2-6 21q-6 8.55-14.7 13.2v1.4c7.6 3.2 13.9 8.1 18.8 14.7s7.3 14.4 7.3 23.6-2.3 17.3-7 24.5c-4.6 7.2-11.1 12.8-19.2 16.9-8.2 4.1-17.4 6.2-27.6 6.2-11.6 0-22.5-3.4-32.6-10.2m143.4-116-25.5 18.6-12.8-19.5 46-33.2h17.7v156.7h-25.3v-122.6z" fill="#1A73E8"/><path d="M387 508.2 508.2 387l-60.6-27-60.6 27-27 60.6z" fill="#EA4335" transform="translate(3.75 3.75)"/><path d="m90.6 447.6 26.9 60.6H387V387H117.5z" fill="#34A853" transform="translate(3.75 3.75)"/><path d="M36.7-3.8C14.3-3.8-3.8 14.3-3.8 36.7V387l60.6 26.9 60.6-26.9V117.5H387l26.9-60.6L387-3.8z" fill="#4285F4" transform="translate(3.75 3.75)"/><path d="M-3.8 387v80.8c0 22.3 18.1 40.4 40.4 40.4h80.8V387z" fill="#188038" transform="translate(3.75 3.75)"/><path d="M387 117.5V387h121.3V117.5l-60.6-26.9z" fill="#FBBC04" transform="translate(3.75 3.75)"/><path d="M508.2 117.5V36.7c0-22.3-18.1-40.4-40.4-40.4H387v121.3h121.2z" fill="#1967D2" transform="translate(3.75 3.75)"/></svg>',
    apple: '<img class="tm-img tm-img-bleed" src="assets/icons/apple-notes.png?v=57" alt="Apple Notes">',
    linear: '<svg viewBox="0 0 100 100" fill="#FFFFFF"><path d="M1.225 61.523c-.223-.949.907-1.546 1.596-.857L39.334 97.178c.689.689.092 1.819-.857 1.596C20.052 94.452 5.548 79.949 1.225 61.523zM.002 46.889c-.018.283.089.56.29.761L52.35 99.709c.201.201.477.308.761.29 2.369-.148 4.694-.46 6.962-.926.765-.157 1.03-1.096.478-1.648L2.576 39.449c-.552-.552-1.491-.286-1.648.478-.466 2.269-.778 4.593-.926 6.962zM4.211 29.705c-.166.374-.082.811.208 1.1l64.776 64.776c.289.289.726.374 1.1.208 1.786-.796 3.517-1.693 5.186-2.684.552-.328.637-1.087.183-1.541L8.436 24.337c-.454-.454-1.213-.369-1.541.183-.991 1.668-1.888 3.399-2.684 5.185zm8.448-11.631c-.37-.37-.393-.964-.044-1.354C21.78 6.459 35.111 0 49.952 0 77.593 0 100 22.407 100 50.048c0 14.841-6.459 28.172-16.72 37.338-.39.349-.984.326-1.354-.044L12.659 18.074z"/></svg>'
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

  /* ---------- V44 Unified 8-App Pool & Personal vs Workspace State Engine ---------- */
  const UNIFIED_APP_POOL = ['antigravity', 'claude', 'codex', 'notion', 'slack', 'hubspot', 'gmail', 'apple'];
  const LIVE_SUPPORTED_AI_IDS = ['antigravity', 'claude', 'codex'];
  const LIVE_SUPPORTED_SAAS_IDS = ['notion'];
  const COMING_SOON_APP_IDS = ['slack', 'hubspot', 'gmail', 'apple'];
  const TEAM_APP_IDS = ['notion', 'hubspot', 'slack'];
  const PERSONAL_APP_IDS = ['antigravity', 'claude', 'codex', 'gmail', 'apple'];
  const liveEngine = () => (window.RuttaLive && window.RuttaLive.isOnline() ? window.RuttaLive : null);
  const isComingSoonApp = (appId) => COMING_SOON_APP_IDS.includes(appId) || appId === 'gcal' || appId === 'linear';

  function isTeamApp(appId) { return TEAM_APP_IDS.includes(appId); }

  function isAppHardwareBlocked(appId) {
    return appId === 'apple' && !myDevice();
  }

  function cloneSubscriptionState(src, uid, hasDev) {
    const s = src || {};
    return {
      enabled: s.enabled !== false,
      mcpUri: s.mcpUri || 'mcp://localhost:41730/rutta-r1/stream',
      scope: hasDev ? (s.scope || 'mine') : 'team',
      includeSummary: s.includeSummary !== false,
      includeDecisions: s.includeDecisions !== false,
      includeLocalAudioPath: Boolean(s.includeLocalAudioPath && hasDev && state.localAudioCache !== 'text-only'),
      previewMode: s.previewMode === 'json' ? 'json' : 'card',
      webhookOpen: Boolean(s.webhookOpen),
      customWebhookUrl: s.customWebhookUrl || '',
      lastTestOk: Boolean(s.lastTestOk)
    };
  }

  function currentProfile() {
    if (!state.userProfiles) state.userProfiles = {};
    const uid = state.currentAccountId || 'leo';
    if (!state.userProfiles[uid]) {
      state.userProfiles[uid] = {
        personalConnected: { antigravity: false, claude: true, gmail: false, apple: Boolean(myDevice()), codex: false },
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
    if (isComingSoonApp(appId)) return false;
    if (appId === 'notion') {
      const lv = liveEngine();
      if (lv) return Boolean(lv.getStatus()?.notion?.connected);
      return Boolean(state.workspaceConnectors?.notion);
    }
    if (isTeamApp(appId)) return Boolean(state.workspaceConnectors?.[appId]);
    if (isAppHardwareBlocked(appId)) return false;
    return Boolean(currentProfile().personalConnected?.[appId]);
  }

  function canManageAppAuth(appId) {
    if (isComingSoonApp(appId)) return false;
    if (appId === 'notion') return true;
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
    const live = liveEngine();
    const st = live ? live.getStatus() : null;
    return LIVE_SUPPORTED_AI_IDS.filter((id) => {
      if (isAppConnected(id)) return false;
      if (live && st?.clients?.[id]?.detected === false) return false;
      return true;
    });
  }

  function getConnectedApps() {
    return LIVE_SUPPORTED_AI_IDS.filter((id) => isAppConnected(id));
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
      if (a._isLiveLocal) return true;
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
    if (asset._isLiveLocal) return true;
    return asset.participants.some((p) => p.memberId === state.currentAccountId);
  }

  function canEditAsset(asset) {
    if (asset._isLiveLocal) return true;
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
          { zh: '主题：Acme 本地安全架构说明与 Rutta Mac 试点跟进', en: 'Subject: Acme Local Security Brief & Rutta Mac Pilot Follow-up' },
          { zh: '正文：Hi Sarah, 附上刚提到的本机隐私架构说明：所有原始录音 100% 留存员工 Mac 本机、零云端录音、零截屏；Mac 端软件可先免费试用，R1 硬件目前处于工业设计打磨阶段。下周二 15:00 我也已拉上 Alex 预留了对齐时段…', en: 'Body: Hi Sarah — attached is our local-first architecture brief: raw audio stays 100% on each Mac with zero cloud audio and zero screenshots. Your team can try the standalone Mac app first while R1 hardware is in design. Also held Tue 3 PM with Alex…' }
        ],
        ctaLabel: { zh: '打开 Gmail 发送 ↗', en: 'Open Gmail Draft ↗' }
      },
      {
        appId: 'gcal',
        appName: 'Google Calendar',
        badge: { zh: '下周二空档已预占', en: 'Tuesday Slot Held' },
        destTitle: { zh: '周二 15:00 – 15:30 · Acme 本地部署复盘', en: 'Tue 15:00 – 15:30 · Acme Local Deploy Review' },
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
      zh: '生成发给 Sarah (Acme) 的安全说明草稿并预占下周二日程',
      en: 'Prepared Acme local-security draft in Gmail & held Tuesday 3 PM Calendar slot'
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
    $('#connect-wizard-modal').hidden = true;

    hydrateProfileToState();

    const m = memberById(accountId);
    if (preferredTab) {
      state.activeTab = preferredTab === 'hub' || preferredTab === 'assets' ? 'today' : preferredTab;
    } else if (!m?.isAdmin && ['overview', 'members', 'devices', 'governance'].includes(state.activeTab)) {
      state.activeTab = 'today';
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
            <span class="db-readout ${isMuted ? 'is-muted' : ''}" data-db-readout>${isMuted ? L('-∞ dB · 硬件断电', '-∞ dB · Muted') : L('-25 dB · 本机处理', '-25 dB · On-Device')}</span>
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
    document.body.classList.toggle('has-menubar', state.showMenubar);
    document.body.classList.toggle('clean-shot', state.cleanShot);
    $('#macos-menubar').hidden = !state.showMenubar;
    $('#desktop-stage').classList.toggle('is-zoomed', state.windowZoomed);

    if (window.RuttaI18n) window.RuttaI18n.applyDom(state.lang);
    else $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('.lang-link').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === state.lang));

    const me = signedInMember();
    const dev = myDevice();
    const visAssets = visibleAssetsForCurrentUser();
    const nudgeCount = visAssets.filter((a) => Boolean(a.nudge)).length;
    const activePlaybooks = state.playbooks.filter((p) => p.enabled).length;
    const enrolledCount = state.members.filter((m) => m.status === 'enrolled').length;
    const onlineBars = state.devices.filter((d) => d.state !== 'muted').length;

    const liveForChrome = liveEngine();
    const liveStChrome = liveForChrome ? liveForChrome.getStatus() : null;
    const realName = liveStChrome?.profile?.userName || (liveStChrome ? L('我', 'Me') : (me.name || L('我', 'Me')));
    const realRole = liveStChrome?.profile?.userRole || pick(me.role).split('·')[0].trim() || L('产品负责人', 'Product');
    const sessTotal = liveStChrome?.sessionCount ?? visAssets.length;
    const filteredTotal = liveStChrome?.state?.filteredNoiseCount || 0;

    $('#sb-ws-sub').textContent = liveForChrome
      ? L(`${sessTotal} 条 · 本机运行`, `${sessTotal} clips · Local`)
      : L('离线预览', 'Offline');

    $('#sb-acc-avatar').innerHTML = `<span class="avatar av-sm" style="background:#111827;color:#FFFFFF;">${esc(realName.slice(0, 1))}</span>`;
    $('#sb-acc-name').textContent = realName;
    if ($('#sb-acc-role')) $('#sb-acc-role').textContent = realRole;

    const totalConnectedReal = ['antigravity', 'claude', 'codex', 'notion'].filter((id) => isAppConnected(id)).length;
    const vpCount = liveForChrome ? (liveForChrome.getAudioEngine()?.enrolledSpeakers?.length || 0) : 0;
    const workItems = [
      { id: 'today', icon: ICONS.assets, label: L('采集', 'Capture'), count: visAssets.length || null },
      { id: 'apps', icon: ICONS.playbooks, label: L('分发', 'Dispatch'), count: totalConnectedReal > 0 ? totalConnectedReal : null },
      { id: 'my-r1', icon: ICONS.mic, label: L('声纹', 'Voiceprints'), count: vpCount > 0 ? vpCount : null },
      { id: 'agent', icon: ICONS.agent, label: L('智脑', 'PRISM'), count: null }
    ];

    const renderNavList = (items) => items.map((it) => `
      <button type="button" class="sb-item ${state.activeTab === it.id ? 'is-active' : ''}" data-tab="${it.id}">
        <span class="sb-icon">${it.icon}</span>
        <span>${esc(it.label)}</span>
        ${it.count !== undefined && it.count !== null ? `<span class="sb-count ${it.unread ? 'is-unread' : ''}">${esc(it.count)}</span>` : ''}
      </button>
    `).join('');

    $('#rail-nav').innerHTML = renderNavList(workItems);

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
    const live = liveEngine();
    if (live) {
      const amb = live.getAmbientState();
      if (amb.active && amb.mode === 'speaking') {
        mbDot.className = 'led-dot is-speaking';
        mbLabel.textContent = L('正在拾音 · 停顿 3.5s 自动分发', 'Listening · Auto-dispatching');
      } else if (amb.active && amb.mode === 'dispatching') {
        mbDot.className = 'led-dot is-speaking';
        mbLabel.textContent = L('后台整理推送至 Antigravity…', 'Dispatching to Antigravity…');
      } else if (amb.active) {
        mbDot.className = 'led-dot is-ready';
        mbLabel.textContent = L('24h 自动拾音中 · 零弹窗直连', '24h Auto-Capture · Live');
      } else {
        mbDot.className = 'led-dot is-off';
        mbLabel.textContent = L('本机引擎在线 · 待开启 24h 拾音', 'Local Engine Ready · Mic Paused');
      }
    } else if (!dev) {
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
        state.activeTab = 'today';
        renderAll();
      });
    }

    // V64 Sidebar Live Recording Pill: 100% truthful live state from native BarsModel OR fallback mic!
    const sbAudio = $('#sb-audio-strip');
    if (sbAudio) {
      const liveNow = liveEngine();
      const amb = liveNow ? liveNow.getAmbientState() : null;
      const ns = getNativeState();
      const rb = liveNow ? (liveNow.getStatus()?.ruttabarsBridge || null) : null;
      const srcMode = state.captureSourceMode || (localStorage.getItem('rutta_capture_source') || 'ruttabars');
      state.captureSourceMode = srcMode;
      const isPrimary = srcMode === 'ruttabars';
      const nativeRec = Boolean(ns?.recording);
      const isRecordingNow = isPrimary ? nativeRec : Boolean(amb?.active);
      const ledCls = isRecordingNow
        ? 'is-recording-pulse'
        : 'is-off';
      const nativeDisp = getPrimaryRecDisplay(ns);
      const pillLabel = isPrimary
        ? (nativeRec
            ? nativeDisp.pillLabel
            : (ns?.micDenied ? L('未授权麦克风', 'Mic Denied') : L('主音源待机', 'Primary Idle')))
        : (amb?.active ? L('备选录音中', 'Fallback Rec') : L('备选待机', 'Fallback Idle'));
      const pillTag = isRecordingNow ? L('停止', 'Stop') : (isPrimary && ns?.micDenied ? L('设置', 'Allow') : L('录音', 'Rec'));
      sbAudio.innerHTML = `
        <button type="button" class="sb-min-mic-pill ${isRecordingNow ? 'is-rec' : ''}" id="btn-sb-quick-mute">
          <span class="led-dot ${ledCls}"></span>
          <span class="sb-pill-txt">${esc(pillLabel)}</span>
          <span class="sb-pill-tag ${isRecordingNow ? 'is-stop' : ''}">${esc(pillTag)}</span>
        </button>
      `;
      $('#btn-sb-quick-mute', sbAudio)?.addEventListener('click', async () => {
        if (!liveNow) return;
        if (isPrimary) {
          if (triggerPrimaryRecordToggle()) {
            return;
          }
          const r = await liveNow.launchRuttaBars();
          if (r && r.ok) showToast(L('已打开 Rutta Bar 桌面客户端', 'Opened Rutta Bar Desktop App'));
          else {
            state.captureSourceMode = 'builtin';
            localStorage.setItem('rutta_capture_source', 'builtin');
            showToast(L('已切换至备选内置拾音', 'Switched to Built-in Fallback'));
          }
          renderAll();
          return;
        }
        if (liveNow.getAmbientState().active) {
          liveNow.stopAmbient();
          playSwitchClick(true);
          showToast(L('已停止备选录音', 'Stopped fallback recording'));
        } else {
          const res = await liveNow.startAmbient();
          if (res.ok) {
            playSwitchClick(false);
            showToast(L('● 备选录音已开启：说完停顿 3.5 秒自动转写分发', '● Fallback recording live'));
          } else {
            showToast(L('请在弹窗中允许访问 Mac 麦克风', 'Please allow Mac microphone access'));
          }
        }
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
    if (liveAudioEl) {
      try { liveAudioEl.pause(); liveAudioEl.src = ''; } catch (_) {}
      liveAudioEl = null;
    }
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
    if (asset.realAudioUrl) {
      try {
        liveAudioEl = new Audio(asset.realAudioUrl);
        liveAudioEl.playbackRate = state.playbackSpeed || 1;
        liveAudioEl.addEventListener('loadedmetadata', () => {
          if (liveAudioEl && liveAudioEl.duration && quotePlayPct > 0 && quotePlayPct < 99) {
            liveAudioEl.currentTime = (quotePlayPct / 100) * liveAudioEl.duration;
          }
        });
        liveAudioEl.addEventListener('timeupdate', () => {
          if (!liveAudioEl || !liveAudioEl.duration) return;
          quotePlayPct = Math.min(100, (liveAudioEl.currentTime / liveAudioEl.duration) * 100);
          updatePlaybackDOM(asset);
        });
        liveAudioEl.addEventListener('ended', () => {
          quotePlayPct = 100;
          stopPlayback();
          updatePlaybackDOM(asset);
        });
        liveAudioEl.play().catch(() => {
          stopPlayback();
          updatePlaybackDOM(asset);
        });
        return;
      } catch (_) {}
    }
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
      makeNode('codex', 'Codex & Linear', 394, 358, '已同步研发讨论', 'Eng context live', 'asset-acoustics', 'pb-dev-mcp')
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
    if (low.includes('hubspot') || low.includes('deal') || low.includes('blocker') || q.includes('商机') || q.includes('客户卡点') || low.includes('crm')) {
      return {
        userText: q,
        appId: 'hubspot',
        appName: 'HubSpot',
        op: 'UPDATE',
        opCls: 'op-update',
        name: { zh: '商机卡点 ➔ 同步更新推进动作与 Slack', en: 'Deal Blocker ➔ Update Next Step & Slack' },
        trigger: { zh: q || '讨论到客户商机推进卡点与下一步动作', en: q || 'Post-call deal blockers & next steps' },
        target: L('Deals · Next Step 字段更新', 'Deals · Next Step'),
        targetOpts: [L('Deals · Next Step 字段更新', 'Deals · Next Step'), 'Deals · Timeline Notes'],
        fields: L(['自动匹配客户商机', '更新下一步推进动作', '顺带通知作战频道'], ['Match Deal', 'Update Next Step', 'Notify Deal Channel']),
        replyText: L(
          '明白！以后你和同事挂断客户电话、在桌边复盘商机卡点时，我会直接找到对应的 HubSpot 商机，帮你们把下一步推进动作填好，不会碰合同金额。我用今天下午 Acme 的对话先试跑了一条，落进 HubSpot 会长这样：',
          'Got it! After client calls, when you debrief deal blockers by your desk, I’ll match the HubSpot Deal and update Next Step without touching the deal Amount. Here’s a preview using today’s Acme talk:'
        ),
        previewTitle: L('商机更新：Acme Corp（10 台早鸟意向）', 'Deal Updated: Acme Corp (10-Unit Pilot)'),
        previewProps: [
          { k: L('核心卡点', 'Blocker'), v: L('担忧线上录音外泄，要求原声留本机', 'Needs 100% local on-Mac audio storage') },
          { k: L('下一步动作', 'Next Step'), v: L('今晚发本地安全白皮书，周四 15m 演示', 'Send local security brief tonight; 15m demo Thu') },
          { k: L('同步播报', 'Notified'), v: 'Slack #deals-war-room' }
        ],
        safetyText: L('只更新复盘备注与推进动作，绝不修改合同金额，也不外发私密底价讨论。', 'Updates debrief notes & Next Step only — never changes Amount or shares private pricing.')
      };
    }
    if (low.includes('gmail') || low.includes('email') || low.includes('quote') || low.includes('calendar') || q.includes('邮件') || q.includes('报价') || q.includes('日历')) {
      return {
        userText: q,
        appId: 'gmail',
        appName: L('Gmail & 日历', 'Gmail & Calendar'),
        op: 'CREATE DRAFT',
        opCls: 'op-create',
        name: { zh: '口头承诺发邮件 ➔ 自动拟好草稿并预占日历', en: 'Spoken Promise ➔ Gmail Draft & Hold' },
        trigger: { zh: q || '嘴上答应发报价、发资料或约对齐时间', en: q || 'Spoken promises to email or book time' },
        target: L('Drafts 草稿箱（人工确认发送）', 'Gmail Drafts (Manual Send)'),
        targetOpts: [L('Drafts 草稿箱（人工确认发送）', 'Gmail Drafts (Manual Send)'), 'Label: R1 Follow-ups'],
        fields: L(['自动找对收件人', '保留你说的准确数字', '只放草稿箱，绝不代发'], ['Auto Recipient', 'Exact Numbers', 'Drafts Only']),
        replyText: L(
          '好的！以后你嘴上答应给谁发邮件或约时间，我都会按你的原话提前写好草稿放进 Gmail 草稿箱，并顺手把日历空档占好，等你亲自点发送。我拿今天上午那段报价承诺试跑了一条，效果如下：',
          'Got it! Whenever you promise to email someone or set up a meeting, I’ll draft it in Gmail using your exact words and hold a tentative slot—never sending without you. Preview from this morning:'
        ),
        previewTitle: L('草稿：Acme 本地安全架构说明与试点跟进', 'Draft: Acme Local Security Brief & Pilot Follow-up'),
        previewProps: [
          { k: L('收件人', 'To'), v: 'sarah@acme-design.io' },
          { k: L('核心内容', 'Scope'), v: L('本机原声隐私说明 + 独立 Mac 端免费试用', 'Local-only audio spec + standalone Mac trial') },
          { k: L('附带日历预占', 'Calendar Hold'), v: L('下周二 15:00 – 15:30（含 Alex）', 'Next Tue 15:00 – 15:30 (with Alex)') }
        ],
        safetyText: L('严格只保存至 Gmail 草稿箱，永远不会未经你点击自动发出邮件。', 'Saves to Gmail Drafts only — never sends emails automatically.')
      };
    }
    if (low.includes('slack') || low.includes('linear') || low.includes('roadmap') || low.includes('launch') || q.includes('改期') || q.includes('顺延') || q.includes('排期')) {
      return {
        userText: q,
        appId: 'notion',
        appName: 'Notion',
        op: 'QUERY + UPDATE',
        opCls: 'op-update',
        name: { zh: '办公室口头改期 ➔ 直接改原排期不重复建', en: 'Date Pivot ➔ Update Existing Row' },
        trigger: { zh: q || '桌边或白板前口头敲定上线日期顺延或改期', en: q || 'Spoken launch date or milestone shifts' },
        target: L('Q4 Roadmap 排期表 (DB)', 'Q4 Roadmap (DB)'),
        targetOpts: [L('Q4 Roadmap 排期表 (DB)', 'Q4 Roadmap (DB)'), L('Tasks 团队待办库 (DB)', 'Team Tasks (DB)')],
        fields: L(['先找到原来的排期卡片', '直接改新日期（绝不重复新建）', '顺手告知 Slack 远程队友'], ['Match Milestone', 'Update Date In Place', 'Notify Slack']),
        replyText: L(
          '没问题！以后你们在办公室口头拍板改期，我会先去你 Notion 排期表里找到原来的那条项目卡片，直接把日期改掉并写上原因，不会多建一条重复待办。用昨天白板改期那段对话试跑效果如下：',
          'Done! When you shift a launch date in person, I’ll locate the existing Notion roadmap item, update the date with context (zero duplicates), and notify remote teammates. Preview from yesterday:'
        ),
        previewTitle: L('原卡片已更新：R1 Firmware Launch（未新建重复项）', 'Updated In Place: R1 Firmware Launch (0 Duplicates)'),
        previewProps: [
          { k: L('上线日期', 'Launch Date'), v: L('12 月 3 日 ➔ 12 月 10 日', 'Dec 3 ➔ Dec 10') },
          { k: L('改期原因', 'Reason'), v: L('等待硬件小批压测结果', 'Extra week for firmware QA') },
          { k: L('已联动', 'Synced'), v: 'Slack #product · Linear RUT-48' }
        ],
        safetyText: L('只更新对应排期日期与备注，绝不删除任何页面，5 分钟内随时可撤回。', 'Updates date & notes only — never deletes pages, pull back within 5m.')
      };
    }
    if (low.includes('apple') || low.includes('remind') || low.includes('note') || q.includes('提醒') || q.includes('灵感') || q.includes('独处')) {
      const targetId = !isAppHardwareBlocked('apple') ? 'apple' : 'claude';
      return {
        userText: q,
        appId: targetId,
        appName: targetId === 'apple' ? 'Apple Notes & Reminders' : 'Claude',
        op: 'CREATE (LOCAL)',
        opCls: 'op-create',
        name: { zh: '独处随口念叨 ➔ 本机自动分拣提醒与灵感', en: 'Solo Thoughts ➔ Local Mac Notes' },
        trigger: { zh: q || '一个人对着电脑自言自语的提醒或灵感', en: q || 'Solo spoken reminders & ideas' },
        target: targetId === 'apple' ? L('Reminders · 今日行动', 'Reminders · Today') : 'Project · R1 Product Core',
        targetOpts: targetId === 'apple' ? [L('Reminders · 今日行动', 'Reminders · Today'), L('Notes · 24h 灵感箱', 'Notes · 24h Sparks')] : ['Project · R1 Product Core'],
        fields: L(['带时间自动设提醒', '零散点子收进灵感箱', '100% 留在本机不出门'], ['Timed Reminders', 'Private Notes', '100% On-Device']),
        replyText: L(
          '懂了！以后你一个人自言自语时，我会直接在本机帮你拆开：带时间点的放进提醒事项，零散灵感放进备忘录，全程不走云端，团队管理员完全看不到。用今天早上的独白试跑如下：',
          'Understood! When you speak solo at your desk, I’ll sort timed items into Apple Reminders and ideas into Apple Notes locally — zero cloud sync, invisible to Admins. Preview from this morning:'
        ),
        previewTitle: L('本机已拆分为 2 条私密记录（零云端经手）', 'Sorted Locally into 2 Private Items (Zero Cloud)'),
        previewProps: [
          { k: L('提醒事项', 'Reminders'), v: L('今日 17:00 · 续费 rutta.io 域名', 'Today 17:00 · Renew rutta.io domain') },
          { k: L('备忘录灵感', 'Notes'), v: L('弱网重传退避间隔改 15 秒，省电 20%', 'Cap retry backoff at 15s (~20% battery)') },
          { k: L('隐私级别', 'Privacy'), v: L('仅本机可见', 'Mac Local Only') }
        ],
        safetyText: L('100% 在本机 Mac 完成写入，团队空间和管理员永远不可见。', '100% local on your Mac — invisible to workspace and Admins.')
      };
    }
    return {
      userText: q,
      appId: 'notion',
      appName: 'Notion',
      op: 'CREATE',
      opCls: 'op-create',
      name: { zh: '客户吐槽与反馈 ➔ 自动记进「用户原声库」', en: 'Customer Feedback ➔ Notion VoC' },
      trigger: { zh: q || '我和同事聊到的客户吐槽、顾虑或产品原声', en: q || 'Customer feedback & blockers' },
      target: L('用户原声库 VoC (DB)', 'Customer VoC (DB)'),
      targetOpts: [L('用户原声库 VoC (DB)', 'Customer VoC (DB)'), L('Tasks 团队待办库 (DB)', 'Team Tasks (DB)'), L('Wiki · 产品定位与决策 (Page)', 'Wiki · Product Decisions (Page)')],
      fields: L(['自动填客户名', '自动标紧急程度', '提炼真实原话卡点'], ['Auto Account', 'Priority Tag', 'Key Blocker']),
      replyText: L(
        '明白！以后听到你和同事聊到客户吐槽或真实顾虑，我不会把它堆进待办，而是直接记进你 Notion 的「用户原声库」，并顺手填好客户名和紧急度。我拿今天下午 Acme 那段对话先给你试跑了一条，看看合不合你心意：',
        'Got it! Whenever customer concerns come up, instead of cluttering Tasks, I’ll log them cleanly in your Notion "Customer VoC" database with account and priority. Preview from today’s Acme chat:'
      ),
      previewTitle: L('新记录：客户担忧线上录音外泄，要求原声留存本机 Mac', 'New Entry: Customer Requires 100% On-Mac Audio Storage'),
      previewProps: [
        { k: L('客户', 'Account'), v: 'Acme Corp' },
        { k: L('紧急程度', 'Priority'), v: L('高紧急', 'High') },
        { k: L('跟进人', 'Owner'), v: 'Maya Lin' },
        { k: L('原声来源', 'Source'), v: L('今天 15:04 · 桌边复盘', 'Today 15:04 · Desk Debrief') }
      ],
      safetyText: L('只往你指定的 Notion 表新建记录，不会碰其他私密页面，也绝不删除旧数据。', 'Adds rows only to your chosen Notion DB — never touches private pages or deletes data.')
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
    const focusDelivery = focusAsset?.deliveries?.find((d) => d.appId === focusNode.id || (focusNode.id === 'codex' && d.appId === 'linear')) || null;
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
      codex: { base: 'rgba(129, 140, 248, 0.42)', active: '#818CF8', flow: '#C7D2FE', dot: '#818CF8' }
    };
    const APP_ARCHETYPES = {
      claude: L('MCP 上下文', 'MCP Context'),
      gmail: L('草稿 & 占位', 'Draft & Hold'),
      notion: L('原位更新', 'In-Place'),
      hubspot: L('金额锁定', 'Deal Lock'),
      slack: L('3 行简讯', '3-Line Digest'),
      apple: L('0ms 本机', '0ms Local'),
      codex: L('编程 MCP', 'Dev MCP')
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
    const liveDemoBtnHTML = `<button type="button" class="oi-v32-demo-btn" data-live-demo="${focusNode.id}:">${ICONS.playCircle}<span>${L('演示', 'Preview')}</span></button>`;

    const inlineSwitchesHTML = `
      <div class="oi-v32-switches">
        <div class="oi-v32-sw-head">
          <span>${L('自动同步项', 'Auto-Sync Items')}</span>
          <span>${isFocusConnected ? L(`${activeRouteCount} / ${focusRoutes.length} 已开启`, `${activeRouteCount} / ${focusRoutes.length} active`) : (focusNode.hwBlocked ? L('需个人 R1', 'Needs Personal R1') : (focusNode.isTeam && !isAdmin() ? L('管理员已暂停', 'Paused by Admin') : L('连接后可开关', 'Connect to toggle')))}</span>
        </div>
        <div class="oi-v32-sw-box">
          ${focusRoutes.map((rt) => `
            <div class="oi-v32-sw-row ${rt.enabled && isFocusConnected ? '' : 'is-off'}">
              <span class="oi-sw-name">${esc(pick(rt.feature) || pick(rt.name))}</span>
              ${isFocusConnected
                ? `<button type="button" class="switch" style="transform:scale(0.74);flex-shrink:0;" data-toggle-route="${focusNode.id}:${rt.id}" role="switch" aria-checked="${rt.enabled}" aria-label="${esc(pick(rt.feature) || pick(rt.name))}"></button>`
                : `<span style="color:#FCD34D;display:inline-flex;align-items:center;flex-shrink:0;" title="${L('暂不可开关', 'Locked')}">${ICONS.lock}</span>`}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    let statusColor = '#86EFAC';
    let statusSub = '';
    let previewCardHTML = '';
    let footerBtnsHTML = '';

    if (isFocusGmailNudge) {
      statusColor = '#FCD34D';
      statusSub = L('● 待连接 · 捕捉到 1 封草稿', '● Pending · 1 draft matched');
      const slotResolved = state.gcalSlot === '16:00';
      previewCardHTML = `
        <div class="oi-v32-preview is-pending">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>Drafts · sarah@acme-design.io</span></span>
            <span class="oi-pv-time">11:15</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${L('发送 Acme 试点方案，并预占下周二复盘', 'Send Acme pilot quote & hold Tuesday review')}</div>
            <div class="oi-pv-text">${L('仅存 Gmail 草稿箱等待你点击发送，绝不代发。', 'Saved strictly to Gmail Drafts — never auto-sends.')}</div>
            <div class="oi-conflict-bar ${slotResolved ? 'is-resolved' : ''}">
              <span>${slotResolved ? L('✓ 日历已避开冲突：周二 16:00', '✓ Conflict cleared: Tue 16:00') : L('周二 15:00 与设计评审冲突', 'Tue 15:00 conflicts w/ Design Review')}</span>
              <button type="button" class="oi-conflict-btn" id="btn-hub-resolve-slot">${slotResolved ? L('恢复 15:00', 'Reset') : L('改到 16:00', 'Use 16:00')}</button>
            </div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-glow oi-btn-amber" style="flex:1;" id="btn-hub-fire-gmail">${L('连接并存草稿', 'Connect & Draft')}</button>
        <button type="button" class="oi-btn-ghost" data-hub-ask-agent="${focusAsset.id}">${L('问 Agent', 'Ask Agent')}</button>
      `;
    } else if (!isFocusConnected) {
      statusColor = '#FCD34D';
      statusSub = focusNode.hwBlocked
        ? L('● 需配发个人 R1', '● Requires Personal R1')
        : focusNode.isTeam && !isAdmin()
          ? L('● 管理员已暂停', '● Paused by Admin')
          : L('● 未连接 · 暂不同步', '● Not Connected');
      const pvBarLabel = focusNode.hwBlocked
        ? L('Mac 本机备忘录与提醒', 'Mac Local Notes & Reminders')
        : (fConn?.target || focusNode.name);
      const pvTitle = focusNode.hwBlocked
        ? L('仅声纹参与暂无法直接写入本机', 'Voice-only seats cannot write locally yet')
        : focusNode.isTeam && !isAdmin()
          ? L('团队共享同步已由管理员暂停', 'Shared team sync paused by Admin')
          : L(`连上 ${focusNode.name} 后，讨论完自动整理进去`, `Connect ${focusNode.name} to auto-sync talks`);
      const pvDesc = focusNode.hwBlocked
        ? L('管理员在「团队 R1 设备」为你配发个人 R1 后，即可 0ms 本机私密写入 Apple Notes 与提醒事项。', 'Once your Admin assigns a personal R1, private local notes and reminders sync in 0 ms.')
        : focusNode.isTeam && !isAdmin()
          ? L('由团队管理员 Maya 统一开关；重新开启后下方同步项会自动恢复。', 'Managed workspace-wide by Admin Maya; your sync toggles restore automatically once re-enabled.')
          : (pick(fConn?.trustBrief) || L('最小权限授权，随时可单独开关或断开。', 'Least-privilege access — pause or disconnect anytime.'));
      previewCardHTML = `
        <div class="oi-v32-preview is-pending">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(pvBarLabel)}</span></span>
            <span class="oi-pv-time">${focusNode.isTeam ? L('团队共享', 'Team') : L('个人工具', 'Personal')}</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${esc(pvTitle)}</div>
            <div class="oi-pv-text">${esc(pvDesc)}</div>
          </div>
        </div>
      `;
      footerBtnsHTML = canAuthHere
        ? `<button type="button" class="oi-btn-glow oi-btn-amber" style="flex:1;" id="btn-hub-connect-focus" data-connect-app="${focusNode.id}">${focusNode.isTeam ? L(`开启团队 ${focusNode.name}`, `Enable Team ${focusNode.name}`) : L(`立即连接 ${focusNode.name}`, `Connect ${focusNode.name}`)}</button>
           <button type="button" class="oi-btn-ghost" data-go-apps="manual" data-cw-app="${focusNode.id}">${L('去 App 页', 'Apps')}</button>`
        : `<button type="button" class="oi-btn-glow" style="flex:1;" data-live-demo="${focusNode.id}:">${L('看效果演示', 'Live Preview')}</button>
           <button type="button" class="oi-btn-ghost" data-go-apps="manual" data-cw-app="${focusNode.id}">${L('去 App 页', 'Apps')}</button>`;
    } else if (activeRouteCount === 0) {
      statusColor = '#FCD34D';
      statusSub = L('● 已连接 · 同步已暂停', '● Connected · Sync Paused');
      previewCardHTML = `
        <div class="oi-v32-preview is-pending">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(fConn?.target || focusNode.name)}</span></span>
            <span class="oi-pv-time">${L('已暂停', 'Paused')}</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${L(`${focusNode.name} 已暂停自动写入`, `${focusNode.name} auto-sync is paused`)}</div>
            <div class="oi-pv-text">${L('打开下方任意同步开关，下次聊到对应主题就会自动整理进去。', 'Turn on any sync switch below to resume automatic updates.')}</div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-ghost" style="flex:1;" data-go-apps="manual" data-cw-app="${focusNode.id}">${L('在 App 页管理设置 →', 'Manage in Apps & Sync →')}</button>
      `;
    } else if (focusDelivery && focusAsset) {
      statusColor = '#86EFAC';
      statusSub = `● ${pick(focusDelivery.badge)}`;
      const firstLine = pick(focusDelivery.bodyLines[0] || { zh: '', en: '' }).replace(/^☐\s*/, '');
      const whyNotLine = focusAsset.keyFact?.whyNot ? pick(focusAsset.keyFact.whyNot) : '';
      let chipsHTML = '';
      if (focusNode.id === 'notion') {
        chipsHTML = `<span class="oi-pv-chip is-accent">${L('12/3 → 12/10', 'Dec 3 → Dec 10')}</span><span class="oi-pv-chip is-green">${L('原位更新 · 0 重复', 'In-Place · 0 Dupes')}</span>`;
      } else if (focusNode.id === 'claude') {
        chipsHTML = `<span class="oi-pv-chip is-accent">r1-brief.md</span><span class="oi-pv-chip is-green">${L('已合并 2 段', '2 Clips Merged')}</span>`;
      } else if (focusNode.id === 'hubspot') {
        chipsHTML = `<span class="oi-pv-chip is-accent">${L('金额只读锁定', 'Amount Locked')}</span><span class="oi-pv-chip is-green">${L('仅桌边复盘', 'Desk Debrief Only')}</span>`;
      } else if (focusNode.id === 'slack') {
        chipsHTML = `<span class="oi-pv-chip is-green">${L('3 行摘要', '3-Line Digest')}</span><span class="oi-pv-chip">${L('不 @channel', 'No @channel')}</span>`;
      } else if (focusNode.id === 'apple') {
        chipsHTML = `<span class="oi-pv-chip is-accent">${L('0ms 本机写入', '0ms Local')}</span><span class="oi-pv-chip">${L('管理员不可见', 'Admin Invisible')}</span>`;
      } else if (focusNode.id === 'codex') {
        chipsHTML = `<span class="oi-pv-chip is-accent">R1-108 → Done</span><span class="oi-pv-chip is-green">${L('零源码上传', '0 Code Upload')}</span>`;
      } else {
        chipsHTML = `<span class="oi-pv-chip is-green">${L('已自动同步', 'Auto-Synced')}</span>`;
      }
      previewCardHTML = `
        <div class="oi-v32-preview">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(pick(focusDelivery.destTitle))}</span></span>
            <span class="oi-pv-time">${esc(pick(focusAsset.when))}</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${esc(pick(focusAsset.shortTitle))}</div>
            <div class="oi-pv-text">${esc(firstLine)}</div>
            ${whyNotLine && ['claude', 'notion', 'hubspot', 'codex'].includes(focusNode.id)
              ? `<div class="oi-pv-whynot"><strong>${L('为什么不选原方案：', 'Why not B:')}</strong> ${esc(whyNotLine)}</div>`
              : ''}
            <div class="oi-pv-chips">${chipsHTML}</div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-glow" style="flex:1;" data-hub-ext="${esc(focusDelivery.appName)}" data-hub-dest="${esc(pick(focusDelivery.destTitle))}">${esc(pick(focusDelivery.ctaLabel))}</button>
        <button type="button" class="oi-btn-ghost" data-hub-ask-agent="${focusAsset.id}">${L('问 Agent', 'Ask Agent')}</button>
      `;
    } else {
      statusColor = '#86EFAC';
      statusSub = L('● 已连接 · 等待新讨论', '● Connected · Ready');
      previewCardHTML = `
        <div class="oi-v32-preview">
          <div class="oi-pv-bar">
            <span class="oi-pv-target"><i></i><span>${esc(fConn?.target || focusNode.name)}</span></span>
            <span class="oi-pv-time">${L('待命中', 'Standby')}</span>
          </div>
          <div class="oi-pv-body">
            <div class="oi-pv-title">${L('今天暂无新的同步内容', 'No new syncs yet today')}</div>
            <div class="oi-pv-text">${L(`已开启下方 ${activeRouteCount} 项自动同步，下次聊到对应主题时会自动整理写入。`, `${activeRouteCount} auto-sync rules active — next relevant talk will sync automatically.`)}</div>
          </div>
        </div>
      `;
      footerBtnsHTML = `
        <button type="button" class="oi-btn-glow" style="flex:1;" data-live-demo="${focusNode.id}:">${L('看效果演示', 'Live Preview')}</button>
        <button type="button" class="oi-btn-ghost" data-go-apps="manual" data-cw-app="${focusNode.id}">${L('去 App 页', 'Apps')}</button>
      `;
    }

    const inspectorBody = `
      <div class="oi-head">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          ${renderToolMark(focusNode.id)}
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;">
              <strong style="font-size:13.5px;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(focusDelivery && isFocusConnected && activeRouteCount > 0 ? focusDelivery.appName : focusNode.name)}</strong>
              <span class="oi-arch-pill">${esc(APP_ARCHETYPES[focusNode.id] || '')}</span>
            </div>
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
          <span class="gs-kicker">${ICONS.spark}<span>${L('新手 3 步上手', 'Quick Start')}</span></span>
          <div class="gs-steps">
            <button type="button" class="gs-step-chip ${voiceDone ? 'is-done' : ''}" id="gs-step-voice">
              <i>${voiceDone ? '✓' : '1'}</i>
              <span>${voiceDone ? L('已绑定本机声纹', 'Voice Enrolled') : L('3 秒录本机声纹', '3s Voice Setup')}</span>
            </button>
            <button type="button" class="gs-step-chip ${demoDone ? 'is-done' : ''}" id="gs-step-demo">
              <i>${demoDone ? '✓' : '2'}</i>
              <span>${demoDone ? L('已看懂真实写入效果', 'Preview Watched') : L('看一次真实写入演示', 'Watch Live Preview')}</span>
            </button>
            <button type="button" class="gs-step-chip ${activeAppCount >= 1 ? 'is-done' : ''}" id="gs-step-apps">
              <i>${activeAppCount >= 1 ? '✓' : '3'}</i>
              <span>${activeAppCount >= 1 ? L(`已启用 ${activeAppCount} 个常用 App`, `${activeAppCount} Apps Active`) : L('按需连接常用 App', 'Connect Daily Apps')}</span>
            </button>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="btn btn-ghost btn-sm" id="gs-open-wizard">${L('重看开箱引导', 'Replay Setup')}</button>
          <button type="button" class="btn-icon" id="gs-dismiss" title="${L('收起新手引导', 'Dismiss')}" aria-label="${L('收起', 'Dismiss')}">${ICONS.close}</button>
        </div>
      </section>
    ` : '';

    const assistBlockHTML = assistOpen ? `
          <section class="assist-hub" id="nl-compiler-section">
            <div class="assist-head">
              <div class="assist-title-group">
                <div class="assist-orb">${ICONS.spark}</div>
                <div>
                  <h2>${L('自定义同步规则', 'Custom Sync Rules')}</h2>
                  <p>${L('除了常用同步，也可以直接用大白话告诉 R1 你的习惯，确认预览后自动生效。', 'Describe a custom rule in plain words — preview once and let it run quietly.')}</p>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <button type="button" class="btn btn-ghost btn-sm" data-go-apps="prompt">${L('让 AI 自动帮你接入 →', 'AI Auto-Connect →')}</button>
                <button type="button" class="btn btn-default btn-sm" id="btn-collapse-assist">${L('收起 ▴', 'Collapse ▴')}</button>
              </div>
            </div>

            <div class="assist-input-bar">
              <input type="text" id="nl-rule-input" value="${esc(state.ruleCompilerInput)}" placeholder="${L('例如：以后聊到的客户吐槽，不要进待办，直接写入 Notion「用户原声库」并标出紧急度…', 'Try: Save customer feedback into my Notion VoC database with Priority…')}">
              <button type="button" class="assist-send-btn" id="btn-compile-rule">${L('试跑预览 ↵', 'Preview ↵')}</button>
            </div>

            <div class="assist-prompts-row">
              <span style="font-size:11.5px;color:var(--label-3);">${L('快捷示例：', 'Examples:')}</span>
              <button type="button" class="assist-prompt-chip" data-nl-ex="${L('以后我和同事聊到的客户吐槽，不要进待办，直接记进 Notion「用户原声库」并标出紧急度', 'Save customer feedback into Notion Customer VoC database with Priority')}">${renderToolMark('notion', 'sm')}<span>${L('客户吐槽 → Notion「用户原声库」', 'Feedback → Notion VoC')}</span></button>
              <button type="button" class="assist-prompt-chip" data-nl-ex="${L('嘴上答应发报价邮件或约时间时，提前帮我写好 Gmail 草稿并占好日历', 'Draft Gmail quote emails and hold Calendar slots whenever I promise one')}">${renderToolMark('gmail', 'sm')}<span>${L('报价承诺 → Gmail Drafts + Calendar', 'Quote Promise → Gmail & Cal')}</span></button>
              <button type="button" class="assist-prompt-chip" data-nl-ex="${L('办公室口头改期时，直接改 Notion 原排期日期并通知 Slack，不要重复新建', 'When we shift a launch date, update the existing Notion Roadmap row and notify Slack')}">${renderToolMark('slack', 'sm')}<span>${L('口头改期 → 更新 Roadmap 原行', 'Date Pivot → Update Roadmap')}</span></button>
            </div>

            ${draft ? `
              <div class="assist-conversation" id="compiled-rule-preview">
                <div class="assist-user-bubble">${esc(draft.userText)}</div>
                <div class="assist-reply-wrap">
                  <div class="assist-orb" style="width:28px;height:28px;border-radius:9px;">${ICONS.spark}</div>
                  <div class="assist-reply-body">
                    <div class="assist-reply-text">${esc(draft.replyText)}</div>

                    <div class="wysiwyg-card">
                      <div class="wc-bar">
                        <div style="display:flex;align-items:center;gap:8px;">
                          ${renderToolMark(draft.appId, 'sm')}
                          <strong style="font-size:12.5px;color:var(--ink);">${esc(draft.appName)} · ${esc(humanOpLabel(draft.op))}</strong>
                          <span class="tag tag-green" style="height:20px;font-size:10.5px;">${L('试跑预览', 'Preview')}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                          <span style="font-size:11.5px;color:var(--label-3);">${L('写入目标：', 'Target:')}</span>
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
                               <button type="button" class="btn btn-default btn-sm" data-live-demo="${draft.appId}:">${ICONS.playCircle}<span>${L('真实界面演示', 'Live Preview')}</span></button>
                               <button type="button" class="btn btn-default btn-sm" id="btn-discard-compiled">${t('cancel')}</button>
                               <button type="button" class="btn btn-primary btn-sm" id="btn-mount-compiled-rule">${ICONS.check}<span>${L('开启自动同步', 'Enable Rule')}</span></button>
                             </div>`
                          : `<span style="font-size:11.5px;color:#B45309;display:inline-flex;align-items:center;gap:5px;">${ICONS.lock}<span>${L(`需先连接 ${draft.appName} 后启用此规则`, `Connect ${draft.appName} first to enable`)}</span></span>
                             <div style="display:flex;align-items:center;gap:8px;">
                               <button type="button" class="btn btn-default btn-sm" data-live-demo="${draft.appId}:">${ICONS.playCircle}<span>${L('真实界面演示', 'Live Preview')}</span></button>
                               <button type="button" class="btn btn-default btn-sm" id="btn-discard-compiled">${t('cancel')}</button>
                               <button type="button" class="btn btn-primary btn-sm" id="btn-connect-then-mount">${L(`先连接 ${draft.appName} 并启用 →`, `Connect ${draft.appName} →`)}</button>
                             </div>`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ` : ''}
          </section>
    ` : `
          <section class="hub-agent-bar" id="nl-compiler-collapsed">
            <div class="hab-left">
              <span class="hab-mark">${ICONS.agent}</span>
              <input type="text" id="hub-quick-agent-input" class="hab-input" placeholder="${L('向 Agent 提问今日讨论，或一句话新增同步规则…', 'Ask Agent about today’s talks or add a sync rule…')}">
            </div>
            <div class="hab-actions">
              <button type="button" class="hab-chip" data-hub-agent-q="${L('为什么把上线改到 12 月 10 日？', 'Why did launch move to Dec 10?')}">${L('为什么改到 12/10？', 'Why Dec 10?')}</button>
              <button type="button" class="hab-chip" data-hub-agent-q="${L('把 Acme 复盘发到 HubSpot 和 Gmail', 'Draft Acme debrief for HubSpot & Gmail')}">${L('Acme 草稿', 'Acme Drafts')}</button>
              <button type="button" class="btn btn-default btn-sm" id="btn-expand-assist">${L('自定义规则 ▾', 'Rules ▾')}</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-hub-open-agent">${L('进入 Agent →', 'Open Agent →')}</button>
            </div>
          </section>
    `;

    root.innerHTML = `
      <header class="pane-bar">
        <div class="pb-title">
          <span>${esc(t('navHub'))}</span>
          <span class="pb-meta">${L('后台静默同步 · 按工具差异化分发', 'Quiet background sync · Tailored per app')}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default btn-sm" id="btn-bar-open-agent">${ICONS.agent}<span>Agent</span></button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-go-connect-apps">${ICONS.plus}<span>${L('管理 App', 'Apps')}</span></button>
          ${renderHardwareCapsuleHTML()}
        </div>
      </header>

      <div class="scroll-y">
        <div class="page-wrap" style="gap:14px;">
          ${guideStripHTML}

          <section class="orbital-hero">
            <div class="orbital-stage-col">
              <div class="os-topbar">
                <div class="os-live-badge">
                  <span class="led-dot ${!dev ? (signedInMember().visibility === 'pause30' ? 'is-off' : 'is-ready') : isMuted ? 'is-muted' : 'is-ready'}"></span>
                  <span>${!dev
                    ? (signedInMember().visibility === 'pause30' ? L('声纹已暂停 30m', 'Voice paused 30m') : L('仅声纹参与 · 团队 R1 识别中', 'Voice only · Team R1s active'))
                    : isMuted
                      ? L('R1 已物理静音', 'R1 Hardware Muted')
                      : state.deliveryPolicy === 'confirm-first'
                        ? L('确认后再发送', 'Confirm before sync')
                        : L('24h 自动同步中', '24h Auto-Sync Active')}</span>
                  <code>${dev ? L(`今日过滤 ${state.filteredNoiseToday} 段杂音`, `${state.filteredNoiseToday} noise clips dropped`) : L('由会议室与同事 R1 识别', 'Captured by room & team R1s')}</code>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <button type="button" class="os-btn-pulse" id="btn-fire-pulse">${ICONS.bolt}<span>${L('演示同步', 'Test Sync')}</span></button>
                  <button type="button" class="os-btn-connect" id="btn-stage-add-app">${ICONS.plus}<span>${L('连接 App', 'Add App')}</span></button>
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
                    <strong>${dev ? `${finishLabel(dev.finish)} R1` : L('共享团队 R1', 'Team R1s')}</strong>
                    <small>${!dev ? L('仅声纹参与', 'VOICE ONLY') : isMuted ? 'MUTED' : L('24H 在线', '24H ON')}</small>
                  </div>
                </div>

                ${nodes.map((nd) => {
                  const badgeTxt = nd.hwBlocked
                    ? L('· 需个人R1', '· Needs R1')
                    : !nd.isConn
                      ? (nd.isTeam && !isAdmin() ? L('· 已暂停', '· Paused') : L('· 未连接', '· Off'))
                      : nd.activeCnt === 0
                        ? L('· 已暂停', '· Paused')
                        : L(`· ${nd.activeCnt}项`, `· ${nd.activeCnt}`);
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
      showToast(L(`已连接 ${connectorById(aid)?.name || aid}，自动同步已开启`, `Connected ${connectorById(aid)?.name || aid} — auto-sync enabled`));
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
      const rn = pick(rt.feature) || pick(rt.name);
      showToast(L(`已${enabledNow ? '开启' : '暂停'}「${rn}」`, `${enabledNow ? 'Enabled' : 'Paused'} "${rn}"`));
    }));

    $$('[data-route-target]', root).forEach((sel) => sel.addEventListener('change', () => {
      const [appId, rtId] = sel.dataset.routeTarget.split(':');
      const rt = (state.appRoutes[appId] || []).find((r) => r.id === rtId);
      if (!rt) return;
      rt.target = sel.value;
      showToast(L(`已切换发往「${rt.target}」`, `Target switched to "${rt.target}"`));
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
      state.ruleCompilerInput = val || L('以后我和同事聊到的客户吐槽，不要进待办，直接记进 Notion「用户原声库」并标出紧急度', 'Save customer feedback into Notion Customer VoC database with Priority');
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
      showToast(L(`先在「App 与同步」连接 ${d.appName}，连好后即可开启此规则`, `Connect ${d.appName} in Apps & Sync to enable this rule`));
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
        feature: d.appId === 'notion' ? { zh: 'Database · 用户原声库', en: 'Database · VoC' } : d.name,
        scopeTag: { zh: d.target.replace(/\s*\(DB\)|\s*\(Page\)/g, ''), en: d.target.replace(/\s*\(DB\)|\s*\(Page\)/g, '') },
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
        kicker: L('Rutta R1 · 新规则已生效', 'Rutta R1 · Rule Enabled'),
        title: L(`已开启「${pick(d.name)}」`, `Enabled "${pick(d.name)}"`),
        desc: L(`以后聊到相关内容，R1 会 24h 自动整理好写入 ${d.appName}（${d.target}），无需再来操作。`, `R1 will now automatically sync matching talks into ${d.appName} (${d.target}).`),
        primaryLabel: L('好的', 'Done'),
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
        kicker: L('Rutta R1 · 刚刚自动同步', 'Rutta R1 · Synced Just Now'),
        title: L('刚才与 Maya 的讨论已同步到 Claude 与 Notion', 'Your talk with Maya synced to Claude & Notion'),
        desc: L('打开 Claude 即可直接接着聊，音频仅留存在你的本机 Mac。', 'Open Claude to pick up seamlessly — raw audio stays on your Mac.'),
        secondaryLabel: t('mbpPullbackBtn'),
        onSecondary: pullbackRecent5mToPrivate,
        primaryLabel: L('打开 Claude ↗', 'Open Claude ↗'),
        onPrimary: () => showToast(L('正在打开 Claude · Project「R1 Product Core」', 'Opening Claude · Project "R1 Product Core"'))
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

    $('#btn-hub-resolve-slot', root)?.addEventListener('click', () => {
      state.gcalSlot = state.gcalSlot === '16:00' ? '15:00' : '16:00';
      renderView();
      showToast(state.gcalSlot === '16:00'
        ? L('已避开设计评审，日历预占调整为周二 16:00', 'Shifted tentative hold to Tue 16:00')
        : L('已恢复为周二 15:00', 'Reset to Tue 15:00'));
    });

    $('#btn-bar-open-agent', root)?.addEventListener('click', () => {
      state.activeTab = 'agent';
      renderAll();
    });

    $('#btn-hub-open-agent', root)?.addEventListener('click', () => {
      const q = ($('#hub-quick-agent-input', root)?.value || '').trim();
      state.activeTab = 'agent';
      if (q) { submitAgentPrompt(q); return; }
      renderAll();
    });

    $('#hub-quick-agent-input', root)?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim();
        state.activeTab = 'agent';
        if (q) { submitAgentPrompt(q); return; }
        renderAll();
      }
    });

    $$('[data-hub-agent-q]', root).forEach((b) => b.addEventListener('click', () => {
      state.activeTab = 'agent';
      state.agentScope = 'today';
      submitAgentPrompt(b.dataset.hubAgentQ);
    }));

    $$('[data-hub-ask-agent]', root).forEach((b) => b.addEventListener('click', () => {
      state.agentScope = b.dataset.hubAskAgent || 'today';
      state.activeTab = 'agent';
      renderAll();
    }));

    $$('[data-hub-ext]', root).forEach((b) => b.addEventListener('click', () => {
      showToast(L(`正在打开 ${b.dataset.hubExt} → ${b.dataset.hubDest}`, `Opening ${b.dataset.hubExt} → ${b.dataset.hubDest}`));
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
   * V42 DEFAULT HOME (DAY-30 REAL SOFTWARE): 今日记录与分发 (TODAY)
   * Zero flashy orbital demo — pure macOS efficiency:
   * Quick Prompt + Long Session + 24h Ambient | Lightweight R1/Stereo Bar |
   * Left Chronological Feed + Right Audio, Transcript, Export & Tailored Dispatch
   * ===================================================================== */
  let liveRecTimer = null;

  function stopLiveSessionCapture(saveClip = true) {
    if (liveRecTimer) { clearInterval(liveRecTimer); liveRecTimer = null; }
    const elapsed = Math.max(4, state.liveRecSec || 4);
    state.isRecordingLive = false;
    state.liveRecSec = 0;
    if (saveClip) {
      const me = signedInMember();
      const newId = `asset-live-${Date.now().toString(36)}`;
      const durStr = formatSec(elapsed);
      state.assets.unshift({
        id: newId,
        captureKind: 'session',
        timelineDay: 'today',
        hourPos: 15.35,
        dayGroup: { zh: '今天 · 今日记录', en: 'Today' },
        visibility: 'private',
        playbookId: 'pb-claude',
        stitchedSpan: { zh: `刚刚录制 ${durStr} · 本机落盘 · 耳机保持立体声`, en: `Recorded ${durStr} · Saved locally · Stereo locked` },
        capturedBars: me?.deviceId ? [me.deviceId] : [],
        when: { zh: '刚刚', en: 'Just now' },
        dateFull: { zh: '今天 刚刚 · 长会话录制', en: 'Today Just now · Long Session' },
        duration: durStr,
        durationSec: elapsed,
        pinPct: 50,
        pinLabel: { zh: '00:02 刚保存', en: '00:02 Saved' },
        shortTitle: { zh: '新录制会话：产品迭代思路整理', en: 'New Session: Product Iteration Notes' },
        title: { zh: '刚刚录制的工作思路：先做实日常录音与导出，再强化跨 App 分发', en: 'Fresh Session: Nail daily capture & export first, then deepen per-app dispatch' },
        keyFact: {
          kicker: { zh: '刚保存在本机 Mac · 确认后再发往团队工具', en: 'SAVED LOCALLY ON MAC · CONFIRM BEFORE TEAM APPS' },
          before: { zh: '刚录完的口述思路', en: 'Raw spoken session' },
          after: { zh: '已整理摘要并待你确认分发', en: 'Structured summary ready for dispatch' },
          whyNot: { zh: '本机实时落盘缓冲，绝不因网络波动或崩溃丢失录音', en: 'Written directly to local disk buffer — zero cloud-outage loss' },
          note: { zh: '原始录音已加密保存在本机 Mac，你可以直接导出 Markdown、问 Agent，或一键同步到 Claude / Notion。', en: 'Raw audio saved locally on Mac. Export .md, ask Agent, or dispatch to Claude/Notion anytime.' }
        },
        participants: [{ memberId: me.id, sharePct: 100 }],
        deliveries: [
          {
            appId: 'claude',
            appName: 'Claude',
            badge: { zh: '待确认草稿', en: 'Draft Ready' },
            destTitle: 'Project · R1 Product Core',
            bodyLines: [
              { zh: '已提炼本次会话的核心决策与待办，确认后写入 Claude 项目背景。', en: 'Extracted key decisions & follow-ups — confirm to sync to Claude Project.' }
            ],
            ctaLabel: { zh: '确认写入 Claude', en: 'Sync to Claude' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: L('刚刚', 'Just now'), actorId: me.id, zh: `完成 ${durStr} 本机会话录制（输入：${state.micInputMode === 'mac' ? 'Mac 内置麦' : '星光色 R1'}，耳机保持立体声）`, en: `Saved ${durStr} local session (Input: ${state.micInputMode === 'mac' ? 'Mac Mic' : 'Starlight R1'}, Stereo locked)` }
        ],
        transcript: [
          { sec: 1, ts: '00:01', speakerId: me.id, zh: '把今天录音软件首屏直接做成真实工作流：左边看所有口述和长讨论，右边直接听原声、导出 Markdown、确认草稿。', en: 'Make the home screen a real daily workspace: chronological captures on the left, audio, Markdown export & tailored drafts on the right.' }
        ]
      });
      state.selectedAssetId = newId;
      state.todayFilter = 'all';
      showToast(L(`已保存 ${durStr} 会话到本机今日记录`, `Saved ${durStr} session locally to Today`));
    }
    renderAll();
  }

  function triggerQuickPromptCapture() {
    if (state.isRecordingLive) { stopLiveSessionCapture(true); return; }
    const me = signedInMember();
    playSwitchClick(false);
    const newId = `asset-prompt-${Date.now().toString(36)}`;
    state.assets.unshift({
      id: newId,
      captureKind: 'prompt',
      timelineDay: 'today',
      hourPos: 15.38,
      dayGroup: { zh: '今天 · 今日记录', en: 'Today' },
      visibility: 'private',
      playbookId: 'pb-dev-mcp',
      stitchedSpan: { zh: '快速口述 9 秒 · 本机 STT · 耳机立体声未降级', en: '9s Quick Prompt · Local STT · Stereo A2DP Kept' },
      capturedBars: me?.deviceId ? [me.deviceId] : [],
      when: { zh: '刚刚', en: 'Just now' },
      dateFull: { zh: '今天 刚刚 · 快速口述', en: 'Today Just now · Quick Prompt' },
      duration: '00:09',
      durationSec: 9,
      pinPct: 50,
      pinLabel: { zh: '00:04 短指令', en: '00:04 Prompt' },
      shortTitle: { zh: '给 Claude：把今天 3 条客户反馈整理成发版清单', en: 'Claude Prompt: Turn today’s 3 user notes into a release list' },
      title: { zh: '快速口述：结合今天讨论，帮我列一份 3 项以内的高优改动清单', en: 'Quick Prompt: Summarize today’s discussions into a top-3 release checklist' },
      keyFact: {
        kicker: { zh: '快速口述 · 已自动去口癖并就绪', en: 'QUICK PROMPT · CLEANED LOCALLY' },
        before: { zh: '口述原始语音 (9s)', en: 'Raw voice (9s)' },
        after: { zh: '可直接粘贴或 MCP 直连 Claude / Codex', en: 'Ready to copy or mount via Claude / Codex MCP' },
        whyNot: { zh: '零云端截屏、不抢蓝牙耳机麦，9 秒完成本机转写', en: 'Zero screen capture, headphones stayed stereo — transcribed locally in 9s' },
        note: { zh: '已整理为干净提示词，点击右侧按钮一键复制或直接交给 Agent 执行。', en: 'Cleaned into a crisp prompt — copy in 1 click or hand straight to Agent.' }
      },
      participants: [{ memberId: me.id, sharePct: 100 }],
      deliveries: [
        {
          appId: 'claude',
          appName: 'Claude',
          badge: { zh: '已就绪 · 12ms 本机 MCP', en: 'Ready · 12ms Local MCP' },
          destTitle: 'mcp://localhost:41730 · Quick Prompt',
          bodyLines: [
            { zh: '结合我今天与 Maya 和 Sam 的讨论，整理一份不超过 3 项的本周优先发版清单，并附每项的否决方案。', en: 'Using my talks today with Maya and Sam, draft a concise top-3 release checklist including what we ruled out.' }
          ],
          ctaLabel: { zh: '复制给 Claude / Codex', en: 'Copy for Claude / Codex' }
        }
      ],
      nudge: null,
      auditLogs: [
        { time: L('刚刚', 'Just now'), actorId: me.id, zh: '触发快速口述（9 秒），本机转写完成且未切换蓝牙耳机音质', en: 'Captured 9s Quick Prompt locally with Bluetooth stereo preserved' }
      ],
      transcript: [
        { sec: 1, ts: '00:01', speakerId: me.id, zh: '帮我结合今天和 Maya 还有 Sam 聊的重点，列一个三条以内的本周优先发版清单，写上我们排除了什么方案。', en: 'Using my talks with Maya and Sam today, make a top-3 release checklist and note what we ruled out.' }
      ]
    });
    state.selectedAssetId = newId;
    state.todayFilter = 'all';
    renderAll();
    showToast(L('⚡ 快速口述已保存并复制就绪（耳机保持立体声）', '⚡ Quick Prompt saved locally (headphones stayed stereo)'));
  }

  function downloadTextFile(filename, content) {
    try {
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (_) {}
  }

  function formatAssetMarkdown(asset) {
    const title = pick(asset.title);
    const when = pick(asset.dateFull);
    const note = pick(asset.keyFact?.note || '');
    const whyNot = asset.keyFact?.whyNot ? `\n> **${L('否决方案 / 依据', 'Why not B')}**: ${pick(asset.keyFact.whyNot)}\n` : '';
    const txLines = (asset.transcript || []).map((tr) => {
      const spk = memberById(tr.speakerId);
      const spkName = state.speakerAliases?.[tr.speakerId] || spk?.name || tr.speakerId;
      return `- **[${pick(tr.ts)}] ${spkName}**: ${pick(tr)}`;
    }).join('\n');
    return `# ${title}\n\n- **${L('时间', 'Time')}**: ${when}\n- **${L('时长', 'Duration')}**: ${asset.duration}\n\n## ${L('摘要', 'Summary')}\n${note}\n${whyNot}\n## ${L('原文记录', 'Transcript')}\n${txLines}\n`;
  }

  function exportAllLocalMarkdown() {
    const vis = visibleAssetsForCurrentUser();
    const md = vis.map(formatAssetMarkdown).join('\n---\n\n');
    downloadTextFile(`rutta-bar-local-export-${new Date().toISOString().slice(0, 10)}.md`, md);
    showToast(L(`已导出全部 ${vis.length} 条本机记录为 Markdown（无锁定）`, `Exported all ${vis.length} local captures as Markdown`));
  }

  function renderTodayView(root) {
    const prevFeedScrollTop = root.querySelector('.td-feed-scroll')?.scrollTop || 0;
    const me = signedInMember();
    const dev = myDevice();
    const isMuted = Boolean(dev && dev.state === 'muted');
    const useMacMic = state.micInputMode === 'mac' || !dev;
    const vis = visibleAssetsForCurrentUser();
    const filter = state.todayFilter || 'all';
    const q = (state.todaySearch || '').trim().toLowerCase();

    const matchesFilter = (a) => {
      if (filter === 'l2' && a._valueTier !== 'L2_ACTIONABLE_OR_DECISION') return false;
      if (filter === 'l1' && a._valueTier !== 'L1_DISCUSSION_OR_NOTE') return false;
      if (filter === 'noise' && !a._isFilteredNoise) return false;
      if (q) {
        const hay = [
          pick(a.title), pick(a.shortTitle), pick(a.keyFact?.note || ''),
          ...(a.transcript || []).map((tr) => pick(tr)),
          ...(a.deliveries || []).map((d) => d.appName)
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const filtered = vis.filter(matchesFilter);
    const todayRows = filtered.filter((a) => (a.timelineDay || 'today') === 'today').sort((a, b) => (b.hourPos || 0) - (a.hourPos || 0));
    const weekRows = filtered.filter((a) => (a.timelineDay || 'today') !== 'today');

    if (!filtered.some((a) => a.id === state.selectedAssetId)) {
      state.selectedAssetId = filtered[0]?.id || vis[0]?.id || null;
    }
    const asset = vis.find((a) => a.id === state.selectedAssetId) || filtered[0] || null;
    const isEditing = Boolean(asset && state.editingAssetId === asset.id && state.editDraft);

    const APP_ARCH = {
      antigravity: L('水位线 + 只读 MCP', 'Catalog + MCP'),
      claude: L('MCP 上下文', 'MCP Context'),
      codex: L('编程 MCP', 'Dev MCP'),
      linear: L('任务状态', 'Issue Sync'),
      notion: L('原位更新', 'In-Place'),
      hubspot: L('金额锁定', 'Amount Lock'),
      gmail: L('仅存草稿', 'Drafts Only'),
      gcal: L('暂定占位', 'Tentative Hold'),
      slack: L('3 行简讯', '3-Line Digest'),
      apple: L('0ms 本机', '0ms Local')
    };

    const renderFeedRow = (a) => {
      const sel = asset && a.id === asset.id;
      const isNoise = Boolean(a._isFilteredNoise);
      const isL2 = a._valueTier === 'L2_ACTIONABLE_OR_DECISION';
      const spkNames = (a.participants || []).map((p) => {
        if (p.displayName) return p.displayName;
        const m = memberById(p.memberId);
        return (state.speakerAliases?.[p.memberId] || m?.name || p.memberId).split(' ')[0];
      }).join(' · ');
      const appBadges = isNoise ? '' : (a.deliveries || []).slice(0, 3).map((d) => renderToolMark(d.appId, 'sm')).join('');
      return `
        <button type="button" class="td-feed-item td-min-row ${sel ? 'is-active' : ''} ${isNoise ? 'is-noise-row' : ''}" data-select-asset="${esc(a.id)}">
          <div class="tdf-title">${esc(pick(a.shortTitle))}</div>
          <div class="tdf-meta">
            <span class="tdf-meta-left">
              <span class="tdf-dot ${isNoise ? 'is-muted' : isL2 ? 'is-live' : ''}"></span>
              <span>${esc(pick(a.when))} · ${esc(spkNames)}</span>
            </span>
            <span class="tdf-icons">${appBadges}</span>
          </div>
        </button>
      `;
    };

    // V60: Only show live strip when actively recording — zero idle noise!
    const liveNow = liveEngine();
    const liveAmb = liveNow ? liveNow.getAmbientState() : null;
    const statusStripHTML = liveNow && liveAmb.active ? `
      <div class="today-status-strip is-recording">
        <div class="tss-left">
          <span class="led-dot ${liveAmb.mode === 'speaking' || liveAmb.mode === 'dispatching' ? 'is-speaking' : 'is-ready'}"></span>
          <strong>${liveAmb.mode === 'speaking'
            ? L('正在拾音 · 停顿自动分发', 'Listening · Pause to auto-sync')
            : liveAmb.mode === 'dispatching'
              ? L('正在整理并同步…', 'Processing & syncing…')
              : L('24h 自动拾音中 · 原声留本机', '24h Auto-Capture Active')}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${liveAmb.mode === 'speaking' ? `<button type="button" class="btn btn-primary btn-sm" id="btn-live-flush">${L('立即切段', 'Send Now')}</button>` : ''}
          <button type="button" class="btn btn-default btn-sm" id="btn-live-pause">${L('暂停', 'Pause')}</button>
        </div>
      </div>
    ` : state.isRecordingLive ? `
      <div class="today-status-strip is-recording">
        <div class="tss-left">
          <span class="led-dot is-working"></span>
          <strong>${L('正在录制', 'Recording')} · <code id="live-rec-clock">${formatSec(state.liveRecSec)}</code></strong>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-stop-live-rec">${L('停止并保存', 'Stop')}</button>
      </div>
    ` : '';

    // Build Right Detail Column
    let detailHTML = '';
    if (asset) {
      const canEdit = canEditAsset(asset);
      const canAudio = canAccessRawAudio(asset);
      if (!state.collapsedTranscriptIds) state.collapsedTranscriptIds = {};
      const showAllTx = !state.collapsedTranscriptIds[asset.id];
      const resolvePoolId = (appId) => (appId === 'gcal' ? 'gmail' : appId === 'linear' ? 'codex' : appId);
      const visibleDeliveries = (asset.deliveries || []).filter((d) => isTeamApp(resolvePoolId(d.appId)) || canEdit);

      const scopeTag = asset.captureKind === 'prompt'
        ? `<span class="tag tag-teal">⚡ ${L('快速口述', 'Quick Prompt')}</span>`
        : asset.visibility === 'private'
          ? `<span class="tag tag-neutral">${ICONS.lock} ${L('仅自己可见', 'Private')}</span>`
          : `<span class="tag tag-green">${L('团队共享', 'Team Shared')}</span>`;

      const spkSummary = (asset.participants || []).map((p) => {
        if (p.displayName) return p.displayName;
        const m = memberById(p.memberId);
        return state.speakerAliases?.[p.memberId] || m?.name || p.memberId;
      }).join(' · ');

      const editBoxHTML = isEditing ? `
        <div class="inline-edit-box">
          <div class="ie-head">${ICONS.edit} ${L('修改摘要（保存后自动同步）', 'Edit Summary')}</div>
          <label class="ie-field"><span>${L('标题', 'Title')}</span><input type="text" id="ie-title" value="${esc(state.editDraft.title)}"></label>
          <label class="ie-field"><span>${L('核心结论', 'Summary')}</span><input type="text" id="ie-note" value="${esc(state.editDraft.note)}"></label>
          <div class="ie-actions">
            <button type="button" class="btn btn-default btn-sm" id="btn-ie-cancel">${t('cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-ie-save">${L('保存', 'Save')}</button>
          </div>
        </div>
      ` : '';

      // Compact Audio + Collapsible Transcript
      let audioHTML = '';
      if (!canAudio) {
        audioHTML = `
          <div class="td-audio-locked">
            ${ICONS.lock}<span>${L(`原声仅保存在在场同事本机 Mac（当前账号 ${me.name} 仅查看共享摘要）`, `Raw audio stays on attendees’ Macs (${me.name} sees shared summary only)`)}</span>
          </div>
        `;
      } else if (state.localAudioCache === 'text-only') {
        audioHTML = `
          <div class="td-audio-locked">
            ${ICONS.shield}<span>${L('已设为「仅留文字」，未在本机保存音频文件', 'Text Only retention — no local audio clip stored')}</span>
          </div>
        `;
      } else if (asset._isLiveLocal && !asset.realAudioUrl) {
        audioHTML = `
          <div class="td-audio-locked">
            ${ICONS.shield}<span>${L('本条为文字归档记录（原始音频未关联或已仅留文字）', 'Archived transcript record (no local audio file attached)')}</span>
          </div>
        `;
      } else {
        const heights = [18, 34, 48, 26, 62, 76, 42, 30, 68, 84, 52, 38, 66, 78, 44, 28, 56, 70, 88, 46, 36, 60, 74, 50, 32, 64, 80, 48, 28, 58, 72, 44, 34, 66, 78, 50];
        const barColors = asset.participants.map((p) => memberById(p.memberId)?.color || '#2F95A0');
        const barsHTML = heights.map((h, i) => {
          const c = barColors[i % barColors.length];
          const played = (i / heights.length) * 100 < quotePlayPct;
          return `<span style="height:${Math.round(h * 0.30)}px;background:${c};" class="${played ? 'is-played' : ''}" data-seek-bar="${Math.round((i / heights.length) * 100)}"></span>`;
        }).join('');
        audioHTML = `
          <div class="td-audio-bar">
            <button type="button" class="audio-play" id="btn-audio-play" aria-label="Play/Pause">${playingAssetId === asset.id ? ICONS.pause : ICONS.play}</button>
            <div class="audio-bars" id="audio-bars">${barsHTML}</div>
            <span class="audio-time" id="audio-time-label">${formatSec((quotePlayPct / 100) * asset.durationSec)} / ${esc(asset.duration)}</span>
            <button type="button" class="speed-pill" id="btn-speed">${state.playbackSpeed}x</button>
          </div>
        `;
      }

      const txBlockHTML = canAudio && (asset.transcript || []).length ? `
        <div class="td-tx-section td-tx-card">
          <div class="td-tx-head">
            <div style="display:flex;align-items:center;gap:8px;">
              <strong style="font-size:12.5px;color:var(--ink);font-weight:620;">${L(`原文本回溯（${asset.transcript.length} 段）`, `Full Transcript (${asset.transcript.length})`)}</strong>
              <span style="font-size:11px;color:var(--label-3);">${L('免下载直看 · 点说话人可改名', 'Inline view · Click speaker to rename')}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" class="btn btn-ghost btn-sm" id="btn-open-tx-reader" style="height:24px;font-size:11px;">${L('全屏回溯', 'Reader View')}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-inline-copy-tx" style="height:24px;font-size:11px;">${L('复制原文', 'Copy')}</button>
              <button type="button" class="tl-disclosure-btn ${showAllTx ? 'is-open' : ''}" id="btn-toggle-tx" style="height:24px;font-size:11px;">
                <span>${showAllTx ? L('收起 ▴', 'Hide ▴') : L('展开 ▾', 'Show ▾')}</span>
              </button>
            </div>
          </div>
          ${showAllTx ? `
            <div class="transcript-list td-tx-scroll" style="margin-top:8px;">
              ${asset.transcript.map((tr, idx) => {
                const spk = memberById(tr.speakerId);
                const spkLabel = tr.speakerName || state.speakerAliases?.[tr.speakerId] || spk?.name || tr.speakerId;
                const spkAv = spk ? renderAvatar(spk, 'sm') : `<span class="avatar av-sm" style="background:#3A3A3C;color:#FFFFFF;">${esc((spkLabel || 'R').slice(0, 1))}</span>`;
                return `
                  <div class="tx-turn ${idx === activeTurnIdx ? 'is-active' : ''}" data-jump-sec="${tr.sec}" data-turn-idx="${idx}">
                    <div class="tx-head">
                      <span class="tx-spk">
                        ${spkAv}
                        <button type="button" class="tx-rename-btn" data-rename-spk="${esc(tr.speakerId)}" style="color:${tr.speakerColor || spk?.color || 'var(--ink)'};" title="${L('修正说话人姓名', 'Fix speaker label')}">${esc(spkLabel)}</button>
                        ${tr.overlap ? `<span class="ov-badge">${tr.overlapSeparated ? L('VoxLock 叠音分离', 'VoxLock Separated') : L('叠音', 'Overlap')}</span>` : ''}
                      </span>
                      <span class="tx-ts">${esc(pick(tr.ts))}</span>
                    </div>
                    <div class="tx-body">${esc(pick(tr))}</div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>
      ` : '';

      // Differentiated App Dispatch Cards
      let dispatchHTML = '';
      if (asset.nudge && canEdit) {
        const slotResolved = state.gcalSlot === '16:00';
        dispatchHTML = `
          <div class="td-dispatch-card is-pending">
            <div class="td-dc-head">
              <div style="display:flex;align-items:center;gap:8px;">
                ${renderToolMark('gmail', 'sm')}
                <strong>Gmail & Google Calendar</strong>
                <span class="asc-arch-pill">${L('仅存草稿 & 暂定占位', 'Drafts & Hold')}</span>
              </div>
              <span class="tag tag-amber">${L('待你确认', 'Needs review')}</span>
            </div>
            <div class="td-dc-body">
              <div class="td-dc-title">${esc(pick(asset.nudge.title))}</div>
              <div class="td-dc-desc">${esc(pick(asset.nudge.desc))}</div>
              <div class="td-conflict-row ${slotResolved ? 'is-ok' : ''}">
                <span>${slotResolved ? L('✓ 日历冲突已避开：下周二 16:00 – 16:30（不发外部邀请）', '✓ Conflict cleared: Tue 16:00 – 16:30 (private hold)') : L('检测到冲突：下周二 15:00 已有「设计评审」', 'Conflict: Tue 15:00 overlaps Design Review')}</span>
                <button type="button" class="btn btn-default btn-sm" id="btn-td-resolve-slot">${slotResolved ? L('恢复 15:00', 'Reset') : L('改为 16:00', 'Use 16:00')}</button>
              </div>
            </div>
            <div class="td-dc-foot">
              <span class="ag-dc-guard">${ICONS.lock}<span>${L('仅存入 Gmail 草稿箱，绝不代发邮件', 'Saves to Gmail Drafts only — never auto-sends')}</span></span>
              <button type="button" class="btn btn-primary btn-sm" id="btn-activate-nudge">${esc(pick(asset.nudge.cta))}</button>
            </div>
          </div>
        `;
      } else if (visibleDeliveries.length > 0) {
        dispatchHTML = visibleDeliveries.map((d) => {
          const poolId = resolvePoolId(d.appId);
          const isActive = isAppConnected(poolId) && getActiveRouteCount(poolId) > 0;
          const dKey = `${asset.id}:${d.appId}`;
          const isConfirmed = Boolean(state.confirmedDeliveries?.[dKey]);
          const firstLine = pick(d.bodyLines[0] || { zh: '', en: '' });
          const destTitleTxt = pick(d.destTitle);
          const isCopyAction = ['claude', 'codex'].includes(d.appId) && asset.captureKind === 'prompt';
          return `
            <div class="td-dispatch-card ${isConfirmed ? 'is-confirmed' : ''}">
              <div class="td-dc-head">
                <button type="button" class="td-dc-head-link" data-td-preview="${esc(poolId)}" title="${L('点击查看写入效果', 'Preview destination')}">
                  ${renderToolMark(d.appId, 'sm')}
                  <strong style="font-size:13px;">${esc(d.appName)}</strong>
                  <span class="asc-arch-pill">${esc(APP_ARCH[d.appId] || L('定向分发', 'Tailored'))}</span>
                </button>
                <span class="tag ${isActive || isConfirmed ? 'tag-green' : 'tag-amber'}">✓ ${esc(isConfirmed ? L('已确认', 'Confirmed') : pick(d.badge))}</span>
              </div>
              <div class="td-dc-body">
                <div class="td-dc-dest">${esc(destTitleTxt)}</div>
                <div class="td-dc-desc">${esc(firstLine)}</div>
              </div>
              <div class="td-dc-foot">
                <span class="td-dc-hint-inline">${esc(d.promptHint ? pick(d.promptHint) : L('点击标题可预览写入界面', 'Click header to preview destination'))}</span>
                ${isCopyAction
                  ? `<button type="button" class="btn btn-primary btn-sm" data-td-copy-body="${esc(firstLine)}">${ICONS.copy}<span>${esc(pick(d.ctaLabel))}</span></button>`
                  : `<button type="button" class="btn ${isConfirmed ? 'btn-default' : 'btn-primary'} btn-sm" data-td-open-ext="${esc(dKey)}" data-appname="${esc(d.appName)}" data-dest="${esc(destTitleTxt)}">${esc(pick(d.ctaLabel))}</button>`}
              </div>
            </div>
          `;
        }).join('');
      } else if (asset._isFilteredNoise) {
        dispatchHTML = `
          <div class="td-dispatch-empty" style="background:#F8FAFC;border-style:dashed;">
            <span>${ICONS.shield} <strong>PRISM (Agent) ${L('已拦截出白板与热推', 'Filtered Out of Whiteboard & Push')}</strong>：${esc(asset._routingReason || L('判定为试麦或闲聊杂音，仅保留本机原始录音留档。', 'Detected as mic test or casual banter — kept locally only.'))}</span>
            <button type="button" class="btn btn-default btn-sm" id="btn-td-ask-agent-empty">${ICONS.agent}<span>${L('查看 PRISM 决策', 'Open PRISM')}</span></button>
          </div>
        `;
      } else {
        dispatchHTML = `
          <div class="td-dispatch-empty">
            <span>${ICONS.lock} ${L('仅保存在你的本机档案柜（L3），支持随时按需召回。', 'Stored locally in L3 archive — ready for on-demand recall.')}</span>
            <button type="button" class="btn btn-default btn-sm" id="btn-td-ask-agent-empty">${ICONS.agent}<span>${L('打开 PRISM (Agent)', 'Open PRISM')}</span></button>
          </div>
        `;
      }

      detailHTML = `
        <div class="td-detail-inner">
          <div class="td-detail-topbar">
            <span class="doc-byline">${esc(pick(asset.dateFull))} · ${esc(spkSummary)} · ${esc(asset.duration)}</span>
            <div class="td-detail-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="btn-td-ask-agent">${ICONS.agent}<span>${L('问 PRISM', 'Ask PRISM')}</span></button>
              <div class="apple-more-wrap">
                <button type="button" class="btn btn-ghost btn-sm apple-more-btn" id="btn-td-more" aria-expanded="false" title="${L('更多操作', 'More actions')}">•••</button>
                <div class="apple-more-menu" id="td-more-menu" hidden>
                  ${canAudio && (asset.transcript || []).length ? `<button type="button" class="amm-item" id="btn-td-open-tx-menu">${ICONS.spark}<span>${L('全屏阅读原文', 'Full-Screen Reader')}</span></button>` : ''}
                  <button type="button" class="amm-item" id="btn-td-copy-all">${ICONS.copy}<span>${L('复制摘要与原文', 'Copy All')}</span></button>
                  <button type="button" class="amm-item" id="btn-td-export-md">${ICONS.download}<span>${L('导出 Markdown', 'Export .md')}</span></button>
                  ${canAudio && state.localAudioCache !== 'text-only' ? `<button type="button" class="amm-item" id="btn-td-dl-audio">${ICONS.download}<span>${L('定位本机音频', 'Reveal Audio')}</span></button>` : ''}
                  ${canEdit ? `<div class="amm-sep"></div><button type="button" class="amm-item" id="btn-toggle-edit">${ICONS.edit}<span>${isEditing ? L('取消修改', 'Cancel Edit') : L('修改摘要', 'Edit Summary')}</span></button>` : ''}
                  ${canEdit ? `<button type="button" class="amm-item" id="btn-toggle-priv">${ICONS.lock}<span>${asset.visibility === 'private' ? L('改为共享', 'Share') : L('仅自己可见', 'Private')}</span></button>` : ''}
                </div>
              </div>
            </div>
          </div>

          <div class="td-headline-block">
            <h1>${esc(pick(asset.title))}</h1>
            ${!isEditing && asset.keyFact ? `<p>${esc(pick(asset.keyFact.note))}</p>` : ''}
          </div>

          ${editBoxHTML}
          ${audioHTML}
          ${txBlockHTML}

          <div class="td-dispatch-section">
            <div class="td-dispatch-head">
              <strong>${L('分发结果', 'Dispatched')}</strong>
            </div>
            <div class="td-dispatch-list">${dispatchHTML}</div>
          </div>
        </div>
      `;
    } else {
      const liveSt = liveNow ? liveNow.getStatus() : null;
      const rbEmpty = liveSt?.ruttabarsBridge || null;
      const rawRev = Number(rbEmpty?.rawTranscriptCatalog?.revision || rbEmpty?.watermark?.revision || 0);
      const rawRows = Number(rbEmpty?.totalRowsConsumed || rbEmpty?.rawTranscriptCatalog?.totalUtterances || 0);
      const hasRawArchive = Boolean(liveNow && (rawRev > 0 || rawRows > 0));
      const distillPaused = Boolean(liveSt?.profile?.pauseRealtimeDistillOnBridge);
      detailHTML = hasRawArchive ? `
        <div class="td-empty-pane" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:64px 32px;text-align:center;">
          <div style="width:44px;height:44px;border-radius:12px;background:#111827;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;">R</div>
          <strong style="font-size:15px;color:var(--ink);">${L(`已无损归档本机原始转写（修订 #${rawRev || rawRows}）`, `Local Raw Transcript Archived (Rev #${rawRev || rawRows})`)}</strong>
          <p style="max-width:440px;font-size:12.5px;color:var(--label-3);line-height:1.55;margin:0;">
            ${distillPaused
              ? L('当前处于「仅无损归档原文 / 暂停实时提炼」模式，已录制的原文已完整落盘并开放给已授权 AI 按需读取，可直接点下方查看今日完整原文。', 'Realtime distillation is paused — raw transcripts are safely archived locally and ready for authorized AI lookup.')
              : L('本机原始转写已就绪，点下方可直接查看、复制或导出今日完整原文。', 'Local raw transcripts are ready — open Daily Raw below to view, copy, or export.')}
          </p>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <button type="button" class="btn btn-primary btn-sm" id="btn-empty-open-daily-raw">${L('查看今日原文', 'Open Daily Raw')}</button>
            <button type="button" class="btn btn-default btn-sm" id="btn-empty-open-prism">${L('查看 PRISM (Agent)', 'Open PRISM (Agent)')}</button>
          </div>
        </div>
      ` : `
        <div class="td-empty-pane" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:64px 32px;text-align:center;">
          <div style="width:44px;height:44px;border-radius:12px;background:#111827;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;">R</div>
          <strong style="font-size:15px;color:var(--ink);">${liveNow ? L('还没有本机语音记录', 'No Local Captures Yet') : L('未连接到本机 Rutta 引擎', 'Connect Your Local Rutta Engine')}</strong>
          <p style="max-width:420px;font-size:12.5px;color:var(--label-3);line-height:1.55;margin:0;">
            ${liveNow
              ? L('点击右上角「开始录音」直接开口说话，或点「导入音频」测试多人声纹分离；PRISM (Agent) 会自动去噪、整理拍板并整理到你已连的 AI 档案。', 'Click "Start Recording" or "Import Audio" above. PRISM (Agent) will automatically filter noise and index decisions for your connected AI apps.')
              : L('本页面已移除所有演示假数据。请先在本机启动 Rutta Bar 引擎（127.0.0.1:41730），即可在此查看真实录音、原文本回溯与 PRISM (Agent) 状态机。', 'All mock demo data has been removed. Start the local Rutta engine on 127.0.0.1:41730 to view your real captures and PRISM (Agent) state machine.')}
          </p>
          <div style="display:flex;gap:8px;margin-top:4px;">
            ${liveNow
              ? `<button type="button" class="btn btn-primary btn-sm" id="btn-empty-start-mic">${isDesktopAppHost() ? L('开始录音', 'Start Recording') : L('开启 24h 自动拾音', 'Start 24h Mic')}</button>
                 <button type="button" class="btn btn-default btn-sm" id="btn-empty-enroll-vp">${L('录入我的声纹', 'Enroll Voiceprint')}</button>`
              : `<a class="btn btn-primary btn-sm" href="http://127.0.0.1:41730/?role=leo&tab=today&skip=1" style="text-decoration:none;display:inline-flex;align-items:center;">${L('切换本机直连 (127.0.0.1:41730) ↗', 'Open Local Engine ↗')}</a>`}
          </div>
        </div>
      `;
    }

    const isDesktopApp = isDesktopAppHost();
    const ns = getNativeState();
    const rbBridge = liveNow ? (liveNow.getStatus()?.ruttabarsBridge || null) : null;
    const captureSrc = state.captureSourceMode || localStorage.getItem('rutta_capture_source') || 'ruttabars';
    state.captureSourceMode = captureSrc;
    const isPrimarySrc = captureSrc === 'ruttabars';
    const isPrimaryRec = Boolean(ns?.recording);
    const primaryRecDisp = getPrimaryRecDisplay(ns);
    const isFallbackRec = Boolean(liveAmb?.active);
    const isCurrentlyRec = isPrimarySrc ? isPrimaryRec : isFallbackRec;
    const elapsedClockStr = (() => {
      const s = Number(ns?.elapsedSec || 0);
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    })();
    const vuBarsMarkup = `<span class="v64-live-vu" data-native-vu>${Array.from({ length: 14 }, () => '<i style="height:4px"></i>').join('')}</span>`;

    const sourceDeckHTML = liveNow ? `
      <div class="cap-source-strip ${isCurrentlyRec ? 'is-live-recording' : ''}">
        <div class="csd-left">
          <div class="apple-seg csd-seg" role="tablist" aria-label="${L('采集音源', 'Audio Source')}">
            <button type="button" class="apple-seg-btn ${isPrimarySrc ? 'is-active' : ''}" data-cap-source="ruttabars">
              ${L('主音源', 'Primary')}
            </button>
            <button type="button" class="apple-seg-btn ${!isPrimarySrc ? 'is-active' : ''}" data-cap-source="builtin">
              ${L('备选', 'Fallback')}
            </button>
          </div>
          ${isPrimarySrc ? (
            isPrimaryRec ? `
              <div class="v64-rec-live-cluster">
                <span class="led-dot ${primaryRecDisp.isMicError ? 'is-off' : 'is-recording-pulse'}"></span>
                <strong class="v64-rec-label">${esc(primaryRecDisp.topLabel)}</strong>
                ${primaryRecDisp.isMicError
                  ? `<span class="csd-status" style="color:#B91C1C;">${esc(primaryRecDisp.errorText)}</span>`
                  : `<code class="v64-rec-clock" id="native-live-clock">${esc(elapsedClockStr)}</code>
                     ${vuBarsMarkup}
                     <span class="v64-live-partial" id="native-live-partial" ${ns?.partial ? '' : 'hidden'}>${ns?.partial ? `“${esc(String(ns.partial).slice(-42))}”` : ''}</span>`}
              </div>
            ` : `
              <span class="csd-status">
                <span class="led-dot ${ns?.micDenied || ns?.modelDownloadError ? 'is-off' : (ns?.ready ? 'is-ready' : 'is-off')}"></span>
                <span ${ns?.modelDownloading ? 'id="native-model-dl-label"' : ''}>${isDesktopApp
                  ? (ns?.micDenied
                      ? L('未授予麦克风权限 · 点右侧打开系统设置授权', 'Mic permission denied · Click button to open System Settings')
                      : ns?.modelDownloading
                        ? esc(ns?.modelDownloadLabel || L(`首次准备离线语音模型 · ${Number(ns?.modelDownloadProgress || 0)}%（仅首次，期间可先录声纹或连 AI）`, `Downloading offline speech model · ${Number(ns?.modelDownloadProgress || 0)}%`))
                        : ns?.modelDownloadError
                          ? L(`离线模型下载失败：${ns.modelDownloadError} · 点右侧重试`, `Model download failed: ${ns.modelDownloadError}`)
                          : L(`主音源就绪 · ${ns?.voiceprintCount || (rbBridge?.syncedVoiceprints || []).length} 位声纹已就绪，点右侧开始录音`, `Primary ready · ${ns?.voiceprintCount || 0} voiceprints ready — click Start`))
                  : (rbBridge?.appRunning
                      ? L('桌面客户端运行中 · 请在桌面 App 内一键录音', 'Desktop app running · Record inside desktop app')
                      : L('主音源未启动 · 点右侧打开桌面端，或切「备选」直接录', 'Primary idle · Open desktop app or switch to Fallback'))}</span>
              </span>
            `
          ) : (
            isFallbackRec ? `
              <div class="v64-rec-live-cluster">
                <span class="led-dot is-recording-pulse"></span>
                <strong class="v64-rec-label">${liveAmb.mode === 'speaking' ? L('检测到人声', 'Voice Detected') : liveAmb.mode === 'dispatching' ? L('正在转写分发…', 'Transcribing…') : L('备选录音中', 'Fallback Rec')}</strong>
                <span class="csd-status" style="color:#9F1239;">${L('停顿 3.5 秒自动切段入库', 'Pause 3.5s to auto-save')}</span>
              </div>
            ` : `
              <span class="csd-status">
                <span class="led-dot is-off"></span>
                <span>${L('备选内置引擎待机 · 支持直接录音或导入音频', 'Fallback offline engine ready · Mic or file import')}</span>
              </span>
            `
          )}
        </div>
        <div class="csd-actions">
          ${isPrimarySrc ? (
            isDesktopApp ? `
              ${ns?.modelDownloadError && !isPrimaryRec ? `<button type="button" class="ap-btn-subtle" id="btn-retry-model-dl">${L('重试下载模型', 'Retry Model')}</button>` : ''}
              ${isPrimaryRec && ns?.hasActiveRound ? `<button type="button" class="ap-btn-subtle" id="btn-finish-primary-round">${L('完成本段', 'Save Clip')}</button>` : ''}
              <button type="button" class="${isPrimaryRec ? 'ap-btn-danger' : 'ap-btn-primary'}" id="btn-toggle-primary-rec" ${ns?.modelDownloading && !isPrimaryRec ? 'disabled' : ''}>
                <span class="rec-dot ${isPrimaryRec ? 'is-live' : ''}"></span>
                <span>${isPrimaryRec ? L('停止录音', 'Stop') : (ns?.modelDownloading ? L('准备模型中…', 'Preparing…') : L('开始录音', 'Start Recording'))}</span>
              </button>
            ` : `
              <button type="button" class="ap-link-btn" id="btn-sync-ruttabars">${L('同步', 'Sync')}</button>
              <button type="button" class="ap-btn-primary" id="btn-launch-ruttabars" ${rbBridge?.appInstalled ? '' : 'disabled'}>
                ${L('打开桌面 App ↗', 'Open Desktop App ↗')}
              </button>
            `
          ) : `
            ${isFallbackRec && liveAmb.mode === 'speaking' ? `<button type="button" class="ap-btn-subtle" id="btn-live-flush">${L('立即切段', 'Send Now')}</button>` : `<button type="button" class="ap-link-btn" id="btn-import-audio">${L('导入音频', 'Import')}</button>`}
            <button type="button" class="${isFallbackRec ? 'ap-btn-danger' : 'ap-btn-primary'}" id="btn-toggle-session">
              <span class="rec-dot ${isFallbackRec ? 'is-live' : ''}"></span>
              <span>${isFallbackRec ? L('停止录音', 'Stop') : L('开始录音', 'Start Recording')}</span>
            </button>
          `}
        </div>
      </div>
    ` : '';

    root.innerHTML = `
      <div class="today-workspace v62-notes-ws">
        ${sourceDeckHTML}
        ${statusStripHTML}
        <div class="today-split v62-notes-split">
          <aside class="today-feed-col v62-master-col">
            <div class="td-feed-controls v62-master-head">
              <div class="v62-master-title-row">
                <h1>${L('采集', 'Capture')}</h1>
                <div style="display:flex;align-items:center;gap:4px;">
                  ${liveNow ? `<input type="file" id="inp-import-audio" accept=".wav,.m4a,.mp3,.caf,.aiff" hidden>` : ''}
                  ${liveNow ? `<button type="button" class="ap-icon-text-btn" id="btn-open-daily-raw">${L('今日原文', 'Daily Raw')}</button>` : ''}
                  <div class="apple-more-wrap">
                    <button type="button" class="ap-icon-text-btn" id="btn-today-plus" aria-expanded="false">•••</button>
                    <div class="apple-more-menu" id="today-plus-menu" hidden>
                      ${liveNow ? `<button type="button" class="amm-item" id="btn-import-audio-menu">${ICONS.download}<span>${L('导入音频文件', 'Import Audio File')}</span></button>` : ''}
                      <button type="button" class="amm-item" id="btn-quick-prompt">${ICONS.bolt}<span>${L('快速口述 (⌘⇧Space)', 'Quick Prompt')}</span></button>
                      <button type="button" class="amm-item" id="btn-tss-pullback5m">${ICONS.lock}<span>${L('近 5 分钟转私密', 'Last 5m Private')}</span></button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="td-search-box">
                ${ICONS.search}
                <input type="text" id="td-search-input" value="${esc(state.todaySearch || '')}" placeholder="${L('搜索实录…', 'Search…')}">
              </div>
              <div class="td-filter-row">
                ${[
                  ['all', L('全部', 'All')],
                  ['l2', L('拍板', 'Decisions')],
                  ['noise', L('已过滤', 'Filtered')]
                ].map(([k, lbl]) => `<button type="button" class="td-fchip ${filter === k ? 'is-active' : ''}" data-td-filter="${k}">${lbl}</button>`).join('')}
              </div>
            </div>

            <div class="td-feed-scroll">
              ${todayRows.length ? `<div class="td-group-label">${L('今天', 'Today')}</div>${todayRows.map(renderFeedRow).join('')}` : ''}
              ${weekRows.length ? `<div class="td-group-label">${L('本周', 'This Week')}</div>${weekRows.map(renderFeedRow).join('')}` : ''}
              ${!filtered.length ? `<div class="td-feed-empty">${L('暂无匹配记录', 'No captures found')}</div>` : ''}
            </div>
          </aside>

          <section class="today-detail-col v62-reader-col">${detailHTML}</section>
        </div>
      </div>
    `;

    if (prevFeedScrollTop > 0) {
      const nextFeedScroll = root.querySelector('.td-feed-scroll');
      if (nextFeedScroll) nextFeedScroll.scrollTop = prevFeedScrollTop;
    }

    wireHardwareCapsule(root);

    $('#btn-empty-start-mic', root)?.addEventListener('click', () => {
      if (isDesktopAppHost() && triggerPrimaryRecordToggle()) return;
      state.captureSourceMode = 'builtin';
      localStorage.setItem('rutta_capture_source', 'builtin');
      renderAll();
    });
    $('#btn-empty-enroll-vp', root)?.addEventListener('click', () => { state.activeTab = 'my-r1'; renderAll(); });
    $('#btn-empty-open-daily-raw', root)?.addEventListener('click', () => openDailyRawTranscriptModal());
    $('#btn-empty-open-prism', root)?.addEventListener('click', () => { state.activeTab = 'agent'; renderAll(); });

    // V61: Primary vs Fallback Audio Source Switcher
    $$('[data-cap-source]', root).forEach((b) => b.addEventListener('click', () => {
      state.captureSourceMode = b.dataset.capSource;
      localStorage.setItem('rutta_capture_source', state.captureSourceMode);
      renderAll();
    }));
    $('#btn-sync-ruttabars', root)?.addEventListener('click', async () => {
      const btn = $('#btn-sync-ruttabars', root);
      if (btn) btn.disabled = true;
      const r = await liveEngine()?.syncRuttaBarsNow();
      if (btn) btn.disabled = false;
      if (r && r.ok) {
        showToast(r.newSessions > 0
          ? L(`✓ 已从 RuttaBars 同步 ${r.newSessions} 场新实录`, `✓ Synced ${r.newSessions} new rounds`)
          : L('✓ 主音源已是最新', '✓ Primary source up to date'));
        renderAll();
      }
    });
    $('#btn-retry-model-dl', root)?.addEventListener('click', () => {
      postNativeCmd('retryModelDownload');
      showToast(L('正在重新下载离线语音模型…', 'Retrying offline speech model download…'));
    });
    $('#btn-toggle-primary-rec', root)?.addEventListener('click', () => {
      triggerPrimaryRecordToggle();
    });
    $('#btn-finish-primary-round', root)?.addEventListener('click', () => {
      postNativeCmd('finishPrimaryRound');
      showToast(L('已结束本段，正在转写并同步至时间线…', 'Sealing clip & transcribing…'));
    });
    $('#btn-launch-ruttabars', root)?.addEventListener('click', async () => {
      if (triggerPrimaryRecordToggle()) return;
      const r = await liveEngine()?.launchRuttaBars();
      if (r && r.ok) {
        showToast(L('✓ 已打开 Rutta Bar 桌面客户端', '✓ Opened Rutta Bar desktop app'));
        renderAll();
      } else {
        showToast(L('未找到 RuttaBars.app，可先切到「备选」直接录音', 'Desktop app not found — switch to Fallback'));
      }
    });

    // V60: Compact Menu & Daily Raw Transcript Reader
    $('#btn-open-daily-raw', root)?.addEventListener('click', () => openDailyRawTranscriptModal());
    $('#btn-today-plus', root)?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#today-plus-menu', root);
      if (!menu) return;
      const open = menu.hidden;
      menu.hidden = !open;
      e.currentTarget.setAttribute('aria-expanded', String(open));
    });

    // Top Capture Controls
    $('#btn-quick-prompt', root)?.addEventListener('click', () => { const m = $('#today-plus-menu', root); if (m) m.hidden = true; triggerQuickPromptCapture(); });
    $('#btn-import-audio', root)?.addEventListener('click', () => $('#inp-import-audio', root)?.click());
    $('#btn-import-audio-menu', root)?.addEventListener('click', () => { const m = $('#today-plus-menu', root); if (m) m.hidden = true; $('#inp-import-audio', root)?.click(); });
    $('#inp-import-audio', root)?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const btn = $('#btn-import-audio', root);
      if (btn) { btn.disabled = true; btn.innerHTML = `<span>${L('多人分离与转写中…', 'Diarizing…')}</span>`; }
      showToast(L(`正在用本机多说话人引擎处理「${file.name}」…`, `Processing "${file.name}" locally…`));
      try {
        const res = await liveEngine()?.processAudioFile(file);
        if (res && res.ok) {
          const spks = (res.diarized?.participants || []).map((p) => `${p.name} ${p.share_pct || ''}%`).join(' · ');
          const spd = res.diarized?.metrics?.speed_x_realtime || '';
          showToast(L(`✓ 分离完成（${spks}${spd ? ` · ${spd}x实时` : ''}），已自动推送至 Antigravity`, `✓ Processed (${spks}) & pushed to Antigravity`));
        } else {
          showToast(L(`处理失败：${res?.error || '未检测到人声'}`, `Failed: ${res?.error || 'no speech'}`));
        }
      } catch (err) {
        showToast(L(`导入异常：${err.message}`, `Import error: ${err.message}`));
      } finally {
        e.target.value = '';
        renderAll();
      }
    });
    $('#btn-live-flush', root)?.addEventListener('click', () => {
      liveEngine()?.flushNow();
      showToast(L('已切段送往本机 Whisper 自动分发', 'Flushed clip to local Whisper dispatch'));
    });
    $('#btn-live-pause', root)?.addEventListener('click', () => {
      liveEngine()?.stopAmbient();
      playSwitchClick(true);
      renderAll();
    });
    $('#btn-toggle-session', root)?.addEventListener('click', async () => {
      const liveBtn = liveEngine();
      if (liveBtn) {
        if (liveBtn.getAmbientState().active) {
          liveBtn.stopAmbient();
          playSwitchClick(true);
          showToast(L('已暂停 24h 自动拾音', 'Paused 24h auto-capture'));
        } else {
          const r = await liveBtn.startAmbient();
          if (r.ok) {
            playSwitchClick(false);
            showToast(L('● 已开启 24h 连续拾音：说完停顿 3.5 秒自动静默推送至 Antigravity', '● 24h continuous capture live — pause 3.5s to auto-push'));
          } else {
            showToast(L('请在浏览器弹窗中允许访问 Mac 麦克风', 'Please allow Mac microphone access'));
          }
        }
        renderAll();
        return;
      }
      if (state.isRecordingLive) {
        stopLiveSessionCapture(true);
      } else {
        playSwitchClick(false);
        state.isRecordingLive = true;
        state.liveRecSec = 1;
        renderView();
        liveRecTimer = setInterval(() => {
          state.liveRecSec += 1;
          const ck = $('#live-rec-clock');
          if (ck) ck.textContent = formatSec(state.liveRecSec);
          const btn = $('#btn-toggle-session span:last-child');
          if (btn) btn.textContent = L(`停止 ${formatSec(state.liveRecSec)}`, `Stop ${formatSec(state.liveRecSec)}`);
        }, 1000);
      }
    });
    $('#btn-stop-live-rec', root)?.addEventListener('click', () => stopLiveSessionCapture(true));

    // Status Strip Controls
    $('#btn-tss-stereo', root)?.addEventListener('click', () => {
      state.btStereoLock = !state.btStereoLock;
      renderAll();
      showToast(state.btStereoLock
        ? L('已锁定蓝牙耳机立体声输出 (A2DP)，说话绝不降单声道', 'Bluetooth Stereo Lock ON — headphones stay A2DP while speaking')
        : L('已关闭蓝牙立体声锁定', 'Bluetooth Stereo Lock off'));
    });
    $('#btn-tss-pullback5m', root)?.addEventListener('click', pullbackRecent5mToPrivate);

    // Feed Search & Filter
    $('#td-search-input', root)?.addEventListener('input', (e) => {
      state.todaySearch = e.target.value;
      renderView();
      const inp = $('#td-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    $$('[data-td-filter]', root).forEach((b) => b.addEventListener('click', () => {
      state.todayFilter = b.dataset.tdFilter;
      renderView();
    }));
    $$('[data-select-asset]', root).forEach((b) => b.addEventListener('click', () => {
      const nextId = b.dataset.selectAsset;
      if (nextId === state.selectedAssetId && !state.editingAssetId) return;
      stopPlayback();
      quotePlayPct = 0;
      state.selectedAssetId = nextId;
      state.editingAssetId = null;
      state.editDraft = null;
      renderView();
    }));

    // Detail Actions + Native Apple ••• Popover
    if (asset) {
      $('#btn-td-more', root)?.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = $('#td-more-menu', root);
        if (!menu) return;
        const open = menu.hidden;
        menu.hidden = !open;
        e.currentTarget.setAttribute('aria-expanded', String(open));
      });
      $('#btn-td-export-md', root)?.addEventListener('click', () => {
        const menu = $('#td-more-menu', root); if (menu) menu.hidden = true;
        downloadTextFile(`${asset.id}.md`, formatAssetMarkdown(asset));
        showToast(L('已导出 Markdown 文件到本机', 'Exported Markdown file locally'));
      });
      $('#btn-td-copy-all', root)?.addEventListener('click', () => {
        const menu = $('#td-more-menu', root); if (menu) menu.hidden = true;
        navigator.clipboard?.writeText(formatAssetMarkdown(asset)).catch(() => {});
        showToast(L('已复制完整摘要与原文', 'Copied summary & transcript'));
      });
      $('#btn-td-ask-agent', root)?.addEventListener('click', () => {
        state.agentScope = asset.id;
        state.activeTab = 'agent';
        renderAll();
      });
      $('#btn-td-ask-agent-empty', root)?.addEventListener('click', () => {
        state.agentScope = asset.id;
        state.activeTab = 'agent';
        renderAll();
      });
      $('#btn-td-dl-audio', root)?.addEventListener('click', () => {
        const menu = $('#td-more-menu', root); if (menu) menu.hidden = true;
        const p = asset._liveAudioPath || `~/Rutta Bar/Audio/${asset.id}.m4a`;
        showToast(L(`已定位本机原声：${p}`, `Located local clip: ${p}`));
      });
      $('#btn-audio-play', root)?.addEventListener('click', () => {
        if (playingAssetId === asset.id) { stopPlayback(); updatePlaybackDOM(asset); }
        else { if (quotePlayPct >= 99) quotePlayPct = 0; startPlayback(asset); }
      });
      $$('[data-seek-bar]', root).forEach((sp) => sp.addEventListener('click', () => {
        quotePlayPct = Number(sp.dataset.seekBar);
        if (liveAudioEl && liveAudioEl.duration) {
          liveAudioEl.currentTime = (quotePlayPct / 100) * liveAudioEl.duration;
        }
        updatePlaybackDOM(asset);
      }));
      $('#btn-speed', root)?.addEventListener('click', () => {
        const speeds = [1, 1.25, 1.5, 2];
        state.playbackSpeed = speeds[(speeds.indexOf(state.playbackSpeed) + 1) % speeds.length];
        if (liveAudioEl) liveAudioEl.playbackRate = state.playbackSpeed;
        renderView();
      });
      $('#btn-td-view-tx', root)?.addEventListener('click', () => openTranscriptReaderModal(asset));
      $('#btn-open-tx-reader', root)?.addEventListener('click', () => openTranscriptReaderModal(asset));
      $('#btn-td-open-tx-menu', root)?.addEventListener('click', () => {
        const menu = $('#td-more-menu', root); if (menu) menu.hidden = true;
        openTranscriptReaderModal(asset);
      });
      $('#btn-inline-copy-tx', root)?.addEventListener('click', () => {
        navigator.clipboard?.writeText(formatAssetMarkdown(asset)).catch(() => {});
        showToast(L('已复制完整原文与摘要', 'Copied full transcript & summary'));
      });
      $('#btn-toggle-tx', root)?.addEventListener('click', () => {
        if (!state.collapsedTranscriptIds) state.collapsedTranscriptIds = {};
        state.collapsedTranscriptIds[asset.id] = !state.collapsedTranscriptIds[asset.id];
        renderView();
      });
      $$('[data-rename-spk]', root).forEach((btn) => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sid = btn.dataset.renameSpk;
        const cur = state.speakerAliases?.[sid] || memberById(sid)?.name || sid;
        const next = window.prompt(L('修正说话人名称（本机即时更新）', 'Rename speaker label (updates locally)'), cur);
        if (next && next.trim()) {
          if (!state.speakerAliases) state.speakerAliases = {};
          state.speakerAliases[sid] = next.trim();
          renderView();
          showToast(L(`已将说话人更新为「${next.trim()}」`, `Speaker updated to "${next.trim()}"`));
        }
      }));
      $('#btn-toggle-edit', root)?.addEventListener('click', () => {
        if (isEditing) { state.editingAssetId = null; state.editDraft = null; }
        else {
          state.editingAssetId = asset.id;
          state.editDraft = { title: pick(asset.title), note: pick(asset.keyFact?.note || '') };
        }
        renderView();
      });
      $('#btn-ie-cancel', root)?.addEventListener('click', () => { state.editingAssetId = null; state.editDraft = null; renderView(); });
      $('#btn-ie-save', root)?.addEventListener('click', () => {
        const nt = $('#ie-title', root)?.value.trim();
        const nn = $('#ie-note', root)?.value.trim();
        if (nt) asset.title = { zh: nt, en: nt };
        if (nn && asset.keyFact) asset.keyFact.note = { zh: nn, en: nn };
        state.editingAssetId = null;
        state.editDraft = null;
        renderView();
        showToast(L('已更新本机摘要', 'Summary updated locally'));
      });
      $('#btn-toggle-priv', root)?.addEventListener('click', () => {
        asset.visibility = asset.visibility === 'private' ? 'team' : 'private';
        renderAll();
        showToast(asset.visibility === 'private'
          ? L('已转为仅自己可见，不会外发团队工具', 'Marked private — kept strictly on your Mac')
          : L('已恢复团队共享范围', 'Shared with team scope'));
      });
      $('#btn-td-resolve-slot', root)?.addEventListener('click', () => {
        state.gcalSlot = state.gcalSlot === '16:00' ? '15:00' : '16:00';
        renderView();
        showToast(state.gcalSlot === '16:00' ? L('已避开冲突，改为周二 16:00', 'Conflict cleared — switched to Tue 16:00') : L('已恢复周二 15:00', 'Reset to Tue 15:00'));
      });
      $('#btn-activate-nudge', root)?.addEventListener('click', () => activateGmailNudgeForAsset(asset));
      $$('[data-td-preview]', root).forEach((b) => b.addEventListener('click', () => openWorkflowLivePreview(b.dataset.tdPreview)));
      $$('[data-td-copy-body]', root).forEach((b) => b.addEventListener('click', () => {
        navigator.clipboard?.writeText(b.dataset.tdCopyBody || '').catch(() => {});
        showToast(L('已复制到剪贴板', 'Copied to clipboard'));
      }));
      $$('[data-td-open-ext]', root).forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.tdOpenExt;
        if (k.endsWith(':antigravity')) { openAppDetailSheet('antigravity'); return; }
        if (k.endsWith(':codex') && asset._isLiveLocal) { openAppDetailSheet('codex'); return; }
        if (k.endsWith(':claude') && asset._isLiveLocal) { openAppDetailSheet('claude'); return; }
        if (!state.confirmedDeliveries) state.confirmedDeliveries = {};
        state.confirmedDeliveries[k] = true;
        renderView();
        showToast(L(`已确认并打开 ${b.dataset.appname} → ${b.dataset.dest}`, `Confirmed & opened ${b.dataset.appname} → ${b.dataset.dest}`));
      }));
    }
  }

  /* =====================================================================
   * VIEW 1.5 (V41 NEW): ZEN AGENT — CALM, GROUNDED & DIFFERENTIATED DRAFTS
   * Inspired by Ambi clarity: single centered column, minimal prose,
   * preview-before-commit per-app cards & local MCP continuity.
   * ===================================================================== */
  function buildAgentReply(rawInput) {
    const q = (rawInput || '').trim();
    const low = q.toLowerCase();
    const vis = visibleAssetsForCurrentUser();
    const scopedAsset = state.agentScope !== 'today' ? vis.find((a) => a.id === state.agentScope) : null;
    const hasAcme = vis.some((a) => a.id === 'asset-hubspot-debrief');
    const idSeed = Date.now().toString(36);

    // 1. Custom sync rule request
    if (/(规则|rule|吐槽|原声库|voc|以后|whenever|every time|自动记|自动发)/i.test(low)) {
      const draft = compileNaturalRule(q);
      return {
        text: L(`已为你准备好一条同步规则，确认预览后即刻生效：`, `Prepared a custom sync rule — preview and enable below:`),
        ruleDraft: draft,
        cards: []
      };
    }

    // 2. Why did launch move / Why not Option B
    if (/(为什么|改到|12.*10|dec 10|why|原因|否决|delay|shift|launch|排期)/i.test(low)) {
      return {
        text: L(
          '为了给 Mac 合盖休眠唤醒回归留足 1 周时间，团队昨天 16:40 白板讨论后决定将上线从 12 月 3 日顺延至 12 月 10 日。',
          'To give QA a full week for Mac lid-closed sleep/wake testing, the team moved launch from Dec 3 to Dec 10 during yesterday’s 16:40 whiteboard sync.'
        ),
        whyNot: L('否决 12 月 3 日：合盖唤醒压测周期不足，宁可延后 7 天保稳定性。', 'Why not Dec 3: Not enough buffer for sleep/wake QA; worth +7 days for stability.'),
        sourceAssetId: 'asset-notion-shift',
        sourceLabel: L('核对 16:40 原声', 'Check 16:40 source'),
        cards: [
          {
            id: `ag-notion-${idSeed}`,
            appId: 'notion',
            appName: 'Notion',
            arch: L('原位更新', 'In-Place'),
            dest: 'Q4 Launch Roadmap',
            title: L('上线日期 · 12 月 3 日 → 12 月 10 日', 'Launch Date · Dec 3 → Dec 10'),
            body: L('更新原里程碑行并附改期理由（0 重复条目）。', 'Updates existing milestone row with rationale (0 duplicates).'),
            guardrail: L('原位更新 · 5 分钟内可撤回', 'In-place update · 5m undo'),
            cta: L('确认更新 Notion', 'Update Notion')
          },
          {
            id: `ag-slack-${idSeed}`,
            appId: 'slack',
            appName: 'Slack',
            arch: L('3 行简讯', '3-Line Digest'),
            dest: '#product',
            title: L('给远程同事的 3 行变更通知', '3-Line Update for Remote Team'),
            body: L('变更：上线改至 12/10 · 原因：补足合盖唤醒测试 · 跟进：Maya 周一通知试点客户。', 'Change: Launch → Dec 10 · Why: Sleep/wake QA · Owner: Maya updates pilots Monday.'),
            guardrail: L('绝不 @channel · 原声仅留本机', 'No @channel · Audio stays private'),
            cta: L('发送到 #product', 'Post to #product')
          }
        ]
      };
    }

    // 3. Acme debrief / HubSpot / Gmail / Calendar
    if (/(acme|hubspot|gmail|邮件|草稿|日历|calendar|复盘|报价|sales|client|sarah)/i.test(low)) {
      if (!hasAcme) {
        return {
          text: L('你当前的权限范围内没有 Acme 的销售复盘记录。', 'No Acme sales debrief is visible under your current account scope.'),
          cards: []
        };
      }
      const slot = state.gcalSlot || '15:00';
      return {
        text: L(
          'Acme 真正的卡点不是价格，而是信息安全禁止录音上传云端。已按不同 App 的安全边界备好 3 份草稿，确认后再写入：',
          'Acme’s real blocker is InfoSec’s ban on cloud audio—not price. Prepared 3 tailored drafts respecting each app’s guardrails:'
        ),
        whyNot: L('否决年度折扣方案：直接改用「原声留本机 + 3 个月试点」切入。', 'Why not annual discount: Pivot straight to local-Mac audio spec + 3-month pilot.'),
        sourceAssetId: 'asset-hubspot-debrief',
        sourceLabel: L('核对 15:04 桌边复盘', 'Check 15:04 debrief'),
        cards: [
          {
            id: `ag-hs-${idSeed}`,
            appId: 'hubspot',
            appName: 'HubSpot',
            arch: L('金额锁定', 'Amount Locked'),
            dest: 'Deal · Acme Corp',
            title: L('商机复盘备注 + Next Step', 'Deal Debrief Note & Next Step'),
            body: L('真实卡点：InfoSec 禁止云端原声；下一步：今晚发本地安全白皮书，下周演示 15 分钟。', 'Blocker: InfoSec bans cloud audio. Next Step: Send local security brief tonight; 15m demo next Tue.'),
            guardrail: L('仅写备注 · 合同金额与阶段锁定 · 不录通话对方', 'Notes only · Amount locked · Desk debrief only'),
            cta: L('确认写入 HubSpot', 'Update HubSpot')
          },
          {
            id: `ag-gm-${idSeed}`,
            appId: 'gmail',
            appName: 'Gmail',
            arch: L('仅存草稿', 'Drafts Only'),
            dest: 'To: sarah@acme-design.io',
            title: L('Re: Rutta Bar 本地安全说明与试点方案', 'Re: Rutta Bar Local Security Brief & Pilot'),
            body: L('Hi Sarah，附上本机音频隔离说明与 Mac 软件先试用的 3 个月试点方案，期待下周二 15 分钟技术演示。', 'Hi Sarah — attaching our local-Mac audio brief and 3-month Mac app pilot plan ahead of Tuesday’s 15m walkthrough.'),
            guardrail: L('仅存入 Gmail 草稿箱 · 绝不自动代发邮件', 'Saves to Drafts only · Never auto-sends'),
            cta: L('存入 Gmail 草稿箱', 'Save Gmail Draft')
          },
          {
            id: `ag-cal-${idSeed}`,
            appId: 'gcal',
            appName: 'Google Calendar',
            arch: L('暂定占位', 'Tentative Hold'),
            dest: 'Primary Calendar',
            title: L('Acme 本地安全技术演示 (15m)', 'Acme Local Security Walkthrough (15m)'),
            body: slot === '16:00'
              ? L('时间：下周二 16:00 – 16:15（已避开设计评审冲突）', 'Slot: Next Tue 16:00 – 16:15 (conflict cleared)')
              : L('原定周二 15:00 与「设计评审」冲突，建议改到 16:00。', 'Tue 15:00 conflicts with Design Review — switch to 16:00.'),
            guardrail: L('私人暂定占位 · 不向客户发日程邀请', 'Private tentative hold · No guest invites sent'),
            hasConflict: slot !== '16:00',
            cta: L('预占 16:00 空档', 'Hold Tue 16:00')
          }
        ]
      };
    }

    // 4. Claude / Codex / Brief / Context Handoff
    if (/(claude|codex|brief|简报|上下文|mcp|代码|工程|研发|0\.86|固件)/i.test(low)) {
      const mdText = L(
        '# r1-brief.md\n\n## 当前拍板\n- 保持 Rutta 后台轻量，重点强化 Agent 与差异化分发\n- 声学门禁阈值锁定 0.86（15.7mm 双孔基线，误触发 0%）\n\n## 否决方案\n- 放弃重型会议收件箱；放弃 0.78 阈值（路过访客偶发闪灯）\n\n## 建议下一句\n> 按 0.86 阈值更新固件参数并关单 Linear R1-108',
        '# r1-brief.md\n\n## Decided\n- Keep Rutta Bar lightweight; focus on Agent & tailored app dispatch\n- Lock local voice gate at 0.86 (15.7mm baseline, 0% false wake)\n\n## Why not Option B\n- Ruled out heavy inbox UI; ruled out 0.78 gate (visitor flicker)\n\n## Suggested Prompt\n> Apply 0.86 gate params and close Linear R1-108'
      );
      return {
        text: L(
          '已合并今天的相关讨论与否决理由，生成一份可直接给 Claude 或 Codex 续聊的项目简报：',
          'Merged today’s context and rejected options into a clean handoff brief ready for Claude or Codex:'
        ),
        sourceAssetId: 'asset-claude-pos',
        sourceLabel: L('核对 14:20 讨论', 'Check 14:20 talk'),
        cards: [
          {
            id: `ag-md-${idSeed}`,
            appId: 'claude',
            appName: 'Claude & Codex',
            arch: L('MCP 简报', 'MCP Brief'),
            dest: 'r1-brief.md · mcp://localhost:41730',
            title: 'r1-brief.md',
            body: L('已含：拍板结论 + 否决原因（不走重型后台 / 弃用 0.78）+ 建议提示词。', 'Includes: Decision + Why not B (no heavy UI / drop 0.78) + Suggested prompt.'),
            mdCopy: mdText,
            guardrail: L('仅交接确认文字 · 零源代码上传 · 可跨模型复用', 'Approved text only · 0 source code upload · Cross-model'),
            cta: L('同步到 Claude & Codex', 'Sync to Claude & Codex')
          }
        ]
      };
    }

    // 5. General / Scoped summary
    const ref = scopedAsset || vis[0];
    return {
      text: ref
        ? L(
          `基于「${pick(ref.shortTitle)}」：${pick(ref.keyFact?.note || ref.title)}。你可以让我整理成 Claude/Codex 简报、写入 Notion，或发一条 3 行 Slack 摘要。`,
          `From “${pick(ref.shortTitle)}”: ${pick(ref.keyFact?.note || ref.title)}. Ask me to brief Claude/Codex, update Notion, or draft a 3-line Slack update.`
        )
        : L('今天还没有可见对话。你可以直接问我某次讨论，或让我创建一条同步规则。', 'No conversations in scope yet. Ask about a talk or add a sync rule.'),
      whyNot: ref?.keyFact?.whyNot ? pick(ref.keyFact.whyNot) : '',
      sourceAssetId: ref?.id || null,
      sourceLabel: ref ? L(`核对 ${pick(ref.when)} 原声`, `Check ${pick(ref.when)} source`) : '',
      cards: []
    };
  }

  function submitAgentPrompt(rawText, presetKey = null) {
    const text = (rawText || '').trim();
    if (!text) return;
    if (!Array.isArray(state.agentMessages)) state.agentMessages = [];
    const inferredKey = presetKey || (
      /(规则|rule|吐槽|原声库|voc|以后|whenever|every time|自动记|自动发)/i.test(text) ? 'rule'
        : /(为什么|改到|12.*10|dec 10|why|原因|否决|delay|shift|launch|排期)/i.test(text) ? 'why-dec10'
          : /(acme|hubspot|gmail|邮件|草稿|日历|calendar|复盘|报价|sales|client|sarah)/i.test(text) ? 'acme'
            : /(claude|codex|brief|简报|上下文|mcp|代码|工程|研发|0\.86|固件)/i.test(text) ? 'brief'
              : null
    );
    const PRESET_USER_TEXT = {
      'why-dec10': { zh: '为什么把上线改到 12 月 10 日？', en: 'Why did launch move to Dec 10?' },
      'acme': { zh: '把 Acme 复盘发到 HubSpot 和 Gmail', en: 'Draft Acme debrief for HubSpot & Gmail' },
      'brief': { zh: '整理给 Claude / Codex 的项目简报', en: 'Build a brief for Claude & Codex' },
      'rule': { zh: '以后聊到的客户吐槽，不要进待办，直接写入 Notion「用户原声库」并标出紧急度', en: 'Save customer feedback into Notion Customer VoC DB with priority' }
    };
    state.agentMessages.push({
      role: 'user',
      text,
      presetKey: inferredKey,
      bilingualText: inferredKey && PRESET_USER_TEXT[inferredKey] ? PRESET_USER_TEXT[inferredKey] : null
    });
    const reply = buildAgentReply(text);
    state.agentMessages.push({ role: 'agent', sourcePrompt: text, presetKey: inferredKey, ...reply });
    state.agentInput = '';
    renderAll();
    setTimeout(() => {
      const sc = $('#view-container .scroll-y');
      if (sc) sc.scrollTop = sc.scrollHeight;
    }, 30);
  }

  function relocalizeAgentMessages() {
    if (!Array.isArray(state.agentMessages) || !state.agentMessages.length) return;
    state.agentMessages = state.agentMessages.map((m) => {
      if (m.role === 'user') {
        return { ...m, text: m.bilingualText ? pick(m.bilingualText) : m.text };
      }
      const nextReply = buildAgentReply(m.sourcePrompt || '');
      // Preserve card IDs so confirmed states stay green across language switches
      if (Array.isArray(m.cards) && Array.isArray(nextReply.cards)) {
        nextReply.cards = nextReply.cards.map((c, idx) => (m.cards[idx] ? { ...c, id: m.cards[idx].id } : c));
      }
      return { role: 'agent', sourcePrompt: m.sourcePrompt, presetKey: m.presetKey, ...nextReply };
    });
  }

  function loadPrismUserRules() {
    try {
      const raw = localStorage.getItem('rutta_prism_rules_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [
      { id: 'pr_default_1', text: '试麦、寒暄和无关闲聊一律静默拦截，绝不写入任何 AI 或 Notion', enabled: true, builtIn: true },
      { id: 'pr_default_2', text: '超过 60 天未人工更新的旧 Notion 表自动保护，不匹配的新内容统一进顶层 Voice Inbox', enabled: true, builtIn: true }
    ];
  }

  function savePrismUserRules(list) {
    try { localStorage.setItem('rutta_prism_rules_v1', JSON.stringify(list)); } catch (_) {}
  }

  function renderAgentView(root) {
    const live = liveEngine();
    const liveSt = live ? live.getStatus() : null;
    const sessions = live ? (live.getSessions() || []) : [];
    const stObj = liveSt?.state || { decisions: [], openItems: [], openQuestions: [], recentSessions: [], filteredNoiseCount: 0 };
    const decisions = stObj.decisions || [];
    const openItems = (stObj.openItems || []).filter((x) => x.status !== 'done');
    const resolvedItems = (stObj.openItems || []).filter((x) => x.status === 'done');
    const openQuestions = (stObj.openQuestions || []).filter((x) => x.status !== 'resolved');
    const noiseCount = Number(stObj.filteredNoiseCount || sessions.filter((s) => s.value_tier === 'L0_NOISE_OR_BANTER').length || 0);
    const llmEng = liveSt?.llmEngine || null;
    const memStats = liveSt?.memoryStats || null;
    const gateAudit = liveSt?.gateAudit || [];
    const notionSt = liveSt?.notion || null;
    const hookPolicy = liveSt?.profile?.hookPolicy || 'strict_gated';
    const globalRulesMode = liveSt?.profile?.globalRulesMode || 'rolling_whiteboard';
    const hotKb = liveSt?.rollingMdBytes ? (liveSt.rollingMdBytes / 1024).toFixed(1) : (liveSt?.rollingMd ? (new Blob([liveSt.rollingMd]).size / 1024).toFixed(1) : '0.0');
    const subUri = liveSt?.mcpEndpoint || 'http://127.0.0.1:41730/mcp';
    const userRules = loadPrismUserRules();
    if (!state.prismTab || !['decisions', 'actions', 'questions', 'rules'].includes(state.prismTab)) state.prismTab = 'decisions';
    if (!state.prismEngTab) state.prismEngTab = 'policy'; // 'policy' | 'audit' | 'trace' | 'wb'
    const pTab = state.prismTab;
    const cmdResp = state.prismCmdResp || null;

    // Live Autonomous Synapses (with real official icons & live state)
    const synapseTargets = [
      { id: 'antigravity', name: 'Antigravity', active: Boolean(live && liveSt?.clients?.antigravity?.installed) },
      { id: 'claude', name: 'Claude', active: Boolean(live && liveSt?.clients?.claude?.installed) },
      { id: 'codex', name: 'Codex', active: Boolean(live && liveSt?.clients?.codex?.installed) },
      { id: 'notion', name: 'Notion', active: Boolean(live && notionSt?.connected) }
    ];
    const activeSynapses = synapseTargets.filter((s) => s.active);

    // Clean human-language suggestions (Zero emoji clutter!)
    const quickDirectives = [
      [L('立规矩 · 客户吐槽进收件箱', 'Rule · Feedback → Inbox'), L('以后聊到客户吐槽，只进 Notion 收件箱，不要自动建待办', 'Always route customer feedback to Notion Voice Inbox only, never auto-create tasks')],
      [L('立即同步最新结论到 Notion', 'Sync updates to Notion'), L('立即把最新结论和待办同步到 Notion', 'Sync latest decisions and actions to Notion now')],
      decisions.length
        ? [L('查共识 · 北极星最新拍板与待定', 'Recall · Latest decisions'), L('北极星最新拍板和还没定下来的事有哪些？', 'What are the latest decisions and open questions for Northstar?')]
        : [L('总结最近一次讨论结论', 'Summarize latest discussion'), L('总结一下刚才讨论的最新结论和待办', 'Summarize latest decisions and actions')]
    ];

    // Right column: Human-readable Autonomous Accomplishments & Protections (Zero engineering jargon!)
    const autoFeed = [];
    const pendingNotices = notionSt?.pendingNotifications || [];
    for (const n of pendingNotices.slice(0, 2)) {
      autoFeed.push({
        kind: 'alert',
        badge: L('已替你更新 Notion', 'Notion Updated'),
        text: n.summary || n.title,
        meta: L('支持撤销', 'Reversible'),
        url: n.url || '',
        undoId: n.undoId || ''
      });
    }
    if (activeSynapses.length) {
      autoFeed.push({
        kind: 'pass',
        badge: L('跨端静默同步', 'Auto-Synced'),
        text: L(`最新项目背景已就绪，打开 ${activeSynapses.map((s) => s.name).join(' / ')} 直接提问即可，无需重复解释前情。`, `Context live across ${activeSynapses.map((s) => s.name).join(', ')} — zero re-explaining.`),
        meta: `${activeSynapses.length}/4 ${L('在线', 'Live')}`
      });
    }
    if (notionSt?.ignoredDormantDbs?.length) {
      autoFeed.push({
        kind: 'shield',
        badge: L('防误写保护', 'Protected'),
        text: L(`已自动避开 ${notionSt.ignoredDormantDbs.length} 张长期未用的旧 Notion 表（${notionSt.ignoredDormantDbs.map((d) => d.title).join('、')}），新内容安全落入顶层 Voice Hub。`, `Skipped ${notionSt.ignoredDormantDbs.length} archived Notion DB(s) and routed cleanly to Voice Hub.`),
        meta: notionSt.hubPageUrl ? L('查看 Hub', 'Open Hub') : L('已拦截', 'Safe'),
        url: notionSt.hubPageUrl || ''
      });
    }
    if (noiseCount > 0) {
      autoFeed.push({
        kind: 'shield',
        badge: L('杂音已滤除', 'Noise Filtered'),
        text: L(`已自动拦截 ${noiseCount} 段试麦与日常闲聊，不写入任何外部工具、不打扰你的 AI 对话。`, `Filtered ${noiseCount} mic checks & banter clips automatically.`),
        meta: L('0 污染', 'Clean')
      });
    }
    const supersededDec = decisions.find((d) => d.supersedes);
    if (supersededDec) {
      autoFeed.push({
        kind: 'mutate',
        badge: L('口径自动纠偏', 'Auto-Updated'),
        text: L(`已把「${supersededDec.topic}」从「${supersededDec.supersedes}」自动覆写为最新拍板，避免 AI 引用过时方案。`, `Superseded “${supersededDec.topic}” so your AIs never quote stale plans.`),
        meta: supersededDec.updated_label || ''
      });
    }

    const renderWorldModelBody = () => {
      if (pTab === 'rules') {
        return `
          <div class="pn-node-grid">
            ${userRules.map((r) => `
              <div class="pn-cog-card ${r.enabled ? 'is-pass' : 'is-shielded'}">
                <div class="pnc-head">
                  <span class="pnc-chip ${r.enabled ? 'is-green' : 'is-dim'}">${r.builtIn ? L('默认护栏', 'CORE GUARD') : L('专属规矩', 'CUSTOM RULE')}</span>
                  <div style="margin-left:auto;display:flex;align-items:center;gap:8px;">
                    <button type="button" class="pn-mini-link" data-toggle-rule="${esc(r.id)}">${r.enabled ? L('已启用', 'On') : L('已暂停', 'Paused')}</button>
                    ${!r.builtIn ? `<button type="button" class="pn-mini-link is-danger" data-del-rule="${esc(r.id)}">${L('删除', 'Delete')}</button>` : ''}
                  </div>
                </div>
                <div class="pnc-stmt">${esc(r.text)}</div>
              </div>
            `).join('')}
          </div>
        `;
      }
      if (!live) {
        return `<div class="pn-empty">${L('启动本机 Rutta 引擎后，PRISM 智脑将自动呈现最新共识与待推进事项。', 'Start local Rutta engine to view PRISM live memory.')}</div>`;
      }
      if (pTab === 'decisions') {
        if (!decisions.length) return `<div class="pn-empty">${L('暂无正式拍板。聊出明确结论后，PRISM 会自动凝练到这里并同步各端。', 'No active decisions yet.')}</div>`;
        return `
          <div class="pn-node-grid">
            ${decisions.map((d) => `
              <div class="pn-cog-card ${d.supersedes ? 'is-evolved' : ''}">
                <div class="pnc-head">
                  <span class="pnc-dot ${d.supersedes ? 'is-amber' : 'is-cyan'}"></span>
                  <strong class="pnc-topic">${esc(d.topic || L('最新结论', 'Decision'))}</strong>
                  ${d.owner ? `<span class="pnc-owner">${esc(d.owner)}</span>` : ''}
                  <span class="pnc-time">${esc(d.updated_label || '')}</span>
                </div>
                <div class="pnc-stmt">${esc(d.statement)}</div>
                ${d.supersedes ? `
                  <div class="pnc-diff">
                    <span class="pnc-old">${esc(d.supersedes)}</span>
                    <span class="pnc-arrow">⟶</span>
                    <span class="pnc-new">${L('已自动覆写为最新口径', 'Superseded in place')}</span>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        `;
      }
      if (pTab === 'actions') {
        return `
          <div class="pn-node-grid">
            ${openItems.length ? openItems.map((it) => `
              <div class="pn-cog-card">
                <div class="pnc-head">
                  <span class="pnc-chip is-blue">${L('待推进', 'TO DO')}</span>
                  <strong class="pnc-topic">${esc(it.owner || L('待指派', 'Unassigned'))}</strong>
                </div>
                <div class="pnc-stmt">${esc(it.text)}</div>
              </div>
            `).join('') : `<div class="pn-empty">${L('暂无未完成待办', 'All action items completed')}</div>`}
            ${resolvedItems.length ? `
              <div class="pn-resolved-bar">
                <strong>✓ ${L('口头确认已自动闭环', 'Auto-Closed by Voice')}</strong>
                ${resolvedItems.map((r) => `<span>${esc(r.text)}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }
      // questions
      if (!openQuestions.length) return `<div class="pn-empty">${L('目前没有悬而未决的事项。', 'No open questions.')}</div>`;
      return `
        <div class="pn-node-grid">
          ${openQuestions.map((q) => `
            <div class="pn-cog-card is-tbd">
              <div class="pnc-head">
                <span class="pnc-chip is-amber">${L('尚未拍板 · 绝不替你瞎猜', 'OPEN · TBD')}</span>
                <span class="pnc-time">${esc(q.owner && q.owner !== '待定' ? q.owner : L('待确认', 'Unassigned'))}</span>
              </div>
              <div class="pnc-stmt">${esc(q.question)}</div>
            </div>
          `).join('')}
        </div>
      `;
    };

    const renderEngineDrawer = () => {
      if (!state.prismShowEngine) return '';
      const eTab = state.prismEngTab || 'policy';
      return `
        <section class="pn-engine-drawer">
          <div class="pned-head">
            <div class="pned-title">
              <strong>⚙️ ${L('底层引擎与介入边界（高级）', 'Engine Telemetry & Governance (Advanced)')}</strong>
              <div class="pned-badges">
                ${llmEng ? `<span class="prism-engine-pill ${llmEng.active ? 'is-ai' : ''}">${esc(llmEng.active ? `AI · ${llmEng.model}` : llmEng.source)}</span>` : ''}
                ${memStats ? `<span class="prism-engine-pill is-vec">${esc(memStats.embedWorkerReady ? `ONNX · ${memStats.embedDim}d · ${memStats.vectorCount} vec` : 'FTS5')}</span>` : ''}
                <span class="prism-engine-pill is-lat">Hot ${esc(hotKb)}KB · Cold ${esc(liveSt?.sessionCount ?? sessions.length)} ${L('场', 'clips')}</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${live ? `<button type="button" class="pn-bar-btn" id="btn-prism-rebuild-mem">⚡ ${L('刷新向量索引', 'Reindex')}</button>` : ''}
              ${live ? `<button type="button" class="pn-bar-btn" id="btn-prism-recompute">↻ ${L('重跑状态机', 'Recompute')}</button>` : ''}
              <button type="button" class="pn-bar-btn" id="btn-prism-close-eng">✕ ${L('收起', 'Close')}</button>
            </div>
          </div>

          <div class="pn-tabs" style="padding:8px 14px;border-bottom:0.5px solid rgba(148,163,184,0.12);">
            ${[
              ['policy', L('介入策略与内存', 'Policies & Memory')],
              ['audit', L(`门控判定日志 (${gateAudit.length})`, `Gate Audit (${gateAudit.length})`)],
              ['trace', L(`逐场分流追踪 (${sessions.length})`, `Session Trace (${sessions.length})`)],
              ['wb', L('热白板全文', 'Hot Whiteboard')]
            ].map(([k, lbl]) => `<button type="button" class="pn-tab ${eTab === k ? 'is-active' : ''}" data-prism-eng-tab="${k}">${lbl}</button>`).join('')}
          </div>

          <div class="pned-body">
            ${eTab === 'policy' ? `
              <div class="pned-policy-grid">
                <div class="pn-gov-block">
                  <span class="pn-gov-lbl">${L('Hook 介入策略（无价值时保持 0 存在感）', 'Hook Eligibility Mode')}</span>
                  <div class="pn-seg-group">
                    ${[
                      ['strict_gated', L('精准静默（推荐）', '5-Step Gate')],
                      ['pull_only', L('零侵入（仅 MCP）', 'Pull-Only')],
                      ['proactive', L('会议积极', 'Proactive')]
                    ].map(([k, lbl]) => `<button type="button" class="pn-seg-btn ${hookPolicy === k ? 'is-active' : ''}" data-hook-policy="${k}">${lbl}</button>`).join('')}
                  </div>
                </div>
                <div class="pn-gov-block">
                  <span class="pn-gov-lbl">${L('全局规则文件边界', 'Global Rules Scope')}</span>
                  <div class="pn-seg-group">
                    ${[
                      ['minimal_pointer', L('极简接入指针（0 泄露）', 'Minimal Pointer')],
                      ['rolling_whiteboard', L('同步热白板', 'Sync Hot State')]
                    ].map(([k, lbl]) => `<button type="button" class="pn-seg-btn ${globalRulesMode === k ? 'is-active' : ''}" data-rules-mode="${k}">${lbl}</button>`).join('')}
                  </div>
                </div>
              </div>
              <div class="pned-tier-strip">
                <span>① Hot State: <b>${esc(hotKb)} KB</b></span>
                <span>② Warm SQLite+ONNX: <b>${esc(memStats ? `${memStats.chunkCount} 段 / ${memStats.ramVectorKb} KB RAM（年 2 万条仅 ${memStats.projectedYear20kMb} MB）` : 'Ready')}</b></span>
                <span>③ Cold Archive: <b>${esc(liveSt?.sessionCount ?? sessions.length)} 场原声</b></span>
              </div>
            ` : eTab === 'audit' ? (
              gateAudit.length ? `
                <div class="pn-node-grid" style="max-height:240px;overflow-y:auto;">
                  ${gateAudit.map((a) => `
                    <div class="pn-cog-card ${a.gated ? 'is-pass' : 'is-shielded'}">
                      <div class="pnc-head">
                        <span class="pnc-chip ${a.gated ? 'is-green' : 'is-dim'}">${a.gated ? L('✓ 最小注入', '✓ INJECT') : L('⊘ 静默 {}', '⊘ SILENT {}')}</span>
                        <span class="pnc-code">${esc(a.stage || '')}</span>
                        <span class="pnc-time">${esc(a.latency_ms)}ms · Cos ${esc(Number(a.top_vec_sim || 0).toFixed(2))} · ${(a.ts || '').slice(11, 19)}</span>
                      </div>
                      <div class="pnc-stmt" style="font-size:11.6px;">${esc(a.reason || '')}${a.matched_title ? ` → ${esc(a.matched_title)}` : ''}</div>
                    </div>
                  `).join('')}
                </div>
              ` : `<div class="pn-empty">${L('尚无门控日志', 'No gate audit entries yet')}</div>`
            ) : eTab === 'trace' ? (
              sessions.length ? `
                <div class="pn-node-grid" style="max-height:240px;overflow-y:auto;">
                  ${sessions.slice(0, 12).map((s) => {
                    const isL0 = s.value_tier === 'L0_NOISE_OR_BANTER';
                    const isL1 = s.value_tier === 'L1_DISCUSSION_OR_NOTE';
                    return `
                      <button type="button" class="pn-trace-card ${isL0 ? 'is-noise' : ''}" data-prism-open-session="live-${esc(s.session_id)}">
                        <div class="pnt-left">
                          <div class="pnc-head">
                            <span class="pnc-code">#${esc(s.seq || '')}</span>
                            <span class="pnc-chip ${isL0 ? 'is-dim' : isL1 ? 'is-blue' : 'is-green'}">${isL0 ? 'L0 拦截' : isL1 ? 'L1 留档' : 'L2 跃迁'}</span>
                            <strong class="pnc-topic">${esc(s.title || s.session_id)}</strong>
                          </div>
                          <div class="pnt-summary">${esc(s.routing?.reason || s.summary || '')}</div>
                        </div>
                      </button>
                    `;
                  }).join('')}
                </div>
              ` : `<div class="pn-empty">${L('暂无实录', 'No sessions')}</div>`
            ) : `
              <div class="pn-wb-head">
                <span>${L('当前三端实时同步的热白板全文', 'Live Hot Whiteboard Synced to AI Clients')}</span>
                <button type="button" class="pn-ghost-btn" id="btn-prism-copy-wb">${ICONS.copy} ${L('复制', 'Copy')}</button>
              </div>
              <pre class="pn-wb-pre">${esc(liveSt?.rollingMd || L('暂无内容', 'Empty'))}</pre>
            `}
          </div>
        </section>
      `;
    };

    root.innerHTML = `
      <header class="apple-page-header prism-light-head">
        <div class="aph-left">
          <h1>${L('智脑', 'PRISM')}</h1>
          <span class="aph-sub">${L(`已沉淀 ${decisions.length} 条拍板 · 自动过滤 ${noiseCount} 段杂音`, `${decisions.length} decisions · ${noiseCount} noise filtered`)}</span>
        </div>
        <div class="aph-right">
          <button type="button" class="ap-btn-subtle ${state.prismShowEngine ? 'is-active' : ''}" id="btn-prism-toggle-eng">${L('引擎与边界', 'Engine & Rules')}</button>
        </div>
      </header>

      <div class="scroll-y prism-light-scroll">
        <div class="prism-cortex-wrap prism-light-wrap">

          ${renderEngineDrawer()}

          <!-- 1. PURE APPLE INTELLIGENCE SPOTLIGHT COMMAND STAGE (ZERO BOX CLUTTER!) -->
          <section class="v62-prism-spotlight">
            <div class="pcs-input-row v62-spot-bar">
              <span class="pcs-spark" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.7L19.5 10.5l-5.6 1.8L12 18l-1.9-5.7L4.5 10.5l5.6-1.8L12 3z"/></svg>
              </span>
              <input type="text" id="prism-query-input" value="${esc(state.agentInput || '')}" placeholder="${L('向 PRISM 下指令、立一条分发规矩，或追问刚才聊了什么…', 'Ask PRISM, teach a routing rule, or sync to Notion…')}">
              <button type="button" class="ap-btn-primary" id="btn-prism-query">${L('执行', 'Run')}</button>
            </div>
            <div class="v62-spot-hints">
              ${quickDirectives.map(([lbl, cmd]) => `<button type="button" class="v62-hint-link" data-prism-q="${esc(cmd)}">${esc(lbl)}</button>`).join('')}
            </div>

            ${cmdResp ? `
              <div class="pcs-response ${cmdResp.tone === 'ok' ? 'is-pass' : cmdResp.tone === 'muted' ? 'is-blocked' : ''}">
                <div class="pcs-resp-head">
                  <span class="pnc-chip ${cmdResp.tone === 'ok' ? 'is-green' : cmdResp.tone === 'muted' ? 'is-dim' : 'is-blue'}">${esc(cmdResp.badge)}</span>
                  <strong>${esc(cmdResp.headline)}</strong>
                  <button type="button" class="pn-mini-link" id="btn-prism-clear-resp" style="margin-left:auto;">${L('收起', 'Dismiss')}</button>
                </div>
                ${cmdResp.bodyHtml || ''}
                ${cmdResp.footnote ? `<div class="pcs-resp-foot">${esc(cmdResp.footnote)}</div>` : ''}
              </div>
            ` : ''}
          </section>

          <!-- 2. EDITORIAL TWO-COLUMN MEMORY & ACTIVITY (HAIRLINE DIVIDERS, ZERO NESTED CARDS!) -->
          <div class="prism-matrix v62-prism-matrix">
            <section class="pn-panel pn-world-panel">
              <div class="pn-panel-head v62-tab-bar">
                <div class="pn-tabs">
                  ${[
                    ['decisions', L('最新结论', 'Decisions'), decisions.length],
                    ['actions', L('待推进', 'Actions'), openItems.length],
                    ['questions', L('待确认', 'Open TBD'), openQuestions.length],
                    ['rules', L('分发规矩', 'Rules'), userRules.length]
                  ].map(([k, lbl, cnt]) => `<button type="button" class="v62-tab-btn ${pTab === k ? 'is-active' : ''}" data-prism-tab="${k}"><span>${lbl}</span><small>${cnt}</small></button>`).join('')}
                </div>
              </div>
              <div class="pn-panel-body v62-editorial-list">
                ${renderWorldModelBody()}
              </div>
            </section>

            <aside class="pn-side-col">
              <section class="pn-panel">
                <div class="pn-side-head">
                  <strong>${L('智脑动态', 'Autonomous Activity')}</strong>
                  <span>${L(`${activeSynapses.length}/4 工具在线`, `${activeSynapses.length}/4 live`)}</span>
                </div>
                <div class="pn-pulse-list v62-pulse-editorial">
                  ${autoFeed.map((ev) => `
                    <div class="pn-pulse-item is-${ev.kind}">
                      <div class="pnpi-top">
                        <span class="pnpi-tag">${esc(ev.badge)}</span>
                        <span class="pnpi-meta">${esc(ev.meta || '')}</span>
                      </div>
                      <div class="pnpi-text">${esc(ev.text)}</div>
                      ${(ev.url || ev.undoId) ? `
                        <div class="pnpi-actions">
                          ${ev.url ? `<a href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer" class="pn-mini-link">${L('去查看 ↗', 'Open ↗')}</a>` : ''}
                          ${ev.undoId ? `<button type="button" class="pn-mini-link" data-prism-undo="${esc(ev.undoId)}">${L('撤销', 'Undo')}</button>` : ''}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              </section>
            </aside>
          </div>

        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $('#btn-ag-copy-mcp', root)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(subUri).catch(() => {});
      showToast(L('已复制本机开放 MCP 地址', 'Local Open MCP URL copied'));
    });
    $('#btn-prism-toggle-eng', root)?.addEventListener('click', () => {
      state.prismShowEngine = !state.prismShowEngine;
      renderView();
    });
    $('#btn-prism-close-eng', root)?.addEventListener('click', () => {
      state.prismShowEngine = false;
      renderView();
    });
    $$('[data-prism-eng-tab]', root).forEach((b) => b.addEventListener('click', () => {
      state.prismEngTab = b.dataset.prismEngTab;
      renderView();
    }));
    $('#btn-prism-copy-wb', root)?.addEventListener('click', () => {
      if (liveSt?.rollingMd) navigator.clipboard?.writeText(liveSt.rollingMd).catch(() => {});
      showToast(L('已复制当前三端同步热白板', 'Copied live whiteboard'));
    });
    $('#btn-prism-rebuild-mem', root)?.addEventListener('click', async () => {
      const btn = $('#btn-prism-rebuild-mem', root);
      if (btn) { btn.disabled = true; btn.textContent = L('刷新中…', 'Indexing…'); }
      const r = await live?.rebuildMemoryIndex();
      if (r && r.ok) showToast(L(`✓ 向量索引已刷新（${r.chunkCount} 段切片 · ${r.elapsed_ms}ms）`, `✓ Reindexed ${r.chunkCount} chunks`));
      else showToast(L(`刷新失败：${r?.error || 'error'}`, `Failed`));
      renderAll();
    });
    $('#btn-prism-recompute', root)?.addEventListener('click', async () => {
      const btn = $('#btn-prism-recompute', root);
      if (btn) { btn.disabled = true; btn.textContent = L('重跑中…', 'Recomputing…'); }
      const r = await live?.recomputeAgent();
      if (r && r.ok) showToast(L('✓ PRISM 状态机已重算并刷新各端', '✓ State machine recomputed'));
      else showToast(L(`重算失败：${r?.error || 'error'}`, `Failed`));
      renderAll();
    });
    $$('[data-prism-tab]', root).forEach((b) => b.addEventListener('click', () => {
      state.prismTab = b.dataset.prismTab;
      renderView();
    }));
    $$('[data-open-app-sheet]', root).forEach((b) => b.addEventListener('click', () => {
      const aid = b.dataset.openAppSheet;
      if (aid) openAppDetailSheet(aid);
    }));
    $$('[data-toggle-rule]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.toggleRule;
      const next = loadPrismUserRules().map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
      savePrismUserRules(next);
      renderView();
    }));
    $$('[data-del-rule]', root).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.delRule;
      const next = loadPrismUserRules().filter((r) => r.id !== id);
      savePrismUserRules(next);
      showToast(L('已删除该条规矩', 'Rule removed'));
      renderView();
    }));
    $$('[data-prism-undo]', root).forEach((b) => b.addEventListener('click', async () => {
      const uid = b.dataset.prismUndo;
      if (!uid || !live) return;
      b.disabled = true;
      const r = await live.undoNotionAction(uid);
      showToast(r?.ok ? L(`↩ 已撤销：${r.title || ''}`, `↩ Reverted`) : (r?.error || 'Undo failed'));
      renderAll();
    }));
    $$('[data-hook-policy]', root).forEach((b) => b.addEventListener('click', async () => {
      const mode = b.dataset.hookPolicy;
      await live?.updateProfile({ hookPolicy: mode });
      showToast(L('✓ 已更新 Hook 介入策略', '✓ Hook policy updated'));
      renderAll();
    }));
    $$('[data-rules-mode]', root).forEach((b) => b.addEventListener('click', async () => {
      const mode = b.dataset.rulesMode;
      await live?.updateProfile({ globalRulesMode: mode });
      showToast(L('✓ 已更新全局规则边界', '✓ Global rules mode updated'));
      renderAll();
    }));
    $$('[data-prism-open-session]', root).forEach((b) => b.addEventListener('click', () => {
      state.selectedAssetId = b.dataset.prismOpenSession;
      state.activeTab = 'today';
      renderAll();
    }));
    $('#btn-prism-clear-resp', root)?.addEventListener('click', () => {
      state.prismCmdResp = null;
      renderView();
    });

    // Intelligent Command Router: 1) Teach Rule  2) Execute Real App Sync  3) Instant Recall
    const runPrismCommand = async (rawText) => {
      const q = String(rawText || '').trim();
      if (!q) return;
      state.agentInput = q;

      // 1. Teach / Steer Standing Rule
      if (/(以后|每次|规则|不要进|只进|别推|只同步|不要自动|always route|never auto|rule:)/i.test(q)) {
        const list = loadPrismUserRules();
        const exists = list.some((r) => r.text === q);
        if (!exists) {
          list.unshift({ id: `pr_${Date.now()}`, text: q, enabled: true, builtIn: false });
          savePrismUserRules(list);
        }
        state.prismTab = 'rules';
        state.prismCmdResp = {
          tone: 'ok',
          badge: L('✓ 已记住新规矩', '✓ Rule Saved'),
          headline: L('PRISM 已记下你的专属分发规则，后续录音将自动按此执行', 'PRISM saved your standing rule and will apply it automatically'),
          bodyHtml: `<div class="pcs-resp-body">“${esc(q)}”</div>`,
          footnote: L('已收入下方「已教规矩」，随时可暂停或删除', 'Manage anytime under Rules below')
        };
        showToast(L('✓ PRISM 已学会这条新规矩', '✓ New PRISM rule saved'));
        renderView();
        return;
      }

      // 2. Direct Execution Command (Sync Notion / Recompute)
      if (/(同步.*notion|更新.*notion|sync.*notion)/i.test(q)) {
        if (!live || !notionSt?.connected) {
          state.prismCmdResp = {
            tone: 'muted',
            badge: L('需先连接 Notion', 'Connect Notion'),
            headline: L('当前尚未连接 Notion，点上方 Notion 图标即可一键授权', 'Notion is not connected yet — click the Notion pill above to connect'),
            bodyHtml: ''
          };
          renderView();
          return;
        }
        const btn = $('#btn-prism-query', root);
        if (btn) { btn.disabled = true; btn.textContent = L('执行中…', 'Running…'); }
        const r = await live.syncNotionNow({ includeLatestSession: true, syncStateLedger: true });
        state.prismCmdResp = {
          tone: r?.ok ? 'ok' : 'muted',
          badge: r?.ok ? L('✓ 已执行 Notion 同步', '✓ Notion Synced') : L('同步未完成', 'Sync Error'),
          headline: r?.ok
            ? (r.syncedCount > 0 ? L(`已将 ${r.syncedCount} 条最新内容整理进你的 Notion Voice Hub`, `Synced ${r.syncedCount} new item(s) to Notion Voice Hub`) : L('你的 Notion 已是最新状态（0 条重复写入，旧归档表未受影响）', 'Notion is already up to date (0 duplicates)'))
            : (r?.error || 'Error'),
          bodyHtml: notionSt.hubPageUrl ? `<div class="pcs-resp-body"><a href="${esc(notionSt.hubPageUrl)}" target="_blank" rel="noopener noreferrer" class="pn-mini-link">${L('直接打开我的 Notion Voice Hub ↗', 'Open Notion Voice Hub ↗')}</a></div>` : '',
          footnote: L('通过 5 步防误写门控校验完成', 'Verified via 5-step safety gate')
        };
        renderAll();
        return;
      }

      // 3. Instant Executive Recall (Clean human answer — no raw FTS/Cos clutter!)
      if (!live) {
        showToast(L('请先启动本机 Rutta 引擎', 'Start local Rutta engine first'));
        return;
      }
      const btn = $('#btn-prism-query', root);
      if (btn) { btn.disabled = true; btn.textContent = L('思考中…', 'Thinking…'); }
      const res = await live.queryAgent(q);
      if (res && res.ok) {
        const decHtml = (res.matchedDecisions || []).length
          ? `<div class="pcs-resp-sec"><b>${L('最新拍板结论', 'Latest Decisions')}</b>${res.matchedDecisions.map((d) => `<div>• <b>${esc(d.topic)}</b>：${esc(d.statement)}${d.supersedes ? ` <em style="color:#FDE68A;">(${L('已替代', 'was')}: ${esc(d.supersedes)})</em>` : ''}</div>`).join('')}</div>`
          : '';
        const qHtml = (res.matchedQuestions || []).length
          ? `<div class="pcs-resp-sec"><b>${L('尚未拍板（明确待定）', 'Still Open (TBD)')}</b>${res.matchedQuestions.map((x) => `<div>• ${esc(x.question)}</div>`).join('')}</div>`
          : '';
        const sHtml = (res.matchedSessions || []).length
          ? `<div class="pcs-resp-sec"><b>${L('对应原话出处', 'Source Quotes')}</b>${res.matchedSessions.slice(0, 2).map((ms) => `<div style="margin-top:4px;">▸ <b>${esc(ms.title)}</b>（${esc((ms.participants || []).join(' · '))}）：${esc((ms.quotes || [])[0] || '')}</div>`).join('')}</div>`
          : '';
        state.prismCmdResp = {
          tone: res.gated ? 'ok' : 'muted',
          badge: res.gated ? L('✓ 已从智脑记忆提取', '✓ Recalled') : L('⊘ 无需调取语音记忆', '⊘ No Memory Needed'),
          headline: res.gated
            ? L('已为你收拢相关最新结论与原话依据', 'Here is the latest verified context from your recordings')
            : L('这件事与你的历史录音无关，PRISM 保持静默不打扰', 'Unrelated to your recordings — PRISM stays silent to avoid noise'),
          bodyHtml: (decHtml || qHtml || sHtml) ? `<div class="pcs-resp-body">${decHtml}${qHtml}${sHtml}</div>` : '',
          footnote: res.latency_ms ? `${res.latency_ms.total}ms · ${L('本机离线语义核验完成（详细参数见右上角「引擎与边界」）', 'Local semantic check complete (details in Engine & Rules)')}` : ''
        };
        renderView();
      }
    };

    $$('[data-prism-q]', root).forEach((b) => b.addEventListener('click', () => runPrismCommand(b.dataset.prismQ)));
    $('#btn-prism-query', root)?.addEventListener('click', () => runPrismCommand($('#prism-query-input', root)?.value));
    $('#prism-query-input', root)?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runPrismCommand(e.target.value);
    });
  }

  /* =====================================================================
   * VIEW 2 (UNIFIED 7-APP SINGLE-SURFACE STUDIO!): App 与工作流 (v28)
   * All roles see the EXACT SAME 7 mainstream Apps!
   * Clean distinction: 个人工具 (each member owns independently) vs 团队管道 (workspace-level, Admin-managed)
   * ===================================================================== */
  /* =====================================================================
   * V43 APPLE-MINIMAL APPS & DISPATCH VIEW + OFFICIAL bar.rutta.io FLOW VISUAL
   * Cuts 55 noisy buttons -> ~16 crisp Apple Settings controls!
   * Top: Official bar.rutta.io Ambient Capture -> R1 -> Ambient Dispatch visual
   * Below: Clean Apple System Settings rows (1 click -> focused Single-App Sheet)
   * ===================================================================== */
  let activeDetailAppId = null;

  function openAppDetailSheet(appId) {
    activeDetailAppId = appId;
    const modal = $('#app-detail-modal');
    if (!modal) return;
    modal.hidden = false;
    renderAppDetailSheet();
  }

  function openTranscriptReaderModal(asset) {
    const modal = $('#transcript-reader-modal');
    if (!modal || !asset) return;
    let searchQ = '';
    let selectedSpk = 'all';
    let viewMode = 'turns'; // 'turns' | 'markdown'

    const turns = asset.transcript || [];
    const spkNames = [...new Set(turns.map((tr) => tr.speakerName || state.speakerAliases?.[tr.speakerId] || memberById(tr.speakerId)?.name || tr.speakerId))];

    $('#txr-modal-title').textContent = pick(asset.title) || L('完整原文本回溯', 'Full Transcript');
    $('#txr-modal-sub').textContent = `${pick(asset.dateFull)} · ${turns.length} ${L('段原话 · 免下载直看', 'turns · Inline Reader')}`;

    const body = $('#txr-body');
    const act = $('#txr-actions');

    const renderBody = () => {
      const q = searchQ.trim().toLowerCase();
      const filtered = turns.filter((tr) => {
        const spkName = tr.speakerName || state.speakerAliases?.[tr.speakerId] || memberById(tr.speakerId)?.name || tr.speakerId;
        if (selectedSpk !== 'all' && spkName !== selectedSpk) return false;
        if (q && !(pick(tr) || '').toLowerCase().includes(q) && !spkName.toLowerCase().includes(q)) return false;
        return true;
      });
      const highlight = (text) => {
        const safe = esc(text);
        if (!q) return safe;
        const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return safe.replace(re, '<mark class="txr-mark">$1</mark>');
      };

      body.innerHTML = `
        <div class="txr-toolbar">
          <input type="search" class="txr-search" id="txr-search-input" value="${esc(searchQ)}" placeholder="${L('在原文本中搜索关键词、人名或数字…', 'Search keywords or speakers in transcript…')}">
          <div class="txr-mode-seg">
            <button type="button" class="btn btn-sm ${viewMode === 'turns' ? 'btn-primary' : 'btn-default'}" data-txr-mode="turns">${L('按人逐句回溯', 'Speaker Turns')}</button>
            <button type="button" class="btn btn-sm ${viewMode === 'markdown' ? 'btn-primary' : 'btn-default'}" data-txr-mode="markdown">${L('Markdown 原文', 'Raw Markdown')}</button>
          </div>
        </div>
        ${viewMode === 'turns' ? `
          <div class="txr-spk-pills">
            <button type="button" class="txr-pill ${selectedSpk === 'all' ? 'is-active' : ''}" data-txr-spk="all">${L(`全部 (${turns.length})`, `All (${turns.length})`)}</button>
            ${spkNames.map((n) => `<button type="button" class="txr-pill ${selectedSpk === n ? 'is-active' : ''}" data-txr-spk="${esc(n)}">${esc(n)}</button>`).join('')}
          </div>
          <div class="txr-turns-list">
            ${filtered.length ? filtered.map((tr) => {
              const spk = memberById(tr.speakerId);
              const spkLabel = tr.speakerName || state.speakerAliases?.[tr.speakerId] || spk?.name || tr.speakerId;
              return `
                <div class="tx-turn">
                  <div class="tx-head">
                    <span class="tx-spk">
                      <strong style="color:${tr.speakerColor || spk?.color || 'var(--ink)'};font-size:12.5px;">${esc(spkLabel)}</strong>
                      ${tr.overlap ? `<span class="ov-badge">${tr.overlapSeparated ? L('VoxLock 叠音分离', 'VoxLock') : L('叠音', 'Overlap')}</span>` : ''}
                    </span>
                    <span class="tx-ts">${esc(pick(tr.ts))}</span>
                  </div>
                  <div class="tx-body">${highlight(pick(tr))}</div>
                </div>
              `;
            }).join('') : `<div style="padding:24px;text-align:center;color:var(--label-3);font-size:12.5px;">${L('未找到匹配的原文片段', 'No matching transcript turns')}</div>`}
          </div>
        ` : `
          <pre class="txr-pre">${esc(formatAssetMarkdown(asset))}</pre>
        `}
      `;

      const inp = $('#txr-search-input', body);
      inp?.addEventListener('input', (e) => {
        searchQ = e.target.value;
        const pos = e.target.selectionStart;
        renderBody();
        const nextInp = $('#txr-search-input', body);
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
      });
      $$('[data-txr-mode]', body).forEach((b) => b.addEventListener('click', () => { viewMode = b.dataset.txrMode; renderBody(); }));
      $$('[data-txr-spk]', body).forEach((b) => b.addEventListener('click', () => { selectedSpk = b.dataset.txrSpk; renderBody(); }));
    };

    act.innerHTML = `
      <button type="button" class="btn btn-ghost" id="btn-txr-dl">${ICONS.download}<span>${L('另存为 .md 文件', 'Save .md')}</span></button>
      <button type="button" class="btn btn-default" id="btn-txr-copy">${ICONS.copy}<span>${L('一键复制全文', 'Copy All')}</span></button>
      <button type="button" class="btn btn-primary" id="btn-txr-close">${L('完成', 'Done')}</button>
    `;
    $('#btn-txr-dl', act)?.addEventListener('click', () => {
      downloadTextFile(`${asset.id}.md`, formatAssetMarkdown(asset));
      showToast(L('已导出 Markdown 文件到本机', 'Exported Markdown file'));
    });
    $('#btn-txr-copy', act)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(formatAssetMarkdown(asset)).catch(() => {});
      showToast(L('已复制完整原文本', 'Copied full transcript'));
    });
    $('#btn-txr-close', act)?.addEventListener('click', () => { modal.hidden = true; });

    renderBody();
    modal.hidden = false;
  }

  let activeDailyRawState = null;

  async function openDailyRawTranscriptModal(initialDay = '') {
    const modal = $('#transcript-reader-modal');
    const lv = liveEngine();
    if (!modal || !lv) return;
    const body = $('#txr-body');
    const act = $('#txr-actions');
    const requestedKey = initialDay || 'latest';
    $('#txr-modal-title').textContent = L('按天完整原始转写（大模型直读资产）', 'Daily Raw Transcript (LLM Direct-Read)');
    $('#txr-modal-sub').textContent = L('正在读取本机原始时间线转写…', 'Loading local chronological raw transcript…');
    body.innerHTML = `<div style="padding:36px;text-align:center;color:var(--label-3);font-size:13px;">${L('读取中…', 'Loading…')}</div>`;
    act.innerHTML = '';
    modal.hidden = false;

    let currentData = await lv.getRawTranscriptDay(requestedKey);
    if (!currentData || !currentData.ok) {
      activeDailyRawState = null;
      body.innerHTML = `<div style="padding:36px;text-align:center;color:var(--label-3);font-size:13px;">${L('暂未读取到按天原始转写，请先录音或同步 RuttaBars。', 'No daily raw transcripts found yet.')}</div>`;
      act.innerHTML = `<button type="button" class="btn btn-primary" id="btn-txr-close">${L('关闭', 'Close')}</button>`;
      $('#btn-txr-close', act)?.addEventListener('click', () => { activeDailyRawState = null; modal.hidden = true; });
      return;
    }

    const closeModal = () => {
      activeDailyRawState = null;
      modal.hidden = true;
    };

    const renderDay = (data, { preserveScroll = false, queryKey = null } = {}) => {
      const prevPreScroll = preserveScroll ? (body.querySelector('.txr-pre')?.scrollTop || 0) : 0;
      currentData = data;
      const days = data.availableDays || [];
      const updatedLabel = data.lastUpdatedAt ? new Date(data.lastUpdatedAt).toLocaleString() : '—';
      const revNow = Number(data.revision || data.turnCount || 0);
      const effectiveKey = queryKey || activeDailyRawState?.queryKey || requestedKey;
      activeDailyRawState = {
        queryKey: effectiveKey,
        day: data.day,
        rev: revNow,
        refresh: async () => {
          if (modal.hidden) { activeDailyRawState = null; return; }
          const fresh = await lv.getRawTranscriptDay(effectiveKey);
          if (fresh && fresh.ok && !modal.hidden) {
            renderDay(fresh, { preserveScroll: true, queryKey: effectiveKey });
          }
        }
      };
      $('#txr-modal-sub').textContent = L(
        `${data.day} · 共 ${data.sessionCount || 0} 场 / ${data.turnCount || 0} 句 · 最后更新 ${updatedLabel} · 未经二层删减`,
        `${data.day} · ${data.sessionCount || 0} sessions / ${data.turnCount || 0} turns · Updated ${updatedLabel}`
      );
      body.innerHTML = `
        <div class="txr-spk-pills" style="margin-bottom:10px;">
          ${days.map((d) => `
            <button type="button" class="txr-pill ${d.day === data.day ? 'is-active' : ''}" data-raw-day="${esc(d.day)}">
              ${esc(d.day)} (${d.sessionCount})
            </button>
          `).join('')}
        </div>
        <pre class="txr-pre" style="max-height:56vh;">${esc(data.markdown || '')}</pre>
      `;
      if (preserveScroll && prevPreScroll > 0) {
        const nextPre = body.querySelector('.txr-pre');
        if (nextPre) nextPre.scrollTop = prevPreScroll;
      }
      $$('[data-raw-day]', body).forEach((b) => b.addEventListener('click', async () => {
        const dayKey = b.dataset.rawDay;
        const next = await lv.getRawTranscriptDay(dayKey);
        if (next && next.ok) renderDay(next, { preserveScroll: false, queryKey: dayKey });
      }));
      act.innerHTML = `
        <button type="button" class="btn btn-ghost" id="btn-txr-dl">${ICONS.download}<span>${L('另存为 .md', 'Save .md')}</span></button>
        <button type="button" class="btn btn-default" id="btn-txr-copy">${ICONS.copy}<span>${L('复制整天原文', 'Copy Full Day')}</span></button>
        <button type="button" class="btn btn-primary" id="btn-txr-close">${L('完成', 'Done')}</button>
      `;
      $('#btn-txr-dl', act)?.addEventListener('click', () => {
        downloadTextFile(`rutta-raw-${currentData.day}.md`, currentData.markdown || '');
        showToast(L(`已导出 ${currentData.day} 完整原始转写`, `Exported ${currentData.day} raw transcript`));
      });
      $('#btn-txr-copy', act)?.addEventListener('click', () => {
        navigator.clipboard?.writeText(currentData.markdown || '').catch(() => {});
        showToast(L('已复制整天原始转写 Markdown', 'Copied daily raw transcript'));
      });
      $('#btn-txr-close', act)?.addEventListener('click', closeModal);
    };

    renderDay(currentData, { preserveScroll: false, queryKey: requestedKey });
  }

  function renderAppDetailSheet() {
    const modal = $('#app-detail-modal');
    if (!modal || modal.hidden || !activeDetailAppId) return;
    const aid = activeDetailAppId;
    const c = connectorById(aid);
    const routes = (state.appRoutes && state.appRoutes[aid]) || [];
    const isConn = isAppConnected(aid);
    const isTeam = isTeamApp(aid);
    const hwBlocked = isAppHardwareBlocked(aid);
    const canAuth = canManageAppAuth(aid);
    const displayName = aid === 'gmail' ? 'Gmail & Google Calendar' : (c?.name || aid);
    const isLiveNativeClient = aid === 'antigravity' || aid === 'codex' || aid === 'claude';
    const isRealNotion = aid === 'notion';
    const isSoonApp = isComingSoonApp(aid);
    const live = liveEngine();
    const liveStatus = live ? live.getStatus() : null;
    const notionStatus = liveStatus?.notion || null;
    const liveClientInfo = liveStatus?.clients?.[aid] || null;
    const isNotInstalledLocally = Boolean(live && isLiveNativeClient && liveClientInfo && liveClientInfo.detected === false);
    const amb = live ? live.getAmbientState() : null;

    $('#ad-app-icon').innerHTML = renderToolMark(aid, 'lg');
    $('#ad-modal-title').textContent = displayName;
    $('#ad-modal-sub').textContent = isRealNotion
      ? L('聊完自动整理进 Notion，不用手动复制粘贴', 'Auto-organizes your spoken notes & tasks into Notion — zero copy-paste')
      : (pick(c?.trustBrief) || (c?.mode || ''));

    const body = $('#ad-body');
    const act = $('#ad-actions');

    if (isRealNotion) {
      const nConn = Boolean(live && notionStatus?.connected);
      const dbs = notionStatus?.databases || [];
      const activeUserDbs = dbs.filter((d) => d.freshness === 'active');
      const ruttaHubDbs = dbs.filter((d) => d.freshness === 'rutta_hub');
      const dormantDbs = notionStatus?.ignoredDormantDbs || dbs.filter((d) => d.freshness === 'dormant');
      const eligibleDbs = dbs.filter((d) => d.freshness !== 'dormant');
      const topPages = (notionStatus?.topLevelPages?.length ? notionStatus.topLevelPages : (notionStatus?.pages || []));
      const preview = state.notionPreview || null;
      const lastSync = state.notionLastSync || null;
      const briefing = state.notionBriefing || null;
      const pendingNotices = notionStatus?.pendingNotifications || [];
      const undoLog = notionStatus?.recentUndoLog || [];
      const gateAudit = notionStatus?.recentGateAudit || [];
      const isActiveSynced = Boolean(nConn && (notionStatus?.hubPageId || ruttaHubDbs.length > 0));
      const defaultPage = topPages.find((p) => p.id === notionStatus?.defaultParentPageId) || topPages[0] || null;
      const inboxDbObj = dbs.find((d) => d.id === notionStatus?.inboxDbId) || null;
      const meetingsDbObj = dbs.find((d) => d.id === notionStatus?.meetingsDbId) || null;
      const tasksDbObj = dbs.find((d) => d.id === notionStatus?.tasksDbId) || null;

      const kindLabel = (r) => {
        if (r.op === 'RESOLVE_EXISTING_TASK' || r.op === 'RESOLVE_DONE') return L('推进完成', 'Done');
        if (r.kind === 'stale_spec' || r.op === 'FLAG_STALE_SPEC') return L('文档提醒', 'Spec Alert');
        if (r.kind === 'inbox' || r.op === 'CREATE_INBOX_ITEM') return L('收件箱', 'Inbox');
        if (r.kind === 'meeting' || r.op === 'CREATE_PAGE' || r.op === 'APPEND_SAME_DAY') return L('会议', 'Meeting');
        if (r.kind === 'task' || r.op === 'CREATE_TASK' || r.op === 'UPDATE_IN_PLACE') return L('待办', 'Task');
        return L('拍板', 'Decision');
      };
      const rowDisplayText = (u) => {
        if (u.impact === 'high' && u.summary) return u.summary;
        return u.title || u.summary || '';
      };

      const dbOptions = (selectedId) => [
        `<option value="">${L('暂不写入', 'Not linked')}</option>`,
        ...eligibleDbs.map((d) => `<option value="${esc(d.id)}" ${d.id === selectedId ? 'selected' : ''}>${esc(d.icon ? `${d.icon} ` : '')}${esc(d.title)}${d.freshness === 'rutta_hub' ? ' (Rutta Hub)' : ''}</option>`),
        ...(dormantDbs.length ? [`<optgroup label="${esc(L('已自动忽略的历史归档表（超 60 天未更新）', 'Ignored archived DBs (>60d stale)'))}">${dormantDbs.map((d) => `<option value="${esc(d.id)}" ${d.id === selectedId ? 'selected' : ''}>${esc(d.title)} (${d.daysSinceHumanEdit || '?'}d)</option>`).join('')}</optgroup>`] : [])
      ].join('');

      body.innerHTML = `
        <div class="ad-status-row">
          <span class="asc-status-dot ${nConn ? '' : 'is-off'}">
            <i></i>
            ${!live
              ? L('需开启本机 Rutta 后连接 Notion', 'Start local Rutta to connect Notion')
              : nConn
                ? (isActiveSynced
                    ? L(`智能同步运行中 · ${notionStatus.workspaceName || 'Notion'}`, `Smart Sync Active · ${notionStatus.workspaceName || 'Notion'}`)
                    : L(`已连接 · ${notionStatus.workspaceName || 'Notion'}（确认存放位置即可开始）`, `Connected · ${notionStatus.workspaceName || 'Notion'} (1 click left)`))
                : L('未连接 · 点一下即可完成授权', 'Not Connected · 1-Click Setup')}
          </span>
          ${nConn ? `
            <div style="display:flex;align-items:center;gap:10px;font-size:11.5px;">
              <button type="button" class="btn-link-quiet" id="btn-notion-scan">↻ ${L('重新检查', 'Refresh')}</button>
              <button type="button" class="btn-link-quiet" id="btn-notion-disconnect">${L('断开连接', 'Disconnect')}</button>
            </div>
          ` : ''}
        </div>

        ${!nConn ? `
          <div class="notion-setup-card">
            <div class="nsc-head">
              <strong>${L('连接你的 Notion，全程只需 2 下点击', 'Connect Your Notion in 2 Clicks')}</strong>
            </div>
            <p style="margin:0;font-size:12.5px;color:var(--label-2);line-height:1.6;">
              ${L('点击下方按钮后会弹出 Notion 官方确认页，选好想同步的页面点「允许访问」即可。Rutta 会自动避开长期未用的旧表，只在你一眼可见的顶层入口建立收件箱，或精准联动近期活跃看板。', 'Approve access once in Notion’s official popup — Rutta ignores archived databases, creates a clean top-level Voice Hub, and only updates active workspaces when matched.')}
            </p>
            ${live && notionStatus?.oauthReady ? `
              <div style="margin-top:6px;">
                <a class="btn btn-primary" href="${esc(live?.getBaseUrl()?.replace('127.0.0.1', 'localhost') || 'http://localhost:41730')}/api/notion/oauth/start" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;">${L('一键授权连接 Notion ↗', 'Connect Notion ↗')}</a>
              </div>
            ` : !live ? `
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:6px;">
                <a class="btn btn-primary" href="http://localhost:41730/api/notion/oauth/start" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;">${L('一键授权连接 Notion ↗', 'Connect Notion ↗')}</a>
                <a class="btn btn-default btn-sm" href="http://localhost:41730/?role=${encodeURIComponent(state.currentAccountId)}&tab=apps&skip=1&openApp=notion" style="text-decoration:none;display:inline-flex;align-items:center;height:32px;">${L('切换到本机控制台 ↗', 'Open Local Console ↗')}</a>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-notion-probe-local" style="height:32px;">↻ ${L('重试检测本机', 'Retry Local')}</button>
              </div>
              <p style="margin:6px 0 0;font-size:11.5px;color:var(--label-3);line-height:1.55;">
                ${L('说明：网页端依赖本机 Rutta Bar 桌面端（v75）完成 Notion 官方 OAuth 安全回调（纯静态网页无法直接保存 OAuth 密钥）。如本机已启动 Rutta Bar，直接点上方按钮即可跳过浏览器拦截完成一键授权；如尚未安装桌面端，请先安装或点击下方「看同步效果示意」。', 'Note: Notion OAuth callback is handled locally by Rutta Bar Desktop (v75). If Rutta Bar is running on your Mac, click Connect Notion above directly; otherwise install the desktop app first or preview below.')}
              </p>
            ` : `
              <div style="margin-top:6px;padding:10px 12px;border-radius:10px;background:rgba(0,0,0,0.03);border:1px solid var(--border);font-size:12px;color:var(--label-2);line-height:1.55;">
                <strong>${L('请升级到最新 v75 安装包后一键授权', 'Upgrade to v75 for 1-Click Notion Auth')}</strong>
                <div style="margin-top:3px;">${L('当前本机后台运行的是旧版 Rutta 引擎（不含内置一键授权配置）。重新打开最新 v75 安装包并双击「首次打不开请双击我」重启后，此处会自动显示一键授权按钮，无需手填任何 ID/密钥。', 'Your local engine is an older build without built-in OAuth. Install v75 and run the launcher script to unlock 1-click Notion auth with zero manual IDs.')}</div>
              </div>
            `}
            <details style="margin-top:6px;font-size:11.2px;color:var(--label-3);">
              <summary style="cursor:pointer;user-select:none;">${L('开发者备用：使用 Token 或自定义 OAuth App', 'Developer fallback: Token or Custom OAuth App')}</summary>
              <div class="nsc-input-row" style="margin-top:8px;">
                <input type="password" id="notion-token-input" placeholder="ntn_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" autocomplete="off">
                <button type="button" class="btn btn-default btn-sm" id="btn-notion-connect" ${!live ? 'disabled' : ''}>${L('Token 连接', 'Connect Token')}</button>
              </div>
              <div style="font-size:11px;margin-top:8px;color:var(--label-3);">Redirect URI: <code>${esc(notionStatus?.oauthRedirectUri || 'http://localhost:41730/api/notion/oauth/callback')}</code></div>
              <div class="nsc-input-row" style="margin-top:6px;">
                <input type="text" id="notion-oauth-cid" placeholder="OAuth Client ID" autocomplete="off">
                <input type="password" id="notion-oauth-csec" placeholder="OAuth Client Secret" autocomplete="off">
                <button type="button" class="btn btn-default btn-sm" id="btn-notion-save-oauth" ${!live ? 'disabled' : ''}>${L('保存', 'Save')}</button>
              </div>
            </details>
          </div>
        ` : !isActiveSynced ? `
          <!-- UNIVERSAL ZERO-IDIOT ONBOARDING CONFIRMATION CARD -->
          <div class="notion-confirm-card">
            <div class="ncc-title">
              <strong>${L('已安全扫描你的 Notion，确认一下即可开始', 'Workspace checked safely — confirm to start')}</strong>
              <p>${defaultPage
                ? L(`将在你侧边栏顶层「${defaultPage.icon ? `${defaultPage.icon} ` : ''}${defaultPage.title}」下建立专属「🎙️ Rutta Bar · Voice Hub」（含顶层收件箱、待办与会议），一眼可见且绝不打乱旧页面。`, `Rutta will create a clean “🎙️ Rutta Bar · Voice Hub” (Voice Inbox, Action Tracker & Meeting Notes) right inside your top-level “${defaultPage.title}” — visible in your sidebar and never cluttering old folders.`)
                : L('请先重新授权并在 Notion 选页窗口中至少勾选一个顶层页面。', 'Please re-authorize and pick at least one top-level Notion page.')}</p>
            </div>

            ${dormantDbs.length > 0 ? `
              <div style="padding:8px 11px;border-radius:10px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);font-size:11.8px;color:var(--label-1);line-height:1.5;">
                🛡️ ${L(`防误写保护已生效：已自动忽略 ${dormantDbs.length} 张超 ${notionStatus.freshnessDays || 60} 天未人工更新的历史旧表（${dormantDbs.map((d) => `${d.title}${d.daysSinceHumanEdit ? ` · ${d.daysSinceHumanEdit}天前` : ''}`).join('、')}），绝不会往历史归档里乱塞新录音。`, `Safe-routing active: ignored ${dormantDbs.length} archived database(s) untouched for >${notionStatus.freshnessDays || 60} days (${dormantDbs.map((d) => d.title).join(', ')}) so old archives stay untouched.`)}
              </div>
            ` : ''}

            ${activeUserDbs.length > 0 ? `
              <div style="padding:9px 11px;border-radius:10px;background:var(--surface-2,rgba(0,0,0,0.03));border:1px solid var(--border);font-size:11.8px;">
                <strong style="display:block;margin-bottom:6px;color:var(--ink);">${L(`检测到 ${activeUserDbs.length} 张近期活跃表格（可选联动，不匹配的话题仍会安全进入 Voice Inbox）`, `${activeUserDbs.length} active database(s) found (optional direct link — unmatched topics still go safely to Voice Inbox)`)}</strong>
                ${activeUserDbs.map((d) => `
                  <label style="display:flex;align-items:center;gap:7px;margin-top:4px;cursor:pointer;">
                    <input type="checkbox" class="notion-active-db-chk" value="${esc(d.id)}" checked>
                    <span>${esc(d.icon ? `${d.icon} ` : '')}<strong>${esc(d.title)}</strong> <span style="color:var(--label-3);">(${d.daysSinceHumanEdit === 0 ? L('今天更新', 'edited today') : L(`${d.daysSinceHumanEdit} 天前更新`, `${d.daysSinceHumanEdit}d ago`)})</span></span>
                  </label>
                `).join('')}
              </div>
            ` : ''}

            <div class="ncc-checklist">
              <div class="ncc-item">
                <span class="ncc-check">✓</span>
                <div>
                  <strong>${L('顶层 Voice Inbox 极速收口', 'Top-level Voice Inbox')}</strong>
                  <small>${L('消灭 7 步填表录入税；跨项目或不确定的内容安全落进收件箱，绝不张冠李戴', 'Eliminates manual capture; uncertain or cross-project items always land safely in Inbox')}</small>
                </div>
              </div>
              <div class="ncc-item">
                <span class="ncc-check">✓</span>
                <div>
                  <strong>${L('口头完成自动推进状态 + 防文档烂尾', 'Voice-driven Kanban & Stale Spec Guard')}</strong>
                  <small>${L('说做完直接把活跃卡片推到「已完成」并附原话评论；口头改口径自动插提醒块，不覆盖原文', 'Moves matching open cards to Done with evidence; flags contradicting active specs without overwriting prose')}</small>
                </div>
              </div>
              <div class="ncc-item">
                <span class="ncc-check">✓</span>
                <div>
                  <strong>${L('高影响改动必通知 + 支持一键撤销', 'Transparent alerts & 1-click Undo')}</strong>
                  <small>${L('每次改状态或插提醒都会留痕通知，点一下「撤销」即可还原到改前原样', 'Every status update or spec alert can be rolled back cleanly in 1 click')}</small>
                </div>
              </div>
            </div>

            ${topPages.length > 0 ? `
              <div class="ncc-location-row">
                <span>${L('侧边栏顶层存放入口（一眼可见，可更换）', 'Top-level sidebar location')}</span>
                <select id="notion-parent-select" class="notion-select">
                  ${topPages.map((p) => `<option value="${esc(p.id)}" ${p.id === notionStatus.defaultParentPageId ? 'selected' : ''}>${esc(p.icon ? `${p.icon} ` : '')}${esc(p.title)}</option>`).join('')}
                </select>
              </div>
            ` : ''}

            <button type="button" class="btn btn-primary ncc-primary-btn" id="btn-notion-confirm-sync" ${(!topPages.length) ? 'disabled' : ''}>
              ${L('确认建立顶层 Voice Hub 并开始同步', 'Create Voice Hub & Start Syncing')}
            </button>
          </div>
        ` : `
          <!-- ALREADY CONFIRMED & LIVE SMART-GATED SYNC CARD -->
          <div class="notion-live-card is-synced-hero">
            <div class="nsc-head">
              <div>
                <strong style="font-size:13.5px;">${L('✓ Notion 5 步智能路由运行中', '✓ Notion Smart-Gated Sync Active')}</strong>
                <div style="font-size:11.8px;color:var(--label-2);margin-top:2px;">
                  ${L(`已同步 ${notionStatus.syncedSessionsCount || 0} 场会议 · ${notionStatus.syncedTasksCount || 0} 条任务 · ${notionStatus.syncedInboxCount || 0} 条收件箱`, `${notionStatus.syncedSessionsCount || 0} meetings · ${notionStatus.syncedTasksCount || 0} tasks · ${notionStatus.syncedInboxCount || 0} inbox items`)}
                  ${dormantDbs.length ? L(`（已自动保护 ${dormantDbs.length} 张历史旧表）`, ` (${dormantDbs.length} archived DBs protected)`) : ''}
                </div>
              </div>
              <div style="display:flex;gap:7px;flex-wrap:wrap;">
                ${notionStatus.hubPageUrl ? `<a class="btn btn-primary btn-sm" href="${esc(notionStatus.hubPageUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${L('打开 Rutta Hub ↗', 'Open Rutta Hub ↗')}</a>` : ''}
                <button type="button" class="btn btn-default btn-sm" id="btn-notion-sync-now">↻ ${L('立即同步最新内容', 'Sync Latest Now')}</button>
              </div>
            </div>

            ${pendingNotices.length > 0 ? `
              <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.28);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="font-size:12px;color:#B45309;">🔔 ${L(`最近自动推进了 ${pendingNotices.length} 处 Notion 状态/文档（可一键撤销）`, `${pendingNotices.length} automatic Notion update(s) — 1-click Undo available`)}</strong>
                  <button type="button" class="btn-link-quiet" id="btn-notion-dismiss-all" style="font-size:11px;">${L('全部知道了', 'Dismiss all')}</button>
                </div>
                ${pendingNotices.slice(0, 4).map((n) => `
                  <div class="ndb-row" style="padding:5px 0;gap:8px;">
                    <span class="pli-badge is-pass">${esc(kindLabel(n))}</span>
                    <span class="ndb-title" style="font-size:12px;">${esc(n.summary || n.title)}</span>
                    ${n.url ? `<a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer" class="ndb-link">${L('查看 ↗', 'Open ↗')}</a>` : ''}
                    <button type="button" class="btn btn-default btn-sm btn-notion-undo" data-undo-id="${esc(n.undoId)}" style="padding:2px 8px;font-size:11px;">↩ ${L('撤销', 'Undo')}</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="notion-toggle-row">
              <div>
                <strong style="font-size:12.5px;color:var(--ink);">${L('新录音自动同步到 Notion', 'Auto-sync new recordings')}</strong>
                <div style="font-size:11.2px;color:var(--label-3);">${L('L0 闲聊 0 写入 · 活跃度 + 语义双校验 · 同场次幂等防重复', 'Zero banter writes · Freshness + topic gated · Strictly idempotent')}</div>
              </div>
              <button type="button" class="switch" id="sw-notion-autosync" role="switch" aria-checked="${Boolean(notionStatus.autoSync)}"></button>
            </div>

            ${lastSync ? `
              <div class="notion-diff-box is-done">
                <div class="ndb-head">
                  <strong>${lastSync.syncedCount > 0
                    ? L(`✓ 本次同步 ${lastSync.syncedCount} 条内容到 Notion`, `✓ Synced ${lastSync.syncedCount} item(s)`)
                    : L('✓ 已是最新状态（0 条重复写入）', '✓ Already up to date (0 duplicates)')}</strong>
                  ${lastSync.skipped?.length ? `<span style="font-size:11px;color:var(--label-3);">${L(`智能拦截/跳过 ${lastSync.skipped.length} 项`, `${lastSync.skipped.length} skipped by gate`)}</span>` : ''}
                </div>
                ${(lastSync.results || []).slice(0, 6).map((r) => `
                  <div class="ndb-row">
                    <span class="pli-badge is-pass">${esc(kindLabel(r))}</span>
                    <span class="ndb-title">${esc(rowDisplayText(r))}</span>
                    ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="ndb-link">${L('查看 ↗', 'Open ↗')}</a>` : ''}
                    ${r.undoId ? `<button type="button" class="btn-link-quiet btn-notion-undo" data-undo-id="${esc(r.undoId)}" style="font-size:11px;">↩ ${L('撤销', 'Undo')}</button>` : ''}
                  </div>
                `).join('')}
              </div>
            ` : undoLog.filter((u) => !u.undone).length ? `
              <div class="notion-diff-box">
                <div class="ndb-head"><strong>${L('最近同步记录（每条均可一键撤销）', 'Recent Notion updates (every item reversible)')}</strong></div>
                ${undoLog.filter((u) => !u.undone).slice(0, 5).map((u) => `
                  <div class="ndb-row">
                    <span class="pli-slug">${esc(kindLabel(u))}</span>
                    <span class="ndb-title">${esc(rowDisplayText(u))}</span>
                    ${u.url ? `<a href="${esc(u.url)}" target="_blank" rel="noopener noreferrer" class="ndb-link">${L('查看 ↗', 'Open ↗')}</a>` : ''}
                    <button type="button" class="btn-link-quiet btn-notion-undo" data-undo-id="${esc(u.undoId)}" style="font-size:11px;">↩ ${L('撤销', 'Undo')}</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <details class="notion-adv-details">
              <summary>${L('会前待办简报 & 路由审计 / 目标表格设置', 'Pre-meeting briefing, routing audit & target databases')}</summary>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                <button type="button" class="btn btn-default btn-sm" id="btn-notion-briefing">📋 ${L('拉取 Notion 会前未闭环事项', 'Pull Pre-Meeting Briefing')}</button>
                <button type="button" class="btn btn-default btn-sm" id="btn-notion-preview">🔍 ${L('预览下次同步计划', 'Preview Next Sync')}</button>
              </div>
              ${briefing ? `
                <div class="notion-diff-box" style="margin-top:8px;">
                  <div class="ndb-head"><strong>${L(`会前简报：${briefing.openTasks?.length || 0} 条未完待办 · ${briefing.pendingInbox?.length || 0} 条待处理收件箱`, `Briefing: ${briefing.openTasks?.length || 0} open tasks · ${briefing.pendingInbox?.length || 0} inbox items`)}</strong></div>
                  ${(briefing.openTasks || []).slice(0, 5).map((t) => `
                    <div class="ndb-row">
                      <span class="pli-slug">${esc(t.status || 'Open')}</span>
                      <span class="ndb-title">${esc(t.title)}</span>
                      ${t.url ? `<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer" class="ndb-link">${L('查看 ↗', 'Open ↗')}</a>` : ''}
                    </div>
                  `).join('') || `<div style="font-size:11.5px;color:var(--label-3);padding:4px 0;">${L('暂无未闭环待办', 'No open tasks found')}</div>`}
                </div>
              ` : ''}
              ${preview ? `
                <div class="notion-diff-box" style="margin-top:8px;">
                  <div class="ndb-head"><strong>${L(`预计执行 ${preview.actions?.length || 0} 项 · 拦截/跳过 ${preview.skipped?.length || 0} 项`, `${preview.actions?.length || 0} planned · ${preview.skipped?.length || 0} skipped`)}</strong></div>
                  ${(preview.actions || []).slice(0, 6).map((a) => `
                    <div class="ndb-row">
                      <span class="pli-slug">${esc(kindLabel(a))}</span>
                      <span class="ndb-title">${esc(a.title)}</span>
                      <span class="ndb-target">→ ${esc(a.targetDbTitle || a.targetTitle || '')}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              ${dbs.length > 0 ? `
                <div class="notion-bind-grid" style="margin-top:10px;">
                  <label class="nb-field">
                    <span>${L('顶层收件箱（兜底安全落点）', 'Voice Inbox (safe fallback)')}</span>
                    <select id="nb-inbox" class="notion-select">${dbOptions(notionStatus.inboxDbId)}</select>
                  </label>
                  <label class="nb-field">
                    <span>${L('会议记录写入到', 'Meetings go to')}</span>
                    <select id="nb-meetings" class="notion-select">${dbOptions(notionStatus.meetingsDbId)}</select>
                  </label>
                  <label class="nb-field">
                    <span>${L('待办任务写入/联动到', 'Tasks go to')}</span>
                    <select id="nb-tasks" class="notion-select">${dbOptions(notionStatus.tasksDbId)}</select>
                  </label>
                  <label class="nb-field">
                    <span>${L('项目与拍板表（可选）', 'Projects & Decisions')}</span>
                    <select id="nb-projects" class="notion-select">${dbOptions(notionStatus.projectsDbId)}</select>
                  </label>
                </div>
              ` : ''}
              ${gateAudit.length ? `
                <div style="margin-top:10px;font-size:11px;color:var(--label-3);">
                  <strong style="color:var(--label-2);">${L('最近 5 步路由门控日志', 'Recent Routing Gate Audit')}</strong>
                  ${gateAudit.slice(0, 5).map((g) => `<div style="margin-top:3px;"><code>${esc(g.gate)}</code> · ${esc(g.item)} — ${esc(g.reason)}</div>`).join('')}
                </div>
              ` : ''}
            </details>
          </div>
        `}

        <div class="ad-guard-note">
          ${ICONS.shield}
          <span>${L('隐私与防误写边界：只访问你勾选的页面，自动忽略超 60 天未更新的历史归档表，且所有改动均支持一键撤销。', 'Safety boundary: accesses only approved pages, skips >60d dormant archives, and supports 1-click Undo.')}</span>
        </div>
      `;

      act.innerHTML = `
        <button type="button" class="btn btn-default" id="btn-ad-preview">${ICONS.playCircle}<span>${L('看同步效果示意', 'See Example')}</span></button>
        <button type="button" class="btn btn-primary" id="btn-ad-done">${L('完成', 'Done')}</button>
      `;

      $('#btn-notion-probe-local', body)?.addEventListener('click', async () => {
        const btn = $('#btn-notion-probe-local', body);
        if (btn) { btn.disabled = true; btn.textContent = L('检测中…', 'Checking…'); }
        const ok = await window.RuttaLive?.probe?.({ interactive: true });
        if (ok) {
          showToast(L('✓ 已连上本机 Rutta 引擎', '✓ Connected to local Rutta engine'));
          renderAll();
          renderAppDetailSheet();
        } else {
          if (btn) { btn.disabled = false; btn.textContent = `↻ ${L('重试检测本机', 'Retry Local')}`; }
          showToast(L('未检测到本机引擎：如已启动 Rutta Bar，请直接点「一键授权连接 Notion ↗」或「切换到本机控制台 ↗」', 'Local engine not detected via HTTPS — click Connect Notion or Open Local Console directly'));
        }
      });

      $('#btn-notion-save-oauth', body)?.addEventListener('click', async () => {
        const cid = String($('#notion-oauth-cid', body)?.value || '').trim();
        const csec = String($('#notion-oauth-csec', body)?.value || '').trim();
        if (!cid || !csec) { showToast(L('请填完 Client ID 和 Client Secret', 'Enter both Client ID and Secret')); return; }
        const r = await live.saveNotionOAuthApp({ clientId: cid, clientSecret: csec });
        if (r?.ok) {
          showToast(L('✓ 已就绪！直接点「一键授权连接 Notion」即可', '✓ Ready — click Connect Notion'));
          renderAppDetailSheet();
        } else {
          showToast(r?.error || 'Save failed');
        }
      });

      $('#btn-notion-connect', body)?.addEventListener('click', async () => {
        const inp = $('#notion-token-input', body);
        const btn = $('#btn-notion-connect', body);
        const tok = String(inp?.value || '').trim();
        if (!tok) { showToast(L('请先粘贴 Notion Token', 'Paste your Notion token first')); return; }
        if (btn) { btn.disabled = true; btn.textContent = L('连接中…', 'Connecting…'); }
        const r = await live.connectNotion(tok);
        if (r && r.ok) {
          state.notionPreview = null;
          state.notionLastSync = null;
          showToast(L(`✓ 已连接 Notion（${r.status?.workspaceName || 'Workspace'}）`, `✓ Connected Notion`));
          renderAll();
          renderAppDetailSheet();
        } else {
          if (btn) { btn.disabled = false; btn.textContent = L('连接', 'Connect'); }
          showToast(r?.error || L('连接失败，请核对 Token', 'Connection failed'));
        }
      });

      $('#btn-notion-confirm-sync', body)?.addEventListener('click', async () => {
        const btn = $('#btn-notion-confirm-sync', body);
        const parentId = $('#notion-parent-select', body)?.value || notionStatus?.defaultParentPageId || '';
        const approvedActiveDbIds = Array.from(body.querySelectorAll('.notion-active-db-chk:checked')).map((el) => el.value);
        if (btn) { btn.disabled = true; btn.textContent = L('正在建立顶层 Voice Hub 并同步…', 'Creating Voice Hub & syncing…'); }
        const r = await live.confirmAndSyncNotion({ parentPageId: parentId, enableAutoSync: true, approvedActiveDbIds });
        if (r && r.ok) {
          state.notionLastSync = r;
          state.notionPreview = null;
          showToast(L(`✓ 已建好顶层 Voice Hub 并同步 ${r.syncedCount || 0} 条内容`, `✓ Voice Hub ready & synced ${r.syncedCount || 0} items`));
        } else {
          if (btn) { btn.disabled = false; btn.textContent = L('重试确认同步', 'Retry'); }
          showToast(r?.error || L('同步失败，请稍后重试', 'Sync failed'));
        }
        renderAll();
        renderAppDetailSheet();
      });

      $('#btn-notion-scan', body)?.addEventListener('click', async () => {
        const r = await live.scanNotion();
        showToast(r?.ok ? L('✓ 已重新检测 Notion 活跃度与页面', '✓ Refreshed Notion freshness & pages') : (r?.error || 'Refresh failed'));
        renderAll();
        renderAppDetailSheet();
      });

      $('#btn-notion-disconnect', body)?.addEventListener('click', async () => {
        await live.disconnectNotion();
        state.notionPreview = null;
        state.notionLastSync = null;
        state.notionBriefing = null;
        showToast(L('已断开 Notion 连接', 'Disconnected Notion'));
        renderAll();
        renderAppDetailSheet();
      });

      const saveBindings = async () => {
        const nextInbox = $('#nb-inbox', body)?.value || '';
        const nextMeet = $('#nb-meetings', body)?.value || '';
        const nextTask = $('#nb-tasks', body)?.value || '';
        const nextProj = $('#nb-projects', body)?.value || '';
        const dormantIds = new Set(dormantDbs.map((d) => d.id));
        const forcePinnedDbIds = [nextInbox, nextMeet, nextTask, nextProj].filter((id) => id && dormantIds.has(id));
        await live.updateNotionConfig({
          inboxDbId: nextInbox,
          meetingsDbId: nextMeet,
          tasksDbId: nextTask,
          projectsDbId: nextProj,
          forcePinnedDbIds
        });
        await live.scanNotion();
        state.notionPreview = null;
        showToast(L('已更新目标表格绑定', 'Updated target databases'));
        renderAppDetailSheet();
      };
      $('#nb-inbox', body)?.addEventListener('change', saveBindings);
      $('#nb-meetings', body)?.addEventListener('change', saveBindings);
      $('#nb-tasks', body)?.addEventListener('change', saveBindings);
      $('#nb-projects', body)?.addEventListener('change', saveBindings);

      $('#sw-notion-autosync', body)?.addEventListener('click', async () => {
        const next = !Boolean(notionStatus?.autoSync);
        await live.updateNotionConfig({ autoSync: next });
        showToast(next ? L('✓ 已开启自动同步到 Notion', '✓ Auto-sync enabled') : L('已暂停自动同步', 'Auto-sync paused'));
        renderAppDetailSheet();
      });

      $('#btn-notion-preview', body)?.addEventListener('click', async () => {
        const r = await live.previewNotionSync({ includeLatestSession: true, syncStateLedger: true });
        state.notionPreview = r;
        renderAppDetailSheet();
      });

      $('#btn-notion-briefing', body)?.addEventListener('click', async () => {
        const btn = $('#btn-notion-briefing', body);
        if (btn) btn.disabled = true;
        const r = await live.getNotionBriefing({ limit: 6 });
        state.notionBriefing = r;
        renderAppDetailSheet();
      });

      $('#btn-notion-sync-now', body)?.addEventListener('click', async () => {
        const btn = $('#btn-notion-sync-now', body);
        if (btn) { btn.disabled = true; btn.textContent = L('同步中…', 'Syncing…'); }
        const r = await live.syncNotionNow({ includeLatestSession: true, syncStateLedger: true });
        state.notionLastSync = r;
        state.notionPreview = null;
        showToast(r?.ok
          ? (r.syncedCount > 0 ? L(`✓ 已同步 ${r.syncedCount} 条最新内容到 Notion`, `✓ Synced ${r.syncedCount} items`) : L('✓ 已是最新，0 条重复写入', '✓ Up to date (0 duplicates)'))
          : (r?.error || 'Sync failed'));
        renderAll();
        renderAppDetailSheet();
      });

      $('#btn-notion-dismiss-all', body)?.addEventListener('click', async () => {
        await live.dismissNotionNotification('');
        renderAppDetailSheet();
      });

      body.querySelectorAll('.btn-notion-undo').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = btn.getAttribute('data-undo-id');
          if (!uid) return;
          btn.disabled = true;
          btn.textContent = L('撤销中…', 'Undoing…');
          const r = await live.undoNotionAction(uid);
          showToast(r?.ok ? L(`↩ 已撤销：${r.title || ''}`, `↩ Reverted: ${r.title || ''}`) : (r?.error || 'Undo failed'));
          renderAll();
          renderAppDetailSheet();
        });
      });

      $('#btn-ad-preview', act)?.addEventListener('click', () => {
        modal.hidden = true;
        openWorkflowLivePreview('notion', 'rt-notion-roadmap');
      });
      $('#btn-ad-done', act)?.addEventListener('click', () => { modal.hidden = true; });
      return;
    }

    const oneClickAuthCardHTML = isLiveNativeClient ? (() => {
      if (isSoonApp) {
      act.innerHTML = `
        <span style="font-size:11.5px;color:var(--label-3);margin-right:auto;">${L('即将开放接入 · 当前支持预览交互', 'Coming soon · Interactive preview available')}</span>
        <button type="button" class="btn btn-default" id="btn-ad-preview">${ICONS.playCircle}<span>${L('看目标效果', 'Live Preview')}</span></button>
        <button type="button" class="btn btn-primary" id="btn-ad-done">${L('知道了', 'Got It')}</button>
      `;
    } else if (isNotInstalledLocally) {
        const dlUrl = liveClientInfo?.downloadUrl || '#';
        const memNote = liveClientInfo?.membershipNote || L('接入层免费，不锁高阶企业会员', 'Local connector is free — no enterprise paywall');
        return `
          <div class="ad-missing-card">
            <div class="ad-live-head">
              <strong>${L(`本机未检测到 ${displayName}`, `${displayName} Not Installed on This Mac`)}</strong>
              <span class="ad-live-pill is-muted">${L('未安装', 'Not Installed')}</span>
            </div>
            <p class="ad-missing-desc">
              ${L(`为了保持本机干净，Rutta Bar 不会为未安装的应用写入任何配置文件。下载并安装 ${displayName} 后，点击下方「重新检测」即可 1 键连通。`, `To keep your Mac clean, Rutta Bar never writes orphan config files. Install ${displayName} and click Re-detect below for 1-click setup.`)}
            </p>
            <div class="ad-missing-meta">
              <span>${ICONS.shield} ${esc(memNote)}</span>
            </div>
            <div class="ad-missing-meta" style="margin-top:4px;opacity:0.85;">
              <span>${L(`也可直接使用本机开放 MCP（${liveStatus?.mcpEndpoint || 'http://127.0.0.1:41730/mcp'}）接入其他任意 Agent`, `Or subscribe directly via Open Local MCP (${liveStatus?.mcpEndpoint || 'http://127.0.0.1:41730/mcp'})`)}</span>
            </div>
          </div>
        `;
      }
      const isAg = aid === 'antigravity';
      const isClaude = aid === 'claude';
      const claudeSurfaces = liveClientInfo?.surfaces || {};
      const ccDet = Boolean(claudeSurfaces.claude_code?.detected);
      const cdDet = Boolean(claudeSurfaces.claude_desktop?.detected);
      const claudeSurfaceLabel = (ccDet && cdDet)
        ? L('同时打通 Claude Code（Hook + CLAUDE.md + 免审批 MCP）与 Claude Desktop（本机 MCP）', 'Connects both Claude Code (Hook + CLAUDE.md + MCP) and Claude Desktop (Local MCP)')
        : ccDet
          ? L('写入 Claude Code Hook + CLAUDE.md 独立区块 + 预放行只读 MCP', 'Writes Claude Code Hook + isolated CLAUDE.md + auto-approved MCP')
          : L('写入 Claude Desktop 单只读工具 MCP（claude_desktop_config.json）', 'Writes single read-only MCP into Claude Desktop (claude_desktop_config.json)');
      const step1Title = isAg
        ? L('写入原生插件（3ms 水位线 Hook + 产品目录 + 只读 MCP）', 'Install native plugin (3ms Hook + Product Catalog + Read-Only MCP)')
        : isClaude
          ? claudeSurfaceLabel
          : L('写入 Codex Hook + 产品目录 + 免弹窗只读 MCP', 'Write Codex Hook + Product Catalog + Auto-Approved MCP');
      const step1Sub = isAg
        ? L('统一新架构：规则 ≤3KB 且 0 原文，AI 自行按需调 rutta_query 查任意一天原话（Auto 模式 0 弹窗，Default 模式首次点一次「始终允许」）', 'Unified New Architecture: ≤3KB 0-verbatim catalog + on-demand rutta_query MCP across any day (0 popups in Auto mode; 1-time Allow in Default)')
        : isClaude
          ? L('统一新架构：100% 保留原有 MCP 与 CLAUDE.md；≤3KB 0 原文目录 + 预放行只读 rutta_query（Desktop 版需重启一次 Claude，免费版可用）', 'Unified New Architecture: preserves existing MCPs & CLAUDE.md; ≤3KB 0-verbatim catalog + pre-approved rutta_query (free tier supported)')
          : L('统一新架构：保留原有 AGENTS.md 且绝不触碰 memories/；3ms 纯水位线 Hook + ≤3KB 目录 + 免弹窗只读 rutta_query', 'Unified New Architecture: preserves AGENTS.md & memories/; 3ms watermark hook + ≤3KB catalog + auto-approved rutta_query');
      const step2Title = L('开启 Mac 24h 连续自动拾音（模拟 R1 常驻）', 'Enable Mac 24h hands-free capture (R1 simulation)');
      const step2Sub = L('首次仅需点一次麦克风「允许」，之后每段话停顿 3.5 秒自动转写推送，无需点发送', 'Allow mic once — every utterance auto-dispatches after a 3.5s pause with zero manual clicks');
      const step3Title = L('本机离线声纹分离转写 + 开放 MCP 闭环', 'Local offline diarization STT + Open MCP feed');
      const step3Sub = live
        ? L(`原声 100% 留存 ~/.rutta/recordings/ · MCP：${liveStatus?.mcpEndpoint || 'http://127.0.0.1:41730/mcp'}`, `Audio stays 100% local in ~/.rutta/recordings/ · MCP: ${liveStatus?.mcpEndpoint || 'http://127.0.0.1:41730/mcp'}`)
        : L('连接本机 Rutta 引擎后即刻生效，原声 100% 留存本机 Mac', 'Activates live when local Rutta engine runs — raw audio stays 100% on Mac');

      const s1Done = isConn;
      const s2Done = Boolean(isConn && (!live || amb?.active));
      const s3Done = Boolean(isConn && (!live || liveStatus?.hasLocalWhisper || true));

      return `
        <div class="ad-live-card ${isConn ? 'is-connected' : ''}" id="ad-live-card">
          <div class="ad-live-head">
            <strong>${isConn
              ? L(`一键授权已完成 · ${displayName} 零操作自动分发中`, `Authorized · ${displayName} auto-dispatch active`)
              : L(`一键授权打通 ${displayName}（授权 1 次，永久免操作）`, `One-click authorize ${displayName} (authorize once, hands-free forever)`)}</strong>
            <span class="ad-live-pill ${live ? 'is-live' : ''}">${live ? L('● 本机引擎直连', '● Local Engine Live') : L('交互预览', 'Preview')}</span>
          </div>
          ${!live ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;margin-bottom:8px;border-radius:8px;background:#FFFBEB;border:0.5px solid rgba(217,119,6,0.28);font-size:11.5px;color:#92400E;">
              <span>${L('如本机 Rutta 引擎已运行，点右侧重试直连（或切到本机地址免浏览器拦截）', 'Local engine running? Reconnect here or switch to 127.0.0.1:41730')}</span>
              <div style="display:inline-flex;gap:5px;flex-shrink:0;">
                <button type="button" class="btn btn-default btn-sm" id="btn-ad-probe-local" style="height:24px;font-size:11px;">${L('重试连接', 'Retry')}</button>
                <a class="btn btn-primary btn-sm" href="http://127.0.0.1:41730/?role=${encodeURIComponent(state.currentAccountId)}&tab=apps&skip=1" style="height:24px;font-size:11px;text-decoration:none;display:inline-flex;align-items:center;">${L('本机直连 ↗', 'Local ↗')}</a>
              </div>
            </div>
          ` : ''}
          ${live && isClaude ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">
              <span class="ad-live-pill ${claudeSurfaces.claude_code?.installed ? 'is-live' : (ccDet ? '' : 'is-muted')}">
                Claude Code: ${claudeSurfaces.claude_code?.installed ? L('已直连', 'Connected') : (ccDet ? L('已检测到', 'Detected') : L('未安装', 'Not Installed'))}
              </span>
              <span class="ad-live-pill ${claudeSurfaces.claude_desktop?.installed ? 'is-live' : (cdDet ? '' : 'is-muted')}">
                Claude Desktop: ${claudeSurfaces.claude_desktop?.installed ? L('已直连', 'Connected') : (cdDet ? L('已检测到', 'Detected') : L('未安装', 'Not Installed'))}
              </span>
            </div>
          ` : ''}
          ${live && isConn && liveClientInfo?.hostProcessHealth?.requiresHostReload ? `
            <div style="padding:8px 10px;margin-bottom:9px;border-radius:8px;background:#FFFBEB;border:0.5px solid rgba(217,119,6,0.3);font-size:11.5px;line-height:1.5;color:#92400E;">
              <strong>${L('升级提示 · 本机仍有升级前打开的旧 MCP 会话', 'Upgrade Note · Pre-Upgrade MCP Sessions Detected')}</strong><br>
              ${L(`本机共有 ${liveClientInfo.hostProcessHealth.staleCount} 个升级前启动的旧版 Rutta MCP 进程仍在运行（全机共享统计，可能来自 Codex 或 Claude 中尚未关闭的老对话）。在对应客户端新开对话或重载一次 MCP 即可启用最新能力，Rutta 不会强退你当前的会话。`, `${liveClientInfo.hostProcessHealth.staleCount} pre-upgrade Rutta MCP process(es) are still running machine-wide across open Codex/Claude tabs. Start a new chat or reload MCP in your client to pick up the update (active sessions are never force-closed).`)}
            </div>
          ` : ''}
          <div class="ad-live-steps">
            <div class="ad-live-step ${s1Done ? 'is-done' : ''}" id="ad-step-1">
              <span class="ad-step-num">${s1Done ? '✓' : '1'}</span>
              <div class="ad-step-body"><strong>${esc(step1Title)}</strong><small>${esc(step1Sub)}</small></div>
            </div>
            <div class="ad-live-step ${s2Done ? 'is-done' : ''}" id="ad-step-2">
              <span class="ad-step-num">${s2Done ? '✓' : '2'}</span>
              <div class="ad-step-body"><strong>${esc(step2Title)}</strong><small>${esc(step2Sub)}</small></div>
            </div>
            <div class="ad-live-step ${s3Done ? 'is-done' : ''}" id="ad-step-3">
              <span class="ad-step-num">${s3Done ? '✓' : '3'}</span>
              <div class="ad-step-body"><strong>${esc(step3Title)}</strong><small>${esc(step3Sub)}</small></div>
            </div>
          </div>
          ${(() => {
            if (!live || !isConn) return '';
            const effMode = liveStatus?.effectiveModes?.[aid] || 'product_catalog';
            const previewMd = liveStatus?.clientRulesPreview?.[aid] || (effMode === 'legacy_rag' ? liveStatus?.rollingMd : '');
            if (!previewMd) return '';
            const summaryTitle = effMode === 'product_watermark'
              ? L(`查看当前同步给 ${displayName} 的规则内容（纯水位线 · 0 原文）`, `Inspect synced rules for ${displayName} (Watermark Only · 0 Transcripts)`)
              : effMode === 'product_catalog'
                ? L(`查看当前同步给 ${displayName} 的规则内容（水位线 + 目录 · 0 原文）`, `Inspect synced rules for ${displayName} (Watermark + Catalog · 0 Transcripts)`)
                : L(`查看当前实时推送给 ${displayName} 的白板内容（L2 滚动快照）`, `Inspect live rolling snapshot for ${displayName}`);
            return `
              <details class="ad-l2-details">
                <summary>${summaryTitle}</summary>
                <pre class="ad-l2-pre">${esc(previewMd)}</pre>
              </details>
            `;
          })()}
        </div>
      `;
    })() : '';

    body.innerHTML = `
      <div class="ad-status-row">
        <span class="asc-status-dot ${isConn ? '' : 'is-off'}">
          <i></i>
          ${isSoonApp
            ? L('即将支持 · 路线图规划中', 'Coming Soon · On Roadmap')
            : isNotInstalledLocally
              ? L('本机未安装此应用', 'Not Installed on This Machine')
              : isConn
                ? (live && isLiveNativeClient
                    ? (amb?.active ? L('本机已连接 · 24h 自动拾音中', 'Connected Live · 24h Mic Active') : L('本机直连已生效 · 统一新架构', 'Connected Live · Unified New Arch'))
                    : L('已支持 · 连接成功（连本机引擎可一键写入）', 'Supported · Connect Local Engine for Live Sync'))
                : hwBlocked ? L('需配发个人 R1', 'Needs Personal R1') : L('未授权连接', 'Not Connected')}
        </span>
        <span class="asc-scope-chip ${isSoonApp ? '' : (isTeam ? 'is-team' : '')}">${isSoonApp ? L('即将支持', 'Coming Soon') : (isTeam ? L('团队共享', 'Team Shared') : L('个人工具', 'Personal'))}</span>
      </div>

      ${isSoonApp ? `
        <div class="ad-soon-card">
          <strong>${L(`${displayName} 即将支持`, `${displayName} — Coming Soon`)}</strong>
          <p>${L('当前版本已优先打通 Antigravity、Claude（Code + Desktop）与 Codex 三大 AI 客户端的零操作本机直连。SaaS 协作应用接入已在下一阶段排期中，下方可先预览目标写入效果。', 'This release focuses on zero-click direct sync for Antigravity, Claude (Code + Desktop), and Codex. SaaS integrations are next on the roadmap — preview the target workflow below.')}</p>
        </div>
      ` : oneClickAuthCardHTML}

      <div class="prop-group">
        ${routes.map((rt) => `
          <div class="prop-row">
            <div style="min-width:0;padding-right:12px;">
              <div style="font-weight:580;color:var(--ink);font-size:13px;">${esc(pick(rt.feature) || pick(rt.name))}</div>
              <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">${esc(pick(rt.capability || rt.samplePreview))}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <button type="button" class="btn btn-ghost btn-sm" data-ad-demo="${aid}:${rt.id}">${L('演示', 'Preview')}</button>
              ${isConn
                ? `<button type="button" class="switch" style="transform:scale(0.86);" data-ad-toggle="${aid}:${rt.id}" role="switch" aria-checked="${rt.enabled}"></button>`
                : `<span style="color:var(--label-3);">${ICONS.lock}</span>`}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="ad-guard-note">
        ${ICONS.shield}
        <span>${esc(pick(c?.trustBrief) || L('最小权限安全运行，原始音频始终留在 Mac 本机。', 'Least-privilege access — raw audio stays on your Mac.'))}</span>
      </div>
    `;

    if (isSoonApp) {
      act.innerHTML = `
        <span style="font-size:11.5px;color:var(--label-3);margin-right:auto;">${L('即将开放接入 · 当前支持预览交互', 'Coming soon · Interactive preview available')}</span>
        <button type="button" class="btn btn-default" id="btn-ad-preview">${ICONS.playCircle}<span>${L('看目标效果', 'Live Preview')}</span></button>
        <button type="button" class="btn btn-primary" id="btn-ad-done">${L('知道了', 'Got It')}</button>
      `;
    } else if (isNotInstalledLocally) {
      const dlUrl = liveClientInfo?.downloadUrl || 'https://rutta.io';
      act.innerHTML = `
        <button type="button" class="btn btn-default" id="btn-ad-redetect">${L('安装后重新检测', 'Re-detect App')}</button>
        <a class="btn btn-primary" href="${esc(dlUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;">${L(`前往下载 ${displayName} ↗`, `Download ${displayName} ↗`)}</a>
      `;
    } else if (isLiveNativeClient && canAuth) {
      act.innerHTML = isConn ? `
        <button type="button" class="btn btn-ghost" id="btn-ad-auth">${L('断开连接', 'Disconnect')}</button>
        <button type="button" class="btn btn-default" id="btn-ad-reauth">${L('重走一键授权流', 'Replay 1-Click Auth')}</button>
        ${live && !amb?.active
          ? `<button type="button" class="btn btn-primary" id="btn-ad-start-mic">${L('开启 24h 自动拾音', 'Start 24h Auto-Mic')}</button>`
          : `<button type="button" class="btn btn-primary" id="btn-ad-done">${L('完成', 'Done')}</button>`}
      ` : `
        <button type="button" class="btn btn-default" id="btn-ad-preview">${ICONS.playCircle}<span>${L('看目标效果', 'Live Preview')}</span></button>
        <button type="button" class="btn btn-primary" id="btn-ad-oneclick">${L(`一键授权连接 ${displayName}`, `1-Click Authorize ${displayName}`)}</button>
      `;
    } else {
      act.innerHTML = `
        ${canAuth ? `
          <button type="button" class="btn ${isConn ? 'btn-ghost' : 'btn-primary'}" id="btn-ad-auth">
            ${isConn ? L('断开连接', 'Disconnect') : L(`连接 ${displayName}`, `Connect ${displayName}`)}
          </button>
        ` : `<span style="font-size:11.5px;color:var(--label-3);margin-right:auto;">${hwBlocked ? L('管理员配发个人 R1 后开启', 'Requires Personal R1') : L('由团队管理员统一管理', 'Managed by Team Admin')}</span>`}
        <button type="button" class="btn btn-default" id="btn-ad-preview">${ICONS.playCircle}<span>${L('看目标效果', 'Live Preview')}</span></button>
        <button type="button" class="btn btn-primary" id="btn-ad-done">${L('完成', 'Done')}</button>
      `;
    }

    const markStep = (num, mode) => {
      const el = $(`#ad-step-${num}`, body);
      if (!el) return;
      el.classList.remove('is-doing', 'is-done');
      const badge = $('.ad-step-num', el);
      if (mode === 'doing') { el.classList.add('is-doing'); if (badge) badge.textContent = '…'; }
      else if (mode === 'done') { el.classList.add('is-done'); if (badge) badge.textContent = '✓'; }
      else if (badge) badge.textContent = String(num);
    };

    $$('[data-ad-demo]', body).forEach((b) => b.addEventListener('click', () => {
      const [a, r] = b.dataset.adDemo.split(':');
      modal.hidden = true;
      openWorkflowLivePreview(a, r);
    }));
    $$('[data-ad-toggle]', body).forEach((sw) => sw.addEventListener('click', () => {
      const [a, r] = sw.dataset.adToggle.split(':');
      toggleRoute(a, r);
      renderAll();
      renderAppDetailSheet();
    }));

    $('#btn-ad-redetect', act)?.addEventListener('click', async () => {
      if (live) await live.refresh();
      renderAll();
      renderAppDetailSheet();
      const nowDet = Boolean(live?.getStatus()?.clients?.[aid]?.detected);
      showToast(nowDet
        ? L(`✓ 已检测到 ${displayName}，现在可一键授权连接`, `✓ Detected ${displayName} — ready for 1-click connect`)
        : L(`仍未检测到 ${displayName}，请确认已拖入「应用程序」文件夹`, `${displayName} still not found in Applications`));
    });
    $('#btn-ad-probe-local', body)?.addEventListener('click', async () => {
      const ok = await window.RuttaLive?.probe({ interactive: true });
      if (ok) {
        renderAll();
        renderAppDetailSheet();
        showToast(L('● 已连上本机 Rutta 引擎，可执行真机一键授权', '● Connected to local Rutta engine'));
      } else {
        showToast(L('浏览器拦截了线上页访问本地端口，点右侧「本机直连 ↗」即可零拦截体验', 'Browser blocked loopback from HTTPS — click "Local ↗" for direct access'));
      }
    });
    $('#btn-ad-oneclick', act)?.addEventListener('click', async () => {
      const btn = $('#btn-ad-oneclick', act);
      if (btn) { btn.disabled = true; btn.textContent = L('正在自动打通连接…', 'Authorizing…'); }
      oneClickAuthInFlight = true;
      try {
        // Trigger browser mic request inside synchronous user-gesture tick so Chrome/Safari always honor it!
        const micPromise = live ? live.startAmbient() : Promise.resolve({ ok: true });

        markStep(1, 'doing');
        if (live) {
          const r = await live.installClient(aid, { skipRefresh: true });
          if (!r || !r.ok) throw new Error(r?.error || 'install_failed');
        } else {
          await new Promise((res) => setTimeout(res, 220));
        }
        setAppConnected(aid, true, { silentBanner: true });
        markStep(1, 'done');

        markStep(2, 'doing');
        let micOk = true;
        if (live) {
          const mr = await micPromise;
          micOk = Boolean(mr?.ok);
        } else {
          await new Promise((res) => setTimeout(res, 220));
        }
        markStep(2, micOk ? 'done' : 'idle');

        markStep(3, 'doing');
        if (live) await live.refresh();
        else await new Promise((res) => setTimeout(res, 180));
        markStep(3, 'done');

        oneClickAuthInFlight = false;
        playSwitchClick(false);
        renderAll();
        renderAppDetailSheet();
        if (live && micOk) {
          showAmbientBanner({
            kicker: L(`Rutta Bar · ${displayName} 已一键打通`, `Rutta Bar · ${displayName} Connected`),
            title: L('24h 自动拾音已开启（0 上传 · 0 弹窗）', '24h Hands-Free Capture Active (Zero Popups)'),
            desc: L(`现在直接对着 Mac 说话，停顿 3.5 秒后自动转写并推送至 ${displayName}，再也不用手动点发送。`, `Just speak naturally — pauses of 3.5s auto-transcribe and push directly to ${displayName}.`),
            primaryLabel: L('去今日记录查看', 'Open Today'),
            onPrimary: () => { modal.hidden = true; state.activeTab = 'today'; renderAll(); }
          });
        } else if (live && !micOk) {
          showToast(L(`插件已一键装好！请允许浏览器麦克风权限以开启 24h 自动拾音`, `Plugin installed! Allow mic permission to start 24h auto-capture`));
        } else {
          showToast(L(`已连接 ${displayName}（运行本机 Rutta 引擎可真机一键写入插件）`, `Connected ${displayName} (run local engine for live Mac plugin write)`));
        }
      } catch (err) {
        oneClickAuthInFlight = false;
        if (btn) { btn.disabled = false; btn.textContent = L('重试一键授权', 'Retry Authorize'); }
        showToast(L(`授权失败：${err.message}`, `Auth failed: ${err.message}`));
      }
    });

    $('#btn-ad-start-mic', act)?.addEventListener('click', async () => {
      if (!live) return;
      const r = await live.startAmbient();
      if (r.ok) {
        playSwitchClick(false);
        renderAll();
        renderAppDetailSheet();
        showToast(L('● 已开启 24h 自动拾音：直接对着 Mac 说话，停顿 3.5 秒自动推送', '● 24h auto-capture live — speak naturally, pause 3.5s to auto-push'));
      } else {
        showToast(L('请在浏览器地址栏允许访问 Mac 麦克风', 'Please allow Mac microphone permission in your browser'));
      }
    });

    $('#btn-ad-reauth', act)?.addEventListener('click', async () => {
      if (live) {
        live.stopAmbient();
        await live.uninstallClient(aid);
      }
      setAppConnected(aid, false, { silentBanner: true });
      renderAll();
      renderAppDetailSheet();
      showToast(L(`已重置 ${displayName} 授权状态，可点击右下角体验完整一键授权`, `Reset ${displayName} — click below to walk through 1-click auth`));
    });

    $('#btn-ad-auth', act)?.addEventListener('click', async () => {
      const nextState = !isAppConnected(aid);
      if (live && isLiveNativeClient) {
        if (nextState) await live.installClient(aid);
        else {
          live.stopAmbient();
          await live.uninstallClient(aid);
        }
      }
      setAppConnected(aid, nextState, { silentBanner: true });
      renderAll();
      renderAppDetailSheet();
      showToast(nextState ? L(`已连接 ${displayName}`, `Connected ${displayName}`) : L(`已断开 ${displayName}`, `Disconnected ${displayName}`));
    });
    $('#btn-ad-preview', act)?.addEventListener('click', () => {
      modal.hidden = true;
      openWorkflowLivePreview(aid);
    });
    $('#btn-ad-done', act)?.addEventListener('click', () => { modal.hidden = true; });
  }

  function renderAppsView(root) {
    const mainAppPool = getUserAppPool();
    const connectedCount = getConnectedApps().length;
    const subState = state.subscriptions || { enabled: true, mcpUri: 'mcp://localhost:41730/rutta-r1/stream' };
    const subOn = Boolean(subState.enabled);
    const live = liveEngine();
    const liveStatus = live ? live.getStatus() : null;
    const liveAmb = live ? live.getAmbientState() : null;
    const liveUserName = liveStatus?.profile?.userName || L('我', 'Me');
    const liveLatestSession = (live?.getSessions() || [])[0] || null;

    const appLabel = (id) => (id === 'gmail' ? 'Gmail & Google Calendar' : (connectorById(id)?.name || id));
    const flowRows = [
      {
        id: 'antigravity',
        name: 'Antigravity',
        status: L('水位线 + 只读 MCP', 'Catalog + MCP Live'),
        offStatus: live ? L('点击一键授权', '1-Click Auth') : L('点击连接', 'Connect')
      },
      {
        id: 'claude',
        name: 'Claude',
        status: L('Code + Desktop 直连', 'Code + Desktop Live'),
        offStatus: live ? L('点击一键授权', '1-Click Auth') : L('点击连接', 'Connect')
      },
      {
        id: 'codex',
        name: 'Codex',
        status: L('水位线 + 免弹窗 MCP', 'Catalog + MCP Live'),
        offStatus: live ? L('点击一键授权', '1-Click Auth') : L('点击连接', 'Connect')
      },
      {
        id: 'notion',
        name: 'Notion',
        status: liveStatus?.notion?.workspaceName ? L(`已连 · ${liveStatus.notion.workspaceName}`, `Live · ${liveStatus.notion.workspaceName}`) : L('数据库直连 + Upsert', 'Schema Sync Live'),
        offStatus: L('点击连接实测', 'Connect Now')
      },
      { id: 'slack', name: 'Slack', status: L('即将支持', 'Coming Soon') },
      { id: 'hubspot', name: 'HubSpot', status: L('即将支持', 'Coming Soon') },
      { id: 'gmail', name: 'Gmail & Cal', status: L('即将支持', 'Coming Soon') },
      { id: 'apple', name: 'Apple Notes', status: L('即将支持', 'Coming Soon') }
    ];
    const waveBars1 = [4, 9, 14, 7, 19, 12, 23, 16, 8, 22, 17, 11, 26, 14, 9, 20, 13, 7, 16, 11, 6, 14, 8, 5];
    const waveBars2 = [5, 11, 8, 17, 21, 10, 15, 24, 13, 9, 18, 25, 12, 16, 8, 19, 11, 7, 14, 9, 12, 6, 9, 4];

    const liveLeftVoicesHTML = live ? (() => {
      const nsHero = getNativeState();
      const primaryRec = Boolean(nsHero?.recording);
      const active = Boolean(liveAmb?.active) || primaryRec;
      const mode = primaryRec ? (nsHero?.speechActive ? 'speaking' : 'listening') : (liveAmb?.mode || 'off');
      const badgeTxt = primaryRec
        ? (nsHero?.speechActive ? L('[主音源 · 检测到人声]', '[PRIMARY · SPEAKING]') : L('[主音源 · 正在录音]', '[PRIMARY · RECORDING]'))
        : !active
          ? L('[主音源待机]', '[IDLE]')
          : mode === 'speaking'
            ? L('[备选 · 拾音中]', '[FALLBACK · SPEAKING]')
            : L('[备选 · 录音中]', '[FALLBACK · LIVE]');
      const latestText = nsHero?.partial || liveAmb?.lastTranscript || liveLatestSession?.summary || liveLatestSession?.title || '';
      const quoteDisplay = latestText
        ? `“${latestText.slice(0, 34)}${latestText.length > 34 ? '…' : ''}”`
        : L('“点击下方开始录音，说完自动识别声纹并分发。”', '“Click Start Recording to capture & auto-dispatch.”');
      const liveBtnLabel = isDesktopAppHost()
        ? (primaryRec ? L('■ 停止主音源录音', '■ Stop Recording') : L('● 开始主音源录音', '● Start Recording'))
        : (!active ? L('开启备选录音', 'Start Fallback Mic') : L('■ 停止录音', '■ Stop'));
      return `
        <div class="rfb-voices" style="gap:12px;">
          <div class="rfb-speaker">
            <div class="rfb-spk-meta">
              <span>${esc(isDesktopAppHost() ? 'RUTTABARS' : (state.lang === 'en' ? 'LOCAL MAC MIC' : liveUserName.toUpperCase()))}</span>
              <em id="rfb-live-badge">${esc(badgeTxt)}</em>
            </div>
            <div class="rfb-quote" id="rfb-live-quote" style="font-size:12.5px;line-height:1.48;">${esc(quoteDisplay)}</div>
            <div class="rfb-wave" data-live-wave="1">${waveBars1.map((h) => `<i class="is-live-bar" style="height:${active ? h : Math.max(3, Math.round(h * 0.45))}px"></i>`).join('')}</div>
          </div>
          <div class="rfb-live-controls">
            <button type="button" class="rfb-live-btn ${active ? (mode === 'speaking' ? 'is-speaking' : 'is-active') : ''}" id="btn-rfb-live-mic">${esc(liveBtnLabel)}</button>
            <span style="font-family:var(--mono);font-size:9.5px;color:rgba(255,255,255,0.52);">${liveStatus?.sessionCount || 0} ${L('段已归档', 'clips')}</span>
          </div>
        </div>
      `;
    })() : `
      <div class="rfb-voices">
        <div class="rfb-speaker">
          <div class="rfb-spk-meta"><span>MAYA</span><em>${L('[已授权]', '[ENROLLED]')}</em></div>
          <div class="rfb-quote">${L('“上线改到 12 月 10 日。”', '“Let’s ship Dec 10.”')}</div>
          <div class="rfb-wave">${waveBars1.map((h) => `<i style="height:${h}px"></i>`).join('')}</div>
        </div>
        <div class="rfb-speaker">
          <div class="rfb-spk-meta"><span>SAM</span><em>${L('[已授权]', '[ENROLLED]')}</em></div>
          <div class="rfb-quote">${L('“发本地安全说明给 Acme。”', '“Send Acme the local spec.”')}</div>
          <div class="rfb-wave">${waveBars2.map((h) => `<i style="height:${h}px"></i>`).join('')}</div>
        </div>
      </div>
    `;

    const officialFlowBannerHTML = `
      <section class="rutta-flow-banner" id="rutta-flow-banner" aria-label="${L('官网同款语音分发示意', 'Ambient Capture & Dispatch')}">
        <div class="rfb-plot" aria-hidden="true"></div>
        <div class="rfb-scene" aria-hidden="true">
          <img class="rfb-photo" src="assets/hero-r1-twilight-wide.webp" alt="Rutta Bar R1 on MacBook" width="1344" height="616">
          <span class="rfb-diode ${live && !liveAmb?.active && !liveStatus?.ruttabarsBridge?.appRunning ? 'is-muted' : ''}" id="rfb-diode"></span>
        </div>
        <svg class="rfb-svg" aria-hidden="true"></svg>

        <div class="rfb-grid">
          <div class="rfb-col-left">
            <div class="rfb-eyebrow"><span>01</span>${live ? L('本机 24H 自动采集', 'LIVE MAC CAPTURE') : L('本机声纹捕获', 'AMBIENT CAPTURE')}</div>
            ${liveLeftVoicesHTML}
            <div class="rfb-foot-note" id="rfb-live-note">${live
              ? (liveAmb?.active ? L('0 按键 · 停顿 3.5 秒自动静默分发', '0 CLICKS · 3.5S PAUSE AUTO-DISPATCH') : L('0 按键 · 原声 100% 留存本机 Mac', '0 BUTTONS · AUDIO STAYS LOCAL'))
              : L('0 按键 · 原声只留本机 Mac', '0 BUTTONS PRESSED · AUDIO STAYS LOCAL')}</div>
          </div>

          <div class="rfb-col-center">
            <div class="rfb-hw-tag">
              <span class="rfb-hw-dot"></span>
              <span>${live
                ? `RUTTA BAR R1 · ${L('本机引擎实时运行', 'LOCAL ENGINE')} · <em>LIVE</em>`
                : `RUTTA BAR R1 · 32 MM / USB-C · <em>${L('设计中', 'IN DESIGN')}</em>`}</span>
            </div>
          </div>

          <div class="rfb-col-right">
            <div class="rfb-eyebrow"><span>02</span>${L('差异化定向分发', 'AMBIENT DISPATCH')}</div>
            <div class="rfb-dispatch-list">
              ${flowRows.map((fr) => {
                const conn = isAppConnected(fr.id);
                const isSoon = isComingSoonApp(fr.id);
                const isLiveClient = Boolean(LIVE_SUPPORTED_AI_IDS.includes(fr.id));
                const isLiveAny = isLiveClient || LIVE_SUPPORTED_SAAS_IDS.includes(fr.id);
                const notInstalled = Boolean(live && isLiveClient && liveStatus?.clients?.[fr.id]?.detected === false);
                return `
                  <button type="button" class="rfb-app-row ${isSoon ? 'is-coming-soon' : (notInstalled ? 'is-not-installed' : (conn ? '' : 'is-off'))}" data-open-app-sheet="${fr.id}">
                    ${renderToolMark(fr.id, 'sm')}
                    <strong class="rfb-app-name">${esc(fr.name)}</strong>
                    <span class="rfb-app-status ${conn && isLiveAny ? 'is-live-on' : ''}">${isSoon ? L('即将支持', 'Coming Soon') : (notInstalled ? L('未安装', 'Not Installed') : (conn ? esc(fr.status) : esc(fr.offStatus || L('点击连接', 'Connect'))))}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    const realAppIds = ['antigravity', 'claude', 'codex', 'notion'];
    const soonAppIds = ['slack', 'hubspot', 'gmail', 'apple'];

    const appCalmDesc = (aid, isConn, notInstalled) => {
      if (notInstalled) return L('本机未安装 · 点击查看安装与检测', 'Not installed on this Mac');
      if (aid === 'antigravity') return L('本机目录水位线 + 按需精准检索', 'Local catalog watermark & on-demand recall');
      if (aid === 'claude') return L('Code 与 Desktop 实时同步', 'Synced with Code & Desktop');
      if (aid === 'codex') return L('本机上下文与按需检索', 'Local context & on-demand recall');
      if (aid === 'notion') {
        return isConn
          ? L(`${liveStatus?.notion?.workspaceName || 'Notion'} · 自动维护 Voice Hub`, `${liveStatus?.notion?.workspaceName || 'Notion'} · Voice Hub synced`)
          : L('一键授权 · 自动沉淀结论与待办', '1-click auth · Sync notes & tasks');
      }
      return '';
    };

    const realCardsHTML = realAppIds.map((aid) => {
      const isConn = isAppConnected(aid);
      const isLiveClient = Boolean(LIVE_SUPPORTED_AI_IDS.includes(aid));
      const clientInfo = (live && isLiveClient) ? liveStatus?.clients?.[aid] : null;
      const notInstalled = Boolean(live && isLiveClient && clientInfo && clientInfo.detected === false);
      let badgeTxt = isConn ? L('已连接', 'Connected') : L('连接', 'Connect');
      if (notInstalled) badgeTxt = L('未安装', 'Not Installed');
      else if (aid === 'notion' && liveStatus?.notion?.connected) {
        badgeTxt = L(`已连接 · ${liveStatus.notion.databases?.length || 0} 库`, `Connected · ${liveStatus.notion.databases?.length || 0} DBs`);
      }
      return `
        <button type="button" class="v62-app-tile ${notInstalled ? 'is-not-installed' : (isConn ? 'is-connected' : '')}" data-open-app-sheet="${aid}">
          ${renderToolMark(aid, 'md')}
          <div class="v62-tile-copy">
            <strong>${esc(appLabel(aid))}</strong>
            <small>${esc(appCalmDesc(aid, isConn, notInstalled))}</small>
          </div>
          <div class="v62-tile-status ${notInstalled ? 'is-missing' : (isConn ? 'is-on' : '')}">
            ${isConn && !notInstalled ? '<i class="mac-dot"></i>' : ''}
            <span>${esc(badgeTxt)}</span>
            <span class="v62-chev">›</span>
          </div>
        </button>
      `;
    }).join('');

    const soonPillsHTML = soonAppIds.map((aid) => `
      <button type="button" class="min-soon-chip" data-open-app-sheet="${aid}">
        ${renderToolMark(aid, 'sm')}
        <span>${esc(aid === 'gmail' ? 'Gmail & Cal' : appLabel(aid))}</span>
      </button>
    `).join('');

    const realConnectedCount = realAppIds.filter((id) => isAppConnected(id)).length;

    root.innerHTML = `
      <header class="apple-page-header">
        <div class="aph-left">
          <h1>${L('分发', 'Dispatch')}</h1>
          <span class="aph-sub">${L(`已连接 ${realConnectedCount} 个工具 · 自动静默同步`, `${realConnectedCount} apps connected · Silent sync`)}</span>
        </div>
        <div class="aph-right">
          <button type="button" class="ap-btn-subtle" id="btn-open-prompt-pair">
            ${ICONS.spark}<span>${L('让 AI 自动接入', 'AI Auto-Connect')}</span>
          </button>
        </div>
      </header>

      <div class="scroll-y">
        <div class="apps-clean-wrap apps-min-wrap">
          ${officialFlowBannerHTML}

          <div class="min-apps-grid">
            ${realCardsHTML}
          </div>

          <div class="min-apps-footer">
            <div class="maf-soon">
              <span class="maf-lbl">${L('即将支持', 'Coming soon')}</span>
              <div class="maf-chips">${soonPillsHTML}</div>
            </div>
            <div class="maf-links">
              ${live ? `<button type="button" class="maf-link" id="btn-redetect-local-apps">${L('↻ 重新检测', '↻ Re-detect')}</button>` : ''}
              <button type="button" class="maf-link" id="btn-open-subscribe-sheet">${L('开放 MCP 订阅 ›', 'Local MCP ›')}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    $('#btn-open-subscribe-sheet', root)?.addEventListener('click', () => openConnectWizard());
    $('#btn-row-voice-feed', root)?.addEventListener('click', () => openConnectWizard());
    $('#btn-open-prompt-pair', root)?.addEventListener('click', () => openPromptPairModal());
    $('#btn-redetect-local-apps', root)?.addEventListener('click', async () => {
      const lv = liveEngine();
      if (lv) {
        await lv.refresh();
        renderAll();
        showToast(L('已重新扫描本机已安装的 AI 客户端', 'Re-scanned local AI apps on this Mac'));
      }
    });
    $$('[data-open-app-sheet]', root).forEach((b) => b.addEventListener('click', () => openAppDetailSheet(b.dataset.openAppSheet)));
    $('#btn-rfb-live-mic', root)?.addEventListener('click', async () => {
      const lv = liveEngine();
      if (!lv) return;
      if (triggerPrimaryRecordToggle()) return;
      const ambNow = lv.getAmbientState();
      if (!ambNow.active) {
        const res = await lv.startAmbient();
        if (res.ok) {
          playSwitchClick(false);
          showToast(L('● 已开启 24h 自动拾音：直接开口说话，停顿 3.5 秒自动静默推送至 Antigravity', '● 24h auto-capture active — pause 3.5s to auto-push'));
        } else {
          showToast(L('请在浏览器弹窗中点击「允许」开启 Mac 麦克风', 'Please allow Mac microphone permission'));
        }
      } else if (ambNow.mode === 'speaking') {
        lv.flushNow();
        showToast(L('已立即切段送往本机 Whisper 自动分发', 'Flushed clip to local Whisper dispatch'));
      } else {
        lv.stopAmbient();
        playSwitchClick(true);
        showToast(L('已暂停 24h 自动拾音', 'Paused 24h auto-capture'));
      }
      renderAll();
    });

    // Official bar.rutta.io exact geometric Bezier trace drawer (adapts cleanly to any viewport & ZH/EN)
    const bannerEl = $('#rutta-flow-banner', root);
    if (bannerEl) {
      const drawWires = () => {
        const svg = $('.rfb-svg', bannerEl);
        const scene = $('.rfb-scene', bannerEl);
        if (!svg || !scene) return;
        const rect = bannerEl.getBoundingClientRect();
        if (rect.width < 100 || rect.height < 60) return;
        svg.setAttribute('viewBox', `0 0 ${rect.width.toFixed(1)} ${rect.height.toFixed(1)}`);
        const bounds = (el) => {
          const b = el.getBoundingClientRect();
          return { x: b.left - rect.left, y: b.top - rect.top, w: b.width, h: b.height };
        };
        const photo = bounds(scene);
        const point = (u, v) => [photo.x + u * photo.w, photo.y + v * photo.h];
        const trace = (a, b, slot, kind = 'dispatch') => {
          const [x, y] = a;
          const [x2, y2] = b;
          const mid = (x + x2) / 2;
          const half = (x2 - x) * 0.32;
          const pt = (u, v) => `${u.toFixed(1)} ${v.toFixed(1)}`;
          const d = `M${pt(x, y)} L${pt(mid - half, y)} C${pt(mid - half * 0.28, y)} ${pt(mid + half * 0.28, y2)} ${pt(mid + half, y2)} L${pt(x2, y2)}`;
          const baseCls = kind === 'capture' ? 'rfb-line is-capture' : kind === 'dim' ? 'rfb-line is-dim' : 'rfb-line is-dispatch';
          let out = `<path pathLength="100" d="${d}" class="${baseCls}"/>`;
          if (kind !== 'dim') {
            const delay = -(0.4 + ((slot * 0.93) % 2.8)).toFixed(2);
            out += `<path pathLength="100" d="${d}" class="rfb-pulse" style="animation-delay:${delay}s"/>`;
          }
          return out;
        };

        let markup = '';
        const captureLive = !live || Boolean(liveAmb?.active) || Boolean(liveStatus?.ruttabarsBridge?.appRunning);
        $$('.rfb-wave', bannerEl).forEach((wave, i) => {
          const wb = bounds(wave);
          markup += trace([wb.x + wb.w + 8, wb.y + wb.h / 2], point(0.528, 0.568 + i * 0.036), i, captureLive ? 'capture' : 'dim');
        });
        $$('.rfb-app-row', bannerEl).forEach((row, i) => {
          const rb = bounds(row);
          const off = row.classList.contains('is-off');
          const endX = rb.x - 10;
          const endY = rb.y + rb.h / 2;
          markup += trace(point(0.746, 0.598 + i * 0.013), [endX, endY], i + 2, off ? 'dim' : 'dispatch');
          markup += `<circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="2" fill="${off ? 'rgba(255,255,255,0.28)' : '#D0D7E2'}"/>`;
        });
        svg.innerHTML = markup;
      };
      requestAnimationFrame(drawWires);
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(drawWires);
        ro.observe(bannerEl);
      }
    }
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
      if (!state.collapsedTranscriptIds) state.collapsedTranscriptIds = {};
      const showAllTx = !state.collapsedTranscriptIds[asset.id];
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
              <span class="tl-local-note">${ICONS.shield}<span>${L('已设为「仅留文字」，未在本机保存音频片段', 'Set to Text Only — no local audio clip stored')}</span></span>
              <span style="font-size:11px;color:var(--label-3);">${L('可在「我的 R1 与隐私」随时调整', 'Change anytime in My R1 & Privacy')}</span>
            </div>
            ${!showAllTx && keyTurn ? `
              <div class="tl-quote-highlight">
                <small>
                  <span><strong style="color:${keySpk?.color || 'var(--ink)'};font-weight:600;">${esc(keySpk?.name || '')}</strong> · ${L('关键摘录', 'Key quote')}</span>
                  <span style="font-family:var(--mono);">${esc(pick(keyTurn.ts))}</span>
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
                        <span class="tx-ts">${esc(pick(tr.ts))}</span>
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
          ? L('24 小时后清理', 'auto-clears after 24h')
          : state.localAudioCache === '7d'
            ? L('7 天后自动清理', 'auto-clears after 7d')
            : L('30 天后自动清理', 'auto-clears after 30d');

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
                          <span class="tx-ts">${esc(pick(tr.ts))}</span>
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
                  <span><strong style="color:${keySpk?.color || 'var(--ink)'};font-weight:600;">${esc(keySpk?.name || '')}</strong> · ${L('关键摘录', 'Key quote')}</span>
                  <span style="font-family:var(--mono);">${esc(pick(keyTurn.ts))}</span>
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
                <span>${showAllTx
                  ? L(`收起完整对话 (${asset.transcript.length} 段) ▴`, `Hide full transcript (${asset.transcript.length} turns) ▴`)
                  : L(`展开完整对话 (${asset.transcript.length} 段) ▾`, `Show full transcript (${asset.transcript.length} turns) ▾`)}</span>
              </button>
            ` : ''}
            <button type="button" class="tl-disclosure-btn ${showAudit ? 'is-open' : ''}" id="btn-toggle-audit">
              <span>${showAudit ? L('收起操作记录 ▴', 'Hide activity log ▴') : L(`操作记录 (${logs.length}) ▾`, `Activity log (${logs.length}) ▾`)}</span>
            </button>
          </div>

          ${showAudit ? `
            <div class="rev-log-list" style="padding-top:4px;">
              ${logs.map((lg) => {
                const actor = lg.actorId ? memberById(lg.actorId) : null;
                return `<div class="rev-log-item"><span class="rev-dot ${actor ? '' : 'is-sys'}"></span><span class="rev-time">${esc(pick(lg.time))}</span><div style="flex:1;min-width:0;">${actor ? `<span class="rev-actor">${esc(actor.name)}</span>` : `<span class="rev-actor" style="color:var(--label-3);">R1</span>`}<span>${esc(pick(lg))}</span></div></div>`;
              }).join('')}
            </div>
          ` : ''}
        </article>
      `;

      const resolvePoolId = (appId) => (appId === 'gcal' ? 'gmail' : appId === 'linear' ? 'codex' : appId);
      // STRICT REAL-WORLD PRIVACY: Non-participants NEVER see colleagues' personal tools (Claude / Gmail / Apple Notes)!
      const visibleDeliveries = (asset.deliveries || []).filter((d) => isTeamApp(resolvePoolId(d.appId)) || canEdit);
      const destCount = visibleDeliveries.length;

      if (asset.nudge) {
        if (canEdit) {
          rightColHTML = `
            <section class="tl-sync-section">
              <div class="tl-sync-head">
                <strong style="font-size:13px;color:var(--ink);">${L('待确认同步', 'Pending Sync')}</strong>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-jump-hub">${L('返回同步中心 →', 'Sync Hub →')}</button>
              </div>
              <div class="nudge-card" id="contextual-nudge-card">
                <div class="nc-kicker">${ICONS.spark} ${esc(pick(asset.nudge.kicker))}</div>
                <div class="nc-title">${esc(pick(asset.nudge.title))}</div>
                <div class="nc-desc">${esc(pick(asset.nudge.desc))}</div>
                <div class="nc-safety">${ICONS.lock} ${L('只存进 Gmail 草稿箱和日历预占，绝不代发邮件', 'Drafts only — never sends emails automatically')}</div>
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
                <span class="tag tag-neutral">${ICONS.lock} ${L('个人邮件草稿 · 仅本人可见', 'Personal Email Draft · Private')}</span>
                <strong style="font-size:14px;color:var(--ink);">${L('这段口头承诺由当事人（Leo Park）本人邮箱处理', 'Handled privately in Leo Park’s own Gmail Drafts')}</strong>
                <p style="font-size:12px;color:var(--label-2);line-height:1.6;">${L(`你当前登录为 ${esc(me.name)}（未参与本场讨论），不会误发到你的个人 Gmail 草稿箱。`, `Signed in as ${esc(me.name)} (not present). Nothing is written to your personal Gmail Drafts.`)}</p>
              </div>
            </section>
          `;
        }
      } else if (asset.visibility === 'private' && destCount === 0) {
        rightColHTML = `
          <section class="tl-sync-section">
            <div class="private-shield-card">
              <span class="tag tag-neutral">${ICONS.lock} ${L('仅存本机 · 未对外同步', 'Local Only · Strictly Private')}</span>
              <strong style="font-size:14.5px;color:var(--ink);">${L('这段讨论未发送到任何团队工具', 'Not shared with any team apps')}</strong>
              <p style="font-size:12px;color:var(--label-2);line-height:1.6;">${L('已留在你自己的本机，HubSpot、Notion、Slack 和团队管理员都看不到。', 'Kept strictly on your Mac — invisible to team tools and Admins.')}</p>
              ${canEdit ? `<button type="button" class="btn btn-tinted btn-sm" id="btn-push-personal-claude">${ICONS.spark} ${L('仅发给我的个人 Claude', 'Send to Private Claude Only')}</button>` : ''}
            </div>
          </section>
        `;
      } else if (destCount === 0) {
        rightColHTML = `
          <section class="tl-sync-section">
            <div class="private-shield-card">
              <span class="tag tag-teal">${ICONS.shield} ${L('团队共享 · 暂未匹配外部工具', 'Team Shared · No Matching Rule')}</span>
              <strong style="font-size:14px;color:var(--ink);">${L('这条记录已对团队开放，当前没有匹配的外部 App 规则', 'Shared with the team — no matching app rule yet')}</strong>
              <p style="font-size:12px;color:var(--label-2);line-height:1.6;">${L('可以前往同步中心调整规则，或直接打开已连接的常用工具查看。', 'Adjust your sync rules in Sync Hub or open a connected app directly.')}</p>
              <div><button type="button" class="btn btn-default btn-sm" id="btn-jump-hub">${L('前往同步中心 →', 'Open Sync Hub →')}</button></div>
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
                ? L(`已同步到 ${activeCount} 个 App`, `Synced to ${activeCount} ${activeCount === 1 ? 'App' : 'Apps'}`)
                : L('当前仅存本机 · 开启后自动同步', 'Local Only · Enable Apps to Auto-Sync')}</strong>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-jump-hub">${L('返回同步中心 →', 'Sync Hub →')}</button>
            </div>
            <div class="tl-sync-grid">
              ${visibleDeliveries.map((d, dIdx) => {
                const poolId = resolvePoolId(d.appId);
                const isConn = isAppConnected(poolId);
                const isActive = isDeliveryActive(d);
                const canAuth = canManageAppAuth(poolId);
                const isTeam = isTeamApp(poolId);
                const statusText = !isConn
                  ? (isTeam && !isAdmin() ? L('管理员已暂停', 'Paused by Admin') : L('未连接 · 仅存本机', 'Not Connected · Local Only'))
                  : L('已暂停 · 仅存本机', 'Paused · Local Only');
                const canReenable = isConn || canAuth;
                const dKey = `${asset.id}:${d.appId}:${dIdx}`;
                const isExp = Boolean((state.expandedDeliveryKeys || {})[dKey]);
                const hasMore = d.bodyLines.length > 1 || Boolean(d.promptHint);
                const firstLine = pick(d.bodyLines[0] || { zh: '', en: '' });
                const destTitleTxt = pick(d.destTitle);
                return `
                <article class="dest-card is-${esc(d.appId)}" style="${isActive ? '' : 'border:1px dashed rgba(245,158,11,0.42);background:#FFFDF7;'}">
                  <div class="dc-head">
                    <div class="dc-app-id">${renderToolMark(d.appId)}<div class="dc-app-meta"><strong>${esc(d.appName)}</strong><small>${esc(destTitleTxt)}</small></div></div>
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
                      ? `<button type="button" class="dc-expand-link" data-expand-delivery="${esc(dKey)}">${isExp ? L('收起详情 ▴', 'Hide details ▴') : L(`查看全部 ${d.bodyLines.length} 条 ▾`, `Show all ${d.bodyLines.length} items ▾`)}</button>`
                      : `<span style="font-size:11px;color:var(--label-3);">${isActive ? L('已自动同步', 'Auto-synced') : (canReenable ? L('开启后自动写入', 'Syncs once enabled') : L('需管理员开启或配发 R1', 'Requires Admin or Personal R1'))}</span>`}
                    ${isActive
                      ? `<button type="button" class="btn btn-default btn-sm" data-open-ext="${esc(d.appName)}" data-ext-dest="${esc(destTitleTxt)}">${esc(pick(d.ctaLabel))}</button>`
                      : canReenable
                        ? `<button type="button" class="btn btn-primary btn-sm" data-timeline-connect="${esc(poolId)}">${isConn ? L('恢复同步 →', 'Resume Sync →') : L(`连接 ${esc(d.appName)} →`, `Connect ${esc(d.appName)} →`)}</button>`
                        : `<span class="tag tag-neutral">${ICONS.lock} ${L('仅预览', 'Preview Only')}</span>`}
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
                <span class="os-live-badge"><span class="led-dot ${myDevice() ? 'is-ready' : (me.visibility === 'pause30' ? 'is-off' : 'is-ready')}"></span><span>${myDevice() ? L('R1 已全天在线', 'R1 Online 24h') : L('仅声纹参与 · 团队 R1 识别', 'Voice Only · Team R1 Recognition')}</span></span>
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
                const maxLen = state.lang === 'zh' ? 8 : 16;
                const rawShort = pick(a.shortTitle);
                const shortTxt = rawShort.length > maxLen ? `${rawShort.slice(0, maxLen)}…` : rawShort;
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
        appId: 'claude', appName: L('Claude (个人私密)', 'Claude (Personal Private)'),
        badge: { zh: '已发送到个人对话 · 刚刚', en: 'Personal Private Claude' },
        destTitle: { zh: 'Personal Chat · 50 台阶梯成本内部测算', en: 'Personal Chat · 50-Unit Margin Model' },
        bodyLines: [{ zh: '已发送到你的个人 Claude 对话，绝不会进入团队空间或管理员后台。', en: 'Loaded into personal private Claude only.' }],
        ctaLabel: { zh: '打开个人 Claude ↗', en: 'Open Personal Claude ↗' }
      }];
      appendAuditLog(asset, state.currentAccountId, '手动发送到本人个人 Claude（团队不可见）', 'Sent to personal private Claude');
      renderAll(); showToast(L('已发送到你的个人 Claude', 'Sent to Personal Claude'));
    });

    $$('[data-open-ext]', root).forEach((btn) => btn.addEventListener('click', () => showToast(L(`正在打开 ${btn.dataset.openExt} → ${btn.dataset.extDest}`, `Opening ${btn.dataset.openExt} → ${btn.dataset.extDest}`))));
    $$('[data-timeline-connect]', root).forEach((btn) => btn.addEventListener('click', () => {
      const aid = btn.dataset.timelineConnect;
      setAppConnected(aid, true, { silentBanner: true });
      renderAll();
      showToast(L(`已连接 ${connectorById(aid)?.name || aid}，内容已同步写入`, `Connected ${connectorById(aid)?.name || aid} — sync updated`));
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
      { k: 'text-only', l: state.lang === 'zh' ? '仅文字' : 'Text' }
    ];

    const liveEngWrap = liveEngine();
    const audioEng = liveEngWrap ? liveEngWrap.getAudioEngine() : null;
    const rbBridge = liveEngWrap ? (liveEngWrap.getStatus()?.ruttabarsBridge || null) : null;
    const models = audioEng?.models || {};
    const readyCount = [
      models.silero_vad_v5, models.gtcrn_denoiser, models.campplus_zh_en,
      models.pyannote_seg_3_0 || models.reverb_diarization_v1, models.sense_voice_int8, models.voxlock_tse
    ].filter(Boolean).length;
    const nc = audioEng?.nativeCapture || {};
    const vps = audioEng?.enrolledSpeakers || [];

    const syncedVpNames = new Set((rbBridge?.syncedVoiceprints || []).map((x) => (x.name || '').trim().toLowerCase()));
    root.innerHTML = `
      <header class="apple-page-header">
        <div class="aph-left">
          <h1>${L('声纹', 'Voiceprints')}</h1>
          <span class="aph-sub">${L(`${vps.length} 位已录入 · 与 RuttaBars 主音源共享声纹`, `${vps.length} enrolled · Shared with RuttaBars primary`)}</span>
        </div>
      </header>

      <div class="scroll-y">
        <div class="audio-settings-wrap min-settings-wrap">
          ${liveEngWrap ? `
            <div class="ap-group-title" style="margin-top:4px;">${L('已录入声纹', 'Enrolled Speakers')}</div>
            <div class="ap-inset-group">
              ${vps.length ? vps.map((vp) => {
                const syncedToPrimary = syncedVpNames.has((vp.name || '').trim().toLowerCase());
                return `
                  <div class="ap-inset-row v62-vp-row">
                    <div class="v62-vp-left">
                      <span class="ap-vp-av">${esc((vp.name || '?').slice(0, 1))}</span>
                      <div>
                        <strong>${esc(vp.name)}</strong>
                        <small>${esc(vp.role ? `${vp.role} · ` : '')}${L(`本机离线声纹`, 'On-device voiceprint')}</small>
                      </div>
                    </div>
                    <div class="v62-vp-right">
                      <span class="v62-vp-sync ${syncedToPrimary ? 'is-synced' : ''}">
                        ${syncedToPrimary ? L('● 已同步主音源', '● Synced to RuttaBars') : L('待主音源同步', 'Pending sync')}
                      </span>
                      <button type="button" class="ap-vp-del" data-del-vp="${esc(vp.speaker_id)}" title="${L('删除声纹', 'Delete')}">×</button>
                    </div>
                  </div>
                `;
              }).join('') : `<div class="ap-inset-row"><small>${L('还没有录入声纹，在下方输入姓名录 4 秒即可开始', 'No voiceprints yet — enter a name below and record 4s')}</small></div>`}
              <div class="ap-inset-row v62-vp-add-row">
                <input type="text" id="in-vp-name" class="ap-input" placeholder="${L('姓名（如 莫哥）', 'Speaker name')}">
                <input type="text" id="in-vp-role" class="ap-input" placeholder="${L('角色（可选）', 'Role (optional)')}">
                <button type="button" class="ap-btn-primary" id="btn-vp-enroll-4s">${ICONS.mic}<span>${L('录 4 秒录入', 'Record 4s')}</span></button>
              </div>
            </div>
          ` : ''}

          <div class="ap-group-title">${L('音频与隐私', 'Audio & Privacy')}</div>
          <div class="ap-inset-group">
            ${liveEngWrap ? `
              <div class="ap-inset-row">
                <div>
                  <strong>${L('备选后台采集守护', 'Fallback Background Daemon')}</strong>
                  <small>${L('不开启 RuttaBars 时由备选引擎在后台持续拾音', 'Optional fallback capture when RuttaBars is closed')}</small>
                </div>
                <button type="button" class="switch" id="sw-native-daemon" role="switch" aria-checked="${Boolean(nc.running)}"></button>
              </div>
            ` : ''}
            <div class="ap-inset-row">
              <div>
                <strong>${L('保护蓝牙耳机音质', 'Bluetooth Stereo Lock')}</strong>
                <small>${L('锁定 A2DP 立体声，说话时 AirPods 不降音质', 'Keeps AirPods in stereo A2DP while capturing')}</small>
              </div>
              <button type="button" class="switch" id="sw-bt-stereo" role="switch" aria-checked="${state.btStereoLock}"></button>
            </div>
            <div class="ap-inset-row">
              <div>
                <strong>${L('本机原声留存', 'Audio Retention')}</strong>
                <small>${L('超期自动清理音频文件，保留完整文字记录', 'Automatically clears raw audio after retention window')}</small>
              </div>
              <div class="apple-seg">
                ${cacheOpts.map((co) => `<button type="button" class="apple-seg-btn ${state.localAudioCache === co.k ? 'is-active' : ''}" data-cache-opt="${co.k}">${esc(co.l)}</button>`).join('')}
              </div>
            </div>
            <div class="ap-inset-row">
              <div>
                <strong>${L('导出全部本机记录', 'Export All Local Data')}</strong>
                <small>${L('一键导出标准 Markdown，无平台锁定', 'Download every capture as plain Markdown anytime')}</small>
              </div>
              <button type="button" class="ap-btn-subtle" id="btn-export-all-md">${ICONS.download}<span>${L('导出 .md', 'Export .md')}</span></button>
            </div>
          </div>

          ${liveEngWrap ? `
            <details class="min-adv-details">
              <summary>${L('引擎状态 · 主音源与备选离线模型', 'Engine Diagnostics')}</summary>
              <div class="ap-inset-group" style="margin-top:10px;">
                <div class="ap-inset-row">
                  <div>
                    <strong>${L('主音源 · RuttaBars', 'Primary · RuttaBars')}</strong>
                    <small>${rbBridge?.appRunning
                      ? L(`运行中 · 已同步 ${(rbBridge.syncedVoiceprints || []).length} 位声纹 · ${rbBridge.totalRoundsIngested || 0} 场实录`, `Running · ${(rbBridge.syncedVoiceprints || []).length} voiceprints · ${rbBridge.totalRoundsIngested || 0} rounds`)
                      : rbBridge?.appInstalled
                        ? L('已安装于本机 · 点击打开', 'Installed locally')
                        : L('未检测到 RuttaBars.app', 'Not installed')}</small>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <button type="button" class="ap-btn-subtle" id="btn-myr1-sync-rb">${L('同步', 'Sync')}</button>
                    ${rbBridge?.appInstalled ? `<button type="button" class="ap-btn-subtle" id="btn-myr1-launch-rb">${L('打开 ↗', 'Open ↗')}</button>` : ''}
                  </div>
                </div>
                <div class="ap-inset-row">
                  <div>
                    <strong>${L('备选音源 · 离线音频模型', 'Fallback · Offline Models')}</strong>
                    <small>${L(`ONNX ${readyCount}/6 就绪 · ${audioEng?.workerOnline ? '热启就绪' : '待机'}`, `ONNX ${readyCount}/6 ready`)}</small>
                  </div>
                  <span class="ap-status-ok">${audioEng?.workerOnline ? L('● 正常', '● Ready') : L('待机', 'Idle')}</span>
                </div>
              </div>
            </details>
          ` : ''}
        </div>
      </div>
    `;

    wireHardwareCapsule(root);

    $$('[data-hw-photo]', root).forEach((b) => b.addEventListener('click', () => { state.hwPhotoMode = b.dataset.hwPhoto; renderView(); }));
    $$('[data-mic-mode]', root).forEach((b) => b.addEventListener('click', () => {
      state.micInputMode = b.dataset.micMode;
      renderAll();
      showToast(state.micInputMode === 'mac' ? L('已切换为 Mac 内置麦克风（独立软件模式）', 'Switched input to Mac Built-in Mic') : L('已切换为 Rutta Bar R1 USB-C 输入', 'Switched input to Rutta Bar R1'));
    }));
    $('#sw-bt-stereo', root)?.addEventListener('click', () => {
      state.btStereoLock = !state.btStereoLock;
      renderAll();
      showToast(state.btStereoLock ? L('已锁定蓝牙耳机立体声 (A2DP)', 'Bluetooth Stereo Lock ON') : L('已关闭蓝牙立体声锁定', 'Bluetooth Stereo Lock OFF'));
    });
    $('#btn-export-all-md', root)?.addEventListener('click', exportAllLocalMarkdown);
    $$('[data-r1-state]', root).forEach((b) => b.addEventListener('click', () => { if (dev) setDevicePhysicalState(dev, b.dataset.r1State); }));
    $('#sw-usb-mic', root)?.addEventListener('click', () => { state.usbCallMicMode = !state.usbCallMicMode; saveStateToProfile(); renderView(); });
    $$('[data-r1-nc]', root).forEach((b) => b.addEventListener('click', () => { state.noiseCancel = b.dataset.r1Nc; saveStateToProfile(); renderView(); }));
    $('#sw-lid', root)?.addEventListener('click', () => { if (dev) { dev.lidStandby = !dev.lidStandby; renderView(); } });
    $('#btn-fw-check', root)?.addEventListener('click', () => showToast(state.lang === 'zh' ? 'Rutta Bar R1 固件 v1.4.2 已是最新' : 'Firmware v1.4.2 up to date'));
    $$('[data-my-vis]', root).forEach((b) => b.addEventListener('click', () => { me.visibility = b.dataset.myVis; renderAll(); }));
    $$('[data-cache-opt]', root).forEach((b) => b.addEventListener('click', () => { state.localAudioCache = b.dataset.cacheOpt; saveStateToProfile(); renderView(); showToast(retentionLabel()); }));
    $('#btn-recalibrate-self', root)?.addEventListener('click', () => openEnrollModal(me.id));
    $('#btn-myr1-launch-rb', root)?.addEventListener('click', async () => {
      if (postNativeCmd('openNativeConsole')) return;
      const r = await liveEngine()?.launchRuttaBars();
      if (r && r.ok) {
        showToast(L('✓ 已打开 RuttaBars 采集台', '✓ Opened RuttaBars'));
        renderView();
      } else {
        showToast(L(`启动失败：${r?.error || '未找到应用'}`, `Launch failed: ${r?.error || 'not found'}`));
      }
    });
    $('#btn-myr1-sync-rb', root)?.addEventListener('click', async () => {
      const r = await liveEngine()?.syncRuttaBarsNow();
      if (r && r.ok) {
        showToast(r.newSessions > 0
          ? L(`✓ 已同步 ${r.newSessions} 场新录音（${r.newRows} 句）`, `✓ Synced ${r.newSessions} rounds (${r.newRows} rows)`)
          : L(`✓ 已是最新（扫描到 ${r.filesFound || 0} 个采集文件）`, `✓ Up to date (${r.filesFound || 0} files)`));
        renderView();
      }
    });
    $('#sw-native-daemon', root)?.addEventListener('click', async () => {
      const lv = liveEngine();
      if (!lv) return;
      const cur = Boolean(lv.getAudioEngine()?.nativeCapture?.running);
      const r = await lv.toggleNativeDaemon(!cur);
      if (r.ok) {
        playSwitchClick(cur);
        showToast(!cur
          ? L('● 已启动 macOS 原生后台采集进程（关闭浏览器仍持续 24h 采集）', '● macOS native background capture daemon started')
          : L('已停止 macOS 原生后台采集进程', 'Stopped macOS native capture daemon'));
        renderView();
      } else {
        showToast(L(`切换失败：${r.error || '未知错误'}`, `Toggle failed: ${r.error || 'error'}`));
      }
    });
    $$('[data-del-vp]', root).forEach((b) => b.addEventListener('click', async () => {
      const sid = b.dataset.delVp;
      const r = await liveEngine()?.deleteVoiceprint(sid);
      if (r && r.ok) {
        showToast(L('已从本机注销该声纹', 'Removed voiceprint locally'));
        renderView();
      }
    }));
    $('#btn-vp-enroll-4s', root)?.addEventListener('click', async () => {
      const name = $('#in-vp-name', root)?.value.trim();
      const role = $('#in-vp-role', root)?.value.trim() || '';
      if (!name) { showToast(L('请先填写要录入声纹的姓名', 'Enter speaker name first')); return; }
      const btn = $('#btn-vp-enroll-4s', root);
      if (btn) { btn.disabled = true; btn.innerHTML = `<span>${L('正在录音 4 秒，请自然说话…', 'Recording 4s — speak naturally…')}</span>`; }
      const r = await liveEngine()?.enrollVoiceprintFromMic({ name, role, seconds: 4.0 });
      if (r && r.ok) {
        postNativeCmd('syncVoiceprintsNow');
        showToast(L(`✓ 已录入「${name}」声纹并同步至主音源`, `✓ Enrolled "${name}" & synced to primary capture`));
      } else {
        showToast(L(`录入失败：${r?.error || '请靠近麦克风重试'}`, `Enrollment failed: ${r?.error || 'try speaking louder'}`));
      }
      renderView();
    });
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
      { id: 'notion', name: L('Notion 团队库', 'Notion Teamspace'), pct: ws.notion ? 90 : 12, val: ws.notion ? L(isWeek ? '26 次' : '98 次', isWeek ? '26 syncs' : '98 syncs') : L('已暂停', 'Paused'), color: ws.notion ? '#1D1D1F' : '#AEAEB2' },
      { id: 'slack', name: L('Slack 公开频道', 'Slack Channels'), pct: ws.slack ? 72 : 12, val: ws.slack ? L(isWeek ? '19 次' : '74 次', isWeek ? '19 syncs' : '74 syncs') : L('已暂停', 'Paused'), color: ws.slack ? '#34C759' : '#AEAEB2' },
      { id: 'hubspot', name: L('HubSpot 商机 CRM', 'HubSpot Deals'), pct: ws.hubspot ? 48 : 12, val: ws.hubspot ? L(isWeek ? '12 次' : '46 次', isWeek ? '12 syncs' : '46 syncs') : L('已暂停', 'Paused'), color: ws.hubspot ? '#FF7A59' : '#AEAEB2' },
      { id: 'linear', name: L('Linear 团队迭代', 'Linear Sprint'), pct: 32, val: L(isWeek ? '7 次' : '34 次', isWeek ? '7 syncs' : '34 syncs'), color: '#5E5CE6' }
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
              <span class="pf-step-k">${L('在线 R1 硬件', 'Active R1 Units')}</span>
              <div class="pf-val">${onlineBars} / ${state.devices.length} <span style="font-size:13px;font-weight:540;color:var(--label-3);">${L('台在线', 'online')}</span></div>
              <div class="pf-sub">${L(`含 ${mutedBars} 台静音 · 已录声纹 ${enrolledCount}/${state.members.length} 人`, `${mutedBars} muted · ${enrolledCount}/${state.members.length} enrolled`)}</div>
            </div>
            <div class="pf-arrow">→</div>
            <div class="pf-stage">
              <span class="pf-step-k">${L('本机隐私过滤', 'Local Privacy Filter')}</span>
              <div class="pf-val">${state.filteredNoiseToday} <span style="font-size:13px;font-weight:540;color:var(--label-3);">${L('段杂音已忽略', 'filtered today')}</span></div>
              <div class="pf-sub">${L('原始音频 100% 留各人本机 · 管理员调取 0 次', '100% local Mac audio · 0 Admin reads')}</div>
            </div>
            <div class="pf-arrow">→</div>
            <div class="pf-stage is-teal">
              <span class="pf-step-k">${L('团队共享工具', 'Team Shared Apps')}</span>
              <div class="pf-val">${activeTeamPipes} / ${TEAM_APP_IDS.length} <span style="font-size:13px;font-weight:540;color:var(--teal-hover);">${L('个运行中', 'active')}</span></div>
              <div class="pf-sub">${L('Notion · HubSpot · Slack（成员个人工具不可见）', 'Notion · HubSpot · Slack only')}</div>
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
                    <span class="df-time">${esc(pick(item.time))}</span>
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
                <div class="prop-row"><span>${L('音频处理位置', 'Processing Location')}</span><span class="tag tag-teal">${owner ? L(`${esc(owner.name.split(' ')[0])} 本机 Mac`, `${esc(owner.name.split(' ')[0])}’s Mac`) : L('会议室 B 公共 MacBook', 'Room B Shared MacBook')}</span></div>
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
        title: L('Notion · 团队待办 / 排期表 / 决策 Wiki', 'Notion · Team Tasks, Roadmap & Wiki'),
        desc: L('办公室多台 R1 讨论拍板或改期后，自动去重更新团队 Notion 排期库与决策页（不触碰任何成员个人私密页）。', 'Deduplicates nearby R1 units to update team Notion databases & decision docs. Personal pages are never touched.'),
        enabled: Boolean(state.workspaceConnectors.notion)
      },
      {
        appId: 'hubspot',
        title: L('HubSpot · 商机复盘备注与下一步推进', 'HubSpot · Deal Notes & Next Steps'),
        desc: L('挂断客户 Zoom 后桌边 3 分钟真实复盘，自动关联对应商机写入 Notes 与 Next Step（锁定合同金额不改动）。', 'Captures post-call desk debriefs into matching Deal Notes & Next Steps. Deal amounts stay read-only.'),
        enabled: Boolean(state.workspaceConnectors.hubspot)
      },
      {
        appId: 'slack',
        title: L('Slack · #product 与 #deals 频道精简播报', 'Slack · #product & #deals Digest'),
        desc: L('办公室口头变动自动同步至指定公开频道告知远程同事，严禁读取私聊 DM，绝不 @channel 打扰全员。', 'Keeps remote teammates synced in approved public channels. Never reads DMs or pings @channel.'),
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
                          <span class="tag ${tp.enabled ? 'tag-green' : 'tag-amber'}" style="height:19px;font-size:10px;">${tp.enabled ? L('已开启', 'Active') : L('已暂停', 'Paused')}</span>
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
                <span>${state.lang === 'zh' ? '每位成员自己的 Claude、Gmail & 日历、Apple Notes 和 Codex 完全由本人独立管理，管理员既看不到状态，也看不到任何内容。' : 'Personal apps (Claude, Gmail, Apple Notes, Codex) are owned strictly by each member and invisible to Admins.'}</span>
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
                <strong>${state.lang === 'zh' ? 'Rutta Bar 独立 Mac 软件 · R1 硬件设计中（bar.rutta.io）' : 'Rutta Bar Mac App · R1 Hardware in Design (bar.rutta.io)'}</strong>
                <span>${state.lang === 'zh' ? '无需硬件即可用 Mac 内置麦克风免费试用；32mm 无电池 USB-C R1 硬件设计中，暂不开启预售。' : 'Start free with your Mac’s built-in mic; 32mm battery-free USB-C R1 hardware is in design with no pre-orders.'}</span>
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
      showToast(next ? L(`已为全员开启团队工具「${label}」`, `Enabled ${label} for the team`) : L(`已为全员暂停团队工具「${label}」`, `Paused ${label} for the team`));
    }));

    $$('[data-del-policy]', root).forEach((b) => b.addEventListener('click', () => {
      state.deliveryPolicy = b.dataset.delPolicy;
      renderAll();
      showToast(state.deliveryPolicy === 'confirm-first' ? L('已切换为「确认后再发送」，成员端已实时更新', 'Switched to Confirm Before Sending — synced across the team') : L('已切换为「自动发送 + 5 分钟可撤回」', 'Switched to Auto-Send + 5m Private Undo'));
    }));
  }

  /* =====================================================================
   * V21: PHOTOREALISTIC FULL-CHROME ANIMATED REAL-APP DEMO STAGE (#playbook-preview-modal)
   * ===================================================================== */
  let lastPreviewArgs = null;

  function buildRealAppMockupHTML(appId, route) {
    const rtId = route?.id || '';
    const dots = '<div class="ld-dots"><i style="background:#FF5F57;"></i><i style="background:#FEBC2E;"></i><i style="background:#28C840;"></i></div>';

    if (appId === 'antigravity') {
      return {
        sceneTime: L('刚刚 · 聊完回到 Antigravity 任意对话直接开口（0 上传 · 0 弹窗）', 'Just now · Return to any Antigravity chat and speak (0 uploads · 0 popups)'),
        spokenHTML: L(
          '你刚和同事聊完回到工位，直接在 <span class="ld-hl">Antigravity</span> 输入问题——回车前 5ms，<span class="ld-hl-amber">PreInvocation Hook</span> 静默递上最新原话与独立白板，全程不弹授权窗。',
          'Walk back to your desk and ask <span class="ld-hl">Antigravity</span> directly — 5ms before sending, the <span class="ld-hl-amber">PreInvocation Hook</span> silently injects fresh voice context with zero approval popups.'
        ),
        extracts: [
          L('L1 实时递纸条：回车前 5ms 按问题精准命中历史原话', 'L1 Live Hook: 5ms smart verbatim recall before prompt runs'),
          L('L2 桌角小白板：同主题覆写旧拍板（≤ 4 KB），绝不改原规则', 'L2 Isolated Rules: overwrites old decisions cleanly (≤ 4 KB)'),
          L('零弹窗体验：原生插件直连，原声 100% 留存 Mac 本机', 'Zero Popups: native plugin bridge, raw audio stays on Mac')
        ],
        relatedAssetId: state.assets.find((a) => a._isLiveLocal)?.id || 'asset-claude-pos',
        appMockHTML: `
          <div class="real-app-win real-claude">
            <div class="raw-titlebar">
              ${dots}
              <span>${L('Antigravity — 原生零弹窗上下文注入', 'Antigravity — Native Zero-Popup Context')}</span>
              <span class="raw-sync-pill"><i></i>${L('5ms Hook · 0 弹窗', '5ms Hook · 0 Popups')}</span>
            </div>
            <div class="rc-shell-chat">
              <aside class="rc-sidebar">
                <div class="rc-new-chat">+ New Chat</div>
                <div style="font-size:9.5px;color:#8E8A80;padding:4px 6px 2px;font-weight:600;">NATIVE PLUGIN</div>
                <div class="rc-nav-item is-active">rutta-bar/hooks.json</div>
                <div class="rc-nav-item">rules/AGENTS.md</div>
                <div style="font-size:9.5px;color:#8E8A80;padding:8px 6px 2px;font-weight:600;">OPEN MCP</div>
                <div class="rc-nav-item">127.0.0.1:41730/mcp</div>
              </aside>
              <main class="rc-chat">
                <div class="rc-chat-head">
                  <strong style="color:#1F1E1B;">Antigravity</strong>
                  <span style="font-size:10.5px;color:#15803D;">● Zero-Popup Mode</span>
                </div>
                <div class="rc-user-msg ld-anim-1">${L('按我刚才口头拍板的最新方向，把这周的动作清单整理出来。', 'Based on the direction I just discussed aloud, update this week’s action checklist.')}</div>
                <div class="rc-ai-msg ld-anim-2">
                  <span class="tool-mark tool-mark-sm tm-antigravity" style="flex-shrink:0;">${BRAND_SVGS.antigravity}</span>
                  <div style="min-width:0;flex:1;">
                    <div class="rc-tool-card">
                      <div class="rc-tool-head">
                        <span>${L('PreInvocation Hook · 静默注入 2 段相关原话（0 弹窗）', 'PreInvocation Hook · Silently injected 2 matched clips (0 popups)')}</span>
                        <span style="color:#15803D;font-family:var(--mono);font-size:10px;">5 ms</span>
                      </div>
                      <div class="rc-tool-hit">${L('<strong>L1 增量热推</strong>：已送达最新录音原话与拍板结论，无需手动上传文件', '<strong>L1 Live Delta</strong>: Latest spoken turns delivered with zero file uploads')}</div>
                      <div class="rc-tool-hit">${L('<strong>L2 滚动白板</strong>：独立插件命名空间自动覆写旧口径，原规则 0 改动', '<strong>L2 Rolling Snapshot</strong>: Isolated plugin namespace, 0 edits to your rules')}</div>
                    </div>
                    <div class="ld-anim-3" style="line-height:1.6;">
                      ${L(
                        '已收到你刚才的口头结论，动作清单已同步更新：<br>• 优先完成 Antigravity 一键授权与 24h 免手按自动分发；<br>• 同步开放本机 MCP 供其他 Agent 按需订阅。',
                        'Picked up your spoken decisions automatically:<br>• Ship 1-click Antigravity auth with 24h hands-free dispatch;<br>• Keep local Open MCP ready for passive subscription.'
                      )}
                    </div>
                  </div>
                </div>
                <div class="rc-composer ld-anim-3">
                  <span>${L('聊完直接回来问，无需重讲背景…', 'Continue seamlessly with zero recap…')}</span>
                  <span style="display:inline-flex;align-items:center;gap:5px;color:#15803D;font-weight:600;"><i style="width:6px;height:6px;border-radius:50%;background:#22C55E;"></i>${L('Rutta Hook 已生效', 'Rutta Hook Active')}</span>
                </div>
              </main>
            </div>
          </div>
        `
      };
    }

    if (appId === 'claude') {
      const isMcp = rtId === 'rt-claude-mcp';
      if (isMcp) {
        return {
          sceneTime: L('15:18 · 随手新开一个普通对话，临时反查刚聊过的细节', '15:18 · Open any fresh chat and pull exact spoken details on demand'),
          spokenHTML: L(
            '不需要提前把所有聊天都塞进项目知识库——在 <span class="ld-hl">任意普通新对话</span> 里随口提问，Claude 现场向本机 <span class="ld-hl-amber">Rutta R1 扩展工具</span> 查出对应原话。',
            'No need to stuff every chat into a Project — ask in <span class="ld-hl">any fresh chat</span> and Claude pulls exact local quotes via the <span class="ld-hl-amber">Rutta R1 local tool</span>.'
          ),
          extracts: [
            L('适用场景：临时跨项目反查，不占 Project 知识库容量', 'Best for: ad-hoc recall across topics without filling Project storage'),
            L('触发方式：在任意新对话直接发问即可', 'Trigger: just ask naturally in any new chat'),
            L('本机检索延迟：12 ms · 原始录音绝不上云', 'Local lookup: 12 ms · raw audio never leaves your Mac')
          ],
          relatedAssetId: 'asset-claude-pos',
          appMockHTML: `
            <div class="real-app-win real-claude">
              <div class="raw-titlebar">
                ${dots}
                <span>${L('Claude — New Chat（普通对话 · 非固定项目）', 'Claude — New Chat (Ad-hoc Recall)')}</span>
                <span class="raw-sync-pill"><i></i>${L('本机实时反查 · 12 ms', 'Local Recall · 12 ms')}</span>
              </div>
              <div class="rc-shell-chat">
                <aside class="rc-sidebar">
                  <div class="rc-new-chat">+ New chat</div>
                  <div style="font-size:9.5px;color:#8E8A80;padding:4px 6px 2px;font-weight:600;">RECENTS</div>
                  <div class="rc-nav-item is-active">${L('查 Acme 报价与排期', 'Acme quote & launch date')}</div>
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
                  <div class="rc-user-msg ld-anim-1">${L('刚才和 Sam 聊给 Acme 发的本机安全说明包含哪些重点？另外昨天白板拍板 Q4 上线改到哪天了？', 'What local security points did Sam and I promise Acme? Also, what date did we move the Q4 launch to yesterday?')}</div>
                  <div class="rc-ai-msg ld-anim-2">
                    <span style="width:20px;height:20px;flex-shrink:0;margin-top:1px;">${BRAND_SVGS.claude}</span>
                    <div style="min-width:0;flex:1;">
                      <div class="rc-tool-card">
                        <div class="rc-tool-head">
                          <span>${L('已调用本机 Rutta R1 · 查到 2 条原话', 'Queried local Rutta R1 · 2 quotes found')}</span>
                          <span style="color:#15803D;font-family:var(--mono);font-size:10px;">12 ms</span>
                        </div>
                        <div class="rc-tool-hit">${L('<strong>今天 11:15（工位旁）</strong>：原声 100% 留存本机 Mac、零截屏；先发 Mac 端试用，下周二 15:00 对齐', '<strong>Today 11:15 (Desk)</strong>: 100% local Mac audio, zero screenshots; start with Mac app trial & sync Tue 3 PM')}</div>
                        <div class="rc-tool-hit">${L('<strong>昨天 16:40（白板前）</strong>：等硬件小批压测，Q4 上线由 12 月 3 日顺延至 12 月 10 日', '<strong>Yesterday 16:40 (Whiteboard)</strong>: Wait for pilot batch stress test — Q4 launch moved Dec 3 → Dec 10')}</div>
                      </div>
                      <div class="ld-anim-3" style="line-height:1.6;">
                        ${L(
                          '根据你本机 R1 的两段沟通记录：<br>• <strong>Acme 跟进</strong>：发本机隐私架构说明（零云端音频、零截屏）并安排下周二 15:00 对齐；<br>• <strong>Q4 上线日期</strong>：已从 12 月 3 日顺延至 <strong>12 月 10 日</strong>。',
                          'From your local R1 discussions:<br>• <strong>Acme Follow-up</strong>: Send the local-only audio & zero-screenshot spec and meet Tuesday at 3 PM;<br>• <strong>Q4 Launch</strong>: Moved from Dec 3 to <strong>Dec 10</strong>.'
                        )}
                      </div>
                    </div>
                  </div>
                  <div class="rc-composer ld-anim-3">
                    <span>${L('继续追问任何历史讨论…', 'Ask about any past discussion…')}</span>
                    <span style="display:inline-flex;align-items:center;gap:5px;color:#15803D;font-weight:600;"><i style="width:6px;height:6px;border-radius:50%;background:#22C55E;"></i>${L('Rutta R1 工具已就绪', 'Rutta R1 Ready')}</span>
                  </div>
                </main>
              </div>
            </div>
          `
        };
      }

      return {
        sceneTime: L('10:15 灵感 ⌒ 14:20 与 Maya 桌边对齐（自动同步进项目知识库）', '10:15 Spark ⌒ 14:20 Sync with Maya (Auto-updated in Project Knowledge)'),
        spokenHTML: L(
          '“R1 后台千万别做成重型会议软件，平时安静在后台待着，把刚聊完的结论直接同步进 <span class="ld-hl">Claude 项目知识库</span>，打开就能直接接着聊。”',
          '“Keep R1 lightweight in the background — sync conclusions straight into <span class="ld-hl">Claude Project knowledge</span> so we can pick right back up without recapping.”'
        ),
        extracts: [
          L('适用场景：长期推进同一项目，免去反复交代前情', 'Best for: ongoing projects with zero context-retyping'),
          L('写入位置：右侧 Project knowledge 自动融合更新', 'Destination: auto-merged into Project knowledge on the right'),
          L('隐私边界：绝不读取其他项目或私人对话', 'Privacy boundary: never reads other projects or private chats')
        ],
        relatedAssetId: 'asset-claude-pos',
        appMockHTML: `
          <div class="real-app-win real-claude">
            <div class="raw-titlebar">
              ${dots}
              <span>Claude — Projects / R1 Product Core</span>
              <span class="raw-sync-pill"><i></i>${L('Project Knowledge 已同步', 'Project Knowledge Synced')}</span>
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
                <div class="rc-user-msg ld-anim-1">${L('按刚才我和 Maya 聊的定位，帮我列出极简控制台的三层核心模块与官网首屏主张。', 'Based on the direction Maya and I just aligned on, outline the 3 core console modules and hero messaging.')}</div>
                <div class="rc-ai-msg ld-anim-2">
                  <span style="width:20px;height:20px;flex-shrink:0;margin-top:1px;">${BRAND_SVGS.claude}</span>
                  <div style="min-width:0;flex:1;">
                    <div>${L('已自动结合右侧知识库中 <strong>10:15 与 14:20</strong> 的最新共识（无需补充背景）：', 'Loaded your merged <strong>10:15 + 14:20</strong> alignment from Project knowledge (zero recap needed):')}</div>
                    <div style="margin-top:5px;padding:8px 10px;border-radius:8px;background:#FFFFFF;box-shadow:inset 0 0 0 0.5px #E5E2D8;line-height:1.6;">
                      ${L(
                        '1. <strong>同步中心</strong>：随时一眼看清讨论同步到了哪些 App；<br>2. <strong>讨论回顾</strong>：内容只留本机，相关讨论自动合并；<br>3. <strong>物理隐私边界</strong>：机械静音橙标 + 管理员零窥探隔离。',
                        '1. <strong>Sync Hub</strong>: Glanceable view of where spoken takeaways land;<br>2. <strong>Discussions</strong>: Local-only Mac timeline with auto-merged topics;<br>3. <strong>Hardware Privacy</strong>: Mechanical orange mute flag + zero Admin spying.'
                      )}
                    </div>
                  </div>
                </div>
                <div class="rc-composer ld-anim-3">
                  <span>${L('在 R1 Product Core 中继续讨论…', 'Continue in R1 Product Core…')}</span>
                  <span style="color:#B85233;font-weight:600;">${L('3 份项目知识已生效', '3 project docs active')}</span>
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
                  <span style="font-size:9.5px;color:#15803D;font-weight:600;">${L('刚刚更新 14:32 · 10:15⌒14:20', 'Updated 14:32 · 10:15⌒14:20')}</span>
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
          sceneTime: L('11:15 · 工位旁口头约下周对齐时间', '11:15 · Quick desk chat agreeing on a follow-up slot'),
          spokenHTML: L(
            '“行，今晚发报价给 Acme 的 Sarah，顺手再约个 <span class="ld-hl">下周二下午三点</span>，拉上 <span class="ld-hl-amber">Alex</span> 一起过一下本地部署方案。”',
            '“Sure, I’ll email Sarah the Acme quote tonight and hold <span class="ld-hl">Tuesday at 3 PM</span> with <span class="ld-hl-amber">Alex</span> to walk through local deployment.”'
          ),
          extracts: [
            L('先检查下周二已有日程，自动避开 14:00 冲突会议', 'Checks Tuesday availability and avoids the 14:00 conflict'),
            L('在 15:00 – 15:30 空档预占待确认日程', 'Holds an open tentative slot from 15:00 – 15:30'),
            L('自动填入参会人 Sarah 与 Alex，等你点击发送邀请', 'Pre-fills guests Sarah & Alex — waits for your click to send')
          ],
          relatedAssetId: 'asset-gmail-nudge',
          appMockHTML: `
            <div class="real-app-win real-gcal">
              <div class="raw-titlebar">
                ${dots}
                <span>Google Calendar — Primary Calendar</span>
                <span class="raw-sync-pill"><i></i>${L('已避开冲突并预占', 'Conflict-Free Hold')}</span>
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
                  <div class="rgc-busy-ev ld-anim-1"><strong>Product Weekly</strong><br>${L('14:00 – 14:50 · 已有会议', '14:00 – 14:50 · Busy')}</div>
                  <div class="rgc-new-ev ld-anim-2">
                    <strong>${L('Acme 本地部署复盘', 'Acme Local Setup Review')}</strong><br>${L('15:00 – 15:30 · 待确认', '15:00 – 15:30 · Tentative')}
                  </div>
                </div>
                <div class="rgc-day-col">
                  <div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div><div class="rgc-hour-cell"></div>
                </div>

                <div class="rgc-popover ld-anim-3">
                  <div style="display:flex;align-items:center;justify-content:space-between;">
                    <strong style="font-size:12px;color:#202124;">${L('Acme 本地部署复盘', 'Acme Local Setup Review')}</strong>
                    <span style="font-size:9.5px;color:#047857;font-weight:600;">via Rutta R1</span>
                  </div>
                  <div style="color:#5F6368;">${L('周二, 12 月 8 日 · 15:00 – 15:30', 'Tue, Dec 8 · 15:00 – 15:30')}</div>
                  <div style="color:#3C4043;">${L('参会人：Sarah (Acme)、Alex、Leo', 'Guests: Sarah (Acme), Alex, Leo')}</div>
                  <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:4px;border-top:0.5px solid #ECEFF1;">
                    <span style="padding:3px 9px;border-radius:6px;background:#1A73E8;color:#FFFFFF;font-weight:600;font-size:10px;">${L('确认并发送邀请', 'Confirm & Send Invite')}</span>
                  </div>
                </div>
              </div>
            </div>
          `
        };
      }

      return {
        sceneTime: L('11:15 · 工位旁 45 秒站立对话（试点方案跟进）', '11:15 · 45s stand-up chat about a customer pilot'),
        spokenHTML: L(
          '“行，今晚我把 <span class="ld-hl-amber">本地音频安全白皮书和 3 个月 Mac 软件试点方案</span> 发邮件给 Acme 的 <span class="ld-hl">Sarah</span>，顺便约下周二过一遍部署。”',
          '“I’ll send <span class="ld-hl">Sarah</span> at Acme our <span class="ld-hl-amber">local-audio security brief and 3-month Mac pilot plan</span> tonight and book Tuesday for a walkthrough.”'
        ),
        extracts: [
          L('匹配通讯录：sarah@acme-design.io', 'Matched contact: sarah@acme-design.io'),
          L('按原话填入本机安全隔离说明与试点范围', 'Fills exact local-security terms & pilot scope'),
          L('严格仅存 Gmail 草稿箱，绝不代发邮件', 'Saved strictly as a Gmail Draft — never auto-sent')
        ],
        relatedAssetId: 'asset-gmail-nudge',
        appMockHTML: `
          <div class="real-app-win real-gmail">
            <div class="raw-titlebar">
              ${dots}
              <span>${L('Gmail — Drafts（草稿箱）', 'Gmail — Drafts')}</span>
              <span class="raw-sync-pill"><i></i>${L('仅存草稿 · 绝不自动发信', 'Draft Only · Never Auto-Sent')}</span>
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
                  <div class="rg-cw-line"><span style="width:42px;">Subject</span><strong style="color:#202124;">Rutta Bar Local Security Brief & 3-Month Mac Pilot</strong></div>
                  <div class="rg-cw-body">
                    Hi Sarah,<br>
                    Following up on our chat — here is the local-audio brief for Acme:<br>
                    • <strong>Mac App Pilot</strong>: Start free with Mac built-in mic (raw audio stays 100% on-Mac)<br>
                    • <strong>R1 Hardware</strong>: Currently in design — your team is queued for early design pilots
                  </div>
                  <div class="rg-cw-foot">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span class="rg-send-pill">Send ▾</span>
                      <span style="font-size:10px;color:#5F6368;letter-spacing:3px;">B I U</span>
                    </div>
                    <span style="font-size:10px;color:#047857;font-weight:600;">${L('停在草稿箱，等你亲自核对发送', 'Waits in Drafts for your review')}</span>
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
      const pageName = isVoc
        ? L('用户原声库 VoC', 'Voice of Customer DB')
        : isTasks
          ? 'Tasks'
          : isWiki
            ? L('Wiki · 产品定位与决策', 'Wiki · Product Decisions')
            : 'Q4 Roadmap';

      const mainBodyHTML = isWiki ? `
        <div class="rn-page-title ld-anim-1"><span>${esc(pageName)}</span></div>
        <div style="font-size:11.5px;color:#787774;border-bottom:1px solid #EFEFED;padding-bottom:8px;">Northstar Product OS · Last synced via Rutta R1 · 14:32</div>
        <div style="font-size:11.5px;color:#5F5E5B;line-height:1.6;">
          <strong style="color:#37352F;display:block;margin-bottom:3px;">${L('历史背景', 'Background')}</strong>
          ${L('早期版本尝试将控制台设计为独立会议纪要工具，团队反馈打开成本高，更希望信息直接进入日常工作软件。', 'Earlier iterations treated the console as a separate meeting-notes app. The team wanted takeaways delivered directly into the tools they already use.')}
        </div>
        <div class="rn-wiki-callout ld-anim-2">
          <span class="rn-callout-ico" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#37352F" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2.5h5.6L13 5.9V13.5H4V2.5z"/><path d="M9.4 2.5V6H13"/><path d="M6.2 8.6h4.6M6.2 11h3.2"/></svg>
          </span>
          <div class="rn-callout-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="color:#37352F;font-size:12px;">${L('2026-12-03 拍板结论 · 定位升级', '2026-12-03 Decision · Lightweight Background Sync')}</strong>
              <span class="rn-prop-pill rn-pill-green">Rutta R1 · 14:20</span>
            </div>
            <div style="color:#37352F;">${L('R1 后台明确保持轻量化：原始录音只留本机，聊完自动把结论同步进 Claude / Notion / Gmail / HubSpot。', 'Keep R1 quiet and lightweight: raw audio stays local on Mac while takeaways auto-sync to Claude, Notion, Gmail, and HubSpot.')}</div>
            <div style="font-size:10.5px;color:#787774;display:inline-flex;align-items:center;gap:5px;">
              <span>${L('溯源锚点 · 10:15 灵感片段 + 14:20 桌边对齐（Maya Lin, Leo Park）', 'Source · 10:15 Spark + 14:20 Desk Sync (Maya Lin, Leo Park)')}</span>
            </div>
          </div>
        </div>
        <div class="rn-toast ld-anim-3"><i style="width:6px;height:6px;border-radius:50%;background:#34C759;display:inline-block;"></i>${L('已追加结论卡片至 Wiki 文档', 'Appended decision block to Wiki')}</div>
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
              <td style="color:#787774;">${L('Mac 本地声纹 0.86 门禁压测', 'Local Mac voiceprint 0.86 gate stress test')}</td>
              <td style="color:#787774;">Nov 28</td>
              <td><span class="rn-prop-pill rn-pill-blue">Done</span></td>
              <td style="color:#787774;">Sam</td>
            </tr>
            <tr>
              <td style="color:#787774;">${L('USB-C 合盖低功耗待机验证', 'USB-C lid-closed standby validation')}</td>
              <td style="color:#787774;">Dec 1</td>
              <td><span class="rn-prop-pill rn-pill-blue">Done</span></td>
              <td style="color:#787774;">Leo</td>
            </tr>
            <tr class="rn-row-live ld-anim-3">
              <td><strong>${isVoc
                ? L('Acme：IT 顾虑云端录音外泄，要求原声留本机', 'Acme: InfoSec requires 100% local Mac audio')
                : isTasks
                  ? L('补齐 4 色 R1 官方 3D 机身实图', 'Add official 4-finish 3D R1 renders')
                  : 'R1 Firmware Launch'}</strong></td>
              <td>${isVoc ? '<span class="rn-prop-pill rn-pill-red">P0 High</span>' : isTasks ? '<strong>Dec 5</strong>' : '<s style="color:#9B9A97;">Dec 3</s> → <span class="rn-prop-pill rn-pill-green">Dec 10</span>'}</td>
              <td><span class="rn-prop-pill ${isVoc ? 'rn-pill-amber' : isTasks ? 'rn-pill-amber' : 'rn-pill-green'}">${isVoc ? 'In Triage' : isTasks ? 'To Do' : 'Rescheduled'}</span></td>
              <td><strong>${isVoc ? 'Maya' : isTasks ? 'Leo' : 'Maya, Leo'}</strong></td>
            </tr>
          </tbody>
        </table>
        <div class="rn-toast ld-anim-3">
          ${isTasks
            ? L('Rutta R1 已在 Tasks 待办库新建 1 条任务', 'Rutta R1 created 1 new task in Tasks')
            : isVoc
              ? L('Rutta R1 已写入用户原声库 VoC · 标定 P0', 'Rutta R1 logged P0 entry in Voice of Customer DB')
              : L('Rutta R1 已原地更新原排期日期（0 重复行）', 'Rutta R1 updated existing row in place (0 duplicates)')}
        </div>
      `;

      return {
        sceneTime: isTasks
          ? L('14:20 · 桌边产品评审分工', '14:20 · Desk product review action items')
          : isWiki
            ? L('14:20 · 定位讨论拍板结论', '14:20 · Product positioning alignment')
            : L('昨天 16:40 · 白板前 2 分钟口头改期', 'Yesterday 16:40 · 2-minute whiteboard date change'),
        spokenHTML: isTasks
          ? L('“这周把 <span class="ld-hl">4 色阳极铝 R1 官方 3D 实图</span> 补齐到控制台，<span class="ld-hl-amber">Leo 负责</span>，<span class="ld-hl">周五前</span> 落库。”', '“Let’s add the <span class="ld-hl">4-finish R1 3D renders</span> to the console this week — <span class="ld-hl-amber">Leo owns it</span>, due <span class="ld-hl">Friday</span>.”')
          : isWiki
            ? L('“R1 后台保持轻量，<span class="ld-hl">平时不用打开，聊完自动同步到常用工具</span>，结论直接记进团队 Wiki。”', '“Keep R1 lightweight — <span class="ld-hl">stay invisible and auto-sync to our daily apps</span>. Log this decision in the team Wiki.”')
            : L('“等硬件小批压测结果吧，<span class="ld-hl">R1 Firmware Launch</span> 上线从 <span class="ld-hl-amber">12 月 3 号顺延到 12 月 10 号</span>，直接改原排期表，不要新建重复任务。”', '“Let’s wait on the pilot stress test — push <span class="ld-hl">R1 Firmware Launch</span> from <span class="ld-hl-amber">Dec 3 to Dec 10</span> right in the existing roadmap row.”'),
        extracts: isTasks
          ? [L('自动在 Tasks 待办库新建任务行', 'Creates a structured row in Tasks'), L('自动填好负责人（Leo）与截止日（Dec 5）', 'Sets Assignee (Leo) and Due Date (Dec 5)'), L('不触碰未授权的个人页面', 'Never touches private Notion pages')]
          : isWiki
            ? [L('向团队决策文档追加结构化结论块', 'Appends a structured decision callout'), L('自动附带 24h 时间轴原声溯源', 'Links back to the local 24h timeline source'), L('权限边界：绝不删除任何历史内容', 'Append-only: never deletes past records')]
            : [L('先检索原项目行：R1 Firmware Launch', 'Matches existing row: R1 Firmware Launch'), L('原地更新上线日期：Dec 3 → Dec 10', 'Updates target date in place: Dec 3 → Dec 10'), L('绝不新建重复的垃圾待办项', 'Zero duplicate rows created')],
        relatedAssetId: isTasks || isWiki ? 'asset-claude-pos' : 'asset-notion-shift',
        appMockHTML: `
          <div class="real-app-win real-notion">
            <div class="raw-titlebar">
              ${dots}
              <span>Notion — Northstar / ${esc(pageName)}</span>
              <span class="raw-sync-pill"><i></i>${L('已按表头同步', 'Schema-Matched')}</span>
            </div>
            <div class="rn-shell">
              <aside class="rn-sidebar">
                <div class="rn-ws"><span class="rn-ws-badge">N</span><span>Northstar</span></div>
                <div class="rn-nav-item">Search</div>
                <div class="rn-nav-item">Inbox</div>
                <div class="rn-nav-sec">Teamspaces</div>
                <div class="rn-nav-item ${isTasks ? 'is-active' : ''}">Tasks</div>
                <div class="rn-nav-item ${!isTasks && !isWiki && !isVoc ? 'is-active' : ''}">Q4 Roadmap</div>
                <div class="rn-nav-item ${isWiki ? 'is-active' : ''}">${L('Wiki · 产品决策', 'Wiki · Decisions')}</div>
                <div class="rn-nav-item ${isVoc ? 'is-active' : ''}">${L('用户原声库 VoC', 'Customer VoC')}</div>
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
        sceneTime: isDeals
          ? L('15:04 · 挂断 Acme 客户电话后 3 分钟桌边复盘', '15:04 · 3-minute post-call debrief after Acme Zoom')
          : L('昨天 16:40 · 办公室白板前 2 分钟口头改期', 'Yesterday 16:40 · 2-minute whiteboard date change'),
        spokenHTML: isDeals
          ? L('“刚电话里客户没直说，其实 Acme 根本不是嫌贵，真正卡点是 <span class="ld-hl-amber">IT 安全部怕云端录音外泄</span>。今晚先发 <span class="ld-hl">本地安全白皮书</span>，让作战频道里大家都同步一下。”', '“Acme isn’t worried about pricing — their real blocker is <span class="ld-hl-amber">InfoSec banning cloud recordings</span>. Send the <span class="ld-hl">local security whitepaper</span> tonight and update the deals channel.”')
          : L('“等硬件小批压测结果吧，<span class="ld-hl">Q4 上线从 12 月 3 号顺延到 12 月 10 号</span>，别忘了顺手在 <span class="ld-hl-amber">#product</span> 告诉远程的 Chloe，免得大家信息差。”', '“Wait for the pilot batch test — push <span class="ld-hl">Q4 launch from Dec 3 to Dec 10</span> and post a quick note in <span class="ld-hl-amber">#product</span> so Chloe stays in the loop.”'),
        extracts: isDeals
          ? [L('即时同步至 Slack #deals-war-room 商机频道', 'Posts a 3-line summary to #deals-war-room'), L('只发 3 行核心卡点与支援动作，不刷屏', 'Zero noise — key blocker & next step only'), L('自动附带 HubSpot 商机卡片链接', 'Links directly to the HubSpot Deal record')]
          : [L('办公室口头改期自动通知远程同事', 'Keeps remote teammates aligned on desk decisions'), L('发送至 #product 公开频道，绝不 @channel 打扰', 'Posts quietly to #product without @channel pings'), L('附带 Notion Q4 排期表联动链接', 'Includes a direct link to Notion Q4 Roadmap')],
        relatedAssetId: isDeals ? 'asset-hubspot-debrief' : 'asset-notion-shift',
        appMockHTML: `
          <div class="real-app-win real-slack">
            <div class="raw-titlebar">
              ${dots}
              <span>Slack — Northstar / ${isDeals ? '#deals-war-room' : '#product'}</span>
              <span style="font-size:10px;color:#6EE7B7;font-weight:600;">${L('已同步 · 不 @channel', 'Synced · No @channel')}</span>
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
                      <div style="color:#374151;margin-top:2px;">${isDeals
                        ? L('刚跟 Acme 约完 Zoom，等你们复盘完说一声卡点是什么～', 'Just saw the Acme Zoom wrap up — let me know what the real blocker was!')
                        : L('远程在家写发布推文，Q4 上线还是 12 月 3 号不变吧？', 'Drafting the launch post remotely — are we still targeting Dec 3 for Q4?')}</div>
                    </div>
                  </div>
                  <div class="rsl-msg ld-anim-2">
                    ${renderToolMark('slack', 'md')}
                    <div style="min-width:0;flex:1;">
                      <div><strong>Rutta R1</strong> <span style="font-size:9.5px;padding:1px 5px;border-radius:4px;background:#EEF2F6;color:#475569;font-weight:600;">APP</span> <span style="font-size:10px;color:#6B7280;">${isDeals ? '15:08' : '16:42'}</span></div>
                      <div class="rsl-card" style="${isDeals ? 'border-left-color:#FF7A59;' : ''}">
                        <strong style="display:block;margin-bottom:2px;">${isDeals
                          ? L('Acme Corp 商机卡点更新（10× R1）', 'Acme Corp Deal Blocker Update (10× R1)')
                          : L('办公室白板改期同步：R1 Firmware Launch', 'Whiteboard Schedule Update: R1 Firmware Launch')}</strong>
                        ${isDeals
                          ? L('• <strong>真实顾虑</strong>：并非价格问题，IT 要求原声 100% 留存本机 Mac<br>• <strong>下一步</strong>：今晚发本地安全白皮书，周四 15m 演示 · <span style="color:#1164A3;">查看 HubSpot ↗</span>',
                              '• <strong>Real Blocker</strong>: Not price — InfoSec requires 100% local Mac audio<br>• <strong>Next Step</strong>: Send security whitepaper tonight, Thu 15m demo · <span style="color:#1164A3;">View HubSpot ↗</span>')
                          : L('• <strong>上线日期变更</strong>：12 月 3 日 → <strong>12 月 10 日</strong>（等硬件小批压测）<br>• <strong>已联动更新</strong>：Notion Q4 排期表 & Linear RUT-48 · <span style="color:#1164A3;">查看 Notion ↗</span>',
                              '• <strong>Launch Date</strong>: Dec 3 → <strong>Dec 10</strong> (pending pilot batch test)<br>• <strong>Synced</strong>: Notion Q4 Roadmap & Linear RUT-48 · <span style="color:#1164A3;">View Notion ↗</span>')}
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
        sceneTime: L('15:04 · 挂断 Acme 客户 Zoom 后 3 分钟桌边真话复盘', '15:04 · 3-minute candid desk debrief after Acme Zoom'),
        spokenHTML: L(
          '“刚电话里客户没直说，其实 Acme 真正卡点是 <span class="ld-hl-amber">IT 安全部担忧云端录音外泄</span>。我们 <span class="ld-hl">今晚发本地安全白皮书，周四再演示 15 分钟</span>。”',
          '“What Acme didn’t say on Zoom is their real blocker: <span class="ld-hl-amber">InfoSec bans cloud audio uploads</span>. Let’s <span class="ld-hl">send the local security brief tonight and book a 15m demo Thursday</span>.”'
        ),
        extracts: focusNext
          ? [L('精准识别下一步推进动作并刷新 Next Step 字段', 'Extracts the agreed follow-up and updates Next Step'), L('商机金额严格只读锁定，绝不改动', 'Deal Amount stays strictly read-only'), L('省去销售会后手动翻 CRM 填字段', 'Zero manual CRM data entry after calls')]
          : [L('Zoom 挂断后，24h R1 自动接住桌边真实复盘', '24h R1 catches candid post-call insights right after Zoom ends'), L('按客户名自动匹配商机：Acme Corp 试点', 'Matches existing Deal: Acme Corp Pilot'), L('直接写入 Notes 时间线备注，不遗漏真实卡点', 'Logs blocker directly into Deal Notes')],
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
                  <small>${L('AMOUNT (只读保护)', 'AMOUNT (READ-ONLY)')}</small>
                  <strong>${L('只读锁定 · 绝不改动', 'Read-only · Locked')}</strong>
                </div>
                <div class="rh-prop is-updated ld-anim-2">
                  <small style="color:#047857;">${L('NEXT STEP · 已更新', 'NEXT STEP · UPDATED')}</small>
                  ${focusNext ? `<span style="font-size:10px;color:#6B7280;text-decoration:line-through;">${L('等待客户回复试点方案', 'Awaiting reply on pilot scope')}</span>` : ''}
                  <strong style="color:#065F46;line-height:1.45;">${L('今晚发本地安全架构白皮书，周四 15m 技术验证', 'Send local security whitepaper tonight; 15m tech demo Thu')}</strong>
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
                  <div>${L('<strong>真实卡点：</strong>并非价格顾虑，IT InfoSec 要求原始录音 100% 留存本机 Mac，禁止上传云端。', '<strong>Real Blocker:</strong> Not pricing — InfoSec requires 100% local Mac audio with zero cloud uploads.')}</div>
                  <div style="margin-top:4px;">${L('<strong>推进动作：</strong>Sam 今晚发出本地存储白皮书，预约周四 15m 实机演示。', '<strong>Next Step:</strong> Sam sends local security whitepaper tonight and books Thu 15m live demo.')}</div>
                </div>
                <div style="padding:9px 11px;border-radius:8px;background:#FFFFFF;box-shadow:inset 0 0 0 0.5px #CBD6E2;font-size:11px;color:#516F90;line-height:1.5;" class="ld-anim-3">
                  <strong style="color:#33475B;display:block;margin-bottom:2px;">${L('上一条记录 · Today 14:30', 'Previous Activity · Today 14:30')}</strong>
                  ${L('Zoom 通话结束（客户口头表示需要内部再评估一下，未提及核心顾虑）。', 'Zoom call ended (customer said they needed internal review without naming the blocker).')}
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
        sceneTime: L('09:42 · 独自在工位对着 Mac 随口自言自语', '09:42 · Solo thought spoken aloud at your desk'),
        spokenHTML: L(
          '“对了，<span class="ld-hl-amber">今天下午五点前</span> 一定记得把 <span class="ld-hl">rutta.io 域名续费了</span>；另外 <span class="ld-hl">弱网重传退避间隔改 15 秒</span> 应该能省电 20%，先记下来。”',
          '“Remind me before <span class="ld-hl-amber">5 PM today</span> to <span class="ld-hl">renew rutta.io</span>; also note that bumping <span class="ld-hl">retry backoff to 15s</span> should cut standby power by 20%.”'
        ),
        extracts: [
          L('100% 在本机 Mac 本地拆分（0 ms · 零云端）', '100% local on-Mac routing (0 ms · zero cloud)'),
          L('带时间动作 → macOS Reminders 定时提醒', 'Timed action → macOS Reminders with 17:00 alert'),
          L('技术灵感 → Apple Notes 24h 灵感箱', 'Technical spark → private Apple Notes inbox')
        ],
        relatedAssetId: 'asset-private-solo',
        appMockHTML: `
          <div class="real-app-win real-apple">
            <div class="raw-titlebar">
              ${dots}
              <span>${L('macOS 原生联动 · Reminders & Notes', 'Native macOS · Reminders & Notes')}</span>
              <span class="raw-sync-pill"><i></i>${L('0 ms 仅本机', '0 ms Local Only')}</span>
            </div>
            <div class="ra-split">
              <div class="ra-win ld-anim-1" style="${!focusNotes ? 'box-shadow:0 6px 20px rgba(255,149,0,0.16), inset 0 0 0 1px rgba(255,149,0,0.45);' : 'opacity:0.78;'}">
                <div class="ra-win-top"><span>Reminders</span><span style="color:#FF9500;">${L('今日行动', 'Today')}</span></div>
                <div class="ra-rem-tiles">
                  <div class="ra-rem-tile"><span>${L('今天', 'Today')}</span><strong>1</strong></div>
                  <div class="ra-rem-tile"><span>${L('计划', 'Scheduled')}</span><strong>3</strong></div>
                </div>
                <div class="ra-rem-body">
                  <div style="font-size:15px;font-weight:720;color:#FF9500;">${L('今日行动', 'Today')}</div>
                  <div class="ra-rem-item ld-anim-2">
                    <span class="ra-radio"></span>
                    <div>
                      <strong style="display:block;font-size:12px;color:#1C1C1E;">${L('续费 rutta.io 域名', 'Renew rutta.io domain')}</strong>
                      <span style="font-size:10.5px;color:#FF3B30;font-weight:600;">${L('今天 17:00 · 定时提醒', 'Today 17:00 · Alert')}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="ra-win ld-anim-2" style="${focusNotes ? 'box-shadow:0 6px 20px rgba(234,179,8,0.20), inset 0 0 0 1px rgba(234,179,8,0.55);' : 'opacity:0.78;'}">
                <div class="ra-win-top"><span>Notes</span><span style="color:#B45309;">${L('24h 灵感箱', '24h Spark Inbox')}</span></div>
                <div class="ra-note-canvas">
                  <div style="font-size:10px;color:#A1A1AA;text-align:center;">${L('今天 09:42 · via Rutta R1', 'Today 09:42 · via Rutta R1')}</div>
                  <strong style="font-size:13px;color:#1C1C1E;">${L('弱网固件省电优化', 'Firmware Standby Power Idea')}</strong>
                  <div style="font-size:11.5px;line-height:1.6;color:#3F3A2D;" class="ld-anim-3">
                    ${L('将弱网重传退避间隔调整为 <strong>15 秒</strong>，预计合盖待机功耗可再降低约 <strong>20%</strong>。', 'Raise weak-network retry backoff to <strong>15s</strong> — should cut lid-closed standby draw by ~<strong>20%</strong>.')}
                  </div>
                  <div style="margin-top:auto;padding-top:8px;border-top:0.5px solid #F3E8C8;font-size:10px;color:#047857;display:flex;align-items:center;gap:4px;">
                    ${ICONS.lock}<span>${L('仅存本机 · 管理员与团队不可见', 'Local Mac only · Invisible to Admins & team')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `
      };
    }

    // Codex & Linear Full Chrome
    const focusLinear = rtId === 'rt-linear-sync';
    return {
      sceneTime: L('周一 16:20 · 工位旁讨论双孔键盘声抑噪验证结果', 'Mon 16:20 · Desk engineering review on acoustic suppression'),
      spokenHTML: L(
        '“<span class="ld-hl">15.7mm 双孔基线</span> 的键盘声门禁阈值调到 <span class="ld-hl">0.86</span> 后误触发已归零，<span class="ld-hl-amber">Linear R1-108</span> 可以直接结单，参数同步给 Codex 写下一版固件。”',
        '“With the <span class="ld-hl">15.7mm dual-mic baseline</span> gate set to <span class="ld-hl">0.86</span>, false triggers dropped to zero — close <span class="ld-hl-amber">Linear R1-108</span> and sync the params to Codex.”'
      ),
      extracts: [
        L('在 Codex 写代码时直接引用 @rutta-r1 评审结论与否决原因', 'Cite @rutta-r1 decisions & rationale inside Codex'),
        L('自动匹配并将 Linear R1-108 状态改为 Done', 'Auto-transitions Linear R1-108 to Done'),
        L('严格不读取或上传任何本地源代码仓库', 'Never reads or uploads local source repositories')
      ],
      relatedAssetId: 'asset-acoustics',
      appMockHTML: `
        <div class="real-app-win real-cursor">
          <div class="raw-titlebar">
            ${dots}
            <span>Codex + Linear Sprint R1</span>
            <span style="font-size:10px;color:#7EF2FC;font-family:var(--mono);">12 ms local MCP</span>
          </div>
          <div class="rcu-stack">
            <div class="rcu-ide-pane ld-anim-1" style="${!focusLinear ? 'border-color:rgba(103,223,233,0.55);' : 'opacity:0.75;'}">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:11px;font-weight:620;color:#F8FAFC;">Codex · Local MCP</span>
                <span class="rcu-mcp-tag">${L('@rutta-r1 · 16:20 声学评审结论', '@rutta-r1 · 16:20 Acoustic Review')}</span>
              </div>
              <div class="rcu-code ld-anim-2">
                <span style="color:#64748B;">${L('// 引用自本机 R1 评审摘要（零源码上传 · 否决 0.78）', '// Pulled from local R1 summary (0 code uploaded · rejected 0.78)')}</span><br>
                const DUAL_MIC_BASELINE_MM = <span style="color:#7EF2FC;">15.7</span>;<br>
                const KEYBOARD_GATE_THRESHOLD = <span style="color:#6EE7B7;">0.86</span>; <span style="color:#64748B;">${L('// 误触发 0%', '// 0% false trigger')}</span>
              </div>
            </div>
            <div class="rcu-linear-pane ld-anim-2" style="${focusLinear ? 'border-color:rgba(129,140,248,0.8);box-shadow:0 0 20px rgba(94,106,210,0.24);' : 'opacity:0.75;'}">
              <div style="display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#A5B4FC;">
                <span>Northstar / Sprint R1 / <strong>R1-108</strong></span>
                <span>Updated via Rutta R1</span>
              </div>
              <div class="rcu-lin-row ld-anim-3">
                <div>
                  <strong style="font-size:12px;color:#FFFFFF;">${L('R1-108 · 双孔键盘声抑制阈值调优', 'R1-108 · Tune dual-mic keyboard gate threshold')}</strong>
                  <div style="font-size:10.5px;color:#94A3B8;margin-top:2px;">${L('已附 16:20 实测数据摘要：阈值 0.86 误触发率 0%', 'Attached 16:20 benchmark: 0.86 threshold = 0% false triggers')}</div>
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

    const routeFeature = route ? pick(route.feature || route.name) : '';
    const selfNamed = /^(Gmail|Google Calendar|Reminders|Notes|Codex|Linear|#)/.test(routeFeature);
    const iconId = route?.id === 'rt-gcal-hold' ? 'gcal' : route?.id === 'rt-linear-sync' ? 'linear' : appId;
    $('#pbp-app-icon').innerHTML = renderToolMark(iconId, 'lg');
    $('#pbp-title').textContent = routeFeature ? (selfNamed ? routeFeature : `${displayName} · ${routeFeature}`) : displayName;
    $('#pbp-sub').textContent = spec.sceneTime;

    const tabsEl = $('#pbp-route-tabs');
    if (tabsEl) {
      if (routes.length > 1) {
        tabsEl.hidden = false;
        tabsEl.innerHTML = routes.map((r) => `
          <button type="button" class="ld-route-tab ${r.id === route?.id ? 'is-active' : ''}" data-switch-demo-rt="${r.id}">${esc(pick(r.feature || r.name))}</button>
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
    const step1Txt = isRecallMode ? L('任意新对话随口提问', 'Ask in any new chat') : L('R1 现场语音捕获', 'R1 captures spoken context');
    const step2Txt = isRecallMode ? L('12 ms 检索本机原话', '12 ms local quote lookup') : L('语义解析与字段映射', 'Structured field mapping');
    const step3Txt = isRecallMode ? L('Claude 结合原话作答', 'Claude replies with citations') : L(`实时写入 ${route?.id === 'rt-gcal-hold' ? 'Google Calendar' : displayName}`, `Synced to ${route?.id === 'rt-gcal-hold' ? 'Google Calendar' : displayName}`);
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
          <div class="ld-r1-pill"><span class="led-dot is-ready"></span><span>${isRecallMode ? L('本机讨论回顾 · 实时检索', 'Local Timeline · Live Lookup') : L('Rutta Bar R1 · 实时记录', 'Rutta Bar R1 · Live Capture')}</span></div>
          <div class="ld-wave" aria-hidden="true">
            ${waveDelays.map((d) => `<span style="animation-delay:${d}s;"></span>`).join('')}
          </div>
          <div style="font-size:10.5px;color:rgba(255,255,255,0.52);letter-spacing:0.02em;">${isRecallMode ? L('如何与项目知识库互补', 'How it pairs with Projects') : L('工作现场原话', 'Spoken at the desk')}</div>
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
    const trustTxt = conn?.trustBrief ? pick(conn.trustBrief) : L('最小权限安全运行', 'Least-privilege access');
    $('#pbp-actions').innerHTML = `
      <div style="display:flex;align-items:center;gap:6px;margin-right:auto;font-size:12px;color:${isConn ? '#1B7F37' : '#B25E00'};">
        ${isConn ? ICONS.shield : ICONS.lock}
        <span>${isConn
          ? L(`${esc(displayName)} 已连接 · ${esc(trustTxt)}`, `${esc(displayName)} Connected · ${esc(trustTxt)}`)
          : hwBlockedPreview
            ? L('仅声纹参与：管理员配发个人 R1 后即可开启本机写入', 'Voice-only member: requires a personal R1 for local writes')
            : isTeamApp(appId) && !isAdmin()
              ? L('该团队共享工具已由管理员暂停', 'This team app is currently paused by an Admin')
              : L(`需先连接 ${esc(displayName)}，连好后自动解锁全部工作流`, `Connect ${esc(displayName)} to unlock automatic sync`)}</span>
      </div>
      ${relatedAsset ? `<button type="button" class="btn btn-default" id="btn-pbp-real-record">${L('查看 24h 时间轴原声 →', 'View on Timeline →')}</button>` : ''}
      ${isConn
        ? `<button type="button" class="btn btn-primary" id="btn-pbp-toggle-enable">${route?.enabled ? L('已完成预览', 'Done') : L('立即开启此工作流', 'Enable This Sync')}</button>`
        : canAuthPreview
          ? `<button type="button" class="btn btn-primary" id="btn-pbp-connect-unlock">${L(`连接 ${esc(appId === 'gmail' ? 'Gmail & 日历' : displayName)} 并启用`, `Connect ${esc(displayName)}`)}</button>`
          : `<button type="button" class="btn btn-default" id="btn-pbp-toggle-enable">${L('关闭预览', 'Close')}</button>`}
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
        showToast(L(`已开启「${pick(route.feature || route.name)}」`, `Enabled “${pick(route.feature || route.name)}”`));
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
      showToast(L(`已连接 ${displayName}，内置工作流已解锁`, `Connected ${displayName} — auto-sync unlocked`));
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
      state.activeTab = 'today';
      renderAll();
      showToast(state.lang === 'zh'
        ? '已进入纯本机录音模式：原声仅保存在你的 Mac，随时可导出或连接 App'
        : 'Local-only mode active — captures stay on your Mac; export or connect apps anytime');
      return;
    }

    saveStateToProfile();
    state.activeTab = 'today';
    renderAll();
    showToast(state.lang === 'zh'
      ? '首次配置完成！随时按 ⌘⇧Space 快速口述，或让 Rutta 在后台静默记录'
      : 'Setup complete! Press ⌘⇧Space for quick prompts or let Rutta capture quietly');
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
    if (stepPill) stepPill.textContent = L(`第 ${step} / 3 步`, `Step ${step} of 3`);

    const stepper = $('#ob-stepper');
    if (stepper) {
      const stepsMeta = [
        { n: 1, label: L('录 3 秒声纹', '3s Voiceprint'), done: step > 1 || state.obVoiceState === 'done' },
        { n: 2, label: L('看 R1 怎么干活', 'See R1 Work'), done: step > 2 || Boolean(state.obDemoPlayed) },
        { n: 3, label: L('选要送去的 App', 'Choose Apps'), done: false }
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
          <h2 id="ob-heading">${L('欢迎使用 Rutta Bar · 先确认音频输入与隐私底线', 'Welcome to Rutta Bar · Audio & Privacy First')}</h2>
          <p>${L('零截屏、原声只留本机 Mac、绝不抢占你的蓝牙耳机麦克风。先选好输入源，再录 3 秒声纹过滤旁人杂音：', 'Zero screenshots, raw audio stays on your Mac, and your Bluetooth headphones never drop to mono:')}</p>
        </div>

        <div class="ob-s1-grid">
          <div class="ob-hw-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:rgba(255,255,255,0.88);">
                <span class="led-dot is-ready"></span>
                <span>${state.micInputMode === 'mac' ? L('Mac 内置麦克风（免硬件）', 'Mac Built-in Mic (No Hardware)') : L(`已连接 ${finishLabel(dev?.finish || 'starlight')} R1`, `${finishLabel(dev?.finish || 'starlight')} R1 Ready`)}</span>
              </span>
              <div style="display:inline-flex;gap:4px;">
                <button type="button" class="ob-mic-pill ${state.micInputMode === 'mac' ? 'is-on' : ''}" data-ob-mic="mac">Mac</button>
                <button type="button" class="ob-mic-pill ${state.micInputMode !== 'mac' ? 'is-on' : ''}" data-ob-mic="r1">R1</button>
              </div>
            </div>
            <div class="ob-hw-visual">
              <img src="${heroFinishPhoto(dev?.finish || 'starlight')}" alt="Rutta Bar R1">
            </div>
            <div class="ob-hw-facts">
              <div class="ob-hw-fact">${ICONS.headphones}<span>${L('蓝牙耳机立体声锁定 (A2DP)：听歌说话两不误', 'Bluetooth Stereo Locked (A2DP): never drops to mono')}</span></div>
              <div class="ob-hw-fact">${ICONS.shield}<span>${L('绝不截屏 · 原声留本机 Mac · 绝不训练模型', 'Zero screenshots · Raw audio stays on Mac · Never trains AI')}</span></div>
              <div class="ob-hw-fact">${ICONS.lock}<span>${L('支持快速口述 (⌘⇧Space) 与长会话录制，随时导出 .md', 'Supports quick prompts + long sessions, free .md export')}</span></div>
            </div>
          </div>

          <div class="ob-voice-card ${vState === 'sampling' ? 'is-sampling' : vState === 'done' ? 'is-done' : ''}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-size:14px;color:var(--ink);">${L('自然朗读下面这句话（约 3 秒）', 'Read this sentence naturally (~3 seconds)')}</strong>
              <span class="tag ${vState === 'done' ? 'tag-green' : vState === 'sampling' ? 'tag-teal' : 'tag-neutral'}" style="height:22px;font-size:11px;">
                ${vState === 'done' ? L('✓ 已记住你的声纹', '✓ Voiceprint Saved') : vState === 'sampling' ? L('正在采集声纹…', 'Listening…') : L('待录入', 'Ready')}
              </span>
            </div>

            <div class="ob-quote-box">
              ${L(`“你好 Rutta，我是 ${esc(me.name)}。平时讨论时帮我记下重点并同步到常用 App，随时可以一键静音。”`, `“Hey Rutta, I’m ${esc(me.name)}. Capture my work takeaways into my daily apps, and pause whenever I flip the mute switch.”`)}
            </div>

            <div class="ob-wave" aria-hidden="true">
              ${waveHeights.map((h, i) => `<span style="${vState === 'done' ? `height:${h}px;` : vState === 'sampling' ? `animation-delay:${waveDelays[i]}s;` : ''}"></span>`).join('')}
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;flex-wrap:wrap;">
              <button type="button" class="btn ${vState === 'done' ? 'btn-default' : 'btn-primary'}" id="btn-ob-voice-sample" ${vState === 'sampling' ? 'disabled' : ''}>
                ${vState === 'sampling' ? L('正在采集 3 秒声纹…', 'Capturing 3s sample…') : vState === 'done' ? L('重新校准声纹', 'Recalibrate') : L('点击试录 3 秒声纹', 'Record 3s Voiceprint')}
              </button>
              <span style="font-size:11.5px;color:${vState === 'done' ? '#15803D' : 'var(--label-3)'};font-weight:${vState === 'done' ? '600' : '400'};">
                ${vState === 'done' ? L('声纹特征已加密存在你的 Mac 本地', 'Encrypted locally on your Mac') : L('不存云端，仅用于区分你与旁人声音', 'Stored locally only — never sent to the cloud')}
              </span>
            </div>
          </div>
        </div>
      `;

      footer.innerHTML = `
        <span style="font-size:11.5px;color:var(--label-3);">${L('随时可在侧边栏「音频与隐私」里重新校准或切换输入源', 'Switch mics or recalibrate anytime in Audio & Privacy')}</span>
        <button type="button" class="btn btn-primary" id="btn-ob-next-1">
          ${vState === 'done' ? L('下一步：10 秒看 R1 怎么干活 →', 'Next: See R1 in Action →') : L('稍后再录，先看 R1 怎么干活 →', 'Skip for Now, See R1 Work →')}
        </button>
      `;

      $$('[data-ob-mic]', body).forEach((b) => b.addEventListener('click', () => {
        state.micInputMode = b.dataset.obMic;
        renderOnboarding();
      }));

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
          pillLabel: L('Notion · 口头改期', 'Notion · Roadmap Shift'),
          scene: L('模拟场景 · 办公室白板前随口改期', 'Scenario · Whiteboard date change'),
          spoken: L('“等硬件小批压测结果吧，R1 Firmware Launch 上线从 12 月 3 号顺延到 12 月 10 号，直接改原排期表就行。”', '“Let’s wait on the pilot batch test — push R1 Firmware Launch from Dec 3 to Dec 10 directly in our roadmap table.”'),
          destTitle: L('Q4 Roadmap · 已原地更新原项目行', 'Q4 Roadmap · Updated existing row in place'),
          rows: [
            { k: L('匹配原行', 'Matched Row'), v: L('R1 Firmware Launch（0 重复新建）', 'R1 Firmware Launch (0 duplicates)') },
            { k: L('上线日期', 'Launch Date'), v: L('12 月 3 日 → 12 月 10 日', 'Dec 3 → Dec 10') },
            { k: L('状态标签', 'Status'), v: L('Rescheduled · 已附原声出处', 'Rescheduled · Linked to local clip') }
          ],
          safety: L('绝不新建重复待办，也不会触碰未授权的个人页面', 'Never creates duplicate tasks or touches private pages')
        },
        gmail: {
          appId: 'gmail',
          appName: L('Gmail & 日历', 'Gmail & Calendar'),
          routeId: 'rt-gmail-draft',
          pillLabel: L('Gmail · 试点草稿', 'Gmail · Follow-up Draft'),
          scene: L('模拟场景 · 工位旁口头答应发资料', 'Scenario · Verbal promise at your desk'),
          spoken: L('“行，今晚我把本地安全说明和 3 个月 Mac 试点方案发邮件给 Acme 的 Sarah，顺手约下周二对齐。”', '“I’ll send Sarah at Acme our local-audio brief and 3-month Mac pilot plan tonight and hold Tuesday on our calendar.”'),
          destTitle: L('Gmail 草稿箱 + Google Calendar 预占', 'Gmail Draft + Google Calendar Hold'),
          rows: [
            { k: L('草稿收件人', 'Recipient'), v: 'Sarah Chen <sarah@acme-design.io>' },
            { k: L('试点方案', 'Pilot Plan'), v: L('Mac 软件免费试点 · 原声 100% 留本机', 'Mac app pilot · 100% local Mac audio') },
            { k: L('日历预占', 'Calendar'), v: L('下周二 16:00 – 16:30（已避开冲突）', 'Tue 16:00 – 16:30 (Conflict cleared)') }
          ],
          safety: L('仅停留在草稿箱等你亲自核对点击发送，绝不代发邮件', 'Saved strictly in Drafts for your review — never auto-sent')
        },
        claude: {
          appId: 'claude',
          appName: 'Claude',
          routeId: 'rt-claude-project',
          pillLabel: L('Claude · 项目续聊', 'Claude · Project Sync'),
          scene: L('模拟场景 · 上午灵感 + 下午桌边对齐', 'Scenario · Morning spark + afternoon sync'),
          spoken: L('“我觉得 R1 后台不该做成重型会议软件，平时不用打开，聊完直接同步进我的 Claude，我回去就能接着写方案。”', '“R1 shouldn’t feel like heavy meeting software — keep it invisible and sync conclusions straight into Claude so I can keep writing.”'),
          destTitle: L('Projects · R1 Product Core 知识库', 'Projects · R1 Product Core Knowledge'),
          rows: [
            { k: L('自动合并', 'Auto-Merged'), v: L('已合并 10:15 想法与 14:20 讨论结论', 'Combined 10:15 spark + 14:20 alignment') },
            { k: L('回 Claude 直接问', 'Resume With'), v: L('“按刚才和 Maya 聊的定位，输出首屏结构”', '“Draft the hero structure from our alignment”') },
            { k: L('隐私边界', 'Boundary'), v: L('仅写入你授权的项目，不读其他私聊', 'Writes only to authorized Projects; never reads other chats') }
          ],
          safety: L('原始录音保留在你的本机 Mac，绝不用于训练任何 AI 模型', 'Raw audio stays on your Mac and is never used for AI training')
        },
        hubspot: {
          appId: 'hubspot',
          appName: 'HubSpot CRM',
          routeId: 'rt-hs-note',
          pillLabel: L('HubSpot · 客户复盘', 'HubSpot · Deal Debrief'),
          scene: L('模拟场景 · 挂断客户 Zoom 后 3 分钟复盘', 'Scenario · 3-min candid debrief after Zoom'),
          spoken: L('“其实 Acme 根本不是嫌贵，真正卡点是 IT 怕录音上传云端。今晚发一份本地安全白皮书，周四再演示 15 分钟。”', '“Acme isn’t stuck on price — InfoSec won’t allow cloud recordings. Send our local security whitepaper tonight and book a 15m demo Thursday.”'),
          destTitle: L('Deals · Acme Corp 商机备注与下一步', 'Deals · Acme Corp Notes & Next Step'),
          rows: [
            { k: L('真实卡点', 'Blocker'), v: L('IT InfoSec 要求原声 100% 留存本机 Mac', 'InfoSec requires 100% local Mac audio') },
            { k: L('下一步动作', 'Next Step'), v: L('今晚发白皮书，周四 15m 技术验证', 'Send whitepaper tonight; Thu 15m tech demo') },
            { k: L('商机金额', 'Amount'), v: L('严格只读保护，绝不改动', 'Read-only, never modified') }
          ],
          safety: L('只写备注与下一步，绝不修改合同金额或删除商机', 'Notes & Next Step only — deal amounts stay locked')
        }
      };
      const kind = demos[state.obDemoKind] ? state.obDemoKind : 'notion';
      const demo = demos[kind];
      const played = Boolean(state.obDemoPlayed);

      body.innerHTML = `
        <div class="ob-head">
          <h2 id="ob-heading">${L('R1 不做另一套笔记软件，而是把话直接送回你正在用的 App', 'Not Another Notes App — Voice Synced Into Tools You Already Use')}</h2>
          <p>${L('平时聊完不用再来这里翻纪要。选一个常见办公瞬间点「试说一句」，亲眼看 R1 怎么替你处理：', 'Pick an everyday moment below and click Try Saying This to watch R1 route spoken context automatically:')}</p>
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
              ${played ? L('↻ 再试说一次', '↻ Try Again') : L('▶ 试说这句话，看 R1 怎么处理', '▶ Try Saying This')}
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
                ${played ? L('✓ 已自动写入', '✓ Synced') : L('等待触发', 'Waiting')}
              </span>
            </div>

            ${played ? `
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${demo.rows.map((r) => `
                  <div style="display:flex;align-items:baseline;gap:8px;padding:7px 10px;border-radius:8px;background:#F6F8FA;font-size:12px;">
                    <span style="color:var(--label-3);width:84px;flex-shrink:0;">${esc(r.k)}</span>
                    <strong style="color:var(--ink);font-weight:600;">${esc(r.v)}</strong>
                  </div>
                `).join('')}
              </div>
              <div style="margin-top:auto;font-size:11px;color:#15803D;display:flex;align-items:center;gap:5px;">
                ${ICONS.shield}<span>${esc(demo.safety)}</span>
              </div>
            ` : `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:18px 12px;border-radius:10px;border:1px dashed rgba(15,23,42,0.12);background:#FFFFFF;">
                <strong style="font-size:12.5px;color:var(--ink);">${L('点左侧「试说这句话」看真实落库结果', 'Click “Try Saying This” to preview the live update')}</strong>
                <span style="font-size:11.5px;color:var(--label-3);line-height:1.5;">${L(`R1 会听懂上下文、提取关键信息，直接更新进 ${esc(demo.appName)}，不用你再手动整理纪要或建待办。`, `R1 extracts the key fields and updates ${esc(demo.appName)} automatically — zero manual note-taking.`)}</span>
              </div>
            `}
          </div>
        </div>

        <div class="ob-bridge-strip">
          ${ICONS.spark}
          <span>${L('<strong>为什么下一步要选 App？</strong>因为 R1 自己不让你多维护一套笔记库——你告诉它把话送去哪几个工具，它就只对接那几个；如果暂不想连，下一步也可以选「仅存本机时间轴」。', '<strong>Why pick apps next?</strong> R1 doesn’t trap your notes in another inbox — pick only the apps you want synced, or stay 100% local on your Mac.')}</span>
        </div>
      `;

      footer.innerHTML = `
        <button type="button" class="btn btn-default" id="btn-ob-prev-2">${L('← 上一步', '← Back')}</button>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="btn btn-default" id="btn-ob-open-full-demo">${L('看完整 App 界面演示', 'Full App Preview')}</button>
          <button type="button" class="btn btn-primary" id="btn-ob-next-2">
            ${played ? L('明白了，下一步选要送去的 App →', 'Next: Choose Your Apps →') : L('跳过试说，直接选要送去的 App →', 'Skip Preview, Choose Apps →')}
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
      claude: { name: 'Claude', desc: L('聊完项目自动同步背景，回 Claude 直接续聊不重复交代', 'Auto-syncs project context so you resume in Claude with zero recap') },
      gmail: { name: 'Gmail & Google Calendar', desc: L('口头答应发邮件或约时间，自动备好草稿与预占日程', 'Prepares email drafts & tentative calendar holds from spoken promises') },
      notion: { name: 'Notion', desc: L('讨论定下的任务、改期与决策，自动写入原排期表和待办', 'Updates Tasks, Roadmap dates, and team Wiki decisions in place') },
      hubspot: { name: 'HubSpot CRM', desc: L('挂断客户电话后的真实复盘，自动记入商机备注与下一步', 'Logs candid post-call debriefs into Deal Notes & Next Steps') },
      slack: { name: 'Slack', desc: L('办公室口头定下的变动，顺手同步给远程同事不遗漏', 'Keeps remote teammates updated in public channels without @channel') },
      apple: { name: 'Apple Notes & Reminders', desc: L('工位随口自言自语，0 云端直接存进本机备忘录与提醒', '0 ms local capture for solo ideas & timed macOS Reminders') },
      codex: { name: 'Codex & Linear', desc: L('技术评审定下的参数与任务状态，直接回写研发流', 'Syncs engineering decisions into Codex & updates Linear issues') }
    };
    const picked = state.obSelectedApps;

    body.innerHTML = `
      <div class="ob-head">
        <h2 id="ob-heading">${L('最后一步 · 告诉 R1 把你的话送去哪几个 App', 'Final Step · Choose Where R1 Should Sync')}</h2>
        <p>${L('就像把工具的门钥匙交给后台助理——只勾选你希望 R1 自动写入的软件，未勾选的绝不触碰，并只申请最小安全权限。', 'Select only the apps you want R1 to update automatically. Everything uses least-privilege scopes and can be changed anytime.')}</p>
      </div>

      <div class="ob-app-grid">
        ${pool.map((aid) => {
          const info = appCopy[aid] || { name: connectorById(aid)?.name || aid, desc: L('自动同步工作重点', 'Auto-syncs spoken takeaways') };
          const hwBlocked = isAppHardwareBlocked(aid);
          const isTeam = isTeamApp(aid);
          const on = !hwBlocked && picked.includes(aid);
          return `
            <button type="button" class="ob-app-tile ${on ? 'is-selected' : ''}" data-ob-app="${aid}" ${state.obConnecting || hwBlocked ? 'disabled' : ''} style="${hwBlocked ? 'opacity:0.58;cursor:not-allowed;' : ''}">
              ${renderToolMark(aid, 'lg')}
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong>${esc(info.name)}</strong>
                  <span class="asc-scope-chip ${isTeam ? 'is-team' : ''}">${isTeam ? L('团队', 'Team') : L('个人', 'Personal')}</span>
                </div>
                <small>${esc(hwBlocked ? L('仅声纹参与：管理员配发个人 R1 后即可开启本机写入', 'Voice-only member: requires a personal R1 for local writes') : info.desc)}</small>
              </div>
              <span class="ob-check-circle">${ICONS.check}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="ob-reassure-strip">
        ${ICONS.shield}
        <span>${L('<strong>平时不用打开这个后台：</strong>连好之后合上窗口照常在你的 App 里办公即可，R1 会在 Mac 后台 24h 静默运转；后续随时可增减工具。', '<strong>Zero maintenance:</strong> Close this window once connected and work normally — R1 runs quietly in the background 24/7.')}</span>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="btn btn-default" id="btn-ob-prev-3" ${state.obConnecting ? 'disabled' : ''}>${L('← 回看效果演示', '← Back to Preview')}</button>
      <div style="display:flex;align-items:center;gap:8px;">
        <button type="button" class="btn btn-ghost" id="btn-ob-local-only" ${state.obConnecting ? 'disabled' : ''}>${L('先不连，仅存本机时间轴', 'Stay Local-Only')}</button>
        <button type="button" class="btn btn-primary" id="btn-ob-finish-connect" ${state.obConnecting || picked.length === 0 ? 'disabled' : ''}>
          ${state.obConnecting
            ? L('正在安全连接并开启静默同步…', 'Connecting & enabling auto-sync…')
            : picked.length > 0
              ? L(`连接选中的 ${picked.length} 个 App，开始静默运行 →`, `Connect ${picked.length} Selected ${picked.length === 1 ? 'App' : 'Apps'} →`)
              : L('请至少勾选 1 个 App', 'Select at least 1 App')}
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
    const hostName = state.promptHost === 'antigravity' ? 'Antigravity' : state.promptHost === 'openclaw' ? 'OpenClaw' : state.promptHost === 'codex' ? 'Codex' : 'Claude';
    const pendingNames = unconnectedIds.map((id) => (id === 'gmail' ? 'Gmail Drafts & Calendar' : connectorById(id).name));
    const pendingClause = pendingNames.length
      ? L(
        `\n\n请同时帮我授权并开启以下尚未连接的工具：\n${pendingNames.map((n, idx) => `${idx + 1}. ${n}`).join('\n')}`,
        `\n\nPlease also connect and enable these pending apps:\n${pendingNames.map((n, idx) => `${idx + 1}. ${n}`).join('\n')}`
      )
      : L(
        '\n\n如果我想接入自定义工具或本机工作流，也请直接帮我完成配置。',
        '\n\nAlso help me configure any custom local tools or workflows I mention next.'
      );
    const promptText = L(
      `请帮我自动接入本机 Rutta Bar R1（一次性配对码：rutta_pair_9f2a8c，5 分钟内有效；仅同步文字摘要，原始录音保留在本地 Mac）。`,
      `Connect my local Rutta Bar R1 (one-time pairing code: rutta_pair_9f2a8c, expires in 5 min; sync structured text summaries only — raw audio stays on my Mac).`
    ) + (state.promptIncludeRoutes ? pendingClause : '');

    bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:12px;font-weight:600;color:var(--ink);">${L('选择要配对的 AI 客户端', 'Choose AI Client')}</span>
        <div class="apple-seg">
          <button type="button" class="apple-seg-btn ${state.promptHost === 'antigravity' ? 'is-active' : ''}" data-pp-host="antigravity">Antigravity</button>
          <button type="button" class="apple-seg-btn ${state.promptHost === 'claude' ? 'is-active' : ''}" data-pp-host="claude">Claude</button>
          <button type="button" class="apple-seg-btn ${state.promptHost === 'openclaw' ? 'is-active' : ''}" data-pp-host="openclaw">OpenClaw</button>
          <button type="button" class="apple-seg-btn ${state.promptHost === 'codex' ? 'is-active' : ''}" data-pp-host="codex">Codex</button>
        </div>
      </div>

      <div class="prompt-3step-row">
        <div class="p3-step"><span>1</span><div>${L('选择 AI 宿主', 'Choose client')}</div></div>
        <div class="p3-step"><span>2</span><div>${L('复制指令发给它', 'Paste prompt')}</div></div>
        <div class="p3-step"><span>3</span><div>${L('等待雷达自动握手', 'Auto-handshake')}</div></div>
      </div>

      <div class="cw-prompt-box" id="pp-prompt-text" style="font-family:var(--sans);font-size:12.5px;line-height:1.68;">${esc(promptText)}</div>

      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--label-2);cursor:pointer;">
        <input type="checkbox" id="chk-pp-routes" ${state.promptIncludeRoutes ? 'checked' : ''}>
        <span>${pendingNames.length
          ? L(`顺便自动连接当前未连的 ${pendingNames.length} 个工具（${esc(pendingNames.join('、'))}）`, `Also connect ${pendingNames.length} pending ${pendingNames.length === 1 ? 'app' : 'apps'} (${esc(pendingNames.join(', '))})`)
          : L('支持顺便接入自定义工具或本机工作流', 'Include support for custom local tools & workflows')}</span>
      </label>

      <div class="cw-radar-bar ${state.promptHandshakeState === 'paired' ? 'is-paired' : ''}" id="pp-radar-bar">
        <div>
          <strong>${state.promptHandshakeState === 'paired'
            ? L(`已与 ${hostName} 自动配对成功，相关工具已解锁`, `Paired with ${hostName} — apps unlocked`)
            : state.promptHandshakeState === 'handshaking'
              ? L(`正在核对 ${hostName} 配对码…`, `Verifying pairing code with ${hostName}…`)
              : L(`等待 ${hostName} 自动连接…`, `Waiting for ${hostName} to connect…`)}</strong>
          <div style="font-size:11.5px;color:var(--label-3);margin-top:2px;">
            ${state.promptHandshakeState === 'paired'
              ? L('现在可直接回到 AI 客户端接着聊，不用重讲背景', 'Head back to your AI client and continue with zero recap')
              : L('粘贴发送后自动完成配置，不用手动填地址或端口', 'Paste and send — completes setup automatically with zero port config')}
          </div>
        </div>
        <button type="button" class="btn btn-default btn-sm" id="btn-pp-sim-pair">${state.promptHandshakeState === 'paired' ? L('重新测试握手', 'Test Again') : L('模拟反向握手', 'Simulate Handshake')}</button>
      </div>
    `;

    actEl.innerHTML = `
      <button type="button" class="btn btn-default" id="btn-pp-done">${L('关闭', 'Close')}</button>
      ${liveEngine() && (state.promptHost === 'antigravity' || state.promptHost === 'codex')
        ? `<button type="button" class="btn btn-primary" id="btn-pp-direct-auth">${L(`一键直连本机 ${esc(hostName)}`, `1-Click Connect ${esc(hostName)}`)}</button>`
        : `<button type="button" class="btn btn-primary" id="btn-pp-copy">${ICONS.copy}<span>${L(`复制指令给 ${esc(hostName)}`, `Copy Prompt for ${esc(hostName)}`)}</span></button>`}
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
        const hostId = 'claude';
        const toConnect = state.promptIncludeRoutes ? [...new Set([hostId, ...getConnectablePendingApps()])] : [hostId];
        const newlyConnected = toConnect.filter((id) => !connectorById(id)?.connected);
        toConnect.forEach((id) => setAppConnected(id, true, { silentBanner: true }));
        state.justConnectedApps = [...newlyConnected];
        renderAll();
        renderPromptPairModal();
        showToast(newlyConnected.length
          ? L(`反向握手成功，已解锁 ${newlyConnected.length} 个待连工具`, `Paired — unlocked ${newlyConnected.length} pending ${newlyConnected.length === 1 ? 'app' : 'apps'}`)
          : L('反向握手成功，本机上下文已刷新', 'Paired — local context refreshed'));
        setTimeout(() => {
          state.justConnectedApps = [];
          if (state.activeTab === 'apps') renderView();
        }, 3000);
      }, 480);
    });
    $('#btn-pp-direct-auth', actEl)?.addEventListener('click', () => {
      modal.hidden = true;
      openAppDetailSheet(state.promptHost);
    });
    $('#btn-pp-copy', actEl)?.addEventListener('click', () => {
      const txt = $('#pp-prompt-text', bodyEl)?.textContent || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      showToast(L(`已复制配对指令，直接粘贴发给 ${hostName} 即可`, `Prompt copied — paste it into ${hostName}`));
    });
    $('#btn-pp-done', actEl)?.addEventListener('click', () => { modal.hidden = true; });
  }

  /* =====================================================================
   * V37: PERSONAL VOICE ASSET SUBSCRIPTION SHEET (#connect-wizard-modal)
   * Triggered prominently from "App 与同步" top bar or 8th dark card.
   * Compact 600px Apple Sequoia Sheet — zero wasted canvas, zero clutter.
   * ===================================================================== */
  function openConnectWizard() {
    const modal = $('#connect-wizard-modal');
    if (!modal) return;
    modal.hidden = false;
    renderConnectWizard();
  }

  function renderConnectWizard() {
    const modal = $('#connect-wizard-modal');
    if (!modal || modal.hidden) return;
    const bodyEl = $('#cw-body');
    const actEl = $('#cw-actions');
    const me = signedInMember();
    const dev = myDevice();
    const sub = state.subscriptions;
    const isEnabled = Boolean(sub.enabled);
    const isMuted = Boolean(dev && dev.state === 'muted');
    const audioPathBlockedByHw = !dev;
    const audioPathBlockedByTextOnly = Boolean(dev && state.localAudioCache === 'text-only');
    const audioPathLocked = audioPathBlockedByHw || audioPathBlockedByTextOnly;
    const effectiveAudioPath = Boolean(sub.includeLocalAudioPath && !audioPathLocked);
    const effectiveScope = dev ? sub.scope : 'team';
    const r1Img = dev ? (isMuted ? 'assets/switch-photo-mute.webp' : heroFinishPhoto(dev.finish)) : null;

    const mcpConfigJson = JSON.stringify({
      mcpServers: {
        'rutta-r1': {
          url: sub.mcpUri,
          scope: effectiveScope,
          includeLocalAudioPath: effectiveAudioPath
        }
      }
    }, null, 2);

    bodyEl.innerHTML = `
      <div class="sub-sheet-body">
        <!-- Compact Space Black R1 Stream Card -->
        <section class="sub-apple-hero is-sheet">
          <div class="sub-apple-hero-top">
            <div class="sub-apple-hero-id" style="gap:11px;">
              <div class="sub-r1-medallion" style="width:46px;height:38px;border-radius:11px;">
                ${r1Img ? `<img src="${r1Img}" alt="Rutta Bar R1" style="width:40px;">` : ICONS.radio}
              </div>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:7px;">
                  <span class="led-dot ${isEnabled ? 'is-ready' : 'is-off'}"></span>
                  <strong style="font-size:14px;">${isEnabled ? L('语音资产订阅已开启', 'Voice Asset Feed Active') : L('语音资产订阅已暂停', 'Voice Asset Feed Paused')}</strong>
                </div>
                <div style="font-size:11.5px;color:rgba(255,255,255,0.62);margin-top:2px;">${L('仅本机直连 · 原声始终留存本机 Mac', 'Local Mac only · Raw audio never leaves your device')}</div>
              </div>
            </div>
            <label class="sub-hero-master-pill">
              <span>${L('总开关', 'Enabled')}</span>
              <button type="button" class="switch" style="transform:scale(0.8);" id="sw-cw-master" role="switch" aria-checked="${isEnabled}"></button>
            </label>
          </div>

          <div class="sub-hero-endpoint ${isEnabled ? '' : 'is-paused'}">
            <span id="cw-mcp-uri">${esc(sub.mcpUri)}</span>
            <div style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">
              <button type="button" class="sub-code-copy" id="btn-cw-copy-mcp">${ICONS.copy}<span>${L('复制地址', 'Copy URI')}</span></button>
              <button type="button" class="sub-code-copy" id="btn-cw-copy-cfg"><span>${L('复制配置', 'Copy Config')}</span></button>
            </div>
          </div>
        </section>

        <!-- 2-Choice Visual Format Tiles -->
        <div style="${isEnabled ? '' : 'opacity:0.54;'}">
          <div class="sub-sheet-section-title">${L('订阅内容', 'Feed Content')}</div>
          <div class="sub-format-grid">
            <button type="button" class="sub-format-tile ${!effectiveAudioPath ? 'is-active' : ''}" id="tile-cw-text" ${isEnabled ? '' : 'disabled'}>
              <div class="sub-ft-top">
                <span class="sub-ft-title">
                  <span class="sub-ft-icon">${ICONS.spark}</span>
                  <span>${L('文字与要点', 'Transcript & Takeaways')}</span>
                </span>
                <span class="sub-ft-check">${ICONS.check}</span>
              </div>
              <div class="sub-ft-desc">${L('整理后的讨论摘要、结论与待跟进', 'Structured summaries, decisions & action items')}</div>
            </button>

            <button type="button" class="sub-format-tile ${effectiveAudioPath ? 'is-active' : ''}" id="tile-cw-audio" ${!isEnabled || audioPathLocked ? 'disabled' : ''}>
              <div class="sub-ft-top">
                <span class="sub-ft-title">
                  <span class="sub-ft-icon">${ICONS.assets}</span>
                  <span>${L('文字 + 本地原声', 'Text + Local Audio')}</span>
                </span>
                ${audioPathBlockedByHw
                  ? `<span class="lock-pill" style="font-size:10px;">${ICONS.lock} ${L('需个人 R1', 'Personal R1')}</span>`
                  : audioPathBlockedByTextOnly
                    ? `<span class="lock-pill" style="font-size:10px;">${ICONS.lock} ${L('仅留文字', 'Text Only')}</span>`
                    : `<span class="sub-ft-check">${ICONS.check}</span>`}
              </div>
              <div class="sub-ft-desc">${L('附带本机 .m4a 路径，仅本机可读', 'Includes local .m4a path — Mac-only, never uploaded')}</div>
            </button>
          </div>
        </div>

        <!-- Clean Scope Row -->
        <div class="sub-recessed-row" style="${isEnabled ? '' : 'opacity:0.54;'}">
          <div>
            <div style="font-size:12.5px;font-weight:600;color:var(--ink);">${L('可订阅范围', 'Feed Scope')}</div>
            <div style="font-size:11px;color:var(--label-3);margin-top:1px;">${L(`按当前账号（${esc(me.name)}）权限严格隔离`, `Isolated strictly to ${esc(me.name)}’s access`)}</div>
          </div>
          ${dev ? `
            <div class="apple-seg" style="flex-shrink:0;">
              <button type="button" class="apple-seg-btn ${sub.scope === 'mine' ? 'is-active' : ''}" data-cw-scope="mine" ${isEnabled ? '' : 'disabled'}>${L('我的全部记录', 'All My Notes')}</button>
              <button type="button" class="apple-seg-btn ${sub.scope === 'team' ? 'is-active' : ''}" data-cw-scope="team" ${isEnabled ? '' : 'disabled'}>${L('仅团队共享', 'Team Only')}</button>
            </div>
          ` : `<span class="lock-pill">${ICONS.lock} ${L('仅你参与的团队共享', 'Your Team Discussions Only')}</span>`}
        </div>

        <!-- Quiet Privacy Footnote + Folded Custom Webhook -->
        <div class="sub-apple-footnote" style="padding:0 2px;">
          <span style="display:inline-flex;align-items:center;gap:5px;">
            <span style="color:#1B7F37;display:inline-flex;">${ICONS.shield}</span>
            <span>${L('物理静音或「近 5 分钟转私密」期间自动停止输出', 'Auto-pauses on hardware mute or “Make Last 5m Private”')}</span>
          </span>
          <button type="button" class="dc-expand-link" id="btn-cw-toggle-wh" style="font-size:11.5px;color:var(--label-2);">
            ${sub.lastTestOk
              ? L('自定义接收地址 · ✓ 已连通', 'Custom Webhook · ✓ Connected')
              : L(`自定义接收地址 ${sub.webhookOpen ? '▴' : '▾'}`, `Custom Webhook ${sub.webhookOpen ? '▴' : '▾'}`)}
          </button>
        </div>

        ${sub.webhookOpen ? `
          <div style="display:flex;align-items:center;gap:8px;" id="cw-custom-wh-bar">
            <input type="text" class="sub-webhook-input" id="inp-cw-wh" value="${esc(sub.customWebhookUrl)}" placeholder="https://your-service.com/webhook" ${isEnabled ? '' : 'disabled'}>
            <button type="button" class="btn btn-default btn-sm" style="height:36px;flex-shrink:0;" id="btn-cw-test-wh" ${isEnabled ? '' : 'disabled'}>${L('测试连通', 'Test')}</button>
          </div>
        ` : ''}
      </div>
    `;

    actEl.innerHTML = `
      <button type="button" class="btn btn-default" id="cw-btn-ai-pair">${ICONS.spark}<span>${L('让 AI 自动接入', 'AI Auto-Connect')}</span></button>
      <button type="button" class="btn btn-primary" id="cw-btn-done">${L('完成', 'Done')}</button>
    `;

    $('#sw-cw-master', bodyEl)?.addEventListener('click', () => {
      sub.enabled = !sub.enabled;
      saveStateToProfile();
      renderConnectWizard();
      if (state.activeTab === 'apps') renderView();
      showToast(sub.enabled ? L('已开启语音资产订阅', 'Voice Asset Feed enabled') : L('已暂停语音资产订阅', 'Voice Asset Feed paused'));
    });
    $('#btn-cw-copy-mcp', bodyEl)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(sub.mcpUri).catch(() => {});
      showToast(L('已复制本机订阅地址', 'Local feed URI copied'));
    });
    $('#btn-cw-copy-cfg', bodyEl)?.addEventListener('click', () => {
      navigator.clipboard?.writeText(mcpConfigJson).catch(() => {});
      showToast(L('已复制本机 MCP 配置', 'Local MCP config copied'));
    });
    $('#tile-cw-text', bodyEl)?.addEventListener('click', () => {
      if (!isEnabled) return;
      sub.includeLocalAudioPath = false;
      saveStateToProfile();
      renderConnectWizard();
    });
    $('#tile-cw-audio', bodyEl)?.addEventListener('click', () => {
      if (!isEnabled || audioPathLocked) return;
      sub.includeLocalAudioPath = true;
      saveStateToProfile();
      renderConnectWizard();
      showToast(L('已设为「文字 + 本地原声」（仅本机可读）', 'Switched to Text + Local Audio (Mac-only)'));
    });
    $$('[data-cw-scope]', bodyEl).forEach((b) => b.addEventListener('click', () => {
      if (!isEnabled || !dev) return;
      sub.scope = b.dataset.cwScope;
      saveStateToProfile();
      renderConnectWizard();
    }));
    $('#btn-cw-toggle-wh', bodyEl)?.addEventListener('click', () => {
      sub.webhookOpen = !sub.webhookOpen;
      saveStateToProfile();
      renderConnectWizard();
      if (sub.webhookOpen) setTimeout(() => { $('#inp-cw-wh')?.focus(); }, 30);
    });
    $('#inp-cw-wh', bodyEl)?.addEventListener('input', (e) => {
      sub.customWebhookUrl = e.target.value;
      sub.lastTestOk = false;
      saveStateToProfile();
    });
    $('#btn-cw-test-wh', bodyEl)?.addEventListener('click', () => {
      if (!isEnabled) return;
      if (!sub.customWebhookUrl.trim()) sub.customWebhookUrl = `https://api.northstar.co/hooks/${me.id}-assets`;
      sub.lastTestOk = true;
      saveStateToProfile();
      renderConnectWizard();
      showToast(L('测试推送成功（200 OK · 仅文字摘要）', 'Test webhook delivered (200 OK · text only)'));
    });
    $('#cw-btn-ai-pair', actEl)?.addEventListener('click', () => {
      modal.hidden = true;
      openPromptPairModal();
    });
    $('#cw-btn-done', actEl)?.addEventListener('click', () => {
      modal.hidden = true;
      if (state.activeTab === 'apps') renderView();
    });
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
      state.activeTab = 'today';
      state.todayFilter = 'all';
      state.selectedAssetId = 'asset-claude-pos';
    } else if (shotId === 'shotFirstRun') {
      state.currentAccountId = 'leo';
      state.onboardingStep = 1;
      state.onboardingOpen = true;
      renderAll();
      renderOnboarding();
      return;
    } else if (shotId === 'shotQuickPrompt') {
      state.currentAccountId = 'leo';
      state.activeTab = 'today';
      state.todayFilter = 'all';
      state.selectedAssetId = 'asset-quick-codex';
    } else if (shotId === 'shotAgent') {
      state.currentAccountId = 'leo';
      state.activeTab = 'agent';
      state.agentScope = 'today';
      state.agentMessages = [];
      submitAgentPrompt(L('把 Acme 复盘发到 HubSpot 和 Gmail', 'Draft Acme debrief for HubSpot & Gmail'));
      return;
    } else if (shotId === 'shotConnectWizard') {
      state.currentAccountId = 'leo';
      state.activeTab = 'apps';
      state.appsFilter = 'all';
    } else if (shotId === 'shotHubNudge') {
      state.currentAccountId = 'leo';
      state.activeTab = 'today';
      state.todayFilter = 'all';
      state.selectedAssetId = 'asset-gmail-nudge';
    } else if (shotId === 'shotHubspot') {
      state.currentAccountId = 'leo';
      state.activeTab = 'today';
      state.todayFilter = 'all';
      state.selectedAssetId = 'asset-hubspot-debrief';
    } else if (shotId === 'shotMyR1') {
      state.currentAccountId = 'leo';
      state.activeTab = 'my-r1';
      state.hwPhotoMode = 'finish';
    } else if (shotId === 'shotAdminFlow') {
      state.currentAccountId = 'maya';
      state.activeTab = 'overview';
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

    if (state.activeTab === 'today' || state.activeTab === 'hub' || state.activeTab === 'assets') {
      state.activeTab = 'today';
      renderTodayView(root);
    }
    else if (state.activeTab === 'agent') renderAgentView(root);
    else if (state.activeTab === 'apps') renderAppsView(root);
    else if (state.activeTab === 'my-r1') renderMyR1View(root);
    else if (state.activeTab === 'overview' && isAdmin()) renderOverviewView(root);
    else if (state.activeTab === 'members' && isAdmin()) renderMembersView(root);
    else if (state.activeTab === 'devices' && isAdmin()) renderDevicesView(root);
    else if (state.activeTab === 'governance' && isAdmin()) renderGovernanceView(root);
    else { state.activeTab = 'today'; renderTodayView(root); }

    lastRenderedTab = state.activeTab;
    if (sameTab && prevScroll > 0) {
      const sc = $('.scroll-y', root);
      if (sc) sc.scrollTop = prevScroll;
    }
  }

  function renderAll() { syncChrome(); renderView(); }

  function tickMeters() {
    const microVus = $$('[data-micro-vu]');
    const dbSegs = $$('[data-db-segs]');
    const dbReadouts = $$('[data-db-readout]');
    if (!microVus.length && !dbSegs.length && !dbReadouts.length) return;
    vuTick += 1;
    const dev = myDevice();
    const isMuted = !dev || dev.state === 'muted';
    const isWorking = dev?.state === 'working';

    microVus.forEach((vu) => {
      $$('span', vu).forEach((bar, i) => {
        bar.style.height = isMuted ? '2px' : `${Math.max(2, Math.min(10, Math.round((isWorking ? 6 : 3) + Math.sin(vuTick * 0.7 + i * 1.1) * (isWorking ? 5 : 4))))}px`;
      });
    });

    dbSegs.forEach((segBox) => {
      const lit = isMuted ? 0 : Math.max(4, Math.min(20, Math.round((isWorking ? 14 : 9) + Math.sin(vuTick * 0.6) * 4)));
      $$('span', segBox).forEach((sp, i) => sp.classList.toggle('is-lit', i < lit));
    });

    dbReadouts.forEach((ro) => {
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
    $$('.lang-link').forEach((b) => b.addEventListener('click', () => {
      state.lang = b.dataset.lang;
      window.RuttaI18n?.persistLang(state.lang);
      relocalizeAgentMessages();
      renderAll();
      if (state.onboardingOpen) renderOnboarding();
      if (!$('#connect-wizard-modal')?.hidden) renderConnectWizard();
      if (!$('#prompt-pair-modal')?.hidden) renderPromptPairModal();
      if (!$('#playbook-preview-modal')?.hidden && lastPreviewArgs) openWorkflowLivePreview(lastPreviewArgs.appId, lastPreviewArgs.routeId);
    }));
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
        showToast(me.visibility === 'pause30'
          ? L('已暂停你的声纹识别 30 分钟', 'Voiceprint paused for 30 minutes')
          : L('已恢复团队 R1 声纹识别', 'Team R1 voiceprint resumed'));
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
    $('#ad-close')?.addEventListener('click', () => { $('#app-detail-modal').hidden = true; });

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
      const curLang = state.lang;
      state = window.createInitialRuttaState();
      state.lang = curLang;
      state.onboardingOpen = false;
      hydrateProfileToState();
      $('#director-drawer').hidden = true;
      $('#floating-card').hidden = true;
      renderAll();
      renderOnboarding();
      showToast(L('已重置体验数据', 'Demo reset'));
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
      if (!e.target.closest('.apple-more-wrap')) {
        $$('.apple-more-menu').forEach((m) => { m.hidden = true; });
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
        $('#app-detail-modal').hidden = true;
        $$('.apple-more-menu').forEach((m) => { m.hidden = true; });
        $('#stack-modal').hidden = true;
        $('#enroll-modal').hidden = true;
        $('#delete-modal').hidden = true;
        $('#hw-quick-popover').hidden = true;
        $('#menubar-popover').hidden = true;
        $('#account-menu').hidden = true;
        $$('.apple-more-menu').forEach((m) => { m.hidden = true; });
      }
    });
  }

  /* =====================================================================
   * V44 REAL LOCAL ENGINE BRIDGE SYNC (ANTIGRAVITY + CODEX + 24H MAC MIC)
   * ===================================================================== */
  function mapLiveSessionToAsset(s, liveStatus, baseUrl) {
    const dt = s.started_at ? new Date(s.started_at) : new Date();
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const timeLabel = `${hh}:${mm}`;
    const durSec = Math.max(5, Number(s.duration_sec) || Math.max(12, (s.turns?.length || 1) * 8));
    const durStr = formatSec(durSec);
    const speakerNames = (s.participants || []).map((p) => p.name || p.speaker_id).filter(Boolean);
    const spkLabel = speakerNames.join(' · ') || liveStatus?.profile?.userName || L('我', 'Me');
    const rawTitle = (s.title || s.summary || '本机语音记录').trim();
    const shortTitle = rawTitle.length > 34 ? `${rawTitle.slice(0, 34)}…` : rawTitle;
    const summaryText = (s.summary || rawTitle).trim();
    const agOn = Boolean(liveStatus?.clients?.antigravity?.installed);
    const cxOn = Boolean(liveStatus?.clients?.codex?.installed);
    const clOn = Boolean(liveStatus?.clients?.claude?.installed);
    const isNoise = s.value_tier === 'L0_NOISE_OR_BANTER';
    const deliveries = [];
    if (!isNoise && agOn) {
      deliveries.push({
        appId: 'antigravity',
        appName: 'Antigravity',
        badge: { zh: `可查询 · ${timeLabel}`, en: `Queryable · ${timeLabel}` },
        destTitle: '~/.gemini/config/plugins/rutta-bar (L1 Hook + L2 AGENTS.md)',
        bodyLines: [
          { zh: `已入本机档案库并开放给 Antigravity 按需读取（序列 #${s.seq || 1}；实际读取取决于你在对话中触发查询）。`, en: `Indexed locally for Antigravity on-demand lookup (#${s.seq || 1}).` }
        ],
        promptHint: { zh: '零审批弹窗 · 原声仅留本机', en: 'Zero approval popups · Audio stays local' },
        ctaLabel: { zh: '查看状态', en: 'Inspect' }
      });
    }
    if (!isNoise && cxOn) {
      deliveries.push({
        appId: 'codex',
        appName: 'Codex',
        badge: { zh: `可查询 · ${timeLabel}`, en: `Queryable · ${timeLabel}` },
        destTitle: '~/.codex/hooks.json + AGENTS.md',
        bodyLines: [
          { zh: `已开放至 Codex 水位线与只读 MCP，对话需要时可主动查询（严格不触碰 Codex 原生 memories）。`, en: `Available to Codex via watermark & read-only MCP (native memories untouched).` }
        ],
        ctaLabel: { zh: '查看 Codex', en: 'Inspect Codex' }
      });
    }
    if (!isNoise && clOn) {
      deliveries.push({
        appId: 'claude',
        appName: 'Claude',
        badge: { zh: `可查询 · ${timeLabel}`, en: `Queryable · ${timeLabel}` },
        destTitle: '~/.claude/CLAUDE.md + settings.json + Claude Desktop MCP',
        bodyLines: [
          { zh: `已开放至本机 Claude（Claude Code Hook/CLAUDE.md + Claude Desktop 单只读工具 MCP），保留原有配置零冲突。`, en: `Available to local Claude (Code Hook/CLAUDE.md + Desktop MCP) with existing config intact.` }
        ],
        ctaLabel: { zh: '查看 Claude', en: 'Inspect Claude' }
      });
    }
    const palette = ['#2563EB', '#059669', '#D97706', '#7C3AED', '#DC2626'];
    const colorMap = new Map();
    const colorFor = (name) => {
      if (!colorMap.has(name)) colorMap.set(name, palette[colorMap.size % palette.length]);
      return colorMap.get(name);
    };
    const turns = (s.turns || []).map((tr, i) => {
      const parts = String(tr.t || '00:00').split(':');
      const sec = parts.length === 2 ? (Number(parts[0]) * 60 + Number(parts[1])) : i * 6;
      const sName = tr.speaker_name || tr.speaker_id || spkLabel;
      return {
        sec: Number.isFinite(sec) ? sec : i * 6,
        ts: tr.t || formatSec(i * 6),
        speakerId: tr.speaker_id || state.currentAccountId,
        speakerName: sName,
        speakerColor: colorFor(sName),
        overlap: Boolean(tr.overlap),
        overlapSeparated: Boolean(tr.overlap_separated),
        overlapWith: tr.overlap_with || [],
        zh: tr.text || '',
        en: tr.text || ''
      };
    });
    const decisionNote = (s.decisions || []).length
      ? s.decisions.map((d) => `${d.topic || '拍板'}：${d.statement}`).join('；')
      : '';
    const mappedParticipants = (s.participants || []).length
      ? s.participants.map((p) => ({
          memberId: state.currentAccountId,
          displayName: p.share_pct ? `${p.name || p.speaker_id} ${p.share_pct}%` : (p.name || p.speaker_id),
          sharePct: p.share_pct || Math.round(100 / Math.max(1, s.participants.length))
        }))
      : [{ memberId: state.currentAccountId, displayName: spkLabel, sharePct: 100 }];
    return {
      id: `live-${s.session_id}`,
      _isLiveLocal: true,
      _liveSeq: Number(s.seq) || 0,
      _valueTier: s.value_tier || 'L2_ACTIONABLE_OR_DECISION',
      _isFilteredNoise: isNoise,
      _routingReason: s.routing?.reason || '',
      _stateOps: s.state_ops_applied || [],
      _liveGraph: s.conversation_graph || null,
      _liveMetrics: s.audio_metrics || null,
      captureKind: durSec <= 22 && speakerNames.length <= 1 ? 'prompt' : 'session',
      timelineDay: 'today',
      hourPos: 24 + (Number(s.seq) || 1) * 0.01,
      dayGroup: { zh: '今天 · 本机实录', en: 'Today · Local Live' },
      visibility: 'private',
      playbookId: 'pb-dev-mcp',
      realAudioUrl: s.audio_file ? `${baseUrl}/api/audio/${encodeURIComponent(s.audio_file)}` : null,
      _liveAudioPath: s.audio_path || null,
      when: { zh: timeLabel, en: timeLabel },
      dateFull: { zh: `今天 ${timeLabel} · 本机实录 #${s.seq || 1}`, en: `Today ${timeLabel} · Local Live #${s.seq || 1}` },
      duration: durStr,
      durationSec: durSec,
      shortTitle: { zh: shortTitle, en: shortTitle },
      title: { zh: rawTitle, en: rawTitle },
      keyFact: {
        kicker: { zh: `本机实录 #${s.seq || 1} · 原声不出 Mac`, en: `LOCAL LIVE #${s.seq || 1} · AUDIO STAYS ON MAC` },
        note: { zh: summaryText, en: summaryText },
        whyNot: decisionNote ? { zh: `已提炼写入白板：${decisionNote}`, en: `Distilled to snapshot: ${decisionNote}` } : null
      },
      participants: mappedParticipants,
      deliveries,
      nudge: null,
      transcript: turns.length ? turns : [{ sec: 0, ts: '00:00', speakerId: state.currentAccountId, speakerName: spkLabel, zh: summaryText, en: summaryText }]
    };
  }

  function syncLiveEngineIntoState(status, sessions, selectLatest = false) {
    if (!status) return;
    const agOn = Boolean(status.clients?.antigravity?.installed);
    const cxOn = Boolean(status.clients?.codex?.installed);
    const clOn = Boolean(status.clients?.claude?.installed);
    Object.values(state.userProfiles || {}).forEach((p) => {
      if (!p.personalConnected) p.personalConnected = {};
      p.personalConnected.antigravity = agOn;
      p.personalConnected.codex = cxOn;
      p.personalConnected.claude = clOn;
      if (p.subscriptions && status.mcpEndpoint) {
        p.subscriptions.mcpUri = status.mcpEndpoint;
      }
    });
    if (state.subscriptions && status.mcpEndpoint) {
      state.subscriptions.mcpUri = status.mcpEndpoint;
    }
    syncConnectorsAndRoutesForActiveUser();

    if (Array.isArray(sessions)) {
      const baseUrl = window.RuttaLive?.getBaseUrl() || '';
      const mapped = sessions.map((s) => mapLiveSessionToAsset(s, status, baseUrl));
      // Real software: ONLY real local recordings, zero mock demo sessions!
      state.assets = mapped;
      if (mapped.length && (selectLatest || !liveInitialized || !mapped.some((m) => m.id === state.selectedAssetId))) {
        state.selectedAssetId = mapped[0].id;
      }
      liveInitialized = true;
    }
  }

  let pendingAutoOpenApp = new URLSearchParams(window.location.search).get('openApp') || '';
  const notionOAuthResult = new URLSearchParams(window.location.search).get('notion') || '';

  let lastLiveEngineDigest = '';
  let lastSeenRawRevision = 0;
  function computeLiveDigest(status, sessions, audioEng) {
    const list = Array.isArray(sessions) ? sessions : [];
    const s0 = list.length ? list[0] : null;
    const turnsSig = list.slice(0, 5).map((s) => {
      const ts = Array.isArray(s?.turns) ? s.turns : [];
      const firstT = ts[0]?.text || '';
      const lastT = ts.length ? (ts[ts.length - 1]?.text || '') : '';
      return `${s?.session_id || s?.id || ''}:${s?.distill_mode || ''}:${s?.title || ''}:${ts.length}:${firstT.slice(0, 32)}:${lastT.slice(-32)}`;
    }).join('~');
    const c = status?.clients || {};
    const rb = status?.ruttabarsBridge || {};
    const nt = status?.notion || {};
    const rawRev = Number(rb.rawTranscriptCatalog?.revision || rb.watermark?.revision || 0);
    return [
      list.length,
      s0?.seq || 0,
      s0?.updatedAt || s0?.createdAt || '',
      turnsSig,
      Boolean(c.antigravity?.installed),
      Boolean(c.codex?.installed),
      Boolean(c.claude?.installed),
      Boolean(nt.connected),
      nt.databases?.length || 0,
      Boolean(rb.appRunning),
      rb.totalRoundsIngested || 0,
      rb.totalRowsConsumed || 0,
      rawRev,
      Boolean(rb.processing),
      (rb.syncedVoiceprints || []).length,
      (audioEng?.enrolledSpeakers || []).length,
      Boolean(audioEng?.nativeCapture?.running)
    ].join('|');
  }

  function initLiveEngineBridge() {
    if (!window.RuttaLive) return;
    window.RuttaLive.subscribe((type, payload) => {
      if (type === 'status') {
        const rb = payload.status?.ruttabarsBridge || {};
        const incomingRawRev = Number(rb.rawTranscriptCatalog?.revision || rb.watermark?.revision || rb.totalRowsConsumed || 0);
        const modalEl = $('#transcript-reader-modal');
        const dailyModalOpen = Boolean(activeDailyRawState && modalEl && !modalEl.hidden);
        if (dailyModalOpen && incomingRawRev !== activeDailyRawState.rev && incomingRawRev !== lastSeenRawRevision) {
          lastSeenRawRevision = incomingRawRev;
          activeDailyRawState.refresh().catch(() => {});
        } else if (incomingRawRev > 0) {
          lastSeenRawRevision = incomingRawRev;
        }
        const nextDigest = computeLiveDigest(payload.status, payload.sessions, payload.audioEngine);
        const changed = nextDigest !== lastLiveEngineDigest;
        lastLiveEngineDigest = nextDigest;
        if (!changed && !pendingAutoOpenApp) return;
        syncLiveEngineIntoState(payload.status, payload.sessions, false);
        if (pendingAutoOpenApp) {
          const targetApp = pendingAutoOpenApp;
          pendingAutoOpenApp = '';
          renderAll();
          openAppDetailSheet(targetApp);
          if (targetApp === 'notion' && notionOAuthResult === 'ok') {
            const dbCount = payload.status?.notion?.databases?.length || 0;
            showToast(L(`✓ Notion 一键授权成功！已自动扫描 ${dbCount} 张数据库`, `✓ Notion connected! Scanned ${dbCount} databases`));
          } else if (targetApp === 'notion' && notionOAuthResult === 'err') {
            showToast(L('Notion OAuth 回调失败，请检查 Redirect URI 并重试', 'Notion OAuth failed — please retry'));
          }
          try {
            const u = new URL(window.location.href);
            u.searchParams.delete('openApp');
            u.searchParams.delete('notion');
            window.history.replaceState({}, '', u.toString());
          } catch {}
          return;
        }
        if (oneClickAuthInFlight) return;
        const activeEl = document.activeElement;
        const isTyping = activeEl && activeEl.matches && activeEl.matches('input, textarea');
        if (!isTyping) {
          renderAll();
          if (!$('#app-detail-modal')?.hidden) renderAppDetailSheet();
          if (!$('#connect-wizard-modal')?.hidden) renderConnectWizard();
        }
      } else if (type === 'ambient') {
        if (oneClickAuthInFlight) return;
        syncChrome();
        if (state.activeTab === 'apps' || state.activeTab === 'today') {
          const activeEl = document.activeElement;
          const isTyping = activeEl && activeEl.matches && activeEl.matches('input, textarea');
          if (!isTyping) renderView();
        }
        if (!$('#app-detail-modal')?.hidden) renderAppDetailSheet();
      } else if (type === 'level') {
        const lvl = payload.level || 0;
        const speaking = Boolean(payload.isSpeaking);
        const bars = $$('.rfb-wave[data-live-wave] i');
        if (bars.length) {
          const now = Date.now() / 95;
          bars.forEach((b, i) => {
            const shimmer = Math.sin(now + i * 0.52) * 0.5 + 0.5;
            const h = speaking ? Math.max(4, Math.round(5 + lvl * shimmer * 22)) : Math.max(3, Math.round(5 + lvl * 13));
            b.style.height = `${h}px`;
          });
        }
      } else if (type === 'dispatched') {
        const st = window.RuttaLive.getStatus();
        const sess = window.RuttaLive.getSessions();
        syncLiveEngineIntoState(st, sess, true);
        renderAll();
        const seq = payload.session?.seq || '';
        const preview = (payload.transcript || '').slice(0, 44);
        showAmbientBanner({
          kicker: L(`Rutta Bar · 已同步本机语音档案 (#${seq})`, `Rutta Bar · Voice Archive Synced (#${seq})`),
          title: preview ? `“${preview}${payload.transcript.length > 44 ? '…' : ''}”` : L('刚说的话已自动更新至已连接 AI 档案', 'Spoken clip synced to connected AI clients'),
          desc: L('无需手动点发送，直接切回 Antigravity / Codex / Claude 开口聊即可按需调取原文；24h 拾音持续监听下一段。', 'Zero manual sending — switch to Antigravity, Codex, or Claude and ask naturally; 24h capture keeps listening.'),
          primaryLabel: L('查看本条记录', 'View Capture'),
          onPrimary: () => { state.activeTab = 'today'; renderAll(); }
        });
      }
    });
    window.RuttaLive.probe().catch(() => {});
  }

  hydrateProfileToState();
  initListeners();
  renderAll();
  renderOnboarding();
  if (autoOpenSubscribeSheet) openConnectWizard();
  initLiveEngineBridge();
  postNativeCmd('requestState');
  setInterval(tickMeters, 1200);
})();
