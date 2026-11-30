/* Rutta for Mac v13 · 2 Core Scenarios + Editable Clarification & Revision Log + Strict Hardware Boundaries */

window.RUTTA_I18N = {
  zh: {
    menuFile: '文件',
    menuEdit: '编辑',
    menuView: '显示',
    menuWindow: '窗口',
    menuHelp: '帮助',
    simBadge: '概念演示',
    directorBtn: '分镜',
    switchAccountLabel: '切换体验账号（演示用）',

    visLabel: '谁的设备可以收录我',
    visTeam: '同团队设备',
    visSelf: '仅本机',
    visRoomOnly: '仅会议室',
    visPause: '暂停 30m',
    mbpMuteBtn: '物理静音',
    mbpLatestBtn: '最近待澄清',

    grpWork: '工作区',
    navNotes: '全部记录',
    navTodos: '待办清单',
    navMyBar: '我的 Bar 与声纹',
    grpAdmin: '团队管理',
    navOverview: '空间概览',
    navMembers: '声纹白名单',
    navDevices: '硬件设备池',
    navWorkspace: '隐私与集成',

    finishNone: '纯声纹席位',
    finishSilver: '银色',
    finishSky: '天蓝',
    finishStarlight: '星光',
    finishMidnight: '午夜色',

    modeInvite: '发送声纹录入邀请',
    modeLive: '当前 Mac 当面录入',
    fieldName: '姓名',
    fieldRole: '岗位',
    fieldEmail: '工作邮箱',
    fieldFinish: '硬件分配（可选，无个人硬件亦可加入声纹）',
    inviteExplain: '成员收到邮件后，将在其本人 Mac 上朗读一句校准短语完成声纹生成，并自行选择是否允许同事设备在小会时识别自己。',
    vcPromptLabel: '请本人自然朗读以下短语（约 3 秒）',
    vcIdle: '待采样',
    vcSampling: '采样中…',
    vcDone: '采样完成',
    vcStartBtn: '开始采样',
    vcRealMicBtn: '调用麦克风',
    vcResampleBtn: '重新采样',
    cancel: '取消',
    deleteTitle: '移除成员声纹',
    deleteNote: '移除后将立即注销该声纹，团队内所有 Rutta Bar 后续遇到该声音均不亮灯、不保存；已确认归档的团队文字记录保留。',
    deleteConfirmBtn: '确认移除',

    ddTitle: '宣发拍摄分镜',
    ddSub: '一键切换角色与核心镜头 · 按 H 隐藏演示标记',
    shotATitle: '场景 1 · 项目组 3 台 Bar 开会与澄清分工',
    shotADesc: '领导召集 4 人开会，3 台 Bar 同频生成同一份备份，在线指派分工并写修订日志',
    shotPeerTitle: '场景 2 · 私人 1v1 私密备份与仅本机边界',
    shotPeerDesc: '查看仅在场人可见的私密备份，并演示员工设为「仅本机」',
    shotCTitle: '谁记错了 · 修订日志对照点击原声',
    shotCDesc: '打开银色样机记录查看修订日志，点击逐字稿秒听原话',
    shotAdminMembersTitle: '管理者 · 声纹白名单与邀请流程',
    shotAdminMembersDesc: 'Maya 管理白名单与无硬件纯声纹席位（无法查看员工私密备份）',
    shotS1Title: '物理静音微距 · 电平归零露橙标',
    shotS1Desc: '员工本人拨下侧边静音滑键，实时 dB 电平归零并亮出橙标',
    shotDTitle: '外部访客开口 · 顶灯不亮 0 留存',
    shotDDesc: '未入库人声低于 0.86 实时丢弃，不转写、不入库',
    shotL4Title: '多台邻近 Mac 同频合并去重',
    shotL4Desc: '演示 3 台开启互通的 Bar 同频协同并自动排除仅本机设备',
    shotETitle: '侧边 Ask Agent · 基于团队共享记忆起草邮件',
    shotEDesc: '严格隔离私密备份与待澄清草稿，仅引用已归档团队共享记忆',
    ddToggleMenubar: '显示顶部 macOS 菜单栏',
    ddToggleZoom: '窗口铺满视口',
    ddToggleSound: '物理开关音效',
    ddCleanMode: '纯净模式 (H)',
    ddReset: '重置数据',
    undo: '撤销'
  },

  en: {
    menuFile: 'File',
    menuEdit: 'Edit',
    menuView: 'View',
    menuWindow: 'Window',
    menuHelp: 'Help',
    simBadge: 'Concept Demo',
    directorBtn: 'Shots',
    switchAccountLabel: 'Switch demo account',

    visLabel: 'Who can capture my voice',
    visTeam: 'Team Bars',
    visSelf: 'My Mac only',
    visRoomOnly: 'Rooms only',
    visPause: 'Pause 30m',
    mbpMuteBtn: 'Physical mute',
    mbpLatestBtn: 'Latest draft',

    grpWork: 'Workspace',
    navNotes: 'Recordings',
    navTodos: 'Action Items',
    navMyBar: 'My Bar & Voice',
    grpAdmin: 'Team Admin',
    navOverview: 'Overview',
    navMembers: 'Voiceprint Roster',
    navDevices: 'Hardware Fleet',
    navWorkspace: 'Privacy & Integrations',

    finishNone: 'Voice seat only',
    finishSilver: 'Silver',
    finishSky: 'Sky Blue',
    finishStarlight: 'Starlight',
    finishMidnight: 'Midnight',

    modeInvite: 'Send enrollment invite',
    modeLive: 'Calibrate on this Mac',
    fieldName: 'Full name',
    fieldRole: 'Role',
    fieldEmail: 'Work email',
    fieldFinish: 'Hardware assignment (optional)',
    inviteExplain: 'The teammate receives an invite link to record a 3-second calibration phrase on their own Mac and set their own recognition scope.',
    vcPromptLabel: 'Read this calibration line naturally (~3s)',
    vcIdle: 'Ready',
    vcSampling: 'Sampling…',
    vcDone: 'Calibrated',
    vcStartBtn: 'Sample voice',
    vcRealMicBtn: 'Use real mic',
    vcResampleBtn: 'Resample',
    cancel: 'Cancel',
    deleteTitle: 'Remove voiceprint',
    deleteNote: 'This voiceprint is revoked across all Rutta Bars immediately. Confirmed text notes in Team Shared remain intact.',
    deleteConfirmBtn: 'Remove',

    ddTitle: 'Shot Director',
    ddSub: '1-click scene presets · Press H for clean frame',
    shotATitle: 'Scene 1 · 3-Bar Project Sync & Clarify',
    shotADesc: '4-person sync merged by 3 Bars into 1 shared backup with editable tasks & audit log',
    shotPeerTitle: 'Scene 2 · Private 1v1 Backup & Scope',
    shotPeerDesc: 'Inspect private backup invisible to admins and toggle My Mac only',
    shotCTitle: 'Verify Source · Revision Log + Audio',
    shotCDesc: 'Check Silver prototype audit trail and click transcript to play',
    shotAdminMembersTitle: 'Admin · Voiceprint Roster & Invite',
    shotAdminMembersDesc: 'Maya manages seats & hardware without seeing private notes',
    shotS1Title: 'Physical Mute · dB Drops to -∞',
    shotS1Desc: 'Member slides mechanical mute switch exposing orange marker',
    shotDTitle: 'Visitor Speaks · LED Stays Dark',
    shotDDesc: 'Unenrolled voice below 0.86 discarded with zero recording',
    shotL4Title: 'Multi-Mac Sync & Deduplication',
    shotL4Desc: 'Merges opted-in Bars while excluding My-Mac-only hardware',
    shotETitle: 'Side Ask Agent · Draft Email from Team Memory',
    shotEDesc: 'Uses confirmed Team Shared notes while strictly isolating Private backups',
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
    // Real Accounts:
    // 'leo'   -> Member (Systems Eng, Midnight Bar) — sees Workspace only
    // 'maya'  -> Workspace Admin + Project Lead (Silver Bar) — sees Workspace + Team Admin
    // 'chloe' -> Member without personal Bar (Voiceprint-only seat) — sees Workspace only
    currentAccountId: 'leo',
    activeTab: 'notes',

    showMenubar: true,
    windowZoomed: false,
    soundEnabled: true,
    cleanShot: false,

    // Hardware acoustic controls
    micCheckActive: true,
    noiseCancel: 'standard', // 'off' | 'standard' | 'strong'
    autoLimiter: true,
    audioRetention: '7d', // '24h' | '7d' | '30d' | 'text-only'

    // Team confirmation rule: 'all' | 'any'
    confirmPolicy: 'any',

    // Notes Workspace state (2 Core Scenarios: Project Sync vs Private Backup)
    noteFilter: 'all', // 'all' | 'pending' | 'private' | 'synced'
    noteSearch: '',
    selectedNoteId: 'dec-launch',
    rightPaneMode: 'transcript', // 'transcript' | 'agent'
    editingNoteId: null,
    editDraftTasks: null,
    speakerFilterId: null,
    playbackSpeed: 1,

    // Todos filter
    todoFilter: 'all', // 'all' | 'mine' | 'unassigned' | 'done'

    // Admin Overview analytics state
    overviewRange: 'week', // 'week' | 'month'
    selectedChartIdx: 3,

    // Admin Members / Devices state
    enrollMode: 'invite',
    memberFilter: 'all',
    memberSearch: '',
    selectedMemberId: 'leo',
    selectedDeviceId: 'bar-silver',
    hwPhotoMode: 'mounted',
    multiBarSync: false,
    visitorGateActive: false,
    droppedUnmatchedToday: 3,

    // Contextual Agent state
    agentPreset: 'client-email',
    agentDraft: null,
    agentSent: false,

    // 6 Team Members
    members: [
      {
        id: 'maya',
        name: 'Maya Lin',
        email: 'maya@northstar.co',
        isAdmin: true,
        color: '#007AFF',
        role: { zh: '项目负责人 · 空间管理员', en: 'Project Lead · Admin' },
        avatar: 'assets/persona-designer-720.webp',
        initials: 'ML',
        status: 'enrolled',
        deviceId: 'bar-silver',
        visibility: 'team',
        lastHeard: { zh: '今天 14:19 · Q4 项目对齐会', en: 'Today 14:19 · Q4 Sync' },
        bars: [44, 76, 92, 58, 84, 50, 94, 66, 78, 46]
      },
      {
        id: 'leo',
        name: 'Leo Park',
        email: 'leo@northstar.co',
        isAdmin: false,
        color: '#28A745',
        role: { zh: '系统工程', en: 'Systems Eng' },
        avatar: null,
        initials: 'LP',
        tint: '#DCE6F2',
        status: 'enrolled',
        deviceId: 'bar-midnight',
        visibility: 'team',
        lastHeard: { zh: '今天 14:19 · Q4 项目对齐会', en: 'Today 14:19 · Q4 Sync' },
        bars: [64, 46, 86, 94, 52, 74, 60, 88, 48, 76]
      },
      {
        id: 'sam',
        name: 'Sam Rivera',
        email: 'sam@northstar.co',
        isAdmin: false,
        color: '#7C5CFF',
        role: { zh: '用户研究', en: 'User Research' },
        avatar: 'assets/persona-researcher-720.webp',
        initials: 'SR',
        status: 'enrolled',
        deviceId: 'bar-sky',
        visibility: 'team',
        lastHeard: { zh: '今天 14:19 · Q4 项目对齐会', en: 'Today 14:19 · Q4 Sync' },
        bars: [48, 82, 54, 74, 90, 58, 46, 80, 84, 50]
      },
      {
        id: 'chloe',
        name: 'Chloe Wu',
        email: 'chloe@northstar.co',
        isAdmin: false,
        color: '#E68A00',
        role: { zh: '内容与增长', en: 'Content & Growth' },
        avatar: 'assets/persona-teacher-720.webp',
        initials: 'CW',
        status: 'enrolled',
        deviceId: null,
        visibility: 'team',
        lastHeard: { zh: '今天 14:19 · Q4 项目对齐会', en: 'Today 14:19 · Q4 Sync' },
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
        tint: '#EAE3D8',
        status: 'invited',
        deviceId: null,
        visibility: 'team',
        lastHeard: { zh: '2 小时前发送邀请 · 待本人录入', en: 'Invited 2h ago · Pending' },
        bars: []
      },
      {
        id: 'alex',
        name: 'Alex Chen',
        email: 'alex@northstar.co',
        isAdmin: false,
        color: '#8E8E93',
        role: { zh: '外部顾问（已结束）', en: 'Former Contractor' },
        avatar: null,
        initials: 'AC',
        tint: '#E6E6EA',
        status: 'paused',
        deviceId: null,
        visibility: 'self',
        lastHeard: { zh: '上周停用', en: 'Paused last week' },
        bars: [38, 56, 70, 44, 78, 50, 62, 80, 46, 40]
      }
    ],

    // 4 Physical Rutta Bar Units (3 personal + 1 shared meeting room)
    devices: [
      {
        id: 'bar-silver',
        name: { zh: 'Maya 的 MacBook Air', en: 'Maya’s MacBook Air' },
        kind: 'personal',
        ownerId: 'maya',
        finish: 'silver',
        firmware: 'v1.4.2',
        state: 'online',
        lidStandby: true,
        location: { zh: '设计工位区', en: 'Design desk' }
      },
      {
        id: 'bar-midnight',
        name: { zh: 'Leo 的 MacBook Air', en: 'Leo’s MacBook Air' },
        kind: 'personal',
        ownerId: 'leo',
        finish: 'midnight',
        firmware: 'v1.4.2',
        state: 'online',
        lidStandby: true,
        location: { zh: '工程工位区', en: 'Eng desk' }
      },
      {
        id: 'bar-sky',
        name: { zh: 'Sam 的 MacBook Air', en: 'Sam’s MacBook Air' },
        kind: 'personal',
        ownerId: 'sam',
        finish: 'sky',
        firmware: 'v1.4.2',
        state: 'lid_closed',
        lidStandby: true,
        location: { zh: '合盖休眠待机中', en: 'Lid-closed standby' }
      },
      {
        id: 'bar-room-b',
        name: { zh: '会议室 B · Mac mini', en: 'Room B · Shared Mac' },
        kind: 'shared',
        ownerId: null,
        finish: 'starlight',
        firmware: 'v1.4.2',
        state: 'online',
        lidStandby: true,
        location: { zh: '公共会议室常驻', en: 'Shared meeting room' }
      }
    ],

    // 2 Core Scenarios:
    // Scenario 1: Multi-Bar Project Syncs ('pending' -> 'synced') with shared backup, task clarification & revision log
    // Scenario 2: Private 1v1 & Solo Voice Memos ('private') strictly invisible to non-participants & admins
    decisions: [
      {
        id: 'dec-launch',
        dayGroup: { zh: '今天', en: 'Today' },
        status: 'pending', // 'pending' | 'private' | 'synced'
        scene: 'project',
        projectTag: { zh: 'Q4 发布', en: 'Q4 Launch' },
        deviceId: 'bar-silver',
        capturedBars: ['bar-silver', 'bar-midnight', 'bar-sky'],
        when: { zh: '14:19', en: '14:19' },
        dateFull: { zh: '今天 14:19', en: 'Today 14:19' },
        duration: '12:14',
        durationSec: 734,
        pinPct: 46,
        pinLabel: { zh: '05:38 拍板顺延', en: '05:38 Decision' },
        place: { zh: '项目组对齐会 · 会议室 B', en: 'Project sync · Room B' },
        shortTitle: { zh: 'Q4 对齐：上线顺延至 12 月 10 日', en: 'Q4 Sync: Launch → Dec 10' },
        title: {
          zh: 'Q4 项目对齐会：上线日期由 12 月 3 日顺延至 12 月 10 日',
          en: 'Q4 Project Sync: Move target launch from Dec 3 to Dec 10'
        },
        visual: {
          kind: 'diff',
          kicker: { zh: '目标上线日期变更', en: 'TARGET LAUNCH SHIFT' },
          from: { zh: '12 月 3 日', en: 'Dec 3' },
          to: { zh: '12 月 10 日', en: 'Dec 10' },
          caption: { zh: '留出完整 1 周固件回归压测 · 3 台 Bar 合并下发统一备份，请核对下方 1 项待认领分工', en: 'Reserves 1 QA week · Merged by 3 Bars into 1 shared backup; 1 task needs owner' }
        },
        summary: {
          zh: 'Maya 召集项目组 4 人对接上线进度，3 台个人 Rutta Bar 同频合并生成同一份备份并同步给无硬件的 Chloe；确定上线顺延至 12 月 10 日，待澄清合盖补测负责人后归档团队共享。',
          en: '4-person project sync merged by 3 personal Bars into 1 shared backup; launch moves to Dec 10 pending final task owner clarification.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true, sharePct: 36 },
          { memberId: 'leo', confirmed: false, sharePct: 30 },
          { memberId: 'sam', confirmed: true, sharePct: 20 },
          { memberId: 'chloe', confirmed: false, sharePct: 14 }
        ],
        tasks: [
          { id: 't1', done: false, text: { zh: '顺延 Linear 里程碑 RUT-48 及关联的 3 条子任务', en: 'Push Linear milestone RUT-48 and 3 linked issues' }, ownerId: 'leo', due: { zh: '今天 18:00', en: 'Today 18:00' } },
          { id: 't2', done: false, text: { zh: '向试点客户发送 12/10 排期更新说明邮件', en: 'Email pilot customers about Dec 10 launch update' }, ownerId: 'maya', due: { zh: '明天中午', en: 'Tomorrow noon' } },
          { id: 't3', done: false, text: { zh: '补测 MacBook 合盖休眠 10 分钟后的唤醒拾音表现', en: 'Run 10-min lid-closed wakeup capture test' }, ownerId: null, due: { zh: '周五前', en: 'By Friday' } }
        ],
        syncedTargets: ['Linear · RUT-48', 'Notion · Q4 发布', 'Slack · #product'],
        editLogs: [
          {
            time: '14:19',
            actorId: null,
            zh: '3 台 Rutta Bar（Maya · Leo · Sam）同频合并，生成唯一备份并同步至 4 位参会人',
            en: '3 Rutta Bars (Maya, Leo, Sam) merged into 1 backup synced to all 4 attendees'
          },
          {
            time: '14:22',
            actorId: 'maya',
            zh: '核对「12 月 3 日 → 12 月 10 日」结论无误，标记本人已确认',
            en: 'Verified Dec 3 → Dec 10 launch shift and confirmed'
          }
        ],
        transcript: [
          { sec: 72, ts: '01:12', speakerId: 'maya', zh: '刚看了下本周固件回归清单，上线日期如果还卡 12 月 3 号，压测只剩两天半，风险有点高。', en: 'Looking at the regression list—if we hold Dec 3, we only have two and a half days for stress testing.' },
          { sec: 194, ts: '03:14', speakerId: 'leo', zh: '确实，尤其是 MacBook 合盖休眠唤醒那块的低功耗重连，我今天刚复现了一次 Wi-Fi 切换延迟。', en: 'Agreed—especially the lid-closed wakeup reconnect path where I just reproduced a Wi-Fi handoff lag.' },
          { sec: 338, ts: '05:38', speakerId: 'maya', zh: '那项目组拍板推到 12 月 10 号，留出完整一周做回归测试。Leo 你把 Linear 里程碑顺延，客户邮件我来发。', en: 'Let’s move launch to Dec 10 for a full QA week. Leo, push Linear RUT-48; I’ll email pilot customers.' },
          { sec: 486, ts: '08:06', speakerId: 'sam', zh: '顺便提醒一下，周五外测前得有人补测一下合盖休眠十分钟后的唤醒速度。', en: 'Quick reminder: someone needs to verify 10-minute lid-closed wakeup before Friday’s user test.' },
          { sec: 610, ts: '10:10', speakerId: 'chloe', zh: '对，内容部拍合盖镜头也要用这个数据，我等会看下共享备份里的分工结果。', en: 'Yes—we need that metric for the filming shot too. I’ll check the final owner in our shared backup.' }
        ]
      },
      {
        id: 'dec-1v1',
        dayGroup: { zh: '今天', en: 'Today' },
        status: 'private',
        scene: 'private',
        projectTag: null,
        deviceId: 'bar-silver',
        capturedBars: ['bar-silver', 'bar-midnight'],
        when: { zh: '11:32', en: '11:32' },
        dateFull: { zh: '今天 11:32', en: 'Today 11:32' },
        duration: '04:18',
        durationSec: 258,
        pinPct: 54,
        pinLabel: { zh: '02:19 暂不公开', en: '02:19 Keep private' },
        place: { zh: '1v1 私密沟通 · 工位旁', en: 'Private 1v1 · Desk' },
        shortTitle: { zh: '客户 A 定制报价私密评估', en: 'Client A Pricing (Private 1v1)' },
        title: {
          zh: '试点客户 A 私有化报价与商务底线私下评估',
          en: 'Private 1v1: Client A custom pricing & terms review'
        },
        visual: {
          kind: 'diff',
          kicker: { zh: '1v1 私密备份 · 不进团队共享库', en: 'PRIVATE 1V1 BACKUP · NOT SHARED' },
          from: { zh: '标准版 $79/台', en: 'Std $79/unit' },
          to: { zh: '定制阶梯价待测算', en: 'Custom tier TBD' },
          caption: { zh: '仅 Maya、Leo 双方各自留存同一份私密备份，不推 Linear/Slack，未在场同事不可见', en: 'Kept privately for Maya & Leo only — excluded from Team Shared & external tools' }
        },
        summary: {
          zh: 'Maya 与 Leo 私下评估试点客户 A 的本地部署成本与商务报价区间，因涉及未定型价格，双方选择存为「私密备份」，仅在场两人留底查阅。',
          en: 'Confidential 1v1 between Maya and Leo evaluating Client A deployment pricing; saved as a Private backup visible only to the two participants.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true, sharePct: 54 },
          { memberId: 'leo', confirmed: true, sharePct: 46 }
        ],
        tasks: [
          { id: 't-1v1', done: false, text: { zh: '整理客户 A 私有化部署成本测算表（仅内部保密）', en: 'Prepare Client A deployment cost estimate (confidential)' }, ownerId: 'leo', due: { zh: '明天 15:00', en: 'Tomorrow 15:00' } }
        ],
        syncedTargets: [],
        editLogs: [
          {
            time: '11:32',
            actorId: null,
            zh: '2 台 Rutta Bar（Maya · Leo）同频合并生成草稿',
            en: 'Merged by 2 Rutta Bars (Maya & Leo)'
          },
          {
            time: '11:38',
            actorId: 'maya',
            zh: '设为「私密备份」（仅 Maya、Leo 两人可见，隔离出团队共享记忆与外部工具）',
            en: 'Marked as Private Backup (visible only to Maya & Leo; excluded from Team Shared)'
          }
        ],
        transcript: [
          { sec: 28, ts: '00:28', speakerId: 'maya', zh: '客户 A 刚私下问我 50 台以上能不能给个阶梯价，另外他们希望声纹库完全落本地内网。', en: 'Client A privately asked about volume pricing for 50+ Bars with fully on-prem voiceprint storage.' },
          { sec: 92, ts: '01:32', speakerId: 'leo', zh: '内网版技术上能做，但会多出一块本地部署运维成本，我明天下午三点前把成本底线算出来给你。', en: 'On-prem is doable, though it adds deployment overhead. I’ll send you the cost breakdown by tomorrow 3 PM.' },
          { sec: 139, ts: '02:19', speakerId: 'maya', zh: '好，价格还没定型先别发大群，这条咱们只存成两个人私密备份留个底就行。', en: 'Great—let’s keep this out of team channels and save it strictly as our private 1v1 backup.' }
        ]
      },
      {
        id: 'dec-solo',
        dayGroup: { zh: '今天', en: 'Today' },
        status: 'private',
        scene: 'private',
        projectTag: null,
        deviceId: 'bar-midnight',
        capturedBars: ['bar-midnight'],
        when: { zh: '09:45', en: '09:45' },
        dateFull: { zh: '今天 09:45', en: 'Today 09:45' },
        duration: '00:38',
        durationSec: 38,
        pinPct: 52,
        pinLabel: { zh: '00:20 个人备忘', en: '00:20 Solo memo' },
        place: { zh: '个人随口备忘 · 本机', en: 'Solo voice memo · My Mac' },
        shortTitle: { zh: '个人备忘：弱网重传缩至 15 秒', en: 'Solo Memo: Retry Cap → 15s' },
        title: {
          zh: '个人备忘：将弱网离线重传退避上限收紧至 15 秒',
          en: 'Solo Memo: Tighten offline retry backoff cap to 15s'
        },
        visual: {
          kind: 'diff',
          kicker: { zh: '个人私密备忘 · 仅机主本人可见', en: 'PERSONAL MEMO · ONLY VISIBLE TO YOU' },
          from: { zh: '60 秒', en: '60s' },
          to: { zh: '15 秒', en: '15s' },
          caption: { zh: '识别仅机主 1 人在场，默认归入私密备份并挂入个人待办，绝不进入团队空间', en: 'Single speaker detected — saved privately to your own list & action items only' }
        },
        summary: {
          zh: 'Leo 在工位独自口头记录的工程备忘：将弱网重传退避上限从 60 秒改为 15 秒（3s → 7s → 15s），仅本人私密可见。',
          en: 'Solo engineering memo recorded by Leo at his desk to cap retry backoff at 15s; strictly private to Leo.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'leo', confirmed: true, sharePct: 100 }
        ],
        tasks: [
          { id: 't-solo', done: false, text: { zh: '调整桌面守护进程弱网重传上限至 15 秒并提交 PR', en: 'Update daemon retry backoff cap to 15s and open PR' }, ownerId: 'leo', due: { zh: '今天 17:30', en: 'Today 17:30' } }
        ],
        syncedTargets: [],
        editLogs: [
          {
            time: '09:45',
            actorId: null,
            zh: '识别仅机主 Leo Park 1 人在场，默认归入「私密备份」（管理员与其他成员不可见）',
            en: 'Detected single speaker (Leo Park) — saved as Personal Private Backup'
          }
        ],
        transcript: [
          { sec: 6, ts: '00:06', speakerId: 'leo', zh: '记一下，刚复现开盖后 Wi-Fi 切换延迟，后台队列撞到了 60 秒的固定重传窗口。', en: 'Note to self: lid-wake Wi-Fi lag hit the 60-second retry window.' },
          { sec: 20, ts: '00:20', speakerId: 'leo', zh: '今天下午五点半前把重传退避改成 3 秒、7 秒、上限 15 秒，提个 PR 合进测试包。', en: 'Before 5:30 PM today, change backoff to 3s, 7s, capped at 15s and open a PR.' }
        ]
      },
      {
        id: 'dec-arch',
        dayGroup: { zh: '本周', en: 'This Week' },
        status: 'synced',
        scene: 'project',
        projectTag: { zh: '硬件研发', en: 'Hardware' },
        deviceId: 'bar-midnight',
        capturedBars: ['bar-midnight', 'bar-sky'],
        when: { zh: '周三 16:15', en: 'Wed 16:15' },
        dateFull: { zh: '周三 16:15', en: 'Wed 16:15' },
        duration: '04:10',
        durationSec: 250,
        pinPct: 32,
        pinLabel: { zh: '01:18 锁定 0.86', en: '01:18 Lock 0.86' },
        place: { zh: '工程评审 · 工位区', en: 'Eng review · Desk' },
        shortTitle: { zh: '声纹门禁阈值定 0.86', en: 'Voice Gate → 0.86' },
        title: {
          zh: '端侧声纹比对置信度阈值定为 0.86，低于阈值直接丢弃',
          en: 'Lock on-device voiceprint match threshold at 0.86'
        },
        visual: {
          kind: 'gauge',
          kicker: { zh: '端侧声纹门禁阈值', en: 'ON-DEVICE VOICEPRINT GATE' },
          value: '0.86',
          pct: 86,
          leftLabel: { zh: '访客静默丢弃（0 留存）', en: 'Visitors discarded (0 saved)' },
          rightLabel: { zh: '白名单亮灯唤醒', en: 'Roster wake' },
          caption: { zh: '已固化至出厂固件 v1.4.2，杜绝咖啡厅与外部访客误触发', en: 'Shipped in firmware v1.4.2 to eliminate bystander triggers' }
        },
        summary: {
          zh: 'Leo 与 Sam 核对实测误触发样本后，将端侧声纹匹配门禁阈值定为 0.86：外部访客低于该阈值时不亮灯、不落盘，随固件 v1.4.2 固化出厂。',
          en: 'Leo & Sam locked the on-device voiceprint gate at 0.86 in firmware v1.4.2 so bystander voices stay dark and unrecorded.'
        },
        visitorDropped: 2,
        participants: [
          { memberId: 'leo', confirmed: true, sharePct: 58 },
          { memberId: 'sam', confirmed: true, sharePct: 42 }
        ],
        tasks: [
          { id: 't-arch', done: true, text: { zh: '将端侧声纹门禁默认阈值固化为 0.86 并发布 v1.4.2', en: 'Ship 0.86 voiceprint gate threshold in firmware v1.4.2' }, ownerId: 'leo', due: { zh: '周三已完成', en: 'Done Wed' } }
        ],
        syncedTargets: ['Linear · RUT-45', 'Notion · 声学规范'],
        editLogs: [
          {
            time: '周三 16:15',
            actorId: null,
            zh: '2 台 Rutta Bar（Leo · Sam）同频合并生成备份',
            en: 'Merged by 2 Rutta Bars (Leo & Sam)'
          },
          {
            time: '周三 16:21',
            actorId: 'leo',
            zh: '将端侧阈值由初稿「0.82」澄清修订为「0.86」，确认归档至「团队共享」',
            en: 'Clarified threshold from 0.82 → 0.86 and published to Team Shared'
          }
        ],
        transcript: [
          { sec: 22, ts: '00:22', speakerId: 'sam', zh: '昨天有两位外部访客路过工位，阈值设 0.78 时偶尔闪了一下灯，调到 0.86 后全程一次没亮。', en: 'When two visitors passed by yesterday, 0.78 flickered once, whereas 0.86 stayed completely dark.' },
          { sec: 78, ts: '01:18', speakerId: 'leo', zh: '那我们就锁死 0.86 作为出厂默认值，宁可漏掉极轻的叹气声，也绝不能误录外部访客。', en: 'Let’s lock 0.86 as default—we should never accidentally wake up on a visitor.' },
          { sec: 165, ts: '02:45', speakerId: 'sam', zh: '同意，顺便把「已静默拦截访客次数」做进硬件状态栏，让团队能感知门禁在起作用。', en: 'Agreed—and let’s surface the ignored-visitor counter so the team feels the boundary.' }
        ]
      },
      {
        id: 'dec-silver',
        dayGroup: { zh: '本周', en: 'This Week' },
        status: 'synced',
        scene: 'project',
        projectTag: { zh: '硬件研发', en: 'Hardware' },
        deviceId: 'bar-silver',
        capturedBars: ['bar-silver', 'bar-midnight'],
        when: { zh: '周二 10:42', en: 'Tue 10:42' },
        dateFull: { zh: '周二 10:42', en: 'Tue 10:42' },
        duration: '14:05',
        durationSec: 845,
        pinPct: 31,
        pinLabel: { zh: '04:20 选定银色', en: '04:20 Pick Silver' },
        place: { zh: '设计评审 · 会议室 B', en: 'Design review · Room B' },
        shortTitle: { zh: '首轮外测选银色样机', en: 'Test Unit → Silver' },
        title: {
          zh: '周五首轮用户测试统一采用银色（Silver）样机',
          en: 'Use the Silver unit for Friday’s first user test'
        },
        visual: {
          kind: 'hardware',
          kicker: { zh: '首轮用户测试选定配色', en: 'FIRST USER TEST FINISH' },
          photo: 'assets/openside-silver.webp',
          swatch: 'silver',
          headline: { zh: '银色 Silver', en: 'Anodized Silver' },
          caption: { zh: '与银色 MacBook Air 侧边一体感最强 · 配套固件 v1.4.2', en: 'Best flush blend on MacBook Air · Firmware v1.4.2' }
        },
        summary: {
          zh: '对比四款阳极氧化铝外壳后，银色款与常见银色 MacBook Air 侧边过渡最自然；首轮外部用户测试统一带银色样机，周四中午前备妥配套固件包。',
          en: 'Compared all four anodized finishes; Silver blended most seamlessly with MacBook Air units and will be used for Friday’s user test.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true, sharePct: 49 },
          { memberId: 'leo', confirmed: true, sharePct: 51 }
        ],
        tasks: [
          { id: 't4', done: true, text: { zh: '交付银色测试样机配套固件包 v1.4.2', en: 'Deliver firmware v1.4.2 for the Silver test unit' }, ownerId: 'leo', due: { zh: '周四 12:00', en: 'Thu 12:00' } }
        ],
        syncedTargets: ['Linear · RUT-42', 'Notion · 硬件决策库', 'Slack · #hardware'],
        editLogs: [
          {
            time: '周二 10:42',
            actorId: null,
            zh: '2 台 Rutta Bar（Maya · Leo）同频合并生成备份',
            en: 'Merged by 2 Rutta Bars (Maya & Leo)'
          },
          {
            time: '周二 10:50',
            actorId: 'maya',
            zh: '确认首轮外测样机为「银色 Silver」，归档至「团队共享」并同步 Linear / Notion / Slack',
            en: 'Confirmed Silver unit and published to Team Shared (Linear / Notion / Slack)'
          }
        ],
        transcript: [
          { sec: 45, ts: '00:45', speakerId: 'maya', zh: '这四款外壳我都插在 MacBook Air 侧面拍了一轮，周五给外部测试团队带哪一个颜色过去？', en: 'I mounted all four shells on MacBook Air—which finish are we bringing to Friday’s user test?' },
          { sec: 118, ts: '01:58', speakerId: 'leo', zh: '带银色那台吧，跟我手边这台银色 Air 侧边几乎融为一体，别人第一眼看不出是外接配件。', en: 'Bring the Silver unit—it disappears into the side of the MacBook Air chassis.' },
          { sec: 260, ts: '04:20', speakerId: 'maya', zh: '我也是这个感觉，那首轮外测就定银色款。配套固件你什么时候能给我？', en: 'My thought too—Silver it is. When can you hand me the stable firmware?' },
          { sec: 342, ts: '05:42', speakerId: 'leo', zh: '周四中午前把 v1.4.2 刷好发给你，直接插上就能测。', en: 'I’ll have v1.4.2 flashed and ready by Thursday noon.' }
        ]
      }
    ],

    integrations: [
      { id: 'linear', name: 'Linear', target: 'Northstar / Rutta', enabled: true, desc: { zh: '将团队共享记录中澄清后的待办同步创建为 Issue，修订后自动更新', en: 'Sync clarified Team Shared action items as Linear issues' } },
      { id: 'notion', name: 'Notion', target: 'Team Decisions', enabled: true, desc: { zh: '将团队共享结论与修订日志归档至团队知识库（绝不写入私密备份）', en: 'Archive Team Shared decisions & revision logs to Notion' } },
      { id: 'slack', name: 'Slack', target: '#product, #hardware', enabled: true, desc: { zh: '排期或分工定稿及二次修订后，自动向对应频道发出变更摘要', en: 'Post concise updates to channels when decisions finalize or change' } },
      { id: 'mcp', name: 'MCP Server', target: 'mcp://localhost:4180/northstar', enabled: true, desc: { zh: '允许桌面 Agent 检索已归档的团队共享记忆，严格隔离未确认草稿与私密备份', en: 'Allow desktop Agents to query Team Shared memory only' } }
    ],

    rules: [
      { id: 'raw-lock', locked: true, enabled: true, title: { zh: '原始录音与逐字稿仅在场参与人可见', en: 'Source audio & transcript restricted to participants' }, desc: { zh: '未在场同事及空间管理员仅可查阅团队共享文字结论与修订日志，无法听原声。', en: 'Non-participants & admins read Team Shared text & audit log only—never raw audio.' } },
      { id: 'private-wall', locked: true, enabled: true, title: { zh: '私密备份对空间管理员完全不可见', en: 'Private backups invisible to Workspace Admins' }, desc: { zh: '个人独白或 1v1 标记为「私密备份」后，不进入团队库、不进统计大盘、不推外部工具。', en: 'Solo memos and 1v1 private backups never enter Team Shared, analytics, or external tools.' } },
      { id: 'hw-mute-lock', locked: true, enabled: true, title: { zh: '物理静音滑键硬件断电（远程不可控）', en: 'Mechanical mute cuts mic power (no remote override)' }, desc: { zh: '侧边滑键直接切断麦克风电路并露出橙标，管理员后台仅只读可见、无权远程开启。', en: 'Side switch disconnects mic circuit physically; admin console is strictly read-only.' } }
    ]
  };
};
