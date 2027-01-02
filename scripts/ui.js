import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { labs, groups, pages, difficulty } from './catalog.js';

const channel = process.env.BROWSER_CHANNEL || (process.platform === 'win32' ? 'msedge' : 'chromium');
const browser = await chromium.launch(channel === 'headless-shell' ? {} : { channel });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(Number(process.env.UI_TIMEOUT_MS || 5000));
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', req => errors.push(req.url()));
  const $ = selector => page.locator(selector);
  const size = (width, height = 880) => page.setViewportSize({ width, height });
  for (const { file, level } of pages) {
    await page.goto(pathToFileURL(`dist/${file}`).href);
    await page.evaluate(() => document.fonts.ready);
    const repo = $('footer .repo-link');
    assert.equal(await repo.getAttribute('href'), 'https://github.com/0xcjy/OI-Tutorial');
    assert.ok(await repo.isVisible());
    for (const w of [320, 360, 390, 768, 901, 920, 1061, 1152, 1191, 1280, 1351, 1366, 1440, 1501]) {
      await size(w);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), w, `${file} 在 ${w}px 溢出`);
      if (w > 900) assert.ok(await $('.tabs').evaluate(nav => nav.scrollWidth <= nav.clientWidth), `${w}px 顶栏被截断`);
    }
    const unrendered = (await $('article').innerText()).match(/^.*(?:\$|\*\*|^@include).*$/m);
    assert.equal(unrendered, null, `未渲染的内容：${file} · ${unrendered?.[0].slice(0, 180)}`);
    if (file !== 'index.html') assert.equal(await $('article h2').count(), await $('.outline a').count());
    assert.equal(await page.evaluate(() => [...document.images].every(img => img.naturalWidth > 0)), true);
    if (level) {
      assert.equal(await $('.meta .level').innerText(), difficulty(level).label);
      const links = await $('article a[href^="https://www.luogu.com.cn/problem/"], article a[href^="https://cses.fi/problemset/task/"], article a[href^="https://atcoder.jp/contests/"], article a[href^="https://codeforces.com/problemset/problem/"]').evaluateAll(items => items.map(a => a.href));
      assert.ok(new Set(links).size >= (['centroid-node.html', 'rotating-calipers.html', 'closest-pair.html', 'segment-tree-divide.html'].includes(file) ? 2 : 3), `${file} 缺少练习题`);
      const pictures = await $('article img[src$=".svg"]').all();
      const light = [];
      for (const pic of pictures) light.push(await pic.screenshot());
      await $('#theme').click();
      for (const [i, pic] of pictures.entries()) {
        const name = (await pic.getAttribute('src')).split('/').at(-1);
        const dark = await pic.screenshot({ path: `.test/${name}.png` });
        assert.ok(!dark.equals(light[i]), `${name} 未响应主题切换`);
      }
      await $('#theme').click();
    }
  }
  await size(360);
  const labURL = pathToFileURL('dist/animations.html').href;
  await page.goto(labURL);
  assert.equal(await $('.lab-cards a').count(), labs.length);
  await $('.lab-search input').fill('快');
  assert.equal(await $('.lab-cards a:visible').count(), 1);
  await $('.lab-search input').fill('');
  const act = name => $(`#lab [data-act="${name}"]`);
  // 取交换中途的实际坐标，确保暂停冻结运动，且数组下标不随值一起走。
  await page.goto(`${labURL}#bubble-sort`);
  await $('.lab-col').first().waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await $('#lab-root.no-motion').waitFor();
  await $('[data-motion]').click();
  await page.reload();
  await $('.lab-col').first().waitFor();
  assert.equal(await $('#lab-root.no-motion').count(), 0);
  await $('.lab-player .lab-buttons select').selectOption({index:0});
  const firstBar = () => $('.lab-col').first().evaluate(el => el.getBoundingClientRect().left);
  const startX = await firstBar();
  await act('next').click();
  await act('next').click();
  const midX = await page.evaluate(async () => {
    const play = document.querySelector('[data-act=play]');
    const el = document.querySelector('.lab-col');
    play.click();
    const swap = el.getAnimations()[0];
    const moves = document.querySelector('#lab-visual').getAnimations({subtree:true});
    for (const move of moves) move.currentTime = swap.effect.getTiming().duration / 2;
    play.click();
    await Promise.all(moves.map(move => move.ready));
    if (swap.playState !== 'paused') throw Error('暂停未冻结元素');
    return el.getBoundingClientRect().left;
  });
  assert.ok(midX > startX);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.ok(Math.abs(await firstBar() - midX) < .1);
  await $('.lab-player .lab-buttons select').selectOption({index:5});
  await page.evaluate(async () => {
    const play = document.querySelector('[data-act=play]');
    const swap = document.querySelector('.lab-col').getAnimations()[0];
    play.click();
    await swap.finished;
    play.click();
  });
  assert.ok(await firstBar() > midX);
  await act('first').click();
  await $('.lab-player .lab-buttons select').selectOption({index:2});
  await $('[data-auto]').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await $('#lab-root:not(.no-motion)').waitFor();
  for (const { id, title } of labs.filter(x=>!x.graph&&!x.structure&&!x.dp)) {
    await page.goto(`${labURL}#${id}`);
    await page.waitForFunction(t => document.querySelector('#lab h1')?.textContent === t, title);
    await $('#lab-input [name=a]').fill('-3, 0, 0, 6, 8, 12');
    await $('#lab-input .primary').click();
    assert.equal(await $('#lab [role=alert]').innerText(), '');
    assert.equal(await $('.lab-col').count(), 6);
    await act('next').click();
    const note = await $('.lab-note').innerText();
    await act('last').click();
    assert.equal(await $('.lab-note strong').innerText(), '完成');
    assert.equal(await $('.lab-lines .live').count(), 1);
    await act('first').click();
    await page.keyboard.press('ArrowRight');
    assert.equal(await $('.lab-note').innerText(), note);
    await act('back').click();
    assert.ok(await act('first').isDisabled());
    await act('round').click();
    assert.ok(await act('back').isEnabled());
    await $('#theme').click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await $('#theme').click();
  }
  await $('#lab-input [name=a]').fill('1,2.5');
  await $('#lab-input .primary').click();
  assert.match(await $('#lab [role=alert]').innerText(), /整数/);
  await $('#lab [data-sample=random]').click();
  await act('play').click();
  await act('play').click();
  assert.ok(await act('back').isEnabled());
  for (const {id,title} of labs.filter(x=>x.graph)) {
    await page.goto(`${labURL}#${id}`);
    await page.waitForFunction(t=>document.querySelector('#lab h1')?.textContent===t,title);
    assert.ok(await $('.graph-canvas [data-node]').count()>=6);
    await act('next').click();
    const first = await $('.lab-note').innerText();
    await act('back').click();
    await act('next').click();
    assert.equal(await $('.lab-note').innerText(),first);
    await act('last').click();
    assert.equal(await $('.lab-note strong').innerText(),'完成');
    await $('[data-g=random]').click();
    assert.equal(await $('.graph-canvas [data-node]').count(),7);
    await $('#theme').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360);
    await $('#theme').click();
  }
  await page.goto(`${labURL}#dijkstra`);
  await $('#graph-input summary').click();
  const data = $('.graph-data textarea');
  await data.fill('3 2 1 3\n1 2 -1\n2 3 2');
  await $('[data-g=import]').click();
  assert.match(await $('#graph-input [role=alert]').innerText(),/边权/);
  await data.fill('3 2 1 3\n1 2 4\n2 3 2');
  await $('[data-g=import]').click();
  await act('last').click();
  assert.match(await $('.lab-note').innerText(),/最短距离为 6/);
  await $('[data-mode=edge]').click();
  await $('[data-node="1"] circle').click();
  await $('[data-node="3"] circle').click();
  assert.match(await data.inputValue(),/1 3 1$/);
  await $('[data-g=undo]').click();
  assert.equal(await $('.graph-canvas [data-edge]').count(),2);
  for (const {id,title} of labs.filter(x=>x.structure)) {
    await page.goto(`${labURL}#${id}`);
    await page.waitForFunction(t=>document.querySelector('#lab h1')?.textContent===t,title);
    await act('last').click();
    assert.equal(await $('.lab-note strong').first().innerText(),'完成');
    assert.ok(await $('.ds-view .ds-node').count()>0);
    await act('back').click();
    await $('[data-tool=quiz]').click();
    await $('.lab-challenge button').first().click();
    assert.ok(await $('.lab-challenge p').innerText());
    await act('first').click();
    await $('[data-tool=nextOp]').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360,id);
  }
  for(const {id,title} of labs.filter(x=>x.dp)) {
    await page.goto(`${labURL}#${id}`);
    await page.waitForFunction(t=>document.querySelector('#lab h1')?.textContent===t,title);
    await act('next').click();
    await act('back').click();
    await act('last').click();
    assert.match(await $('.dp-solution').innerText(),/答案/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360,id);
    await $('.dp-row button:not(.empty):not(.unused)').first().click();
    await $('[data-dp=return]').click();
    if(await $('[data-dp=counter]').count()) {
      await $('[data-dp=counter]').click();
      assert.ok(await $('[data-dp=error]').isVisible(),id);
      assert.match(await $('.dp-solution').innerText(),/正确答案/);
    }
  }
  await page.goto(`${labURL}#knapsack-01`);
  await act('last').click();
  await $('[data-cell="3,7"]').click();
  assert.match(await $('.dp-analysis').innerText(),/9/);
  assert.ok(await $('.dp-arrows path').count()>=2);
  await $('[data-dp=goto]').click();
  await $('[data-mode-dp=rolling]').click();
  await act('last').click();
  assert.match(await $('.dp-solution').innerText(),/答案：12/);
  await page.goto(`${labURL}#persistent-segment`);
  await $('[data-version="1"]').click();
  assert.equal(await $('.pst-node.fresh').count(),4);
  await $('[data-pst=query]').click();
  assert.equal(await $('.pst-options input').last().inputValue(),'3');
  assert.match(await $('.pst-brief').innerText(),/5 − 1 = 4/);
  await act('last').click();
  assert.match(await $('.pst-brief').innerText(),/第 3 小的值为 2/);
  await $('[data-pst=history]').click();
  await $('[data-version="4"]').click();
  const pids=await $('.pst-node').evaluateAll(nodes=>nodes.map(n=>n.dataset.pid).filter(x=>x!=='0'));
  assert.equal(new Set(pids).size,pids.length);
  assert.ok(await $('.pst-node.shared:not([data-pid="0"])').count()>0);
  await $('.canvas-toggle').click();
  assert.ok(await $('.lab-source').isVisible());
  await page.goto(`${labURL}#heap`);
  await $('#ds-input [name=args]').fill('82');
  await $('#ds-input .ds-controls .primary').click();
  await act('last').click();
  assert.match(await $('.ds-history div').last().innerText(),/82/);
  await $('[data-ds=undo]').click();
  assert.ok(!(await $('.ds-history').innerText()).includes('82'));
  await $('[data-tool=teach]').click();
  await $('[data-tool=code]').click();
  assert.ok(await $('.lab-source').isHidden());
  await $('[data-tool=exit]').click();
  await page.goto(`${labURL}#dsu`);
  await $('[data-tool=compare]').click();
  assert.equal(await $('.compare-panes>div').count(),2);
  await $('[data-tool=stopCompare]').click();
  await page.goto(pathToFileURL('dist/virtual-tree.html').href);
  const vt = key => $(`#vt-demo [data-${key}]`);
  for (const [steps, edges, length] of [[4, 2, 3], [6, 3, 3], [2, 1, 1]]) {
    if (steps === 6) await $('#vt-demo input[value="2"]').check();
    if (steps === 2) await $('#vt-demo input[value="3"]').uncheck();
    for (let i = 0; i < steps; ++i) await vt('next').click();
    assert.ok(await vt('next').isDisabled());
    assert.equal(await vt('tree').locator('line').count(), 3 + edges);
    assert.ok((await vt('stack').innerText()).endsWith(`总长度 ${length}`));
    await vt('back').click();
    assert.ok(await vt('next').isEnabled());
  }
  await vt('reset').click();
  assert.ok(await vt('back').isDisabled());
  await page.goto(pathToFileURL('dist/point-tree.html').href);
  const pt = key => $(`#pt-demo [data-${key}]`);
  for (const [i, distance] of [2, 1, 2, 0, 3, 3, 4].entries()) {
    await pt('reset').click();
    for (let k = 0; k < i; ++k) await pt('next').click();
    await pt('mark').click();
    assert.ok((await pt('result').innerText()).endsWith(`最短距离为 ${distance}。`));
  }
  await pt('back').click();
  await pt('mark').click();
  assert.match(await pt('result').innerText(), /最短距离为 3。/);
  await pt('reset').click();
  assert.match(await pt('result').innerText(), /−1/);
  await page.goto(pathToFileURL('dist/topological-sort.html').href);
  const pick = u => $(`.topo-demo [data-pick="${u}"]`);
  const topo = selector => $(`.topo-demo ${selector}`);
  assert.ok(await pick(1).isEnabled());
  assert.ok(await pick(4).isDisabled());
  await pick(6).press('Enter');
  await pick(1).click();
  await pick(2).click();
  assert.equal(await pick(4).innerText(), '4 · 入度 1');
  assert.ok(await pick(4).isDisabled());
  await topo('[data-back]').click();
  assert.equal(await pick(4).innerText(), '4 · 入度 2');
  for (const u of [3, 2, 4, 5]) await pick(u).click();
  assert.equal(await topo('[data-order]').innerText(), '6 → 1 → 3 → 2 → 4 → 5');
  assert.match(await topo('[data-message]').innerText(), /合法拓扑序/);
  await topo('[data-reset]').click();
  assert.equal(await topo('[data-order]').innerText(), '空');
  await topo('[data-cycle]').check();
  assert.ok(await pick(1).isDisabled());
  await pick(6).click();
  assert.match(await topo('[data-message]').innerText(), /图中有环/);
  const lightTopo = await $('.topo-demo').screenshot();
  await $('#theme').click();
  assert.ok(!lightTopo.equals(await $('.topo-demo').screenshot({ path: '.test/topological-sort-mobile.png' })));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await topo('[data-cycle]').uncheck();
  assert.ok(await pick(1).isEnabled());
  await page.goto(pathToFileURL('dist/deque.html').href);
  const deque = name => $(`.deque-demo .deque-demo-${name}`);
  await deque('next').press('Enter');
  await deque('next').click();
  assert.match(await deque('order').innerText(), /l = 3.*4、8/);
  await deque('prev').click();
  assert.match(await deque('order').innerText(), /l = 0.*顺序：8/);
  await deque('case').selectOption('one');
  await deque('next').click();
  await deque('next').click();
  assert.match(await deque('note').innerText(), /已满/);
  await deque('reset').click();
  assert.ok(await deque('prev').isDisabled());
  for (const [file, scenario, count, reason, out] of [
    ['monotone-stack.html', 'equal', 3, /第一次遇到更大的值/, '3、3、0'],
    ['monotone-queue.html', 'both', 4, /队首删去 2.*队尾删去 3/, '1、1、2']
  ]) {
    await page.goto(pathToFileURL(`dist/${file}`).href);
    const mono = name => $(`.mono-demo [data-${name}]`);
    await mono('scenario').selectOption(scenario);
    await mono('next').press('Enter');
    for (let i = 1; i < count; ++i) await mono('next').click();
    assert.match(await mono('status').innerText(), reason);
    assert.ok((await mono('output').innerText()).endsWith(out));
    assert.ok(await mono('next').isDisabled());
    await mono('prev').click();
    assert.ok(await mono('next').isEnabled());
    const light = await $('.mono-demo').screenshot();
    await $('#theme').click();
    assert.ok(!light.equals(await $('.mono-demo').screenshot()));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await $('#theme').click();
    await mono('reset').click();
    assert.ok(await mono('prev').isDisabled());
  }
  for (const [file, scenarios] of [
    ['treap', [['rotate', '4', '3', 5], ['split', '3', '3', 2]]],
    ['splay', [['same', '4', '1', 2], ['opposite', '4', '3', 2], ['single', '4', '2', 1]]]
  ]) {
    await page.goto(pathToFileURL(`dist/${file}.html`).href);
    const demo = $('.tree-demo');
    const get = name => demo.locator(`[data-tree-${name}]`);
    const roots = () => get('nodes').getAttribute('data-roots');
    for (const [scenario, start, end, steps] of scenarios) {
      await get('case').selectOption(scenario);
      assert.equal(await roots(), start);
      await get('next').press('Enter');
      if (scenario === 'split') assert.equal(await roots(), '3,4');
      if (scenario === 'same') assert.equal(await roots(), '2');
      if (scenario === 'opposite') assert.match(await get('desc').textContent(), /4 的左孩子是 3/);
      for (let i = 1; i < steps; ++i) await get('next').click();
      assert.equal(await roots(), end);
      assert.ok(await get('next').isDisabled());
      await get('prev').click();
      assert.ok(await get('next').isEnabled());
      if (steps === 1) {
        assert.ok(await get('reset').isDisabled());
        await get('next').click();
      }
      await get('reset').click();
      assert.equal(await roots(), start);
      assert.ok(await get('prev').isDisabled());
    }
    const light = await demo.screenshot();
    await $('#theme').click();
    assert.ok(!light.equals(await demo.screenshot()));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await $('#theme').click();
  }
  for (const file of ['complexity', 'enumeration', 'discretization', 'gcd']) {
    await page.goto(pathToFileURL(`dist/${file}.html`).href);
    const images = await $('article img[src$=".svg"]').all();
    assert.ok(images.length > 0, `${file} 缺少 SVG 插图`);
    for (const image of images) {
      assert.ok(await image.getAttribute('alt'), `${file} 的 SVG 缺少替代文字`);
    }
  }
  for (const file of ['recursion', 'backtracking', 'flood-fill', 'trie', 'sort', 'bitwise',
    'linked-list', 'divide', 'sparse-table']) {
    await page.goto(pathToFileURL(`dist/${file}.html`).href);
    const demo = $(`.starter-demo[data-demo="${file}"]`);
    const button = name => demo.getByRole('button', { name, exact: true });
    const status = demo.getByRole('status');
    const [prev, next, reset] = ['上一步', '下一步', '重置'].map(button);
    const select = demo.locator('select');
    const sceneIds = await select.locator('option').evaluateAll(opts => opts.map(o => o.value));
    for (const scene of sceneIds.length ? sceneIds : [null]) {
      if (scene !== null) await select.selectOption(scene);
      const svg = demo.locator('.starter-svg[role="img"]');
      assert.ok(await svg.isVisible(), `${file} ${scene} 缺少专用图形`);
      assert.ok(await svg.getAttribute('aria-label'));
      const initial = await status.innerText();
      const match = initial.match(/^第 1 \/ (\d+) 步/);
      assert.ok(match && Number(match[1]) >= 3, `${file} ${scene}: ${initial}`);
      assert.ok(await prev.isDisabled());
      await next.press('Enter');
      assert.match(await status.innerText(), /^第 2 \/ /);
      await prev.click();
      assert.equal(await status.innerText(), initial);
      await next.click();
      assert.ok(await reset.isEnabled());
      await reset.click();
      assert.equal(await status.innerText(), initial);
      assert.ok(await reset.isDisabled());
      await next.evaluate((button, count) => {
        for (let i = 1; i < count; ++i) button.click();
      }, Number(match[1]));
      assert.ok(await next.isDisabled());
      const result = {
        'range-sum': /返回 7/,
        permutations: /六个排列已全部输出/,
        'four-neighbors': /共 2 块/,
        'eight-neighbors': /共 1 块/,
        'prefix-tree': /ant 的 fin 由 2 变 1/,
        cross: /整段答案为 6/,
        '2-6': /最大值得 8/,
        '3-6': /最大值得 8/,
        '2-2': /最大值得 -2/,
        bubble: /3A 仍在 3B 前/,
        selection: /3B 在 3A 前/,
        insertion: /3A 仍在 3B 前/,
        switches: /十进制值 1/,
        operators: /更高位也会翻转/,
        shifts: /5 等于 10 整除 2/,
        'insert-delete': /0 不是待删结点/,
        'wrong-order': /4 指回自己/,
      }[scene ?? ({ recursion: 'range-sum', backtracking: 'permutations', trie: 'prefix-tree', divide: 'cross' })[file]];
      if (result) assert.match(await status.innerText(), result);
      await reset.click();
      assert.equal(await status.innerText(), initial);
    }
    const light = await demo.screenshot();
    await $('#theme').click();
    assert.ok(!light.equals(await demo.screenshot()), `${file} 演示未响应主题切换`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await $('#theme').click();
  }
  await size(360);
  await page.goto(pathToFileURL('dist/convex-hull.html').href);
  const hull = $('#hull-demo');
  const hullNext = hull.getByRole('button', { name: '下一步' });
  await hullNext.press('Enter');
  assert.equal(await hull.getAttribute('data-step'), '1');
  await hull.press('ArrowLeft');
  assert.equal(await hull.getAttribute('data-step'), '0');
  await hullNext.evaluate(button => { for (let i = 0; i < 4; ++i) button.click(); });
  assert.match(await hull.getByRole('status').innerText(), /弹出 D/);
  await hullNext.evaluate(button => { for (let i = 0; i < 4; ++i) button.click(); });
  assert.match(await hull.getByRole('status').innerText(), /下链为 A、E、F/);
  await hull.getByRole('button', { name: '重置' }).click();
  assert.equal(await hull.getAttribute('data-step'), '0');
  const hullLight = await hull.screenshot();
  await $('#theme').click();
  assert.ok(!hullLight.equals(await hull.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await size(360);
  await page.goto(pathToFileURL('dist/rerooting.html').href);
  const rr = $('#rr-demo');
  await rr.getByRole('button', { name: '根 2' }).click();
  assert.match(await rr.locator('[data-sum]').innerText(), /根 2 · 距离和 9/);
  await rr.press('ArrowLeft');
  assert.match(await rr.locator('[data-sum]').innerText(), /根 1 · 距离和 12/);
  await rr.press('ArrowRight');
  assert.match(await rr.locator('[data-step]').innerText(), /各近 1.*各远 1/);
  await rr.getByRole('button', { name: '重置' }).click();
  assert.match(await rr.locator('[data-sum]').innerText(), /根 1 · 距离和 12/);
  const rrLight = await rr.screenshot();
  await $('#theme').click();
  assert.ok(!rrLight.equals(await rr.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await size(360);
  await page.goto(pathToFileURL('dist/persistent-segment.html').href);
  const pst = $('.pst-demo');
  const pstNext = pst.getByRole('button', { name: '下一步' });
  const pstSelect = pst.locator('select');
  await pst.focus();
  await pst.press('ArrowRight');
  assert.match(await pst.locator('.pst-current').innerText(), /第 2 小/);
  await pst.press('ArrowLeft');
  for (const [index, answer] of [8, 4, 6].entries()) {
    await pstSelect.selectOption({ index });
    await pstNext.click();
    await pstNext.click();
    assert.match(await pst.locator('figcaption').innerText(), new RegExp(`答案为 ${answer}`));
    assert.ok(await pstNext.isDisabled());
  }
  await pst.getByRole('button', { name: '重置' }).click();
  assert.equal(await pstSelect.evaluate(el => el.selectedIndex), 0);
  const pstLight = await pst.screenshot();
  await $('#theme').click();
  assert.ok(!pstLight.equals(await pst.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await size(360);
  for (const [file, selector, nextLabel, prevLabel, expected] of [
    ['min-cost-flow', '#mcf-demo', '下一步', '上一步', /流量 2 · 费用 5/],
    ['segment-tree-divide', '#std-walk', '前进', '回退', /已输出：Yes、No、Yes/]
  ]) {
    await size(360);
    await page.goto(pathToFileURL(`dist/${file}.html`).href);
    const demo = $(selector);
    const caption = demo.locator('figcaption');
    const next = demo.getByRole('button', { name: nextLabel });
    const prev = demo.getByRole('button', { name: prevLabel });
    const initial = await caption.innerText();
    await next.press('Enter');
    assert.notEqual(await caption.innerText(), initial);
    await prev.press('Enter');
    assert.equal(await caption.innerText(), initial);
    await next.evaluate(button => { for (let i = 0; !button.disabled && i < 30; ++i) button.click(); });
    assert.ok(await next.isDisabled());
    assert.match(await demo.innerText(), expected);
    await demo.getByRole('button', { name: '重置' }).click();
    assert.equal(await caption.innerText(), initial);
    const light = await demo.screenshot();
    await $('#theme').click();
    assert.ok(!light.equals(await demo.screenshot()), `${file} 演示未响应主题切换`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await $('#theme').click();
  }
  await page.goto(pathToFileURL('dist/ac-automaton.html').href);
  const ac = $('#ac-automaton');
  const acNext = ac.getByRole('button', { name: '下一步' });
  await acNext.press('Enter');
  assert.equal(await ac.getAttribute('data-state'), 's');
  await acNext.press('ArrowLeft');
  assert.equal(await ac.getAttribute('data-step'), '0');
  await acNext.evaluate(button => { for (let i = 0; i < 3; ++i) button.click(); });
  assert.equal(await ac.locator('.ac-hit').count(), 2);
  await acNext.click();
  assert.equal(await ac.getAttribute('data-state'), 'he');
  assert.equal(await ac.locator('[data-prefix]').innerText(), 'she');
  await acNext.evaluate(button => { for (let i = 0; i < 5; ++i) button.click(); });
  assert.match(await ac.locator('figcaption').innerText(), /he 两次、she 两次、hers 一次/);
  await ac.getByRole('button', { name: '重置' }).click();
  assert.equal(await ac.getAttribute('data-step'), '0');
  const acLight = await ac.screenshot();
  await $('#theme').click();
  assert.ok(!acLight.equals(await ac.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await size(360);
  await page.goto(pathToFileURL('dist/dinic.html').href);
  const dinic = $('#dinic-demo');
  const dinicNext = dinic.getByRole('button', { name: '下一步' });
  await dinicNext.press('Enter');
  assert.equal(await dinic.locator('[data-edge="12"] text').textContent(), '3/2');
  await dinicNext.press('ArrowLeft');
  assert.equal(await dinic.getAttribute('data-step'), '0');
  await dinicNext.evaluate(button => { for (let i = 0; i < 5; ++i) button.click(); });
  assert.match(await dinic.locator('.reason').innerText(), /最大流为 7/);
  await dinic.getByRole('button', { name: '重置' }).click();
  assert.equal(await dinic.getAttribute('data-step'), '0');
  const dinicLight = await dinic.screenshot();
  await $('#theme').click();
  assert.ok(!dinicLight.equals(await dinic.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await size(360);
  await page.goto(pathToFileURL('dist/hld.html').href);
  const hld = $('#hld-path');
  const hldNext = hld.getByRole('button', { name: '下一步' });
  await hldNext.press('Enter');
  assert.match(await hld.locator('.ranges').innerText(), /\[4,4\]/);
  await hldNext.press('ArrowLeft');
  assert.equal(await hld.getAttribute('data-step'), '0');
  await hldNext.evaluate(button => { for (let i = 0; i < 4; ++i) button.click(); });
  assert.match(await hld.locator('.ranges').innerText(), /\[4,4\]、\[7,7\]、\[5,5\]、\[1,2\]/);
  assert.match(await hld.locator('.reason').innerText(), /18/);
  const hldLight = await hld.screenshot();
  await $('#theme').click();
  assert.ok(!hldLight.equals(await hld.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await hld.getByRole('button', { name: '重置' }).click();
  assert.equal(await hld.getAttribute('data-step'), '0');
  await size(360);
  await page.goto(pathToFileURL('dist/parallel-binary-search.html').href);
  const pbs = $('.pbs-trace');
  const pbsNext = pbs.getByRole('button', { name: '下一步' });
  const pbsPrev = pbs.getByRole('button', { name: '上一步' });
  const pbsCaption = pbs.locator('figcaption');
  const pbsInitial = await pbsCaption.innerText();
  await pbsNext.press('Enter');
  assert.match(await pbsCaption.innerText(), /各加 1/);
  await pbsPrev.click();
  assert.equal(await pbsCaption.innerText(), pbsInitial);
  for (const [k, answer] of [['5', '8'], ['3', '4']]) {
    await pbs.locator('select').selectOption(k);
    await pbsNext.evaluate(button => {
      for (let i = 0; i < 50 && !button.disabled; ++i) button.click();
    });
    assert.ok(await pbsNext.isDisabled());
    assert.match(await pbs.locator('.pbs-result').innerText(), new RegExp(`A：${answer}.*B：4.*C：6`));
  }
  await pbs.getByRole('button', { name: '重置' }).click();
  assert.equal(await pbs.locator('select').inputValue(), '5');
  assert.equal(await pbsCaption.innerText(), pbsInitial);
  const pbsLight = await pbs.screenshot();
  await $('#theme').click();
  assert.ok(!pbsLight.equals(await pbs.screenshot()));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await size(1501);
  await page.goto(pathToFileURL('dist/index.html').href);
  assert.equal(await $('.home-hero').count(), 1);
  assert.equal(await $('.demo').count(), 0);
  assert.deepEqual(await $('.lesson').evaluateAll(links => links.map(a => a.getAttribute('href'))), pages.filter(p => p.level).map(p => p.file));
  assert.equal(await $('.category-list a').count(), groups.length);
  await size(390, 844);
  for (const level of new Set(pages.map(p => p.level).filter(Boolean))) {
    await $(`.level-filter [data-filter="${level}"]`).click();
    assert.deepEqual(await $('.lesson:visible').evaluateAll(items => items.map(a => a.getAttribute('href'))), pages.filter(p => p.level === level).map(p => p.file));
  }
  await $('.level-filter [data-filter="all"]').click();
  assert.equal(await $('.lesson:visible').count(), pages.filter(p => p.level).length);
  await page.screenshot({ path: '.test/home-mobile.png' });
  assert.ok(await page.evaluate(() => document.querySelector('.home-art img').getBoundingClientRect().bottom <= document.querySelector('.home-hero p').getBoundingClientRect().top));
  await $('#chat-open').click();
  assert.match(await $('#chat-state').innerText(), /离线阅读/);
  await $('#chat-close').click();
  await size(1440, 960);
  await page.screenshot({ path: '.test/home.png' });
  // Redirecting a legacy bookmark intentionally cancels the home page's asset requests.
  const legacy = await browser.newPage();
  await legacy.goto(pathToFileURL('dist/index.html').href + '#sec-2', { waitUntil: 'commit' });
  await legacy.waitForURL(/binary-search\.html#sec-2$/);
  assert.equal(await legacy.locator('article h2:target').count(), 1);
  await legacy.close();
  await $('.lesson[href="binary-search.html"]').click();
  await page.waitForURL(/binary-search\.html$/);
  await $('.brand').click();
  await page.waitForURL(/index\.html$/);
  await $('#search').click();
  await $('#finder input').fill('二分查找');
  await $('#finder input').press('Enter');
  await page.waitForURL(/binary-search\.html$/);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: '.test/preview.png' });
  await $('#theme').click();
  assert.equal(await $('html').getAttribute('data-theme'), 'dark');
  await $('#theme').click();
  await $('#focus').click();
  assert.equal(await $('#sidebar').isVisible(), false);
  await $('#focus').click();
  assert.equal(await $('.tabs > a').count(), groups.length + 2);
  assert.equal(await $('#sidebar .topic-link').count(), groups[0][2].length);
  assert.equal(await $('.tabs > a').filter({ hasText: '算法基础' }).getAttribute('href'), 'roadmap.html#sec-1');
  for (const [target, answer] of [[21, 8], [20, -1], [4, 2], [3, -1], [12, 5], [25, 9]]) {
    await $('.demo select').selectOption(String(target));
    let steps = 1;
    while (await $('.demo .next').isEnabled()) {
      assert.equal(await $('.found').count(), 0);
      await $('.demo .next').click();
      assert.ok(++steps <= 4);
    }
    assert.ok((await $('figcaption span').innerText()).endsWith(`${answer}。`));
    assert.equal(await $('.found').count(), answer > 0 ? 1 : 0);
    if (steps > 1) await $('.prev').click();
    await $('.reset').click();
    assert.ok(await $('.prev').isDisabled());
  }
  await $('.outline a[href="#sec-6"]').click();
  await $('.copy').first().click();
  await page.waitForFunction(() => document.querySelector('.copy span').textContent !== '复制');
  assert.match(await $('.copy').first().innerText(), /已复制|请手动复制/);
  await $('article details:not(.mobile-toc) summary').first().click();
  assert.equal(await $('article details[open]').count(), 1);
  await page.keyboard.press('Control+k');
  await $('#finder input').fill('SAM');
  await page.keyboard.press('Enter');
  await page.waitForURL(/sam\.html/);
  await size(390);
  await $('.tabs > a').filter({ hasText: '数据结构' }).click();
  await page.waitForURL(/roadmap\.html#sec-2/);
  await $('.side-title span').filter({ hasText: '数据结构' }).waitFor({ state: 'attached' });
  await $('#menu').click();
  await $('#sidebar a').filter({ hasText: /^线段树$/ }).click();
  await page.waitForURL(/\/segment-tree\.html$/);
  assert.ok(await $('#sidebar').isHidden());
  await size(1280);
  for (const [name, , topics] of groups) {
    await $('.tabs > a').filter({ hasText: name }).click();
    await $('.side-title span').filter({ hasText: name }).waitFor();
    assert.deepEqual(await $('#sidebar .topic-link').allTextContents(), topics.map(t => t[1]));
  }
  await size(390);
  await $('.tabs > a').first().click();
  await $('.side-title span').filter({ hasText: '算法基础' }).waitFor({ state: 'attached' });
  await $('#menu').click();
  await $('#sidebar a[href="binary-search.html"]').click();
  await page.waitForURL(/binary-search\.html/);
  await $('.mobile-toc summary').click();
  await $('.mobile-toc a[href="#sec-2"]').click();
  assert.equal(await $('.mobile-toc[open]').count(), 0);
  assert.ok(page.url().endsWith('#sec-2'));
  await size(1440, 960);
  await page.keyboard.press('Control+k');
  await $('#finder input').fill('SAM');
  await $('#finder input').press('Enter');
  await page.waitForURL(/sam\.html$/);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: '.test/sam.png' });
  for (const id of ['P3804', 'SP1811']) {
    const answer = $('article details').filter({ hasText: `展开 ${id} 完整程序` });
    await answer.locator('summary').click();
    assert.equal(await answer.locator('pre').count(), 3);
    assert.match(await answer.locator('pre').first().innerText(), /int main\(\)/);
    await answer.locator('summary').click();
  }
  await $('.sam-ends button').last().click();
  assert.equal(await $('.sam-ends figcaption strong').innerText(), '结束位置集合不同');
  await $('.sam-ends button').first().click();
  assert.equal(await $('.sam-ends figcaption strong').innerText(), '结束位置集合相同');
  const edges = () => $('.sam-edge').evaluateAll(items => items.map(item => item.dataset.edge).sort());
  const transitions = ['1-a-2', '1-b-3 2-b-3', '1-c-4 3-c-4', '1-b-6 4-b-5 6-c-4', '1-c-8 5-c-7 6-c-8 8-b-5'];
  const expected = new Map();
  await $('.sam-reset').click();
  for (let i = 0; i < 5; i++) {
    if (i) await $('.sam-next').click();
    for (const edge of transitions[i].split(' ')) expected.set(edge.slice(0, 3), edge);
    assert.deepEqual(await edges(), [...expected.values()].sort());
    assert.equal(await $('.sam-node').count(), [2, 3, 4, 6, 8][i]);
    if (i >= 2) await $('#sam-graph').screenshot({ path: `.test/sam-step${i + 1}.png` });
  }
  await $('.sam-node[data-id="5"]').press('Enter');
  assert.match(await $('.sam-inspect').innerText(), /cb、bcb、abcb/);
  await $('#sam-graph .sam-tabs button').last().click();
  assert.deepEqual(await edges(), ['2--1', '3--6', '4--8', '5--6', '6--1', '7--8', '8--1']);
  await $('.sam-prev').click();
  assert.deepEqual(await edges(), ['2--1', '3--6', '4--1', '5--6', '6--1']);
  await $('.sam-progress button').last().click();
  await $('#theme').click();
  await size(360);
  await $('#sam-graph').screenshot({ path: '.test/sam-mobile.png' });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await $('#theme').click();
  await $('#chat-open').click();
  assert.match(await $('#chat-state').innerText(), /离线阅读/);
  await $('#chat-close').click();
  const questions = [], feedback = [];
  let loggedIn = false, comments = [];
  await page.route('https://tutorial.invalid/**', async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path === '/api/comments') {
      if (req.method() === 'GET') return route.fulfill({ json: { loggedIn, loginAvailable: true, items: comments, nextBefore: null } });
      const item = { id: 42, body: req.postDataJSON().body, createdAt: Date.now(), mine: true };
      comments.push(item);
      return route.fulfill({ status: 201, json: item });
    }
    if (path === '/api/comments/42' && req.method() === 'DELETE') {
      comments = [];
      return route.fulfill({ json: { deleted: true } });
    }
    if (path === '/api/feedback') {
      feedback.push(req.postDataJSON());
      return route.fulfill({ status: 201, json: { id: 123, received: true } });
    }
    if (path === '/api/community/login') return route.fulfill({ json: { url: 'https://login.0xcjy.top/oauth/authorize?community=1' } });
    if (path !== '/api/ai') return route.fulfill({ path: `dist${path}` });
    if (req.method() === 'GET') return route.fulfill({ json: { local: true, ready: true, loggedIn: true, remaining: 2, limit: 2 } });
    questions.push(req.postDataJSON());
    if (questions.length > 2) return route.fulfill({ status: 429, json: { remaining: 0, error: '今日提问次数已用完' } });
    return route.fulfill({ json: { remaining: 2 - questions.length, answer: '**结束位置**是最后一个字符所在的下标。\n在 `abcbc` 里，`bc` 和 `c` 的结束位置集合都是 $\\{3,5\\}$。\n```cpp\nint n = 5;\n```\n<img src=x onerror=alert(1)>' } });
  });
  await size(1440, 960);
  await page.goto('https://tutorial.invalid/sam.html');
  await $('article > p').first().evaluate(p => getSelection().selectAllChildren(p));
  await $('#ask-ai').click();
  assert.match(await $('#chat-quote span').innerText(), /abcbc/);
  await $('#chat-hints button').first().click();
  await page.screenshot({ path: '.test/chat.png' });
  await $('#chat-input').press('Enter');
  await $('.chat-answer .katex').first().waitFor();
  assert.equal(await $('.chat-answer img').count(), 0);
  assert.equal(await $('.chat-answer pre').innerText(), 'int n = 5;');
  assert.match(questions[0].quote, /abcbc/);
  assert.equal(questions[0].page, 'sam');
  await $('#chat-input').fill('能再举个例子吗？');
  await $('#chat-send').click();
  await $('.chat-answer').nth(1).waitFor();
  assert.equal(questions[1].history.length, 1);
  assert.match(await $('#chat-quota').innerText(), /0 \/ 2/);
  await $('#chat-input').fill('第三问');
  await $('#chat-input').press('Enter');
  await $('#chat-state').filter({ hasText: '已用完' }).waitFor();
  assert.equal(await $('#chat-input').inputValue(), '第三问');
  for (const w of [1440, 1200, 1080, 920, 768, 390, 320]) {
    await size(w);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), w, `对话在 ${w}px 溢出`);
    assert.ok(await $('#chat-send').evaluate(b => b.getBoundingClientRect().right <= innerWidth));
  }
  await size(390, 844);
  await $('#theme').click();
  await page.screenshot({ path: '.test/chat-mobile.png' });
  await $('#chat-clear').click();
  assert.equal(await $('.chat-answer').count(), 0);
  await page.keyboard.press('Escape');
  assert.ok(await $('#chat').isHidden());
  assert.equal(await $('main').evaluate(m => m.inert), false);
  await page.route('https://tutorial.invalid/api/ai**', route => {
    if (route.request().url().endsWith('/login')) return route.fulfill({ json: { url: 'https://login.0xcjy.top/oauth/authorize' } });
    if (route.request().url().endsWith('/logout')) loggedIn = false;
    return route.fulfill({ json: { ready: true, loggedIn, remaining: loggedIn ? 30 : null, limit: 30 } });
  });
  await page.route('https://login.0xcjy.top/**', route => {
    loggedIn = true;
    const intent = route.request().url().includes('community=1') ? 'communityLogin' : 'aiLogin';
    return route.fulfill({ contentType: 'text/html', body: `<script>location.replace("https://tutorial.invalid/sam.html?${intent}=ok")</script>` });
  });
  await page.goto('https://tutorial.invalid/sam.html');
  await $('article > p').first().evaluate(p => getSelection().selectAllChildren(p));
  await $('#ask-ai').click();
  await $('#chat-login button').click();
  await $('#chat-input').waitFor();
  assert.match(await $('#chat-quote span').innerText(), /abcbc/);
  assert.equal(page.url(), 'https://tutorial.invalid/sam.html');
  await $('#chat-out').click();
  await $('#chat-login button').waitFor();
  assert.ok(await $('#chat-quote').isHidden());
  await $('#chat-close').click();
  await $('#community-login').waitFor();
  await $('#feedback-open').click();
  await $('#feedback-dialog[open]').waitFor();
  assert.ok(await $('#chat').isHidden());
  await $('#feedback-dialog button[value="cancel"]').last().click();
  assert.ok(await $('#feedback-dialog').isHidden());
  assert.equal(feedback.length, 0);
  page.on('dialog', dialog => dialog.accept());
  await $('#feedback-open').click();
  await $('#feedback-form select').selectOption('site');
  await $('#feedback-form textarea').fill('建议增加练习');
  await $('#feedback-submit').click();
  await $('#feedback-dialog').waitFor({ state: 'hidden' });
  assert.deepEqual(feedback, [{ page: 'sam', kind: 'site', body: '建议增加练习' }]);
  await $('#comment-form textarea').fill('<b>文字</b>');
  await $('#comment-form button').last().click();
  await $('#comments-list .comment').waitFor();
  assert.equal(await $('#comments-list .comment p').innerText(), '<b>文字</b>');
  await page.reload();
  await $('#comments-list .comment button').click();
  await $('#comments-list .comment').waitFor({ state: 'detached' });
  assert.equal(comments.length, 0);
  console.log('评论与反馈：登录回跳、取消与提交、文本渲染、删除通过');
  console.log('统一登录：返回原文章、恢复引用和退出本站通过');
  console.log('AI 侧栏：选区、追问、公式、代码、安全渲染、额度、离线提示和移动端通过');
  assert.deepEqual(errors, []);
  console.log('离线页面、响应式布局、导航、搜索、阅读模式、复制、练习与演示验证通过');
} finally {
  await browser.close();
}
