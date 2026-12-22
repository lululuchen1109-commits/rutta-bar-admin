/* Rutta Bar · Standalone Mac App Structured Domain Data (v40)
 * Core pillars:
 * 1. Daily Log First (Today) — confirm before syncing to shared team tools
 * 2. Agent Hub (MCP Context Mounting across Claude / Codex / OpenClaw / New Models + Local Q&A)
 * 3. Differentiated App Dispatch (4 distinct archetypes — NOT identical generic switches)
 * 4. Standalone Mac Software First (Built-in Mic ready now) + Optional R1 Hardware (32mm, Orange Hard-Cut, Clamshell)
 */

window.createInitialRuttaState = function createInitialRuttaState() {
  const initialLang = window.RuttaI18n ? window.RuttaI18n.detectInitialLang() : 'zh';

  return {
    lang: initialLang,
    activeTab: 'today',       // 'today' | 'agent' | 'dispatch'
    currentAccountId: 'leo',  // 'leo' | 'maya'
    windowZoomed: false,
    showMenubar: true,
    soundEnabled: true,

    // Settings Slide-Over Drawer
    settingsOpen: false,
    settingsTab: 'audio',     // 'audio' | 'privacy' | 'team'

    // Audio Capture Mode: Standalone Mac Mic first, optional R1 Hardware upgrade!
    audioMode: 'mac',         // 'mac' | 'r1'
    micMuted: false,
    r1Finish: 'starlight',    // 'starlight' | 'silver' | 'sky' | 'midnight'
    r1HardCut: false,         // physical orange mechanical disconnect switch
    clamshellActive: true,
    localRetention: '7d',     // '24h' | '7d' | '30d' | 'text-only'
    voiceScope: 'team',       // 'team' | 'self' | 'pause30'
    voiceCalibrated: true,
    filteredNoiseToday: 11,

    // Today View State
    selectedMomentId: 'mom-acme-debrief',
    simulateVisitor: false,
    expandedTranscriptId: null,
    editingDraftKey: null,

    // Agent View State
    activeModelId: 'claude',  // 'claude' | 'codex' | 'openclaw' | 'astra'
    contextViewMode: 'card',  // 'card' | 'json'
    askInput: '',
    askThread: [
      {
        id: 'qa-1',
        q: {
          zh: '当初为什么否决给 Acme 推年度合同？现在该怎么推进？',
          en: 'Why did we rule out pitching an annual contract to Acme, and what is our next move?'
        },
        a: {
          zh: '挂断 Zoom 后 40 秒桌边复盘时，Sam 指出 Acme 的 CTO 并非嫌 $79/台贵，真正卡点是 IT InfoSec 禁止把原始录音上传云端。Maya 决定放弃推年度锁单，改为今晚先发「原声留 Mac 本机 + 橙色物理断电开关」安全白皮书，并先切入 3 个月早鸟试点。',
          en: 'During the 40-second desk debrief right after hanging up Zoom, Sam noted Acme’s CTO isn’t pushing back on $79/unit — InfoSec strictly bans cloud audio uploads. Maya ruled out pitching an annual lock-in and decided to send our local-Mac security whitepaper tonight and lead with a 3-month pilot.'
        },
        citations: [
          { momentId: 'mom-acme-debrief', label: { zh: '今天 15:04 · 挂断后 40s 桌边复盘（Sam, Maya）', en: 'Today 15:04 · 40s Post-Zoom Debrief (Sam, Maya)' } }
        ]
      }
    ],

    // AI Pairing & Voice Asset Feed Modal State
    pairHost: 'claude',       // 'claude' | 'codex' | 'openclaw'
    pairIncludePending: true,
    pairState: 'waiting',     // 'waiting' | 'handshaking' | 'paired'
    feed: {
      enabled: true,
      mcpUri: 'mcp://localhost:41730/rutta-r1/stream',
      includeLocalAudioPath: false,
      scope: 'mine',          // 'mine' | 'team'
      webhookOpen: false,
      customWebhookUrl: '',
      lastTestOk: false
    },

    // Dispatch Filter & Custom Rule Composer
    dispatchFilter: 'all',    // 'all' | 'ai' | 'docs' | 'sales' | 'chat'
    customRuleOpen: false,
    customRuleInput: '',
    customRuleDraft: null,
    customRules: [],

    // Team Workspace Roster (for Settings -> Team)
    members: [
      {
        id: 'maya',
        name: 'Maya Lin',
        email: 'maya@northstar.co',
        initials: 'ML',
        avatar: 'assets/persona-designer-720.webp',
        color: '#2A6B54',
        isAdmin: true,
        role: { zh: '联合创始人', en: 'Co-founder' },
        status: 'enrolled',
        micLabel: { zh: '银色 R1（设计原型）', en: 'Silver R1 (Prototype)' },
        scope: 'team'
      },
      {
        id: 'leo',
        name: 'Leo Park',
        email: 'leo@northstar.co',
        initials: 'LP',
        avatar: null,
        color: '#172121',
        isAdmin: false,
        role: { zh: '产品设计', en: 'Product' },
        status: 'enrolled',
        micLabel: { zh: 'Mac 本机麦 / 星光色 R1', en: 'Mac Mic / Starlight R1' },
        scope: 'team'
      },
      {
        id: 'sam',
        name: 'Sam Rivera',
        email: 'sam@northstar.co',
        initials: 'SR',
        avatar: 'assets/persona-researcher-720.webp',
        color: '#A15C2F',
        isAdmin: false,
        role: { zh: '增长与销售', en: 'GTM & Sales' },
        status: 'enrolled',
        micLabel: { zh: 'Mac 本机麦', en: 'Mac Built-in Mic' },
        scope: 'team'
      },
      {
        id: 'chloe',
        name: 'Chloe Wu',
        email: 'chloe@northstar.co',
        initials: 'CW',
        avatar: 'assets/persona-teacher-720.webp',
        color: '#4F5D75',
        isAdmin: false,
        role: { zh: '内容与增长（远程）', en: 'Growth (Remote)' },
        status: 'enrolled',
        micLabel: { zh: '仅声纹参与', en: 'Voiceprint Only' },
        scope: 'team'
      }
    ],

    // 4 Distinct App Dispatch Systems (Each has its own mechanism, cadence & guardrails!)
    dispatch: {
      ai: {
        protocol: 'MCP',
        clients: [
          { id: 'claude', name: 'Claude', sub: { zh: 'Projects 知识库 & 对话反查', en: 'Project Knowledge & Instant Recall' }, connected: true, mountedCount: 3 },
          { id: 'codex', name: 'Codex', sub: { zh: '编码上下文直挂（零源码上传）', en: 'Coding Context Mount (0 code uploaded)' }, connected: true, mountedCount: 2 },
          { id: 'openclaw', name: 'OpenClaw', sub: { zh: '本机 Agent 实时订阅', en: 'Local Agent Live Stream' }, connected: false, mountedCount: 0 },
          { id: 'cursor', name: 'Cursor', sub: { zh: '@rutta 评审参数引用', en: '@rutta Review Spec Reference' }, connected: true, mountedCount: 2 }
        ],
        layers: {
          decisions: true,
          rationale: true,
          localRecall: true
        }
      },
      docs: {
        protocol: 'Open API',
        cadence: 'confirm-first', // 'confirm-first' | 'auto-undo'
        apps: [
          {
            id: 'notion',
            name: 'Notion',
            connected: true,
            workspace: { zh: 'Northstar · Q4 Roadmap & Wiki', en: 'Northstar · Q4 Roadmap & Wiki' },
            modeLabel: { zh: '原位更新排期 + 追加决策理由', en: 'In-Place Row Updates + Decision Rationale' },
            guardrail: { zh: '0 重复行 · 绝不触碰个人私密页', en: '0 duplicates · Never touches private pages' },
            previewRoute: 'rt-notion-roadmap'
          },
          {
            id: 'linear',
            name: 'Linear',
            connected: true,
            workspace: { zh: 'Sprint R1 · 研发任务流', en: 'Sprint R1 · Engineering Issues' },
            modeLabel: { zh: '草稿工单 + 状态流转附实测数据', en: 'Draft Tickets + Verified Test Notes' },
            guardrail: { zh: '仅更新已授权 Team · 确认后落单', en: 'Authorized Team only · Confirms before commit' },
            previewRoute: 'rt-linear-sync'
          }
        ]
      },
      sales: {
        protocol: 'Open API',
        postCallOnly: true,
        apps: [
          {
            id: 'hubspot',
            name: 'HubSpot CRM',
            connected: true,
            roleTitle: { zh: '商机复盘备注 & 下一步', en: 'Deal Notes & Next Step' },
            lockPill: { zh: '金额字段硬锁只读', en: 'Amount Locked Read-Only' },
            sample: { zh: 'Acme Corp ($2,950 锁定) → 写入 InfoSec 真实顾虑', en: 'Acme Corp ($2,950 locked) → Logs InfoSec blocker' },
            previewRoute: 'rt-hs-note'
          },
          {
            id: 'gmail',
            name: 'Gmail',
            connected: true,
            roleTitle: { zh: '口头承诺报价草稿', en: 'Spoken-Promise Quote Drafts' },
            lockPill: { zh: '仅存草稿 · 绝不代发', en: 'Drafts Only · Never Sends' },
            sample: { zh: '收件人 sarah@acme-design.io · 准确填入早鸟价', en: 'To sarah@acme-design.io · Exact spoken pricing' },
            previewRoute: 'rt-gmail-draft'
          },
          {
            id: 'gcal',
            name: 'Google Calendar',
            connected: true,
            roleTitle: { zh: '避开冲突预占时段', en: 'Conflict-Free Slot Hold' },
            lockPill: { zh: '仅预占待确认', en: 'Tentative Hold Only' },
            sample: { zh: '避开周二 14:00 冲突 → 预占 15:00–15:30', en: 'Skips Tue 14:00 busy → Holds 15:00–15:30' },
            previewRoute: 'rt-gcal-hold'
          }
        ]
      },
      chat: {
        protocol: 'Open API / Local',
        teamChat: {
          id: 'slack',
          name: 'Slack / WhatsApp',
          connected: true,
          channel: '#product · #deals-war-room',
          whatsappConnected: false,
          guardrail: { zh: '确认后发 3 行结论 · 精准提醒缺席同事 · 绝不 @channel', en: '3-line summary after confirm · Pings absent teammate only · No @channel' },
          previewRoute: 'rt-slack-product'
        },
        localVault: {
          id: 'apple',
          name: 'Apple Notes & Reminders',
          connected: true,
          guardrail: { zh: '0 ms 纯本机直写 · 零云端 · 团队与管理员不可见', en: '0 ms local Mac write · Zero cloud · Invisible to team & admins' },
          previewRoute: 'rt-apple-rem'
        }
      }
    },

    // Live Mounted Context Items (Shown in Agent Hub & synced with Today!)
    agentContextItems: [
      {
        id: 'ctx-acme',
        momentId: 'mom-acme-debrief',
        mounted: true,
        scope: 'team',
        time: '15:04',
        title: { zh: 'Acme 试点方案定调：放弃年度锁单，先打本机安全白皮书', en: 'Acme Pilot Strategy: Drop annual lock-in, lead with local-Mac security' },
        decision: { zh: '今晚发本地音频安全白皮书，周四 15 分钟演示物理断电开关，主推 3 个月早鸟试点。', en: 'Send local-audio security whitepaper tonight, demo physical switch Thursday (15m), pitch 3-month pilot.' },
        rejected: { zh: '否决「降价推年度合同」——客户真卡点是 IT 怕录音上云，不是 $79 单价。', en: 'Rejected discounting annual contract — CTO’s real blocker is InfoSec cloud ban, not $79 pricing.' },
        tokens: 460
      },
      {
        id: 'ctx-roadmap',
        momentId: 'mom-roadmap-pivot',
        mounted: true,
        scope: 'team',
        time: '14:20',
        title: { zh: '独立 Mac 软件 1 月先跑 + Q4 固件上线顺延至 12 月 10 日', en: 'Standalone Mac App Jan Trial + Firmware Launch Shifted to Dec 10' },
        decision: { zh: '1 月先放免费独立 Mac 软件试用（本机麦可用），R1 硬件继续打磨 32mm 物理开关；固件压测顺延一周到 Dec 10。', en: 'Open free standalone Mac app trial in Jan (works with built-in mic) while R1 32mm hardware finishes tooling; move firmware to Dec 10.' },
        rejected: { zh: '否决「等硬件量产再让用户试软件」以及「做成重型会议纪要后台」。', en: 'Rejected waiting for hardware mass-production and rejected building another heavy meeting-notes dashboard.' },
        tokens: 520
      },
      {
        id: 'ctx-acoustics',
        momentId: 'mom-acoustics',
        mounted: true,
        scope: 'team',
        time: '11:15',
        title: { zh: '双孔键盘声抑噪门禁锁定 0.86（零误触发）', en: 'Dual-Mic Keyboard Gate Locked at 0.86 (0% False Triggers)' },
        decision: { zh: 'v1.4.2 声学门禁固定 0.86，未加入访客声音在 Mac 内存毫秒级丢弃不离本机。', en: 'Lock acoustic gate at 0.86 in v1.4.2; unregistered visitor speech stays in Mac RAM and never leaves device.' },
        rejected: { zh: '否决 0.78 灵敏度档——两位访客路过工位时会导致误亮灯。', en: 'Rejected 0.78 sensitivity — passing visitors triggered false LED flickers.' },
        tokens: 390
      }
    ],

    // Today's Chronological Desk Moments (Daily Log First -> Tailored Confirmable Drafts!)
    moments: [
      {
        id: 'mom-acme-debrief',
        time: '15:04',
        duration: '0:42',
        durationSec: 42,
        visibility: 'draft', // 'draft' | 'private'
        sceneTag: { zh: '挂断 Zoom 后 40s 桌边复盘 · 绝不录电话客户', en: '40s Post-Zoom Desk Debrief · Never recorded remote caller' },
        title: { zh: 'Acme 试点真正卡点：InfoSec 禁止云端录音', en: 'Acme Real Blocker: InfoSec Bans Cloud Audio' },
        participants: ['sam', 'maya', 'leo'],
        decision: {
          zh: '不推年度合同，改为今晚发「原声留本机 Mac + 物理开关」安全白皮书，主推 10 台 3 个月早鸟试点，并约下周二 15:00 技术演示。',
          en: 'Drop the annual pitch. Send the local-Mac security whitepaper tonight, quote 10 units for a 3-month early-access pilot, and hold Tuesday 15:00 for a 15m tech walkthrough.'
        },
        rejectedReason: {
          zh: '否决直接给年度折扣——Sam 发现电话里 CTO 没直说，真正顾虑不是 $79 单价，而是 IT 安全部严禁会议录音上传第三方云端。',
          en: 'Ruled out offering an annual discount — Sam spotted on the call that price isn’t the blocker; InfoSec prohibits uploading raw office audio to third-party clouds.'
        },
        visitorNote: {
          zh: '检测到未注册访客插话（18 秒）· 已严格留在你本机 Mac，未上传整理、不进入任何团队草稿',
          en: 'Unenrolled visitor speech detected (18s) · Kept strictly on your Mac — never uploaded or included in team drafts'
        },
        transcript: [
          { ts: '00:06', speakerId: 'sam', zh: '刚才 Zoom 挂了，他们嘴上说再内部评估，但你看 CTO 表情了吗？他根本不是嫌 $79 贵，是 IT 怕录音全传云端。', en: 'Zoom just ended — they said “internal review”, but did you see the CTO’s face? It’s not $79/unit, InfoSec hates cloud audio uploads.' },
          { ts: '00:21', speakerId: 'maya', zh: '抓得太准了。别推年度锁单了，今晚直接把原声留 Mac 本机加物理断电开关的白皮书发给 Sarah，先拿 10 台 3 个月试点。', en: 'Huge catch. Drop the annual lock-in — email Sarah our local-Mac audio + physical switch whitepaper tonight and pitch a 10-unit, 3-month pilot.' },
          { ts: '00:34', speakerId: 'leo', zh: '好，我今晚写邮件把 10 台 $79 加前三个月 $7.20/人发给 Sarah，顺手约下周二下午三点拉 Alex 演示 15 分钟。', en: 'On it — I’ll send Sarah the 10× $79 + $7.20/member/mo quote tonight and hold Tuesday 3 PM with Alex for a 15m demo.' }
        ],
        drafts: [
          {
            id: 'dr-acme-hs',
            appId: 'hubspot',
            archetype: 'sales-crm',
            status: 'pending', // 'pending' | 'sent' | 'dismissed'
            eyebrow: { zh: 'HUBSPOT CRM · 商机复盘', en: 'HUBSPOT CRM · DEAL DEBRIEF' },
            guardrail: { zh: '金额 $2,950 硬锁只读', en: 'Amount $2,950 Locked' },
            target: { zh: 'Deals / Acme Corp (10× R1)', en: 'Deals / Acme Corp (10× R1)' },
            headline: { zh: '写入真实卡点与下一步推进', en: 'Log InfoSec blocker & refresh Next Step' },
            fields: [
              { k: { zh: 'Deal Note', en: 'Deal Note' }, v: { zh: '真实卡点非价格，IT InfoSec 要求原始音频留 Mac 本机；改推 3 个月早鸟试点。', en: 'Real blocker is InfoSec cloud-audio ban (not price); pivoting to 3-month local-Mac pilot.' } },
              { k: { zh: 'Next Step', en: 'Next Step' }, v: { zh: '今晚发安全白皮书，预约周二 15:00 15m 演示', en: 'Send security whitepaper tonight; book Tue 15:00 15m demo' } }
            ],
            cta: { zh: '确认写入 HubSpot', en: 'Update HubSpot Deal' },
            sentLabel: { zh: '已写入 Acme Corp 商机', en: 'Updated Acme Corp Deal' },
            previewRoute: 'rt-hs-note'
          },
          {
            id: 'dr-acme-gmail',
            appId: 'gmail',
            archetype: 'sales-mail',
            status: 'pending',
            eyebrow: { zh: 'GMAIL · 报价跟进草稿', en: 'GMAIL · QUOTE FOLLOW-UP' },
            guardrail: { zh: '仅存草稿箱 · 绝不自动发信', en: 'Drafts Only · Never Auto-Sends' },
            target: { zh: 'To: Sarah Chen <sarah@acme-design.io>', en: 'To: Sarah Chen <sarah@acme-design.io>' },
            headline: { zh: 'Updated Rutta Bar Early-Access Pilot & Security Spec', en: 'Updated Rutta Bar Early-Access Pilot & Security Spec' },
            fields: [
              { k: { zh: '正文摘要', en: 'Draft Body' }, v: { zh: '附上本地音频安全说明 + 10 台试点口径（$79/台 + 首 3 月 $7.20/人，0 预付），等你核对后亲手点发送。', en: 'Includes local-Mac audio security spec + 10-unit pilot terms ($79/unit + $7.20/member/mo for 3 mo, $0 upfront). Waits in Drafts for your send click.' } }
            ],
            cta: { zh: '存入 Gmail 草稿箱', en: 'Save to Gmail Drafts' },
            sentLabel: { zh: '已停在 Gmail 草稿箱', en: 'Saved in Gmail Drafts' },
            previewRoute: 'rt-gmail-draft'
          },
          {
            id: 'dr-acme-gcal',
            appId: 'gcal',
            archetype: 'sales-cal',
            status: 'pending',
            eyebrow: { zh: 'GOOGLE CALENDAR · 智能避冲突', en: 'GOOGLE CALENDAR · TENTATIVE HOLD' },
            guardrail: { zh: '仅预占 · 等你发邀请', en: 'Tentative Hold Only' },
            target: { zh: '周二 Dec 29 · 15:00 – 15:30', en: 'Tue Dec 29 · 15:00 – 15:30' },
            headline: { zh: 'Acme 本地部署与物理开关 15m 演示', en: 'Acme Local Setup & Privacy Demo (15m)' },
            fields: [
              { k: { zh: '冲突检测', en: 'Conflict Check' }, v: { zh: '已自动避开 14:00 Product Weekly · 预填嘉宾 Sarah, Alex, Leo', en: 'Avoided 14:00 Product Weekly · Guests: Sarah, Alex, Leo' } }
            ],
            cta: { zh: '预占此时段', en: 'Place Calendar Hold' },
            sentLabel: { zh: '已预占周二 15:00', en: 'Held Tue 15:00' },
            previewRoute: 'rt-gcal-hold'
          }
        ]
      },
      {
        id: 'mom-roadmap-pivot',
        time: '14:20',
        duration: '2:15',
        durationSec: 135,
        visibility: 'draft',
        sceneTag: { zh: '工位旁 2 分钟对齐 · 声纹自动分人', en: '2m Desk Alignment · Voiceprint Attributed' },
        title: { zh: '独立 Mac 软件 1 月先试 + 固件上线改至 12/10', en: 'Jan Mac App Trial + Firmware Launch → Dec 10' },
        participants: ['maya', 'leo'],
        decision: {
          zh: '1 月先向小团队开放免费独立 Mac 软件试用（无需硬件，用本机麦即可跑通 Agent 与分发）；固件小批压测顺延一周到 Dec 10，同步告诉远程的 Chloe。',
          en: 'Launch the free standalone Mac app trial in January (built-in mic ready, no hardware required) while R1 hardware finishes design; shift firmware launch from Dec 3 to Dec 10 and notify remote teammate Chloe.'
        },
        rejectedReason: {
          zh: '否决「做成重型会议纪要后台」和「等硬件出货才测分发」——客户已明确只想把声音直接接进正在用的 Agent 和 App。',
          en: 'Rejected building another heavy meeting-notes inbox and rejected waiting for hardware production — early users explicitly want voice routed into the apps and agents they already use.'
        },
        visitorNote: {
          zh: '检测到未注册访客经过（9 秒）· 未离开你本机 Mac，已自动切为仅个人上下文',
          en: 'Unenrolled visitor voice detected (9s) · Stayed on your Mac — team drafts paused until cleared'
        },
        transcript: [
          { ts: '00:14', speakerId: 'leo', zh: 'Cezary 回信说得太透了：他只要合盖时能用语音配 Agent，而且希望直接接进自己本来在用的 App，不要多学一套后台。', en: 'Cezary’s reply nailed it: he wants voice for agents in clamshell mode and wants it to plug straight into the apps he already uses — no new dashboard.' },
          { ts: '00:52', speakerId: 'maya', zh: '对，1 月先放独立 Mac 软件免费试用，把 Agent 上下文和差异化 App 分发打磨到像 Ambi 一样简洁高雅。另外固件压测稳一点，上线日从 12 月 3 号挪到 10 号。', en: 'Exactly — open the standalone Mac app trial in Jan and make Agent context + app dispatch feel calm and effortless. Also let’s push firmware launch from Dec 3 to Dec 10.' },
          { ts: '01:48', speakerId: 'leo', zh: '行，直接改 Notion 原排期行别建重复任务，顺手在 #product 同步一下远程的 Chloe，免得她按旧日期发帖。', en: 'Got it — update the existing Notion Roadmap row in place and post a 3-line note in #product so Chloe doesn’t ship launch copy early.' }
        ],
        drafts: [
          {
            id: 'dr-road-claude',
            appId: 'claude',
            archetype: 'ai-mcp',
            status: 'sent',
            eyebrow: { zh: 'MCP · 实时上下文挂载', en: 'MCP · LIVE CONTEXT MOUNT' },
            guardrail: { zh: '跨 Claude / Codex / 新模型复用', en: 'Shared across Claude / Codex / New Models' },
            target: { zh: 'R1 Product Core · 决定 + 否决理由', en: 'R1 Product Core · Decision + Rationale' },
            headline: { zh: '已挂载至本机 Agent 上下文，切模型零搬运', en: 'Mounted to local Agent context — zero re-typing' },
            fields: [
              { k: { zh: '挂载内容', en: 'Mounted' }, v: { zh: '1 月独立 Mac 软件先试 + 为什么不做重型后台 + 固件顺延原因', en: 'Jan standalone Mac app trial + why we rejected heavy dashboard + Dec 10 shift' } }
            ],
            cta: { zh: '挂载到 AI 上下文', en: 'Mount to AI Context' },
            sentLabel: { zh: '已挂载 · Claude / Codex 随时可读', en: 'Mounted · Live in Claude & Codex' },
            previewRoute: 'rt-claude-project'
          },
          {
            id: 'dr-road-notion',
            appId: 'notion',
            archetype: 'docs-diff',
            status: 'pending',
            eyebrow: { zh: 'NOTION · 原位更新（0 重复行）', en: 'NOTION · IN-PLACE UPDATE (0 DUPLICATES)' },
            guardrail: { zh: '仅更新授权库 · 附决策理由', en: 'Authorized DB only · Appends Rationale' },
            target: { zh: 'Q4 Roadmap → R1 Firmware Launch', en: 'Q4 Roadmap → R1 Firmware Launch' },
            headline: { zh: '原地改期并把原因追加进 Wiki', en: 'Update target date in place & log rationale in Wiki' },
            diffBefore: 'Dec 3',
            diffAfter: 'Dec 10',
            fields: [
              { k: { zh: 'Wiki 理由', en: 'Wiki Note' }, v: { zh: '预留硬件小批压测缓冲；1 月先推独立 Mac 软件试用。', en: 'Extra pilot hardware buffer; standalone Mac app opens in Jan.' } }
            ],
            cta: { zh: '确认更新 Notion', en: 'Commit to Notion' },
            sentLabel: { zh: '已原地更新 Notion 排期表', en: 'Updated Notion Roadmap' },
            previewRoute: 'rt-notion-roadmap'
          },
          {
            id: 'dr-road-slack',
            appId: 'slack',
            archetype: 'chat-brief',
            status: 'pending',
            eyebrow: { zh: 'SLACK · 3 行共识同步', en: 'SLACK · 3-LINE CONSENSUS BRIEF' },
            guardrail: { zh: '不 @channel · 仅提醒缺席同事', en: 'No @channel · Pings absent only' },
            target: { zh: '#product · 提醒 @Chloe Wu (Remote)', en: '#product · Notify @Chloe Wu (Remote)' },
            headline: { zh: '说一遍就够，远程同事当天秒知改期', en: 'Say it once — keep remote teammates in sync' },
            lines: [
              { zh: '变动：R1 固件上线日 Dec 3 → Dec 10（等小批压测）', en: 'Change: R1 firmware launch shifted Dec 3 → Dec 10 (pilot QA)' },
              { zh: '先上：1 月先开免费独立 Mac 软件试用（本机麦可用）', en: 'Next: Free standalone Mac app trial opens in January' },
              { zh: '关联：@Chloe 发布推文排期同步后移一周', en: 'Heads-up: @Chloe launch copy shifts by one week' }
            ],
            cta: { zh: '确认发到 #product', en: 'Post to #product' },
            sentLabel: { zh: '已同步至 #product', en: 'Posted to #product' },
            previewRoute: 'rt-slack-product'
          }
        ]
      },
      {
        id: 'mom-acoustics',
        time: '11:15',
        duration: '1:28',
        durationSec: 88,
        visibility: 'draft',
        sceneTag: { zh: '研发桌边评审 · 90 秒', en: 'Engineering Desk Review · 90s' },
        title: { zh: '声学门禁调至 0.86，键盘误触发归零', en: 'Acoustic Gate Set to 0.86 — 0% False Triggers' },
        participants: ['leo', 'sam'],
        decision: {
          zh: '锁定 0.86 阈值合入 v1.4.2，Linear R1-108 标记完成，参数同步给 Codex / Cursor 供下一版固件直接引用。',
          en: 'Lock 0.86 threshold in v1.4.2, close Linear R1-108, and mount verified params to Codex & Cursor for the next firmware branch.'
        },
        rejectedReason: {
          zh: '放弃 0.78 灵敏度配置——两位访客路过工位时会导致误触发亮灯。',
          en: 'Dropped 0.78 sensitivity — passing visitors triggered false LED wake-ups.'
        },
        visitorNote: {
          zh: '未注册声音在本机内存中毫秒级过滤，零外发',
          en: 'Unenrolled audio discarded in local Mac RAM in milliseconds'
        },
        transcript: [
          { ts: '00:18', speakerId: 'sam', zh: '昨天 0.78 档有两位访客路过工位闪了一下灯，调到 0.86 后挂了一整天键盘敲再响也没误触发。', en: 'At 0.78 two passing visitors flickered the LED; at 0.86 it stayed silent all day even next to mechanical keyboards.' },
          { ts: '00:56', speakerId: 'leo', zh: '那就锁定 0.86 合进 v1.4.2，Linear R1-108 直接结单，参数挂给 Codex 写下一版脚本时直接读。', en: 'Locked 0.86 for v1.4.2 — let’s close Linear R1-108 and keep the spec mounted in Codex.' }
        ],
        drafts: [
          {
            id: 'dr-aco-codex',
            appId: 'codex',
            archetype: 'ai-mcp',
            status: 'sent',
            eyebrow: { zh: 'MCP · 研发参数直挂 CODEX & CURSOR', en: 'MCP · MOUNTED TO CODEX & CURSOR' },
            guardrail: { zh: '零源码上传 · 本机 12 ms 读取', en: 'Zero source uploaded · 12 ms local' },
            target: { zh: '@rutta · Acoustic Gate Spec v1.4.2', en: '@rutta · Acoustic Gate Spec v1.4.2' },
            headline: { zh: 'DUAL_MIC_BASELINE_MM = 15.7 · GATE = 0.86', en: 'DUAL_MIC_BASELINE_MM = 15.7 · GATE = 0.86' },
            fields: [
              { k: { zh: '调用方式', en: 'Usage' }, v: { zh: '在 Codex / Cursor 里直接引用刚定下的阈值与压测结论。', en: 'Reference agreed threshold and test notes straight inside Codex or Cursor.' } }
            ],
            cta: { zh: '挂载到 Codex', en: 'Mount to Codex' },
            sentLabel: { zh: '已挂载 · Codex / Cursor 可读', en: 'Mounted · Live in Codex & Cursor' },
            previewRoute: 'rt-cursor-mcp'
          },
          {
            id: 'dr-aco-linear',
            appId: 'linear',
            archetype: 'docs-diff',
            status: 'sent',
            eyebrow: { zh: 'LINEAR · 工单状态同步', en: 'LINEAR · ISSUE TRANSITION' },
            guardrail: { zh: '仅更新授权 Sprint R1', en: 'Authorized Sprint R1 only' },
            target: { zh: 'Sprint R1 / R1-108', en: 'Sprint R1 / R1-108' },
            headline: { zh: '双孔键盘声抑制阈值调优', en: 'Tune dual-mic keyboard gate threshold' },
            diffBefore: 'In Progress',
            diffAfter: 'Done',
            fields: [
              { k: { zh: '实测附注', en: 'Verification' }, v: { zh: '0.86 阈值连续 24h 零误触发，已弃用 0.78。', en: '0.86 passed 24h soak with 0% false triggers; 0.78 retired.' } }
            ],
            cta: { zh: '更新 Linear R1-108', en: 'Update Linear R1-108' },
            sentLabel: { zh: '已结单 Linear R1-108', en: 'Closed Linear R1-108' },
            previewRoute: 'rt-linear-sync'
          }
        ]
      },
      {
        id: 'mom-solo-spark',
        time: '09:42',
        duration: '0:18',
        durationSec: 18,
        visibility: 'private',
        sceneTag: { zh: '独处随口想法 · 100% 仅存本机', en: 'Solo Thought · 100% Private on Mac' },
        title: { zh: '下午 5 点前续费域名 + 弱网退避优化想法', en: 'Renew rutta.io before 5 PM + 15s Retry Idea' },
        participants: ['leo'],
        decision: {
          zh: '纯个人待办与技术灵感，已 0 ms 本地直写 macOS 提醒与备忘录，未离开 Mac、团队和管理员完全不可见。',
          en: 'Personal reminder and technical spark routed locally in 0 ms to macOS Reminders & Apple Notes — never uploaded, invisible to team and admins.'
        },
        rejectedReason: null,
        visitorNote: null,
        transcript: [
          { ts: '00:04', speakerId: 'leo', zh: '提醒我今天下午五点前把 rutta.io 测试域名续费了；另外弱网重传退避改 15 秒应该能再省 20% 功耗，先记进灵感箱。', en: 'Remind me before 5 PM today to renew the rutta.io dev domain; also note that bumping weak-network retry backoff to 15s should save ~20% standby power.' }
        ],
        drafts: [
          {
            id: 'dr-solo-apple',
            appId: 'apple',
            archetype: 'local-private',
            status: 'sent',
            eyebrow: { zh: 'APPLE NOTES & REMINDERS · 0 MS 纯本机', en: 'APPLE NOTES & REMINDERS · 0 MS LOCAL' },
            guardrail: { zh: '零云端 · 仅自己可见', en: 'Zero Cloud · Private to You' },
            target: { zh: 'Reminders (今天 17:00) + Notes (24h 灵感箱)', en: 'Reminders (Today 17:00) + Notes (24h Inbox)' },
            headline: { zh: '已拆分写入本机定时提醒与私密备忘录', en: 'Split locally into Timed Reminder & Private Note' },
            fields: [
              { k: { zh: 'Reminders', en: 'Reminders' }, v: { zh: '续费 rutta.io 域名 · 今天 17:00', en: 'Renew rutta.io domain · Today 17:00' } },
              { k: { zh: 'Notes', en: 'Notes' }, v: { zh: '弱网重传退避 15 秒省电构想', en: '15s retry backoff standby power idea' } }
            ],
            cta: { zh: '已本地归档', en: 'Saved Locally' },
            sentLabel: { zh: '已纯本机归档 · 0 云端', en: 'Archived Locally · 0 Cloud' },
            previewRoute: 'rt-apple-rem'
          }
        ]
      }
    ],

    // Privacy By Design Commitments (Matches bar.rutta.io Section 03)
    privacyRules: [
      {
        id: 'p-local',
        badge: { zh: 'Mac 软件', en: 'Mac App' },
        title: { zh: '原始音频始终留在你的 Mac，绝不用于训练模型', en: 'Raw audio stays on your Mac. Never trains AI.' },
        desc: { zh: '语音检测、声纹比对与转写均在本机完成；仅已加入成员的文字进入整理与分发流程。', en: 'Voice detection, speaker matching, and transcription run on your Mac. Only enrolled teammates’ text is organized for dispatch.' }
      },
      {
        id: 'p-visitor',
        badge: { zh: 'Mac 软件', en: 'Mac App' },
        title: { zh: '未加入的访客声音绝不离开这台 Mac', en: 'Voices that haven’t joined never leave this Mac.' },
        desc: { zh: '只识别主动录入声纹的团队成员；客户、路人或邻桌对话自动留在本机不外发。', en: 'Explicit opt-in enrollment only. Unregistered visitors and ambient office chatter never leave your device.' }
      },
      {
        id: 'p-daily',
        badge: { zh: '分发护栏', en: 'Dispatch' },
        title: { zh: '先入个人今日草稿，确认后才进团队工具', en: 'Daily log first — nothing reaches team tools unconfirmed.' },
        desc: { zh: '所有记录默认归本人私密可见，管理者永远听不到原声，也看不到未分享草稿；随时可一键转私密或删除。', en: 'Every note lands privately in your own Today draft first. Managers never hear raw audio or see unshared drafts.' }
      },
      {
        id: 'p-hw',
        badge: { zh: 'R1 可选硬件', en: 'R1 Hardware' },
        title: { zh: '橙色即断电 · 全桌可见状态灯与合盖可用', en: 'Orange means off — visible room consent & clamshell mic.' },
        desc: { zh: '选配 32mm USB-C Rutta Bar R1 后，机械开关直接断开麦电路，合盖外接显示器时也能持续配合 Agent 工作。', en: 'Add the optional 32 mm USB-C R1 for a true hardware mic disconnect switch and uninterrupted clamshell-mode capture.' }
      }
    ]
  };
};
