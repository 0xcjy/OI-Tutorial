(() => {
  const $ = id => document.getElementById(id);
  const root = $('community');
  if (!root) return;
  const page = root.dataset.page;
  const list = $('comments-list'), more = $('comments-more');
  const form = $('comment-form'), comment = form.querySelector('textarea');
  const loginBox = $('community-login'), login = loginBox.querySelector('button');
  const feedback = $('feedback-dialog'), open = $('feedback-open');
  const feedbackForm = $('feedback-form'), details = feedbackForm.elements.body, kind = feedbackForm.elements.kind;
  const empty = list.querySelector('.community-muted');
  if (location.protocol === 'file:') {
    empty.textContent = '当前为离线阅读。请访问在线教程查看评论或提交反馈。';
    open.hidden = true;
    return;
  }

  function statusBefore(element) {
    const node = document.createElement('p');
    node.className = 'community-status';
    node.setAttribute('role', 'status');
    element.before(node);
    return node;
  }
  const notice = statusBefore(form), feedbackNotice = statusBefore(feedbackForm.querySelector('.feedback-actions'));
  const feedbackResult = statusBefore(list);
  const logout = document.createElement('button');
  logout.id = 'community-out';
  logout.type = 'button';
  logout.textContent = '退出本站';
  logout.title = '同时退出本站的 AI 对话';
  logout.hidden = open.hidden = true;
  form.after(logout);
  let loggedIn = false, loginAvailable = false, before = null, busy = false, loaded = false;
  let loginIntent = 'comment', revision = 0;

  function message(text, error = false, node = feedback.open ? feedbackNotice : notice) {
    node.classList.toggle('error', error);
    node.textContent = text;
  }
  function account(data) {
    loggedIn = data.loggedIn;
    loginAvailable = data.loginAvailable;
    form.hidden = logout.hidden = !loggedIn;
    loginBox.hidden = loggedIn || !loginAvailable;
    open.hidden = !loggedIn && !loginAvailable;
    if (!loggedIn) {
      if (feedback.open) feedback.close();
      for (const button of list.querySelectorAll('.comment-head button')) {
        button.parentElement.querySelector('strong').textContent = '读者';
        button.remove();
      }
    }
  }

  // Drafts are scoped to this page and tab; never submit automatically after login.
  const draftKey = `oi:community-draft:${page}`;
  function saveDraft(intent) {
    try {
      if (!intent && !comment.value && !details.value) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({ intent, body: comment.value, feedback: details.value, kind: kind.value, time: Date.now() }));
    } catch { /* Storage can be disabled. Keep the in-memory inputs. */ }
  }
  const here = new URL(location.href);
  let result = here.searchParams.get('communityLogin');
  if (result !== null) {
    here.searchParams.delete('communityLogin');
    history.replaceState(history.state, '', here);
  }
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (draft && Date.now() - draft.time < 600000) {
      comment.value = draft.body || '';
      details.value = draft.feedback || '';
      if (draft.kind) kind.value = draft.kind;
      if (result && draft.intent === 'feedback') loginIntent = 'feedback';
    } else sessionStorage.removeItem(draftKey);
  } catch { /* Login can still complete without a saved draft. */ }
  for (const input of [comment, details, kind]) input.oninput = () => saveDraft();

  function signedOut(explicit) {
    revision++;
    if (feedback.open) loginIntent = 'feedback';
    account({ loggedIn: false, loginAvailable });
    if (explicit) {
      form.reset();
      feedbackForm.reset();
      try {
        for (const key of Object.keys(sessionStorage)) {
          if (key.startsWith('oi:community-draft:')) sessionStorage.removeItem(key);
        }
      } catch { /* Storage can be disabled. */ }
      loginIntent = 'comment';
    }
    message(explicit ? '已退出本站。' : '登录已过期，请重新登录后再试。', !explicit);
  }
  addEventListener('oi:logout', () => {
    signedOut(true);
    // If the initial list was still loading, fetch it for the signed-out reader.
    if (!loaded && busy) reloadAfterLogout = true;
  });
  addEventListener('oi:session-expired', () => { if (loggedIn) signedOut(false); });

  async function request(path, options) {
    let response;
    try { response = await fetch(`api/${path}`, { cache: 'no-store', signal: AbortSignal.timeout?.(20000), ...options }); }
    catch { throw Error('网络连接失败，请检查网络后重试。'); }
    const data = await response.json().catch(() => null);
    if (response.status === 401) throw Object.assign(Error('请重新登录。'), { status: 401 });
    if (!data) throw Error('未连接评论服务，请稍后重试。');
    if (!response.ok) {
      const retry = Number(response.headers.get('Retry-After'));
      throw Error(retry > 0 ? `提交太频繁，请在 ${retry} 秒后重试。` : data.error || '请求失败，请稍后再试。');
    }
    return data;
  }
  const post = (path, data) => request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

  // Serialize mutations and pagination. An AI logout invalidates any in-flight response.
  let reloadAfterLogout = false;
  async function run(task, success, failure = notice) {
    if (busy) return;
    busy = true;
    const current = revision;
    const controls = root.querySelectorAll('button, select');
    controls.forEach(control => control.disabled = true);
    comment.readOnly = details.readOnly = true;
    message('');
    try {
      const data = await task();
      if (current === revision) success(data);
    } catch (err) {
      if (current !== revision) return;
      if (err.status === 401 && loggedIn) {
        dispatchEvent(new Event('oi:session-expired'));
        notice.scrollIntoView({ block: 'nearest' });
      }
      else message(err.message, true, failure);
    } finally {
      controls.forEach(control => control.disabled = false);
      comment.readOnly = details.readOnly = busy = false;
      if (reloadAfterLogout) { reloadAfterLogout = false; load(); }
    }
  }
  function updateEmpty() {
    if (list.querySelector('.comment') || before) empty.remove();
    else {
      empty.textContent = loggedIn || loginAvailable ? '还没有评论，来写下第一条吧。' : '还没有评论。';
      list.append(empty);
    }
  }
  function addComment(item, first = false) {
    const row = document.createElement('article');
    row.className = 'comment';
    row.dataset.id = item.id;
    const head = document.createElement('div');
    head.className = 'comment-head';
    const who = document.createElement('strong');
    who.textContent = item.mine ? '我' : '读者';
    const time = document.createElement('time');
    const date = new Date(item.createdAt);
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' });
    head.append(who, time);
    if (item.mine && loggedIn) {
      const remove = document.createElement('button');
      remove.textContent = '删除';
      remove.onclick = () => {
        if (!confirm('删除这条评论？')) return;
        const error = row.querySelector('.community-status') || statusBefore(body);
        error.textContent = '';
        run(() => request(`comments/${item.id}`, { method: 'DELETE' }), () => {
          row.remove();
          updateEmpty();
        }, error);
      };
      head.append(remove);
    }
    const body = document.createElement('p');
    body.textContent = item.body;
    row.append(head, body);
    if (first) list.prepend(row); else list.append(row);
  }
  function showFeedback() {
    feedbackResult.textContent = feedbackNotice.textContent = '';
    feedback.showModal();
    details.focus();
  }
  function resumeLogin() {
    if (result === null) return;
    const ok = result === 'ok' && loggedIn;
    if (!ok) message(result === 'cancelled' ? '已取消登录。' : '登录未完成，请重新登录。', true);
    const target = ok && loginIntent === 'feedback' ? open : ok ? comment : notice;
    target.scrollIntoView({ block: 'center' });
    if (target === open) showFeedback();
    else if (ok) comment.focus({ preventScroll: true });
    result = null;
  }
  function load() {
    const query = new URLSearchParams({ page });
    if (before) query.set('before', before);
    run(async () => {
      try { return await request(`comments?${query}`); }
      catch (err) {
        if (!before) {
          empty.remove();
          more.hidden = false;
          more.textContent = '重新加载评论';
          if (result !== null) more.scrollIntoView({ block: 'center' });
        }
        throw err;
      }
    }, data => {
      loaded = true;
      if (!before) list.replaceChildren();
      account(data);
      data.items.forEach(item => addComment(item));
      before = data.nextBefore;
      more.hidden = !before;
      more.textContent = '加载更早的评论';
      updateEmpty();
      if (!loggedIn && !loginAvailable) message('当前仅支持阅读评论，暂不能登录或提交反馈。');
      resumeLogin();
    });
  }
  function beginLogin(intent) {
    run(() => post('community/login', { page }), data => {
      if (new URL(data.url).origin !== 'https://login.0xcjy.top') throw Error('登录服务地址异常。');
      saveDraft(intent);
      location.assign(data.url);
    });
  }
  more.onclick = load;
  login.onclick = () => beginLogin(loginIntent);
  logout.onclick = () => run(() => post('ai/logout', {}), () => dispatchEvent(new Event('oi:logout')));
  open.onclick = () => loggedIn ? showFeedback() : beginLogin('feedback');
  feedback.onkeydown = event => event.stopPropagation();
  feedback.oncancel = event => { if (busy) event.preventDefault(); };
  form.onsubmit = event => {
    event.preventDefault();
    const body = comment.value.trim();
    if (!body) { message('请填写评论内容。', true); comment.focus(); return; }
    run(() => post('comments', { page, body }), item => {
      addComment(item, true);
      updateEmpty();
      comment.value = '';
      saveDraft();
      message('评论已发表。');
    });
  };
  feedbackForm.onsubmit = event => {
    event.preventDefault();
    if (event.submitter?.value === 'cancel') { feedback.close(); return; }
    const body = details.value.trim();
    if (!body) { message('请填写反馈内容。', true); details.focus(); return; }
    run(() => post('feedback', { page, kind: kind.value, body }), () => {
      feedbackForm.reset();
      saveDraft();
      feedback.close();
      message('反馈已发送，感谢你的帮助。', false, feedbackResult);
    }, feedbackNotice);
  };
  addEventListener('pageshow', event => {
    if (event.persisted) { before = null; load(); }
  });
  load();
})();
