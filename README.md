# 个人主页（GitHub Pages）

一个纯静态、零依赖的学术 / 技术风格个人主页，拆分为四个页面：

- **首页** `index.html`：只放个人简介
- **文章** `articles.html`：文章列表、分类筛选、PDF 弹窗预览
- **关于** `about.html`：“关于我”的补充介绍
- **联系** `contact.html`：邮箱与其他主页链接

没有框架、没有构建步骤，日常更新只需要修改 `assets/js/content.js`。

## 一、能直接作为 `https://<用户名>.github.io/` 打开吗？

可以。**代码库和 GitHub Pages 用的是同一个仓库**，不需要分成两个仓库。要做到 `https://<用户名>.github.io/` 这种地址，只需要满足两点：

1. 仓库名必须正好是 `<你的 GitHub 用户名>.github.io`（例如 Lilian Weng 的仓库名就是 `lilianweng.github.io`）；
2. 主页文件必须放在**仓库根目录**，即仓库首页直接能看到 `index.html`，不要再套一层 `personal-site/` 文件夹。

正确的仓库结构：

```text
<你的用户名>.github.io/          ← GitHub 仓库根目录
├── index.html                  ← 首页（个人简介）
├── articles.html               ← 文章
├── about.html                  ← 关于
├── contact.html                ← 联系
├── .nojekyll
├── README.md
├── articles/
│   ├── sample-article.pdf
│   └── add-new-article.html
└── assets/
    ├── css/style.css
    ├── js/content.js
    ├── js/app.js
    └── img/
        ├── avatar.svg
        └── favicon.svg
```

说明：

- 如果仓库名不是 `<用户名>.github.io`（例如叫 `homepage` 或 `blog`），同样可以发布，只是访问地址会变成 `https://<用户名>.github.io/<仓库名>/`，本项目所有链接都是相对路径，两种方式都能正常使用。
- Lilian Weng 的站点使用 Jekyll 构建；本项目不需要任何构建工具，推送静态文件即可，`.nojekyll` 已经准备好，保留它可以让 GitHub Pages 直接按静态文件发布。
- 本地文件夹现在叫 `personal-site` 没有关系，推送到 GitHub 时把**这个文件夹里的内容**放到仓库根目录即可。
- 导航里的“首页 / 文章 / 关于 / 联系”是四个独立页面之间的普通链接，不是同一页里的锚点。

## 本地预览

在 `personal-site` 目录下运行：

```bash
python3 -m http.server 8000
```

浏览器打开 <http://localhost:8000>。也可以直接双击 `index.html` 查看，但建议用本地服务器，PDF 预览更稳定。

## 目录结构

```text
personal-site/
├── index.html                  # 首页：个人简介
├── articles.html               # 文章页：文章列表 + 筛选 + 弹窗预览
├── about.html                  # 关于页
├── contact.html                # 联系页
├── .nojekyll                   # 告诉 GitHub Pages 不要用 Jekyll 处理，保留即可
├── README.md                   # 本说明
├── articles/
│   ├── sample-article.pdf      # 示例 PDF 文章（可替换或删除）
│   └── add-new-article.html    # 示例 HTML 文章，同时也是使用教程
└── assets/
    ├── css/style.css           # 全部样式
    ├── js/content.js           # ★ 日常只需要改这个文件
    ├── js/app.js               # 渲染、筛选、弹窗等交互（四个页面共用）
    └── img/
        ├── avatar.svg          # 默认头像占位图
        └── favicon.svg         # 浏览器标签图标
```

## 二、修改个人信息

打开 `assets/js/content.js`，按中文注释改对应的值，保存后刷新页面即可：

| 配置项 | 显示位置 / 作用 |
| --- | --- |
| `meta` | 首页的浏览器标签页标题、搜索引擎描述 |
| `profile.name` / `nameEn` | 姓名 / 第二姓名（如中文名；与 `name` 相同或留空时不显示） |
| `profile.role` / `affiliation` | 身份一句话 / 单位与城市（`affiliation` 可留空 `""` 隐藏） |
| `profile.bio` / `currently` | 首页个人简介 / “Now” 一行近况（留空则隐藏） |
| `profile.interests` | 首页“研究方向”列表，每项 `{ label: "中文", en: "English" }` |
| `profile.avatar` | 首页头像路径；留空 `""` 则不显示头像 |
| `profile.email` | 邮箱；留空 `""` 可隐藏。首页与联系页共用 |
| `profile.links` | 主页链接列表（GitHub / Google Scholar / arXiv / CV 等）；首页与联系页共用 |
| `writing.title` / `intro` | 文章页的标题、引导语 |
| `articles` | 文章列表（见下一节） |
| `about.title` / `paragraphs` / `facts` | 关于页的标题、正文段落、右侧信息表 |
| `contact.title` / `text` | 联系页的标题与说明文字 |
| `footer.tagline` | 页脚的一句话 |

补充说明：

- **换头像**：把照片（建议 1:1 方图，如 400×400）放进 `assets/img/`，例如 `assets/img/me.jpg`，再把 `profile.avatar` 改成 `"assets/img/me.jpg"`。留空则不显示头像；图片加载失败时显示姓名首字作为兜底。
- **改名字**：除了 `content.js`，四个 HTML 文件 `<head>` 里的 `<title>`、`description` 和 `author` 也写着名字，这些是给搜索引擎和链接分享预览用的，改名时一并替换。
- **换链接**：修改 `profile.links` 里的 `label` 和 `url`；不需要的平台直接删掉整行，想加新平台就复制一行。
- **导航与页脚**：导航文字和结构直接写在四个 HTML 文件里；导航栏的站点名称和页脚内容会通过 `data-bind` 自动同步 `content.js`。各子页面的 `<meta name="description">` 也在各自 HTML 的 `<head>` 中。
- **子页面标题**：关于 / 文章 / 联系页的标签页标题会自动变为 `文章 · 姓名`、`关于 · 姓名`、`联系 · 姓名`。

## 三、添加一篇文章

1. 把文章文件放进 `articles/` 文件夹，例如 `articles/my-post.pdf` 或 `articles/my-post.html`。
2. 打开 `assets/js/content.js`，在 `articles: [ ... ]` 里添加一项：

```js
{
  title: "我的第一篇文章",
  date: "2026-12-20",
  category: "随笔",
  summary: "用一两句话介绍这篇文章写了什么。",
  tags: ["标签一", "标签二"],
  format: "PDF",
  href: "articles/my-post.pdf",
},
```

3. 保存并刷新**文章页**（`articles.html`），文章、分类筛选和文章数量会自动更新。

论文条目可以额外加上作者、发表处和链接，会以论文列表的格式显示：

```js
{
  title: "Your Paper Title",
  date: "2026-10-01",
  category: "论文",
  authors: ["Roc Shi", "Coauthor A"],
  venue: "arXiv preprint",
  summary: "一句话概括问题、方法与结论。",
  format: "PDF",
  href: "articles/your-paper.pdf",
  links: [
    { label: "arXiv", url: "https://arxiv.org/abs/xxxx.xxxxx" },
    { label: "Code", url: "https://github.com/pkusp/your-repo" },
  ],
},
```

### 字段说明

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `date` | 是 | 日期，如 `"2026-12-20"`；列表按日期从新到旧排列 |
| `category` | 是 | 分类，会自动生成筛选按钮 |
| `summary` | 否 | 列表里展示的摘要 |
| `authors` | 否 | 作者列表，如 `["Roc Shi", "Coauthor A"]`；与 `profile.name` 相同的名字自动加粗（可带 `*` / `†` 标记） |
| `venue` | 否 | 发表处，如 `"ACL 2026"`、`"arXiv preprint"`，以斜体显示 |
| `links` | 否 | 额外链接，如 `[{ label: "arXiv", url: "..." }, { label: "Code", url: "..." }]`，显示为 `[arXiv] [Code]` |
| `tags` | 否 | 标签数组，如 `["LLM", "Agent"]` |
| `format` | 是 | 显示的格式标签，如 `"PDF"`、`"HTML"`、`"链接"` |
| `href` | 是 | 本地文件路径（相对于 `articles.html`）或完整网址 `https://...` |
| `featured` | 否 | 设为 `true` 时置顶，并显示“置顶”标记 |
| `preview` | 否 | 是否站内弹窗预览。PDF 默认 `true`；HTML 与外链默认 `false`。可用 `true` / `false` 强制覆盖 |

**打开方式**

- PDF：点击后在文章页的弹窗内预览，右上角可下载或在新窗口打开。
- HTML 或外链：默认在新标签页打开；想让 HTML 也在弹窗内打开，加上 `preview: true`。
- 按住 `Ctrl` / `Cmd` 点击，或使用鼠标中键，始终走浏览器默认的新标签页行为。

**排序规则**：`featured: true` 的文章排最前，其余按 `date` 从新到旧；同日期保持填写顺序。

**删除示例**：不需要示例文章时，删除 `articles/sample-article.pdf`、`articles/add-new-article.html`，以及 `content.js` 中对应的两项配置即可。示例 HTML 文章顶部的站点名称“你的名字”是直接写在 `add-new-article.html` 里的，如果保留它作为模板，记得一并替换。

## 四、发布到 GitHub Pages

### 方式 A：命令行

1. 在 GitHub 新建一个公开仓库。想用 `https://<用户名>.github.io/` 作为地址，仓库名就填 `<用户名>.github.io`；用其他名字也可以，地址会变成 `https://<用户名>.github.io/<仓库名>/`。
2. 在 `personal-site` 目录执行（把内容推到仓库**根目录**）：

```bash
cd personal-site
git init
git add .
git commit -m "Create personal homepage"
git branch -M main
git remote add origin https://github.com/<你的GitHub用户名>/<仓库名>.git
git push -u origin main
```

3. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 下选择：
   - **Source**：`Deploy from a branch`
   - **Branch**：`main`，目录选 `/ (root)`
   - 点击 **Save**。
4. 等待 1–3 分钟，页面顶部会出现访问地址。之后每次修改并 `git push`，网站会自动更新。

### 方式 B：网页上传

1. 在 GitHub 新建公开仓库（命名规则同上）。
2. 进入仓库页面，点击 **Add file → Upload files**，把 `personal-site` 文件夹里的**全部内容**（四个 HTML、`.nojekyll`、`articles/`、`assets/`、`README.md`）上传到仓库根目录。上传前确认文件在根目录，而不是放在 `personal-site/` 子目录里。
3. 按方式 A 的第 3 步开启 Pages 即可。

> 如果使用自定义域名，在仓库根目录添加一个名为 `CNAME` 的文件，内容写你的域名，并在域名服务商处配置解析。

## 常见问题

- **PDF 在弹窗里没有显示？** 个别移动端浏览器不支持内嵌 PDF，点击弹窗右上角的“新窗口”即可直接打开或下载。
- **头像 / 文章 404？** 检查 `href`、`avatar` 是否写成了相对于对应页面（`index.html` 或 `articles.html`）的路径，注意大小写和文件扩展名。
- **样式没有更新？** 强制刷新浏览器缓存（`Ctrl + Shift + R` / `Cmd + Shift + R`）。
- **有外部依赖吗？** 没有。字体使用系统字体栈，不加载外部脚本、统计或字体文件，国内访问也很快。
- **想换配色或字体？** 样式变量集中在 `assets/css/style.css` 开头的 `:root` 中，常用的是 `--link`（链接蓝）、`--ink`（正文色）、`--muted`（次要文字）、`--line`（分隔线）和 `--font-serif` / `--font-sans` / `--font-mono`。
