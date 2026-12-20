# 个人主页（GitHub Pages）

一个纯静态、零依赖的学术 / 技术风格个人主页，拆分为四个页面：

- **首页** `index.html`：只放个人简介、研究方向与联系方式
- **文章** `articles.html`：论文 / 技术笔记列表、分类筛选、PDF 弹窗预览
- **关于** `about.html`：研究背景与个人信息
- **联系** `contact.html`：邮箱与 GitHub 等主页链接

不需要安装任何框架或构建工具，日常更新只需要修改 `content.js`。

所有站点文件都在**同一层目录**里，没有子文件夹。这样可以直接在 GitHub 网页上全选文件上传，不需要上传文件夹。

## 一、能直接作为 `https://<用户名>.github.io/` 打开吗？

可以。**代码库和 GitHub Pages 用的是同一个仓库**，不需要分成两个仓库。要做到 `https://<用户名>.github.io/` 这种地址，只需要满足两点：

1. 仓库名必须正好是 `<你的 GitHub 用户名>.github.io`（例如 `pkusp.github.io`，对应 <https://pkusp.github.io/>）；
2. 把 `personal-site` 目录里的**所有文件**放在仓库根目录，根目录直接能看到 `index.html`。

正确的仓库结构（平铺，无子文件夹）：

```text
pkusp.github.io/              ← GitHub 仓库根目录
├── index.html                ← 首页（个人简介）
├── articles.html             ← 文章页
├── about.html                ← 关于页
├── contact.html              ← 联系页
├── style.css                 ← 全部样式
├── app.js                    ← 渲染、筛选、弹窗等交互
├── content.js                ← ★ 日常只需要改这个文件
├── avatar.svg                ← 头像占位图（如果启用了头像）
├── favicon.svg               ← 浏览器标签图标
├── add-new-article.html      ← 示例 HTML 文章（可删除）
├── sample-article.pdf        ← 示例 PDF 文章（可删除）
├── .nojekyll                 ← 可选，隐藏文件
└── README.md                 ← 本说明（可选）
```

说明：

- 如果仓库名不是 `<用户名>.github.io`（例如叫 `homepage`），同样可以发布，只是访问地址会变成 `https://<用户名>.github.io/<仓库名>/`，所有链接都是相对路径，两种方式都能正常使用。
- 本项目不需要 Jekyll 或任何构建工具。`.nojekyll` 只是让 GitHub Pages 跳过 Jekyll 处理；这个文件是隐藏文件，网页上传时如果选不到可以忽略，或在仓库里用 **Add file → Create new file** 新建一个文件名为 `.nojekyll` 的空文件。

## 本地预览

在 `personal-site` 目录下运行：

```bash
python3 -m http.server 8000
```

浏览器打开 <http://localhost:8000>。也可以直接双击 `index.html` 查看，但建议用本地服务器，PDF 预览更稳定。

## 二、修改个人信息

打开 `content.js`，按中文注释改对应的值，保存后刷新页面即可：

| 配置项 | 显示位置 / 作用 |
| --- | --- |
| `meta` | 首页的浏览器标签页标题、搜索引擎描述 |
| `profile.name` / `nameEn` | 姓名 / 第二姓名（如中文名；与 `name` 相同或留空时不显示） |
| `profile.role` / `affiliation` | 身份一句话 / 单位与城市（`affiliation` 可留空 `""` 隐藏） |
| `profile.bio` / `currently` | 首页个人简介 / “Now” 一行近况（留空则隐藏） |
| `profile.interests` | 首页“研究方向”列表，每项 `{ label: "中文", en: "English" }` |
| `profile.avatar` | 首页头像文件名；留空 `""` 则不显示头像 |
| `profile.email` | 邮箱；留空 `""` 可隐藏。首页与联系页共用 |
| `profile.links` | 主页链接列表（GitHub / Google Scholar / arXiv / CV 等）；首页与联系页共用 |
| `writing.title` / `intro` | 文章页的标题、引导语 |
| `articles` | 文章列表（见下一节） |
| `about.title` / `paragraphs` / `facts` | 关于页的标题、正文段落、右侧信息表 |
| `contact.title` / `text` | 联系页的标题与说明文字 |
| `footer.tagline` | 页脚的一句话 |

补充说明：

- **换头像**：把照片（建议 1:1 方图，如 `me.jpg`）放到 `personal-site` 根目录，再把 `profile.avatar` 改成 `"me.jpg"`。留空则不显示头像；图片加载失败时显示姓名首字作为兜底。
- **换链接**：修改 `profile.links` 里的 `label` 和 `url`；不需要的平台直接删掉整行，想加新平台就复制一行。链接可以是完整网址，也可以是同目录文件名（如 `cv.pdf`）。
- **改名字**：除了 `content.js`，四个 HTML 文件 `<head>` 里的 `<title>`、`description` 和 `author` 也写着名字（给搜索引擎和分享预览用），改名时一并替换；页面正文里的名字会自动同步。
- **导航与页脚**：导航文字和结构直接写在四个 HTML 文件里；导航栏的站点名称和页脚内容会通过 `data-bind` 自动同步 `content.js`。
- **子页面标题**：文章 / 关于 / 联系页的标签页标题会自动变为 `文章 · 姓名`、`关于 · 姓名`、`联系 · 姓名`。

## 三、添加一篇文章

1. 把文章文件放到 `personal-site` 根目录（和 `index.html` 同一层），例如 `my-post.pdf` 或 `my-post.html`。
2. 打开 `content.js`，在 `articles: [ ... ]` 里添加一项：

```js
{
  title: "我的第一篇文章",
  date: "2026-12-20",
  category: "随笔",
  summary: "用一两句话介绍这篇文章写了什么。",
  tags: ["标签一", "标签二"],
  format: "PDF",
  href: "my-post.pdf",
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
  href: "your-paper.pdf",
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
| `format` | 是 | 显示的格式标签，如 `"PDF"`、`"HTML"`、`"链接"` |
| `href` | 是 | 同目录文件名（如 `"my-post.pdf"`）或完整网址 `https://...` |
| `summary` | 否 | 列表里展示的摘要 |
| `authors` | 否 | 作者列表，如 `["Roc Shi", "Coauthor A"]`；与 `profile.name` 相同的名字自动加粗（可带 `*` / `†` 标记） |
| `venue` | 否 | 发表处，如 `"ACL 2026"`、`"arXiv preprint"`，以斜体显示 |
| `links` | 否 | 额外链接，如 `[{ label: "arXiv", url: "..." }, { label: "Code", url: "..." }]`，显示为 `[arXiv] [Code]` |
| `tags` | 否 | 标签数组，如 `["LLM", "Agent"]` |
| `featured` | 否 | 设为 `true` 时置顶，并显示“置顶”标记 |
| `preview` | 否 | 是否站内弹窗预览。PDF 默认 `true`；HTML 与外链默认 `false`。可用 `true` / `false` 强制覆盖 |

**打开方式**

- PDF：点击后在文章页的弹窗内预览，右上角可下载或在新窗口打开。
- HTML 或外链：默认在新标签页打开；想让 HTML 也在弹窗内打开，加上 `preview: true`。
- 按住 `Ctrl` / `Cmd` 点击，或使用鼠标中键，始终走浏览器默认的新标签页行为。

**排序规则**：`featured: true` 的文章排最前，其余按 `date` 从新到旧；同日期保持填写顺序。

**删除示例**：不需要示例文章时，删除 `sample-article.pdf`、`add-new-article.html`，以及 `content.js` 中对应的两项配置。示例 HTML 文章里的站点名称“Roc Shi”是直接写在 `add-new-article.html` 里的，如果保留它作为模板，改名时记得一并替换。

## 四、发布到 GitHub Pages

### 方式 A：网页直接上传文件（不用装任何工具）

1. 在 GitHub 新建一个公开仓库，仓库名填 `pkusp.github.io`（即 `<你的用户名>.github.io`）。
2. 进入仓库页面，点击 **Add file → Upload files**。
3. 在本地打开 `personal-site` 文件夹，**全选里面的所有文件**（Windows 按 `Ctrl+A`，Mac 按 `Cmd+A`），拖进 GitHub 的上传区域，或点击 `choose your files` 后多选这些文件。因为所有文件都在同一层，不需要选择文件夹。
   - `index.html`、`articles.html`、`about.html`、`contact.html`、`style.css`、`app.js`、`content.js`、`avatar.svg`、`favicon.svg`、`add-new-article.html`、`sample-article.pdf` 都要上传到**仓库根目录**。
   - `.nojekyll` 是隐藏文件，选不到可以跳过；需要的话在仓库页用 **Add file → Create new file**，文件名填 `.nojekyll`，内容留空，提交即可。
4. 页面底部填写提交说明（如 `Create personal homepage`），点击 **Commit changes**。
5. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 下选择：
   - **Source**：`Deploy from a branch`
   - **Branch**：`main`，目录选 `/ (root)`
   - 点击 **Save**。
6. 等待 1–3 分钟，访问 `https://pkusp.github.io/`。

以后修改内容时，网页上传同样的文件再提交即可覆盖同名文件（例如改完 `content.js` 后单独上传 `content.js`）；新增文章时，把 PDF 和更新后的 `content.js` 一起上传到仓库根目录。

### 方式 B：命令行（以后更新更省事）

```bash
cd personal-site
git init
git add .
git commit -m "Create personal homepage"
git branch -M main
git remote add origin https://github.com/<你的GitHub用户名>/<仓库名>.git
git push -u origin main
```

如果仓库已经存在，把 `personal-site` 里的所有文件复制到已克隆仓库的根目录，再 `git add . && git commit -m "Update site" && git push`。

> 如果使用自定义域名，在仓库根目录添加一个名为 `CNAME` 的文件，内容写你的域名，并在域名服务商处配置解析。

## 常见问题

- **PDF 在弹窗里没有显示？** 个别移动端浏览器不支持内嵌 PDF，点击弹窗右上角的“新窗口”即可直接打开或下载。
- **头像 / 文章 404？** 文件名和 `content.js` 里的写法要完全一致（区分大小写和扩展名）；本地文件都和 `index.html` 放在同一层目录。
- **样式没有更新？** 强制刷新浏览器缓存（`Ctrl + Shift + R` / `Cmd + Shift + R`）。
- **有外部依赖吗？** 没有。字体使用系统字体栈，不加载外部脚本、统计或字体文件，国内访问也很快。
- **想换配色或字体？** 样式变量集中在 `style.css` 开头的 `:root` 中，常用的是 `--link`（链接蓝）、`--ink`（正文色）、`--muted`（次要文字）、`--line`（分隔线）和 `--font-serif` / `--font-sans` / `--font-mono`。
