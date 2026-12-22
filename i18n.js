/* Rutta Bar · Standalone Mac App Bilingual i18n Engine (v40)
 * Detection order: ?lang= query -> localStorage('rutta-lang') -> 'zh'
 * Aligned with bar.rutta.io positioning & compliance guardrails
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'rutta-lang';

  const PACKS = {
    zh: {
      metaTitle: 'Rutta Bar · 独立 Mac 语音上下文与分发软件',
      clockDefault: '周二 15:10',

      menuFile: '文件',
      menuEdit: '编辑',
      menuView: '显示',
      menuWindow: '窗口',
      menuHelp: '帮助',
      appSubBadge: 'Mac 独立版 · 1 月试用',

      navToday: '今日草稿',
      navAgent: 'Agent 上下文',
      navDispatch: 'App 分发',

      audioSourceMac: 'Mac 本机麦克风',
      audioSourceR1: 'Rutta Bar R1',
      audioReady: '静默就绪 · 免点开始',
      audioMuted: '物理断电 · 橙标静音',
      audioPaused: '已暂停拾音',
      settingsBtn: '设置',
      settingsTitle: '打开音频、隐私与团队设置',
      switchAccountLabel: '切换体验角色',
      zoomTitle: '切换全屏窗口',

      mbpMicReady: '静默就绪 · 原声留本机 Mac',
      mbpMicMuted: '已静音 · 0 拾音',
      mbpPullbackBtn: '近 5 分钟转私密',
      mbpMuteBtn: '切换静音',
      mbpR1CutBtn: '拨动 R1 物理断电开关',
      mbpOpenSettings: '打开音频与隐私设置',

      // Settings Drawer
      settingsHeader: '偏好设置',
      settingsSub: '独立 Mac 软件即装即用 · R1 硬件可选配',
      setTabAudio: '音频与 R1',
      setTabPrivacy: '声纹与隐私',
      setTabTeam: '团队协作',

      // Modals
      pairTitle: '让 AI 自动接入',
      pairSub: '复制这条一次性配对指令发给 Claude、OpenClaw 或 Codex，自动完成本机 MCP 挂载。',
      feedTitle: '订阅我的语音资产',
      feedSub: '开放本机标准 MCP 流供个人 AI 或脚本按需读取，原始音频始终留存你的 Mac。',
      previewTitleDefault: '目标 App 真实写入效果',
      previewSubDefault: '还原工位口头沟通后在原软件中的实际落位方式',
      previewReplay: '重播演示',
      close: '关闭',
      done: '完成',
      cancel: '取消',

      // Finishes
      finishStarlight: '星光色',
      finishSilver: '银色',
      finishSky: '天蓝',
      finishMidnight: '午夜色'
    },

    en: {
      metaTitle: 'Rutta Bar · Spoken Context & App Dispatch for Mac',
      clockDefault: 'Tue 15:10',

      menuFile: 'File',
      menuEdit: 'Edit',
      menuView: 'View',
      menuWindow: 'Window',
      menuHelp: 'Help',
      appSubBadge: 'Mac App · Jan Preview',

      navToday: 'Today',
      navAgent: 'Agent',
      navDispatch: 'Dispatch',

      audioSourceMac: 'Mac Built-in Mic',
      audioSourceR1: 'Rutta Bar R1',
      audioReady: 'Ready · 0 buttons',
      audioMuted: 'Hard cut · Orange off',
      audioPaused: 'Listening paused',
      settingsBtn: 'Settings',
      settingsTitle: 'Open Audio, Privacy & Team Settings',
      switchAccountLabel: 'Switch Persona',
      zoomTitle: 'Toggle full window',

      mbpMicReady: 'Ready · Audio stays on your Mac',
      mbpMicMuted: 'Muted · 0 capture',
      mbpPullbackBtn: 'Make Last 5m Private',
      mbpMuteBtn: 'Toggle Mute',
      mbpR1CutBtn: 'Flip R1 Hard-Cut Switch',
      mbpOpenSettings: 'Open Audio & Privacy Settings',

      // Settings Drawer
      settingsHeader: 'Preferences',
      settingsSub: 'Works standalone on Mac · R1 hardware optional',
      setTabAudio: 'Audio & R1',
      setTabPrivacy: 'Voice & Privacy',
      setTabTeam: 'Team',

      // Modals
      pairTitle: 'AI Auto-Connect',
      pairSub: 'Copy this one-time prompt into Claude, OpenClaw, or Codex to mount your local Rutta context automatically.',
      feedTitle: 'Voice Asset Feed',
      feedSub: 'Expose your local MCP stream to any client or script — raw audio never leaves your Mac.',
      previewTitleDefault: 'Live Destination Preview',
      previewSubDefault: 'See how spoken desk context lands inside the tools you already use',
      previewReplay: 'Replay',
      close: 'Close',
      done: 'Done',
      cancel: 'Cancel',

      // Finishes
      finishStarlight: 'Starlight',
      finishSilver: 'Silver',
      finishSky: 'Sky Blue',
      finishMidnight: 'Midnight'
    }
  };

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const low = raw.trim().toLowerCase();
    if (low === 'en' || low.startsWith('en-')) return 'en';
    if (low === 'zh' || low.startsWith('zh-')) return 'zh';
    return null;
  }

  function detectInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      const fromQ = normalizeLang(q);
      if (fromQ) return fromQ;
    } catch (_) {}
    try {
      const saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (_) {}
    return 'zh';
  }

  function interpolate(str, vars) {
    if (!vars || typeof str !== 'string') return str;
    return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
  }

  window.RUTTA_I18N = PACKS;
  window.RuttaI18n = {
    detectInitialLang,
    persistLang(lang) {
      const norm = normalizeLang(lang) || 'zh';
      try { localStorage.setItem(STORAGE_KEY, norm); } catch (_) {}
      document.documentElement.lang = norm === 'en' ? 'en' : 'zh-CN';
      document.title = PACKS[norm]?.metaTitle || PACKS.zh.metaTitle;
      return norm;
    },
    t(lang, key, vars) {
      const l = lang === 'en' ? 'en' : 'zh';
      const raw = (PACKS[l] && PACKS[l][key]) ?? (PACKS.en && PACKS.en[key]) ?? (PACKS.zh && PACKS.zh[key]) ?? key;
      return interpolate(raw, vars);
    },
    applyDom(lang, root = document) {
      const l = lang === 'en' ? 'en' : 'zh';
      const dict = PACKS[l] || PACKS.zh;
      document.documentElement.lang = l === 'en' ? 'en' : 'zh-CN';
      if (dict.metaTitle) document.title = dict.metaTitle;
      root.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key] !== undefined) el.textContent = dict[key];
      });
      root.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.dataset.i18nTitle;
        if (dict[key] !== undefined) el.setAttribute('title', dict[key]);
      });
      root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.dataset.i18nPlaceholder;
        if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
      });
    }
  };
})();
