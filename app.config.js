/* 框架配置层：产品信息 / 用户 / 菜单 / 通知 / 原型演示栏。改这里即可换一套产品，不动框架代码。 */
window.APP = {
  storageKey: 'yidun.cli-int.proto',
  product: {
    name: '易盾运营后台',
    short: 'YIDUN ADMIN',
    tagline: '对内 CLI 工具',
    env: '测试环境'
  },
  user: {
    name: '周明',
    role: '版本管理员',
    email: 'zhouming@corp.netease.com',
    org: '智能风控 · 产品研发部'
  },
  /* 顶栏模块切换（不需要时给空数组） */
  modules: [],
  /* 原型演示栏：跨「管理后台 / 认证登录」两端演示 */
  demo: {
    title: '对内 CLI 工具 · 交互原型',
    desc: 'v1.0 · 版本管理 + 运营后台账号认证',
    views: [
      { app: 'admin', label: 'CLI 工具管理',   href: 'index.html' },
      { app: 'auth',  label: '认证登录流程',   href: 'views/auth.html' }
    ],
    reset: true
  },
  /* 左侧菜单：groups 可折叠；item.badge 可选 */
  nav: [
    { title: 'CLI 工具', open: true, items: [
      { page: 'cli-admin', label: '版本管理', icon: 'boxes', href: 'index.html', badge: '6' },
      { page: 'auth',      label: '认证登录流程', icon: 'terminal', href: 'views/auth.html' }
    ]}
  ],
  notifications: [
    { type: 'success', unread: true,  title: '版本已上架', desc: 'v0.3.2 已上架，内部用户可检测并升级', time: '12-12 15:20' },
    { type: 'warning', unread: true,  title: '版本信息不完整', desc: 'v0.3.3-rc1 能力清单解析失败，已禁止上架', time: '12-15 11:02' },
    { type: 'info',    unread: false, title: '新版本提交',   desc: 'v0.3.3 已由 GitHub 提交并生成版本记录', time: '今天 10:18' }
  ]
};
