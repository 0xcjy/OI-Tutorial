const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
const drawer = $('#sidebar');
const finder = $('#finder');
const input = $('#finder input');
const results = $('#results');

const filters = $('.level-filter');
if (filters) {
  filters.hidden = false;
  filters.onclick = event => {
    const selected = event.target.closest('button');
    if (!selected) return;
    const level = selected.dataset.filter;
    for (const btn of filters.querySelectorAll('button')) btn.setAttribute('aria-pressed', btn === selected);
    for (const lesson of $$('.lesson')) lesson.hidden = level !== 'all' && lesson.dataset.level !== level;
  };
}

function updateButton(selector, label, icon) {
  const button = $(selector);
  button.title = label;
  button.setAttribute('aria-label', label);
  button.replaceChildren($('#appearance').content.querySelector('.i-' + icon).cloneNode(true));
}

function theme() {
  const dark = root.dataset.theme === 'dark';
  updateButton('#theme', dark ? '切换浅色模式' : '切换深色模式', dark ? 'sun' : 'moon');
}
theme();
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.oiTheme = root.dataset.theme; } catch {}
  theme();
};
if ($('#focus')) $('#focus').onclick = () => {
  const active = root.classList.toggle('focused');
  updateButton('#focus', active ? '退出专注阅读' : '进入专注阅读', active ? 'minimize' : 'maximize');
};
function menu(open) {
  if (!drawer) return;
  root.classList.toggle('menu-open', open);
  $('#menu').setAttribute('aria-expanded', open);
  $('header').inert = open;
  $('main').inert = open || (!$('#chat').hidden && matchMedia('(max-width: 900px)').matches);
  if (open) $('#close-menu').focus();
}
if (drawer) {
  $('#menu').onclick = () => menu(true);
  $('#close-menu').onclick = $('#shade').onclick = () => menu(false);
  drawer.onclick = e => { if (e.target.closest('a')) menu(false); };
  matchMedia('(max-width: 900px)').onchange = () => menu(false);
  $('.mobile-toc').onclick = e => { if (e.target.closest('a')) $('.mobile-toc').open = false; };
}

const headings = $$('#main > article h2');
const anchors = $$('.outline nav a');
const grids = $$('.topic-grid');
const tabs = $$('.tabs > a');
let currentGrid;
function revealTab() {
  const tab = $('.tabs .current');
  if (!tab) return;
  const bar = tab.parentElement;
  bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
}
function showTopics(index) {
  const grid = grids[index];
  if (!grid || grid === currentGrid) return;
  currentGrid = grid;
  $('.side-title span').textContent = headings[index].textContent + ' · 主题';
  $('#sidebar nav').replaceChildren(...Array.from(grid.children, topic => {
    const link = document.createElement('a');
    link.className = 'topic-link';
    link.href = topic.getAttribute('href') || '#' + topic.id;
    link.textContent = topic.firstElementChild?.textContent || topic.textContent;
    const label = topic.querySelector('.level');
    if (label) link.dataset.level = label.textContent;
    if (link.hash && link.hash === location.hash) link.setAttribute('aria-current', 'location');
    return link;
  }));
  drawer.scrollTop = 0;
}
function highlight() {
  const cutoff = $('header').offsetHeight + 46;
  let index = headings.findLastIndex(h => h.getBoundingClientRect().top <= cutoff);
  if (scrollY + innerHeight >= root.scrollHeight - 2) index = headings.length - 1;
  if (grids.length) {
    const targeted = $('article .topic:target, article h2:target');
    if (targeted && targeted.getBoundingClientRect().top >= $('header').offsetHeight && targeted.getBoundingClientRect().top < innerHeight) {
      index = targeted.matches('h2') ? headings.indexOf(targeted) : grids.indexOf(targeted.parentElement);
    }
    showTopics(Math.max(0, index));
    const active = tabs[index < 0 ? grids.length : index];
    if (active && !active.classList.contains('current')) {
      tabs.forEach(a => a.classList.toggle('current', a === active));
      revealTab();
    }
  }
  anchors.forEach((a, i) => a.classList.toggle('selected', i === Math.max(0, index)));
}
addEventListener('hashchange', () => {
  highlight();
  for (const a of $$('#sidebar a.topic-link')) {
    if (a.hash && a.hash === location.hash) a.setAttribute('aria-current', 'location');
    else if (a.getAttribute('aria-current') === 'location') a.removeAttribute('aria-current');
  }
});
addEventListener('scroll', highlight, { passive: true });
addEventListener('resize', () => { highlight(); revealTab(); });
highlight();
revealTab();

for (const btn of $$('.copy')) btn.onclick = async () => {
  const code = btn.closest('.code').querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    btn.lastElementChild.textContent = '已复制';
  } catch {
    getSelection().selectAllChildren(code);
    btn.lastElementChild.textContent = document.execCommand('copy') ? '已复制' : '请手动复制';
  }
  setTimeout(() => { btn.lastElementChild.textContent = '复制'; }, 1800);
};

function matches() {
  const words = input.value.toLowerCase().trim().split(/\s+/);
  const list = window.searchIndex.filter(item => words[0] ? words.every(word =>
    `${item.title} ${item.section} ${item.text}`.toLowerCase().includes(word)) : !item.url.includes('#'));
  list.sort((a, b) => Number(b.title.toLowerCase().includes(words[0])) - Number(a.title.toLowerCase().includes(words[0])));
  results.replaceChildren();
  const hint = document.createElement('p');
  hint.textContent = !words[0] ? '站内文档' : list.length ? `找到 ${list.length} 个结果` : '没有找到匹配内容，试试「二分」或「代码」。';
  results.append(hint);
  list.forEach((item, i) => {
    const a = document.createElement('a');
    a.href = item.url;
    a.textContent = item.title;
    const small = document.createElement('small');
    small.textContent = [item.section, item.level].filter(Boolean).join(' · ');
    a.append(small);
    a.onclick = () => finder.close();
    if (!i) a.className = 'chosen';
    results.append(a);
  });
  results.scrollTop = 0;
}
$('#search').onclick = () => {
  menu(false);
  input.value = '';
  matches();
  finder.showModal();
  input.focus();
};
input.oninput = matches;
$('#esc').onclick = () => finder.close();
finder.onclick = e => { if (e.target === finder) finder.close(); };
input.onkeydown = e => {
  const current = $('#results .chosen');
  if (!current || e.isComposing) return;
  if (e.key === 'Enter') current.click();
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const items = $$('#results a');
    const next = items[(items.indexOf(current) + (e.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length];
    current.className = '';
    next.className = 'chosen';
    next.scrollIntoView({ block: 'nearest' });
  }
};
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!finder.open) $('#search').click();
  }
  if (e.key === 'Escape' && !finder.open) {
    menu(false);
  }
});
