/* Rutta Bar R1 (v15) · 24h Always-On Ambient Voice Data Source & Seamless Workflow Distribution Hub
 * Core Thesis: R1 stays quietly online 24h on your Mac, stores real Voice Assets locally,
 * and silently routes context into your everyday apps & AI Agents (Claude, ChatGPT, Gmail,
 * Google Calendar, Notion, Slack, HubSpot, Apple Notes/Reminders, Asana/Linear, Cursor).
 */

window.RUTTA_I18N = {
  zh: {
    menuFile: '文件',
    menuEdit: '编辑',
    menuView: '显示',
    menuWindow: '窗口',
    menuHelp: '帮助',
    simBadge: 'bar.rutta.io',
    directorBtn: '分镜',
    switchAccountLabel: '切换体验账号',

    visLabel: '谁的 R1 可以识别我的声纹',
    visTeam: '同团队 R1',
    visSelf: '仅本机',
    visRoomOnly: '仅会议室',
    visPause: '暂停 30m',
    mbpMuteBtn: '物理静音',
    mbpPullbackBtn: '近 5 分钟转私密',

    grpWork: '个人与工作流',
    navHub: '分发中枢',
    navApps: 'App 与工作流',
    navAssets: '24h 语音时间轴',
    navMyR1: '我的 R1 与声纹',
    grpAdmin: '团队管道治理',
    navOverview: '管道与流转总览',
    navMembers: '声纹白名单',
    navDevices: '24h R1 设备池',
    navGovernance: '团队规则与隐私',

    finishNone: '纯声纹席位',
    finishSilver: '银色',
    finishSky: '天蓝',
    finishStarlight: '星光',
    finishMidnight: '午夜色',

    modeInvite: '发送本地声纹邀请',
    modeLive: '当前 Mac 当面校准',
    fieldName: '姓名',
    fieldRole: '岗位',
    fieldEmail: '工作邮箱',
    fieldFinish: '配发 Rutta Bar R1（可选，无个人硬件亦可绑定声纹）',
    inviteExplain: '成员收到邮件后，将在本人 Mac 本地完成 3 秒声纹校准（原始录音仅留本机、不用于训练模型），随时可自主退出或暂停。',
    vcPromptLabel: '请本人自然朗读以下短语（约 3 秒）',
    vcIdle: '待采样',
    vcSampling: '采样中…',
    vcDone: '校准完成',
    vcStartBtn: '开始采样',
    vcRealMicBtn: '调用麦克风',
    vcResampleBtn: '重新采样',
    cancel: '取消',
    deleteTitle: '移除成员声纹',
    deleteNote: '移除后立即注销本地声纹，所有 R1 遇到该声音均不亮灯、不转写；已投递至外部工具的团队文字记录保留。',
    deleteConfirmBtn: '确认移除',

    ddTitle: 'Rutta Bar R1 · 核心体验分镜',
    ddSub: '一键切换海外标杆工作流 · 按 H 隐藏演示标记',
    ddToggleMenubar: '显示顶部 macOS 菜单栏',
    ddToggleZoom: '窗口铺满视口',
    ddToggleSound: '物理滑键音效',
    ddCleanMode: '纯净截图模式 (H)',
    ddReset: '重置体验数据',
    undo: '撤销'
  },

  en: {
    menuFile: 'File',
    menuEdit: 'Edit',
    menuView: 'View',
    menuWindow: 'Window',
    menuHelp: 'Help',
    simBadge: 'bar.rutta.io',
    directorBtn: 'Shots',
    switchAccountLabel: 'Switch account',

    visLabel: 'Which R1 units can match my voice',
    visTeam: 'Team R1s',
    visSelf: 'My Mac only',
    visRoomOnly: 'Rooms only',
    visPause: 'Pause 30m',
    mbpMuteBtn: 'Physical mute',
    mbpPullbackBtn: 'Make last 5m private',

    grpWork: 'Voice & Flow',
    navHub: 'Live Flow Hub',
    navApps: 'Connect & Rules',
    navAssets: '24h Voice Timeline',
    navMyR1: 'My R1 & Voice',
    grpAdmin: 'Team Governance',
    navOverview: 'Pipeline Overview',
    navMembers: 'Voiceprint Roster',
    navDevices: '24h R1 Fleet',
    navGovernance: 'Rules & Privacy',

    finishNone: 'Voice seat only',
    finishSilver: 'Silver',
    finishSky: 'Sky Blue',
    finishStarlight: 'Starlight',
    finishMidnight: 'Midnight',

    modeInvite: 'Send voiceprint invite',
    modeLive: 'Calibrate on this Mac',
    fieldName: 'Full name',
    fieldRole: 'Role',
    fieldEmail: 'Work email',
    fieldFinish: 'Assign Rutta Bar R1 (optional)',
    inviteExplain: 'Teammate completes a 3-second local voiceprint calibration on their Mac (raw audio stays local, never trains AI models).',
    vcPromptLabel: 'Read this calibration line naturally (~3s)',
    vcIdle: 'Ready',
    vcSampling: 'Sampling…',
    vcDone: 'Calibrated',
    vcStartBtn: 'Sample voice',
    vcRealMicBtn: 'Use real mic',
    vcResampleBtn: 'Resample',
    cancel: 'Cancel',
    deleteTitle: 'Remove voiceprint',
    deleteNote: 'Revoked across all R1 units immediately. Previously delivered team records in external tools remain intact.',
    deleteConfirmBtn: 'Remove',

    ddTitle: 'Rutta Bar R1 · Walkthrough Shots',
    ddSub: '1-click benchmark flows · Press H for clean frame',
    ddToggleMenubar: 'Show macOS menu bar',
    ddToggleZoom: 'Fill viewport',
    ddToggleSound: 'Switch click sound',
    ddCleanMode: 'Clean frame (H)',
    ddReset: 'Reset data',
    undo: 'Undo'
  }
};

window.createInitialRuttaState = function () {
  return {
    lang: 'zh',
    // Accounts:
    // 'leo'   -> Member (Product & Systems, Midnight R1)
    // 'maya'  -> Founder / Project Lead + Workspace Admin (Silver R1)
    // 'chloe' -> Growth & Content (Voiceprint-only seat, no personal R1)
    currentAccountId: 'leo',
    // Default First Screen: 'hub' (High-Tech Orbital Distribution Arc Stage)
    // Member: 'hub' | 'assets' (24h Ambient Timeline) | 'my-r1'
    // Admin : + 'overview' | 'members' | 'devices' | 'governance'
    activeTab: 'hub',
    selectedHubApp: 'claude',
    hubInspectorMode: 'live', // 'live' | 'routes'
    liveFlowPulse: false,
    connectingAppId: null,
    timelineDay: 'today', // 'today' | 'week'

    // V20: Unified App & Workflow Studio mode ('manual' default shows all Apps + nested workflows; 'agent' & 'prompt' expand batch/OpenClaw connectors cleanly!)
    appsConnectWay: 'manual',
    pendingUnlockAppId: null,
    connectWizardMode: 'subscribe',
    agentSelectedApps: ['claude', 'gmail', 'notion', 'hubspot', 'apple'],
    agentAllowRpa: false,
    agentRunState: 'idle', // 'idle' | 'running' | 'done'
    agentStepLog: [],
    promptHost: 'claude', // 'claude' | 'openclaw' | 'cursor'
    promptIncludeRoutes: true,
    promptHandshakeState: 'waiting', // 'waiting' | 'handshaking' | 'paired'
    manualExpandedApp: 'gmail',
    ruleCompilerInput: '',
    compiledRuleDraft: null,
    subscriptions: {
      mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
      webhookUrl: 'https://hooks.northstar.co/rutta-r1/voice-events',
      includeLocalAudioPath: false,
      events: ['voice.segment.captured', 'voice.topic.stitched', 'voice.decision.updated', 'voice.commitment.detected'],
      lastTestResult: null
    },

    showMenubar: true,
    windowZoomed: false,
    soundEnabled: true,
    cleanShot: false,

    // 24h Always-On Hardware & Local Audio State
    hwPhotoMode: 'finish', // 'finish' (actual 4-color 3D render!) | 'mounted' | 'switch' | 'closed'
    usbCallMicMode: true,
    noiseCancel: 'standard', // 'off' | 'standard' | 'strong'
    autoLimiter: true,
    localAudioCache: '7d', // '24h' | '7d' | '30d' | 'text-only'
    filteredNoiseToday: 14, // Unmatched bystanders & keyboard noise dropped locally in Mac RAM

    // Team sync guardrail: 'auto-grace' (silent auto-deliver + 5m pullback) | 'confirm-first'
    deliveryPolicy: 'auto-grace',

    // View 1: 24h Voice Assets & Where It Landed
    assetFilter: 'all', // 'all' | 'delivered' | 'nudge' | 'private'
    assetSearch: '',
    selectedAssetId: 'asset-claude-pos',
    editingAssetId: null,
    editDraft: null,
    speakerFilterId: null,
    playbackSpeed: 1,

    // View 2: Playbooks & Connectors
    playbookScopeFilter: 'all', // 'all' | 'personal' | 'team'
    selectedStackOnboarding: ['claude', 'gmail', 'notion', 'slack'],

    // Admin Overview & Fleet state
    overviewRange: 'week',
    selectedChartIdx: 3,
    enrollMode: 'invite',
    memberFilter: 'all',
    memberSearch: '',
    selectedMemberId: 'leo',
    selectedDeviceId: 'bar-silver',
    multiBarSync: false,
    visitorGateActive: false,

    // 6 Team Members (3–15 person co-located team)
    members: [
      {
        id: 'maya',
        name: 'Maya Lin',
        email: 'maya@northstar.co',
        isAdmin: true,
        color: '#2F95A0',
        role: { zh: '创始人 · 空间管理员', en: 'Founder · Admin' },
        avatar: 'assets/persona-designer-720.webp',
        initials: 'ML',
        status: 'enrolled',
        deviceId: 'bar-silver',
        visibility: 'team',
        lastHeard: { zh: '今天 15:04 · 挂断 Zoom 后桌边复盘', en: 'Today 15:04 · Post-Zoom debrief' },
        bars: [44, 76, 92, 58, 84, 50, 94, 66, 78, 46]
      },
      {
        id: 'leo',
        name: 'Leo Park',
        email: 'leo@northstar.co',
        isAdmin: false,
        color: '#1E293B',
        role: { zh: '产品与系统工程', en: 'Product & Systems' },
        avatar: null,
        initials: 'LP',
        tint: '#DCE8F2',
        status: 'enrolled',
        deviceId: 'bar-midnight',
        visibility: 'team',
        lastHeard: { zh: '今天 14:32 · 与 Maya 桌边对齐定位', en: 'Today 14:32 · Positioning sync' },
        bars: [64, 46, 86, 94, 52, 74, 60, 88, 48, 76]
      },
      {
        id: 'sam',
        name: 'Sam Rivera',
        email: 'sam@northstar.co',
        isAdmin: false,
        color: '#6366F1',
        role: { zh: 'GTM 与客户交付', en: 'GTM & Solutions' },
        avatar: 'assets/persona-researcher-720.webp',
        initials: 'SR',
        status: 'enrolled',
        deviceId: 'bar-sky',
        visibility: 'team',
        lastHeard: { zh: '今天 15:04 · 挂断 Zoom 后桌边复盘', en: 'Today 15:04 · Post-Zoom debrief' },
        bars: [48, 82, 54, 74, 90, 58, 46, 80, 84, 50]
      },
      {
        id: 'chloe',
        name: 'Chloe Wu',
        email: 'chloe@northstar.co',
        isAdmin: false,
        color: '#D97706',
        role: { zh: '内容与增长', en: 'Content & Growth' },
        avatar: 'assets/persona-teacher-720.webp',
        initials: 'CW',
        status: 'enrolled',
        deviceId: null,
        visibility: 'team',
        lastHeard: { zh: '昨天 16:40 · 白板 2 分钟排期对齐', en: 'Yesterday 16:40 · Whiteboard sync' },
        bars: [70, 48, 64, 88, 44, 82, 72, 48, 88, 56]
      },
      {
        id: 'linxi',
        name: '林溪 Hannah',
        email: 'hannah@northstar.co',
        isAdmin: false,
        color: '#6E7781',
        role: { zh: 'iOS 研发', en: 'iOS Eng' },
        avatar: null,
        initials: 'HL',
        tint: '#EDE4D7',
        status: 'invited',
        deviceId: null,
        visibility: 'team',
        lastHeard: { zh: '2 小时前发送邀请 · 待本机绑定声纹', en: 'Invited 2h ago · Pending' },
        bars: []
      },
      {
        id: 'alex',
        name: 'Alex Chen',
        email: 'alex@northstar.co',
        isAdmin: false,
        color: '#94A3B8',
        role: { zh: '外部顾问（已停用）', en: 'Former Advisor' },
        avatar: null,
        initials: 'AC',
        tint: '#E6E8EC',
        status: 'paused',
        deviceId: null,
        visibility: 'self',
        lastHeard: { zh: '上周停用', en: 'Paused last week' },
        bars: [38, 56, 70, 44, 78, 50, 62, 80, 46, 40]
      }
    ],

    // 4 Physical 24h Always-On Rutta Bar R1 Units (32.00 × 5.40 × 5.50 mm · USB-C battery-free)
    devices: [
      {
        id: 'bar-silver',
        model: 'Rutta Bar R1',
        name: { zh: 'Maya 的 MacBook Air', en: 'Maya’s MacBook Air' },
        kind: 'personal',
        ownerId: 'maya',
        finish: 'silver',
        firmware: 'v1.4.2',
        state: 'online', // 'online' | 'working' | 'muted' | 'lid_closed'
        lidStandby: true,
        usbMicActive: true,
        uptimeHours: 24,
        location: { zh: '24h 在线 · Thunderbolt 4', en: '24h online · Thunderbolt 4' }
      },
      {
        id: 'bar-midnight',
        model: 'Rutta Bar R1',
        name: { zh: 'Leo 的 MacBook Air', en: 'Leo’s MacBook Air' },
        kind: 'personal',
        ownerId: 'leo',
        finish: 'midnight',
        firmware: 'v1.4.2',
        state: 'online',
        lidStandby: true,
        usbMicActive: true,
        uptimeHours: 24,
        location: { zh: '24h 在线 · USB-C 直连', en: '24h online · Direct USB-C' }
      },
      {
        id: 'bar-sky',
        model: 'Rutta Bar R1',
        name: { zh: 'Sam 的 MacBook Air', en: 'Sam’s MacBook Air' },
        kind: 'personal',
        ownerId: 'sam',
        finish: 'sky',
        firmware: 'v1.4.2',
        state: 'lid_closed',
        lidStandby: true,
        usbMicActive: true,
        uptimeHours: 24,
        location: { zh: '合盖 24h 低功耗待机中', en: '24h lid-closed standby' }
      },
      {
        id: 'bar-room-b',
        model: 'Rutta Bar R1',
        name: { zh: '会议室 B · Mac mini', en: 'Room B · Mac mini' },
        kind: 'shared',
        ownerId: null,
        finish: 'starlight',
        firmware: 'v1.4.2',
        state: 'online',
        lidStandby: true,
        usbMicActive: true,
        uptimeHours: 24,
        location: { zh: '公共会议室 24h 常驻', en: 'Shared room · Always on' }
      }
    ],

    // 5 Overseas Benchmark Playbooks (Guided Ready-to-Use Recipes instead of Cold Switches!)
    playbooks: [
      {
        id: 'pb-claude',
        scope: 'personal',
        enabled: true,
        apps: ['claude', 'chatgpt'],
        title: { zh: 'AI 外脑零前情记忆', en: 'Zero-Prompt AI Memory' },
        trigger: { zh: '全天关于同一项目的桌边讨论与灵感碎片', en: 'Same-topic desk talks & solo thoughts across 24h' },
        action: { zh: '自动缝合语境并注入 Claude Project / ChatGPT 记忆，回去直接接着深聊', en: 'Stitches fragments into Claude Project / ChatGPT memory automatically' },
        safety: { zh: '仅同步至你授权的个人或项目空间，绝不用于模型训练', en: 'Only syncs to authorized spaces · Never trains AI models' },
        deliveriesToday: 3,
        lastTriggered: { zh: '14:32 · Claude「R1 Product Core」', en: '14:32 · Claude "R1 Product Core"' },
        demo: {
          when: '上午 10:15 零散灵感 + 下午 14:20 与领导桌边讨论',
          spoken: '“我觉得 R1 后台不该做成重型会议软件，它应该是一个 24 小时静默数据源，把刚聊完的定位直接同步进我的 Claude，我回工位就能接着深化。”',
          destAppId: 'claude',
          destHeader: 'Claude · Project「R1 Product Core」记忆已自动更新',
          resultTitle: '新写入记忆：R1 后台定调为 24h 语音数据源 + 轻量化分发中枢',
          resultProps: [
            { k: '自动缝合', v: '合并了 10:15 与 14:20 两段语境' },
            { k: '回到 Claude 直接问', v: '“按刚才我和 Maya 聊的定位，输出极简后台方案”' }
          ]
        }
      },
      {
        id: 'pb-gmail',
        scope: 'personal',
        enabled: false,
        apps: ['gmail', 'gcal'],
        title: { zh: '嘴上一说，邮箱与日历兜底', en: 'Spoken Promise → Gmail Draft & Calendar' },
        trigger: { zh: '口头承诺「晚点发邮件给你 / 下周约个时间」', en: 'Saying "I’ll email you later" or "Let’s meet Tuesday"' },
        action: { zh: '按你原话生成 Gmail 草稿 + Google Calendar 预占日程', en: 'Prepares a Gmail Draft & Google Calendar hold in your exact words' },
        safety: { zh: '仅存草稿箱等待你点击发送，绝不替你自动外发邮件', en: 'Drafts only — never sends emails automatically' },
        deliveriesToday: 0,
        lastTriggered: { zh: '待启用 · 刚命中 1 条口头报价承诺', en: 'Ready · Matched 1 spoken quote promise' },
        demo: {
          when: '上午 11:15 工位旁 45 秒站立对话',
          spoken: '“行，今晚我把 10 台 R1 早鸟报价（$79/台，首 3 个月 $7.20/人）发邮件给 Acme 的 Sarah，再顺手约个下周二下午三点拉 Alex 对齐。”',
          destAppId: 'gmail',
          destHeader: 'Gmail 草稿箱（待你点发送）+ Google Calendar 预占',
          resultTitle: '草稿：Updated Rutta Bar R1 Early-Access Quote (10 units)',
          resultProps: [
            { k: '收件人', v: 'sarah@acme-design.io' },
            { k: '正文准确数字', v: '10 台 $79/台 + 首 3 月 $7.20/人' },
            { k: '日历已预占', v: '下周二 15:00 – 15:30（含 Alex）' }
          ]
        }
      },
      {
        id: 'pb-hubspot',
        scope: 'team',
        enabled: true,
        apps: ['hubspot', 'slack'],
        title: { zh: 'Zoom 挂断后桌边 3 分钟真话回写 CRM', en: 'Post-Zoom 3m Desk Debrief → HubSpot' },
        trigger: { zh: '挂断 Zoom 客户通话后，工位旁 2–5 分钟真实复盘', en: 'Desk debrief right after hanging up a client Zoom call' },
        action: { zh: '提炼真实卡点与推进动作写入 HubSpot Deal Note，并同步 Slack #deals', en: 'Logs real blockers to HubSpot Deal Timeline + posts to Slack #deals' },
        safety: { zh: '私密底价评估可随时一键拦截，绝不推往 CRM', en: 'Private pricing chats stay isolated — never sent to CRM' },
        deliveriesToday: 2,
        lastTriggered: { zh: '15:08 · HubSpot「Acme Corp」', en: '15:08 · HubSpot "Acme Corp"' },
        demo: {
          when: '下午 15:04 刚挂断 Acme 客户视频会后 3 分钟',
          spoken: '“刚电话里没说透，其实 Acme 根本不是嫌贵，他们真正卡点是怕线上录音上传云端外泄。我们今晚发一份本地存储白皮书，周四再演示 15 分钟。”',
          destAppId: 'hubspot',
          destHeader: 'HubSpot · 商机「Acme Corp」时间线备注 + Slack #deals',
          resultTitle: '自动关联商机 Acme Corp：写入真实卡点与下一步动作',
          resultProps: [
            { k: '真实卡点', v: '担忧线上录音外泄，要求原声留本机' },
            { k: '下一步动作', v: '今晚发本地存储白皮书，周四 15m 演示' },
            { k: '同步播报', v: 'Slack #deals-war-room' }
          ]
        }
      },
      {
        id: 'pb-notion-team',
        scope: 'team',
        enabled: true,
        apps: ['notion', 'slack', 'linear'],
        title: { zh: '办公室 2 分钟口头改期，全组无会对齐', en: '2m Whiteboard Pivot → Notion, Slack & Linear' },
        trigger: { zh: '多台 R1 在场达成排期改动或需求拍板', en: 'Multi-R1 in-person decision or launch date shift' },
        action: { zh: '自动更新 Notion 排期库与团队待办、顺延 Linear/Asana，并播报 Slack 远程队友', en: 'Updates Notion roadmap & tasks, shifts Linear/Asana, alerts remote team in Slack' },
        safety: { zh: '多台 R1 自动去重为 1 份，5 分钟内随时可撤回为私密', en: 'Multi-R1 deduplicated · Pull back to private within 5m' },
        deliveriesToday: 4,
        lastTriggered: { zh: '昨天 16:42 · Notion Q4 排期 + Slack', en: 'Yesterday 16:42 · Notion + Slack' },
        demo: {
          when: '昨天 16:40 白板前 2 分钟口头拍板',
          spoken: '“等硬件小批压测结果吧，Q4 上线从 12 月 3 号顺延到 12 月 10 号，Linear 那个任务也顺延一周，别忘了跟远程的 Chloe 说一声。”',
          destAppId: 'notion',
          destHeader: 'Notion「Q4 排期表」直接改原卡片（绝不新建重复项）',
          resultTitle: '已更新原排期：R1 Firmware Launch（12/3 ➔ 12/10）',
          resultProps: [
            { k: '日期变更', v: '12 月 3 日 ➔ 12 月 10 日' },
            { k: '联动顺延', v: 'Linear RUT-48 已同步顺延 7 天' },
            { k: '已通知远程队友', v: 'Slack #product 自动播报变更卡' }
          ]
        }
      },
      {
        id: 'pb-apple-solo',
        scope: 'personal',
        enabled: true,
        apps: ['apple', 'cursor'],
        title: { zh: 'Mac 个人 24h 随口分拣盒', en: '24h Solo Thought Router (Local Only)' },
        trigger: { zh: '独处对着 Mac 自言自语的灵感、提醒与技术想法', en: 'Solo reminders, sparks & dev thoughts spoken near Mac' },
        action: { zh: '按语义静默分流进 Apple Reminders、Apple Notes 与本机 Cursor MCP', en: 'Routes into Apple Reminders, Apple Notes & local Cursor MCP' },
        safety: { zh: '100% 锁死为个人私密，管理员与团队空间永远不可见', en: '100% private to you — invisible to team & Admins' },
        deliveriesToday: 2,
        lastTriggered: { zh: '09:43 · Apple Reminders + Notes', en: '09:43 · Apple Reminders + Notes' },
        demo: {
          when: '上午 09:42 独自在工位对着 Mac 随口念叨',
          spoken: '“对了，下午五点前一定记得把 rutta.io 域名续费了；还有弱网重传退避间隔改成 15 秒应该能省电 20%，先记下来。”',
          destAppId: 'apple',
          destHeader: '本机自动拆两路：Apple 提醒事项 + Apple 备忘录（零云端）',
          resultTitle: '一句自言自语自动分拣成 2 条本机私密记录',
          resultProps: [
            { k: 'Apple 提醒事项', v: '今日 17:00 闹钟 · 续费 rutta.io 域名' },
            { k: 'Apple 备忘录', v: '灵感箱 · 弱网重传退避改 15 秒省电 20%' },
            { k: '隐私边界', v: '🔒 仅本机可见，管理员永远不可见' }
          ]
        }
      },
      {
        id: 'pb-dev-mcp',
        scope: 'team',
        enabled: true,
        apps: ['cursor', 'linear', 'notion'],
        title: { zh: '工位口述评审 → Coding Agent 直接接手', en: 'Desk Tech Review → Cursor / Claude Code MCP' },
        trigger: { zh: '研发在工位旁讨论 Bug 根因、声学阈值或接口微调', en: 'Engineering desk talks about bugs, thresholds or API tweaks' },
        action: { zh: '通过本地 MCP 同步最新上下文给 Cursor / Claude Code，并回写 Linear / Notion', en: 'Streams fresh context via MCP to Cursor / Claude Code & syncs Linear / Notion' },
        safety: { zh: '仅同步研发确认的工程切片，绝不上传源代码或个人对话', en: 'Engineering context only — never uploads source code or personal talks' },
        deliveriesToday: 2,
        lastTriggered: { zh: '周一 16:20 · Linear R1-108 已自动结单', en: 'Mon 16:20 · Linear R1-108 auto-closed' },
        demo: {
          when: '周一 16:20 研发在工位旁讨论键盘声抑噪验证结果',
          spoken: '“15.7mm 双孔基线的键盘声门禁阈值调到 0.86 后误触发归零了，R1-108 这张单子可以直接关掉，参数同步给 Cursor 方便写下一版固件。”',
          destAppId: 'cursor',
          destHeader: 'Cursor 本机上下文已更新 + Linear R1-108 自动结单',
          resultTitle: '工程决策自动接力：Cursor 立即可读 + Linear 自动改状态',
          resultProps: [
            { k: 'Linear 同步', v: 'R1-108 状态 In Progress ➔ Done' },
            { k: 'Cursor 可直接引用', v: '声学阈值 0.86 实测零误触发参数' }
          ]
        }
      }
    ],

    // Mainstream Overseas Apps & Agent Connectors (with concise trust guardrails & authentic schemas)
    connectors: [
      {
        id: 'claude', name: 'Claude', mark: 'C', cls: 'tm-claude', kind: 'AI Agent · MCP & Projects',
        connected: true, authChannel: 'local-mcp', target: 'Project · R1 Product Core', mode: 'MCP + Projects', scope: 'personal',
        trustBrief: '仅同步授权 Project · 不读取其他聊天',
        allowedScopes: ['同步授权项目的讨论摘要至 Project Knowledge', '通过本机 MCP 提供低延迟上下文召回'],
        deniedScopes: ['绝不读取其他项目或私密聊天记录', '绝不上传原始录音用于模型训练'],
        discoveredTargets: ['Project · R1 Product Core', 'Project · Q4 Growth', 'Personal Memory']
      },
      {
        id: 'chatgpt', name: 'ChatGPT', mark: 'G', cls: 'tm-chatgpt', kind: 'AI Agent · Memory & Projects',
        connected: true, authChannel: 'oauth', target: 'Personal & Team Projects', mode: 'Connector Sync', scope: 'personal',
        trustBrief: '仅同步指定项目 · 不读临时对话',
        allowedScopes: ['仅同步你指定的项目上下文摘要', '自动识别可用的 ChatGPT 项目空间'],
        deniedScopes: ['绝不读取你的临时私密对话', '绝不用于模型训练'],
        discoveredTargets: ['Personal Projects', 'Northstar Team Space']
      },
      {
        id: 'gmail', name: 'Gmail', mark: 'M', cls: 'tm-gmail', kind: 'Google Workspace',
        connected: false, authChannel: 'oauth', target: 'Drafts Only · Calendar Hold', mode: 'OAuth Drafts', scope: 'personal',
        trustBrief: '仅写草稿与日程预占 · 绝不代发邮件',
        allowedScopes: ['仅在 Gmail Drafts 生成草稿并匹配通讯录收件人', '查看 Google Calendar Free/Busy 空档创建待确认日程'],
        deniedScopes: ['绝不自动发送邮件（无发信权限）', '绝不改动或取消已有会议'],
        discoveredTargets: ['Drafts 草稿箱', 'Label: R1 Follow-ups']
      },
      {
        id: 'gcal', name: 'Google Calendar', mark: '31', cls: 'tm-gcal', kind: 'Google Workspace',
        connected: false, authChannel: 'oauth', target: 'Primary Calendar Holds', mode: 'OAuth Events', scope: 'personal',
        trustBrief: '仅查空档与预占 · 不改已有日程',
        allowedScopes: ['仅查看空闲时间并创建待确认日程', '自动填入对话中提到的参会同事'],
        deniedScopes: ['绝不改动或取消你已确认的会议', '绝不未经确认向外发日程邀请'],
        discoveredTargets: ['Primary Calendar', 'Northstar Team Sync']
      },
      {
        id: 'notion', name: 'Notion', mark: 'N', cls: 'tm-notion', kind: 'Team Databases & Wiki',
        connected: true, authChannel: 'oauth', target: 'Northstar Workspace', mode: 'Schema CRUD', scope: 'team',
        trustBrief: '仅读写勾选库与页面 · 绝不删页',
        allowedScopes: ['按真实表头向勾选的 Database 写入或更新属性', '向指定 Wiki Page 追加决策 Callout'],
        deniedScopes: ['绝不触碰未勾选的个人私密页面', '绝不执行删除页面操作'],
        discoveredTargets: ['Tasks 团队待办库 (DB)', 'Q4 Roadmap 排期表 (DB)', 'Wiki · 产品定位与决策 (Page)', '用户原声库 VoC (DB)']
      },
      {
        id: 'slack', name: 'Slack', mark: '#', cls: 'tm-slack', kind: 'Team Channels',
        connected: true, authChannel: 'oauth', target: '#product, #deals-war-room', mode: 'Block Kit Cards', scope: 'team',
        trustBrief: '仅推指定公开频道 · 不读私聊',
        allowedScopes: ['仅向你指定的公开频道发送精简 Block Kit 卡片', '读取可选的公开频道列表'],
        deniedScopes: ['绝不监听或读取你的私聊 DM 消息', '绝不 @channel 全员打扰'],
        discoveredTargets: ['#product', '#deals-war-room', '#engineering-r1', '#customer-feedback']
      },
      {
        id: 'hubspot', name: 'HubSpot', mark: 'H', cls: 'tm-hubspot', kind: 'CRM · Deals',
        connected: true, authChannel: 'oauth', target: 'Deals · Timeline & Fields', mode: 'CRM Upsert', scope: 'team',
        trustBrief: '仅写商机备注与 Next Step · 不改金额',
        allowedScopes: ['按客户名匹配 Deals，写入 Timeline Notes 与 Next Step', '同步会后真实卡点与推进动作'],
        deniedScopes: ['绝不修改合同金额或删除商机', '私密底价讨论绝不外发至 CRM'],
        discoveredTargets: ['Deals · Timeline Notes', 'Deals · Next Step', 'Contacts · Call Log']
      },
      {
        id: 'apple', name: 'Apple Notes & Reminders', mark: 'A', cls: 'tm-apple', kind: 'macOS Native (Local)',
        connected: true, authChannel: 'local-ipc', target: 'iCloud Local Vault', mode: 'macOS IPC · 0ms', scope: 'personal',
        trustBrief: '0ms 本机直写 · 零云端 · 管理员不可见',
        allowedScopes: ['通过本机 macOS IPC 写入 Reminders 与 Notes', '自动区分定时提醒与零散灵感'],
        deniedScopes: ['全程 100% 不经过云端服务器', '团队空间与管理员永远不可见'],
        discoveredTargets: ['Reminders · 今日行动', 'Notes · 24h 灵感箱', 'Notes · 产品随记']
      },
      {
        id: 'linear', name: 'Linear', mark: 'L', cls: 'tm-linear', kind: 'Issue Tracking',
        connected: true, authChannel: 'oauth', target: 'Northstar · Sprint R1', mode: 'Issue Sync', scope: 'team',
        trustBrief: '仅更新 Issue 状态与备注 · 绝不删单',
        allowedScopes: ['按口述编号创建或更新 Linear Issue 状态', '同步 Cycle 排期与验证记录'],
        deniedScopes: ['禁止删除历史 Issue 或修改团队权限'],
        discoveredTargets: ['Northstar · Sprint R1', 'Firmware & Acoustics Backlog']
      },
      {
        id: 'cursor', name: 'Cursor & Linear', mark: '>_', cls: 'tm-cursor', kind: 'Local MCP & Issues',
        connected: true, authChannel: 'local-mcp', target: 'Local MCP + Sprint R1', mode: 'Local MCP · 12ms', scope: 'personal',
        trustBrief: '仅共享工程评审摘要 · 绝不上传源码',
        allowedScopes: ['向 ~/.cursor/mcp.json 暴露本机 @rutta-r1 上下文', '同步更新 Linear Issue State 与验证评论'],
        deniedScopes: ['绝不读取或上传本地源代码仓库', '仅本机端口通信，零外网中转'],
        discoveredTargets: ['~/.cursor/mcp.json (Local)', 'Linear · Sprint R1']
      }
    ],

    // V21: Authentic Official App Feature Taxonomy (Real Product Feature Names — Zero Example Fluff on Cards!)
    appRoutes: {
      notion: [
        {
          id: 'rt-notion-tasks',
          enabled: true,
          op: 'CREATE',
          opCls: 'op-create',
          feature: 'Database · Tasks',
          scopeTag: '团队待办库',
          name: { zh: 'Database · Tasks', en: 'Database · Tasks' },
          capability: { zh: '新建任务项并自动填充 Assignee / Due / Status', en: 'Create task rows with Assignee, Due & Status' },
          trigger: { zh: '多人协作中拍板的待办与分工', en: 'Assigned action items in team talks' },
          target: 'Tasks 团队待办库 (DB)',
          targetOpts: ['Tasks 团队待办库 (DB)', 'Sprint R1 任务看板 (DB)', '个人待办收件箱 (DB)'],
          fields: ['Title', 'Assignee', 'Due Date', 'Status'],
          samplePreview: { zh: '新建任务行并填充 Assignee / Due / Status', en: 'New task row with Assignee & Due' }
        },
        {
          id: 'rt-notion-roadmap',
          enabled: true,
          op: 'QUERY + UPDATE',
          opCls: 'op-update',
          feature: 'Database · Roadmap',
          scopeTag: 'Q4 排期表',
          name: { zh: 'Database · Roadmap', en: 'Database · Roadmap' },
          capability: { zh: '定位已有 Page 原地更新 Target Date，不建重复行', en: 'Locate existing Page & update Target Date in place' },
          trigger: { zh: '讨论到上线日期延后、提前或变更里程碑', en: 'Launch date or milestone change' },
          target: 'Q4 Roadmap 排期表 (DB)',
          targetOpts: ['Q4 Roadmap 排期表 (DB)', '产品发布日历 (DB)'],
          fields: ['Match Page', 'Target Date', 'Comment'],
          samplePreview: { zh: '原地更新 Target Date，零重复行', en: 'In-place Target Date update (0 duplicates)' }
        },
        {
          id: 'rt-notion-wiki',
          enabled: true,
          op: 'APPEND',
          opCls: 'op-append',
          feature: 'Wiki Page',
          scopeTag: '产品决策页',
          name: { zh: 'Wiki Page', en: 'Wiki Page' },
          capability: { zh: '向指定文档追加结构化 Callout 结论与时间轴溯源', en: 'Append structured Callout blocks with timeline citation' },
          trigger: { zh: '产品定位、定价或方案拍板结论', en: 'Product thesis or pricing decisions' },
          target: 'Wiki · 产品定位与决策 (Page)',
          targetOpts: ['Wiki · 产品定位与决策 (Page)', 'Northstar 团队周报 (Page)'],
          fields: ['Callout Block', 'Timestamp Citation'],
          samplePreview: { zh: '向 Wiki 追加结构化 Callout 结论块', en: 'Append Callout block to Wiki' }
        }
      ],
      claude: [
        {
          id: 'rt-claude-memory',
          enabled: true,
          op: 'UPSERT',
          opCls: 'op-update',
          feature: 'Project Knowledge',
          scopeTag: 'R1 Product Core',
          name: { zh: 'Project Knowledge', en: 'Project Knowledge' },
          capability: { zh: '按主题跨时段融合语境，回 Claude 免前情续聊', en: 'Merge stitched topic context into Project Knowledge' },
          trigger: { zh: '同一主题的全天灵感碎片与桌边对齐', en: 'Same-topic thoughts & desk alignments' },
          target: 'Project · R1 Product Core',
          targetOpts: ['Project · R1 Product Core', 'Project · Q4 Growth', 'Personal Memory'],
          fields: ['Topic Merge', 'Continue Prompt'],
          samplePreview: { zh: '增量融合进 Project Knowledge 知识库', en: 'Upsert into Project Knowledge' }
        },
        {
          id: 'rt-claude-mcp',
          enabled: true,
          op: 'SUBSCRIBE',
          opCls: 'op-stream',
          feature: 'Local MCP Server',
          scopeTag: 'localhost:41730',
          name: { zh: 'Local MCP Server', en: 'Local MCP Server' },
          capability: { zh: '对话中按需即时召回本机语音摘要 · 12 ms 响应', en: 'On-demand local voice context recall in 12 ms' },
          trigger: { zh: '在 Claude 对话里询问近期沟通上下文', en: 'Asking Claude about recent conversations' },
          target: 'mcp://localhost:41730/rutta-r1',
          targetOpts: ['mcp://localhost:41730/rutta-r1'],
          fields: ['Local stdio/MCP', '12 ms Recall'],
          samplePreview: { zh: '12 ms 本机 MCP 实时上下文召回', en: '12 ms local MCP recall' }
        }
      ],
      gmail: [
        {
          id: 'rt-gmail-draft',
          enabled: false,
          op: 'CREATE DRAFT',
          opCls: 'op-create',
          feature: 'Gmail · Drafts',
          scopeTag: '草稿箱',
          name: { zh: 'Gmail · Drafts', en: 'Gmail · Drafts' },
          capability: { zh: '按口头承诺自动匹配收件人并拟稿，绝不代发', en: 'Auto-compose Drafts from verbal promises — never sends' },
          trigger: { zh: '说出“今晚发报价给 XX / 晚点回你邮件”', en: 'Saying "I will email you the quote"' },
          target: 'Drafts 草稿箱',
          targetOpts: ['Drafts 草稿箱', 'Label: R1 Follow-ups'],
          fields: ['To', 'Subject', 'Draft Body'],
          samplePreview: { zh: '在 Drafts 生成待发送报价草稿', en: 'Create draft in Gmail Drafts' }
        },
        {
          id: 'rt-gcal-hold',
          enabled: false,
          op: 'INSERT HOLD',
          opCls: 'op-append',
          feature: 'Google Calendar · Events',
          scopeTag: '主日历',
          name: { zh: 'Google Calendar · Events', en: 'Google Calendar · Events' },
          capability: { zh: '查询 Free/Busy 空档并创建带参会人的待确认日程', en: 'Check Free/Busy & insert tentative Calendar hold' },
          trigger: { zh: '提到“下周二拉上 Alex 对齐一下”', en: 'Mentioning a meeting slot & guests' },
          target: 'Primary Calendar',
          targetOpts: ['Primary Calendar', 'Northstar Team Sync'],
          fields: ['Free/Busy', 'Time Slot', 'Guests'],
          samplePreview: { zh: '在 Primary Calendar 预占待确认日程', en: 'Insert tentative Calendar hold' }
        }
      ],
      hubspot: [
        {
          id: 'rt-hs-note',
          enabled: true,
          op: 'SEARCH + CREATE',
          opCls: 'op-create',
          feature: 'Deals · Timeline Notes',
          scopeTag: '商机时间线',
          name: { zh: 'Deals · Timeline Notes', en: 'Deals · Timeline Notes' },
          capability: { zh: '按客户名自动关联对应商机，写入会后复盘备注', en: 'Match Deal by account & log post-call Timeline Note' },
          trigger: { zh: '挂断客户通话后工位旁 2–5 分钟真实复盘', en: '2-5m desk debrief after client call' },
          target: 'Deals · Timeline Notes',
          targetOpts: ['Deals · Timeline Notes', 'Contacts · Call Log'],
          fields: ['Deal Match', 'Blocker', 'Timeline Note'],
          samplePreview: { zh: '自动匹配商机并写入 Timeline Note', en: 'Log Timeline Note on matched Deal' }
        },
        {
          id: 'rt-hs-nextstep',
          enabled: true,
          op: 'UPDATE',
          opCls: 'op-update',
          feature: 'Deals · Next Step',
          scopeTag: '商机属性',
          name: { zh: 'Deals · Next Step', en: 'Deals · Next Step' },
          capability: { zh: '同步刷新 Next Step 属性字段，锁定金额不改动', en: 'Update Next Step property without touching Amount' },
          trigger: { zh: '明确提到发安全白皮书 / 安排技术演示', en: 'Clear next step stated in debrief' },
          target: 'Deals · Next Step',
          targetOpts: ['Deals · Next Step', 'Deals · Stage Note'],
          fields: ['Next Step', 'Amount Locked'],
          samplePreview: { zh: '刷新 Next Step 属性字段，金额锁定', en: 'Update Next Step property' }
        }
      ],
      slack: [
        {
          id: 'rt-slack-prod',
          enabled: true,
          op: 'POST CARD',
          opCls: 'op-append',
          feature: 'Channel · Block Kit',
          scopeTag: '#product',
          name: { zh: 'Channel · Block Kit', en: 'Channel · Block Kit' },
          capability: { zh: '排期与需求拍板推送精简变更卡片，绝不 @channel', en: 'Post concise Block Kit summary card without @channel' },
          trigger: { zh: '办公室多台 R1 达成排期/需求调整', en: 'In-person schedule or scope pivot' },
          target: '#product',
          targetOpts: ['#product', '#engineering-r1', '#customer-feedback'],
          fields: ['Block Kit Card', 'Notion / Linear Link'],
          samplePreview: { zh: '向 #product 推送精简变更卡片', en: 'Post Block Kit card to #product' }
        },
        {
          id: 'rt-slack-deals',
          enabled: true,
          op: 'POST CARD',
          opCls: 'op-append',
          feature: 'Channel · Alerts',
          scopeTag: '#deals-war-room',
          name: { zh: 'Channel · Alerts', en: 'Channel · Alerts' },
          capability: { zh: '高意向商机卡点即时同步作战频道并关联 CRM', en: 'Sync high-intent Deal blockers into War Room channel' },
          trigger: { zh: '客户复盘命中高意向商机卡点', en: 'High-intent deal blocker detected' },
          target: '#deals-war-room',
          targetOpts: ['#deals-war-room', '#product'],
          fields: ['Account', 'Blocker', 'CRM Link'],
          samplePreview: { zh: '同步商机卡点至 #deals-war-room', en: 'Post Deal alert to #deals-war-room' }
        }
      ],
      apple: [
        {
          id: 'rt-apple-rem',
          enabled: true,
          op: 'CREATE (LOCAL)',
          opCls: 'op-create',
          feature: 'Reminders · 提醒列表',
          scopeTag: '今日行动',
          name: { zh: 'Reminders · 提醒列表', en: 'Reminders · Lists' },
          capability: { zh: '解析时间点在本机创建定时提醒 · 0 ms 零云端', en: 'Create timed local Reminder via macOS IPC (0 ms)' },
          trigger: { zh: '独处提到“下午五点前 / 明天记得…”', en: 'Solo reminders with time cues' },
          target: 'Reminders · 今日行动',
          targetOpts: ['Reminders · 今日行动', 'Reminders · 个人清单'],
          fields: ['Title', 'Alarm Time', 'Local IPC'],
          samplePreview: { zh: '本机写入 Reminders 定时提醒', en: 'Create local macOS Reminder' }
        },
        {
          id: 'rt-apple-note',
          enabled: true,
          op: 'APPEND (LOCAL)',
          opCls: 'op-append',
          feature: 'Notes · 备忘录文件夹',
          scopeTag: '24h 灵感箱',
          name: { zh: 'Notes · 备忘录文件夹', en: 'Notes · Folders' },
          capability: { zh: '按时间戳静默归档独白灵感，严格本机私密隔离', en: 'Append timestamped solo insights privately on Mac' },
          trigger: { zh: '自言自语的产品/工程优化点子', en: 'Spoken product or technical sparks' },
          target: 'Notes · 24h 灵感箱',
          targetOpts: ['Notes · 24h 灵感箱', 'Notes · 产品随记'],
          fields: ['Timestamp', 'Private Vault'],
          samplePreview: { zh: '本机归档灵感至 Apple Notes', en: 'Append private note on Mac' }
        }
      ],
      cursor: [
        {
          id: 'rt-cursor-mcp',
          enabled: true,
          op: 'MCP CONTEXT',
          opCls: 'op-stream',
          feature: 'Cursor · MCP Context',
          scopeTag: '@rutta-r1',
          name: { zh: 'Cursor · MCP Context', en: 'Cursor · MCP Context' },
          capability: { zh: 'Composer 直接引用 @rutta-r1 评审参数与工程决策', en: 'Reference @rutta-r1 engineering context inside Composer' },
          trigger: { zh: '研发讨论声学参数、Bug 根因或接口改动', en: 'Engineering desk discussions' },
          target: '~/.cursor/mcp.json (Local)',
          targetOpts: ['~/.cursor/mcp.json (Local)', 'Claude Code CLI MCP'],
          fields: ['MCP Resource', 'Parameters'],
          samplePreview: { zh: '暴露 @rutta-r1 本机工程上下文', en: 'Expose @rutta-r1 local MCP context' }
        },
        {
          id: 'rt-linear-sync',
          enabled: true,
          op: 'UPDATE',
          opCls: 'op-update',
          feature: 'Linear · Issues',
          scopeTag: 'Sprint R1',
          name: { zh: 'Linear · Issues', en: 'Linear · Issues' },
          capability: { zh: '按口述编号自动流转 Issue State 并回写验证数据', en: 'Transition Linear Issue State & attach test summary' },
          trigger: { zh: '提到某个 Issue 编号或验证已通过', en: 'Mentioning Linear issue status' },
          target: 'Northstar · Sprint R1',
          targetOpts: ['Northstar · Sprint R1', 'Firmware & Acoustics Backlog'],
          fields: ['Issue ID', 'State', 'Comment'],
          samplePreview: { zh: '自动流转 Linear Issue 状态并附验证摘要', en: 'Update Linear Issue state' }
        }
      ]
    },

    // 24h Continuous Voice Assets (Authentic Data Source Ledger + Real Embedded Destination Cards!)
    assets: [
      {
        id: 'asset-claude-pos',
        timelineDay: 'today',
        hourPos: 14.33,
        stitchFromHour: 10.25,
        dayGroup: { zh: '今天 · 24h 连续拾音流', en: 'Today · 24h Ambient Stream' },
        visibility: 'team', // 'team' | 'private'
        playbookId: 'pb-claude',
        stitchedSpan: { zh: '自动缝合 2 个时段（10:15 灵感 35s + 14:20 桌边对齐 11m）', en: 'Stitched 2 moments (10:15 spark 35s + 14:20 desk talk 11m)' },
        capturedBars: ['bar-silver', 'bar-midnight'],
        when: { zh: '14:20', en: '14:20' },
        dateFull: { zh: '今天 14:20 · 工位桌边', en: 'Today 14:20 · Desk side' },
        duration: '11:42',
        durationSec: 702,
        pinPct: 52,
        pinLabel: { zh: '06:04 定调数据源定位', en: '06:04 Lock Data Source Thesis' },
        shortTitle: { zh: '与 Maya 对齐：R1 后台定调轻量数据源', en: 'Sync w/ Maya: Lightweight Data Source' },
        title: { zh: 'R1 后台定调为 24h 语音数据源，丝滑流向 Claude 与 Notion', en: 'Position R1 console as a 24h Voice Source feeding Claude & Notion' },
        keyFact: {
          kicker: { zh: '跨时段缝合结论 · 已静默流向日常工具', en: 'STITCHED ACROSS 24H · DELIVERED TO DAILY APPS' },
          before: { zh: '重型会议协作软件', en: 'Heavy meeting workspace' },
          after: { zh: '24h 轻量数据源 + 分发管道', en: '24h Voice Source + Router' },
          note: { zh: '上午 10:15 的零散灵感与下午 14:20 桌边共识已合并，无需打开后台即可在 Claude 继续深化', en: 'Morning thought + afternoon alignment merged automatically into Claude memory' }
        },
        participants: [
          { memberId: 'maya', sharePct: 54 },
          { memberId: 'leo', sharePct: 46 }
        ],
        // Real Embedded Destination Results ("Where It Landed ✓")
        deliveries: [
          {
            appId: 'claude',
            appName: 'Claude',
            badge: { zh: 'Project 记忆已注入 · 14:32', en: 'Project Memory Updated · 14:32' },
            destTitle: 'Project · R1 Product Core',
            bodyLines: [
              { zh: '核心定位：R1 后台是 24h 静默数据源，不抢占用户现有工作流', en: 'Core thesis: 24h silent voice source, never replaces daily tools' },
              { zh: '优先终点：Claude / ChatGPT、Gmail & 日历、Notion、Slack、HubSpot、Apple Notes', en: 'Mainstream destinations: Claude/ChatGPT, Gmail/Cal, Notion, Slack, HubSpot, Apple Notes' },
              { zh: '冷启动机制：用标杆配方卡片 + 真实口头瞬间事后轻推', en: 'Activation: Ready-to-use Playbooks + contextual nudges' }
            ],
            promptHint: { zh: '在 Claude 中免前情继续：“按刚才我和 Maya 聊的定位，输出 3 模块极简后台方案”', en: 'Continue in Claude with zero backstory: "Draft the 3-module architecture based on our talk"' },
            ctaLabel: { zh: '在 Claude 中继续聊 ↗', en: 'Open in Claude ↗' }
          },
          {
            appId: 'notion',
            appName: 'Notion',
            badge: { zh: '已追加团队待办 · 14:32', en: 'Added Team To-Dos · 14:32' },
            destTitle: 'Northstar Wiki · R1 产品定位与待办',
            bodyLines: [
              { zh: '☐ 将 R1 后台精简为「24h 语音资产 + 标杆配方 + 硬件隐私」三层', en: '☐ Slim R1 console to 24h Assets, Playbooks & Privacy' },
              { zh: '☐ 补齐 4 色 R1 官方 3D 机身实图与顶部 5 分钟转私密入口', en: '☐ Add 4-finish R1 3D renders & menu bar 5m private pullback' }
            ],
            ctaLabel: { zh: '在 Notion 中打开 ↗', en: 'Open in Notion ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '10:15', actorId: null, zh: 'Leo 本机 R1 静默捕获 35 秒个人灵感片段（本机存储，待合并）', en: 'Local R1 captured 35s solo thought (stored locally)' },
          { time: '14:20', actorId: null, zh: '2 台 R1（Maya · Leo）自动去重合并，并识别与 10:15 片段属同一话题自动缝合', en: '2 R1 units merged and stitched with 10:15 fragment on same topic' },
          { time: '14:32', actorId: null, zh: '命中配方「AI 外脑零前情记忆」→ 已静默推送至 Claude Project 与 Notion 团队待办', en: 'Matched "Zero-Prompt AI Memory" → pushed to Claude Project & Notion' }
        ],
        transcript: [
          { sec: 12, ts: '10:15 · 片段 1', speakerId: 'leo', zh: '刚想明白一件事，我们之前把 R1 后台做得太重了，没人想每天再多开一个软件勾待办。', en: 'Just realized our console is way too heavy—nobody wants another task app.' },
          { sec: 185, ts: '14:23 · 片段 2', speakerId: 'maya', zh: '对，R1 后台本质上就是一个 24 小时在线的语音数据源，真实存下来，然后丝滑分发到大家本来就在用的工具里。', en: 'Exactly. R1 is a 24h always-on voice data source routing seamlessly into tools people already live in.' },
          { sec: 364, ts: '14:26 · 片段 2', speakerId: 'leo', zh: '比如今天咱俩聊完，内容直接进我的 Claude Project 记忆里，我回工位打开 Claude 就能直接接着深化方案，待办直接落进 Notion。', en: 'Right—after we talk, it lands straight in my Claude Project memory so I can continue there, and to-dos land in Notion.' },
          { sec: 540, ts: '14:29 · 片段 2', speakerId: 'maya', zh: '而且一定要配合标杆配方卡片和事后轻推，让新用户插上 R1 不用费劲配置，自然用起来。', en: 'And use ready-made Playbooks plus contextual nudges so new users activate effortlessly.' }
        ]
      },
      {
        id: 'asset-gmail-nudge',
        timelineDay: 'today',
        hourPos: 11.25,
        dayGroup: { zh: '今天 · 24h 连续拾音流', en: 'Today · 24h Ambient Stream' },
        visibility: 'team',
        playbookId: 'pb-gmail',
        stitchedSpan: { zh: '工位旁 45 秒站立对话 · 2 台 R1 自动合并（Leo · Sam）', en: '45s desk chat · 2 R1s merged (Leo & Sam)' },
        capturedBars: ['bar-midnight', 'bar-sky'],
        when: { zh: '11:15', en: '11:15' },
        dateFull: { zh: '今天 11:15 · 工程工位旁', en: 'Today 11:15 · Eng desk' },
        duration: '00:45',
        durationSec: 45,
        pinPct: 48,
        pinLabel: { zh: '00:22 口头答应发邮件', en: '00:22 Promised email' },
        shortTitle: { zh: '口头答应今晚发报价邮件并约下周二对齐', en: 'Promised Quote Email + Tuesday Hold' },
        title: { zh: '今晚发新版早鸟报价邮件给 Acme，并约下周二 15:00 拉 Alex 复盘', en: 'Send updated quote email to Acme tonight & book Tuesday 3 PM w/ Alex' },
        keyFact: {
          kicker: { zh: '捕捉到口头对外承诺 · 原声已留存本机', en: 'SPOKEN FOLLOW-UP DETECTED · STORED LOCALLY' },
          before: { zh: '口头随口答应（易漏诺）', en: 'Verbal promise' },
          after: { zh: '可自动生成 Gmail 草稿 + 日历', en: 'Ready for Gmail Draft + Calendar' },
          note: { zh: '你在工位旁只聊了 45 秒，未开任何软件；R1 识别出具体收件人、报价口径与下周二时间', en: 'Captured during a 45s desk chat with zero buttons pressed' }
        },
        participants: [
          { memberId: 'leo', sharePct: 58 },
          { memberId: 'sam', sharePct: 42 }
        ],
        deliveries: [], // Populated live the instant user clicks the Contextual Nudge CTA!
        nudge: {
          playbookId: 'pb-gmail',
          kicker: { zh: '事后轻推 · 发现可衔接的工作流', en: 'CONTEXTUAL NUDGE · WORKFLOW READY' },
          title: { zh: '刚捕捉到你口头答应「发报价邮件并约下周二」', en: 'Caught your verbal promise to email Sarah & book Tuesday' },
          desc: { zh: '开启「嘴上一说，邮箱与日历兜底」配方后，R1 会直接按你的原话把邮件放进 Gmail 草稿箱并在 Google Calendar 预占空档（仅存草稿，绝不替你自动发送）。', en: 'Enable "Gmail Draft & Calendar" and R1 will draft the exact email in Gmail Drafts & hold Tuesday on Calendar (never auto-sends).' },
          cta: { zh: '启用配方并立即生成草稿', en: 'Enable Playbook & Draft Now' }
        },
        auditLogs: [
          { time: '11:15', actorId: null, zh: '2 台 R1（Leo · Sam）静默捕获 45 秒桌边对话，原声保存于当事人本机 Mac', en: '2 R1 units silently captured 45s desk conversation locally' },
          { time: '11:16', actorId: null, zh: '识别出 1 项发邮件承诺与 1 项约会时间（因尚未启用 Gmail 配方，仅保留本地资产并轻推建议）', en: 'Detected email & calendar commitment (Gmail Playbook off — suggested contextual nudge)' }
        ],
        transcript: [
          { sec: 5, ts: '00:05', speakerId: 'sam', zh: '对了，Acme 的 Sarah 刚问咱们 10 台 R1 早鸟价能不能今晚给她一版正式口径？', en: 'By the way, Sarah at Acme asked if we can email the 10-unit early-access quote tonight?' },
          { sec: 22, ts: '00:22', speakerId: 'leo', zh: '行，我今晚发封邮件把 79 美元一台加前三个月 7.2 美元的方案发给 Sarah，顺便约下周二下午三点拉上 Alex 过一遍本机部署。', en: 'Sure, I’ll email Sarah the $79/unit + $7.20/mo early-access quote tonight and set up Tuesday 3 PM with Alex.' }
        ]
      },
      {
        id: 'asset-hubspot-debrief',
        timelineDay: 'today',
        hourPos: 15.06,
        dayGroup: { zh: '今天 · 24h 连续拾音流', en: 'Today · 24h Ambient Stream' },
        visibility: 'team',
        playbookId: 'pb-hubspot',
        stitchedSpan: { zh: '挂断 Zoom 后 40 秒自动接续 · 桌边 3 分钟复盘 · 2 台 R1', en: '40s after Zoom hangup · 3m desk debrief · 2 R1s' },
        capturedBars: ['bar-silver', 'bar-sky'],
        when: { zh: '15:04', en: '15:04' },
        dateFull: { zh: '今天 15:04 · Zoom 挂断后桌边', en: 'Today 15:04 · Post-Zoom desk' },
        duration: '03:12',
        durationSec: 192,
        pinPct: 58,
        pinLabel: { zh: '01:52 真实卡点判断', en: '01:52 Real deal blocker' },
        shortTitle: { zh: 'Zoom 挂断后 3m 复盘：Acme 真正卡点是本地录音', en: 'Post-Zoom 3m Truth: Acme Local-Audio Gate' },
        title: { zh: 'Acme Corp 真实卡点是 CTO 要求原声 100% 不出 Mac 本机', en: 'Acme Corp true blocker: CTO mandates 100% local Mac audio processing' },
        keyFact: {
          kicker: { zh: '线上会软件已下线 · 24h R1 顺手接住桌边实话', en: 'ZOOM BOT LEFT · 24H R1 CAUGHT THE REAL DEBRIEF' },
          before: { zh: '表面反馈：排期再看看', en: 'Zoom surface: Need time' },
          after: { zh: '真实卡点：安全合规 + Q1 预算', en: 'True blocker: Local audio + Q1' },
          note: { zh: '挂断客户 Zoom 后 40 秒在桌边聊出的关键判断，已自动回写 HubSpot Deal 并通知 Slack 团队', en: 'Spoken 40 seconds after hanging up Zoom — synced directly to HubSpot & Slack' }
        },
        participants: [
          { memberId: 'maya', sharePct: 48 },
          { memberId: 'sam', sharePct: 52 }
        ],
        deliveries: [
          {
            appId: 'hubspot',
            appName: 'HubSpot',
            badge: { zh: 'Deal Note 已更新 · 15:08', en: 'Deal Note Logged · 15:08' },
            destTitle: 'Deal · Acme Corp (15-Seat Pilot · $1,960)',
            bodyLines: [
              { zh: '真实卡点：CTO 担忧云端存原声，需重点演示 R1 本机处理 + 物理橙标断电', en: 'Real Blocker: CTO security check on raw audio — highlight 100% local Mac + physical mute' },
              { zh: '推进节奏：跳过年度长约，先给 1 台赠机 + 3 个月早鸟试点', en: 'Next Step: Offer complimentary unit + 3-month early-access pilot' }
            ],
            ctaLabel: { zh: '打开 HubSpot Deal ↗', en: 'Open in HubSpot ↗' }
          },
          {
            appId: 'slack',
            appName: 'Slack',
            badge: { zh: '已播报至 #deals-war-room · 15:08', en: 'Posted to #deals-war-room · 15:08' },
            destTitle: '#deals-war-room · Acme Corp 复盘简讯',
            bodyLines: [
              { zh: 'Maya & Sam 刚挂断 Acme 通话：核心切入点锁定「原声不出 Mac 本机」，下周二由工程陪跑演示。', en: 'Maya & Sam debriefed post-Zoom: lead with local-only Mac audio; eng walkthrough Tuesday.' },
              { zh: 'via Rutta R1 · 3m desk debrief · 原声保留当事人本机', en: 'via Rutta R1 · 3m desk debrief · Raw audio kept local' }
            ],
            ctaLabel: { zh: '在 Slack 中查看 ↗', en: 'Open in Slack ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '15:04', actorId: null, zh: '检测到 Zoom 结束后桌边继续对话（2 台 R1 合并），自动归档为 3 分钟复盘资产', en: 'Captured 3m desk debrief right after Zoom ended (2 R1s merged)' },
          { time: '15:08', actorId: null, zh: '命中配方「Zoom 挂断后桌边真话回写 CRM」→ 已更新 HubSpot Deal 并推送 Slack #deals-war-room', en: 'Matched Post-Zoom CRM Playbook → logged to HubSpot & Slack' }
        ],
        transcript: [
          { sec: 24, ts: '00:24', speakerId: 'sam', zh: '刚才 Zoom 上他们说内部再评估，但其实我看 CTO 表情，他真正怕的是录音全上传云端。', en: 'On Zoom they said they need time, but I could tell the CTO is worried about cloud audio uploads.' },
          { sec: 112, ts: '01:52', speakerId: 'maya', zh: '太关键了，别再推年度合同，下周直接用 R1 原声留在本机 Mac 加上物理静音橙标切入，先拿 3 个月早鸟试点。', en: 'Huge catch—drop the annual pitch and lead with 100% local Mac audio + mechanical mute for a 3-month pilot.' }
        ]
      },
      {
        id: 'asset-private-solo',
        timelineDay: 'today',
        hourPos: 9.70,
        dayGroup: { zh: '今天 · 24h 连续拾音流', en: 'Today · 24h Ambient Stream' },
        visibility: 'private', // STRICTLY LEO ONLY — INVISIBLE TO ADMIN MAYA & CHLOE!
        playbookId: 'pb-apple-solo',
        stitchedSpan: { zh: '单人 28 秒随口独白 · 本机 R1 静默分拣 · 仅本人可见', en: '28s solo voice thought · Local R1 only · Private' },
        capturedBars: ['bar-midnight'],
        when: { zh: '09:42', en: '09:42' },
        dateFull: { zh: '今天 09:42 · 本机工位独处', en: 'Today 09:42 · Solo at desk' },
        duration: '00:28',
        durationSec: 28,
        pinPct: 50,
        pinLabel: { zh: '00:14 多路分拣', en: '00:14 Multi-route' },
        shortTitle: { zh: '早间自言自语：弱网重传改 15 秒 + 续费域名', en: 'Solo Thought: 15s Retry Cap + Renew Domain' },
        title: { zh: '个人随口备忘：弱网重传缩至 15 秒，周五前续费测试域名', en: 'Solo Note: Tighten offline retry cap to 15s & renew dev domain by Friday' },
        keyFact: {
          kicker: { zh: '个人私密语音资产 · 管理员与团队完全不可见', en: 'PERSONAL PRIVATE ASSET · INVISIBLE TO TEAM & ADMINS' },
          before: { zh: '60 秒固定重传窗口', en: '60s fixed retry' },
          after: { zh: '3s → 7s → 上限 15 秒', en: '3s → 7s → 15s cap' },
          note: { zh: '24h 在线 R1 识别仅机主 1 人发言，默认锁死在个人私密池，自动分拣进你自己的 Mac 原生 App', en: 'Single speaker detected — strictly private and routed only to your personal Mac apps' }
        },
        participants: [
          { memberId: 'leo', sharePct: 100 }
        ],
        deliveries: [
          {
            appId: 'apple',
            appName: 'Apple Reminders',
            badge: { zh: '已落入个人提醒 · 09:43', en: 'Added to Reminders · 09:43' },
            destTitle: '提醒事项 · 个人清单',
            bodyLines: [
              { zh: '☐ 周五 18:00 前续费 rutta-dev 测试域名', en: '☐ Renew rutta-dev test domain before Fri 18:00' }
            ],
            ctaLabel: { zh: '打开提醒事项 ↗', en: 'Open Reminders ↗' }
          },
          {
            appId: 'apple',
            appName: 'Apple Notes',
            badge: { zh: '已追加本机备忘录 · 09:43', en: 'Saved to Apple Notes · 09:43' },
            destTitle: '备忘录 · 工程随手记',
            bodyLines: [
              { zh: '开盖唤醒 Wi-Fi 切换延迟根因：后台重传撞上 60s 退避，改成 3s / 7s / 15s 阶梯上限。', en: 'Lid-wake Wi-Fi lag hit 60s retry window — switch to 3s / 7s / 15s backoff.' }
            ],
            ctaLabel: { zh: '打开苹果备忘录 ↗', en: 'Open Apple Notes ↗' }
          },
          {
            appId: 'cursor',
            appName: 'Cursor / Claude Code',
            badge: { zh: '本机私有 MCP 可读', en: 'Local Private MCP Ready' },
            destTitle: 'Local MCP · Private Dev Context',
            bodyLines: [
              { zh: '在 Cursor 直接问 @rutta 即可引用这条本机私密排查思路（不出本机 Mac）', en: 'Reference via @rutta in Cursor locally (never leaves your Mac)' }
            ],
            ctaLabel: { zh: '复制 @rutta 上下文 ↗', en: 'Copy @rutta ref ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '09:42', actorId: null, zh: '识别仅机主 Leo Park 1 人发言，默认归入「个人私密」（管理员与团队不可见）', en: 'Single speaker (Leo) — locked to Personal Private scope' },
          { time: '09:43', actorId: null, zh: '命中配方「Mac 个人 24h 随口分拣盒」→ 静默写入 Apple Reminders 与 Apple Notes', en: 'Matched 24h Solo Router → delivered to Apple Reminders & Apple Notes' }
        ],
        transcript: [
          { sec: 4, ts: '00:04', speakerId: 'leo', zh: '记一下，提醒我周五前把测试域名续费了。', en: 'Remind me to renew the dev domain before Friday.' },
          { sec: 14, ts: '00:14', speakerId: 'leo', zh: '另外开盖唤醒慢是因为重传撞到 60 秒固定窗口，等会改成 3 秒、7 秒、上限 15 秒。', en: 'Also lid-wake lag hit the 60s fixed retry window—change backoff to 3s, 7s, 15s cap.' }
        ]
      },
      {
        id: 'asset-notion-shift',
        timelineDay: 'week',
        hourPos: 16.66,
        dayGroup: { zh: '本周 · 已流转资产', en: 'This Week · Delivered' },
        visibility: 'team',
        playbookId: 'pb-notion-team',
        stitchedSpan: { zh: '白板旁 2 分钟快聊 · 3 台 R1 自动合并（含纯声纹 Chloe）', en: '2m whiteboard huddle · 3 R1s merged (incl. voice-only Chloe)' },
        capturedBars: ['bar-silver', 'bar-midnight', 'bar-sky'],
        when: { zh: '昨天 16:40', en: 'Yest 16:40' },
        dateFull: { zh: '昨天 16:40 · 会议室白板旁', en: 'Yesterday 16:40 · Whiteboard' },
        duration: '02:18',
        durationSec: 138,
        pinPct: 44,
        pinLabel: { zh: '01:01 拍板顺延一周', en: '01:01 Shift +1 week' },
        shortTitle: { zh: '白板 2 分钟改期：上线顺延至 12 月 10 日', en: '2m Pivot: Launch Shifted → Dec 10' },
        title: { zh: 'Q4 上线日期由 12 月 3 日顺延至 12 月 10 日，远程队友已同步', en: 'Move Q4 launch from Dec 3 to Dec 10 (synced to remote team)' },
        keyFact: {
          kicker: { zh: '无需再拉同步会 · 远程队友在常用工具里即刻获知', en: 'ZERO STATUS MEETING · REMOTE TEAM SYNCED' },
          before: { zh: '12 月 3 日', en: 'Dec 3' },
          after: { zh: '12 月 10 日', en: 'Dec 10' },
          note: { zh: '3 台 R1 合并为 1 份事实源，同步更新 Notion 排期、顺延 3 条 Linear 子任务并在 Slack 通告', en: '3 R1 units merged into 1 source updating Notion, Linear & Slack automatically' }
        },
        participants: [
          { memberId: 'maya', sharePct: 38 },
          { memberId: 'leo', sharePct: 28 },
          { memberId: 'sam', sharePct: 18 },
          { memberId: 'chloe', sharePct: 16 }
        ],
        deliveries: [
          {
            appId: 'notion',
            appName: 'Notion',
            badge: { zh: '排期表已更新 · 昨天 16:42', en: 'Roadmap Updated · Yest 16:42' },
            destTitle: 'Q4 Launch Roadmap · 里程碑变更',
            bodyLines: [
              { zh: 'Target Launch Date：12 月 3 日 → 12 月 10 日（留出 1 周合盖休眠回归）', en: 'Target Launch Date: Dec 3 → Dec 10 (+1 week QA)' }
            ],
            ctaLabel: { zh: '打开 Notion 排期 ↗', en: 'Open in Notion ↗' }
          },
          {
            appId: 'linear',
            appName: 'Linear',
            badge: { zh: '3 条关联任务已顺延', en: '3 Linked Issues Shifted' },
            destTitle: 'Milestone RUT-48 · R1 Firmware QA',
            bodyLines: [
              { zh: 'RUT-48 / RUT-49 / RUT-50 截止日期已统一顺延 7 天，负责人保持 Leo & Sam', en: 'RUT-48/49/50 due dates shifted +7d automatically' }
            ],
            ctaLabel: { zh: '打开 Linear ↗', en: 'Open in Linear ↗' }
          },
          {
            appId: 'slack',
            appName: 'Slack',
            badge: { zh: '已通知远端成员 · #product', en: 'Notified Remote Team · #product' },
            destTitle: '#product · 2 分钟白板变更播报',
            bodyLines: [
              { zh: '上线顺延至 12/10，无硬件同事 Chloe 及远程成员已同步最新口径（免开同步会）', en: 'Launch shifted to Dec 10 — remote teammates & Chloe updated automatically' }
            ],
            ctaLabel: { zh: '在 Slack 中查看 ↗', en: 'Open in Slack ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '16:40', actorId: null, zh: '3 台 R1（Maya · Leo · Sam）同频去重合并，同步覆盖纯声纹成员 Chloe', en: '3 R1 units deduplicated & merged including voice-only seat Chloe' },
          { time: '16:42', actorId: 'maya', zh: '触发配方「办公室 2 分钟无会对齐」→ 同步 Notion 排期、顺延 Linear RUT-48 并播报 Slack #product', en: 'Delivered to Notion Roadmap, Linear RUT-48 & Slack #product' }
        ],
        transcript: [
          { sec: 18, ts: '00:18', speakerId: 'leo', zh: '合盖休眠唤醒压测需要多留几天，12 月 3 号太赶了。', en: 'Lid-closed wakeup testing needs extra buffer; Dec 3 is too tight.' },
          { sec: 61, ts: '01:01', speakerId: 'maya', zh: '那就顺延到 12 月 10 号，Linear 关联任务一起顺延一周，直接同步给远程同事不用再拉同步会了。', en: 'Move it to Dec 10, shift Linear tasks by a week, and let Slack update remote folks without a meeting.' },
          { sec: 98, ts: '01:38', speakerId: 'chloe', zh: '收到，我发布排期在 Notion 看到变动后直接跟着改。', en: 'Got it, I’ll adjust launch copy once Notion updates.' }
        ]
      },
      {
        id: 'asset-private-1v1',
        timelineDay: 'week',
        hourPos: 11.53,
        dayGroup: { zh: '本周 · 已流转资产', en: 'This Week · Delivered' },
        visibility: 'private', // STRICTLY MAYA & LEO ONLY — ZERO EXTERNAL CRM/TEAM PUSH!
        playbookId: null,
        stitchedSpan: { zh: '1v1 私密评估 · 2 台 R1 合并（Maya · Leo）· 零外发', en: 'Private 1v1 · 2 R1s (Maya & Leo) · Zero outbound' },
        capturedBars: ['bar-silver', 'bar-midnight'],
        when: { zh: '周二 11:32', en: 'Tue 11:32' },
        dateFull: { zh: '周二 11:32 · 工位旁 1v1', en: 'Tue 11:32 · Desk 1v1' },
        duration: '04:18',
        durationSec: 258,
        pinPct: 54,
        pinLabel: { zh: '02:19 设为仅双方私密', en: '02:19 Lock private 1v1' },
        shortTitle: { zh: '1v1 私密评估：50 台大客户底价测算', en: 'Private 1v1: 50-Unit Floor Pricing' },
        title: { zh: '试点大客户 50 台阶梯底价与纯内网部署成本私下评估', en: 'Confidential 1v1: 50-unit volume floor & private deployment cost' },
        keyFact: {
          kicker: { zh: '双方私密保护 · 已拦截出所有外部工具与团队管道', en: 'PRIVATE 1V1 · BLOCKED FROM ALL EXTERNAL TOOLS' },
          before: { zh: '标准价 $79 + $12/人', en: 'Standard $79 + $12/mo' },
          after: { zh: '50 台内部底价（保密）', en: '50-unit floor (Confidential)' },
          note: { zh: '聊完在菜单栏点击「近 5 分钟转私密」，彻底隔离出 HubSpot、Notion、Slack 及其他成员', en: 'Pulled back via menu bar "Make last 5m private" — never touched HubSpot or Slack' }
        },
        participants: [
          { memberId: 'maya', sharePct: 54 },
          { memberId: 'leo', sharePct: 46 }
        ],
        deliveries: [],
        nudge: null,
        auditLogs: [
          { time: '11:32', actorId: null, zh: '2 台 R1（Maya · Leo）采集 1v1 对话并保存于各自本机 Mac', en: 'Captured locally by 2 R1 units (Maya & Leo)' },
          { time: '11:36', actorId: 'maya', zh: '通过顶部 R1 菜单栏点击「近 5 分钟转私密」，拦截外发至 HubSpot / Slack / Notion', en: 'Marked private via Menu Bar pullback — blocked outbound sync' }
        ],
        transcript: [
          { sec: 30, ts: '00:30', speakerId: 'maya', zh: '如果客户签 50 台阶梯单，我们硬件毛利底线能压到多少？', en: 'On a 50-unit deal, what is our hardware cost floor?' },
          { sec: 139, ts: '02:19', speakerId: 'leo', zh: '明天我算完发你，这段底价别进 HubSpot，直接在菜单栏点一下转成咱俩私密。', en: 'I’ll calculate tomorrow—let’s flip this private from the menu bar so it never enters HubSpot.' }
        ]
      },
      {
        id: 'asset-acoustics',
        timelineDay: 'week',
        hourPos: 16.25,
        dayGroup: { zh: '本周 · 已流转资产', en: 'This Week · Delivered' },
        visibility: 'team', // Leo & Sam only — Admin Maya CANNOT unlock raw audio!
        playbookId: 'pb-dev-mcp',
        stitchedSpan: { zh: '工程工位声学评审 · 2 台 R1 合并（Leo · Sam）', en: 'Acoustics review · 2 R1s (Leo & Sam)' },
        capturedBars: ['bar-midnight', 'bar-sky'],
        when: { zh: '周一 16:15', en: 'Mon 16:15' },
        dateFull: { zh: '周一 16:15 · 工程工位', en: 'Mon 16:15 · Eng desk' },
        duration: '03:50',
        durationSec: 230,
        pinPct: 34,
        pinLabel: { zh: '01:18 锁定门禁 0.86', en: '01:18 Lock 0.86 gate' },
        shortTitle: { zh: 'R1 本地声纹门禁锁定 0.86（零误触发）', en: 'R1 Local Voice Gate Locked at 0.86' },
        title: { zh: 'R1 本机声纹比对阈值锁定 0.86，路过访客与键盘声本机即弃', en: 'Lock R1 local voiceprint gate at 0.86 (drop bystanders in RAM)' },
        keyFact: {
          kicker: { zh: '24h 常驻隐私护城河 · 本机实时过滤未入库声音', en: '24H PRIVACY GATE · REAL-TIME LOCAL FILTER' },
          before: { zh: '0.78（偶发闪灯）', en: '0.78 (occasional flicker)' },
          after: { zh: '0.86 零误触发', en: '0.86 Zero False Wake' },
          note: { zh: '配合双 Ø 0.40 mm 孔 15.7 mm 3D 基线，未授权访客在内存直接丢弃不落盘', en: 'Paired with dual Ø 0.40 mm pinholes (15.7 mm baseline) to discard unmatched voices in RAM' }
        },
        participants: [
          { memberId: 'leo', sharePct: 58 },
          { memberId: 'sam', sharePct: 42 }
        ],
        deliveries: [
          {
            appId: 'notion',
            appName: 'Notion',
            badge: { zh: '声学规范已更新 · 周一 16:20', en: 'Spec Updated · Mon 16:20' },
            destTitle: 'R1 Hardware Docs · 24h 本地声纹门禁',
            bodyLines: [
              { zh: '固化声纹匹配阈值 0.86，发布至 R1 固件 v1.4.2，外部访客声音 0 留存', en: 'Locked threshold 0.86 in R1 firmware v1.4.2; 0 unmatched audio stored' }
            ],
            ctaLabel: { zh: '打开 Notion 文档 ↗', en: 'Open in Notion ↗' }
          },
          {
            appId: 'linear',
            appName: 'Linear',
            badge: { zh: '口头确认已自动结单 ✓', en: 'Spoken Auto-Completed ✓' },
            destTitle: 'R1-108 · 固件 v1.4.2 声纹门禁阈值',
            bodyLines: [
              { zh: '状态：Done ✓（Leo 口头确认“0.86 已合入 v1.4.2 正式包”自动结单）', en: 'Status: Done ✓ (auto-completed when Leo confirmed merge into v1.4.2)' }
            ],
            ctaLabel: { zh: '打开 Linear ↗', en: 'Open in Linear ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '周一 16:15', actorId: null, zh: '2 台 R1（Leo · Sam）合并生成工程评审资产（本机过滤 2 名路过访客）', en: 'Merged by 2 R1 units (dropped 2 passing visitors in RAM)' },
          { time: '周一 16:20', actorId: 'leo', zh: '将阈值由「0.82」修订为「0.86」，自动同步至 Notion 硬件规范与 Linear R1-108', en: 'Clarified threshold 0.82 → 0.86; synced to Notion & Linear R1-108' }
        ],
        transcript: [
          { sec: 22, ts: '00:22', speakerId: 'sam', zh: '昨天两位访客路过工位，0.78 闪了一下灯，调到 0.86 后 24 小时挂着完全没误触发。', en: 'At 0.78 two passing visitors flickered the LED; at 0.86 it stayed completely quiet 24/7.' },
          { sec: 78, ts: '01:18', speakerId: 'leo', zh: '那就锁定 0.86 合进 v1.4.2，外人声音在 Mac 内存里毫秒级直接丢弃。', en: 'Locked 0.86 in v1.4.2—unmatched audio is discarded in Mac RAM instantaneously.' }
        ]
      }
    ],

    // Live Delivery Ledger (Updates dynamically when nudges/pullbacks run!)
    deliveryFeed: [
      { time: '15:08', appId: 'hubspot', appName: 'HubSpot', scope: 'team', assetId: 'asset-hubspot-debrief', zh: '更新 Acme Corp Deal Note（Zoom 挂断后 3 分钟桌边复盘）', en: 'Updated Acme Corp Deal Note (Post-Zoom 3m debrief)' },
      { time: '15:08', appId: 'slack', appName: 'Slack', scope: 'team', assetId: 'asset-hubspot-debrief', zh: '向 #deals-war-room 发送 Acme 核心卡点简讯', en: 'Posted Acme blocker brief to #deals-war-room' },
      { time: '14:32', appId: 'claude', appName: 'Claude', scope: 'team', assetId: 'asset-claude-pos', zh: '注入 Project「R1 Product Core」记忆（缝合 10:15 + 14:20 两段语境）', en: 'Injected into Claude Project "R1 Product Core" memory' },
      { time: '14:32', appId: 'notion', appName: 'Notion', scope: 'team', assetId: 'asset-claude-pos', zh: '写入 R1 产品定位决策与 2 条团队待办', en: 'Wrote positioning decision & 2 team to-dos to Notion' },
      { time: '09:43', appId: 'apple', appName: 'Apple Notes & Reminders', scope: 'private', ownerId: 'leo', assetId: 'asset-private-solo', zh: '分拣个人域名提醒与弱网重传灵感（仅 Leo 本机私密）', en: 'Routed solo domain reminder & retry note (Private to Leo)' },
      { time: '昨天 16:42', appId: 'notion', appName: 'Notion', scope: 'team', assetId: 'asset-notion-shift', zh: '更新 Q4 上线日期（12/3 → 12/10）并同步顺延 Linear RUT-48', en: 'Updated Q4 Launch (Dec 3 → Dec 10) & shifted Linear RUT-48' }
    ],

    // 4 Hardware & Architecture Locked Privacy Rules
    rules: [
      { id: 'local-audio', title: { zh: '原始录音 100% 留在本机 Mac，绝不用于训练模型', en: 'Raw audio stays 100% on Mac · Never trains AI' }, desc: { zh: '24h 拾音与声纹匹配优先在本地运行；空间管理员永远无法调取任何人的原始录音。', en: '24h voiceprint matching runs locally; Admins can never access raw Mac audio.' } },
      { id: 'private-wall', title: { zh: '个人私密配方与 1v1 私密资产对管理员完全不可见', en: 'Personal Playbooks & private assets invisible to Admins' }, desc: { zh: '单人独白默认进个人私密池，随时可通过顶部菜单栏将近 5 分钟一键撤回为私密。', en: 'Solo thoughts default to private; pull back last 5m anytime from the menu bar.' } },
      { id: 'hw-mute-lock', title: { zh: 'R1 物理机械静音滑键（硬件断电 · 后台只读）', en: 'R1 mechanical mute cuts mic circuit (read-only)' }, desc: { zh: '拨下侧边滑键灯灭并露出橙标，拔下重插仍保持静音，任何远程后台都无法取消。', en: 'Physical slider cuts circuit & exposes orange mark; persists unplugged with zero remote override.' } },
      { id: 'visitor-zero', title: { zh: '24h 声纹白名单门禁（阈值 0.86 · 路人与杂音内存即弃）', en: '24h Opt-in Voiceprint Gate (0.86 · Zero bystander storage)' }, desc: { zh: '未授权访客、邻桌闲聊与键盘敲击声在内存即时丢弃，不转写、不落盘、不外发。', en: 'Unenrolled voices and keyboard clatter are discarded in RAM without touching disk.' } }
    ]
  };
};
