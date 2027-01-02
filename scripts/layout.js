import { icons } from '@iconify-json/lucide';
import { labs, groups, pages, topicURL, levels, difficulty } from './catalog.js';

export const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function icon(name) {
  const item = icons.icons[name];
  if (!item) throw Error(`未知图标：${name}`);
  return `<svg class="icon i-${name}" aria-hidden="true" viewBox="0 0 24 24">${item.body.replaceAll('stroke-width="2"', 'stroke-width="1.8"')}</svg>`;
}

function button(id, label, symbol) {
  return `<button id="${id}" class="icon-btn" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
}

export function levelBadge(name) {
  const { rank, label, description } = difficulty(name);
  return `<span class="level" data-rank="${rank}" title="${description}">${label}</span>`;
}

function sidebar(page) {
  const group = groups.find(([section]) => section === page.section) || groups[0];
  const topics = group[2];
  return `<aside id="sidebar" aria-label="文档导航">
    <div class="side-title"><span>${group[0]} · 主题</span>${button('close-menu', '关闭导航', 'x')}</div>
    <nav>${topics.map(([id, name]) => {
      const lesson = pages.find(p => p.id === id);
      const label = lesson ? difficulty(lesson.level).label : '';
      return `<a class="topic-link" ${page.id === id ? 'aria-current="page"' : ''} href="${topicURL(id)}"${label ? ` data-level="${label}"` : ''}>${name}</a>`;
    }).join('')}</nav>
    <a class="mobile-route" href="roadmap.html">${icon('route')}学习路线</a>
    <a class="discussion-link" href="#community">${icon('messages-square')}评论与反馈</a>
  </aside>`;
}

function community(page) {
  return `<section id="community" data-page="${page.id}" aria-labelledby="community-title">
    <div class="community-head"><div><h2 id="community-title">${icon('messages-square')}读者交流</h2><p>${page.id === 'home' ? '分享你的学习经验，或告诉我们你想读哪篇教程。' : '公开评论，和正在学习这篇教程的读者交流。'}</p></div><button id="feedback-open">${icon('flag')}提交反馈</button></div>
    <div id="comments-list" aria-live="polite"><p class="community-muted">正在加载评论…</p></div>
    <button id="comments-more" hidden>加载更早的评论</button>
    <form id="comment-form" hidden><textarea maxlength="1000" aria-label="发表评论" placeholder="写下你的理解、补充或疑问…"></textarea><div><span>评论将公开显示</span><button>${icon('send')}发表评论</button></div></form>
    <div id="community-login" hidden><span>登录后可以发表评论或提交反馈。</span><button>${icon('log-in')}使用 0xcjy 账号登录</button></div>
    <dialog id="feedback-dialog" aria-labelledby="feedback-title"><form method="dialog" id="feedback-form">
      <div class="feedback-title"><h2 id="feedback-title">${icon('flag')}提交反馈</h2><button value="cancel" formnovalidate aria-label="关闭">${icon('x')}</button></div>
      <p>反馈只会发送给维护者，不会公开显示。</p>
      <label>反馈类型<select name="kind"><option value="typo">文字或排版错误</option><option value="content">内容建议</option><option value="site">网站问题</option><option value="other">其他</option></select></label>
      <textarea name="body" aria-label="反馈内容" maxlength="4000" required placeholder="请描述具体位置和问题…"></textarea>
      <div class="feedback-actions"><button value="cancel" formnovalidate>取消</button><button id="feedback-submit" value="default">发送反馈</button></div>
    </form></dialog>
  </section>`;
}

function chat(page) {
  return `<aside id="chat" hidden aria-label="AI 对话" data-page="${page.id}">
    <div class="chat-bar">${icon('sparkles')}<strong>AI 对话</strong>
      ${button('chat-clear', '清空对话', 'trash')}${button('chat-close', '关闭对话', 'x')}
    </div>
    <div class="chat-info"><span id="chat-quota"></span><button id="chat-out" hidden title="仅退出 OI-Tutorial，不影响其他网站">退出本站</button></div>
    <div id="chat-feed">
      <div id="chat-intro">
        <img src="assets/reader.svg" width="116" height="80" alt="">
        <h2>读到哪里有疑问？</h2>
        <p>选中《${page.title}》里的文字或代码，点「问 AI」，也可以直接提问。</p>
        <div id="chat-hints" hidden>${['用一个小例子解释这段话', '为什么这一步是对的？', '这里有哪些容易出错的边界？'].map(t => `<button>${t}${icon('arrow-up-right')}</button>`).join('')}</div>
      </div>
      <div id="chat-log" role="log" aria-label="对话记录"></div>
    </div>
    <div class="chat-bottom">
      <p id="chat-state" role="status"></p>
      <div id="chat-quote" hidden>${icon('quote')}<span></span>${button('chat-remove', '移除引用', 'x')}</div>
      <form id="chat-login" hidden><button>${icon('log-in')}使用 0xcjy 账号登录</button><p class="chat-note">登录后会回到这篇教程，保留引用内容。</p></form>
      <form id="chat-form" hidden>
        <textarea id="chat-input" aria-label="你的问题" placeholder="输入问题，Shift + Enter 换行" rows="2" maxlength="1000"></textarea>
        <div><span id="chat-section"></span><button id="chat-send" aria-label="发送问题" title="发送问题">${icon('arrow-up')}</button></div>
      </form>
      <p class="chat-note">发送时会附上相关正文和最近对话。回答仅供参考。</p>
    </div>
  </aside>`;
}

function homeContent() {
  const tutorials = pages.filter(p => p.level);
  const count = groups.reduce((sum, group) => sum + group[2].length, 0);
  return `<div class="home-hero">
    <div><strong>OI-Tutorial</strong>
      <h1>信息学竞赛<span>算法教程</span></h1>
      <p>跟着交互图解走一遍算法，再用 C++ 写出自己的解法。</p>
      <div class="home-actions"><a href="#tutorials">选择教程 ${icon('arrow-down')}</a><a href="roadmap.html">${icon('route')} 学习路线</a><a href="animations.html">${icon('play')} 动画广场</a></div>
    </div>
    <div class="home-art" aria-hidden="true"><img src="assets/reader.svg" width="240" height="155" alt=""></div>
  </div>
  <section id="tutorials" class="home-section">
    <h2>已发布教程 <a href="roadmap.html#difficulty">难度说明 ${icon('arrow-right')}</a></h2>
    <div class="level-filter" role="group" aria-label="按学习难度筛选" hidden>
      <button type="button" data-filter="all" aria-pressed="true">全部 <span>${tutorials.length}</span></button>
      ${levels.map(({ name }) => {
        const count = tutorials.filter(p => p.level === name).length;
        return count ? `<button type="button" data-filter="${name}" aria-pressed="false">${difficulty(name).label} <span>${count}</span></button>` : '';
      }).join('')}
    </div>
    <div class="lesson-list">${tutorials.map(p => `<a class="lesson" data-level="${p.level}" href="${p.file}">
      <div><div class="lesson-meta">${levelBadge(p.level)}${p.section} ${icon('clock')} ${p.time} 分钟</div>
      <h3>${esc(p.title)} ${icon('arrow-up-right')}</h3>
      <p>${esc(p.summary || p.tip)}</p></div>
      <div class="lesson-art" aria-hidden="true">${p.id === 'binary-search' ? '<i>2</i><i>4</i><i>7</i><i>9</i><i>12</i>' : icon(groups.find(g => g[0] === p.section)[1])}</div>
    </a>`).join('')}</div>
  </section>
  <section class="home-section"><h2>按分类浏览 <a href="roadmap.html">全部 ${count} 个专题 ${icon('arrow-right')}</a></h2>
    <div class="category-list">${groups.map(([title, symbol, topics], i) => `<a href="roadmap.html#sec-${i + 1}">${icon(symbol)}<strong>${title}</strong><small>${topics.length} 个专题</small></a>`).join('')}</div>
  </section>`;
}

export function layout(page, toc, body) {
  const lab = page.id === 'animations';
  const home = page.id === 'home' || lab;
  const demos = labs.filter(item => item.lesson === page.id);
  const links = toc.map(({ id, title }) => `<a href="#${id}">${esc(title)}</a>`).join('');
  const active = section => page.section === section ? 'class="current"' : '';
  const next = pages[(pages.indexOf(page) + 1) % pages.length];
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${page.title} · OI-Tutorial，面向信息学竞赛初学者的算法与数据结构图解教程。">
  <title>${home && !lab ? 'OI-Tutorial · 信息学竞赛算法教程' : `${page.title} · OI-Tutorial`}</title>
  ${home && !lab ? `<script>if (/^#sec-\\d+$/.test(location.hash)) location.replace('binary-search.html' + location.search + location.hash);</script>` : ''}
  <link rel="icon" href="assets/logo.svg">
  <script>try { document.documentElement.dataset.theme = localStorage.oiTheme || 'light'; } catch {}</script>
  <link rel="stylesheet" href="assets/katex.min.css">
  <link rel="stylesheet" href="assets/site.css">
  <link rel="stylesheet" href="assets/chat.css">
  <link rel="stylesheet" href="assets/community.css">
  ${home ? '<link rel="stylesheet" href="assets/home.css">' : ''}
  ${lab ? `<link rel="stylesheet" href="assets/lab.css?v=polish1">
  <link rel="stylesheet" href="assets/persistent-view.css"><link rel="stylesheet" href="assets/array-polish.css"><link rel="stylesheet" href="assets/tree-polish.css"><link rel="stylesheet" href="assets/graph-polish.css">
  <script defer src="assets/persistent-view.js"></script><script defer src="assets/array-polish.js"></script><script defer src="assets/tree-polish.js"></script>
  <link rel="stylesheet" href="assets/dp-view.css"><link rel="stylesheet" href="assets/dp-canvas.css">
  <script defer src="assets/dp-sequence.js"></script><script defer src="assets/dp-table.js"></script><script defer src="assets/dp-graph.js"></script><script defer src="assets/dp-canvas.js"></script><script defer src="assets/dp-view.js"></script>
  <script type="application/json" id="lab-list">${JSON.stringify(labs)}</script>
  <script defer src="assets/lab-basics.js?v=polish1"></script><script defer src="assets/lab-sorts.js?v=polish1"></script><script defer src="assets/graph-traversal.js?v=polish1"></script><script defer src="assets/graph-weighted.js?v=polish1"></script>
  <script defer src="assets/graph-editor.js?v=polish1"></script><script defer src="assets/structure-basic.js?v=polish1"></script><script defer src="assets/structure-advanced.js?v=polish1"></script><script defer src="assets/structure-view.js?v=polish1"></script>
  <script defer src="assets/lab-tools.js?v=dp1"></script><script defer src="assets/lab.js?v=dp1"></script>` : ''}
  <script defer src="assets/search.js"></script>
  <script defer src="assets/site.js"></script>
  <script defer src="assets/chat.js"></script>
</head>
<body id="top"${home ? ' class="home"' : ''}>
  <a class="skip" href="#main">跳至正文</a>
  <header><div class="bar">
    ${home ? '' : button('menu', '打开导航', 'menu')}
    <a class="brand" href="index.html"><img src="assets/logo.svg" width="36" height="36" alt="">OI-Tutorial</a>
    <nav class="tabs" aria-label="算法分类">
       ${groups.map(([section], i) => `<a ${active(section)} href="roadmap.html#sec-${i + 1}">${section}</a>`).join('')}<a ${active('学习路线')} href="roadmap.html">学习路线</a><a ${active('动画广场')} href="animations.html">动画广场</a>
    </nav>
    <button id="search" aria-label="搜索文档">${icon('search')}<span>搜索文档…</span><kbd>Ctrl K</kbd></button>
    <button id="chat-open" title="AI 对话" aria-label="AI 对话" aria-controls="chat" aria-expanded="false">${icon('sparkles')}<span>AI 对话</span></button>
    <div class="tools">${button('theme', '切换深色模式', 'moon')}${home ? '' : button('focus', '进入专注阅读', 'maximize')}</div>
  </div></header>
  <div id="shade"></div>
  <div class="shell">
    ${home ? '' : sidebar(page)}
    <main id="main">
      ${lab ? `<article id="lab">${body}</article>` : home ? `<article>${homeContent()}</article>` : `<div class="crumbs"><a href="index.html" aria-label="首页">${icon('house')}</a>${icon('chevron-right')}${page.level ? `<a href="roadmap.html#sec-${groups.findIndex(g => g[0] === page.section) + 1}">${page.section}</a>` : page.section}${page.title === page.section ? '' : `${icon('chevron-right')}<span>${page.title}</span>`}</div>
      <article>
        <h1>${page.title}${page.english ? `<span lang="en">${page.english}</span>` : ''}</h1>
        <div class="meta">${page.level ? `<a href="roadmap.html#difficulty" aria-label="${difficulty(page.level).label}，查看难度说明">${levelBadge(page.level)}</a>` : ''}<span>${icon('clock')}约 ${page.time} 分钟</span>${page.prereq ? `<span>${icon('book-open')}前置知识：${page.prereq}</span>` : ''}</div>
        <details class="mobile-toc"><summary>${icon('list')}本文目录${icon('chevron-down')}</summary>${links}</details>
       ${demos.length ? `<nav class="lab-links" aria-label="动画演示">${icon('play')} ${demos.map(d => `<a href="animations.html#${d.id}">${d.title}动画</a>`).join('')}</nav>` : ''}
       ${body}
      </article>`}
      ${lab ? '' : community(page)}
      <footer>
        <a href="#top">${icon('arrow-up')}返回顶部</a>
        <a class="repo-link" href="https://github.com/0xcjy/OI-Tutorial" target="_blank" rel="noopener noreferrer">${icon('github')}GitHub · 0xcjy/OI-Tutorial</a>
        ${home ? '' : `<a href="${next.file}">${next.title}${icon('arrow-right')}</a>`}
      </footer>
    </main>
    ${home ? '' : `<aside class="right"><div class="outline">
      <h2>${icon('list')}本文目录</h2><nav aria-label="本文目录">${links}</nav>
      <div class="tip"><img src="assets/reader.svg" alt="" width="160" height="110"><strong>学习提示</strong><p>${page.tip}</p></div>
    </div></aside>`}
     ${chat(page)}
  </div>
  ${lab ? '' : '<script defer src="assets/community.js"></script>'}
  <button id="ask-ai" hidden>${icon('sparkles')}问 AI</button>
  <dialog id="finder" aria-label="搜索文档">
    <div class="query">${icon('search')}<input type="search" aria-label="搜索关键词" placeholder="搜索教程、章节和专题…" autocomplete="off"><button id="esc">Esc</button></div>
    <div id="results"></div>
  </dialog>
  <template id="appearance">${icon('sun')}${icon('moon')}${icon('maximize')}${icon('minimize')}</template>
</body></html>`;
}
