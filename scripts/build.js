import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { Marked, Renderer } from 'marked';
import markedKatex from 'marked-katex-extension';
import { createHighlighter } from 'shiki';
import { labs, groups, pages, topicURL, levels, difficulty } from './catalog.js';
import { icon, layout, esc, levelBadge } from './layout.js';

const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const highlighter = await createHighlighter({ langs: ['cpp'], themes: ['github-light', 'github-dark'] });
const search = [];
const out = 'dist';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync('assets', `${out}/assets`, { recursive: true });
cpSync('node_modules/katex/LICENSE', `${out}/assets/katex-license.txt`);
for (const name of ['fonts', 'katex.min.css', 'katex.min.js', 'contrib/auto-render.min.js']) {
  cpSync(`node_modules/katex/dist/${name}`, `${out}/assets/${name}`, { recursive: true });
}

function difficultyGuide() {
  return `<section id="difficulty" aria-label="学习难度说明"><strong>学习难度说明</strong><p>难度分为 L1 至 L8，表示具备所列前置知识后，独立理解并实现正文主算法的门槛。不与做题平台的题色或评分直接换算，也不按篇幅或最难的练习定级。</p><dl>${levels.map(({ name, description }) =>
    `<div><dt>${levelBadge(name)}</dt><dd>${description}</dd></div>`).join('')}</dl></section>`;
}

function roadmap() {
  return groups.map(([group, , topics]) => `## ${group}\n\n<div class="topic-grid">` + topics.map(([id, title]) => {
    const published = pages.find(p => p.id === id);
    if (!published) search.push({ title, section: `学习路线 · ${group}`, url: topicURL(id), text: '' });
    return published ? `<a class="topic" id="${id}" href="${topicURL(id)}"><span>${esc(title)}</span>${levelBadge(published.level)}${icon('arrow-right')}</a>`
      : `<span class="topic" id="${id}">${esc(title)}</span>`;
  }).join('') + '</div>').join('\n\n');
}

for (const page of pages) {
  if (page.id === 'home') {
    writeFileSync(`${out}/${page.file}`, layout(page, [], ''));
    search.push({ title: page.title, section: 'OI-Tutorial', url: page.file, text: '教程首页 信息学竞赛 算法与数据结构' });
    continue;
  }
  if (page.id === 'animations') {
    for (const { id, title, desc, group } of labs) {
      search.push({title: `${title}动画`, section: page.title, url: `${page.file}#${id}`, text: `${group} ${desc} ${id}`});
    }
  }
  const raw = read(`docs/${page.id}.md`);
  const toc = [];
  const md = new Marked(markedKatex({ throwOnError: true, nonStandard: true }), {
    renderer: {
      heading({ depth, text, tokens }) {
        if (depth < 2) throw Error('一级标题由站点生成');
        const id = `sec-${toc.length + 1}`;
        if (depth === 2) toc.push({ title: text, id });
        return `<h${depth}${depth === 2 ? ` id="${id}"` : ''}>${this.parser.parseInline(tokens)}</h${depth}>`;
      },
      code({ text, lang }) {
        const html = lang === 'cpp' ? highlighter.codeToHtml(text, { lang, themes: { light: 'github-light', dark: 'github-dark' } }) : `<pre><code>${esc(text)}</code></pre>`;
        return `<div class="code"><div class="code-head">${lang === 'cpp' ? 'C++' : esc(lang || '文本')}<button class="copy" aria-label="复制代码">${icon('copy')}<span>复制</span></button></div>${html}</div>`;
      },
      blockquote({ tokens }) {
        return `<aside class="note">${icon('lightbulb') }<div>${this.parser.parse(tokens)}</div></aside>`;
      },
      table(token) {
        return `<div class="scroll">${Renderer.prototype.table.call(this, token)}</div>`;
      }
    }
  });
  const source = raw.replace(/^@difficulty$/m, difficultyGuide).replace(/^@roadmap$/m, roadmap).replace(/^@include ([\w./-]+)$/gm, (_, path) => {
    const lang = { cpp: 'cpp', in: '样例输入', ans: '样例输出' }[path.split('.').at(-1)];
    const content = read(`docs/${path}`).trimEnd();
    if (lang) return `\`\`\`${lang}\n${content}\n\`\`\``;
    if (!path.endsWith('.html')) throw Error(`不支持的引用：${path}`);
    return content;
  });
  if (/(?:语言审校记录|审稿记录|内部审校|作者提示：)/u.test(source)) {
    throw Error(`请将审校记录和作者提示移出公开正文：${page.id}`);
  }
  const body = md.parse(source);
  const parts = raw.split(/^## .+$/gm);
  const label = page.level ? difficulty(page.level).label : '';
  search.push({ title: page.title, section: page.section, level: label, url: page.file, text: `${label} ${page.tags || ''} ${parts[0]}` });
  parts.slice(1).forEach((text, i) => search.push({ title: toc[i].title, section: page.title, url: `${page.file}#${toc[i].id}`, text: text.replace(/<[^>]+>|@include .+|```[\s\S]*?```/g, '') }));
  writeFileSync(`${out}/${page.file}`, layout(page, toc, body));
}
writeFileSync(`${out}/assets/search.js`, `window.searchIndex=${JSON.stringify(search)};`);
highlighter.dispose();
console.log(`已生成 ${pages.length} 个静态页面 → dist/`);
