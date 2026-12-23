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
    selectedAssetId: 'asset-quick-codex',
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
        name: 'Leo Park',
        email: 'leo@northstar.co',
        isAdmin: false,
        color: '#1E293B',
        role: { zh: '产品与系统工程', en: 'Product' },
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

    // 24h Continuous Voice Assets (Quick Prompts + Long Sessions + Desk Debriefs)
    assets: [
      {
        id: 'asset-quick-codex',
        captureKind: 'prompt',
        timelineDay: 'today',
        hourPos: 15.30,
        dayGroup: { zh: '今天 · 今日记录', en: 'Today' },
        visibility: 'private',
        playbookId: 'pb-dev-mcp',
        stitchedSpan: { zh: '快速口述 14 秒 · 本机 STT · 蓝牙耳机保持立体声', en: '14s Quick Prompt · Local STT · Headphones kept in Stereo' },
        capturedBars: ['bar-midnight'],
        when: { zh: '15:18', en: '15:18' },
        dateFull: { zh: '今天 15:18 · 快速口述', en: 'Today 15:18 · Quick Prompt' },
        duration: '00:14',
        durationSec: 14,
        pinPct: 50,
        pinLabel: { zh: '00:07 重连退避指令', en: '00:07 Backoff prompt' },
        shortTitle: { zh: '给 Codex：把 WebSocket 退避上限改成 15s 并补单测', en: 'Codex Prompt: Cap WebSocket backoff at 15s + unit test' },
        title: { zh: '给 Codex 的短指令：重构 WebSocket 重连退避至 15 秒上限并补单元测试', en: 'Quick Prompt for Codex: Cap WebSocket retry backoff at 15s & add unit tests' },
        keyFact: {
          kicker: { zh: '快速口述 · 12ms 本机 MCP 直达 Codex', en: 'QUICK PROMPT · 12MS LOCAL MCP TO CODEX' },
          before: { zh: '60s 固定重试窗口', en: '60s fixed retry' },
          after: { zh: '3s / 7s / 15s 阶梯上限 + 单测', en: '3s / 7s / 15s backoff + unit tests' },
          whyNot: { zh: '未用蓝牙耳机麦：继续用星光色 R1 拾音，AirPods 听歌全程保持立体声', en: 'Kept AirPods on stereo A2DP by routing input through Starlight R1' },
          note: { zh: '对着合盖 Mac 随口说 14 秒，已按纯净提示词格式写入本机 Codex 上下文，随时一键复制。', en: '14s spoken prompt with MacBook lid closed — cleaned and mounted in local Codex MCP.' }
        },
        participants: [
          { memberId: 'leo', sharePct: 100 }
        ],
        deliveries: [
          {
            appId: 'codex',
            appName: 'Codex',
            badge: { zh: '已挂载本机 MCP · 15:18', en: 'Mounted Local MCP · 15:18' },
            destTitle: '~/.codex/mcp.json · @rutta-r1',
            bodyLines: [
              { zh: 'Prompt：将 syncClient.ts 的 WebSocket 断线重连从 60s 固定退避改为 3s → 7s → 15s 阶梯上限，并补充弱网切换单元测试。', en: 'Prompt: Update syncClient.ts WebSocket reconnect from fixed 60s to 3s → 7s → 15s capped backoff, and add offline/wake unit tests.' },
              { zh: '边界：仅传这条口述指令文字，绝不读取或上传你的源码仓库。', en: 'Boundary: Text prompt only — zero source repository upload.' }
            ],
            promptHint: { zh: '已在 Codex 就绪，直接粘贴或引用 @rutta-r1 执行', en: 'Ready in Codex — paste or cite @rutta-r1' },
            ctaLabel: { zh: '复制指令给 Codex', en: 'Copy for Codex' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '15:18', actorId: 'leo', zh: '快捷键 ⌘⇧Space 触发 14 秒快速口述（输入：星光色 R1，输出：AirPods 立体声未降级）', en: '14s Quick Prompt via ⌘⇧Space (Input: Starlight R1 · Output: Stereo A2DP locked)' },
          { time: '15:18', actorId: null, zh: '本机转写完成，仅存 Leo 本机并开放给本机 Codex MCP', en: 'Transcribed locally and mounted to Leo’s local Codex MCP' }
        ],
        transcript: [
          { sec: 2, ts: '00:02', speakerId: 'leo', zh: 'Codex，把 syncClient 里的 WebSocket 断线重连退避改成 3 秒、7 秒、上限 15 秒，顺便补一个合盖唤醒重连的单元测试。', en: 'Codex, refactor syncClient WebSocket reconnect backoff to 3s, 7s, 15s cap, and add a lid-wake reconnect unit test.' }
        ]
      },
      {
        id: 'asset-claude-pos',
        captureKind: 'session',
        timelineDay: 'today',
        hourPos: 14.33,
        stitchFromHour: 10.25,
        dayGroup: { zh: '今天 · 讨论回顾', en: 'Today · Discussions' },
        visibility: 'team', // 'team' | 'private'
        playbookId: 'pb-claude',
        stitchedSpan: { zh: '自动合并了 10:15 与 14:20 两段相关讨论', en: 'Combined 10:15 & 14:20 discussions' },
        capturedBars: ['bar-silver', 'bar-midnight'],
        when: { zh: '14:20', en: '14:20' },
        dateFull: { zh: '今天 14:20 · 工位桌边', en: 'Today 14:20 · Desk side' },
        duration: '11:42',
        durationSec: 702,
        pinPct: 52,
        pinLabel: { zh: '06:04 确定后台轻量化方向', en: '06:04 Confirm lightweight direction' },
        shortTitle: { zh: '与 Maya 对齐：R1 后台保持轻量同步', en: 'Sync w/ Maya: Keep R1 Console Lightweight' },
        title: { zh: 'R1 后台定调：平时不用打开，聊完自动同步到常用 App', en: 'Keep R1 lightweight: quietly sync talks into daily apps' },
        keyFact: {
          kicker: { zh: '讨论结论 · 已自动同步到常用 App', en: 'KEY TAKEAWAY · SYNCED TO DAILY APPS' },
          before: { zh: '重型会议协作软件', en: 'Heavy meeting software' },
          after: { zh: '自动整理重点 + 同步到常用 App', en: 'Silent context sync into everyday apps' },
          whyNot: { zh: '否决重型后台：不新增看板，直接同步回大家已在用的工具', en: 'Ruled out a heavy inbox — context lands straight in your existing apps' },
          note: { zh: '合并了上午 10:15 的想法和下午 14:20 的讨论结论，打开 Claude 就能直接接着聊', en: 'Morning thought + afternoon alignment merged automatically into Claude' }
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
            badge: { zh: '已同步 · 14:32', en: 'Synced · 14:32' },
            destTitle: 'Project · R1 Product Core',
            bodyLines: [
              { zh: '产品方向：R1 后台保持轻量，平时不打扰，聊完自动整理进大家本来就在用的 App', en: 'Direction: keep R1 lightweight and sync straight into daily tools' },
              { zh: '首批重点工具：Claude、Gmail & 日历、Notion、Slack、HubSpot、Apple Notes、Codex', en: 'Mainstream tools: Claude, Gmail/Cal, Notion, Slack, HubSpot, Apple Notes, Codex' },
              { zh: '新手体验：用简单清晰的 3 步引导，让新用户看完真实效果后再按需连接 App', en: 'Onboarding: 3-step walkthrough showing real output before connecting apps' }
            ],
            promptHint: { zh: '回 Claude 可直接接着问：“按刚才我和 Maya 聊的方向，梳理一份极简首页结构”', en: 'Continue in Claude: "Draft the simple homepage layout based on our talk"' },
            ctaLabel: { zh: '打开 Claude ↗', en: 'Open Claude ↗' }
          },
          {
            appId: 'notion',
            appName: 'Notion',
            badge: { zh: '已添加团队待办 · 14:32', en: 'Added Team To-Dos · 14:32' },
            destTitle: { zh: 'Northstar Wiki · 产品定位与待办', en: 'Northstar Wiki · Product Direction & Tasks' },
            bodyLines: [
              { zh: '☐ 精简控制台页面信息，保留「同步中心、App 与同步、讨论回顾、我的 R1 与隐私」', en: '☐ Keep console calm: Sync Hub, Apps, Recap & My R1' },
              { zh: '☐ 补齐 4 色 R1 机身图与顶部菜单栏「近 5 分钟转私密」快捷撤回入口', en: '☐ Add 4-finish R1 photos & menu bar 5m private pullback' }
            ],
            ctaLabel: { zh: '打开 Notion ↗', en: 'Open Notion ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '10:15', actorId: null, zh: 'Leo 本机 R1 记录下 35 秒个人想法（仅存本机）', en: 'Local R1 captured 35s solo thought locally' },
          { time: '14:20', actorId: null, zh: 'Maya 与 Leo 的 2 台 R1 自动合并，并与上午 10:15 同一话题合并整理', en: '2 R1 units merged and combined with 10:15 clip on same topic' },
          { time: '14:32', actorId: null, zh: '已自动同步至 Claude 项目背景与 Notion 团队待办', en: 'Auto-synced to Claude Project & Notion To-Dos' }
        ],
        transcript: [
          { sec: 12, ts: { zh: '10:15 · 第 1 段', en: '10:15 · Part 1' }, speakerId: 'leo', zh: '刚想明白一件事，我们之前把 R1 后台做得太重了，没人想每天再多开一个软件勾待办。', en: 'Just realized our console is way too heavy—nobody wants another task app.' },
          { sec: 185, ts: { zh: '14:23 · 第 2 段', en: '14:23 · Part 2' }, speakerId: 'maya', zh: '对，R1 后台就该安安静静留在后台，把讨论真实存下来，然后自动整理进大家本来就在用的软件里。', en: 'Exactly. R1 should stay quiet in the background and organize talks into tools people already use.' },
          { sec: 364, ts: { zh: '14:26 · 第 2 段', en: '14:26 · Part 2' }, speakerId: 'leo', zh: '比如今天咱俩聊完，结论直接进我的 Claude 项目背景，我回工位打开 Claude 就能直接接着聊，待办直接进 Notion。', en: 'Right—after we talk, it lands straight in my Claude Project so I can continue there, and to-dos land in Notion.' },
          { sec: 540, ts: { zh: '14:29 · 第 2 段', en: '14:29 · Part 2' }, speakerId: 'maya', zh: '而且用大白话写清楚每个功能，让新用户插上 R1 不用折腾配置就能自然用起来。', en: 'And use plain, clear wording so new users start effortlessly.' }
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
        shortTitle: { zh: '口头答应今晚发安全说明并约下周二对齐', en: 'Promised Security Brief + Tuesday Hold' },
        title: { zh: '今晚发本地安全白皮书与 3 个月试点方案给 Acme，并约下周二对齐', en: 'Send local security brief & 3-month pilot plan to Acme tonight' },
        keyFact: {
          kicker: { zh: '捕捉到口头对外承诺 · 原声已留存本机', en: 'SPOKEN FOLLOW-UP DETECTED · STORED LOCALLY' },
          before: { zh: '口头随口答应（易漏诺）', en: 'Verbal promise' },
          after: { zh: '可自动生成 Gmail 草稿 + 日历', en: 'Ready for Gmail Draft + Calendar' },
          note: { zh: '工位旁 45 秒站立对话，已识别收件人 Sarah、安全白皮书要点与下周二对齐时间。', en: 'Captured during a 45s desk chat — matched Sarah, security brief scope & Tuesday review.' }
        },
        participants: [
          { memberId: 'leo', sharePct: 58 },
          { memberId: 'sam', sharePct: 42 }
        ],
        deliveries: [],
        nudge: {
          playbookId: 'pb-gmail',
          kicker: { zh: '口头承诺提醒', en: 'FOLLOW-UP SUGGESTION' },
          title: { zh: '检测到你刚才答应「今晚发安全说明并约下周二」', en: 'Caught your promise to email Sarah & hold Tuesday' },
          desc: { zh: '已按原话拟好 Gmail 草稿并避开日历冲突，只存草稿箱绝不代发。', en: 'Prepared Gmail Draft & conflict-free hold — saves to Drafts only, never auto-sends.' },
          cta: { zh: '存入 Gmail 草稿箱', en: 'Save to Gmail Drafts' }
        },
        auditLogs: [
          { time: '11:15', actorId: null, zh: 'Leo 与 Sam 的 R1 记录下 45 秒桌边对话，原声保存于本机 Mac', en: '2 R1 units captured 45s desk conversation locally' },
          { time: '11:16', actorId: null, zh: '识别出 1 项发邮件承诺与 1 项约会时间（因尚未连接 Gmail，仅保留记录并提示）', en: 'Detected email & calendar commitment (Gmail not connected yet)' }
        ],
        transcript: [
          { sec: 5, ts: '00:05', speakerId: 'sam', zh: '对了，Acme 的 Sarah 刚问咱们今晚能不能发一版本地音频安全说明和 Mac 试点方案？', en: 'By the way, Sarah at Acme asked if we can email the local-audio security brief and Mac pilot plan tonight?' },
          { sec: 22, ts: '00:22', speakerId: 'leo', zh: '行，我今晚发邮件把原声留本机白皮书和 3 个月 Mac 软件试点方案发给 Sarah，顺便约下周二下午三点拉上 Alex 过一遍部署。', en: 'Sure, I’ll email Sarah our local-audio whitepaper and 3-month Mac pilot plan tonight and hold Tuesday 3 PM with Alex.' }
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
          whyNot: { zh: '否决年度折扣：真正卡点是 InfoSec 禁止录音上云，不是价格', en: 'Dropped discount pitch — InfoSec cloud-audio ban is the real blocker' },
          note: { zh: '挂断客户 Zoom 后 40 秒在桌边聊出的关键判断（绝不录通话对方），已同步至 HubSpot 与 Slack', en: 'Post-Zoom desk debrief only (never records remote caller) — synced to HubSpot & Slack' }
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
            destTitle: 'Deal · Acme Corp (3-Month Pilot)',
            bodyLines: [
              { zh: '真实卡点：CTO 担忧云端存原声，需重点演示本机音频隔离 + 物理静音设计', en: 'Real Blocker: CTO security check on raw audio — lead with local-Mac audio isolation' },
              { zh: '推进节奏：先用独立 Mac 软件开展 3 个月免费试点，R1 硬件列为首批内测名单', en: 'Next Step: Start 3-month Mac app pilot first; queue for R1 hardware design pilot' }
            ],
            ctaLabel: { zh: '打开 HubSpot Deal ↗', en: 'Open in HubSpot ↗' }
          },
          {
            appId: 'slack',
            appName: 'Slack',
            badge: { zh: '已播报至 #deals-war-room · 15:08', en: 'Posted to #deals-war-room · 15:08' },
            destTitle: { zh: '#deals-war-room · Acme Corp 复盘简讯', en: '#deals-war-room · Acme Corp Debrief' },
            bodyLines: [
              { zh: 'Maya & Sam 刚挂断 Acme 通话：核心切入点锁定「原声不出 Mac 本机」，下周二由工程陪跑演示。', en: 'Maya & Sam debriefed post-Zoom: lead with local-only Mac audio; eng walkthrough Tuesday.' },
              { zh: 'via Rutta R1 · 3m desk debrief · 原声保留当事人本机', en: 'via Rutta R1 · 3m desk debrief · Raw audio kept local' }
            ],
            ctaLabel: { zh: '在 Slack 中查看 ↗', en: 'Open in Slack ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '15:04', actorId: null, zh: '检测到 Zoom 结束后桌边继续复盘（2 台 R1 自动合并）', en: 'Captured 3m desk debrief right after Zoom ended (2 R1s merged)' },
          { time: '15:08', actorId: null, zh: '已自动记入 HubSpot 商机备注并同步至 Slack #deals-war-room', en: 'Synced to HubSpot Deal & Slack #deals-war-room' }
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
          kicker: { zh: '仅自己可见 · 管理员与团队不可见', en: 'PRIVATE NOTE · INVISIBLE TO TEAM & ADMINS' },
          before: { zh: '60 秒固定重传窗口', en: '60s fixed retry' },
          after: { zh: '3s → 7s → 上限 15 秒', en: '3s → 7s → 15s cap' },
          note: { zh: '仅识别到你本人发言，自动保存为私密记录并直接写入你的 Mac 备忘录与提醒事项', en: 'Single speaker detected — private and routed only to your personal Mac apps' }
        },
        participants: [
          { memberId: 'leo', sharePct: 100 }
        ],
        deliveries: [
          {
            appId: 'apple',
            appName: 'Apple Reminders',
            badge: { zh: '已落入个人提醒 · 09:43', en: 'Added to Reminders · 09:43' },
            destTitle: { zh: '提醒事项 · 个人清单', en: 'Reminders · Personal List' },
            bodyLines: [
              { zh: '☐ 周五 18:00 前续费 rutta-dev 测试域名', en: '☐ Renew rutta-dev test domain before Fri 18:00' }
            ],
            ctaLabel: { zh: '打开提醒事项 ↗', en: 'Open Reminders ↗' }
          },
          {
            appId: 'apple',
            appName: 'Apple Notes',
            badge: { zh: '已追加本机备忘录 · 09:43', en: 'Saved to Apple Notes · 09:43' },
            destTitle: { zh: '备忘录 · 工程随手记', en: 'Notes · Engineering Sparks' },
            bodyLines: [
              { zh: '开盖唤醒 Wi-Fi 切换延迟根因：后台重传撞上 60s 退避，改成 3s / 7s / 15s 阶梯上限。', en: 'Lid-wake Wi-Fi lag hit 60s retry window — switch to 3s / 7s / 15s backoff.' }
            ],
            ctaLabel: { zh: '打开苹果备忘录 ↗', en: 'Open Apple Notes ↗' }
          },
          {
            appId: 'codex',
            appName: 'Codex / Claude Code',
            badge: { zh: '本机私有 MCP 可读', en: 'Local Private MCP Ready' },
            destTitle: 'Local MCP · Private Dev Context',
            bodyLines: [
              { zh: '在 Codex 直接引用 @rutta 即可读取这条本机私密排查思路（不出本机 Mac）', en: 'Reference via @rutta in Codex locally (never leaves your Mac)' }
            ],
            ctaLabel: { zh: '复制 @rutta 上下文 ↗', en: 'Copy @rutta ref ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '09:42', actorId: null, zh: '仅识别到 Leo Park 本人发言，自动归为私密记录（团队与管理员不可见）', en: 'Single speaker (Leo) — locked to Personal Private scope' },
          { time: '09:43', actorId: null, zh: '已自动写入本机 Apple 提醒事项与备忘录', en: 'Saved locally to Apple Reminders & Apple Notes' }
        ],
        transcript: [
          { sec: 4, ts: '00:04', speakerId: 'leo', zh: '记一下，提醒我周五前把测试域名续费了。', en: 'Remind me to renew the dev domain before Friday.' },
          { sec: 14, ts: '00:14', speakerId: 'leo', zh: '另外开盖唤醒慢是因为重传撞到 60 秒固定窗口，等会改成 3 秒、7 秒、上限 15 秒。', en: 'Also lid-wake lag hit the 60s fixed retry window—change backoff to 3s, 7s, 15s cap.' }
        ]
      },
      {
        id: 'asset-maya-private',
        timelineDay: 'today',
        hourPos: 8.92,
        dayGroup: { zh: '今天 · 24h 连续拾音流', en: 'Today · 24h Ambient Stream' },
        visibility: 'private', // STRICTLY MAYA ONLY — INVISIBLE TO LEO & CHLOE!
        playbookId: 'pb-apple-solo',
        stitchedSpan: { zh: '单人 32 秒随口独白 · Maya 银色 R1 本机私密 · 仅本人可见', en: '32s solo thought · Maya Silver R1 · Private' },
        capturedBars: ['bar-silver'],
        when: { zh: '08:55', en: '08:55' },
        dateFull: { zh: '今天 08:55 · 创始人桌边独处', en: 'Today 08:55 · Founder desk solo' },
        duration: '00:32',
        durationSec: 32,
        pinPct: 50,
        pinLabel: { zh: '00:16 月报核心数据', en: '00:16 Monthly investor KPIs' },
        shortTitle: { zh: '早间自言自语：投资人月报 3 个核心数字', en: 'Solo Note: 3 Investor Update Metrics' },
        title: { zh: '个人随口备忘：本月投资人更新突出 15 家早鸟团队与 94% 次周留存', en: 'Private Draft: Highlight 15 early teams & 94% W2 retention for investor memo' },
        keyFact: {
          kicker: { zh: '仅自己可见 · 其他成员不可见', en: 'PRIVATE NOTE · INVISIBLE TO TEAMMATES' },
          before: { zh: '零散备忘要点', en: 'Raw mental notes' },
          after: { zh: '已存 Maya 本机 Apple Notes', en: 'Saved to Maya’s Mac Apple Notes' },
          note: { zh: '仅识别到 Maya 本人声纹，自动保存为私密记录并直接写入你的 Mac 备忘录', en: 'Single speaker (Maya) — locked strictly to your local Apple Notes' }
        },
        participants: [
          { memberId: 'maya', sharePct: 100 }
        ],
        deliveries: [
          {
            appId: 'apple',
            appName: 'Apple Notes',
            badge: { zh: '已追加本机备忘录 · 08:56', en: 'Saved to Apple Notes · 08:56' },
            destTitle: { zh: '备忘录 · 创始人随记（仅 Maya 本机）', en: 'Notes · Founder Private (Maya’s Mac)' },
            bodyLines: [
              { zh: '投资人月报要点：1) 早鸟试点已落地 15 支线下团队；2) 24h 合盖待机次周留存 94%；3) 下月主攻原声留本机合规卖点。', en: 'Investor memo: 15 co-located teams live, 94% W2 retention, lead with local-only audio compliance.' }
            ],
            ctaLabel: { zh: '打开苹果备忘录 ↗', en: 'Open Apple Notes ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '08:55', actorId: null, zh: '识别仅机主 Maya Lin 1 人发言，默认归入「个人私密」（仅本人可见）', en: 'Single speaker (Maya) — locked to Personal Private scope' },
          { time: '08:56', actorId: null, zh: '0ms 本机写入 Maya 的 Apple Notes，绝不进入团队空间', en: 'Saved locally to Maya’s Apple Notes with zero cloud sync' }
        ],
        transcript: [
          { sec: 4, ts: '00:04', speakerId: 'maya', zh: '记一下，周五给投资人发月报别写太长，重点提三个数字就行。', en: 'Note for Friday investor update—keep it tight around three numbers.' },
          { sec: 16, ts: '00:16', speakerId: 'maya', zh: '第一是 15 支线下高频沟通团队跑起来了，第二是次周留存 94%，第三重点讲原声留本机的合规优势。', en: 'First 15 co-located teams live, second 94% week-two retention, third local-only audio compliance.' }
        ]
      },
      {
        id: 'asset-notion-shift',
        timelineDay: 'week',
        hourPos: 16.66,
        dayGroup: { zh: '本周 · 讨论回顾', en: 'This Week · Discussions' },
        visibility: 'team',
        playbookId: 'pb-notion-team',
        stitchedSpan: { zh: '白板旁 2 分钟快聊 · 3 台 R1 自动合并（含仅声纹参与的 Chloe）', en: '2m whiteboard huddle · 3 R1s merged (incl. voice-only Chloe)' },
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
          whyNot: { zh: '否决 12/3 硬上：多留 1 周补足 Mac 合盖休眠唤醒回归测试', en: 'Ruled out Dec 3 — needed +1 week for Mac lid-closed sleep/wake QA' },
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
            destTitle: { zh: 'Q4 Launch Roadmap · 里程碑变更', en: 'Q4 Launch Roadmap · Milestone Shift' },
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
            destTitle: { zh: '#product · 2 分钟白板变更播报', en: '#product · 2m Whiteboard Shift' },
            bodyLines: [
              { zh: '上线顺延至 12/10，无硬件同事 Chloe 及远程成员已同步最新口径（免开同步会）', en: 'Launch shifted to Dec 10 — remote teammates & Chloe updated automatically' }
            ],
            ctaLabel: { zh: '在 Slack 中查看 ↗', en: 'Open in Slack ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: '16:40', actorId: null, zh: '3 台 R1（Maya · Leo · Sam）自动合并去重，同时识别了仅声纹参与的 Chloe', en: '3 R1 units deduplicated & merged including voice-only Chloe' },
          { time: '16:42', actorId: 'maya', zh: '已自动更新 Notion 排期、顺延 Linear RUT-48 并在 Slack #product 通知远程同事', en: 'Synced to Notion Roadmap, Linear RUT-48 & Slack #product' }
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
        dayGroup: { zh: '本周 · 讨论回顾', en: 'This Week · Discussions' },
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
        shortTitle: { zh: '1v1 私密评估：企业试点安全与内网条款', en: 'Private 1v1: Enterprise Pilot Terms' },
        title: { zh: '大客户企业试点安全边界与纯内网部署条款私下评估', en: 'Confidential 1v1: Enterprise pilot security & private deployment terms' },
        keyFact: {
          kicker: { zh: '仅双方私密 · 不会发往任何团队工具', en: 'PRIVATE 1V1 · BLOCKED FROM ALL TEAM TOOLS' },
          before: { zh: '标准 Mac 试用条款', en: 'Standard Mac Trial Terms' },
          after: { zh: '纯内网试点方案（保密）', en: 'Air-gapped Pilot Terms (Confidential)' },
          note: { zh: '聊完在菜单栏点击「近 5 分钟转私密」，已拦截不进入 HubSpot、Notion、Slack 及其他成员视角', en: 'Pulled back via menu bar "Make last 5m private" — never touched HubSpot or Slack' }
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
        dayGroup: { zh: '本周 · 讨论回顾', en: 'This Week · Discussions' },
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
          whyNot: { zh: '否决 0.78 阈值：路过访客偶发闪灯，锁定 0.86 后误触发归零', en: 'Rejected 0.78 (visitor flickers) — 0.86 achieved 0% false wakes' },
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
            destTitle: { zh: 'R1 Hardware Docs · 24h 本地声纹门禁', en: 'R1 Hardware Docs · Local Voice Gate' },
            bodyLines: [
              { zh: '固化声纹匹配阈值 0.86，发布至 R1 固件 v1.4.2，外部访客声音 0 留存', en: 'Locked threshold 0.86 in R1 firmware v1.4.2; 0 unmatched audio stored' }
            ],
            ctaLabel: { zh: '打开 Notion 文档 ↗', en: 'Open in Notion ↗' }
          },
          {
            appId: 'linear',
            appName: 'Linear',
            badge: { zh: '口头确认已自动结单 ✓', en: 'Spoken Auto-Completed ✓' },
            destTitle: { zh: 'R1-108 · 固件 v1.4.2 声纹门禁阈值', en: 'R1-108 · Firmware v1.4.2 Voice Gate' },
            bodyLines: [
              { zh: '状态：Done ✓（Leo 口头确认“0.86 已合入 v1.4.2 正式包”自动结单）', en: 'Status: Done ✓ (auto-completed when Leo confirmed merge into v1.4.2)' }
            ],
            ctaLabel: { zh: '打开 Linear ↗', en: 'Open in Linear ↗' }
          }
        ],
        nudge: null,
        auditLogs: [
          { time: { zh: '周一 16:15', en: 'Mon 16:15' }, actorId: null, zh: '2 台 R1（Leo · Sam）自动合并生成工程评审记录（本机过滤 2 名路过访客）', en: 'Merged by 2 R1 units (dropped 2 passing visitors in RAM)' },
          { time: { zh: '周一 16:20', en: 'Mon 16:20' }, actorId: 'leo', zh: '将阈值由「0.82」修改为「0.86」，已同步更新 Notion 规范与 Linear R1-108', en: 'Updated threshold 0.82 → 0.86; synced to Notion & Linear R1-108' }
        ],
        transcript: [
          { sec: 22, ts: '00:22', speakerId: 'sam', zh: '昨天两位访客路过工位，0.78 闪了一下灯，调到 0.86 后 24 小时挂着完全没误触发。', en: 'At 0.78 two passing visitors flickered the LED; at 0.86 it stayed completely quiet 24/7.' },
          { sec: 78, ts: '01:18', speakerId: 'leo', zh: '那就锁定 0.86 合进 v1.4.2，外人声音在 Mac 内存里毫秒级直接丢弃。', en: 'Locked 0.86 in v1.4.2—unmatched audio is discarded in Mac RAM instantaneously.' }
        ]
      }
    ],

    // Live Delivery Ledger (Updates dynamically when nudges/pullbacks run!)
    // STRICT ISOLATION: Only workspace shared pipelines (Notion / HubSpot / Slack / Linear) carry scope:'team'
    deliveryFeed: [
      { time: '15:08', appId: 'hubspot', appName: 'HubSpot', scope: 'team', assetId: 'asset-hubspot-debrief', zh: '更新 Acme Corp Deal Note（Zoom 挂断后 3 分钟桌边复盘）', en: 'Updated Acme Corp Deal Note (Post-Zoom 3m debrief)' },
      { time: '15:08', appId: 'slack', appName: 'Slack', scope: 'team', assetId: 'asset-hubspot-debrief', zh: '向 #deals-war-room 发送 Acme 核心卡点简讯', en: 'Posted Acme blocker brief to #deals-war-room' },
      { time: '14:32', appId: 'notion', appName: 'Notion', scope: 'team', assetId: 'asset-claude-pos', zh: '写入 R1 产品定位决策与 2 条团队待办', en: 'Wrote positioning decision & 2 team to-dos to Notion' },
      { time: '14:32', appId: 'claude', appName: 'Claude', scope: 'private', ownerId: 'leo', assetId: 'asset-claude-pos', zh: '注入个人 Project「R1 Product Core」记忆（仅 Leo 个人可见）', en: 'Injected into Leo’s Claude Project "R1 Product Core"' },
      { time: '09:43', appId: 'apple', appName: 'Apple Notes & Reminders', scope: 'private', ownerId: 'leo', assetId: 'asset-private-solo', zh: '分拣个人域名提醒与弱网重传灵感（仅 Leo 本机私密）', en: 'Routed solo domain reminder & retry note (Private to Leo)' },
      { time: '08:56', appId: 'apple', appName: 'Apple Notes', scope: 'private', ownerId: 'maya', assetId: 'asset-maya-private', zh: '归档投资人月报 3 个核心指标（仅 Maya 本机私密）', en: 'Archived 3 investor memo KPIs (Private to Maya)' },
      { time: { zh: '昨天 16:42', en: 'Yest 16:42' }, appId: 'notion', appName: 'Notion', scope: 'team', assetId: 'asset-notion-shift', zh: '更新 Q4 上线日期（12/3 → 12/10）并同步顺延 Linear RUT-48', en: 'Updated Q4 Launch (Dec 3 → Dec 10) & shifted Linear RUT-48' },
      { time: { zh: '昨天 16:42', en: 'Yest 16:42' }, appId: 'slack', appName: 'Slack', scope: 'team', assetId: 'asset-notion-shift', zh: '向 #product 播报白板 2 分钟改期结论，远程同事免开同步会', en: 'Posted 2m whiteboard shift to #product for remote teammates' }
    ],

    // 4 Hardware & Architecture Locked Privacy Rules
    rules: [
      { id: 'local-audio', title: { zh: '原始音频只存本人 Mac，绝不用于训练 AI', en: 'Raw audio stays on your Mac · Never trains AI' }, desc: { zh: '声纹识别在本机完成，管理员永远无法听取或调取任何成员的音频。', en: 'Voiceprint matching runs locally; Admins can never access raw Mac audio.' } },
      { id: 'private-wall', title: { zh: '个人工具与 1v1 私密对话对管理员完全不可见', en: 'Personal apps & private 1v1s invisible to Admins' }, desc: { zh: '独处说话默认归为私密，也可随时在顶部菜单栏把近 5 分钟改为私密。', en: 'Solo thoughts default to private; make the last 5m private anytime from the menu bar.' } },
      { id: 'hw-mute-lock', title: { zh: '物理静音滑键直接断电，后台无法远程取消', en: 'Physical mute slider cuts mic power (read-only)' }, desc: { zh: '拨下侧边滑键灯灭并露出橙标，拔下重插仍静音，任何人都无法远程恢复。', en: 'Physical slider cuts circuit & shows orange mark; persists unplugged with zero remote override.' } },
      { id: 'visitor-zero', title: { zh: '只识别已加入成员，访客和杂音自动忽略', en: 'Only enrolled teammates recognized; visitors ignored' }, desc: { zh: '未授权的路人、邻桌闲聊与键盘声直接忽略，不保存、不转文字、不外发。', en: 'Unenrolled voices and keyboard clatter are discarded immediately without saving.' } }
    ]
  };
};
