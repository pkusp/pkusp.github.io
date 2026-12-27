/**
 * ============================================================
 *  Notes & Writing — notes, essays, and other articles
 * ============================================================
 *  How to add a Markdown note:
 *    1. Copy `content/templates/note.md` to `content/files/notes/your-note.md`
 *       and write your content there.
 *    2. Copy the example below into the list and update the fields.
 *    3. Refresh the homepage and articles page.
 *
 *  Required fields:
 *    title, date, category, href
 *  Optional fields:
 *    summary, tags, format, links, featured
 *
 *  Notes:
 *    - Local Markdown example: href: "content/files/notes/your-note.md"
 *    - `.md` files open in `article.html` as a rendered reading page.
 *    - Notes are listed on the articles page only (not in homepage Recent Work).
 *    - `tags` are shown below each entry and become the filter buttons on the
 *      articles page (e.g. "Flow Models", "Multimodal Models", "LLM").
 *      An entry can have several tags; entries without tags fall back to `category`.
 *    - Use `$...$` for inline math and `$$...$$` for display math.
 * ============================================================
 */

window.SITE_NOTES = [
  {
    title: "常微分方程（ODE）导论",
    date: "2025-01-22",
    category: "译文",
    summary: "从物理与机器学习中的背景出发，介绍常微分方程的定义、术语与性质、解族、边界条件，以及 Picard–Lindelöf 存在唯一性定理。",
    tags: ["Flow Models", "ODE"],
    format: "MD",
    href: "content/files/notes/ode-introduction.md",
  },
  {
    title: "Flow Matching 入门",
    date: "2024-01-20",
    category: "译文",
    summary: "从连续归一化流讲到条件流匹配：回归目标、高斯概率路径、条件路径交叉问题，以及最优传输耦合与 mini-batch OT。",
    tags: ["Flow Models", "Flow Matching", "Generative Models"],
    format: "MD",
    href: "content/files/notes/flow-matching-introduction.md",
  },
  {
    title: "用于图像建模的归一化流",
    date: "2022-10-20",
    category: "译文",
    summary: "基于 MNIST 的归一化流教程：反量化、变分反量化、仿射耦合层、多尺度架构，以及密度建模与采样分析。",
    tags: ["Flow Models", "Normalizing Flows", "Image Modeling"],
    format: "MD",
    href: "content/files/notes/normalizing-flows-image-modeling.md",
  },
  // New note example (uncomment and edit):
  // {
  //   title: "My New Note",
  //   date: "2026-03-01",
  //   category: "Note", // or "Essay" / "Tutorial" etc.
  //   summary: "One or two sentences about what this note covers.",
  //   tags: ["Flow Models", "Multimodal Models"],
  //   format: "MD",
  //   href: "content/files/notes/my-new-note.md",
  // },
];
