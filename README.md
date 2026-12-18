# Forma 手记

个人网站的统一博客目录，包含工程手记与影像手记。

- 阅读入口 https://joooooos.github.io/notes/
- 个人网站 https://joooooos.github.io/
- 主站源码保存在私有的 `joooooos/Web_PaperStyle`，这里只维护博客

## 本地运行

使用 Node.js 22 或更高版本。

```bash
npm ci --ignore-scripts
npm test
npm run build
python3 -m http.server 8080 --directory dist
```

打开 http://localhost:8080/ 。页面是完整静态 HTML，关闭 JavaScript 也可以阅读和操作章节目录。JavaScript 只增强主题切换和阅读进度。

## 内容维护

`content/engineering/` 保存工程文章，`content/visual/` 保存影像文章。首次整合的五篇 Markdown 与原项目源稿逐字一致。此后以本仓库中的文件为正式维护源，旧项目保留作为历史版本，不做双向自动同步。

新增文章时执行以下步骤。

1. 在对应目录添加完整 Markdown 文件。
2. 在 `src/articles.mjs` 添加条目，填写 `slug`、`file`、`series`、`title` 和 `description`。`title` 必须与正文唯一的 H1 相同。系列使用 `code` 或 `visual`，清单顺序就是系列阅读顺序。
3. 图片放在 `assets/figures/`。Markdown 使用 `../figures/文件名.svg` 这样的相对地址，构建器同时为阅读页和下载稿准备图片路径。
4. 执行 `npm test && npm run build`，检查页面后推送至 `main`。

只有清单内的文章会发布。未列出的 Markdown 草稿不会进入公开产物。文章地址一经发布，尽量保持 `slug` 不变。`assets` 和 `content` 等系统路径不能作为文章地址。新增系列时，修改 `src/site.mjs` 的系列设置及 `src/content.mjs` 的校验规则。

2026 年 12 月 18 日已撤下模型制作的文章配图和封面对照，当前以文字版发布，正式配图另行选择。资源目录仅存放可公开文件，切勿加入草稿截图或私密附件。

## 架构

| 文件 | 职责 |
|---|---|
| `src/articles.mjs` | 文章清单和阅读顺序 |
| `src/site.mjs` | 网站地址与系列说明 |
| `src/content.mjs` | Markdown 词法解析、章节提取、清单校验 |
| `src/render-content.mjs` | 图片路径、表格滚动、参考引用、已迁入文章的内部链接 |
| `src/templates.mjs` | 目录页和文章页模板 |
| `src/build-site.mjs` | 校验输入、生成静态页面、复制列入清单的源稿 |
| `build.mjs` | 构建命令入口 |
| `tests/` | 五篇全文保真、链接资源、新增文章与异常输入测试 |
| `.github/workflows/pages.yml` | 推送时测试、构建并部署 GitHub Pages |

构建器按 Markdown 词法单元划分章节，因此代码块中的标题不会被当成文章章节。所有文章都生成完整 HTML，不依赖浏览器请求正文。下载稿保留原始字节，页面可以增加跳转、引用链接和滚动表格等展示能力。未来可以替换模板和样式，同时保持内容及文章地址。

## 发布与回退

GitHub Pages 使用 Actions 模式，部署目录为 `dist/`。拉取请求只测试，不发布。合并到 `main` 后先测试和构建，再上传 Pages 产物。部署阶段使用短期 OIDC 凭证，无需在仓库中保存访问令牌。

回退时，撤销有问题的源码提交并推送，让工作流重新构建。不要手动修改 `dist/`，它不会提交进源码仓库。主站通过绝对链接访问本博客，两者发布独立。更新文章不需要重建 three.js 工作室。

以下旧网址继续由各自原仓库提供，初次整合不删除、不强制跳转，保护已分享链接。

- https://joooooos.github.io/claude-code-notes/
- https://joooooos.github.io/claude-code-loops/
- https://joooooos.github.io/frame-notes/

新合集的跨文章链接指向 `/notes/` 内部页面。旧站不会自动同步最新修订。搜索引擎可能暂时索引到新旧两份，统一合集页面各自声明正式 canonical 地址。

## 编辑核对记录

2026 年 12 月 18 日对三篇工程文章进行了官方原文段落核对。范围、发现和来源段落到中文章节的索引见 `docs/editorial-source-audit.md`。最初迁移时只做过本地稿件的字节比对，这次核对补齐了第一篇遗漏的操作内容，并校正了易引起误读的边界。

## 编辑原则

工程文章以最初指定的官方博客为核心，保留其案例、论证和限定条件。后贴解读只帮助理解与中文表达。官方产品文档补充必须明确区分。维护文章时核对原文，保留作者署名和来源，不把自行补充的判断归到原作者名下。

## 验证范围

自动检查全文可见文字、下载源稿、唯一 ID、站内锚点、图片、同系列导航和元信息。首次上线验证过画面对照，撤图后改为核对页面和公开产物中没有残留文章图片。另用 Chromium 验证目录、主题记忆、无脚本阅读，以及 320、390、800、1280 像素宽度。主站另行进行完整构建与 3D 交互检查。

浏览器验证不能保证未来所有浏览器及内容都没有缺陷。新增复杂 HTML 或新资源类型时，应增加相应测试。文章中的外部引用网站由各自运营方维护，可访问性会随时间变化。
