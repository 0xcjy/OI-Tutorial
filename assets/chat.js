(() => {
  const el = id => document.getElementById(id);
  const panel = el('chat'), toggle = el('chat-open'), ask = el('ask-ai');
  const form = el('chat-form'), input = el('chat-input'), login = el('chat-login');
  const log = el('chat-log'), feed = el('chat-feed'), state = el('chat-state');
  const article = document.querySelector('article');
  const blocks = [...article.children].filter(b => !b.matches('script,style,link,.meta,.mobile-toc'));
  const mobile = matchMedia('(max-width: 900px)');
  let selection, quoted, account, loginResult, busy = false;
  const history = [];

  // Keep the original TeX once, not both the visual glyphs and MathML.
  function plain(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('.katex').forEach(k => k.replaceWith('$' + (k.querySelector('annotation')?.textContent || k.textContent) + '$'));
    copy.querySelectorAll('script,style,button,svg,.code-head').forEach(n => n.remove());
    return copy.textContent.trim();
  }
  function reading(block) {
    const i = blocks.indexOf(block);
    const chapter = blocks.slice(0, i + 1).findLast(b => b.matches('h2'))?.textContent || '开篇';
    const before = blocks.slice(Math.max(0, i - 2), i).map(plain).join('\n').slice(-650);
    const after = blocks.slice(i + 1, i + 3).map(plain).join('\n').slice(0, 650);
    return { chapter: chapter.slice(0, 160), context: [before, plain(block).slice(0, 1850), after].join('\n') };
  }
  function current() {
    return blocks.find(b => b.getBoundingClientRect().bottom > 140) || blocks.at(-1);
  }
  function updateSection() {
    if (panel.hidden) return;
    const chapter = quoted?.chapter ?? blocks.findLast(b => b.matches('h2') && b.getBoundingClientRect().top <= 140)?.textContent ?? '开篇';
    el('chat-section').textContent = `${quoted ? '引用' : '当前'} · ${chapter}`;
  }
  function quote(value) {
    quoted = value;
    el('chat-quote').hidden = !value;
    el('chat-quote').querySelector('span').textContent = value?.quote || '';
    updateSection();
  }
  function showSelection() {
    const sel = getSelection();
    selection = null;
    ask.hidden = true;
    if (!sel?.rangeCount || sel.isCollapsed || !article.contains(sel.anchorNode) || !article.contains(sel.focusNode)) return;
    const range = sel.getRangeAt(0);
    const block = blocks.find(b => b.contains(range.startContainer));
    if (!block) return;
    const text = plain(range.cloneContents()) || sel.toString().trim();
    if (!text) return;
    selection = { ...reading(block), quote: text.length > 1200 ? text.slice(0, 1199) + '…' : text };
    const rect = range.getBoundingClientRect();
    const top = document.querySelector('header').offsetHeight;
    if (rect.bottom < top || rect.top > innerHeight) return;
    ask.hidden = false;
    ask.style.left = Math.min(innerWidth - 94, Math.max(8, rect.left + rect.width / 2 - 42)) + 'px';
    ask.style.top = (rect.top > top + 46 ? rect.top - 42 : Math.min(innerHeight - 44, rect.bottom + 6)) + 'px';
  }
  document.addEventListener('selectionchange', showSelection);
  addEventListener('scroll', () => { ask.hidden = true; updateSection(); }, { passive: true });
  addEventListener('resize', () => { ask.hidden = true; });
  for (const btn of [toggle, ask]) btn.onmousedown = e => e.preventDefault();
  el('chat-remove').onclick = () => { quote(null); input.focus(); };

  async function api(suffix = '', body) {
    const response = await fetch(`api/ai${suffix}`, body ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    } : { cache: 'no-store' });
    if (!response.headers.get('content-type')?.includes('application/json')) throw Error('未连接对话服务，请用 npm run dev 启动本地预览。');
    const data = await response.json();
    if (data.remaining != null && account) {
      account.remaining = data.remaining;
      quota();
    }
    if (response.status === 401 && !suffix) dispatchEvent(new Event('oi:session-expired'));
    if (!response.ok) throw Error(data.error || '请求失败，请稍后再试。');
    return data;
  }
  function quota() {
    el('chat-quota').textContent = account.loggedIn ? `${account.local ? '本地测试 · ' : ''}今日剩余 ${account.remaining} / ${account.limit} 次` : '登录后即可提问';
  }
  function display(data) {
    account = data;
    quota();
    el('chat-out').hidden = !data.loggedIn || data.local;
    login.hidden = data.loggedIn || !data.ready;
    form.hidden = el('chat-hints').hidden = !data.loggedIn || !data.ready;
    state.textContent = data.ready ? '' : 'AI 服务尚未配置，请检查服务端配置后重启。';
  }
  function reset() {
    log.replaceChildren();
    history.length = 0;
    el('chat-intro').hidden = false;
    input.value = '';
    quote(null);
    if (account?.ready) state.textContent = '';
  }
  function lock(value) {
    busy = value;
    for (const btn of [el('chat-clear'), el('chat-out'), el('chat-remove'), el('chat-send'), login.querySelector('button')]) btn.disabled = busy;
    input.readOnly = busy;
  }
  async function connect(action = '', body) {
    if (busy) return;
    lock(true);
    const currentRevision = revision;
    try {
      const data = await api(action, body);
      if (currentRevision !== revision) return;
      display(data);
      if (action === '/logout') dispatchEvent(new Event('oi:logout'));
      if (loginResult && !account.loggedIn) state.textContent = loginResult === 'cancelled' ? '已取消登录。' : '登录未完成，请重新登录。';
      loginResult = null;
      if (!panel.hidden) (login.hidden ? input : login.querySelector('button')).focus({ preventScroll: true });
    } catch (err) { state.textContent = err.message; }
    finally { lock(false); }
  }
  const draftKey = 'oi:login-draft';
  let revision = 0;
  addEventListener('oi:session-expired', () => {
    if (account && !account.local) display({ ready: account.ready, loggedIn: false });
  });
  addEventListener('oi:logout', () => {
    revision++;
    reset();
    if (account) display({ ready: account.ready, loggedIn: false });
    try { sessionStorage.removeItem(draftKey); } catch { /* Storage can be disabled. */ }
  });
  login.onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    lock(true);
    try {
      const page = panel.dataset.page;
      const { url } = await api('/login', { page });
      if (new URL(url).origin !== 'https://login.0xcjy.top') throw Error('登录服务地址异常。');
      try {
        sessionStorage.setItem(draftKey, JSON.stringify({ page, quoted, question: input.value, scrollY, hash: location.hash, time: Date.now() }));
      } catch { /* Storage can be disabled. */ }
      location.assign(url);
    } catch (err) { state.textContent = err.message; lock(false); }
  };
  el('chat-out').onclick = () => connect('/logout', {});
  el('chat-clear').onclick = reset;
  function show(open, selected) {
    const anchor = current();
    const top = anchor.getBoundingClientRect().top;
    panel.hidden = !open;
    document.documentElement.classList.toggle('chat-open', open);
    if (!mobile.matches) scrollBy(0, anchor.getBoundingClientRect().top - top);
    toggle.setAttribute('aria-expanded', open);
    el('main').inert = open && mobile.matches;
    if (!open) { toggle.focus({ preventScroll: true }); return; }
    if (selected && !busy) {
      quote(selected);
      getSelection().removeAllRanges();
    }
    updateSection();
    if (location.protocol === 'file:') {
      state.textContent = '当前为离线阅读。请在项目目录运行 npm run dev，通过本地预览地址提问。';
    } else if (!account || !account.ready || !account.remaining) connect();
    else input.focus({ preventScroll: true });
  }
  toggle.onclick = () => show(panel.hidden, selection);
  ask.onclick = () => show(true, selection);
  el('chat-close').onclick = () => show(false);
  el('menu')?.addEventListener('click', () => { if (!panel.hidden) show(false); }, true);
  mobile.addEventListener('change', () => { el('main').inert = !panel.hidden && mobile.matches; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.isComposing && !panel.hidden && !el('finder').open) show(false);
  });
  el('chat-hints').onclick = e => {
    const btn = e.target.closest('button');
    if (btn && !busy) { input.value = btn.textContent; input.focus(); }
  };

  // Never parse model output as HTML. Only create a few known formatting elements.
  function answer(text) {
    const box = document.createElement('div');
    box.className = 'chat-answer';
    for (const part of text.split(/(```[^\n]*\n[\s\S]*?```|`[^`\n]+`|\*\*[^*\n]+\*\*)/g)) {
      if (part.startsWith('```') && part.endsWith('```')) {
        const pre = document.createElement('pre');
        pre.textContent = part.slice(part.indexOf('\n') + 1, -3).trimEnd();
        box.append(pre);
      } else if (/^`[^`\n]+`$/.test(part) || /^\*\*[^*\n]+\*\*$/.test(part)) {
        const code = part.startsWith('`');
        const span = document.createElement(code ? 'code' : 'strong');
        span.textContent = code ? part.slice(1, -1) : part.slice(2, -2);
        box.append(span);
      } else box.append(part);
    }
    log.append(box);
    if (text.includes('$') || text.includes('\\')) renderMath(box);
  }
  let math;
  function load(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/' + url;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  async function renderMath(box) {
    try {
      math ??= load('katex.min.js').then(() => load('contrib/auto-render.min.js'));
      await math;
      window.renderMathInElement(box, { throwOnError: false, trust: false, maxSize: 10, delimiters: [
        { left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }
      ] });
    } catch { /* Keep the readable source if math rendering is unavailable. */ }
  }
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  };
  form.onsubmit = async e => {
    e.preventDefault();
    const question = input.value.trim();
    if (busy || !question) return;
    const ref = quoted || { ...reading(current()), quote: '' };
    const msg = document.createElement('div');
    msg.className = 'chat-question';
    if (ref.quote) {
      const cite = document.createElement('small');
      cite.textContent = ref.quote;
      msg.append(cite);
    }
    msg.append(question);
    log.append(msg);
    el('chat-intro').hidden = true;
    feed.scrollTop = feed.scrollHeight;
    input.value = '';
    quote(null);
    lock(true);
    state.textContent = '正在思考…';
    const currentRevision = revision;
    try {
      const data = await api('', { page: panel.dataset.page, question, history, ...ref });
      if (currentRevision !== revision) return;
      state.textContent = '';
      answer(data.answer);
      history.push({ question: `${ref.chapter} ${ref.quote}\n${question}`.slice(0, 2400), answer: data.answer.slice(0, 4000) });
      if (history.length > 4) history.shift();
      feed.scrollTop = msg.offsetTop - feed.offsetTop - 12;
    } catch (err) {
      if (currentRevision !== revision) return;
      msg.remove();
      el('chat-intro').hidden = !!history.length;
      input.value = question;
      if (ref.quote) quote(ref);
      state.textContent = err.message;
    } finally { lock(false); }
  };

  const here = new URL(location.href);
  loginResult = here.searchParams.get('aiLogin');
  if (loginResult) {
    here.searchParams.delete('aiLogin');
    let draft;
    try {
      draft = JSON.parse(sessionStorage.getItem(draftKey));
      sessionStorage.removeItem(draftKey);
    } catch { /* Open the panel even if the draft was lost. */ }
    if (draft?.page === panel.dataset.page && Date.now() - draft.time < 600000) {
      here.hash = draft.hash;
      quote(draft.quoted);
      input.value = draft.question;
      document.fonts.ready.then(() => scrollTo(0, draft.scrollY));
    }
    window.history.replaceState(null, '', here);
    show(true);
  }
  addEventListener('pageshow', e => {
    if (e.persisted) { lock(false); if (!panel.hidden && location.protocol !== 'file:') connect(); }
  });
})();
