/* Rutta Bar R1 (v39) · 24h Always-On Ambient Voice Data Source & Seamless Workflow Distribution Hub
 * Locale packs live in i18n.js (window.RUTTA_I18N / window.RuttaI18n).
 */
window.createInitialRuttaState = function () {
  return {
    lang: (window.RuttaI18n && window.RuttaI18n.detectInitialLang()) || 'zh',
    // Accounts:
    // 'leo'   -> Member (Product & Systems, Starlight R1)
    // 'maya'  -> Founder / Project Lead + Workspace Admin (Silver R1)
    // 'chloe' -> Growth & Content (Voiceprint-only seat, no personal R1)
    currentAccountId: 'leo',
    // Default First Screen (Day-30 Real Software): 'today' (Captures + Audio + Tailored Dispatch)
    // Member: 'today' | 'agent' | 'apps' | 'my-r1'
    // Admin : + 'overview' | 'members' | 'devices' | 'governance'
    activeTab: 'today',
    selectedHubApp: 'claude',
    hubInspectorMode: 'live',
    liveFlowPulse: false,
    connectingAppId: null,
    timelineDay: 'today',
    todayFilter: 'all', // 'all' | 'pending' | 'prompt' | 'session' | 'private'
    todaySearch: '',
    captureMode: 'ambient', // 'ambient' | 'prompt' | 'session'
    isRecordingLive: false,
    liveRecSec: 0,
    btStereoLock: true, // Keep AirPods/Bluetooth headphones in A2DP Stereo (never drop to HFP Mono!)
    micInputMode: 'r1', // 'r1' | 'mac' (works standalone with Mac mic OR USB-C R1!)
    speakerAliases: {}, // inline diarization fix map: memberId -> custom label
    confirmedDeliveries: {}, // assetId:appId -> true

    // V28: Clean Separation of Workspace Shared Pipelines vs Per-Account Isolated Personal State
    workspaceConnectors: {
      notion: false,
      hubspot: false,
      slack: false
    },
    userProfiles: {
      leo: {
        personalConnected: { antigravity: true, claude: true, gmail: false, apple: false, codex: true },
        disabledRoutes: ['rt-gmail-draft', 'rt-gcal-hold'],
        selectedHubApp: 'claude',
        localAudioCache: '7d',
        noiseCancel: 'standard',
        usbCallMicMode: true,
        filteredNoiseToday: 14,
        obVoiceState: 'done',
        obSelectedApps: ['claude', 'gmail', 'notion', 'apple', 'codex'],
        guideStripDismissed: true,
        guideDemoWatched: true,
        agentSelectedApps: ['gmail'],
        subscriptions: {
          enabled: true,
          mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
          scope: 'mine',
          includeSummary: true,
          includeDecisions: true,
          includeLocalAudioPath: false,
          previewMode: 'card',
          webhookOpen: false,
          customWebhookUrl: '',
          lastTestOk: false
        }
      },
      maya: {
        personalConnected: { antigravity: false, claude: true, gmail: true, apple: true, codex: false },
        disabledRoutes: ['rt-codex-mcp', 'rt-linear-sync'],
        selectedHubApp: 'notion',
        localAudioCache: '30d',
        noiseCancel: 'standard',
        usbCallMicMode: true,
        filteredNoiseToday: 9,
        obVoiceState: 'done',
        obSelectedApps: ['claude', 'gmail', 'notion', 'hubspot', 'slack', 'apple'],
        guideStripDismissed: true,
        guideDemoWatched: true,
        agentSelectedApps: ['codex'],
        subscriptions: {
          enabled: true,
          mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
          scope: 'team',
          includeSummary: true,
          includeDecisions: true,
          includeLocalAudioPath: false,
          previewMode: 'card',
          webhookOpen: false,
          customWebhookUrl: '',
          lastTestOk: false
        }
      },
      chloe: {
        personalConnected: { antigravity: false, claude: true, gmail: true, apple: false, codex: false },
        disabledRoutes: ['rt-hs-note', 'rt-hs-nextstep', 'rt-slack-deals', 'rt-apple-rem', 'rt-apple-note', 'rt-codex-mcp', 'rt-linear-sync'],
        selectedHubApp: 'notion',
        localAudioCache: 'text-only',
        noiseCancel: 'standard',
        usbCallMicMode: false,
        filteredNoiseToday: 0,
        obVoiceState: 'done',
        obSelectedApps: ['claude', 'gmail', 'notion', 'slack'],
        guideStripDismissed: true,
        guideDemoWatched: true,
        agentSelectedApps: ['codex'],
        subscriptions: {
          enabled: true,
          mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
          scope: 'team',
          includeSummary: true,
          includeDecisions: true,
          includeLocalAudioPath: false,
          previewMode: 'card',
          webhookOpen: false,
          customWebhookUrl: '',
          lastTestOk: false
        }
      }
    },

    // V41: Open directly to Sync Hub (Onboarding still 1-click replayable from sidebar Setup button)
    onboardingOpen: false,
    onboardingStep: 1, // 1: Voiceprint | 2: See How R1 Works | 3: Pick Daily Apps
    obVoiceState: 'done',
    obSelectedApps: ['claude', 'notion', 'gmail', 'apple', 'codex'],
    obConnecting: false,
    obDemoKind: 'notion', // 'notion' | 'gmail' | 'claude' | 'hubspot'
    obDemoPlayed: false,
    guideStripDismissed: true,
    guideDemoWatched: true,
    assistExpanded: false,

    // V41: Zen Agent & Interactive Per-App Distribution State
    agentScope: 'today', // 'today' | assetId
    agentMessages: [],
    agentInput: '',
    agentConfirmedCards: {},
    gcalSlot: '15:00', // '15:00' (conflict) | '16:00' (resolved)
    notionHubMode: 'roadmap', // 'roadmap' | 'todo'
    micSourceMode: 'r1', // 'r1' | 'mac' (standalone Mac mic option)

    // V23: Unified Single-Surface App & Workflow Studio state (zero duplicate top/bottom app lists!)
    appsFilter: 'all', // 'all' | 'connected' | 'unconnected'
    pendingUnlockAppId: null,
    justConnectedApps: [],
    agentConnectingIds: [],
    connectWizardMode: 'subscribe',
    agentSelectedApps: ['gmail'],
    agentAllowRpa: false,
    agentRunState: 'idle', // 'idle' | 'running' | 'done'
    agentStepLog: [],
    promptHost: 'claude', // 'claude' | 'openclaw' | 'codex'
    promptIncludeRoutes: true,
    promptHandshakeState: 'waiting', // 'waiting' | 'handshaking' | 'paired'
    manualExpandedApp: 'gmail',
    ruleCompilerInput: '',
    compiledRuleDraft: null,
    subscriptions: {
      enabled: true,
      mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
      scope: 'mine',
      includeSummary: true,
      includeDecisions: true,
      includeLocalAudioPath: false,
      previewMode: 'card',
      webhookOpen: false,
      customWebhookUrl: '',
      lastTestOk: false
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

    // View 1: Today Captures & Tailored Dispatch
    assetFilter: 'all',
    assetSearch: '',
    selectedAssetId: null,
    editingAssetId: null,
    editDraft: null,
    speakerFilterId: null,
    playbackSpeed: 1,
    expandedTranscriptAssetId: null,
    expandedAuditAssetId: null,
    expandedDeliveryKeys: {},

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
        role: { zh: '创始人 · 空间管理员', en: 'Founder' },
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
        name: '雪剑',
        email: 'leo@northstar.co',
        isAdmin: false,
        color: '#1E293B',
        role: { zh: '产品负责人', en: 'Product Lead' },
        avatar: null,
        initials: '雪',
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
        role: { zh: 'GTM 与客户交付', en: 'GTM' },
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
        role: { zh: '内容与增长', en: 'Growth' },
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
        name: 'Hannah Lin',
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
        finish: 'starlight',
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
        name: { zh: '会议室 B · 公共 MacBook', en: 'Room B · Shared MacBook' },
        kind: 'shared',
        ownerId: null,
        finish: 'midnight',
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
        title: { zh: 'AI 项目背景自动更新', en: 'Zero-Prompt AI Memory' },
        trigger: { zh: '全天关于同一项目的桌边讨论与想法', en: 'Same-topic desk talks & solo thoughts across 24h' },
        action: { zh: '自动合并相关讨论并更新到 Claude 项目背景，打开就能直接接着聊', en: 'Stitches fragments into Claude Project / ChatGPT memory automatically' },
        safety: { zh: '仅同步至你授权的个人或项目空间，绝不用于模型训练', en: 'Only syncs to authorized spaces · Never trains AI models' },
        deliveriesToday: 3,
        lastTriggered: { zh: '14:32 · Claude「R1 Product Core」', en: '14:32 · Claude "R1 Product Core"' },
        demo: {
          when: { zh: '上午 10:15 随口想法 + 下午 14:20 与 Maya 桌边讨论', en: '10:15 solo thought + 14:20 desk talk with Maya' },
          spoken: { zh: '“R1 后台不该做成很重的会议软件，应该安安静静在后台待着，聊完直接整理进我的 Claude，我回工位就能接着写方案。”', en: '“R1 shouldn’t be another heavy meeting app—keep it quiet in the background and update my Claude Project so I can pick right up.”' },
          destAppId: 'claude',
          destHeader: { zh: 'Claude · Project「R1 Product Core」已自动更新', en: 'Claude · Project "R1 Product Core" Updated' },
          resultTitle: { zh: '产品方向：R1 后台保持轻量，聊完自动同步到常用 App', en: 'Product Direction: Stay Lightweight & Auto-Sync to Daily Apps' },
          resultProps: [
            { k: { zh: '自动合并', en: 'Merged' }, v: { zh: '合并了 10:15 与 14:20 两段相关讨论', en: 'Combined 10:15 & 14:20 related talks' } },
            { k: { zh: '回到 Claude 直接问', en: 'Resume in Claude' }, v: { zh: '“按刚才我和 Maya 聊的方向，梳理一份极简首页结构”', en: '“Draft a minimal home layout based on my talk with Maya”' } }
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
          when: { zh: '上午 11:15 工位旁 45 秒站立对话', en: '11:15 · 45s stand-up chat by desk' },
          spoken: { zh: '“行，今晚我把本机音频安全说明和 3 个月 Mac 软件试点方案发邮件给 Acme 的 Sarah，再顺手约个下周二下午三点拉 Alex 对齐。”', en: '“I’ll email Sarah at Acme our local-audio security brief and 3-month Mac pilot plan tonight, and book Tuesday 3 PM with Alex.”' },
          destAppId: 'gmail',
          destHeader: { zh: 'Gmail 草稿箱（待你点发送）+ Google Calendar 预占', en: 'Gmail Drafts (Manual Send) + Calendar Hold' },
          resultTitle: { zh: '草稿：Rutta Bar Local Security Brief & 3-Month Pilot', en: 'Draft: Rutta Bar Local Security Brief & 3-Month Pilot' },
          resultProps: [
            { k: { zh: '收件人', en: 'To' }, v: { zh: 'sarah@acme-design.io', en: 'sarah@acme-design.io' } },
            { k: { zh: '核心方案', en: 'Pilot Scope' }, v: { zh: 'Mac 软件先试用 · 原声 100% 留本机', en: 'Mac app trial · 100% local Mac audio' } },
            { k: { zh: '日历已预占', en: 'Calendar Hold' }, v: { zh: '下周二 16:00 – 16:30（已避冲突）', en: 'Next Tue 16:00 – 16:30 (conflict-free)' } }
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
          when: { zh: '下午 15:04 刚挂断 Acme 客户视频会后 3 分钟', en: '15:04 · 3m after Acme client Zoom call' },
          spoken: { zh: '“刚电话里没说透，其实 Acme 根本不是嫌贵，他们真正卡点是怕线上录音上传云端外泄。我们今晚发一份本地存储白皮书，周四再演示 15 分钟。”', en: '“Acme isn’t pushing back on price—their real blocker is cloud audio compliance. Let’s send the local-storage brief tonight and demo Thursday.”' },
          destAppId: 'hubspot',
          destHeader: { zh: 'HubSpot · 商机「Acme Corp」时间线备注 + Slack #deals', en: 'HubSpot · Deal "Acme Corp" Note + Slack #deals' },
          resultTitle: { zh: '自动关联商机 Acme Corp：写入真实卡点与下一步动作', en: 'Matched Deal Acme Corp: Logged Blocker & Next Step' },
          resultProps: [
            { k: { zh: '真实卡点', en: 'Blocker' }, v: { zh: '担忧线上录音外泄，要求原声留本机', en: 'Requires 100% on-device audio storage' } },
            { k: { zh: '下一步动作', en: 'Next Step' }, v: { zh: '今晚发本地存储白皮书，周四 15m 演示', en: 'Send local security brief tonight; 15m demo Thu' } },
            { k: { zh: '同步播报', en: 'Notified' }, v: { zh: 'Slack #deals-war-room', en: 'Slack #deals-war-room' } }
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
          when: { zh: '昨天 16:40 白板前 2 分钟口头拍板', en: 'Yesterday 16:40 · 2m whiteboard huddle' },
          spoken: { zh: '“等硬件小批压测结果吧，Q4 上线从 12 月 3 号顺延到 12 月 10 号，Linear 那个任务也顺延一周，别忘了跟远程的 Chloe 说一声。”', en: '“Let’s shift Q4 launch from Dec 3 to Dec 10 for firmware QA, move the Linear issues +1 week, and loop in remote Chloe.”' },
          destAppId: 'notion',
          destHeader: { zh: 'Notion「Q4 排期表」直接改原卡片（绝不新建重复项）', en: 'Notion "Q4 Roadmap" Updated In Place (0 Duplicates)' },
          resultTitle: { zh: '已更新原排期：R1 Firmware Launch（12/3 ➔ 12/10）', en: 'Updated Milestone: R1 Firmware Launch (Dec 3 ➔ Dec 10)' },
          resultProps: [
            { k: { zh: '日期变更', en: 'Date Shift' }, v: { zh: '12 月 3 日 ➔ 12 月 10 日', en: 'Dec 3 ➔ Dec 10' } },
            { k: { zh: '联动顺延', en: 'Linked Tasks' }, v: { zh: 'Linear RUT-48 已同步顺延 7 天', en: 'Linear RUT-48 shifted +7 days' } },
            { k: { zh: '已通知远程队友', en: 'Remote Team' }, v: { zh: 'Slack #product 自动播报变更卡', en: 'Posted concise update to Slack #product' } }
          ]
        }
      },
      {
        id: 'pb-apple-solo',
        scope: 'personal',
        enabled: true,
        apps: ['apple', 'codex'],
        title: { zh: 'Mac 个人 24h 随口分拣盒', en: '24h Solo Thought Router (Local Only)' },
        trigger: { zh: '独处对着 Mac 自言自语的灵感、提醒与技术想法', en: 'Solo reminders, sparks & dev thoughts spoken near Mac' },
        action: { zh: '按语义静默分流进 Apple Reminders、Apple Notes 与本机 Codex MCP', en: 'Routes into Apple Reminders, Apple Notes & local Codex MCP' },
        safety: { zh: '100% 锁死为个人私密，管理员与团队空间永远不可见', en: '100% private to you — invisible to team & Admins' },
        deliveriesToday: 2,
        lastTriggered: { zh: '09:43 · Apple Reminders + Notes', en: '09:43 · Apple Reminders + Notes' },
        demo: {
          when: { zh: '上午 09:42 独自在工位对着 Mac 随口念叨', en: '09:42 · Solo note spoken at Mac desk' },
          spoken: { zh: '“对了，下午五点前一定记得把 rutta.io 域名续费了；还有弱网重传退避间隔改成 15 秒应该能省电 20%，先记下来。”', en: '“Remind me to renew rutta.io before 5 PM; also cap retry backoff at 15s to save ~20% battery.”' },
          destAppId: 'apple',
          destHeader: { zh: '本机自动拆两路：Apple 提醒事项 + Apple 备忘录（零云端）', en: 'Split Locally: Apple Reminders + Apple Notes (Zero Cloud)' },
          resultTitle: { zh: '一句自言自语自动分拣成 2 条本机私密记录', en: 'One Solo Note Sorted into 2 Private Local Items' },
          resultProps: [
            { k: { zh: 'Apple 提醒事项', en: 'Reminders' }, v: { zh: '今日 17:00 闹钟 · 续费 rutta.io 域名', en: 'Today 17:00 · Renew rutta.io domain' } },
            { k: { zh: 'Apple 备忘录', en: 'Notes' }, v: { zh: '灵感箱 · 弱网重传退避改 15 秒省电 20%', en: 'Sparks · Cap retry backoff at 15s (~20% battery)' } },
            { k: { zh: '隐私边界', en: 'Privacy' }, v: { zh: '仅本机可见，管理员永远不可见', en: 'Local only · Invisible to team & Admins' } }
          ]
        }
      },
      {
        id: 'pb-dev-mcp',
        scope: 'team',
        enabled: true,
        apps: ['codex', 'linear', 'notion'],
        title: { zh: '工位口述评审 → Coding Agent 直接接手', en: 'Desk Tech Review → Codex / Claude Code MCP' },
        trigger: { zh: '研发在工位旁讨论 Bug 根因、声学阈值或接口微调', en: 'Engineering desk talks about bugs, thresholds or API tweaks' },
        action: { zh: '通过本地 MCP 同步最新上下文给 Codex / Claude Code，并回写 Linear / Notion', en: 'Streams fresh context via MCP to Codex / Claude Code & syncs Linear / Notion' },
        safety: { zh: '仅同步研发确认的工程切片，绝不上传源代码或个人对话', en: 'Engineering context only — never uploads source code or personal talks' },
        deliveriesToday: 2,
        lastTriggered: { zh: '周一 16:20 · Linear R1-108 已自动结单', en: 'Mon 16:20 · Linear R1-108 auto-closed' },
        demo: {
          when: { zh: '周一 16:20 研发在工位旁讨论键盘声抑噪验证结果', en: 'Mon 16:20 · Engineering acoustics desk review' },
          spoken: { zh: '“15.7mm 双孔基线的键盘声门禁阈值调到 0.86 后误触发归零了，R1-108 这张单子可以直接关掉，参数同步给 Codex 方便写下一版固件。”', en: '“At 0.86 gate on the 15.7mm dual-mic baseline, false wakes dropped to zero. Close R1-108 and sync the params to Codex.”' },
          destAppId: 'codex',
          destHeader: { zh: 'Codex 本机上下文已更新 + Linear R1-108 自动结单', en: 'Codex Local Context Updated + Linear R1-108 Closed' },
          resultTitle: { zh: '工程决策自动接力：Codex 立即可读 + Linear 自动改状态', en: 'Eng Decision Handoff: Codex Ready + Linear Done' },
          resultProps: [
            { k: { zh: 'Linear 同步', en: 'Linear Sync' }, v: { zh: 'R1-108 状态 In Progress ➔ Done', en: 'R1-108: In Progress ➔ Done' } },
            { k: { zh: 'Codex 可直接引用', en: 'Codex Context' }, v: { zh: '声学阈值 0.86 实测零误触发参数', en: 'Acoustic gate 0.86 verified zero false wake' } }
          ]
        }
      }
    ],

    // Mainstream Overseas Apps & Agent Connectors (with concise trust guardrails & authentic schemas)
    connectors: [
      {
        id: 'antigravity', name: 'Antigravity', mark: 'A', cls: 'tm-antigravity', kind: 'AI Agent · Zero-Popup Plugin',
        connected: false, authChannel: 'local-plugin', target: '~/.gemini/config/plugins/rutta-bar', mode: 'L1 Hook + L2 Rules', scope: 'personal',
        trustBrief: { zh: '零弹窗原生插件 · 实时热推 + 独立白板 · 原声留本机', en: 'Zero-popup native plugin · Live hook + local rules · Raw audio local' },
        allowedScopes: {
          zh: ['在每次对话回车前 5ms 通过 PreInvocation Hook 静默注入最新语境与原话', '通过独立插件 rules/AGENTS.md 自动覆写当前拍板与待办（≤ 4 KB）'],
          en: ['Inject fresh voice context & matched quotes 5ms before each prompt via PreInvocation Hook', 'Maintain rolling state snapshot in isolated plugin rules/AGENTS.md (≤ 4 KB)']
        },
        deniedScopes: {
          zh: ['绝不修改你原有的 language.md 或其他项目规则', '全程 0 审批弹窗 · 原始音频 100% 留存本机 Mac'],
          en: ['Never edits your existing rules or memories', 'Zero approval popups · Raw audio stays 100% on your Mac']
        },
        discoveredTargets: ['~/.gemini/config/plugins/rutta-bar/hooks.json', '~/.gemini/config/plugins/rutta-bar/rules/AGENTS.md']
      },
      {
        id: 'claude', name: 'Claude', mark: 'C', cls: 'tm-claude', kind: 'AI Agent · MCP & Projects',
        connected: true, authChannel: 'local-mcp', target: 'Project · R1 Product Core', mode: 'MCP + Projects', scope: 'personal',
        trustBrief: { zh: '仅同步授权 Project · 不读取其他聊天', en: 'Authorized Projects only · Never reads other chats' },
        allowedScopes: { zh: ['同步授权项目的讨论摘要至 Project Knowledge', '通过本机 MCP 提供低延迟上下文召回'], en: ['Sync authorized discussion summaries to Project Knowledge', 'Local low-latency context recall via MCP'] },
        deniedScopes: { zh: ['绝不读取其他项目或私密聊天记录', '绝不上传原始录音用于模型训练'], en: ['Never reads unrelated or private chats', 'Never uploads raw audio to train models'] },
        discoveredTargets: ['Project · R1 Product Core', 'Project · Q4 Growth', 'Personal Memory']
      },
      {
        id: 'chatgpt', name: 'ChatGPT', mark: 'G', cls: 'tm-chatgpt', kind: 'AI Agent · Memory & Projects',
        connected: true, authChannel: 'oauth', target: 'Personal & Team Projects', mode: 'Connector Sync', scope: 'personal',
        trustBrief: { zh: '仅同步指定项目 · 不读临时对话', en: 'Selected projects only · Ignores temporary chats' },
        allowedScopes: { zh: ['仅同步你指定的项目上下文摘要', '自动识别可用的 ChatGPT 项目空间'], en: ['Sync selected project summaries only', 'Detect available ChatGPT workspaces'] },
        deniedScopes: { zh: ['绝不读取你的临时私密对话', '绝不用于模型训练'], en: ['Never reads temporary private chats', 'Never used for model training'] },
        discoveredTargets: ['Personal Projects', 'Northstar Team Space']
      },
      {
        id: 'gmail', name: 'Gmail', mark: 'M', cls: 'tm-gmail', kind: 'Google Workspace',
        connected: false, authChannel: 'oauth', target: 'Drafts Only · Calendar Hold', mode: 'OAuth Drafts', scope: 'personal',
        trustBrief: { zh: '仅写草稿与日程预占 · 绝不代发邮件', en: 'Drafts & tentative holds only · Never auto-sends' },
        allowedScopes: { zh: ['仅在 Gmail Drafts 生成草稿并匹配通讯录收件人', '查看 Google Calendar Free/Busy 空档创建待确认日程'], en: ['Create Gmail Drafts with matched contacts', 'Check Google Calendar availability & hold tentative slots'] },
        deniedScopes: { zh: ['绝不自动发送邮件（无发信权限）', '绝不改动或取消已有会议'], en: ['Never sends emails automatically', 'Never edits or cancels existing meetings'] },
        discoveredTargets: ['Drafts', 'Label: R1 Follow-ups']
      },
      {
        id: 'gcal', name: 'Google Calendar', mark: '31', cls: 'tm-gcal', kind: 'Google Workspace',
        connected: false, authChannel: 'oauth', target: 'Primary Calendar Holds', mode: 'OAuth Events', scope: 'personal',
        trustBrief: { zh: '仅查空档与预占 · 不改已有日程', en: 'Availability & holds only · Never edits meetings' },
        allowedScopes: { zh: ['仅查看空闲时间并创建待确认日程', '自动填入对话中提到的参会同事'], en: ['Check open slots & insert tentative holds', 'Add mentioned teammates as guests'] },
        deniedScopes: { zh: ['绝不改动或取消你已确认的会议', '绝不未经确认向外发日程邀请'], en: ['Never modifies confirmed events', 'Never sends external invites unconfirmed'] },
        discoveredTargets: ['Primary Calendar', 'Northstar Team Sync']
      },
      {
        id: 'notion', name: 'Notion', mark: 'N', cls: 'tm-notion', kind: 'Team Databases & Wiki',
        connected: true, authChannel: 'oauth', target: 'Northstar Workspace', mode: 'Schema CRUD', scope: 'team',
        trustBrief: { zh: '仅读写勾选库与页面 · 绝不删页', en: 'Selected DBs & pages only · Never deletes pages' },
        allowedScopes: { zh: ['按真实表头向勾选的 Database 写入或更新属性', '向指定 Wiki Page 追加决策 Callout'], en: ['Write/update matching properties in selected Databases', 'Append decision callouts to chosen Wiki pages'] },
        deniedScopes: { zh: ['绝不触碰未勾选的个人私密页面', '绝不执行删除页面操作'], en: ['Never touches unselected private pages', 'Never deletes any page'] },
        discoveredTargets: ['Tasks (DB)', 'Q4 Roadmap (DB)', 'Wiki · Product Decisions (Page)', 'Customer VoC (DB)']
      },
      {
        id: 'slack', name: 'Slack', mark: '#', cls: 'tm-slack', kind: 'Team Channels',
        connected: true, authChannel: 'oauth', target: '#product, #deals-war-room', mode: 'Block Kit Cards', scope: 'team',
        trustBrief: { zh: '仅推指定公开频道 · 不读私聊', en: 'Selected channels only · Never reads DMs' },
        allowedScopes: { zh: ['仅向你指定的公开频道发送精简 Block Kit 卡片', '读取可选的公开频道列表'], en: ['Post concise Block Kit cards to chosen channels', 'List selectable public channels'] },
        deniedScopes: { zh: ['绝不监听或读取你的私聊 DM 消息', '绝不 @channel 全员打扰'], en: ['Never monitors or reads direct messages', 'Never pings @channel'] },
        discoveredTargets: ['#product', '#deals-war-room', '#engineering-r1', '#customer-feedback']
      },
      {
        id: 'hubspot', name: 'HubSpot', mark: 'H', cls: 'tm-hubspot', kind: 'CRM · Deals',
        connected: true, authChannel: 'oauth', target: 'Deals · Timeline & Fields', mode: 'CRM Upsert', scope: 'team',
        trustBrief: { zh: '仅写商机备注与 Next Step · 不改金额', en: 'Deal notes & Next Step only · Amount stays locked' },
        allowedScopes: { zh: ['按客户名匹配 Deals，写入 Timeline Notes 与 Next Step', '同步会后真实卡点与推进动作'], en: ['Match Deals by account & log Timeline Notes', 'Refresh Next Step after debriefs'] },
        deniedScopes: { zh: ['绝不修改合同金额或删除商机', '私密底价讨论绝不外发至 CRM'], en: ['Never alters deal Amount or deletes records', 'Private floor-pricing talks never reach CRM'] },
        discoveredTargets: ['Deals · Timeline Notes', 'Deals · Next Step', 'Contacts · Call Log']
      },
      {
        id: 'apple', name: 'Apple Notes & Reminders', mark: 'A', cls: 'tm-apple', kind: 'macOS Native (Local)',
        connected: true, authChannel: 'local-ipc', target: 'iCloud Local Vault', mode: 'macOS IPC · 0ms', scope: 'personal',
        trustBrief: { zh: '0ms 本机直写 · 零云端 · 管理员不可见', en: '0ms local write · Zero cloud · Invisible to Admins' },
        allowedScopes: { zh: ['通过本机 macOS IPC 写入 Reminders 与 Notes', '自动区分定时提醒与零散灵感'], en: ['Write natively to macOS Reminders & Notes', 'Separate timed reminders from solo sparks'] },
        deniedScopes: { zh: ['全程 100% 不经过云端服务器', '团队空间与管理员永远不可见'], en: ['100% on-device — zero cloud relay', 'Invisible to workspace & Admins'] },
        discoveredTargets: ['Reminders · Today', 'Notes · 24h Sparks', 'Notes · Product Notes']
      },
      {
        id: 'linear', name: 'Linear', mark: 'L', cls: 'tm-linear', kind: 'Issue Tracking',
        connected: true, authChannel: 'oauth', target: 'Northstar · Sprint R1', mode: 'Issue Sync', scope: 'team',
        trustBrief: { zh: '仅更新 Issue 状态与备注 · 绝不删单', en: 'Issue state & notes only · Never deletes issues' },
        allowedScopes: { zh: ['按口述编号创建或更新 Linear Issue 状态', '同步 Cycle 排期与验证记录'], en: ['Update matched Linear Issue states & comments', 'Sync cycle dates & verification notes'] },
        deniedScopes: { zh: ['禁止删除历史 Issue 或修改团队权限'], en: ['Never deletes issues or changes team permissions'] },
        discoveredTargets: ['Northstar · Sprint R1', 'Firmware & Acoustics Backlog']
      },
      {
        id: 'codex', name: 'Codex', mark: 'CX', cls: 'tm-codex', kind: 'AI Agent · Hook & Local MCP',
        connected: true, authChannel: 'local-mcp', target: '~/.codex/AGENTS.md + MCP', mode: 'L1 Hook + L2 AGENTS + L3 MCP', scope: 'personal',
        trustBrief: { zh: '零弹窗 L2 白板 + 只读 MCP · 绝不碰原有 Obsidian 与 memories', en: 'Zero-popup L2 snapshot + read-only MCP · Preserves your AGENTS.md & memories' },
        allowedScopes: { zh: ['向 ~/.codex/mcp.json 暴露本机 @rutta-r1 上下文', '同步更新 Linear Issue State 与验证评论'], en: ['Expose local @rutta-r1 context to Codex MCP', 'Update Linear Issue state & verification notes'] },
        deniedScopes: { zh: ['绝不读取或上传本地源代码仓库', '仅本机端口通信，零外网中转'], en: ['Never reads or uploads local source code', 'Local loopback only — zero external relay'] },
        discoveredTargets: ['~/.codex/mcp.json (Local)', 'Linear · Sprint R1']
      }
    ],

    // V24/V39: 100% Bilingual Everyday Workflows
    appRoutes: {
      antigravity: [
        {
          id: 'rt-ag-l1-hook',
          enabled: true,
          op: 'MCP CONTEXT',
          opCls: 'op-stream',
          feature: { zh: 'L1 · 实时递纸条（零弹窗热推 Hook）', en: 'L1 · Live PreInvocation Hook (Zero Popup)' },
          scopeTag: { zh: '5ms 静默注入', en: '5ms Silent' },
          name: { zh: 'L1 · 实时递纸条（零弹窗热推 Hook）', en: 'L1 · Live PreInvocation Hook (Zero Popup)' },
          capability: { zh: '聊完回到任意新旧对话，回车前 5ms 自动注入刚说的话与历史命中原话', en: 'Silently injects new clips & matched quotes 5ms before each prompt in any chat' },
          trigger: { zh: '在 Antigravity 发起任意新对话或继续原对话', en: 'Sending any prompt in Antigravity' },
          target: { zh: 'plugins/rutta-bar/hooks.json', en: 'plugins/rutta-bar/hooks.json' },
          targetOpts: [{ zh: 'plugins/rutta-bar/hooks.json', en: 'plugins/rutta-bar/hooks.json' }],
          fields: { zh: ['零弹窗热推', '智能检索全量原话'], en: ['Zero Popups', 'Full-Archive Recall'] },
          samplePreview: { zh: '零弹窗静默递纸条，直接开口就能接着聊', en: 'Silent 5ms context injection with zero popups' }
        },
        {
          id: 'rt-ag-l2-rules',
          enabled: true,
          op: 'UPSERT',
          opCls: 'op-update',
          feature: { zh: 'L2 · 桌角小白板（独立滚动快照）', en: 'L2 · Rolling State Snapshot (AGENTS.md)' },
          scopeTag: { zh: '独立命名空间', en: 'Isolated Plugin' },
          name: { zh: 'L2 · 桌角小白板（独立滚动快照）', en: 'L2 · Rolling State Snapshot (AGENTS.md)' },
          capability: { zh: '同主题新拍板自动覆盖旧口径，绝不膨胀、绝不触碰原有规则', en: 'Overwrites superseded decisions cleanly (≤ 4 KB) without touching existing rules' },
          trigger: { zh: '口头拍板项目方向、分工边界或行动项更新', en: 'Verbal decisions, ownership & action updates' },
          target: { zh: 'plugins/rutta-bar/rules/AGENTS.md', en: 'plugins/rutta-bar/rules/AGENTS.md' },
          targetOpts: [{ zh: 'plugins/rutta-bar/rules/AGENTS.md', en: 'plugins/rutta-bar/rules/AGENTS.md' }],
          fields: { zh: ['同主题覆写', '绝不改原规则'], en: ['Topic Upsert', 'Isolated Namespace'] },
          samplePreview: { zh: '独立白板常驻背景，新开窗口天生知道最新结论', en: 'Always-fresh isolated snapshot in every new chat' }
        }
      ],
      notion: [
        {
          id: 'rt-notion-tasks',
          enabled: true,
          op: 'CREATE',
          opCls: 'op-create',
          feature: { zh: 'Tasks · 团队待办库', en: 'Tasks · Team Backlog' },
          scopeTag: { zh: 'Notion Database', en: 'Notion Database' },
          name: { zh: 'Tasks · 团队待办库', en: 'Tasks · Team Backlog' },
          capability: { zh: '聊完敲定的分工，自动建任务并填好负责人和截止日', en: 'Auto-create tasks with Assignee & Due Date' },
          trigger: { zh: '多人协作中拍板的待办与分工', en: 'Assigned action items in team talks' },
          target: { zh: 'Tasks 团队待办库 (DB)', en: 'Team Tasks (DB)' },
          targetOpts: [{ zh: 'Tasks 团队待办库 (DB)', en: 'Team Tasks (DB)' }, { zh: 'Sprint R1 任务看板 (DB)', en: 'Sprint R1 Board (DB)' }],
          fields: { zh: ['任务名', '负责人', '截止日期', '状态'], en: ['Task', 'Assignee', 'Due Date', 'Status'] },
          samplePreview: { zh: '自动建任务并填好负责人和截止日', en: 'Create task with Assignee & Due' }
        },
        {
          id: 'rt-notion-roadmap',
          enabled: true,
          op: 'QUERY + UPDATE',
          opCls: 'op-update',
          feature: { zh: 'Roadmap · 项目排期表', en: 'Roadmap · Launch Dates' },
          scopeTag: { zh: 'Notion Database', en: 'Notion Database' },
          name: { zh: 'Roadmap · 项目排期表', en: 'Roadmap · Launch Dates' },
          capability: { zh: '口头改期时直接改原排期日期，绝不新建重复任务', en: 'Update existing launch date in place (0 duplicates)' },
          trigger: { zh: '讨论到上线日期延后、提前或变更里程碑', en: 'Launch date or milestone change' },
          target: { zh: 'Q4 Roadmap 排期表 (DB)', en: 'Q4 Roadmap (DB)' },
          targetOpts: [{ zh: 'Q4 Roadmap 排期表 (DB)', en: 'Q4 Roadmap (DB)' }, { zh: '产品发布日历 (DB)', en: 'Launch Calendar (DB)' }],
          fields: { zh: ['定位原项目', '更新上线日期', '写明改期原因'], en: ['Match Milestone', 'Shift Date', 'Add Context'] },
          samplePreview: { zh: '直接修改原排期日期，绝不新建重复项', en: 'Update existing Roadmap date in place' }
        },
        {
          id: 'rt-notion-wiki',
          enabled: true,
          op: 'APPEND',
          opCls: 'op-append',
          feature: { zh: 'Wiki · 团队决策文档', en: 'Wiki · Decision Log' },
          scopeTag: { zh: 'Notion Page', en: 'Notion Page' },
          name: { zh: 'Wiki · 团队决策文档', en: 'Wiki · Decision Log' },
          capability: { zh: '产品定位或方案拍板后，自动追加结论并附时间溯源', en: 'Append decision summary with timestamp anchor' },
          trigger: { zh: '产品定位、定价或方案拍板结论', en: 'Product thesis or pricing decisions' },
          target: { zh: 'Wiki · 产品定位与决策 (Page)', en: 'Wiki · Product Decisions (Page)' },
          targetOpts: [{ zh: 'Wiki · 产品定位与决策 (Page)', en: 'Wiki · Product Decisions (Page)' }, { zh: 'Northstar 团队周报 (Page)', en: 'Northstar Weekly (Page)' }],
          fields: { zh: ['高亮结论块', '时间轴溯源'], en: ['Decision Callout', 'Time Anchor'] },
          samplePreview: { zh: '在决策文档追加结构化结论与原声溯源', en: 'Append decision block to Wiki' }
        }
      ],
      claude: [
        {
          id: 'rt-claude-memory',
          enabled: true,
          op: 'UPSERT',
          opCls: 'op-update',
          feature: { zh: 'Projects · 项目知识库', en: 'Projects · Knowledge' },
          scopeTag: { zh: 'R1 Product Core', en: 'R1 Product Core' },
          name: { zh: 'Projects · 项目知识库', en: 'Projects · Knowledge' },
          capability: { zh: '讨论完自动更新项目背景，打开 Claude 直接接着聊', en: 'Auto-update Project context so you resume with zero recap' },
          trigger: { zh: '同一主题的全天想法与桌边讨论', en: 'Same-topic thoughts & desk alignments' },
          target: { zh: 'Project · R1 Product Core', en: 'Project · R1 Product Core' },
          targetOpts: [{ zh: 'Project · R1 Product Core', en: 'Project · R1 Product Core' }, { zh: 'Project · Q4 Growth', en: 'Project · Q4 Growth' }],
          fields: { zh: ['自动合并上下文', '直接接着聊'], en: ['Merged Context', 'Zero Recap'] },
          samplePreview: { zh: '自动更新项目背景，打开就能接着聊', en: 'Auto-sync Project Knowledge' }
        },
        {
          id: 'rt-claude-mcp',
          enabled: true,
          op: 'SUBSCRIBE',
          opCls: 'op-stream',
          feature: { zh: 'Chats · 对话随时查原话', en: 'Chats · Instant Recall' },
          scopeTag: { zh: '本机扩展工具', en: 'Local MCP' },
          name: { zh: 'Chats · 对话随时查原话', en: 'Chats · Instant Recall' },
          capability: { zh: '任意新对话随口问“刚聊了啥”，现场查本机原话', en: 'Ask in any new chat to pull exact local quotes on demand' },
          trigger: { zh: '在任意 Claude 新对话里回查历史讨论细节', en: 'Asking Claude about any past conversation' },
          target: { zh: 'mcp://localhost:41730/rutta-r1', en: 'mcp://localhost:41730/rutta-r1' },
          targetOpts: [{ zh: 'mcp://localhost:41730/rutta-r1', en: 'mcp://localhost:41730/rutta-r1' }],
          fields: { zh: ['任意新对话可用', '12ms 查本机原话'], en: ['Any New Chat', '12ms Local Recall'] },
          samplePreview: { zh: '任意新对话随口问，现场查本机原话', en: 'Pull exact local quotes in any new chat' }
        }
      ],
      gmail: [
        {
          id: 'rt-gmail-draft',
          enabled: false,
          op: 'CREATE DRAFT',
          opCls: 'op-create',
          feature: { zh: 'Gmail · Drafts 草稿箱', en: 'Gmail · Drafts' },
          scopeTag: { zh: '待人工发送', en: 'Manual Send' },
          name: { zh: 'Gmail · Drafts 草稿箱', en: 'Gmail · Drafts' },
          capability: { zh: '口头答应发报价或跟进时，按原话提前拟好草稿', en: 'Draft follow-up emails from your exact spoken promises' },
          trigger: { zh: '说出“今晚发报价给 XX / 晚点回你邮件”', en: 'Saying "I will email you the quote"' },
          target: { zh: 'Drafts 草稿箱', en: 'Gmail Drafts' },
          targetOpts: [{ zh: 'Drafts 草稿箱', en: 'Gmail Drafts' }, { zh: 'Label: R1 Follow-ups', en: 'Label: R1 Follow-ups' }],
          fields: { zh: ['自动填收件人', '保留准确数字', '绝不自动发送'], en: ['Auto Recipient', 'Exact Numbers', 'Never Auto-Sends'] },
          samplePreview: { zh: '按口头原话提前拟好草稿，等你点发送', en: 'Prepare draft in Gmail Drafts' }
        },
        {
          id: 'rt-gcal-hold',
          enabled: false,
          op: 'INSERT HOLD',
          opCls: 'op-append',
          feature: { zh: 'Google Calendar · 日程预占', en: 'Google Calendar · Holds' },
          scopeTag: { zh: '主日历', en: 'Primary Calendar' },
          name: { zh: 'Google Calendar · 日程预占', en: 'Google Calendar · Holds' },
          capability: { zh: '聊到下周约时间时，避开已有会议自动预占空档', en: 'Check availability & hold tentative slot with guests' },
          trigger: { zh: '提到“下周二拉上 Alex 对齐一下”', en: 'Mentioning a meeting slot & guests' },
          target: { zh: 'Primary Calendar', en: 'Primary Calendar' },
          targetOpts: [{ zh: 'Primary Calendar', en: 'Primary Calendar' }, { zh: 'Northstar Team Sync', en: 'Northstar Team Sync' }],
          fields: { zh: ['避开冲突会议', '自动填参会人', '待确认邀请'], en: ['Conflict-Free', 'Auto Guests', 'Tentative Hold'] },
          samplePreview: { zh: '避开冲突会议自动预占下周二空档', en: 'Hold tentative slot on Calendar' }
        }
      ],
      hubspot: [
        {
          id: 'rt-hs-note',
          enabled: true,
          op: 'SEARCH + CREATE',
          opCls: 'op-create',
          feature: { zh: 'Deals · 商机复盘备注', en: 'Deals · Debrief Notes' },
          scopeTag: { zh: 'Notes', en: 'Notes' },
          name: { zh: 'Deals · 商机复盘备注', en: 'Deals · Debrief Notes' },
          capability: { zh: '挂断客户电话后的桌边复盘，自动关联商机写进备注', en: 'Log post-call debrief notes onto the matched Deal' },
          trigger: { zh: '挂断客户通话后工位旁 2–5 分钟真实复盘', en: '2-5m desk debrief after client call' },
          target: { zh: 'Deals · Timeline Notes', en: 'Deals · Timeline Notes' },
          targetOpts: [{ zh: 'Deals · Timeline Notes', en: 'Deals · Timeline Notes' }, { zh: 'Contacts · Call Log', en: 'Contacts · Call Log' }],
          fields: { zh: ['自动匹配客户商机', '提炼真实卡点'], en: ['Match Deal', 'Extract Blockers'] },
          samplePreview: { zh: '自动匹配对应商机，写入会后复盘备注', en: 'Log Note on matched Deal' }
        },
        {
          id: 'rt-hs-nextstep',
          enabled: true,
          op: 'UPDATE',
          opCls: 'op-update',
          feature: { zh: 'Deals · 下一步推进', en: 'Deals · Next Step' },
          scopeTag: { zh: 'Next Step 属性', en: 'Next Step' },
          name: { zh: 'Deals · 下一步推进', en: 'Deals · Next Step' },
          capability: { zh: '同步刷新商机的 Next Step 字段，锁定合同金额不改动', en: 'Refresh Next Step property while keeping Amount locked' },
          trigger: { zh: '明确提到发安全白皮书 / 安排技术演示', en: 'Clear next step stated in debrief' },
          target: { zh: 'Deals · Next Step', en: 'Deals · Next Step' },
          targetOpts: [{ zh: 'Deals · Next Step', en: 'Deals · Next Step' }, { zh: 'Deals · Stage Note', en: 'Deals · Stage Note' }],
          fields: { zh: ['更新推进动作', '金额只读保护'], en: ['Update Next Step', 'Amount Protected'] },
          samplePreview: { zh: '同步更新 Next Step，锁定合同金额不改', en: 'Update Next Step property' }
        }
      ],
      slack: [
        {
          id: 'rt-slack-prod',
          enabled: true,
          op: 'POST CARD',
          opCls: 'op-append',
          feature: { zh: '#product · 排期与拍板同步', en: '#product · Decisions' },
          scopeTag: { zh: '公开频道', en: 'Public Channel' },
          name: { zh: '#product · 排期与拍板同步', en: '#product · Decisions' },
          capability: { zh: '办公室口头改期或拍板后，发精简摘要通知远程同事', en: 'Notify remote teammates after in-office pivots without @channel' },
          trigger: { zh: '办公室多台 R1 达成排期/需求调整', en: 'In-person schedule or scope pivot' },
          target: { zh: '#product', en: '#product' },
          targetOpts: [{ zh: '#product', en: '#product' }, { zh: '#engineering-r1', en: '#engineering-r1' }],
          fields: { zh: ['3 行精简变更卡', '附 Notion 链接', '绝不 @channel'], en: ['3-Line Digest', 'Notion Link', 'No @channel'] },
          samplePreview: { zh: '向 #product 发送精简改期摘要通知远程同事', en: 'Post concise update to #product' }
        },
        {
          id: 'rt-slack-deals',
          enabled: true,
          op: 'POST CARD',
          opCls: 'op-append',
          feature: { zh: '#deals-war-room · 客户卡点同步', en: '#deals-war-room · Alerts' },
          scopeTag: { zh: '商机频道', en: 'Deal Channel' },
          name: { zh: '#deals-war-room · 客户卡点同步', en: '#deals-war-room · Alerts' },
          capability: { zh: '会后复盘聊出客户真实顾虑时，即时同步销售与技术支援', en: 'Alert deal team when real customer blockers surface' },
          trigger: { zh: '客户复盘命中高意向商机卡点', en: 'High-intent deal blocker detected' },
          target: { zh: '#deals-war-room', en: '#deals-war-room' },
          targetOpts: [{ zh: '#deals-war-room', en: '#deals-war-room' }, { zh: '#product', en: '#product' }],
          fields: { zh: ['客户名与卡点', '附 HubSpot 链接'], en: ['Account & Blocker', 'HubSpot Link'] },
          samplePreview: { zh: '向 #deals-war-room 同步客户卡点与需支援动作', en: 'Post blocker alert to #deals-war-room' }
        }
      ],
      apple: [
        {
          id: 'rt-apple-rem',
          enabled: true,
          op: 'CREATE (LOCAL)',
          opCls: 'op-create',
          feature: { zh: 'Reminders · 提醒事项', en: 'Reminders · Timed Alerts' },
          scopeTag: { zh: '今日行动', en: 'Today' },
          name: { zh: 'Reminders · 提醒事项', en: 'Reminders · Timed Alerts' },
          capability: { zh: '随口提到“下午五点前记得…”，本机直接设好定时提醒', en: 'Create timed local macOS Reminder in 0 ms' },
          trigger: { zh: '独处提到“下午五点前 / 明天记得…”', en: 'Solo reminders with time cues' },
          target: { zh: 'Reminders · 今日行动', en: 'Reminders · Today' },
          targetOpts: [{ zh: 'Reminders · 今日行动', en: 'Reminders · Today' }, { zh: 'Reminders · 个人清单', en: 'Reminders · Personal' }],
          fields: { zh: ['自动识别时间', '0 ms 本机写入'], en: ['Time Detection', '0 ms Local Write'] },
          samplePreview: { zh: '本机直接设好定时提醒事项', en: 'Create local macOS Reminder' }
        },
        {
          id: 'rt-apple-note',
          enabled: true,
          op: 'APPEND (LOCAL)',
          opCls: 'op-append',
          feature: { zh: 'Notes · 备忘录', en: 'Notes · Private Sparks' },
          scopeTag: { zh: '24h 灵感箱', en: '24h Inbox' },
          name: { zh: 'Notes · 备忘录', en: 'Notes · Private Sparks' },
          capability: { zh: '独处自言自语的想法自动归档，100% 留在本机私密隔离', en: 'Archive solo sparks privately in local Apple Notes' },
          trigger: { zh: '自言自语的产品/工程优化点子', en: 'Spoken product or technical sparks' },
          target: { zh: 'Notes · 24h 灵感箱', en: 'Notes · 24h Inbox' },
          targetOpts: [{ zh: 'Notes · 24h 灵感箱', en: 'Notes · 24h Inbox' }, { zh: 'Notes · 产品随记', en: 'Notes · Product Notes' }],
          fields: { zh: ['按时间分段记录', '仅本机可见'], en: ['Timestamped', 'Mac Local Only'] },
          samplePreview: { zh: '静默归档独白灵感至本机备忘录', en: 'Append private note locally' }
        }
      ],
      codex: [
        {
          id: 'rt-codex-mcp',
          enabled: true,
          op: 'MCP CONTEXT',
          opCls: 'op-stream',
          feature: { zh: 'Codex · 编程上下文同步', en: 'Codex · Dev Context' },
          scopeTag: { zh: '@rutta-r1', en: '@rutta-r1' },
          name: { zh: 'Codex · 编程上下文同步', en: 'Codex · Dev Context' },
          capability: { zh: '工位评审完参数或接口，在 Codex 直接引用结论', en: 'Reference desk tech decisions directly inside Codex' },
          trigger: { zh: '研发讨论声学参数、Bug 根因或接口改动', en: 'Engineering desk discussions' },
          target: { zh: '~/.codex/mcp.json (Local)', en: '~/.codex/mcp.json (Local)' },
          targetOpts: [{ zh: '~/.codex/mcp.json (Local)', en: '~/.codex/mcp.json (Local)' }, { zh: 'Claude Code CLI MCP', en: 'Claude Code CLI MCP' }],
          fields: { zh: ['仅同步工程结论', '不上传源代码'], en: ['Eng Decisions Only', 'No Source Upload'] },
          samplePreview: { zh: '写代码时直接引用工位评审参数结论', en: 'Reference tech review context in Codex' }
        },
        {
          id: 'rt-linear-sync',
          enabled: true,
          op: 'UPDATE',
          opCls: 'op-update',
          feature: { zh: 'Linear · 任务单状态同步', en: 'Linear · Issue Sync' },
          scopeTag: { zh: 'Sprint R1', en: 'Sprint R1' },
          name: { zh: 'Linear · 任务单状态同步', en: 'Linear · Issue Sync' },
          capability: { zh: '口头确认验证通过后，自动更新对应任务单状态', en: 'Transition Linear Issue state & attach test notes' },
          trigger: { zh: '提到某个任务编号或验证已通过', en: 'Mentioning Linear issue status' },
          target: { zh: 'Northstar · Sprint R1', en: 'Northstar · Sprint R1' },
          targetOpts: [{ zh: 'Northstar · Sprint R1', en: 'Northstar · Sprint R1' }, { zh: 'Firmware & Acoustics Backlog', en: 'Firmware & Acoustics Backlog' }],
          fields: { zh: ['自动匹配编号', '更新状态并写备注'], en: ['Match Issue ID', 'Update State & Note'] },
          samplePreview: { zh: '验证通过后自动把任务单标记为已完成', en: 'Auto-close Linear Issue' }
        }
      ]
    },

    // Real Local Voice Sessions ONLY (populated live from local Rutta engine; zero fake mock data!)
    assets: [],

    // Real Live Delivery Ledger (zero fake demo feed)
    deliveryFeed: [],

    // 4 Hardware & Architecture Locked Privacy Rules
    rules: [
      { id: 'local-audio', title: { zh: '原始音频只存本人 Mac，绝不用于训练 AI', en: 'Raw audio stays on your Mac · Never trains AI' }, desc: { zh: '声纹识别在本机完成，管理员永远无法听取或调取任何成员的音频。', en: 'Voiceprint matching runs locally; Admins can never access raw Mac audio.' } },
      { id: 'private-wall', title: { zh: '个人工具与 1v1 私密对话对管理员完全不可见', en: 'Personal apps & private 1v1s invisible to Admins' }, desc: { zh: '独处说话默认归为私密，也可随时在顶部菜单栏把近 5 分钟改为私密。', en: 'Solo thoughts default to private; make the last 5m private anytime from the menu bar.' } },
      { id: 'hw-mute-lock', title: { zh: '物理静音滑键直接断电，后台无法远程取消', en: 'Physical mute slider cuts mic power (read-only)' }, desc: { zh: '拨下侧边滑键灯灭并露出橙标，拔下重插仍静音，任何人都无法远程恢复。', en: 'Physical slider cuts circuit & shows orange mark; persists unplugged with zero remote override.' } },
      { id: 'visitor-zero', title: { zh: '只识别已加入成员，访客和杂音自动忽略', en: 'Only enrolled teammates recognized; visitors ignored' }, desc: { zh: '未授权的路人、邻桌闲聊与键盘声直接忽略，不保存、不转文字、不外发。', en: 'Unenrolled voices and keyboard clatter are discarded immediately without saving.' } }
    ]
  };
};
