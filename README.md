# OI-Tutorial

面向信息学竞赛选手的中文算法教程。每篇从算法的用途和适用条件讲起，配有推导、图解、C++ 程序、测试样例和练习。

**[在线阅读](https://oi-tutorial.0xcjy.top/) · [全部专题与学习路线](https://oi-tutorial.0xcjy.top/roadmap.html)**

## 本地阅读

使用 Node.js 24 LTS 和 npm，在项目根目录执行：

```sh
npm ci
npm run build
```

用浏览器打开 `dist/index.html` 即可离线阅读。也可以运行 `npm run dev`，访问 <http://127.0.0.1:4173/>。预览服务仅供本机使用。阅读不需要 API 密钥；本站的登录、评论和 AI 服务不随源码提供账号或数据。

Markdown 正文位于 `docs/`，示例源码在 `docs/code/`，输入及输出在 `docs/examples/`。文中的 `@include`、公式和交互演示在构建时处理，直接阅读 GitHub 上的 Markdown 不能显示全部内容。

## 验证

- `npm test` 构建站点、检查链接并用 g++ 分别以 C++14、17、20 编译运行示例，执行随机与边界对照。
- `npm run test:ui` 验证布局、图解和交互。Windows 默认使用 Edge，其他系统可先运行 `npx playwright install chromium`。
- `npm run test:community` 和 `npm run test:ai` 使用内存数据库与模拟服务，不调用正式站点。

本仓库是正式站的公开源码镜像，随发布更新。只包含已发布的教程与站点源文件，不包含未发布的稿件、内部资料或用户数据。
