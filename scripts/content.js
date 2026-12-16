/* 页面内容层：只写业务视图与交互，不包含框架骨架。
   页面：cli-admin（CLI 工具管理） / auth（认证登录流程） */
(function () {
  const M = () => window.MOCK;
  const esc = s => UI.esc(s == null ? '' : s);
  const icon = (n, s) => UI.icon(n, s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const fmt = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => vars[k] == null ? '' : vars[k]);

  /* ---------- 可复用片段 ---------- */
  function head(title, businessMeta, actions) {
    return `<div class="page-head">
      <div class="page-head-l"><h1 class="page-title">${title}</h1>${businessMeta ? `<p class="page-sub">${businessMeta}</p>` : ''}</div>
      <div class="page-actions">${actions || ''}</div>
    </div>`;
  }
  function table(heads, rows, opts) {
    return `<div class="table-wrap"><table class="table ${opts && opts.cls ? opts.cls : ''}">
      <thead><tr>${heads.map(h => { const st = [h.w ? 'width:' + h.w : '', h.r ? 'text-align:right' : ''].filter(Boolean).join(';'); return `<th${st ? ` style="${st}"` : ''}>${h.text}</th>`; }).join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div>${(opts && opts.foot) || ''}</div>`;
  }
  function foot(total) {
    return `<div class="table-foot"><span class="muted">共 ${total} 条记录</span>
      <div class="pager"><button class="pg" disabled>${icon('chevron-left', 14)}</button>
      <button class="pg on">1</button>
      <button class="pg">2</button>
      <button class="pg">3</button>
      <button class="pg">${icon('chevron-right', 14)}</button></div></div>`;
  }
  function loading(btn, done, ms) {
    if (btn._loading) return;
    btn._loading = true;
    const old = btn.innerHTML;
    btn.classList.add('is-loading');
    btn.innerHTML = `<span class="spin"></span>${btn.dataset.loadingText || '处理中'}`;
    setTimeout(() => { btn._loading = false; btn.classList.remove('is-loading'); btn.innerHTML = old; done && done(); }, ms == null ? 700 : ms);
  }
  function tag(status) {
    const map = { '已上架': 'green', '未上架': 'orange', '已下架': 'gray', '信息不完整': 'red' };
    return `<span class="tag ${map[status] || 'gray'}">${esc(status)}</span>`;
  }

  /* ============================================================
     一、CLI 工具管理
     ============================================================ */
  const VS = { filter: '全部', q: '', hl: null };

  function flowHtml() {
    const f = M().versions.flow;
    return `<div class="flow">${f.map((s, i) => `<div class="flow-i done">
        <span class="flow-dot"><span class="flow-num">${i + 1}</span><span class="flow-done-ico">${icon('check', 12)}</span></span>
        <span class="flow-t">${esc(s.title)}</span><span class="flow-d">${esc(s.desc)}</span></div>`).join('')}</div>`;
  }

  function latestPublished() {
    const l = M().versions.list.filter(v => v.status === '已上架');
    l.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    return l[0];
  }

  function cliAdmin() {
    const V = M().versions;
    const list = V.list;
    const latest = latestPublished();
    const counts = { '全部': list.length };
    ['已上架', '未上架', '已下架', '信息不完整'].forEach(s => counts[s] = list.filter(v => v.status === s).length);
    const shown = list.filter(v => (VS.filter === '全部' || v.status === VS.filter) && (!VS.q || v.version.indexOf(VS.q) >= 0 || v.commit.indexOf(VS.q) >= 0));

    const rows = shown.map(v => {
      const dis = v.status === '信息不完整';
      return `<tr class="row-click ${VS.hl === v.id ? 'row-hl' : ''}" data-id="${esc(v.id)}">
        <td class="v-mono">${esc(v.version)}</td>
        <td>${tag(v.status)}${v.parseError ? ` <span class="muted" title="${esc(v.parseError)}">?</span>` : ''}</td>
        <td>${esc(v.author)} <span class="mono muted">${esc(v.commit)}</span></td>
        <td>${esc(v.time)}</td>
        <td class="num">${v.caps == null ? '—' : v.caps}</td>
        <td class="muted">${esc(v.platforms)}</td>
        <td class="num muted">${esc(v.size)}</td>
        <td><div class="ops">
          <button class="btn small" data-op="detail" data-id="${esc(v.id)}">详情</button>
          ${v.status === '未上架' ? `<button class="btn small primary" data-op="publish" data-id="${esc(v.id)}">上架</button>` : ''}
          ${v.status === '已上架' ? `<button class="btn small danger-ghost" data-op="unpublish" data-id="${esc(v.id)}">下架</button>` : ''}
          ${dis ? `<button class="btn small" data-op="publish" data-id="${esc(v.id)}" disabled title="版本信息不完整，禁止上架">上架</button>` : ''}
        </div></td></tr>`;
    }).join('') || `<tr><td colspan="8"><div class="empty"><div class="empty-title">没有匹配的版本</div><div class="empty-desc">调整状态筛选或搜索关键词后重试</div></div></td></tr>`;

    const tabs = ['全部', '已上架', '未上架', '已下架', '信息不完整'].map(s =>
      `<button class="tab ${VS.filter === s ? 'on' : ''}" data-filter="${s}">${s}<span class="tab-n">${counts[s]}</span></button>`).join('');

    return head('CLI 工具管理', `共 ${list.length} 个版本 · 最新已上架 ${latest ? 'v' + latest.version : '—'} · 最近提交 ${list[0].time}`,
        `<button class="btn" data-act="refresh">${icon('refresh', 15)} 刷新</button>
         <button class="btn primary" data-act="commit">${icon('plus', 15)} 模拟 GitHub 提交</button>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-head"><div><div class="card-title">版本发布流程</div><div class="card-sub">技术人员提交 → 自动生成记录与解析 → 管理员上架 → 内部用户检测升级</div></div></div>
          <div class="card-body">${flowHtml()}</div>
        </div>

        <div class="card" data-span="12">
          ${latest ? `<div class="banner">
            <div class="banner-ico">${icon('boxes', 20)}</div>
            <div class="banner-b">
              <div class="banner-t">当前已上架最新版本 v${esc(latest.version)} <span class="tag green">已上架</span></div>
              <div class="banner-d">发布于 ${esc(latest.publishedAt)} · 内部用户执行 <span class="mono">yidun-cli-int update</span> 可检测并升级到此版本</div>
              <div class="banner-m"><span>${latest.caps} 项能力</span><span>${esc(latest.platforms)}</span><span>${esc(latest.size)}</span><span>Skill ${esc(latest.skill)}</span></div>
            </div>
            <div class="banner-a">
              <button class="btn small" data-copy-url="${esc(latest.url)}">${icon('copy', 13)} 复制下载地址</button>
              <button class="btn small" data-op="detail" data-id="${esc(latest.id)}">${icon('eye', 13)} 查看版本</button>
            </div>
          </div>` : ''}
          <div class="tabs">${tabs}</div>
          <div class="filter-bar">
            <div class="search-inline">${icon('search', 14)}<input placeholder="搜索版本号或提交记录" data-search value="${esc(VS.q)}"></div>
            <span class="muted" style="font-size:12px">版本信息不完整的记录不可上架</span>
          </div>
          ${table([
            { text: '版本号', w: '120px' }, { text: '状态', w: '110px' }, { text: '提交人 / 记录' }, { text: '提交时间', w: '150px' },
            { text: '能力数', w: '70px', r: 1 }, { text: '支持平台', w: '190px' }, { text: '大小', w: '80px', r: 1 }, { text: '操作', w: '190px' }
          ], rows, { foot: foot(shown.length) })}
        </div>
      </div>`;
  }

  function openVersion(id) {
    const v = M().versions.list.find(x => x.id === id);
    if (!v) return;
    const dis = v.status === '信息不完整';
    const caps = v.capabilities || [];
    const capRows = caps.map(c => `<tr><td>${esc(c.name)}</td><td class="mono">${esc(c.op)}</td><td>${esc(c.desc)}</td><td class="muted">${esc(c.perm)}</td></tr>`).join('')
      || `<tr><td colspan="4"><div class="empty" style="padding:22px 0"><div class="empty-title">暂无能力清单</div><div class="empty-desc">${esc(v.parseError || '该版本未解析出能力清单')}</div></div></td></tr>`;
    const body = `
      ${v.parseError ? `<div class="alert danger" style="margin-bottom:16px"><span class="ico">${icon('warning', 15)}</span><div><b>版本信息不完整，禁止上架</b><p>${esc(v.parseError)}</p></div></div>` : ''}
      <div class="dw-sec"><div class="dw-h">基本信息</div>
        <div class="kv">
          <div><span>版本号</span><b>${esc(v.version)}</b></div>
          <div><span>状态</span><b>${tag(v.status)}</b></div>
          <div><span>提交记录</span><b>${esc(v.commit)}</b></div>
          <div><span>提交人</span><b>${esc(v.author)}</b></div>
          <div><span>提交时间</span><b>${esc(v.time)}</b></div>
          <div><span>上架时间</span><b>${esc(v.publishedAt || '—')}</b></div>
          <div><span>能力数量</span><b>${v.caps == null ? '—' : v.caps}</b></div>
          <div><span>安装包大小</span><b>${esc(v.size)}</b></div>
          <div><span>支持平台</span><b>${esc(v.platforms)}</b></div>
          <div><span>Skill 兼容</span><b>${esc(v.skill)}</b></div>
          <div class="kv-full"><span>下载地址</span><b>${esc(v.url)}</b></div>
          <div class="kv-full"><span>SHA256</span><b>${esc(v.sha)}</b></div>
        </div></div>
      <div class="dw-sec"><div class="dw-h">变更说明</div><div class="md">${UI.md(v.notes)}</div></div>
      <div class="dw-sec"><div class="dw-h">能力清单（${caps.length}）</div>
        ${table([{ text: '能力', w: '110px' }, { text: 'operationId', w: '150px' }, { text: '说明' }, { text: '所需数据权限', w: '190px' }], capRows)}</div>`;
    const footer = v.status === '未上架'
      ? `<button class="btn" data-close>关闭</button><button class="btn primary" data-op="publish" data-id="${esc(v.id)}">${icon('arrow-up', 14)} 上架此版本</button>`
      : v.status === '已上架'
        ? `<button class="btn" data-close>关闭</button><button class="btn danger-ghost" data-op="unpublish" data-id="${esc(v.id)}">${icon('arrow-down', 14)} 下架此版本</button>`
        : `<button class="btn" data-close>关闭</button>`;
    UI.drawer({ title: 'v' + v.version, kicker: '版本详情', width: 'lg', body, footer,
      onMount(el) {
        el.addEventListener('click', e => {
          const op = e.target.closest('[data-op]');
          if (!op) return;
          if (op.dataset.op === 'publish') publish(op.dataset.id);
          if (op.dataset.op === 'unpublish') unpublish(op.dataset.id);
        });
      } });
  }

  function publish(id) {
    const v = M().versions.list.find(x => x.id === id);
    if (!v) return;
    if (v.status === '信息不完整') { UI.toast('版本信息不完整，禁止上架；请技术人员补充提交信息后重新提交', 'error'); return; }
    UI.confirm({
      title: `上架 v${v.version}？`,
      body: `上架后，内部用户执行 <span class="mono">yidun-cli-int update</span> 即可检测并升级到此版本（以已上架版本中版本号最高者为准）。`,
      okText: '确认上架',
      onOk: () => {
        v.status = '已上架';
        v.publishedAt = M().date + ' ' + nowTime();
        VS.hl = id;
        rerender();
        UI.closeDrawer();
        UI.toast(`v${v.version} 已上架，内部用户可检测并升级`, 'success');
      }
    });
  }
  function unpublish(id) {
    const v = M().versions.list.find(x => x.id === id);
    if (!v) return;
    UI.confirm({
      title: `下架 v${v.version}？`,
      body: '下架后内部用户将无法再升级到此版本，已安装的用户不受影响。下架后可由其他版本重新上架。',
      okText: '确认下架', danger: true, hold: true,
      onOk: () => {
        v.status = '已下架';
        VS.hl = id;
        rerender();
        UI.closeDrawer();
        UI.toast(`v${v.version} 已下架`, 'warning');
      }
    });
  }
  function nowTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function rerender() { window.Content.render('cli-admin', document.getElementById('page-host')); }

  function commitModal() {
    const c = M().versions.commitForm;
    const body = `<div class="form">
      <div class="form-row">
        <label class="field"><span>版本号</span><input data-f="version" value="${esc(c.version)}"></label>
        <label class="field"><span>提交分支</span><input value="main" disabled></label>
      </div>
      <label class="field"><span>提交信息（程序将从中解析版本号、能力清单与产物校验值）</span>
        <textarea data-f="message" rows="7" style="font-family:var(--mono);font-size:12px;line-height:19px">${esc(c.sample)}</textarea></label>
      <div class="alert info" style="margin-top:2px"><span class="ico">${icon('zap', 14)}</span><div>提交成功后，程序在 CLI 版本管理表中新增一条记录（默认未上架），并自动解析版本信息补全能力清单、平台、下载地址与 SHA256。</div></div>
    </div>`;
    UI.modal({
      title: '模拟 GitHub 提交', width: 640, body,
      onMount(ov) {
        const close = () => UI.closeModal();
        const f = ov.querySelector('.modal-f');
        f.innerHTML = `<button class="btn" data-close>取消</button>
          <button class="btn" data-fail>提交并模拟解析失败</button>
          <button class="btn primary" data-ok>提交并解析成功</button>`;
        f.querySelector('[data-close]').addEventListener('click', close);
        f.querySelector('[data-fail]').addEventListener('click', () => {
          loading(f.querySelector('[data-fail]'), () => { close(); doCommit(true); }, 900);
        });
        f.querySelector('[data-ok]').addEventListener('click', () => {
          loading(f.querySelector('[data-ok]'), () => { close(); doCommit(false); }, 900);
        });
      }
    });
  }
  function doCommit(fail) {
    const c = M().versions.commitForm;
    const ver = fail ? c.version + '-rc1' : c.version;
    const rec = {
      id: 'v' + ver + '-' + Date.now(), version: ver, status: fail ? '信息不完整' : '未上架',
      commit: Math.random().toString(16).slice(2, 9), author: (window.APP && APP.user && APP.user.name) || '周明', time: M().date + ' ' + nowTime(), publishedAt: '',
      caps: fail ? null : c.capCount || 14, platforms: fail ? '—' : 'macOS / Linux / Windows', size: fail ? '—' : '19.1 MB', skill: fail ? '—' : 'irisk-risk-report ≥ 1.6.0',
      sha: fail ? '—' : 'c1a7e3d9b2f4a6c8e0d1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3', url: fail ? '—' : `https://dl.internal.netease.com/yidun-cli-int/${ver}/yidun-cli-int_${ver}_darwin_arm64.tar.gz`,
      notes: fail ? '### 说明\n- 提交信息中缺少版本号与产物校验值，程序无法补全版本信息\n- 该记录禁止上架，需技术人员补充提交信息后重新提交' : '### 新增\n- risk report 支持按业务线筛选报告模板\n\n### 修复\n- 修复 Linux arm64 启动告警\n\n### 其他\n- Skill 兼容矩阵更新至 1.6.0',
      capabilities: fail ? [] : (M().versions.list[0].capabilities || []).slice(),
      parseError: fail ? '未能从提交信息中解析出版本号与 SHA256，能力清单为空。' : ''
    };
    M().versions.list.unshift(rec);
    VS.hl = rec.id; VS.filter = '全部'; VS.q = '';
    rerender();
    if (fail) UI.toast('版本记录已生成，但版本信息解析失败，已禁止上架', 'error');
    else UI.toast(`v${ver} 已提交，版本记录已生成并解析完成（默认未上架）`, 'success');
  }

  function mountCliAdmin(root) {
    if (root._boundAdmin) return; root._boundAdmin = true;
    root.addEventListener('click', e => {
      const t = e.target;
      const tab = t.closest('[data-filter]');
      if (tab) { VS.filter = tab.dataset.filter; rerender(); return; }
      const op = t.closest('[data-op]');
      if (op) {
        e.stopPropagation();
        const { op: k, id } = op.dataset;
        if (k === 'detail') openVersion(id);
        if (k === 'publish') publish(id);
        if (k === 'unpublish') unpublish(id);
        return;
      }
      const cp = t.closest('[data-copy-url]');
      if (cp) { UI.copy(cp.dataset.copyUrl); return; }
      const act = t.closest('[data-act]');
      if (act) {
        if (act.dataset.act === 'refresh') loading(act, () => { VS.hl = null; rerender(); UI.toast('版本列表已刷新', 'info'); }, 600);
        if (act.dataset.act === 'commit') commitModal();
        return;
      }
      const row = t.closest('tr.row-click');
      if (row) openVersion(row.dataset.id);
    });
    root.addEventListener('input', e => {
      if (e.target.matches('[data-search]')) {
        VS.q = e.target.value.trim();
        // 仅重绘表格区域，保持输入框焦点
        const pos = e.target.selectionStart;
        rerender();
        const inp = root.querySelector('[data-search]');
        inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (x) {}
      }
    });
  }

  /* ============================================================
     二、认证登录流程
     ============================================================ */
  const AS = { scene: 'agent', state: 'logged', running: false, runId: 0 };

  function auth() {
    const a = M().auth;
    const scene = a.scenarios.find(s => s.key === AS.scene) || a.scenarios[0];
    const state = a.loginStates.find(s => s.key === AS.state) || a.loginStates[0];
    const addr = `${a.loginUrl}?port=${a.port}&state=${a.state}&app=${a.app}`;
    return head('认证登录流程', a.summary,
        `<button class="btn" data-act="reset">${icon('refresh', 15)} 重置</button>
         <button class="btn primary" data-act="login">${icon('play', 15)} 执行登录</button>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="auth-ctl">
            <div class="ctl"><span>使用场景</span><div class="seg" data-seg="scene">${a.scenarios.map(s => `<button data-scene="${s.key}" class="${AS.scene === s.key ? 'on' : ''}">${esc(s.label)}</button>`).join('')}</div></div>
            <div class="ctl"><span>运营后台登录态</span><div class="seg" data-seg="state">${a.loginStates.map(s => `<button data-state="${s.key}" class="${AS.state === s.key ? 'on' : ''}">${esc(s.label)}</button>`).join('')}</div></div>
            <span class="ctl-spacer"></span>
            <span class="muted" style="font-size:12px">当前场景：${esc(scene.label)} · ${esc(state.label)}</span>
          </div>
        </div>

        <div class="card" data-span="12">
          <div class="card-head"><div><div class="card-title">登录过程模拟</div><div class="card-sub">左侧为 CLI 终端输出，右侧为浏览器中的运营后台页面</div></div></div>
          <div class="card-body">
            <div class="auth-grid">
              <div class="term">
                <div class="term-head"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span><span class="term-title">zhangyizhou@mac ~ — zsh</span></div>
                <div class="term-body" id="auth-term"><span class="term-empty">点击「执行登录」开始模拟；切换上方场景或登录态可查看不同结果。</span></div>
              </div>
              <div class="browser">
                <div class="bhead"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span><div class="baddr" id="auth-addr">${esc(addr)}</div></div>
                <div class="bbody" id="auth-browser"><div class="bpage"><div class="bico info">${icon('external', 20)}</div><h3>尚未发起登录</h3><p>执行登录后，CLI 会自动打开浏览器访问上方地址</p></div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="card" data-span="7">
          <div class="card-head"><div><div class="card-title">认证时序</div><div class="card-sub">随左侧模拟逐步点亮</div></div></div>
          <div class="card-body"><div class="tl" id="auth-steps">${a.steps.map((s, i) => `<div class="tl-i" data-step="${i}"><span class="tl-dot"></span><b>${esc(s.t)}</b><span>${esc(s.d)}</span></div>`).join('')}</div></div>
        </div>
        <div class="card" data-span="5">
          <div class="card-head"><div><div class="card-title">认证规则</div><div class="card-sub">运营后台账号体系</div></div></div>
          <div class="card-body"><div class="kv" style="grid-template-columns:1fr">
            ${a.rules.map(r => `<div><span>${esc(r[0])}</span><b style="font-family:var(--font)">${esc(r[1])}</b></div>`).join('')}
          </div></div>
        </div>
      </div>`;
  }

  function termLine(text) {
    let cls = '';
    if (/^\$ /.test(text)) cls = 'cmd';
    else if (/^(✓|→)/.test(text)) cls = text[0] === '✓' ? 'ok' : 'dim';
    else if (/^✗/.test(text)) cls = 'err';
    else if (/^\(Agent\)/.test(text)) cls = 'agent';
    else if (/^\s{2}/.test(text)) cls = 'dim';
    return `<span class="term-line ${cls}">${esc(text)}</span>`;
  }
  function termAdd(root, text) {
    const body = root.querySelector('#auth-term');
    const empty = body.querySelector('.term-empty'); if (empty) empty.remove();
    let cur = body.querySelector('.term-cursor'); if (cur) cur.remove();
    body.insertAdjacentHTML('beforeend', termLine(text));
    body.insertAdjacentHTML('beforeend', '<span class="term-cursor"></span>');
    body.scrollTop = body.scrollHeight;
  }
  function browserSet(root, html) {
    const b = root.querySelector('#auth-browser');
    if (b) b.innerHTML = html;
  }
  const spinHtml = `<span class="spin"></span>`;
  function markStep(root, n) {
    root.querySelectorAll('#auth-steps .tl-i').forEach((el, i) => {
      el.classList.toggle('done', i < n);
      el.classList.toggle('on', i === n);
    });
  }

  async function runLogin(root) {
    if (AS.running) return;
    AS.running = true; const id = ++AS.runId;
    const a = M().auth;
    const scene = a.scenarios.find(s => s.key === AS.scene) || a.scenarios[0];
    const st = AS.state;
    const vars = { port: a.port, state: a.state, name: a.account.name, email: a.account.email, org: a.account.org, scope: a.account.scope, date: a.expire.date, days: a.expire.days, remain: a.expire.remain };
    const alive = () => id === AS.runId;

    const term = root.querySelector('#auth-term');
    term.innerHTML = '<span class="term-cursor"></span>';
    browserSet(root, `<div class="bpage"><div class="bico info">${icon('external', 20)}</div><h3>正在打开浏览器</h3><p>${esc(a.loginUrl)}</p></div>`);
    markStep(root, -1);
    const btn = root.querySelector('[data-act="login"]');
    if (btn) { btn.disabled = true; btn.innerHTML = `${spinHtml} 登录中`; }

    const say = async (lines, delay) => { for (const l of lines) { if (!alive()) return false; termAdd(root, fmt(l, vars)); await sleep(delay); } return alive(); };
    const step = async (n, ms) => { if (!alive()) return false; markStep(root, n); if (ms) await sleep(ms); return alive(); };

    if (!await say(scene.pre, 280)) return;
    if (!await step(0, 200)) return;
    if (!await say(a.terminal.start, 420)) return;
    await sleep(300);
    if (!await say(a.terminal.wait, 420)) return;

    if (!await step(1, 100)) return;
    browserSet(root, `<div class="bpage">${spinHtml}<h3>${esc(a.browser.loading)}</h3><p>cli-auth.html 读取同源登录态</p></div>`);
    await sleep(900);
    if (!alive()) return;
    if (!await step(2, 100)) return;

    if (st === 'unlogin') {
      browserSet(root, `<div class="bsite"><div class="bsite-card">
          <div class="bsite-brand"><span class="brand-mark">${icon('shield', 14)}</span>网易易盾 · 运营后台</div>
          <div class="bsite-title">${esc(a.browser.unloginTitle)}</div>
          <div class="bsite-desc">${esc(a.browser.unloginDesc)}</div>
          <div class="bform">
            <input value="${esc(a.account.email)}" aria-label="账号">
            <input type="password" value="password" aria-label="密码">
            <button class="btn primary" data-blogin>登录</button>
          </div>
          <div class="bsite-foot">未登录时先跳转至运营后台登录页，登录成功后自动回跳 CLI 登录页</div>
        </div></div>`);
      termAdd(root, '→ 浏览器：检测到未登录，已跳转运营后台登录页，等待用户登录');
      const okBtn = root.querySelector('[data-blogin]');
      await new Promise(res => { okBtn.addEventListener('click', res, { once: true }); });
      if (!alive()) return;
      okBtn.disabled = true; okBtn.innerHTML = `${spinHtml} 登录中`;
      await sleep(700); if (!alive()) return;
      browserSet(root, `<div class="bpage">${spinHtml}<h3>登录成功，正在返回 CLI 登录页</h3><p>${esc(a.loginUrl)}</p></div>`);
      await sleep(700); if (!alive()) return;
    }

    if (!await step(3, 500)) return;

    if (st === 'badstate') {
      browserSet(root, `<div class="bpage"><div class="bico bad">${icon('warning', 20)}</div><h3>${esc(a.browser.badTitle)}</h3><p>${esc(a.browser.badDesc)}</p></div>`);
      if (!await say(a.terminal.fail, 380)) return;
      markStep(root, 4);
      finish(root, 'state 校验失败：回调参数与本次登录不匹配，请重新执行登录', 'error');
      return;
    }

    if (!await step(4, 100)) return;
    if (!await say(a.terminal.ok, 320)) return;
    if (!await step(5, 200)) return;
    browserSet(root, `<div class="bpage"><div class="bico ok">${icon('check', 22)}</div><h3>${esc(a.browser.okTitle)}</h3><p>${esc(a.browser.okDesc)}</p></div>`);
    await sleep(500); if (!alive()) return;
    if (!await step(6, 100)) return;
    await say(a.terminal.after, 360);
    if (!alive()) return;
    finish(root, `登录成功，凭证有效期至 ${a.expire.date}（共 ${a.expire.days} 天）`, 'success');
  }
  function finish(root, msg, type) {
    AS.running = false;
    const btn = root.querySelector('[data-act="login"]');
    if (btn) { btn.disabled = false; btn.innerHTML = `${icon('play', 15)} 执行登录`; }
    UI.toast(msg, type);
  }

  function mountAuth(root) {
    if (root._boundAuth) return; root._boundAuth = true;
    root.addEventListener('click', e => {
      const t = e.target;
      const sc = t.closest('[data-scene]');
      if (sc) { AS.scene = sc.dataset.scene; AS.runId++; AS.running = false; window.Content.render('auth', root); return; }
      const st = t.closest('[data-state]');
      if (st) { AS.state = st.dataset.state; AS.runId++; AS.running = false; window.Content.render('auth', root); return; }
      const act = t.closest('[data-act]');
      if (act) {
        if (act.dataset.act === 'login') runLogin(root);
        if (act.dataset.act === 'reset') { AS.runId++; AS.running = false; window.Content.render('auth', root); UI.toast('已重置登录模拟', 'info'); }
        return;
      }
    });
  }

  const PAGES = { 'cli-admin': cliAdmin, auth };
  const MOUNTS = { 'cli-admin': mountCliAdmin, auth: mountAuth };
  window.Content = {
    render(page, host) { host.innerHTML = (PAGES[page] || cliAdmin)(); this.mount(page, host); },
    mount(page, root) { if (MOUNTS[page]) MOUNTS[page](root); window.dispatchEvent(new Event('resize')); }
  };
})();
