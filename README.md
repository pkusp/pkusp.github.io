# 个人主页（GitHub Pages）

一个纯静态、零依赖的学术 / 技术风格个人主页，包含五个页面：

- **首页** `index.html`：精简个人信息、Research Interests 与 Recent Work（Publications / Technical Reports / Open Source）
- **文章** `articles.html`：全部内容的分类筛选列表，点击直接在新标签页打开
- **阅读页** `article.html`：把本地 `.md` 文件渲染成网页（`article.html?file=...`）
- **关于** `about.html`：研究背景与个人信息
- **联系** `contact.html`：邮箱与 GitHub 等主页链接

不需要安装任何框架或构建工具。日常更新只需要编辑 `content/` 目录下的文件，新增文章按类型放到对应文件即可。

## 目录结构

```text
pkusp.github.io/
├── index.html                       ← 首页
├── articles.html                    ← 文章页（列表 + 分类筛选）
├── article.html                     ← Markdown 阅读页（?file=...）
├── about.html                       ← 关于页
├── contact.html                     ← 联系页
├── assets/
│   ├── css/style.css                ← 全部样式
│   ├── js/
│   │   ├── app.js                   ← 页面渲染、筛选、Recent Work
│   │   └── markdown.js              ← 轻量 Markdown 渲染器（无外部依赖）
│   ├── img/
│   │   ├── avatar.svg               ← 头像占位图（可选）
│   │   ├── favicon.svg              ← 浏览器标签图标
│   │   └── papers/                  ← 论文主图（首页 Recent Work 缩略图）
│   └── vendor/katex/                ← 本地托管的 KaTeX（Markdown 公式渲染，离线可用）
├── content/                         ← ★ 日常只需要改这里
│   ├── site.js                      ← 个人信息、链接、研究方向、首页/关于/联系页文案
│   ├── papers.js                    ← 论文（Publications）
│   ├── open-source.js               ← 开源仓库与贡献（Open Source）
│   ├── notes.js                     ← 笔记 / 译文 / 文章（仅在文章页展示）
│   ├── templates/note.md            ← 新建 Markdown 笔记的模板
│   ├── files/
│   │   ├── notes/                   ← 笔记与译文文件
│   │   │   ├── ode-introduction.md
│   │   │   ├── flow-matching-introduction.md
│   │   │   └── normalizing-flows-image-modeling.md
│   │   └── papers/                  ← 论文 PDF / Markdown 放这里
│   └── examples/add-new-article.html      ← 添加文章的 HTML 示例（可删除）
├── README.md
└── .nojekyll                        ← 可选，隐藏文件
```

说明：

- 如果仓库名正好是 `<你的 GitHub 用户名>.github.io`，站点地址就是 `https://<用户名>.github.io/`；其他仓库名也可以，所有路径都是相对路径，访问地址会变成 `https://<用户名>.github.io/<仓库名>/`。
- 本项目不需要 Jekyll 或任何构建工具。`.nojekyll` 只是让 GitHub Pages 跳过 Jekyll 处理；这个文件是隐藏文件，网页上传时选不到可以忽略，或在仓库里用 **Add file → Create new file** 新建空文件 `.nojekyll`。

## 本地预览

在项目根目录运行：

```bash
python3 -m http.server 8000
```

浏览器打开 <http://localhost:8000>。Markdown 内容通过 `fetch` 读取文件，所以请用本地服务器或 GitHub Pages 预览，不要直接用 `file://` 双击打开。

## 一、修改个人信息与站点文案（content/site.js）

打开 `content/site.js`，按注释改对应的值，保存后刷新即可（站点文案目前全部为英文）：

| 配置项 | 显示位置 / 作用 |
| --- | --- |
| `meta` | 首页的浏览器标签页标题、搜索引擎描述 |
| `profile.name` | 姓名（显示在导航栏、页脚和标签页标题） |
| `profile.role` / `affiliation` | 身份一句话（首页顶部）/ 单位与城市（首页页脚，可留空 `""` 隐藏） |
| `profile.bio` | 首页顶部个人简介 |
| `profile.interests` | 首页顶部“Research Interests”标签列表，每项 `{ label: "Large Language Models" }`（可选 `en` 作补充说明） |
| `profile.avatar` | 头像路径，例如 `"assets/img/me.jpg"`；留空则不显示头像 |
| `profile.email` | 邮箱；留空 `""` 可隐藏。首页页脚与联系页共用 |
| `profile.links` | 主页链接列表（GitHub / Google Scholar / arXiv / CV 等）；首页页脚与联系页共用 |
| `recentWork` | 首页 Recent Work 的标题、分组标题、`limit` 显示条数、右侧链接等 |
| `writing.title` / `intro` | 文章页的标题、引导语、筛选按钮“全部”文字 |
| `about.title` / `paragraphs` / `facts` | 关于页的标题、正文段落、右侧信息表 |
| `contact.title` / `text` | 联系页的标题与说明文字 |
| `footer.tagline` | 页脚的一句话 |

补充说明：

- **换头像**：把照片（建议 1:1 方图，如 `me.jpg`）放到 `assets/img/`，再把 `profile.avatar` 改成 `"assets/img/me.jpg"`。
- **换链接**：修改 `profile.links` 里的 `label` 和 `url`；链接也可以是站内文件路径（如 `assets/files/cv.pdf`）。
- **改名字**：除了 `content/site.js`，五个页面 HTML 的 `<head>` 里的 `<title>`、`description` 和 `author` 也写着名字（供搜索引擎和分享预览使用），改名时一并替换；页面正文里的名字会自动同步。
- **导航与页脚**：导航文字直接写在五个 HTML 里；导航栏名称和页脚文案通过 `data-bind` 自动同步 `content/site.js`。
- **子页面标题**：文章 / 关于 / 联系页的标签页标题会自动变为 `Articles · 姓名`、`About · 姓名`、`Contact · 姓名`。

## 二、添加内容（按类型分文件）

内容按类型拆到三个文件，各自独立，互不影响。保存后刷新首页和文章页即可自动同步。

### 1. 添加笔记 / 文章 → content/notes.js

1. 复制模板 `content/templates/note.md` 到 `content/files/notes/`，例如 `content/files/notes/my-first-note.md`，用任意文本编辑器写内容（支持标题、段落、列表、引用、代码块、粗体、斜体、链接、分隔线，以及 LaTeX 数学公式：行内 `$...$`、独立块 `$$...$$`，由本地托管的 KaTeX 渲染）。
2. 打开 `content/notes.js`，在 `window.SITE_NOTES` 列表里加一项：

```js
{
  title: "My First Note",
  date: "2026-03-01",
  category: "Note", // 显示在阅读页顶部的分类
  summary: "One or two sentences about what this note covers.",
  tags: ["Flow Models", "Multimodal Models"], // 文章页筛选标签，可填多个
  format: "MD",
  href: "content/files/notes/my-first-note.md",
},
```

3. 刷新文章页（笔记只显示在文章页，不进入首页 Recent Work）。`tags` 会自动生成文章页的筛选按钮（例如 `Flow Models`、`ODE`、`Normalizing Flows`）；没有填写 `tags` 时则用 `category` 生成筛选按钮。

### 2. 添加论文（Publications）→ content/papers.js

1. 把论文 PDF（或 Markdown 文件）放到 `content/files/papers/`。
2. 打开 `content/papers.js`，在 `window.SITE_PAPERS` 列表里加一项：

```js
{
  title: "Your Paper Title",
  date: "2026-06-01",
  image: "assets/img/papers/your-paper.webp", // 主图：首页左侧缩略图，可省略
  imageAlt: "Overview of your paper.", // 主图的 alt 文本
  authors: ["Roc Shi", "Coauthor A", "Coauthor B"], // 填完整名单；本人姓名自动加粗，超过 5 人自动省略
  venue: "NeurIPS 2026", // 首页左侧显示的发表处
  highlight: "Oral", // 可选：Oral / Spotlight / Best Paper Award
  summary: "One sentence summarizing the problem, method, and result.",
  tags: ["LLM", "Agent"],
  format: "PDF",
  href: "content/files/papers/your-paper.pdf",
  links: [
    { label: "Paper", url: "content/files/papers/your-paper.pdf" },
    { label: "arXiv", url: "https://arxiv.org/abs/xxxx.xxxxx" },
    { label: "Code", url: "https://github.com/pkusp/your-repo" },
    { label: "BibTeX", url: "https://..." },
  ],
},
```

3. 刷新首页：论文会出现在 **Publications** 分组。填写 `image` 时采用左图右文布局（左侧为 16:10 的主图缩略图，右侧为日期、标题、作者、摘要与 `[Paper] [arXiv] [Code]` 链接）；未填写 `image` 时保持左侧日期、右侧文字的布局。主图建议放在 `assets/img/papers/` 下并压缩为 WebP。同时同步到文章页。

### 3. 添加开源贡献 / 代码库（Open Source）→ content/open-source.js

打开 `content/open-source.js`，在 `window.SITE_OPEN_SOURCE` 列表里加一项：

```js
{
  title: "Your Open-Source Project",
  date: "2026-09-01",
  project: "MyTool", // 首页左侧显示的项目名
  repo: "pkusp/my-tool", // 标题下方的仓库路径
  role: "Author", // Issue author / Contributor / Maintainer
  highlight: "Open Source", // Bug Report / Merged / Author / Maintainer
  summary: "One sentence describing the repository or contribution.",
  format: "Link",
  href: "https://github.com/pkusp/my-tool",
  links: [
    { label: "GitHub", url: "https://github.com/pkusp/my-tool" },
    { label: "Docs", url: "https://..." },
  ],
},
```

刷新后该条目会出现在首页 **Open Source** 分组，也会同步到文章页。

### 4. 添加 HTML 文章（可选）

如果有一篇纯 HTML 文章，把文件放到 `content/files/` 下任意位置（例如 `content/files/notes/my-post.html`），然后在 `content/notes.js` 或 `content/papers.js` 中添加 `format: "HTML"`、`href: "content/files/notes/my-post.html"` 的条目即可。参考完整示例：`content/examples/add-new-article.html`。

## 三、首页 Recent Work 与排序规则

首页 Recent Work 按以下顺序展示，所有分组共用 `content/site.js` 中的 `recentWork.limit` 名额（当前为 7 条）：

- **Publications**：在 `content/papers.js` 中添加论文；作者超过 5 人时，页面只显示本人（`profile.name` / `profile.publicationName`）附近的 3 位作者，前方用 `…`，后方用 *et al.* 省略，完整名单仍保存在配置中。
- **Technical Reports**：同样写在 `content/papers.js`，设置 `category: "Technical Report"`。
- **Open Source**：来自 `content/open-source.js`，项目 / 贡献格式。

笔记、译文和随笔（`content/notes.js`）只显示在文章页 `articles.html`。

- 每个分组内的排序：`featured: true` 优先，其次 `date` 从新到旧；同日保持填写顺序。
- 文章页（`articles.html`）汇总论文、开源与笔记三类内容，筛选按钮由每条的 `tags` 自动生成，支持细粒度主题标签（如 `Flow Models`、`ODE`、`Normalizing Flows`、`Multimodal Models`）；一条内容可以有多个标签，点击标签可筛出所有包含该标签的条目。未填写 `tags` 时退回使用 `category`（论文默认 `Paper`，开源默认 `Open Source`，笔记默认 `Note`）。列表排序同样是 `featured` 优先，其次日期从新到旧。

## 四、字段说明

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 标题 |
| `date` | 是 | 日期，如 `"2026-12-20"`；列表按日期从新到旧排列 |
| `category` | 笔记必填 | 内容分类，显示在阅读页顶部；条目没有 `tags` 时作为文章页筛选标签；论文默认 `Paper`，开源默认 `Open Source`，笔记默认 `Note` |
| `href` | 是 | 站内路径（如 `"content/files/notes/my-note.md"`、`"content/files/papers/paper.pdf"`）或完整网址 `https://...` |
| `format` | 否 | 格式标签，如 `"PDF"`、`"MD"`、`"HTML"`、`"Link"`；未填时根据 `href` 自动推断 |
| `summary` | 否 | 列表里展示的摘要 |
| `image` | 否 | 论文主图路径，如 `"assets/img/papers/your-paper.webp"`；填写后在首页以左侧缩略图展示 |
| `imageAlt` | 否 | 主图的替代文本；未填时默认使用论文标题 |
| `authors` | 否 | 按顺序填写完整作者列表，如 `["Roc Shi", "Coauthor A"]`；与 `profile.name` 或 `profile.publicationName` 相同的名字自动加粗；超过 5 位作者时只显示本人附近的 3 位（前面用 `…`，后面用 `et al.`） |
| `venue` | 否 | 论文发表处，如 `"ACL 2026"`、`"arXiv preprint"`，首页以斜体显示在左侧 |
| `highlight` | 否 | 首页高亮标签：论文如 `"Oral"`、`"Spotlight"`、`"Best Paper Award"`；开源如 `"Bug Report"`、`"Merged"`、`"Maintainer"` |
| `footnote` | 否 | 首页论文 / 开源条目底部的小字注释，如 `"* Equal contribution. † Corresponding author."` |
| `project` | 开源必填 | 开源项目短名，首页左侧显示，如 `"vLLM"` |
| `repo` | 否 | 开源仓库路径，标题下方显示，如 `"vllm-project/vllm"` |
| `role` | 否 | 开源条目中的角色，如 `"Issue author"`、`"Contributor"`、`"Maintainer"` |
| `links` | 否 | 额外链接，如 `[{ label: "arXiv", url: "..." }, { label: "Code", url: "..." }]`，显示为 `[arXiv] [Code]` |
| `tags` | 否 | 标签数组，如 `["Flow Models", "Multimodal Models"]`；显示在文章列表条目下方，并自动生成文章页筛选按钮 |
| `featured` | 否 | 设为 `true` 时置顶，并显示“Featured”标记 |
| `kind` | 否 | 一般不用填（文件已经决定分组）；如需强制可写 `"paper"` / `"opensource"` / `"writing"` |

**打开方式**

- PDF：点击直接在新标签页打开（使用浏览器自带的 PDF 阅读器）。
- Markdown（`.md` / `.markdown`）：点击在新标签页打开 `article.html?file=...` 阅读页，渲染成网页；直接修改 `.md` 文本文件并刷新即可更新内容。
- HTML 或外链：直接在新标签页打开。

**删除示例**：不需要示例内容时，删除 `content/files/notes/` 下的三篇译文和 `content/notes.js` 中对应条目；如不需要 vLLM 开源示例，删除 `content/open-source.js` 中对应条目；`content/examples/add-new-article.html` 也可直接删除。

## 五、发布到 GitHub Pages

### 方式 A：网页直接上传（不用装任何工具）

1. 在 GitHub 新建一个公开仓库，仓库名填 `pkusp.github.io`（即 `<你的用户名>.github.io`）。
2. 进入仓库页面，点击 **Add file → Upload files**。
3. 把整个 `pkusp.github.io` 文件夹里的全部内容（包含 `assets/`、`content/` 文件夹和根目录的 HTML、README）拖进上传区域；GitHub 网页上传支持文件夹，会保留目录结构。根目录必须能看到 `index.html`。
   - `.nojekyll` 是隐藏文件，选不到可以跳过；需要的话在仓库页用 **Add file → Create new file**，文件名填 `.nojekyll`，内容留空，提交即可。
4. 页面底部填写提交说明（如 `Create personal homepage`），点击 **Commit changes**。
5. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 下选择：
   - **Source**：`Deploy from a branch`
   - **Branch**：`main`，目录选 `/ (root)`
   - 点击 **Save**。
6. 等待 1–3 分钟，访问 `https://pkusp.github.io/`。

以后修改内容时，上传对应的 `content/*.js` 和新增的 Markdown / PDF 文件到相同路径即可覆盖更新。

### 方式 B：命令行（以后更新更省事）

```bash
cd pkusp.github.io
git init
git add .
git commit -m "Create personal homepage"
git branch -M main
git remote add origin https://github.com/<你的GitHub用户名>/<仓库名>.git
git push -u origin main
```

如果仓库已经存在，把项目里的所有文件（保持 `assets/`、`content/` 目录结构）复制到已克隆仓库的根目录，再 `git add . && git commit -m "Update site" && git push`。

> 如果使用自定义域名，在仓库根目录添加一个名为 `CNAME` 的文件，内容写你的域名，并在域名服务商处配置解析。

## 常见问题

- **Markdown 打开是空白 / 加载失败？** 请通过 `python3 -m http.server` 或 GitHub Pages 访问（`file://` 下无法 fetch `.md`）；并检查 `content/files/notes/` 下的文件名与 `content/notes.js` 中的 `href` 是否完全一致（区分大小写和扩展名）。
- **数学公式没有渲染？** 公式需用 `$...$`（行内）或 `$$...$$`（独立成行）包裹，不能用反引号写成代码；`article.html` 已引入 `assets/vendor/katex/` 下的 KaTeX，如果公式仍显示为原始 TeX，请检查 `assets/vendor/katex/` 是否完整上传（包括 `fonts/`）。
- **新加的论文 / 开源没出现在首页？** 检查 `content/papers.js` / `content/open-source.js` 是否保存刷新；首页最多显示 `recentWork.limit` 条，按 Publications → Technical Reports → Open Source 的顺序分配名额。笔记只出现在文章页，不会出现在首页。
- **PDF 打开后无法预览？** 个别移动端浏览器不支持内嵌显示 PDF，会直接下载或交给外部应用打开；可换桌面浏览器查看。
- **样式没有更新？** 强制刷新浏览器缓存（`Ctrl + Shift + R` / `Cmd + Shift + R`）。
- **有外部依赖吗？** 没有。字体使用系统字体栈，不加载外部脚本、统计或字体文件。
- **想换配色或字体？** 样式变量集中在 `assets/css/style.css` 开头的 `:root` 中，常用的是 `--link`（链接蓝）、`--ink`（正文色）、`--muted`（次要文字）、`--line`（分隔线）和 `--font-serif` / `--font-sans` / `--font-mono`。
