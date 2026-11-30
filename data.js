/* Rutta for Mac v8 · Plaud + HiDock + DJI Mic Interaction Data × Apple macOS HIG */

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
    visPause: '暂停 30m',
    mbpMuteBtn: '物理静音',
    mbpLatestBtn: '最近待确认',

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
    shotATitle: '工位改日期 · 双栏纪要与本人确认',
    shotADesc: 'Leo 收到右上角通知，查看双栏逐字稿并确认归档',
    shotPeerTitle: '员工设为「仅本机」防他人收录',
    shotPeerDesc: '打开 DJI/HiDock 风格硬件控制台切换跨设备开关',
    shotCTitle: '谁记错了 · 点逐字稿秒听原话',
    shotCDesc: '点击说话人色轨与时间戳核对原声 vs 非在场锁定',
    shotAdminMembersTitle: '管理者 · 声纹白名单与邀请流程',
    shotAdminMembersDesc: 'Maya 以管理者身份增删声纹、查看无硬件纯声纹席位',
    shotS1Title: '物理静音微距 · 电平归零露橙标',
    shotS1Desc: '拨下侧边静音滑键，实时 dB 电平归零并亮出橙标',
    shotDTitle: '外部访客开口 · 顶灯不亮 0 留存',
    shotDDesc: '未入库人声实时丢弃，不转写、不入库',
    shotL4Title: '多台邻近 Mac 同频亮灯去重',
    shotL4Desc: '仅合并开启互通的 3 台设备，自动排除仅本机设备',
    shotETitle: '侧边 Ask Agent · 一句话起草邮件',
    shotEDesc: '不离开当前记录，右侧直接让 Agent 基于已确认记忆写邮件',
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
    deleteNote: 'This voiceprint is revoked across all Rutta Bars immediately. Confirmed text notes in Team Memory remain intact.',
    deleteConfirmBtn: 'Remove',

    ddTitle: 'Shot Director',
    ddSub: '1-click scene presets · Press H for clean frame',
    shotATitle: 'Desk date shift · Dual-pane confirm',
    shotADesc: 'Leo gets banner, checks transcript, and confirms his note',
    shotPeerTitle: 'Set "My Mac only" in huddles',
    shotPeerDesc: 'Opens hardware acoustic console & blocks teammate Bars',
    shotCTitle: 'Who remembered wrong? · Click-to-play',
    shotCDesc: 'Click transcript timestamps vs non-participant audio lock',
    shotAdminMembersTitle: 'Admin · Voiceprint roster & invite',
    shotAdminMembersDesc: 'Maya manages whitelist, voice-only seats & pending invites',
    shotS1Title: 'Physical mute · dB drops to -∞',
    shotS1Desc: 'Slides mechanical mute switch exposing orange marker',
    shotDTitle: 'Visitor speaks · LED stays dark',
    shotDDesc: 'Unenrolled speech discarded with zero recording',
    shotL4Title: 'Nearby Macs sync & deduplicate',
    shotL4Desc: 'Merges 3 opted-in Bars while excluding My-Mac-only unit',
    shotETitle: 'Side Ask Agent · Draft client email',
    shotEDesc: 'Uses contextual right-pane Agent beside confirmed note',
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
    // 'maya'  -> Workspace Admin + Member (Product Design, Silver Bar) — sees Workspace + Team Admin
    // 'chloe' -> Member without personal Bar (Voiceprint-only seat) — sees Workspace only
    currentAccountId: 'leo',
    // Active views: 'notes' | 'todos' | 'my-bar' | 'members' | 'devices' | 'workspace'
    activeTab: 'notes',

    showMenubar: true,
    windowZoomed: false,
    soundEnabled: true,
    cleanShot: false,

    // Hardware acoustic controls (DJI Mic + HiDock inspired)
    micCheckActive: true,
    noiseCancel: 'standard', // 'off' | 'standard' | 'strong'
    autoLimiter: true,
    audioRetention: '7d', // '24h' | '7d' | '30d' | 'text-only'

    // Team confirmation rule: 'all' | 'any'
    confirmPolicy: 'all',

    // Notes Workspace state (Visual Voice Stage + On-Demand Transcript/Agent Drawer)
    noteFilter: 'all', // 'all' | 'pending' | 'synced'
    noteSearch: '',
    selectedNoteId: 'dec-launch',
    drawerMode: null, // null (clean wide stage) | 'transcript' | 'agent'
    speakerFilterId: null,
    playbackSpeed: 1,

    // Todos filter
    todoFilter: 'all', // 'all' | 'mine' | 'unassigned' | 'done'

    // Admin Overview analytics state
    overviewRange: 'week', // 'week' | 'month'
    selectedChartIdx: 3, // Thu default highlight

    // Admin Members / Devices state
    enrollMode: 'invite',
    memberFilter: 'all',
    memberSearch: '',
    selectedMemberId: 'leo',
    selectedDeviceId: 'bar-silver',
    hwPhotoMode: 'mounted', // 'mounted' | 'macro' | 'closed'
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
        role: { zh: '产品设计 · 空间管理员', en: 'Design · Admin' },
        avatar: 'assets/persona-designer-720.webp',
        initials: 'ML',
        status: 'enrolled',
        deviceId: 'bar-silver',
        visibility: 'team',
        lastHeard: { zh: '今天 14:19 · 工位旁', en: 'Today 14:19 · Desk' },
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
        lastHeard: { zh: '今天 14:19 · 工位旁', en: 'Today 14:19 · Desk' },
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
        lastHeard: { zh: '今天 11:32 · 工程工位', en: 'Today 11:32 · Eng desk' },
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
        visibility: 'self',
        lastHeard: { zh: '周一 09:34 · 会议室 B', en: 'Mon 09:34 · Room B' },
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

    // Chronological Spoken Recordings & Structured Decisions
    decisions: [
      {
        id: 'dec-launch',
        dayGroup: { zh: '今天', en: 'Today' },
        status: 'pending',
        deviceId: 'bar-silver',
        when: { zh: '14:19', en: '14:19' },
        dateFull: { zh: '今天 14:19', en: 'Today 14:19' },
        duration: '2:14',
        durationSec: 134,
        pinPct: 46,
        pinLabel: { zh: '01:01 拍板顺延', en: '01:01 Decision' },
        keyTurnIndices: [2, 3],
        miniWave: [28, 52, 74, 46, 86, 62, 38, 92, 78, 54, 88, 66, 44, 72, 58, 36, 48, 30],
        place: { zh: '工位旁讨论', en: 'Desk huddle' },
        shortTitle: { zh: '上线顺延至 12 月 10 日', en: 'Launch → Dec 10' },
        title: {
          zh: '把目标上线日期从 12 月 3 日顺延至 12 月 10 日',
          en: 'Move target launch date from Dec 3 to Dec 10'
        },
        visual: {
          kind: 'diff',
          kicker: { zh: '目标上线日期变更', en: 'TARGET LAUNCH SHIFT' },
          from: { zh: '12 月 3 日', en: 'Dec 3' },
          to: { zh: '12 月 10 日', en: 'Dec 10' },
          caption: { zh: '留出完整 1 周固件回归与稳定性压测窗口', en: 'Reserves a full QA & firmware regression week' }
        },
        summary: {
          zh: '为最终回归与固件稳定性压测留出完整一周；由 Leo 更新 Linear 里程碑与关联子任务，Maya 同步向试点客户发出排期调整邮件。',
          en: 'Reserve a full week for final regression and firmware stress tests; Leo updates Linear milestones while Maya notifies pilot customers.'
        },
        keyPoints: {
          zh: [
            '上线窗口由 12 月 3 日顺延至 12 月 10 日，不再压缩最后一周 QA 时间。',
            'RUT-48 里程碑下的 3 条固件子任务顺延一周，本日下班前同步完成。',
            '试点客户沟通邮件需说明延期原因与新版测试包交付时间。'
          ],
          en: [
            'Target launch shifts from Dec 3 to Dec 10 to preserve a full QA week.',
            'Push Linear milestone RUT-48 and 3 linked firmware issues by one week.',
            'Send a clear schedule update to pilot customers by tomorrow noon.'
          ]
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true, sharePct: 54 },
          { memberId: 'leo', confirmed: false, sharePct: 46 }
        ],
        tasks: [
          { id: 't1', done: false, text: { zh: '顺延 Linear 里程碑 RUT-48 及关联的 3 条子任务', en: 'Push Linear milestone RUT-48 and 3 linked issues' }, ownerId: 'leo', due: { zh: '今天 18:00', en: 'Today 18:00' } },
          { id: 't2', done: false, text: { zh: '向试点客户发送 12/10 排期更新说明邮件', en: 'Email pilot customers about Dec 10 launch update' }, ownerId: 'maya', due: { zh: '明天中午', en: 'Tomorrow noon' } }
        ],
        syncedTargets: ['Linear · RUT-48', 'Notion', 'Slack · #product'],
        transcript: [
          { sec: 12, ts: '00:12', speakerId: 'maya', zh: '刚看了下本周固件回归清单，上线日期如果还卡 12 月 3 号，压测只剩两天半，风险有点高。', en: 'Looking at the regression checklist—if we hold Dec 3, we only have two and a half days for stress testing.' },
          { sec: 34, ts: '00:34', speakerId: 'leo', zh: '确实，尤其是 MacBook 合盖休眠唤醒那块的低功耗重连，我今天刚复现了一次 Wi-Fi 切换延迟。', en: 'Agreed—especially the lid-closed wakeup reconnect path. I just reproduced a Wi-Fi handoff lag this morning.' },
          { sec: 61, ts: '01:01', speakerId: 'maya', zh: '那直接推到 12 月 10 号吧，留出完整一周做回归测试，你觉得节奏稳吗？', en: 'Let’s move launch to Dec 10 so QA gets a full clean week. Does that feel solid?' },
          { sec: 84, ts: '01:24', speakerId: 'leo', zh: '完全可以。我下午六点前把 Linear 的 RUT-48 里程碑和关联的三条子任务一起顺延一周。', en: 'Definitely. Before 6 PM I’ll shift Linear milestone RUT-48 and the three linked tasks out by one week.' },
          { sec: 112, ts: '01:52', speakerId: 'maya', zh: '好，那试点客户那边的排期说明邮件我来起草，明天中午前发出去。', en: 'Great—I’ll draft the schedule update email for pilot customers and send it before tomorrow noon.' }
        ]
      },
      {
        id: 'dec-retry',
        dayGroup: { zh: '今天', en: 'Today' },
        status: 'pending',
        deviceId: 'bar-midnight',
        when: { zh: '11:32', en: '11:32' },
        dateFull: { zh: '今天 11:32', en: 'Today 11:32' },
        duration: '3:08',
        durationSec: 188,
        pinPct: 58,
        pinLabel: { zh: '01:49 确定 15s', en: '01:49 Set 15s' },
        keyTurnIndices: [1, 3],
        miniWave: [34, 62, 48, 84, 70, 56, 90, 64, 42, 76, 82, 50, 68, 40, 74, 52, 36, 26],
        place: { zh: '工程工位旁', en: 'Eng desk' },
        shortTitle: { zh: '离线重传缩至 15 秒', en: 'Retry Cap → 15s' },
        title: {
          zh: '将弱网离线片段重传间隔由 60 秒收紧至 15 秒',
          en: 'Tighten offline sync retry interval from 60s to 15s'
        },
        visual: {
          kind: 'diff',
          kicker: { zh: '弱网重传退避上限', en: 'OFFLINE RETRY CAP' },
          from: { zh: '60 秒', en: '60s' },
          to: { zh: '15 秒', en: '15s' },
          caption: { zh: '指数退避 3s → 7s → 15s，合入周五测试固件包', en: 'Backoff 3s → 7s → 15s, landing in Friday’s build' }
        },
        summary: {
          zh: 'Sam 与 Leo 复现了会议室开盖瞬间的 Wi-Fi 切换延迟；确定将桌面守护进程重传退避上限从 60 秒缩短到 15 秒，随周五测试包验证。',
          en: 'Reproduced Room B lid-wake Wi-Fi handoff lag; cap daemon retry backoff at 15s for Friday’s build.'
        },
        keyPoints: {
          zh: [
            '弱网切换场景下，默认 60 秒重传会导致待办通知体感偏慢。',
            '退避上限收紧为 15 秒（指数退避 3s → 7s → 15s），兼顾低功耗与实时性。'
          ],
          en: [
            'Default 60s retry feels sluggish when waking a MacBook on flaky Wi-Fi.',
            'Cap exponential retry backoff at 15s (3s → 7s → 15s) before Friday’s test build.'
          ]
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'sam', confirmed: true, sharePct: 44 },
          { memberId: 'leo', confirmed: false, sharePct: 56 }
        ],
        tasks: [
          { id: 't-retry', done: false, text: { zh: '调整桌面守护进程重传上限至 15 秒并合入 RUT-49', en: 'Update daemon retry backoff cap to 15s in RUT-49' }, ownerId: 'leo', due: { zh: '今天 17:30', en: 'Today 17:30' } }
        ],
        syncedTargets: ['Linear · RUT-49', 'Slack · #hardware'],
        transcript: [
          { sec: 18, ts: '00:18', speakerId: 'sam', zh: '刚在会议室 B 讨论完把电脑盖子掀开，Wi-Fi 慢了两秒连上，结果草稿等了快一分钟才弹出来。', en: 'Just opened my MacBook in Room B—Wi-Fi took two seconds to reconnect, and the draft waited nearly a minute to sync.' },
          { sec: 52, ts: '00:52', speakerId: 'leo', zh: '那是后台队列撞到了 60 秒的固定重传窗口。我把退避改成 3 秒、7 秒、上限 15 秒，体感就会跟瞬时同步差不多。', en: 'That hit the 60-second retry window. If I switch to 3s, 7s, capped at 15s, it’ll feel near-instant.' },
          { sec: 109, ts: '01:49', speakerId: 'sam', zh: '对，15 秒以内完全能接受，而且记得把这条合进周五要测的那个包里。', en: 'Under 15 seconds feels great—let’s land that in Friday’s user test build.' },
          { sec: 146, ts: '02:26', speakerId: 'leo', zh: '没问题，今天五点半前提交并挂到 RUT-49 下面。', en: 'On it—will push before 5:30 PM under RUT-49.' }
        ]
      },
      {
        id: 'dec-arch',
        dayGroup: { zh: '本周', en: 'This Week' },
        status: 'synced',
        deviceId: 'bar-midnight',
        when: { zh: '周三 16:15', en: 'Wed 16:15' },
        dateFull: { zh: '周三 16:15', en: 'Wed 16:15' },
        duration: '4:10',
        durationSec: 250,
        pinPct: 32,
        pinLabel: { zh: '01:18 锁定 0.86', en: '01:18 Lock 0.86' },
        keyTurnIndices: [0, 1],
        miniWave: [40, 70, 56, 82, 48, 92, 74, 60, 44, 86, 62, 50, 78, 54, 42, 66, 38, 28],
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
          caption: { zh: '已固化至出厂固件 v1.4.2，杜绝咖啡厅与访客误触发', en: 'Shipped in firmware v1.4.2 to eliminate bystander triggers' }
        },
        summary: {
          zh: 'Leo 与 Sam 核对实测误触发样本后，定下端侧声纹匹配门禁阈值 0.86：外部访客或背景人声低于该阈值时不亮灯、不落盘，并随固件 v1.4.2 固化出厂。',
          en: 'After reviewing false-trigger logs, Leo & Sam locked the on-device voiceprint gate at 0.86 in firmware v1.4.2 so bystander voices stay dark and unrecorded.'
        },
        keyPoints: {
          zh: [
            '端侧声纹门禁置信度锁定 0.86，咖啡厅/访客场景误触发率降至极低。',
            '未命中白名单的音频片段在内存中实时丢弃，仅累加拦截计数。'
          ],
          en: [
            'On-device voiceprint gate locked at 0.86 to eliminate bystander false triggers.',
            'Unmatched audio buffers are discarded in RAM with zero disk persistence.'
          ]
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
        transcript: [
          { sec: 22, ts: '00:22', speakerId: 'sam', zh: '昨天有两位外部访客路过工位，阈值设 0.78 时偶尔闪了一下灯，调到 0.86 后全程一次没亮。', en: 'When two visitors passed by yesterday, 0.78 flickered once, whereas 0.86 stayed completely dark.' },
          { sec: 78, ts: '01:18', speakerId: 'leo', zh: '那我们就锁死 0.86 作为出厂默认值，宁可漏掉极轻的叹气声，也绝不能误录外部访客。', en: 'Let’s lock 0.86 as default—we should never accidentally wake up on a visitor.' },
          { sec: 165, ts: '02:45', speakerId: 'sam', zh: '同意，顺便把「已静默拦截访客次数」做进硬件状态栏，让团队能感知门禁在起作用。', en: 'Agreed—and let’s surface the ignored-visitor counter in the hardware console so the team feels the boundary.' }
        ]
      },
      {
        id: 'dec-silver',
        dayGroup: { zh: '本周', en: 'This Week' },
        status: 'synced',
        deviceId: 'bar-silver',
        when: { zh: '周二 10:42', en: 'Tue 10:42' },
        dateFull: { zh: '周二 10:42', en: 'Tue 10:42' },
        duration: '14:05',
        durationSec: 845,
        pinPct: 31,
        pinLabel: { zh: '04:20 选定银色', en: '04:20 Pick Silver' },
        keyTurnIndices: [1, 2],
        miniWave: [30, 58, 80, 64, 44, 88, 72, 52, 94, 68, 46, 76, 62, 84, 50, 40, 56, 32],
        place: { zh: '设计评审', en: 'Design review' },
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
        keyPoints: {
          zh: [
            '四款配色中银色（Silver）与 MacBook Air 机身一体感最强，优先用于首轮外测。',
            '周四 12:00 前交付银色样机配套稳定固件包（v1.4.2）。'
          ],
          en: [
            'Silver finish offers the cleanest flush blend with standard MacBook Air chassis.',
            'Deliver firmware build v1.4.2 for Silver prototype by Thursday noon.'
          ]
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
        transcript: [
          { sec: 45, ts: '00:45', speakerId: 'maya', zh: '这四款外壳我都插在 MacBook Air 侧面拍了一轮，周五给外部测试团队带哪一个颜色过去？', en: 'I mounted all four shells on MacBook Air—which finish are we bringing to Friday’s user test?' },
          { sec: 118, ts: '01:58', speakerId: 'leo', zh: '带银色那台吧，跟我手边这台银色 Air 侧边几乎融为一体，别人第一眼看不出是外接配件。', en: 'Bring the Silver unit—it disappears into the side of the MacBook Air chassis.' },
          { sec: 260, ts: '04:20', speakerId: 'maya', zh: '我也是这个感觉，那首轮外测就定银色款。配套固件你什么时候能给我？', en: 'My thought too—Silver it is. When can you hand me the stable firmware?' },
          { sec: 342, ts: '05:42', speakerId: 'leo', zh: '周四中午前把 v1.4.2 刷好发给你，直接插上就能测。', en: 'I’ll have v1.4.2 flashed and ready by Thursday noon.' }
        ]
      },
      {
        id: 'dec-monday',
        dayGroup: { zh: '本周', en: 'This Week' },
        status: 'followup',
        deviceId: 'bar-room-b',
        when: { zh: '周一 09:34', en: 'Mon 09:34' },
        dateFull: { zh: '周一 09:34', en: 'Mon 09:34' },
        duration: '8:42',
        durationSec: 522,
        pinPct: 36,
        pinLabel: { zh: '01:32 提出补测', en: '01:32 Raised' },
        keyTurnIndices: [0, 1],
        miniWave: [26, 48, 66, 82, 54, 40, 74, 62, 86, 52, 44, 70, 58, 42, 64, 48, 34, 24],
        place: { zh: '例行晨会 · 会议室 B', en: 'Standup · Room B' },
        shortTitle: { zh: '补测合盖休眠唤醒', en: 'Lid-Closed Test' },
        title: {
          zh: '补测 MacBook 合盖休眠 10 分钟后的唤醒拾音表现',
          en: 'Test wakeup capture after 10 minutes of lid-closed sleep'
        },
        visual: {
          kind: 'hardware',
          kicker: { zh: '待认领实测事项', en: 'UNASSIGNED VERIFICATION' },
          photo: 'assets/closedside-1200.webp',
          swatch: 'starlight',
          headline: { zh: '合盖 10 分钟唤醒', en: '10-Min Lid-Closed Wake' },
          caption: { zh: '验证深度休眠后 USB-C 低功耗待机与声纹唤醒延迟', en: 'Verify USB-C standby & voiceprint wakeup latency' }
        },
        summary: {
          zh: '晨会上 Chloe 口头提到需要验证合盖较长时间后的低功耗待机稳定性，当时无人认领，自动汇总进团队待办清单等待认领。',
          en: 'Raised by Chloe during Monday standup without an owner; automatically surfaced in Action Items for assignment.'
        },
        keyPoints: {
          zh: [
            '需验证合盖 10 分钟进入深度休眠后，USB-C 供电与声纹唤醒延迟是否达标。',
            '当前尚未指定负责人，可在待办清单或本页直接认领。'
          ],
          en: [
            'Verify USB-C power draw and voiceprint wake latency after 10 min lid-closed sleep.',
            'Currently unassigned—claim directly from Action Items or below.'
          ]
        },
        visitorDropped: 1,
        participants: [
          { memberId: 'maya', confirmed: true, sharePct: 36 },
          { memberId: 'leo', confirmed: true, sharePct: 32 },
          { memberId: 'chloe', confirmed: true, sharePct: 32 }
        ],
        tasks: [
          { id: 't5', done: false, text: { zh: '完成合盖 10 分钟休眠唤醒实测并补充记录', en: 'Run 10-minute lid-closed wakeup test and log results' }, ownerId: null, due: { zh: '本周五前', en: 'By Friday' } }
        ],
        syncedTargets: ['Notion · 周一清单'],
        transcript: [
          { sec: 92, ts: '01:32', speakerId: 'chloe', zh: '对了，合盖十分钟以后还能不能正常唤醒拾音，这周得有人补测一下，内容部拍合盖镜头要用。', en: 'Quick check—can it still wake cleanly after 10 minutes with the lid closed? We need that verified for the filming shot.' },
          { sec: 185, ts: '03:05', speakerId: 'maya', zh: '好问题，这条先挂在待认领里，周五拍视频前务必出个实测结论。', en: 'Good catch—let’s keep it in unassigned follow-ups and get results before Friday’s shoot.' }
        ]
      }
    ],

    integrations: [
      { id: 'linear', name: 'Linear', target: 'Northstar / Rutta', enabled: true, desc: { zh: '将已确认记录中的待办同步创建为 Issue 并关联负责人', en: 'Create assigned issues from confirmed action items' } },
      { id: 'notion', name: 'Notion', target: 'Team Decisions', enabled: true, desc: { zh: '将确认后的决定与背景摘要归档至团队知识库', en: 'Archive confirmed decisions & context into Notion' } },
      { id: 'slack', name: 'Slack', target: '#product, #hardware', enabled: true, desc: { zh: '重要排期或结论确认后向对应频道发送简讯', en: 'Post concise updates to channels when dates change' } },
      { id: 'mcp', name: 'MCP Server', target: 'mcp://localhost:4180/northstar', enabled: true, desc: { zh: '允许 Claude、Cursor 等桌面 Agent 检索已确认的团队记忆', en: 'Allow desktop Agents to query confirmed Team Memory' } }
    ],

    rules: [
      { id: 'raw-lock', locked: true, enabled: true, title: { zh: '原始录音与逐字稿仅在场参与人可见', en: 'Source audio & transcript restricted to participants' }, desc: { zh: '未在场同事及空间管理员仅可查阅确认后的文字结论，无法播放原声或查看逐字稿。', en: 'Non-participants and admins read confirmed summary text only—never raw audio.' } },
      { id: 'peer-self', locked: true, enabled: true, title: { zh: '跨设备识别范围由员工本人独占控制', en: 'Cross-device visibility controlled by each member' }, desc: { zh: '每位成员可随时切为「仅本机」或「暂停识别」，管理员不可代为开启。', en: 'Members can set My Mac only or pause anytime; admins cannot override.' } },
      { id: 'visitor-zero', locked: true, enabled: true, title: { zh: '未入库外部人员 0 留存门禁（阈值 0.86）', en: 'Zero-retention visitor gate (0.86 threshold)' }, desc: { zh: '未匹配团队白名单的声音在端侧内存实时丢弃，顶灯不亮、不转写。', en: 'Unenrolled voices are discarded in RAM with LED dark and zero transcription.' } }
    ]
  };
};
