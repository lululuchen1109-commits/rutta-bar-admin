/* Rutta for Mac v6 · Coherent Product Data & Restrained Human Copy */

window.RUTTA_I18N = {
  zh: {
    menuFile: '文件',
    menuEdit: '编辑',
    menuView: '显示',
    menuWindow: '窗口',
    menuHelp: '帮助',
    simBadge: '概念演示',
    directorBtn: '分镜',
    switchAccountLabel: '切换当前登录身份',

    visLabel: '声纹识别范围',
    visTeam: '同事设备可识别',
    visSelf: '仅本机',
    visPause: '暂停 30m',
    mbpMuteBtn: '物理静音',
    mbpLatestBtn: '最近待确认',

    // Sidebar groups & items
    grpWork: '工作台',
    navInbox: '收件箱',
    navMemory: '团队记忆',
    navAgent: 'Agent 助手',
    grpPersonal: '个人',
    navMyVoice: '我的声纹与设备',
    grpAdmin: '空间管理',
    navMembers: '成员与声纹',
    navDevices: '硬件设备',
    navWorkspace: '集成与规则',

    // Finishes
    finishNone: '仅声纹席位',
    finishSilver: '银色',
    finishSky: '天蓝',
    finishStarlight: '星光',
    finishMidnight: '午夜色',

    // Modal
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

    // Director
    ddTitle: '宣发拍摄分镜',
    ddSub: '一键切换角色与核心镜头 · 按 H 隐藏底部标记',
    shotATitle: '工位改日期 · 本人确认后归档',
    shotADesc: 'Leo 收到右上角通知并确认本人的待办',
    shotPeerTitle: '员工设为「仅本机」防他人收录',
    shotPeerDesc: '小会时同事设备忽略 Leo 发言，不亮灯不合并',
    shotCTitle: '谁记错了 · 在场成员听原话',
    shotCDesc: '对比在场人可听 vs 未在场/管理员原声锁定',
    shotMembersTitle: '管理员 · 成员声纹与邀请流程',
    shotMembersDesc: '含已录入、无硬件纯声纹席位、待录入邀请',
    shotS1Title: '物理静音微距 · 露出橙标灭灯',
    shotS1Desc: '超清微距拨动侧边滑键切断麦克风',
    shotDTitle: '外部访客开口 · 顶灯不亮',
    shotDDesc: '未入库人声实时丢弃并弹出未记录提示',
    shotL4Title: '多台邻近 Mac 同频亮灯去重',
    shotL4Desc: '仅合并已开启互通的设备，避免重复建单',
    shotETitle: '一句话交给 Agent',
    shotEDesc: '基于已确认的团队记忆起草客户延期邮件',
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
    switchAccountLabel: 'Switch signed-in account',

    visLabel: 'Voice recognition scope',
    visTeam: 'Team Bars',
    visSelf: 'My Mac only',
    visPause: 'Pause 30m',
    mbpMuteBtn: 'Physical mute',
    mbpLatestBtn: 'Latest draft',

    grpWork: 'Workspace',
    navInbox: 'Inbox',
    navMemory: 'Team Memory',
    navAgent: 'Ask Rutta',
    grpPersonal: 'Personal',
    navMyVoice: 'My Voice & Bar',
    grpAdmin: 'Administration',
    navMembers: 'Members',
    navDevices: 'Hardware',
    navWorkspace: 'Integrations & Rules',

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
    inviteExplain: 'The teammate will receive an invite link to record a 3-second calibration phrase on their own Mac and choose their own recognition scope.',
    vcPromptLabel: 'Read this calibration line naturally (~3s)',
    vcIdle: 'Ready',
    vcSampling: 'Sampling…',
    vcDone: 'Calibrated',
    vcStartBtn: 'Sample voice',
    vcRealMicBtn: 'Use real mic',
    vcResampleBtn: 'Resample',
    cancel: 'Cancel',
    deleteTitle: 'Remove voiceprint',
    deleteNote: 'This voiceprint will be revoked across all Rutta Bars immediately. Confirmed text records in Team Memory remain intact.',
    deleteConfirmBtn: 'Remove',

    ddTitle: 'Shot Director',
    ddSub: '1-click role & scene presets · Press H for clean frame',
    shotATitle: 'Desk date shift · Self-confirm',
    shotADesc: 'Leo receives banner and confirms his own item',
    shotPeerTitle: 'Set "My Mac only" in huddles',
    shotPeerDesc: 'Teammates’ Bars ignore Leo’s speech',
    shotCTitle: 'Who remembered wrong? · Source clip',
    shotCDesc: 'Participants can play; non-participants stay locked',
    shotMembersTitle: 'Admin · Voiceprint seats & invites',
    shotMembersDesc: 'Enrolled, voice-only seat, and pending invite',
    shotS1Title: 'Macro physical mute · Orange mark',
    shotS1Desc: 'Slides mechanical switch and turns LED off',
    shotDTitle: 'Visitor speaks · LED stays dark',
    shotDDesc: 'Unenrolled voice discarded with quiet notice',
    shotL4Title: 'Nearby Macs sync & deduplicate',
    shotL4Desc: 'Merges opted-in Bars into a single note',
    shotETitle: 'Hand off to Agent',
    shotEDesc: 'Drafts client update from confirmed Team Memory',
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
    // Accounts: 'leo' | 'maya' | 'chloe' (voice-only member) | 'admin' (workspace admin)
    currentAccountId: 'leo',
    // Views: 'inbox' | 'memory' | 'agent' | 'my-voice' | 'members' | 'devices' | 'workspace'
    activeTab: 'inbox',

    showMenubar: true,
    windowZoomed: false,
    soundEnabled: true,
    cleanShot: false,

    // Team confirmation rule: 'all' (all present participants) | 'any' (any 1 participant)
    confirmPolicy: 'all',

    enrollMode: 'invite', // 'invite' | 'live'
    memberFilter: 'all', // 'all' | 'enrolled' | 'invited'
    memberSearch: '',
    selectedMemberId: 'leo',

    memoryFilter: 'all', // 'all' | 'synced' | 'followup'
    memorySearch: '',
    selectedInboxId: 'dec-launch',
    selectedMemoryId: 'dec-silver',

    selectedDeviceId: 'bar-silver',
    hwPhotoMode: 'mounted', // 'mounted' | 'macro' | 'closed'
    multiBarSync: false,
    visitorGateActive: false,
    droppedUnmatchedToday: 3,

    agentPreset: 'client-email',
    agentDraft: null,
    agentSent: false,

    // 6 Team Members (status: 'enrolled' | 'invited' | 'paused')
    members: [
      {
        id: 'maya',
        name: 'Maya Lin',
        email: 'maya@northstar.co',
        role: { zh: '产品设计', en: 'Product Design' },
        avatar: 'assets/persona-designer-720.webp',
        initials: 'ML',
        status: 'enrolled',
        deviceId: 'bar-silver',
        visibility: 'team', // 'team' | 'self' | 'pause30'
        lastHeard: { zh: '今天 14:19 · 工位旁', en: 'Today 14:19 · Desk' },
        bars: [42, 76, 92, 58, 84, 50, 94, 66, 78, 44]
      },
      {
        id: 'leo',
        name: 'Leo Park',
        email: 'leo@northstar.co',
        role: { zh: '系统工程', en: 'Systems Eng' },
        avatar: null,
        initials: 'LP',
        tint: '#DFE5EC',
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
        role: { zh: '用户研究', en: 'User Research' },
        avatar: 'assets/persona-researcher-720.webp',
        initials: 'SR',
        status: 'enrolled',
        deviceId: 'bar-sky',
        visibility: 'team',
        lastHeard: { zh: '今天 13:56 · 会议室 B', en: 'Today 13:56 · Room B' },
        bars: [48, 82, 54, 74, 90, 58, 46, 80, 84, 50]
      },
      {
        id: 'chloe',
        name: 'Chloe Wu',
        email: 'chloe@northstar.co',
        role: { zh: '内容与增长', en: 'Content & Growth' },
        avatar: 'assets/persona-teacher-720.webp',
        initials: 'CW',
        status: 'enrolled',
        deviceId: null, // No personal Bar — recognized via Room B or opted-in huddles
        visibility: 'self',
        lastHeard: { zh: '周一 09:34 · 会议室 B', en: 'Mon 09:34 · Room B' },
        bars: [70, 48, 64, 88, 44, 82, 72, 48, 88, 56]
      },
      {
        id: 'linxi',
        name: '林溪 Hannah',
        email: 'hannah@northstar.co',
        role: { zh: 'iOS 研发', en: 'iOS Eng' },
        avatar: null,
        initials: 'HL',
        tint: '#EAE4DA',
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
        role: { zh: '外部顾问（已结束）', en: 'Former Contractor' },
        avatar: null,
        initials: 'AC',
        tint: '#E6E6E3',
        status: 'paused',
        deviceId: null,
        visibility: 'self',
        lastHeard: { zh: '上周停用', en: 'Paused last week' },
        bars: [38, 56, 70, 44, 78, 50, 62, 80, 46, 40]
      }
    ],

    // 4 Physical Rutta Bar Units ($79/unit — 3 personal + 1 shared conference room)
    devices: [
      {
        id: 'bar-silver',
        name: { zh: 'Maya 的 MacBook Air', en: 'Maya’s MacBook Air' },
        kind: 'personal',
        ownerId: 'maya',
        finish: 'silver',
        state: 'online', // 'online' | 'muted' | 'lid_closed'
        lidStandby: true,
        location: { zh: '设计工位区', en: 'Design desk' }
      },
      {
        id: 'bar-midnight',
        name: { zh: 'Leo 的 MacBook Air', en: 'Leo’s MacBook Air' },
        kind: 'personal',
        ownerId: 'leo',
        finish: 'midnight',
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
        state: 'online',
        lidStandby: true,
        location: { zh: '公共会议室常驻', en: 'Shared meeting room' }
      }
    ],

    // Spoken Notes & Commitments
    decisions: [
      {
        id: 'dec-launch',
        status: 'pending', // 'pending' (private to participants' Inbox) | 'synced' | 'followup'
        deviceId: 'bar-silver',
        when: { zh: '今天 14:19', en: 'Today 14:19' },
        place: { zh: '工位旁讨论 · 2 分钟', en: 'Desk huddle · 2m' },
        title: {
          zh: '把目标上线日期从 12 月 3 日顺延至 12 月 10 日',
          en: 'Move target launch date from Dec 3 to Dec 10'
        },
        summary: {
          zh: '给最终回归与稳定性测试留出完整一周；由 Leo 更新 Linear 里程碑与关联排期，Maya 同步外部沟通节奏。',
          en: 'Reserve a full week for final regression testing; Leo updates the Linear milestone and release schedule.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true },
          { memberId: 'leo', confirmed: false }
        ],
        tasks: [
          { id: 't1', done: false, text: { zh: '顺延 Linear 里程碑 RUT-48 及关联的 3 条子任务', en: 'Push Linear milestone RUT-48 and 3 linked issues' }, ownerId: 'leo', due: { zh: '今天 18:00', en: 'Today 18:00' } },
          { id: 't2', done: false, text: { zh: '向试点客户发送排期更新说明邮件', en: 'Send schedule update note to pilot customers' }, ownerId: 'maya', due: { zh: '明天中午', en: 'Tomorrow noon' } }
        ],
        syncedTargets: ['Linear · RUT-48', 'Notion', 'Slack · #product'],
        clipDuration: '0:12',
        quotes: [
          { ts: '14:19:08', speakerId: 'maya', zh: '“上线日期别卡 12 月 3 号了，推到 12 月 10 号留一周回归更稳妥，你觉得呢？”', en: '"Let’s not squeeze Dec 3—pushing launch to Dec 10 gives QA a clean week."' },
          { ts: '14:19:15', speakerId: 'leo', zh: '“同意，我下午把 Linear 里程碑和那三条关联任务一起顺延一周。”', en: '"Agreed. I’ll shift the Linear milestone and the three linked tasks this afternoon."' }
        ]
      },
      {
        id: 'dec-retry',
        status: 'pending',
        deviceId: 'bar-midnight',
        when: { zh: '今天 11:32', en: 'Today 11:32' },
        place: { zh: '工程工位旁 · 3 分钟', en: 'Eng desk · 3m' },
        title: {
          zh: '将弱网离线片段重传间隔由 60 秒收紧至 15 秒',
          en: 'Tighten offline sync retry interval from 60s to 15s'
        },
        summary: {
          zh: '复现了 MacBook 合盖唤醒瞬间的 Wi-Fi 切换延迟；定下把重传退避上限改为 15 秒，并随周五测试固件一并验证。',
          en: 'Reproduced Wi-Fi handoff delay on lid wake; cap retry backoff at 15s for Friday’s test build.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'sam', confirmed: true },
          { memberId: 'leo', confirmed: false }
        ],
        tasks: [
          { id: 't-retry', done: false, text: { zh: '调整桌面守护进程重传退避参数并合并至 RUT-49', en: 'Update daemon retry backoff cap and merge into RUT-49' }, ownerId: 'leo', due: { zh: '今天 17:30', en: 'Today 17:30' } }
        ],
        syncedTargets: ['Linear · RUT-49', 'Slack · #hardware'],
        clipDuration: '0:11',
        quotes: [
          { ts: '11:32:19', speakerId: 'sam', zh: '“刚在会议室开盖那一秒 Wi-Fi 还没连上，等了整整一分钟才同步出来。”', en: '"Opening the lid in Room B took a full minute to sync while Wi-Fi reconnected."' },
          { ts: '11:32:26', speakerId: 'leo', zh: '“我把离线重传上限从 60 秒缩到 15 秒，下班前合进周五那个包里。”', en: '"I’ll tighten the retry cap from 60s down to 15s and land it before EOD."' }
        ]
      },
      {
        id: 'dec-quote',
        status: 'pending',
        deviceId: 'bar-room-b',
        when: { zh: '今天 13:56', en: 'Today 13:56' },
        place: { zh: '会议室 B · 8 分钟', en: 'Room B · 8m' },
        title: {
          zh: '周一中午前向 Acme 发送 8 人席位修订报价',
          en: 'Send revised 8-seat quote to Acme before Monday noon'
        },
        summary: {
          zh: '散会前口头定下按 8 人团队年付方案重新报价，由 Sam 起草并在发出前在 Slack 给 Maya 看一眼。',
          en: 'Agreed before wrapping up to re-quote Acme on the 8-seat annual plan; Sam pings Maya in Slack before sending.'
        },
        visitorDropped: 1,
        participants: [
          { memberId: 'maya', confirmed: true },
          { memberId: 'sam', confirmed: false }
        ],
        tasks: [
          { id: 't3', done: false, text: { zh: '整理 8 人席位修订报价单并发给 Acme', en: 'Prepare and send 8-seat revised quote to Acme' }, ownerId: 'sam', due: { zh: '周一 12:00', en: 'Mon 12:00' } }
        ],
        syncedTargets: ['Linear · RUT-51', 'Slack · #sales'],
        clipDuration: '0:16',
        quotes: [
          { ts: '13:56:41', speakerId: 'sam', zh: '“Acme 这单我周一中午前把 8 人档位的报价单发过去。”', en: '"I’ll send the updated 8-seat quote over to Acme before Monday noon."' },
          { ts: '13:56:48', speakerId: 'maya', zh: '“好，发之前在 Slack 发我扫一眼就行。”', en: '"Sounds good—just drop it in Slack before it goes out."' }
        ]
      },
      {
        id: 'dec-silver',
        status: 'synced',
        deviceId: 'bar-silver',
        when: { zh: '周二 10:42', en: 'Tue 10:42' },
        place: { zh: '设计评审 · 14 分钟', en: 'Design review · 14m' },
        title: {
          zh: '周五首轮用户测试采用银色（Silver）样机',
          en: 'Use the Silver unit for Friday’s first user test'
        },
        summary: {
          zh: '对比四款阳极氧化铝外壳后，银色款与常见银色 MacBook Air 侧边过渡最自然；首轮测试统一使用银色样机。',
          en: 'Compared all four anodized finishes; Silver blended most naturally with Silver MacBook Air units.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true },
          { memberId: 'leo', confirmed: true }
        ],
        tasks: [
          { id: 't4', done: true, text: { zh: '交付银色测试样机配套固件包', en: 'Deliver firmware build for the Silver test unit' }, ownerId: 'leo', due: { zh: '周四 12:00', en: 'Thu 12:00' } }
        ],
        syncedTargets: ['Linear · RUT-42', 'Notion · 硬件决策库', 'Slack · #hardware'],
        clipDuration: '0:14',
        quotes: [
          { ts: '10:42:04', speakerId: 'maya', zh: '“周五给外部测试团队带哪一个颜色过去？”', en: '"Which finish are we bringing to Friday’s user test?"' },
          { ts: '10:42:09', speakerId: 'leo', zh: '“带银色那台吧，跟他们电脑最搭。我周四中午前把新版发给你。”', en: '"The Silver one—it matches best. I’ll get the build to you by Thursday noon."' }
        ]
      },
      {
        id: 'dec-monday',
        status: 'followup',
        deviceId: 'bar-room-b',
        when: { zh: '周一 09:34', en: 'Mon 09:34' },
        place: { zh: '例行晨会 · 会议室 B', en: 'Standup · Room B' },
        title: {
          zh: '补测 MacBook 合盖休眠 10 分钟后的唤醒拾音表现',
          en: 'Test wakeup capture after 10 minutes of lid-closed sleep'
        },
        summary: {
          zh: '晨会上口头提到需要验证合盖较长时间后的低功耗待机稳定性，当时无人认领，自动归入每周待认领清单。',
          en: 'Raised during Monday standup without an owner; surfaced in weekly unassigned follow-ups.'
        },
        visitorDropped: 0,
        participants: [
          { memberId: 'maya', confirmed: true },
          { memberId: 'leo', confirmed: true },
          { memberId: 'chloe', confirmed: true }
        ],
        tasks: [
          { id: 't5', done: false, text: { zh: '完成合盖 10 分钟休眠唤醒实测并补充记录', en: 'Run 10-minute lid-closed wakeup test and log results' }, ownerId: null, due: { zh: '本周五前', en: 'By Friday' } }
        ],
        syncedTargets: ['Notion · 周一清单'],
        clipDuration: '0:09',
        quotes: [
          { ts: '09:34:12', speakerId: 'chloe', zh: '“对了，合盖十分钟以后还能不能正常唤醒拾音，这周得有人补测一下。”', en: '"Someone should check if capture wakes cleanly after 10 minutes with the lid closed."' }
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
      { id: 'raw-lock', locked: true, enabled: true, title: { zh: '原始录音仅对话在场成员可听', en: 'Source audio restricted to present participants' }, desc: { zh: '未在场同事与空间管理员仅可查阅确认后的文字记录，无法播放原声片段。', en: 'Non-participants and admins can read confirmed text only—never raw audio.' } },
      { id: 'peer-self', locked: true, enabled: true, title: { zh: '跨设备识别范围由成员本人控制', en: 'Cross-device visibility controlled by each member' }, desc: { zh: '每位成员可随时切为「仅本机」或「暂停识别」，管理员不可代为开启。', en: 'Members can set My Mac only or pause anytime; admins cannot override.' } },
      { id: 'clip-ttl', locked: false, enabled: true, title: { zh: '确认满 7 天后自动清理原声片段', en: 'Auto-delete source audio clips 7 days after confirm' }, desc: { zh: '保留结构化文字结论与出处时间，自动销毁历史音频降低长期留存风险。', en: 'Keep structured text notes while expiring old audio clips automatically.' } }
    ]
  };
};
