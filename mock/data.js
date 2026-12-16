/* 演示数据层：所有业务数字、文案集中在这里，页面只负责渲染。 */
window.MOCK = {
  date: '2026-12-16',
  product: 'yidun-cli-int',

  /* ================= 版本管理 ================= */
  versions: {
    flow: [
      { key: 'commit',   title: 'GitHub 提交',     desc: '技术人员提交版本' },
      { key: 'create',   title: '生成版本记录',    desc: '默认未上架' },
      { key: 'parse',    title: '解析版本信息',    desc: '版本号、能力清单、平台、下载地址、SHA256' },
      { key: 'publish',  title: '管理员上架',      desc: '核对无误后上架' },
      { key: 'upgrade',  title: 'CLI 检测升级',    desc: '内部用户可检测、下载与升级' }
    ],
    list: [
      { id: 'v0.3.3', version: '0.3.3', status: '未上架', commit: 'a41f2c9', author: '李承', time: '2026-12-16 10:18', publishedAt: '',
        caps: 13, platforms: 'macOS / Linux / Windows', size: '18.6 MB', skill: 'irisk-risk-report ≥ 1.5.0',
        sha: '9f3c2a7e51b84d0c6a1e2f7b9c4d8e0a1b2c3d4e5f60718293a4b5c6d7e8f9a0b',
        url: 'https://dl.internal.netease.com/yidun-cli-int/0.3.3/yidun-cli-int_0.3.3_darwin_arm64.tar.gz',
        notes: '### 新增\n- 后台过检数据查询新增「团伙关联」字段\n- 导出任务支持按业务线拆分文件\n\n### 优化\n- 报告生成耗时缩短约 30%\n- doctor 增加凭证剩余有效期检查\n\n### 修复\n- 修复 Windows 下升级后 PATH 未刷新的问题',
        capabilities: [
          { name: 'login',  op: 'login',                 desc: '通过运营后台账号登录',               perm: '无需数据权限' },
          { name: 'whoami', op: 'whoami',                desc: '查看当前账号、凭证有效期与数据权限摘要', perm: '无需数据权限' },
          { name: 'doctor', op: 'doctor',                desc: '环境自检与修复建议',                 perm: '无需数据权限' },
          { name: '能力发现', op: 'capability list',      desc: '列出当前版本可用能力',               perm: '无需数据权限' },
          { name: 'Skill 注入', op: 'skill install',      desc: '向 Agent 注入 irisk-risk-report Skill', perm: '无需数据权限' },
          { name: '过检数据查询', op: 'risk data query',  desc: '按预定义模板查询后台 ES 过检数据',     perm: '智能风控 · 数据查询' },
          { name: '异步导出', op: 'risk data export',     desc: '大数据量导出为任务，异步产出文件',     perm: '智能风控 · 数据导出' },
          { name: '标准风险报告', op: 'risk report',      desc: '生成 Markdown、图表、统计 JSON 与团伙摘要 CSV', perm: '智能风控 · 数据查询 + 报告' },
          { name: '任务状态', op: 'task status',          desc: '查询导出与报告任务状态并下载产物',     perm: '跟随原任务权限' },
          { name: '环境配置', op: 'config init',          desc: '选择测试或生产环境、超时时间',         perm: '无需数据权限' },
          { name: '升级', op: 'update',                   desc: '检测已上架版本、校验 SHA256 并升级',   perm: '无需数据权限' },
          { name: '回滚', op: 'update --rollback',        desc: '恢复到上一版本',                     perm: '无需数据权限' },
          { name: '退出登录', op: 'logout',               desc: '清除本地凭证',                       perm: '无需数据权限' }
        ] },
      { id: 'v0.3.3-rc1', version: '0.3.3-rc1', status: '信息不完整', commit: 'be72d10', author: '李承', time: '2026-12-15 11:02', publishedAt: '',
        caps: null, platforms: '—', size: '—', skill: '—', sha: '—',
        url: 'https://dl.internal.netease.com/yidun-cli-int/0.3.3-rc1/',
        notes: '### 说明\n- 提交信息中缺少版本号与产物校验值，程序无法补全版本信息\n- 该记录禁止上架，需技术人员补充提交信息后重新提交',
        capabilities: [], parseError: '未能从提交信息中解析出版本号与 SHA256，能力清单为空。' },
      { id: 'v0.3.2', version: '0.3.2', status: '已上架', commit: 'c08e6b3', author: '王思远', time: '2026-12-12 14:50', publishedAt: '2026-12-12 15:20',
        caps: 11, platforms: 'macOS / Linux / Windows', size: '17.9 MB', skill: 'irisk-risk-report ≥ 1.4.0',
        sha: '2b7d9e4f1a6c3d8e5f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e',
        url: 'https://dl.internal.netease.com/yidun-cli-int/0.3.2/yidun-cli-int_0.3.2_darwin_arm64.tar.gz',
        notes: '### 新增\n- 标准风险报告新增团伙摘要 CSV\n- 支持后台 ES 过检数据的异步导出\n\n### 优化\n- 能力目录改为按需拉取，启动更快',
        capabilities: [] },
      { id: 'v0.3.1', version: '0.3.1', status: '已上架', commit: 'f19a3c7', author: '王思远', time: '2026-12-05 16:32', publishedAt: '2026-12-05 17:10',
        caps: 9, platforms: 'macOS / Linux / Windows', size: '17.2 MB', skill: 'irisk-risk-report ≥ 1.3.0',
        sha: '7c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e',
        url: 'https://dl.internal.netease.com/yidun-cli-int/0.3.1/yidun-cli-int_0.3.1_darwin_arm64.tar.gz',
        notes: '### 新增\n- 登录凭证支持操作系统安全存储\n\n### 修复\n- 修复登录超时提示不生效的问题',
        capabilities: [] },
      { id: 'v0.3.0', version: '0.3.0', status: '已下架', commit: 'd2b4f60', author: '李承', time: '2026-11-28 10:05', publishedAt: '2026-11-28 10:40',
        caps: 8, platforms: 'macOS / Linux', size: '16.8 MB', skill: 'irisk-risk-report ≥ 1.2.0',
        sha: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
        url: 'https://dl.internal.netease.com/yidun-cli-int/0.3.0/yidun-cli-int_0.3.0_darwin_arm64.tar.gz',
        notes: '### 下架原因\n- Windows 平台产物缺失，已由 v0.3.1 替代',
        capabilities: [] },
      { id: 'v0.2.9', version: '0.2.9', status: '已上架', commit: '9e8d7c6', author: '王思远', time: '2026-11-20 09:48', publishedAt: '2026-11-20 10:12',
        caps: 7, platforms: 'macOS / Linux', size: '16.1 MB', skill: 'irisk-risk-report ≥ 1.1.0',
        sha: '0f1e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c4b5a69788796a5b4c3d2e1f0',
        url: 'https://dl.internal.netease.com/yidun-cli-int/0.2.9/yidun-cli-int_0.2.9_darwin_arm64.tar.gz',
        notes: '### 首个内部版本\n- 支持运营后台账号登录、能力发现、Skill 注入与过检数据查询',
        capabilities: [] }
    ],
    commitForm: {
      version: '0.3.4',
      message: 'feat: 新增按业务线筛选的报告模板；修复 Linux arm64 启动告警',
      sample: 'feat(cli): 0.3.4 新增按业务线筛选的报告模板\n\n- risk report 支持 --business 参数\n- 修复 Linux arm64 启动告警\n- 更新 Skill 兼容矩阵至 1.6.0'
    }
  },

  /* ================= 认证登录 ================= */
  auth: {
    summary: '运营后台账号体系 · 认证有效期 90 天',
    scenarios: [
      { key: 'agent',    label: 'Agent 调用 CLI',   pre: ['(Agent) 正在调用 Skill：irisk-risk-report', '(Agent) 需要登录态，执行登录命令'] },
      { key: 'terminal', label: '终端安装 CLI',     pre: ['$ curl -fsSL https://dl.internal.netease.com/yidun-cli-int/install.sh | sh', '  ✓ yidun-cli-int 0.3.2 已安装（/usr/local/bin）', '$ yidun-cli-int doctor', '  ✓ 配置 · ✗ 登录状态：未登录'] }
    ],
    loginStates: [
      { key: 'logged',  label: '已登录运营后台' },
      { key: 'unlogin', label: '未登录运营后台' },
      { key: 'badstate', label: 'state 校验失败' }
    ],
    port: 52341,
    state: 'k9F2xQ7mLp3Zr8Tw',
    app: 'yidun-cli-int',
    loginUrl: 'https://union-admin.nis.netease.com/cli-auth.html',
    account: { name: '张一舟', email: 'zhangyizhou@corp.netease.com', org: '智能风控 · 运营组', scope: '智能风控 · 全部业务线' },
    expire: { days: 90, date: '2027-03-16', remain: 90 },
    terminal: {
      start: ['$ yidun-cli-int login'],
      wait: ['→ 本地回调服务已启动：http://127.0.0.1:{port}/callback', '→ 已打开浏览器完成登录，等待回调中（最长 3 分钟）'],
      ok: ['✓ 登录成功：{name}（{email}）', '  组织：{org}', '  数据权限：{scope}（跟随运营后台账号）', '  凭证有效期至 {date}（共 {days} 天），到期后需重新登录'],
      fail: ['✗ 登录失败：state 校验失败，请重新发起登录', '  回调中的 state 与本次登录不一致，结果已丢弃'],
      after: ['$ yidun-cli-int whoami', '  账号：{name} · 组织：{org}', '  凭证有效期至 {date}（剩余 {remain} 天）', '  数据权限：{scope}']
    },
    browser: {
      loading: '正在读取运营后台登录态…',
      unloginTitle: '网易易盾 · 运营后台登录',
      unloginDesc: '登录后将自动返回 CLI 登录页，无需再次确认',
      okTitle: '登录完成，可关闭本页',
      okDesc: '本页面将在 1.5 秒后自动关闭；未关闭时可直接关闭窗口。',
      badTitle: 'state 校验失败，请重新发起登录',
      badDesc: '回调参数与本次登录不匹配，凭证未被保存。请回到终端重新执行登录命令。'
    },
    steps: [
      { t: 'CLI 启动本地回调服务并生成一次性 state', d: '仅监听 127.0.0.1 临时端口；state 为 16–64 位随机串，只使用一次' },
      { t: '浏览器打开运营后台 CLI 登录页', d: '地址携带 port、state 与 app，由 CLI 自动打开' },
      { t: '运营后台校验登录态', d: '已登录：读取同源登录态；未登录：先跳转运营后台登录页完成登录后回跳' },
      { t: '登录页通过表单 POST 回传 token、state 与 app', d: '凭证不出现在 URL、浏览器历史与网关访问日志中' },
      { t: 'CLI 校验 state 一致并保存凭证', d: '保存到操作系统安全存储或 0600 本地文件；不打印、不写日志' },
      { t: '浏览器展示「登录完成，可关闭本页」', d: '回调页响应带 Cache-Control: no-store，并尝试自动关闭' },
      { t: '后续调用以 Bearer 携带凭证', d: '经 ShenYu 网关校验身份；凭证默认有效期 90 天，超期需重新登录' }
    ],
    rules: [
      ['认证方式', '易盾运营后台账号体系（OIDC 登录，签发 JWT）'],
      ['授权确认', '不设独立授权确认页，登录页读取登录态后直接回传'],
      ['认证有效期', '登录成功起默认 90 天，有效期内无需重复登录'],
      ['到期提醒', '剩余不足 7 天时在命令执行后提示重新登录'],
      ['超期处理', '网关返回 401，CLI 提示「登录已过期，请重新登录」'],
      ['数据权限', '跟随账号在运营后台的数据权限，每次请求实时校验'],
      ['等待超时', '3 分钟内未收到回调时提示检查浏览器或重新发起'],
      ['适用环境', '浏览器与 CLI 需在同一台机器；不适用于 CI 与服务账号']
    ]
  }
};
