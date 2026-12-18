# Forma 手记

个人网站的统一博客目录，包含工程手记与影像手记。

- 阅读入口 https://joooooos.github.io/notes/
- 命令索引 https://joooooos.github.io/notes/commands.html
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

打开 http://localhost:8080/ 。页面是完整静态 HTML，关闭 JavaScript 也可以阅读、展开目录和使用文内引用。JavaScript 增强全文搜索（`⌘ K`）、目录跟随、代码复制、打印 A4、引用回跳和滚动位置恢复。

## 页面结构

- 首页 `index.html`：像素点阵标题、工程 / 影像两个分类，以及五篇手记的编者导读、节数和点阵图。
- 阅读页 `<slug>.html`：单页报头式排版。报头显示分类、标题、导语、原作 / 作者与首发 / 个人手记；左侧是完整目录；正文首部是导读、关键词和可折叠的来源说明；文末是同系列上一篇 / 下一篇。
- 命令索引 `commands.html`：13 条 Claude Code 命令，点击回到具体章节。
- 下载稿 `<slug>.md`：与 `content/` 中的源稿逐字节一致。
- 旧地址 `<slug>/`：保留轻量重定向页，跳转到 `<slug>.html`。
- 全文搜索：`assets/search-index.js` 按正文文本块建立索引，搜索命中后定位到对应段落并高亮。

## 内容维护

`content/engineering/` 保存工程文章，`content/visual/` 保存影像文章。最初整合的五篇 Markdown 与旧项目源稿逐字一致。此后以本仓库中的文件为正式维护源。原先逐篇独立发布的仓库（frame-notes、frame-notes-after-hours、claude-code-notes、claude-code-loops、claude-code-workflows）已经停用并移除，全部内容统一在本仓库发布。

新增文章时执行以下步骤。

1. 在对应目录添加完整 Markdown 文件，结构为 H1 → 导读 → 关键词 → 编号章节 → 参考资料。
2. 在 `src/articles.mjs` 添加条目，填写 `slug`、`file`、`series`、`title`、`description`。工程文章另填 `author`、`published`（`YYYY.MM.DD`）和 `source`（官方原文链接）。`title` 必须与正文唯一的 H1 相同。系列使用 `code` 或 `visual`，清单顺序就是系列阅读顺序。
3. 在 `src/editorial.mjs` 的 `articleCopy` 补充短名与编者导读；如需要固定章节锚点，在 `sectionIds` 加入该文的 H2 / H3 锚点序列（未列出时构建器使用 `heading-N`）。
4. 图片放在 `assets/figures/`。Markdown 使用 `../figures/文件名.svg` 这样的相对地址，构建器会校验文件存在，并在阅读页改写为 `assets/figures/…`。
5. 执行 `npm test && npm run build`，检查页面后推送至 `main`。

只有清单内的文章会发布。未列出的 Markdown 草稿不会进入公开产物。文章地址一经发布，尽量保持 `slug` 不变。`assets`、`content`、`index`、`404`、`commands` 等系统路径不能作为文章地址。新增系列时，修改 `src/site.mjs` 的系列设置及 `src/content.mjs` 的校验规则。

2026 年 12 月 18 日已撤下模型制作的文章配图和封面对照，当前以文字版发布，正式配图另行选择。资源目录仅存放可公开文件，切勿加入草稿截图或私密附件。

## 架构

| 文件 | 职责 |
|---|---|
| `src/articles.mjs` | 文章清单、阅读顺序和官方来源信息 |
| `src/editorial.mjs` | 固定章节锚点、编者导读、命令索引、搜索别名、关联阅读 |
| `src/site.mjs` | 网站地址与系列说明 |
| `src/type.mjs` | 像素点阵字（首页标题与文章点阵图） |
| `src/content.mjs` | Markdown 词法解析、清单校验 |
| `src/render-content.mjs` | 表格滚动、参考引用、旧独立站链接改写、图片路径 |
| `src/templates.mjs` | 首页、阅读页、命令索引、重定向页和 404 模板 |
| `src/build-site.mjs` | 校验输入、生成页面与搜索索引、复制资源、写出源稿 |
| `assets/paper.css`、`assets/text.css` | 首页与阅读页样式（含深色模式、A4 打印） |
| `assets/paper.js` | 搜索、目录跟随、代码复制、打印、引用回跳、滚动恢复 |
| `build.mjs` | 构建命令入口 |
| `tests/` | 五篇全文保真、固定锚点、搜索索引、链接资源、新增文章与异常输入测试 |
| `.github/workflows/pages.yml` | 推送时测试、构建并部署 GitHub Pages |

构建器按 Markdown 词法单元处理标题，代码块中的标题不会被当成文章章节。五篇文章的 189 个 H2 / H3 使用 `src/editorial.mjs` 中的固定锚点，保证旧链接稳定。下载稿保留原始字节，页面增加目录、引用链接、关联阅读和滚动表格等展示能力。

## 发布与回退

GitHub Pages 使用 Actions 模式，部署目录为 `dist/`。拉取请求只测试，不发布。合并到 `main` 后先测试和构建，再上传 Pages 产物。部署阶段使用短期 OIDC 凭证，无需在仓库中保存访问令牌。

回退时，撤销有问题的源码提交并推送，让工作流重新构建。不要手动修改 `dist/`，它不会提交进源码仓库。主站通过绝对链接访问本博客，两者发布独立。更新文章不需要重建 three.js 工作室。

旧独立站点 `claude-code-notes`、`claude-code-loops`、`frame-notes` 已删除。文章源稿里指向旧站点的绝对链接在构建时改写为站内页面，旧文章页地址 `<slug>/` 保留重定向页。

## 编辑核对记录

2026 年 12 月 18 日对三篇工程文章进行了官方原文段落核对。范围、发现和来源段落到中文章节的索引见 `docs/editorial-source-audit.md`（阅读页不显示入口）。

## 编辑原则

工程文章以最初指定的官方博客为核心，保留其案例、论证和限定条件。后贴解读只帮助理解与中文表达。官方产品文档补充必须明确区分。维护文章时核对原文，保留作者署名和来源，不把自行补充的判断归到原作者名下。

## 验证范围

自动检查全文可见文字、下载源稿、189 个固定锚点、唯一 ID、站内锚点、命令索引、搜索索引、同系列导航、重定向页和元信息。浏览器验证覆盖 1440、1024、768、390、375、320 六种宽度，七个页面均无横向溢出、锚点有效；搜索框桌面固定 760×680，刷新后恢复查询和滚动位置；正文搜索命中可定位并高亮；`/goal` 三条命令结果、`窗梃` 关联阅读、8 次引用往返、无脚本阅读与引用、A4 打印输出。

浏览器验证不能保证未来所有浏览器及内容都没有缺陷。新增复杂 HTML 或新资源类型时，应增加相应测试。文章中的外部引用网站由各自运营方维护，可访问性会随时间变化。
