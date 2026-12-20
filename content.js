/**
 * ============================================================
 *  个人主页 · 内容配置文件
 * ============================================================
 *  日常更新只需要改这个文件，保存后刷新页面即可生效：
 *  - meta / profile：首页（个人简介、研究方向、链接）
 *  - writing / articles：文章页（论文、技术笔记、随笔）
 *  - about：关于页；contact：联系页；footer：页脚
 * ============================================================
 */

window.SITE_CONTENT = {
  /* 首页的浏览器标签页标题与搜索引擎描述 */
  meta: {
    title: "Roc Shi · 个人主页",
    description: "Roc Shi，人工智能方向研究者。这里记录我的研究方向、论文与技术笔记。",
  },

  /* 首页：个人简介 */
  profile: {
    name: "Roc Shi",
    nameEn: "", // 英文名或中文名，与 name 不同时才显示，例如 "石某某"；留空则不显示
    role: "人工智能方向研究者 · AI Researcher",
    affiliation: "PKU / Tencent · 中国 · 北京", // 单位与城市；留空 "" 则不显示
    bio: "我的研究兴趣集中在人工智能领域，包括不限于大语言模型、多模态模型等。这里整理我的研究方向、论文与技术笔记。",
    currently: "持续学习，专注人工智能方向的研究与工程实践。", // 留空 "" 则不显示 Now 一行
    avatar: "", // 头像文件名，例如 "me.jpg"（和页面放在同一层目录）；留空 "" 则不显示头像
    email: "pkusp@outlook.com", // 留空 "" 则隐藏邮箱
    links: [
      { label: "GitHub", url: "https://github.com/pkusp" },
      // { label: "Google Scholar", url: "https://scholar.google.com/citations?user=你的ID" },
      // { label: "arXiv", url: "https://arxiv.org/a/你的ID" },
      // { label: "CV", url: "cv.pdf" },
    ],

    /*
     * 研究方向：显示在首页。label 为中文，en 为英文（可留空）。
     * 以下为示例，请按你的实际方向修改、增删。
     */
    interests: [
      { label: "大语言模型", en: "Large Language Models" },
      { label: "智能体", en: "LLM-based Agents" },
      { label: "多模态生成", en: "Multimodal Generation" },
      { label: "强化学习与对齐", en: "Reinforcement Learning & Alignment" },
    ],
  },

  /* 文章页标题与引导语 */
  writing: {
    title: "文章",
    intro: "论文、技术笔记与随笔。PDF 可在页面内直接预览。",
    allLabel: "全部",
  },

  /*
   * 文章列表
   * ------------------------------------------------------------
   * 必填字段：
   *   title     标题
   *   date      日期，如 "2026-12-18"（列表默认按日期从新到旧排序）
   *   category  分类，用于筛选按钮，如 "论文" / "技术笔记" / "随笔"
   *   format    显示的格式，如 "PDF" / "HTML" / "链接"
   *   href      文件名（与本页面同层目录）或完整网址
   * 可选字段：
   *   summary   一两句话的摘要
   *   authors   作者列表，如 ["Roc Shi", "Coauthor A"]，你的名字会自动加粗
   *   venue     发表处，如 "ACL 2026" / "arXiv preprint" / "Tech Report"
   *   links     额外链接，如 [{ label: "arXiv", url: "..." }, { label: "Code", url: "..." }]
   *   tags      标签数组，如 ["LLM", "Agent"]
   *   featured  设为 true 时置顶，并显示“置顶”标记
   *   preview   是否在站内弹窗预览。PDF 默认 true，其他格式默认 false
   */
  articles: [
    {
      title: "把想法写下来：一份轻量的写作方法",
      date: "2026-12-10",
      category: "随笔",
      summary: "test",
      tags: ["写作", "思考"],
      format: "PDF",
      href: "sample-article.pdf",
      featured: true,
    },
    // 论文条目示例（取消注释并修改即可）：
    // {
    //   title: "Your Paper Title",
    //   date: "2026-10-01",
    //   category: "论文",
    //   authors: ["Roc Shi", "Coauthor A", "Coauthor B"],
    //   venue: "arXiv preprint",
    //   summary: "一句话概括这篇论文的问题、方法与结论。",
    //   tags: ["LLM", "Agent"],
    //   format: "PDF",
    //   href: "your-paper.pdf",
    //   links: [
    //     { label: "arXiv", url: "https://arxiv.org/abs/xxxx.xxxxx" },
    //     { label: "Code", url: "https://github.com/pkusp/your-repo" },
    //   ],
    // },
  ],

  /* 关于页 */
  about: {
    title: "关于我",
    paragraphs: [
      "我目前在人工智能方向从事研究与工程实践，关注大语言模型、智能体与多模态生成等问题，希望做出既有理论洞察、又能真正落地的工作。",
      "我相信好的表达来自清晰的思考，也相信大多数问题都可以通过“先写下来”找到线索。这个网站用来记录我的研究进展、技术笔记与阶段性思考。",
    ],
    facts: [
      { label: "研究方向", value: "人工智能：大语言模型、智能体、多模态生成" },
      { label: "单位", value: "PKU / Tencent" },
      { label: "兴趣", value: "马拉松 · Dota" },
    ],
  },

  /* 联系页（邮箱与主页链接来自 profile.email / profile.links） */
  contact: {
    title: "联系",
    text: "欢迎就研究合作、学术交流或实习与工作机会与我联系，邮件是最快的方式。",
  },

  /* 页脚 */
  footer: {
    tagline: "保持好奇，持续记录。",
  },
};
