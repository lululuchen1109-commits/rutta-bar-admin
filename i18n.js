/* Rutta Bar R1 · Unified Bilingual i18n Engine (v39)
 * Mirrors the official bar.rutta.io landing page i18n architecture:
 * - Supported locales: 'zh' (简体中文) & 'en' (English)
 * - Detection order: ?lang= query -> localStorage('rutta-lang') -> 'zh'
 * - Provides t(key, vars), pick(obj), L(zh, en), applyDom(root), setLang(lang)
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'rutta-lang';

  const PACKS = {
    zh: {
      metaTitle: 'Rutta Bar · 自动同步工作台',
      clockDefault: '周四 15:10',

      menuFile: '文件',
      menuEdit: '编辑',
      menuView: '显示',
      menuWindow: '窗口',
      menuHelp: '帮助',
      simBadge: 'bar.rutta.io',
      onboardingBtn: '开箱',
      onboardingBtnTitle: '体验新用户首次插上 R1 的 3 步引导',
      directorBtn: '分镜',
      directorBtnTitle: '核心体验分镜 (D)',
      zoomTitle: '切换全屏窗口',
      switchAccountLabel: '切换体验账号',

      visLabel: '谁的 R1 可以识别我的声纹',
      visTeam: '同团队 R1',
      visSelf: '仅本机',
      visRoomOnly: '仅会议室',
      visPause: '暂停 30m',
      mbpMuteBtn: '物理静音',
      mbpPullbackBtn: '近 5 分钟转私密',

      grpWork: '个人',
      navHub: '同步中心',
      navAgent: 'Agent',
      navApps: 'App 与同步',
      navSubscribe: '开放订阅',
      navAssets: '讨论回顾',
      navMyR1: '我的 R1 与隐私',
      grpAdmin: '团队管理',
      navOverview: '团队总览',
      navMembers: '成员与声纹',
      navDevices: '团队 R1 设备',
      navGovernance: '团队同步与隐私',

      finishNone: '仅声纹参与',
      finishSilver: '银色',
      finishSky: '天蓝',
      finishStarlight: '星光色',
      finishMidnight: '午夜色',

      // Onboarding static chrome
      obBadge: 'Rutta Bar R1 · 首次插上 Mac',
      obSkip: '跳过，直接看运行示例 →',
      obBack: '上一步',
      obNext: '下一步',
      obFinish: '进入同步中心',
      pbpTitleDefault: '真实界面实时演示',
      pbpSubDefault: '还原真实工作现场语音触发后的目标 App 写入效果',
      pbpReplay: '重播',

      // AI Auto-Connect Modal
      ppTitle: '让 AI 自动帮你接入',
      ppSub: '复制这段话发给 Claude、OpenClaw 或 Codex，自动配对本机 R1 并帮你连好常用工具或自定义工具。',

      // Voice Asset Feed Modal
      cwTitle: '订阅我的语音资产',
      cwSub: '直接开放你自己的 R1 讨论文字与本地原声给任意工具订阅，原声绝不上云。',

      // Stack Picker Modal
      stackTitle: '选出你每天在用的工具（10 秒配好）',
      stackSub: '插上 R1 后平时不用打开后台——勾选常用 App，系统自动开启对应的语音同步。',
      stackCancel: '稍后再配',
      stackApply: '开启同步并在后台静默运行',

      // Enroll Modal
      enrollTitle: '加入成员声纹',
      enrollSub: '只有完成本地声纹绑定的成员才会被团队 R1 识别，外部访客与闲聊将直接忽略。',
      modeInvite: '发送本地声纹邀请',
      modeLive: '当前 Mac 当面校准',
      fieldName: '姓名',
      fieldRole: '岗位',
      fieldEmail: '工作邮箱',
      fieldNamePh: '例如：林溪 Hannah',
      fieldRolePh: '例如：产品经理',
      fieldEmailPh: 'name@northstar.co',
      fieldFinish: '配发 Rutta Bar R1（可选，无个人硬件亦可绑定声纹）',
      inviteExplain: '成员收到邮件后，将在本人 Mac 本地完成 3 秒声纹校准（原始录音仅留本机、不用于训练模型），随时可自主退出或暂停。',
      vcPromptLabel: '请本人自然朗读以下短语（约 3 秒）',
      vcPromptSample: '“Rutta R1，确认记录我的声纹，原始音频保留在我本人电脑上。”',
      vcIdle: '待采样',
      vcSampling: '采样中…',
      vcDone: '校准完成',
      vcStartBtn: '开始采样',
      vcRealMicBtn: '调用麦克风',
      vcResampleBtn: '重新采样',
      enrollSubmitInvite: '发送邀请',
      enrollSubmitLive: '完成并启用声纹',
      cancel: '取消',

      // Delete Modal
      deleteTitle: '移除成员声纹',
      deleteNote: '移除后立即注销本地声纹，所有 R1 遇到该声音均不亮灯、不转写；已同步到外部工具的团队文字记录保留。',
      deleteConfirmBtn: '确认移除',

      // Director Drawer
      ddTitle: 'Rutta Bar R1 · 核心体验分镜',
      ddSub: '一键切换海外标杆工作流 · 按 H 隐藏演示标记',
      shotHubKey: '同步',
      shotHubTitle: '首屏 · 同步中心（7 大常用工具）',
      shotHubDesc: '星光色 R1 为核，查看语音差异化同步到各 App',
      shotAgentKey: 'Agent',
      shotAgentTitle: 'Agent · 问今日讨论并生成草稿',
      shotAgentDesc: '追问否决原因、生成 HubSpot/Gmail/Claude 草稿并一键确认',
      shotAppsKey: '连App',
      shotAppsTitle: 'App 与同步 · 个人与团队分层管理',
      shotAppsDesc: '一键连接常用工具、让 AI 自动接入或查看真实效果演示',
      shotRuleKey: '规则',
      shotRuleTitle: '自定义同步规则 · 一句话告诉 R1',
      shotRuleDesc: '支持口语交代同步习惯并预览实际写入卡片',
      shotGmailKey: '草稿',
      shotGmailTitle: '口头承诺提醒 · 一键生成 Gmail 报价草稿',
      shotGmailDesc: '聚焦待连接的 Gmail，按刚才原话生成草稿绝不自动发信',
      shotTimelineKey: '回顾',
      shotTimelineTitle: '讨论回顾 · 全天 24h 时间轴',
      shotTimelineDesc: '按时间回顾今天聊过的重点，确认每条同步去了哪个 App',
      shotHubspotKey: '复盘',
      shotHubspotTitle: 'Zoom 挂断后 3m 桌边复盘 → HubSpot',
      shotHubspotDesc: '通话结束后桌边聊出的真实卡点自动记入商机并同步 Slack',
      shotSoloKey: '私密',
      shotSoloTitle: '独处随口想法 → Apple Notes（仅自己可见）',
      shotSoloDesc: '100% 留在本机私密，自动归档进 Mac 备忘录与提醒事项',
      shotMyR1Key: '硬件',
      shotMyR1Title: '我的 R1 · 4 色真机与物理静音橙标',
      shotMyR1Desc: '检查硬件灯光、物理静音滑键与声纹识别范围',
      shotAdminKey: '团队',
      shotAdminTitle: '管理员 · 团队总览与隐私边界',
      shotAdminDesc: '只查看团队共享同步状态与硬件在线，成员录音完全不可见',
      shotBannerKey: '通知',
      shotBannerTitle: '触发桌面静默送达通知条',
      shotBannerDesc: '体验后台自动同步后的右上角轻通知与 5 分钟转私密',
      ddToggleMenubar: '显示顶部 macOS 菜单栏',
      ddToggleZoom: '窗口铺满视口',
      ddToggleSound: '物理滑键音效',
      ddCleanMode: '纯净截图模式 (H)',
      ddReset: '重置体验数据',
      undo: '撤销'
    },

    en: {
      metaTitle: 'Rutta Bar · Sync Console',
      clockDefault: 'Thu 15:10',

      menuFile: 'File',
      menuEdit: 'Edit',
      menuView: 'View',
      menuWindow: 'Window',
      menuHelp: 'Help',
      simBadge: 'bar.rutta.io',
      onboardingBtn: 'Setup',
      onboardingBtnTitle: 'Replay 3-step first-plug setup guide',
      directorBtn: 'Demos',
      directorBtnTitle: 'Walkthrough demos (D)',
      zoomTitle: 'Toggle full window',
      switchAccountLabel: 'Switch account',

      visLabel: 'Which R1 units can match my voice',
      visTeam: 'Team R1s',
      visSelf: 'My Mac Only',
      visRoomOnly: 'Rooms Only',
      visPause: 'Pause 30m',
      mbpMuteBtn: 'Hardware Mute',
      mbpPullbackBtn: 'Make Last 5m Private',

      grpWork: 'Personal',
      navHub: 'Sync Hub',
      navAgent: 'Agent',
      navApps: 'Apps & Sync',
      navSubscribe: 'Voice Feed',
      navAssets: 'Discussions',
      navMyR1: 'My R1 & Privacy',
      grpAdmin: 'Team Admin',
      navOverview: 'Team Overview',
      navMembers: 'Members & Voices',
      navDevices: 'Team R1 Devices',
      navGovernance: 'Team Sync & Privacy',

      finishNone: 'Voice Only',
      finishSilver: 'Silver',
      finishSky: 'Sky Blue',
      finishStarlight: 'Starlight',
      finishMidnight: 'Midnight',

      // Onboarding static chrome
      obBadge: 'Rutta Bar R1 · First-Plug Setup',
      obSkip: 'Skip to Console →',
      obBack: 'Back',
      obNext: 'Continue',
      obFinish: 'Open Sync Hub',
      pbpTitleDefault: 'Live App Sync Preview',
      pbpSubDefault: 'See how spoken decisions write directly into your everyday tools',
      pbpReplay: 'Replay',

      // AI Auto-Connect Modal
      ppTitle: 'AI Auto-Connect',
      ppSub: 'Copy this prompt to Claude, OpenClaw, or Codex to pair your local R1 and connect your tools automatically.',

      // Voice Asset Feed Modal
      cwTitle: 'Voice Asset Feed',
      cwSub: 'Stream your own R1 transcripts and local audio paths to any tool — raw audio never leaves your Mac.',

      // Stack Picker Modal
      stackTitle: 'Pick Your Daily Tools (10s)',
      stackSub: 'R1 works quietly in the background — check your everyday apps to enable automatic sync.',
      stackCancel: 'Later',
      stackApply: 'Enable Quiet Background Sync',

      // Enroll Modal
      enrollTitle: 'Enroll Member Voiceprint',
      enrollSub: 'Only enrolled teammates are recognized by team R1 units. Visitors and background chatter are ignored.',
      modeInvite: 'Send Voiceprint Invite',
      modeLive: 'Calibrate on This Mac',
      fieldName: 'Full Name',
      fieldRole: 'Role',
      fieldEmail: 'Work Email',
      fieldNamePh: 'e.g. Hannah Lin',
      fieldRolePh: 'e.g. Product Manager',
      fieldEmailPh: 'name@northstar.co',
      fieldFinish: 'Assign Rutta Bar R1 (optional — voiceprint works without personal hardware)',
      inviteExplain: 'Teammate completes a 3-second local calibration on their Mac (raw audio stays local, never trains AI) and can pause anytime.',
      vcPromptLabel: 'Read this short phrase naturally (~3s)',
      vcPromptSample: '“Rutta R1, enroll my voiceprint locally and keep my raw audio on my Mac.”',
      vcIdle: 'Ready',
      vcSampling: 'Sampling…',
      vcDone: 'Calibrated',
      vcStartBtn: 'Sample Voice',
      vcRealMicBtn: 'Use Real Mic',
      vcResampleBtn: 'Resample',
      enrollSubmitInvite: 'Send Invite',
      enrollSubmitLive: 'Save & Enable Voiceprint',
      cancel: 'Cancel',

      // Delete Modal
      deleteTitle: 'Remove Voiceprint',
      deleteNote: 'Immediately revokes local voiceprint across all R1 units. Previously synced team notes in external apps remain intact.',
      deleteConfirmBtn: 'Remove',

      // Director Drawer
      ddTitle: 'Rutta Bar R1 · Walkthrough Demos',
      ddSub: '1-click key workflows · Press H for clean frame',
      shotHubKey: 'Hub',
      shotHubTitle: 'Sync Hub · Starlight R1 Distribution (7 Apps)',
      shotHubDesc: 'Watch tailored sync flows to Claude, Codex, Notion, HubSpot & Slack',
      shotAgentKey: 'Agent',
      shotAgentTitle: 'Agent · Ask Today & Draft to Any App',
      shotAgentDesc: 'Check why decisions were made and confirm HubSpot, Gmail or Claude drafts',
      shotAppsKey: 'Apps',
      shotAppsTitle: 'Apps & Sync · Personal & Team Scopes',
      shotAppsDesc: 'Connect tools, run AI Auto-Connect, or preview live syncs',
      shotRuleKey: 'Rule',
      shotRuleTitle: 'Custom Sync Rules · Tell R1 in Plain Words',
      shotRuleDesc: 'Describe your habit in one sentence and preview the output',
      shotGmailKey: 'Draft',
      shotGmailTitle: 'Spoken Promise → Gmail Draft & Calendar',
      shotGmailDesc: 'Drafts a quote email from your words without auto-sending',
      shotTimelineKey: 'Recap',
      shotTimelineTitle: 'Discussions · Continuous 24h Timeline',
      shotTimelineDesc: 'Review key talks and verify which apps received each note',
      shotHubspotKey: 'CRM',
      shotHubspotTitle: 'Post-Call 3m Debrief → HubSpot',
      shotHubspotDesc: 'Logs desk debrief blockers onto the matched Deal & Slack',
      shotSoloKey: 'Solo',
      shotSoloTitle: 'Solo Thoughts → Apple Notes (Local Only)',
      shotSoloDesc: '100% private on your Mac — invisible to team and Admins',
      shotMyR1Key: 'R1',
      shotMyR1Title: 'My R1 · 4 Finishes & Hardware Mute Switch',
      shotMyR1Desc: 'Inspect LED states, physical mute orange mark & local cache',
      shotAdminKey: 'Team',
      shotAdminTitle: 'Admin · Team Overview & Privacy Guardrails',
      shotAdminDesc: 'Monitor shared sync health & fleet with zero raw audio access',
      shotBannerKey: 'Toast',
      shotBannerTitle: 'Trigger Quiet Desktop Sync Notification',
      shotBannerDesc: 'Shows background completion toast with 5m Make Private',
      ddToggleMenubar: 'Show macOS Menu Bar',
      ddToggleZoom: 'Fill Viewport',
      ddToggleSound: 'Hardware Click Sound',
      ddCleanMode: 'Clean Screenshot Mode (H)',
      ddReset: 'Reset Demo Data',
      undo: 'Undo'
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
