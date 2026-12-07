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

    grpWork: '个人',
    navHub: '同步中心',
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
    deleteNote: '移除后立即注销本地声纹，所有 R1 遇到该声音均不亮灯、不转写；已同步到外部工具的团队文字记录保留。',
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
    navHub: 'Sync Hub',
    navApps: 'Apps & Sync',
    navSubscribe: 'Open Subscriptions',
    navAssets: 'Recap',
    navMyR1: 'My R1 & Privacy',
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

    // V28: Clean Separation of Workspace Shared Pipelines vs Per-Account Isolated Personal State
    workspaceConnectors: {
      notion: true,
      hubspot: true,
      slack: true
    },
    userProfiles: {
      leo: {
        personalConnected: { claude: true, gmail: false, apple: true, cursor: true },
        disabledRoutes: ['rt-gmail-draft', 'rt-gcal-hold'],
        selectedHubApp: 'claude',
        localAudioCache: '7d',
        noiseCancel: 'standard',
        usbCallMicMode: true,
        filteredNoiseToday: 14,
        obVoiceState: 'idle',
        obSelectedApps: ['claude', 'gmail', 'notion', 'apple'],
        guideStripDismissed: false,
        guideDemoWatched: false,
        agentSelectedApps: ['gmail'],
        subscriptions: {
          enabled: true,
          mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
          scope: 'mine',
          includeLocalAudioPath: false,
          activeSubTab: 'channels',
          selectedChannelId: 'wh-feishu',
          selectedLogId: 'dl-leo-1',
          logFilter: 'all',
          mcpClients: [
            { id: 'mcp-claude', appId: 'claude', name: 'Claude Desktop', transport: 'Local MCP · stdio', status: 'connected', latencyMs: 12, callsToday: 6, lastCall: '14:35 · 检索「R1 后台定位」', configPath: '~/Library/Application Support/Claude/claude_desktop_config.json', enabled: true },
            { id: 'mcp-cursor', appId: 'cursor', name: 'Cursor IDE', transport: 'Local MCP · SSE', status: 'connected', latencyMs: 14, callsToday: 4, lastCall: '11:40 · 检索「弱网重传参数」', configPath: '~/.cursor/mcp.json', enabled: true }
          ],
          endpoints: [
            { id: 'wh-feishu', name: '飞书研发群 · 决策播报', provider: '飞书', url: 'https://open.feishu.cn/open-apis/bot/v2/hook/9f2a8c4e', secret: 'whsec_rutta_9f2a8c4e7b1d30a5', enabled: true, status: 200, latencyMs: 54, successRate: '99.8%', lastDelivered: '14:32', events: ['voice.decision.updated', 'voice.topic.stitched'] },
            { id: 'wh-n8n', name: 'n8n 自动化 · 讨论上下文归档', provider: 'n8n', url: 'https://n8n.northstar.co/webhook/rutta-r1-leo', secret: 'whsec_rutta_3c7e1a9d4f20b8e6', enabled: true, status: 200, latencyMs: 38, successRate: '100%', lastDelivered: '15:08', events: ['voice.segment.captured', 'voice.topic.stitched', 'voice.commitment.detected'] }
          ],
          deliveryLogs: [
            { id: 'dl-leo-1', time: '15:08:14', channelId: 'wh-n8n', channelName: 'n8n 自动化 · 讨论上下文归档', channelType: 'webhook', event: 'decision.updated', status: 'ok', httpCode: 200, latencyMs: 38, summary: 'Acme Corp 真实卡点：CTO 要求音频 100% 留本机', payload: { event: 'decision.updated', delivery_id: 'evt_01jf9a8c', account: 'Leo Park', scope: 'team', raw_audio_cloud_upload: false, local_audio_ref: null, topic: 'Acme Corp 客户复盘', summary: '真实卡点为音频留存合规，先切入 3 个月早鸟试点' } },
            { id: 'dl-leo-2', time: '14:35:02', channelId: 'mcp-claude', channelName: 'Claude Desktop', channelType: 'mcp', event: 'context.recall', status: 'ok', httpCode: 200, latencyMs: 12, summary: '本机按需召回「与 Maya 对齐 R1 后台轻量化」', payload: { method: 'tools/call', tool: 'rutta_recall_context', query: '刚才和 Maya 聊的后台定位', matched_moments: ['10:15', '14:20'], latency_ms: 12, transport: 'localhost:41730' } },
            { id: 'dl-leo-3', time: '14:32:09', channelId: 'wh-feishu', channelName: '飞书研发群 · 决策播报', channelType: 'webhook', event: 'topic.merged', status: 'ok', httpCode: 200, latencyMs: 54, summary: '合并 10:15 与 14:20 两段讨论，定调轻量化同步', payload: { event: 'topic.merged', delivery_id: 'evt_01jf98b1', merged_windows: ['10:15', '14:20'], participants: ['Maya Lin', 'Leo Park'], summary: 'R1 后台保持轻量，平时不用打开，聊完自动同步到常用 App' } },
            { id: 'dl-leo-4', time: '11:16:21', channelId: 'wh-n8n', channelName: 'n8n 自动化 · 讨论上下文归档', channelType: 'webhook', event: 'commitment.detected', status: 'ok', httpCode: 200, latencyMs: 41, summary: '识别口头承诺：今晚发 Acme 10 台报价并约下周二', payload: { event: 'commitment.detected', delivery_id: 'evt_01jf84d2', owner: 'Leo Park', due: 'Tonight', recipients: ['sarah@acme-design.io'], summary: '发 10 台早鸟报价并约下周二 15:00 对齐' } },
            { id: 'dl-leo-5', time: '09:42:55', channelId: 'wh-feishu', channelName: '飞书研发群 · 决策播报', channelType: 'webhook', event: 'privacy.guard', status: 'blocked', httpCode: 0, latencyMs: 0, summary: '个人独白（仅自己可见）已在本机拦截，0 外发', payload: { intercepted: true, reason: 'visibility=private (solo speaker)', outbound_sent: false, note: '单人随口备忘已隔离在本人 Mac，绝不推送至外部 Webhook' } }
          ]
        }
      },
      maya: {
        personalConnected: { claude: true, gmail: true, apple: true, cursor: false },
        disabledRoutes: ['rt-cursor-mcp', 'rt-linear-sync'],
        selectedHubApp: 'notion',
        localAudioCache: '30d',
        noiseCancel: 'standard',
        usbCallMicMode: true,
        filteredNoiseToday: 9,
        obVoiceState: 'done',
        obSelectedApps: ['claude', 'gmail', 'notion', 'hubspot', 'slack', 'apple'],
        guideStripDismissed: false,
        guideDemoWatched: true,
        agentSelectedApps: ['cursor'],
        subscriptions: {
          enabled: true,
          mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
          scope: 'team',
          includeLocalAudioPath: false,
          activeSubTab: 'channels',
          selectedChannelId: 'wh-maya-ops',
          selectedLogId: 'dl-maya-1',
          logFilter: 'all',
          mcpClients: [
            { id: 'mcp-claude', appId: 'claude', name: 'Claude Desktop', transport: 'Local MCP · stdio', status: 'connected', latencyMs: 11, callsToday: 5, lastCall: '15:12 · 汇总本周团队进展', configPath: '~/Library/Application Support/Claude/claude_desktop_config.json', enabled: true },
            { id: 'mcp-cursor', appId: 'cursor', name: 'Cursor IDE', transport: 'Local MCP · SSE', status: 'standby', latencyMs: 0, callsToday: 0, lastCall: '暂未启用', configPath: '~/.cursor/mcp.json', enabled: false }
          ],
          endpoints: [
            { id: 'wh-maya-ops', name: '团队飞书运营群 · 排期变动同步', provider: '飞书', url: 'https://open.feishu.cn/open-apis/bot/v2/hook/team-ops', secret: 'whsec_rutta_7a1c5e9b2d4f8012', enabled: true, status: 200, latencyMs: 49, successRate: '100%', lastDelivered: '15:08', events: ['voice.decision.updated', 'voice.topic.stitched'] },
            { id: 'wh-maya-zapier', name: 'Zapier · 客户试点线索同步', provider: 'Zapier', url: 'https://hooks.zapier.com/hooks/catch/189402/rutta/', secret: 'whsec_rutta_5d2b8f4e1a9c6304', enabled: true, status: 200, latencyMs: 62, successRate: '99.6%', lastDelivered: '15:08', events: ['voice.segment.captured', 'voice.commitment.detected'] }
          ],
          deliveryLogs: [
            { id: 'dl-maya-1', time: '15:08:16', channelId: 'wh-maya-zapier', channelName: 'Zapier · 客户试点线索同步', channelType: 'webhook', event: 'decision.updated', status: 'ok', httpCode: 200, latencyMs: 62, summary: 'Acme Corp 切入 3 个月早鸟试点方案', payload: { event: 'decision.updated', account: 'Maya Lin', scope: 'team', raw_audio_cloud_upload: false, deal: 'Acme Corp ($1,960)', next_step: '发本地安全白皮书 + 下周二演示' } },
            { id: 'dl-maya-2', time: '14:32:10', channelId: 'wh-maya-ops', channelName: '团队飞书运营群 · 排期变动同步', channelType: 'webhook', event: 'topic.merged', status: 'ok', httpCode: 200, latencyMs: 49, summary: 'R1 后台定调：轻量化同步，平时不打扰', payload: { event: 'topic.merged', account: 'Maya Lin', scope: 'team', summary: 'R1 后台保持轻量，聊完自动整理到常用 App' } },
            { id: 'dl-maya-3', time: '08:56:04', channelId: 'wh-maya-ops', channelName: '团队飞书运营群 · 排期变动同步', channelType: 'webhook', event: 'privacy.guard', status: 'blocked', httpCode: 0, latencyMs: 0, summary: '创始人早间备忘（投资人月报）已拦截，未外发', payload: { intercepted: true, reason: 'visibility=private (founder solo)', outbound_sent: false, note: '仅保留在 Maya 本机 Apple Notes，绝不外发到团队群' } }
          ]
        }
      },
      chloe: {
        personalConnected: { claude: true, gmail: true, apple: false, cursor: false },
        disabledRoutes: ['rt-hs-note', 'rt-hs-nextstep', 'rt-slack-deals', 'rt-apple-rem', 'rt-apple-note', 'rt-cursor-mcp', 'rt-linear-sync'],
        selectedHubApp: 'notion',
        localAudioCache: 'text-only',
        noiseCancel: 'standard',
        usbCallMicMode: false,
        filteredNoiseToday: 0,
        obVoiceState: 'done',
        obSelectedApps: ['claude', 'gmail', 'notion', 'slack'],
        guideStripDismissed: false,
        guideDemoWatched: true,
        agentSelectedApps: ['cursor'],
        subscriptions: {
          enabled: true,
          mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
          scope: 'team',
          includeLocalAudioPath: false,
          activeSubTab: 'channels',
          selectedChannelId: 'wh-chloe-growth',
          selectedLogId: 'dl-chloe-1',
          logFilter: 'all',
          mcpClients: [
            { id: 'mcp-claude', appId: 'claude', name: 'Claude Desktop', transport: 'Local MCP · stdio', status: 'connected', latencyMs: 13, callsToday: 2, lastCall: '昨天 16:45 · 检索「上线顺延口径」', configPath: '~/Library/Application Support/Claude/claude_desktop_config.json', enabled: true }
          ],
          endpoints: [
            { id: 'wh-chloe-growth', name: '飞书内容增长群 · 发布排期提醒', provider: '飞书', url: 'https://open.feishu.cn/open-apis/bot/v2/hook/growth', secret: 'whsec_rutta_2b9e4c6a8f10d375', enabled: true, status: 200, latencyMs: 51, successRate: '100%', lastDelivered: '昨天 16:42', events: ['voice.decision.updated'] }
          ],
          deliveryLogs: [
            { id: 'dl-chloe-1', time: '昨天 16:42:18', channelId: 'wh-chloe-growth', channelName: '飞书内容增长群 · 发布排期提醒', channelType: 'webhook', event: 'decision.updated', status: 'ok', httpCode: 200, latencyMs: 51, summary: 'Q4 上线顺延至 12 月 10 日，同步调整发布文案排期', payload: { event: 'decision.updated', account: 'Chloe Wu', scope: 'team', source: 'Shared Team R1 (Voice-Only)', launch_date: '2026-12-10', raw_audio_cloud_upload: false } }
          ]
        }
      }
    },

    // V25/26/28: First-Plug 3-Step New User Onboarding + Collapsible Guide Strip + Progressive Rule Composer
    onboardingOpen: true,
    onboardingStep: 1, // 1: Voiceprint | 2: See How R1 Works | 3: Pick Daily Apps
    obVoiceState: 'idle',
    obSelectedApps: ['claude', 'notion', 'gmail', 'apple'],
    obConnecting: false,
    obDemoKind: 'notion', // 'notion' | 'gmail' | 'claude' | 'hubspot'
    obDemoPlayed: false,
    guideStripDismissed: false,
    guideDemoWatched: false,
    assistExpanded: false, // Progressive disclosure: collapsed by default on Tab 1 so new users aren't overwhelmed!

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
    promptHost: 'claude', // 'claude' | 'openclaw' | 'cursor'
    promptIncludeRoutes: true,
    promptHandshakeState: 'waiting', // 'waiting' | 'handshaking' | 'paired'
    manualExpandedApp: 'gmail',
    ruleCompilerInput: '',
    compiledRuleDraft: null,
    subscriptions: {
      enabled: true,
      mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
      scope: 'mine',
      includeLocalAudioPath: false,
      activeSubTab: 'channels',
      selectedChannelId: 'wh-feishu',
      selectedLogId: 'dl-leo-1',
      logFilter: 'all',
      mcpClients: [],
      endpoints: [],
      deliveryLogs: []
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
        name: { zh: '会议室 B · 公共 MacBook', en: 'Room B · Shared MacBook' },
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
        title: { zh: 'AI 项目背景自动更新', en: 'Zero-Prompt AI Memory' },
        trigger: { zh: '全天关于同一项目的桌边讨论与想法', en: 'Same-topic desk talks & solo thoughts across 24h' },
        action: { zh: '自动合并相关讨论并更新到 Claude 项目背景，打开就能直接接着聊', en: 'Stitches fragments into Claude Project / ChatGPT memory automatically' },
        safety: { zh: '仅同步至你授权的个人或项目空间，绝不用于模型训练', en: 'Only syncs to authorized spaces · Never trains AI models' },
        deliveriesToday: 3,
        lastTriggered: { zh: '14:32 · Claude「R1 Product Core」', en: '14:32 · Claude "R1 Product Core"' },
        demo: {
          when: '上午 10:15 随口想法 + 下午 14:20 与 Maya 桌边讨论',
          spoken: '“R1 后台不该做成很重的会议软件，应该安安静静在后台待着，聊完直接整理进我的 Claude，我回工位就能接着写方案。”',
          destAppId: 'claude',
          destHeader: 'Claude · Project「R1 Product Core」已自动更新',
          resultTitle: '产品方向：R1 后台保持轻量，聊完自动同步到常用 App',
          resultProps: [
            { k: '自动合并', v: '合并了 10:15 与 14:20 两段相关讨论' },
            { k: '回到 Claude 直接问', v: '“按刚才我和 Maya 聊的方向，梳理一份极简首页结构”' }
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

    // V24: 100% Real-World Everyday Workflows & Instant-Understand Copy (Zero Tech Jargon, Zero Made-Up Filler!)
    appRoutes: {
      notion: [
        {
          id: 'rt-notion-tasks',
          enabled: true,
          op: 'CREATE',
          opCls: 'op-create',
          feature: 'Tasks · 团队待办库',
          scopeTag: 'Notion Database',
          name: { zh: 'Tasks · 团队待办库', en: 'Tasks Database' },
          capability: { zh: '聊完敲定的分工，自动建任务并填好负责人和截止日', en: 'Auto-create tasks with Assignee & Due Date' },
          trigger: { zh: '多人协作中拍板的待办与分工', en: 'Assigned action items in team talks' },
          target: 'Tasks 团队待办库 (DB)',
          targetOpts: ['Tasks 团队待办库 (DB)', 'Sprint R1 任务看板 (DB)', '个人待办收件箱 (DB)'],
          fields: ['任务名', '负责人', '截止日期', '状态'],
          samplePreview: { zh: '自动建任务并填好负责人和截止日', en: 'Create task with Assignee & Due' }
        },
        {
          id: 'rt-notion-roadmap',
          enabled: true,
          op: 'QUERY + UPDATE',
          opCls: 'op-update',
          feature: 'Roadmap · 项目排期表',
          scopeTag: 'Notion Database',
          name: { zh: 'Roadmap · 项目排期表', en: 'Roadmap Database' },
          capability: { zh: '口头改期时直接改原排期日期，绝不新建重复任务', en: 'Update existing launch date in place (0 duplicates)' },
          trigger: { zh: '讨论到上线日期延后、提前或变更里程碑', en: 'Launch date or milestone change' },
          target: 'Q4 Roadmap 排期表 (DB)',
          targetOpts: ['Q4 Roadmap 排期表 (DB)', '产品发布日历 (DB)'],
          fields: ['定位原项目', '更新上线日期', '写明改期原因'],
          samplePreview: { zh: '直接修改原排期日期，绝不新建重复项', en: 'Update existing Roadmap date in place' }
        },
        {
          id: 'rt-notion-wiki',
          enabled: true,
          op: 'APPEND',
          opCls: 'op-append',
          feature: 'Wiki · 团队决策文档',
          scopeTag: 'Notion Page',
          name: { zh: 'Wiki · 团队决策文档', en: 'Team Wiki Page' },
          capability: { zh: '产品定位或方案拍板后，自动追加结论并附时间溯源', en: 'Append decision summary with timestamp anchor' },
          trigger: { zh: '产品定位、定价或方案拍板结论', en: 'Product thesis or pricing decisions' },
          target: 'Wiki · 产品定位与决策 (Page)',
          targetOpts: ['Wiki · 产品定位与决策 (Page)', 'Northstar 团队周报 (Page)'],
          fields: ['高亮结论块', '时间轴溯源'],
          samplePreview: { zh: '在决策文档追加结构化结论与原声溯源', en: 'Append decision block to Wiki' }
        }
      ],
      claude: [
        {
          id: 'rt-claude-memory',
          enabled: true,
          op: 'UPSERT',
          opCls: 'op-update',
          feature: 'Projects · 项目知识库',
          scopeTag: 'R1 Product Core',
          name: { zh: 'Projects · 项目知识库', en: 'Projects Knowledge' },
          capability: { zh: '讨论完自动更新项目背景，打开 Claude 直接接着聊', en: 'Auto-update Project context so you resume with zero recap' },
          trigger: { zh: '同一主题的全天想法与桌边讨论', en: 'Same-topic thoughts & desk alignments' },
          target: 'Project · R1 Product Core',
          targetOpts: ['Project · R1 Product Core', 'Project · Q4 Growth', 'Personal Memory'],
          fields: ['自动合并上下文', '直接接着聊'],
          samplePreview: { zh: '自动更新项目背景，打开就能接着聊', en: 'Auto-sync Project Knowledge' }
        },
        {
          id: 'rt-claude-mcp',
          enabled: true,
          op: 'SUBSCRIBE',
          opCls: 'op-stream',
          feature: 'Chats · 对话随时查原话',
          scopeTag: '本机扩展工具',
          name: { zh: 'Chats · 对话随时查原话', en: 'Live Chat Recall (MCP)' },
          capability: { zh: '任意新对话随口问“刚聊了啥”，现场查本机原话', en: 'Ask in any new chat to pull exact local quotes on demand' },
          trigger: { zh: '在任意 Claude 新对话里回查历史讨论细节', en: 'Asking Claude about any past conversation' },
          target: 'mcp://localhost:41730/rutta-r1',
          targetOpts: ['mcp://localhost:41730/rutta-r1'],
          fields: ['任意新对话可用', '12ms 查本机原话'],
          samplePreview: { zh: '任意新对话随口问，现场查本机原话', en: 'Pull exact local quotes in any new chat' }
        }
      ],
      gmail: [
        {
          id: 'rt-gmail-draft',
          enabled: false,
          op: 'CREATE DRAFT',
          opCls: 'op-create',
          feature: 'Gmail · Drafts 草稿箱',
          scopeTag: '待人工发送',
          name: { zh: 'Gmail · Drafts 草稿箱', en: 'Gmail Drafts' },
          capability: { zh: '口头答应发报价或跟进时，按原话提前拟好草稿', en: 'Draft follow-up emails from your exact spoken promises' },
          trigger: { zh: '说出“今晚发报价给 XX / 晚点回你邮件”', en: 'Saying "I will email you the quote"' },
          target: 'Drafts 草稿箱',
          targetOpts: ['Drafts 草稿箱', 'Label: R1 Follow-ups'],
          fields: ['自动填收件人', '保留准确数字', '绝不自动发送'],
          samplePreview: { zh: '按口头原话提前拟好草稿，等你点发送', en: 'Prepare draft in Gmail Drafts' }
        },
        {
          id: 'rt-gcal-hold',
          enabled: false,
          op: 'INSERT HOLD',
          opCls: 'op-append',
          feature: 'Google Calendar · 日程预占',
          scopeTag: '主日历',
          name: { zh: 'Google Calendar · 日程预占', en: 'Google Calendar Holds' },
          capability: { zh: '聊到下周约时间时，避开已有会议自动预占空档', en: 'Check availability & hold tentative slot with guests' },
          trigger: { zh: '提到“下周二拉上 Alex 对齐一下”', en: 'Mentioning a meeting slot & guests' },
          target: 'Primary Calendar',
          targetOpts: ['Primary Calendar', 'Northstar Team Sync'],
          fields: ['避开冲突会议', '自动填参会人', '待确认邀请'],
          samplePreview: { zh: '避开冲突会议自动预占下周二空档', en: 'Hold tentative slot on Calendar' }
        }
      ],
      hubspot: [
        {
          id: 'rt-hs-note',
          enabled: true,
          op: 'SEARCH + CREATE',
          opCls: 'op-create',
          feature: 'Deals · 商机复盘备注',
          scopeTag: 'Notes',
          name: { zh: 'Deals · 商机复盘备注', en: 'Deal Timeline Notes' },
          capability: { zh: '挂断客户电话后的桌边复盘，自动关联商机写进备注', en: 'Log post-call debrief notes onto the matched Deal' },
          trigger: { zh: '挂断客户通话后工位旁 2–5 分钟真实复盘', en: '2-5m desk debrief after client call' },
          target: 'Deals · Timeline Notes',
          targetOpts: ['Deals · Timeline Notes', 'Contacts · Call Log'],
          fields: ['自动匹配客户商机', '提炼真实卡点'],
          samplePreview: { zh: '自动匹配对应商机，写入会后复盘备注', en: 'Log Note on matched Deal' }
        },
        {
          id: 'rt-hs-nextstep',
          enabled: true,
          op: 'UPDATE',
          opCls: 'op-update',
          feature: 'Deals · 下一步推进',
          scopeTag: 'Next Step 属性',
          name: { zh: 'Deals · 下一步推进', en: 'Deal Next Step' },
          capability: { zh: '同步刷新商机的 Next Step 字段，锁定合同金额不改动', en: 'Refresh Next Step property while keeping Amount locked' },
          trigger: { zh: '明确提到发安全白皮书 / 安排技术演示', en: 'Clear next step stated in debrief' },
          target: 'Deals · Next Step',
          targetOpts: ['Deals · Next Step', 'Deals · Stage Note'],
          fields: ['更新推进动作', '金额只读保护'],
          samplePreview: { zh: '同步更新 Next Step，锁定合同金额不改', en: 'Update Next Step property' }
        }
      ],
      slack: [
        {
          id: 'rt-slack-prod',
          enabled: true,
          op: 'POST CARD',
          opCls: 'op-append',
          feature: '#product · 排期与拍板同步',
          scopeTag: '公开频道',
          name: { zh: '#product · 排期与拍板同步', en: '#product Updates' },
          capability: { zh: '办公室口头改期或拍板后，发精简摘要通知远程同事', en: 'Notify remote teammates after in-office pivots without @channel' },
          trigger: { zh: '办公室多台 R1 达成排期/需求调整', en: 'In-person schedule or scope pivot' },
          target: '#product',
          targetOpts: ['#product', '#engineering-r1', '#customer-feedback'],
          fields: ['3 行精简变更卡', '附 Notion 链接', '绝不 @channel'],
          samplePreview: { zh: '向 #product 发送精简改期摘要通知远程同事', en: 'Post concise update to #product' }
        },
        {
          id: 'rt-slack-deals',
          enabled: true,
          op: 'POST CARD',
          opCls: 'op-append',
          feature: '#deals-war-room · 客户卡点同步',
          scopeTag: '商机频道',
          name: { zh: '#deals-war-room · 客户卡点同步', en: '#deals-war-room Alerts' },
          capability: { zh: '会后复盘聊出客户真实顾虑时，即时同步销售与技术支援', en: 'Alert deal team when real customer blockers surface' },
          trigger: { zh: '客户复盘命中高意向商机卡点', en: 'High-intent deal blocker detected' },
          target: '#deals-war-room',
          targetOpts: ['#deals-war-room', '#product'],
          fields: ['客户名与卡点', '附 HubSpot 链接'],
          samplePreview: { zh: '向 #deals-war-room 同步客户卡点与需支援动作', en: 'Post blocker alert to #deals-war-room' }
        }
      ],
      apple: [
        {
          id: 'rt-apple-rem',
          enabled: true,
          op: 'CREATE (LOCAL)',
          opCls: 'op-create',
          feature: 'Reminders · 提醒事项',
          scopeTag: '今日行动',
          name: { zh: 'Reminders · 提醒事项', en: 'Apple Reminders' },
          capability: { zh: '随口提到“下午五点前记得…”，本机直接设好定时提醒', en: 'Create timed local macOS Reminder in 0 ms' },
          trigger: { zh: '独处提到“下午五点前 / 明天记得…”', en: 'Solo reminders with time cues' },
          target: 'Reminders · 今日行动',
          targetOpts: ['Reminders · 今日行动', 'Reminders · 个人清单'],
          fields: ['自动识别时间', '0 ms 本机写入'],
          samplePreview: { zh: '本机直接设好定时提醒事项', en: 'Create local macOS Reminder' }
        },
        {
          id: 'rt-apple-note',
          enabled: true,
          op: 'APPEND (LOCAL)',
          opCls: 'op-append',
          feature: 'Notes · 备忘录',
          scopeTag: '24h 灵感箱',
          name: { zh: 'Notes · 备忘录', en: 'Apple Notes' },
          capability: { zh: '独处自言自语的想法自动归档，100% 留在本机私密隔离', en: 'Archive solo sparks privately in local Apple Notes' },
          trigger: { zh: '自言自语的产品/工程优化点子', en: 'Spoken product or technical sparks' },
          target: 'Notes · 24h 灵感箱',
          targetOpts: ['Notes · 24h 灵感箱', 'Notes · 产品随记'],
          fields: ['按时间分段记录', '仅本机可见'],
          samplePreview: { zh: '静默归档独白灵感至本机备忘录', en: 'Append private note locally' }
        }
      ],
      cursor: [
        {
          id: 'rt-cursor-mcp',
          enabled: true,
          op: 'MCP CONTEXT',
          opCls: 'op-stream',
          feature: 'Cursor · 编程上下文同步',
          scopeTag: '@rutta-r1',
          name: { zh: 'Cursor · 编程上下文同步', en: 'Cursor Context (MCP)' },
          capability: { zh: '工位讨论完接口或 Bug 根因，写代码时直接引用结论', en: 'Reference desk tech decisions directly inside Cursor Composer' },
          trigger: { zh: '研发讨论声学参数、Bug 根因或接口改动', en: 'Engineering desk discussions' },
          target: '~/.cursor/mcp.json (Local)',
          targetOpts: ['~/.cursor/mcp.json (Local)', 'Claude Code CLI MCP'],
          fields: ['仅同步工程结论', '不上传源代码'],
          samplePreview: { zh: '写代码时直接引用工位评审参数结论', en: 'Reference tech review context in Cursor' }
        },
        {
          id: 'rt-linear-sync',
          enabled: true,
          op: 'UPDATE',
          opCls: 'op-update',
          feature: 'Linear · 任务单状态同步',
          scopeTag: 'Sprint R1',
          name: { zh: 'Linear · 任务单状态同步', en: 'Linear Issues' },
          capability: { zh: '口头确认验证通过后，自动把对应任务单标记为已完成', en: 'Transition Linear Issue state & attach test notes' },
          trigger: { zh: '提到某个任务编号或验证已通过', en: 'Mentioning Linear issue status' },
          target: 'Northstar · Sprint R1',
          targetOpts: ['Northstar · Sprint R1', 'Firmware & Acoustics Backlog'],
          fields: ['自动匹配编号', '更新状态并写备注'],
          samplePreview: { zh: '验证通过后自动把任务单标记为已完成', en: 'Auto-close Linear Issue' }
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
              { zh: '首批重点工具：Claude、Gmail & 日历、Notion、Slack、HubSpot、Apple Notes、Cursor', en: 'Mainstream tools: Claude, Gmail/Cal, Notion, Slack, HubSpot, Apple Notes, Cursor' },
              { zh: '新手体验：用简单清晰的 3 步引导，让新用户看完真实效果后再按需连接 App', en: 'Onboarding: 3-step walkthrough showing real output before connecting apps' }
            ],
            promptHint: { zh: '回 Claude 可直接接着问：“按刚才我和 Maya 聊的方向，梳理一份极简首页结构”', en: 'Continue in Claude: "Draft the simple homepage layout based on our talk"' },
            ctaLabel: { zh: '打开 Claude ↗', en: 'Open Claude ↗' }
          },
          {
            appId: 'notion',
            appName: 'Notion',
            badge: { zh: '已添加团队待办 · 14:32', en: 'Added Team To-Dos · 14:32' },
            destTitle: 'Northstar Wiki · 产品定位与待办',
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
          { sec: 12, ts: '10:15 · 第 1 段', speakerId: 'leo', zh: '刚想明白一件事，我们之前把 R1 后台做得太重了，没人想每天再多开一个软件勾待办。', en: 'Just realized our console is way too heavy—nobody wants another task app.' },
          { sec: 185, ts: '14:23 · 第 2 段', speakerId: 'maya', zh: '对，R1 后台就该安安静静留在后台，把讨论真实存下来，然后自动整理进大家本来就在用的软件里。', en: 'Exactly. R1 should stay quiet in the background and organize talks into tools people already use.' },
          { sec: 364, ts: '14:26 · 第 2 段', speakerId: 'leo', zh: '比如今天咱俩聊完，结论直接进我的 Claude 项目背景，我回工位打开 Claude 就能直接接着聊，待办直接进 Notion。', en: 'Right—after we talk, it lands straight in my Claude Project so I can continue there, and to-dos land in Notion.' },
          { sec: 540, ts: '14:29 · 第 2 段', speakerId: 'maya', zh: '而且用大白话写清楚每个功能，让新用户插上 R1 不用折腾配置就能自然用起来。', en: 'And use plain, clear wording so new users start effortlessly.' }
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
          kicker: { zh: '口头承诺提醒', en: 'FOLLOW-UP SUGGESTION' },
          title: { zh: '检测到你刚才答应「今晚发报价邮件并约下周二」', en: 'Caught your verbal promise to email Sarah & book Tuesday' },
          desc: { zh: '连上 Gmail & 日历后，R1 会按你原话提前写好草稿并预占下周二空档（只存草稿箱，绝不代发邮件）。', en: 'Connect Gmail & Calendar and R1 will prepare the draft & hold Tuesday (never auto-sends).' },
          cta: { zh: '连接 Gmail 并生成草稿', en: 'Connect Gmail & Draft Now' }
        },
        auditLogs: [
          { time: '11:15', actorId: null, zh: 'Leo 与 Sam 的 R1 记录下 45 秒桌边对话，原声保存于本机 Mac', en: '2 R1 units captured 45s desk conversation locally' },
          { time: '11:16', actorId: null, zh: '识别出 1 项发邮件承诺与 1 项约会时间（因尚未连接 Gmail，仅保留记录并提示）', en: 'Detected email & calendar commitment (Gmail not connected yet)' }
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
            destTitle: '备忘录 · 创始人随记（仅 Maya 本机）',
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
        shortTitle: { zh: '1v1 私密评估：50 台大客户底价测算', en: 'Private 1v1: 50-Unit Floor Pricing' },
        title: { zh: '试点大客户 50 台阶梯底价与纯内网部署成本私下评估', en: 'Confidential 1v1: 50-unit volume floor & private deployment cost' },
        keyFact: {
          kicker: { zh: '仅双方私密 · 不会发往任何团队工具', en: 'PRIVATE 1V1 · BLOCKED FROM ALL TEAM TOOLS' },
          before: { zh: '标准价 $79 + $12/人', en: 'Standard $79 + $12/mo' },
          after: { zh: '50 台内部底价（保密）', en: '50-unit floor (Confidential)' },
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
          { time: '周一 16:15', actorId: null, zh: '2 台 R1（Leo · Sam）自动合并生成工程评审记录（本机过滤 2 名路过访客）', en: 'Merged by 2 R1 units (dropped 2 passing visitors in RAM)' },
          { time: '周一 16:20', actorId: 'leo', zh: '将阈值由「0.82」修改为「0.86」，已同步更新 Notion 规范与 Linear R1-108', en: 'Updated threshold 0.82 → 0.86; synced to Notion & Linear R1-108' }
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
      { time: '昨天 16:42', appId: 'notion', appName: 'Notion', scope: 'team', assetId: 'asset-notion-shift', zh: '更新 Q4 上线日期（12/3 → 12/10）并同步顺延 Linear RUT-48', en: 'Updated Q4 Launch (Dec 3 → Dec 10) & shifted Linear RUT-48' },
      { time: '昨天 16:42', appId: 'slack', appName: 'Slack', scope: 'team', assetId: 'asset-notion-shift', zh: '向 #product 播报白板 2 分钟改期结论，远程同事免开同步会', en: 'Posted 2m whiteboard shift to #product for remote teammates' }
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
