/**
 * ============================================================
 *  Publications — top-conference / journal papers
 * ============================================================
 *  How to add a paper:
 *    1. Put the PDF (or Markdown file) in `content/files/papers/`.
 *    2. Copy the example below into the list and edit the fields.
 *    3. Refresh the homepage and articles page.
 *
 *  Required fields:
 *    title, date, href
 *  Optional fields:
 *    authors    full author list in order; your own name is bolded, and lists
 *               longer than 5 show only 3 authors around you (… before, et al. after)
 *    venue      e.g. "NeurIPS 2026" (shown on the left on the homepage)
 *    highlight  e.g. "Oral" / "Spotlight" / "Best Paper Award"
 *    summary    one sentence summarizing the problem, method, and result
 *    image      main figure path, e.g. "assets/img/papers/your-paper.webp" (shown left of the text)
 *    imageAlt   alt text for the main figure (optional; defaults to the title)
 *    links      e.g. [{ label: "PDF", url: "..." }, { label: "Code", url: "..." }]
 *    footnote   e.g. "* Equal contribution. † Corresponding author."
 *    tags, format, category, featured
 *
 *  Notes:
 *    - `category` defaults to "Paper". Use "Technical Report" for the reports group.
 *    - Local file example: href: "content/files/papers/your-paper.pdf"
 * ============================================================
 */

window.SITE_PAPERS = [
  {
    title: "BeyondHit: Training a Reference-Guided Agent for Product Grid Advertising with DC-GRPO",
    date: "2026-12-30",
    image: "assets/img/papers/beyondhit.webp",
    imageAlt: "Overview of BeyondHit: reference selection, nine-panel planning, and DC-GRPO training.",
    authors: ["Peng Shi", "Shiyu Tian", "Jiajin He", "Tong Guo", "Tianyu Chang", "Shanshan Li", "Zining Chen", "Zixin Ding", "Yafeng Ma", "Qinglin Lu"],
    summary: "BeyondHit learns when one reference is enough to plan a nine-panel product ad. With DC-GRPO, the agent stopped after one reference for 47 of 279 validation products, compared with none under GRPO.",
    tags: ["Paper", "Agentic RL", "Image Generation"],
    href: "https://arxiv.org/pdf/2612.48115",
    format: "PDF",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2612.48115" },
      { label: "arXiv", url: "https://arxiv.org/abs/2612.48115" },
    ],
  },
  {
    title: "Coverage Is Not Credit: Auditing Tool-Use Decisions and Text Planning in Agentic Reinforcement Learning",
    date: "2026-12-30",
    image: "assets/img/papers/coverage-is-not-credit.webp",
    imageAlt: "Three sources of credit for a tool-use decision, generation, and optional plan spans.",
    authors: ["Peng Shi", "Shiyu Tian", "Jiajin He", "Tong Guo", "Tianyu Chang", "Shanshan Li", "Zining Chen", "Zixin Ding", "Yafeng Ma", "Qinglin Lu"],
    summary: "An audit of tool use and text planning shows why sampling every available action does not guarantee that each action receives meaningful weight during training.",
    tags: ["Paper", "Agentic RL", "Tool Use"],
    href: "https://arxiv.org/pdf/2612.48111",
    format: "PDF",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2612.48111" },
      { label: "arXiv", url: "https://arxiv.org/abs/2612.48111" },
    ],
  },
  {
    title: "StePO: Step-Controlled Structural Evolution and Causal Attribution for Task-Level Prompt Optimization",
    date: "2026-12-25",
    image: "assets/img/papers/stepo.webp",
    imageAlt: "StePO overview and results on BBH, LeadGrid, and ViStoryBench.",
    authors: ["Shanshan Li", "Zixin Ding", "Xinru Zhang", "Ming Yi", "Zining Chen", "Xiaojian Li", "Shiyu Tian", "Peng Shi", "Zhiyuan Zhao", "Qinglin Lu"],
    summary: "StePO uses repeated evaluations to identify which prompt edits help. It shortened the LeadGrid prompt by 37% without reducing performance on the main metrics.",
    tags: ["Paper", "Prompt Optimization"],
    href: "https://arxiv.org/pdf/2612.41747",
    format: "PDF",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2612.41747" },
      { label: "arXiv", url: "https://arxiv.org/abs/2612.41747" },
      { label: "Code", url: "https://github.com/Tencent/Admuse/tree/main/admuse-image/stepo" },
    ],
  },
  {
    title: "AdMuse Playable: An Agent for Automated Interactive Ad Production",
    date: "2026-12-26",
    image: "assets/img/papers/admuse-playable.webp",
    imageAlt: "AdMuse Playable workflow: input understanding, creative planning, assets, iterative QA, and delivery.",
    category: "Technical Report",
    authors: ["Tianyu Chang", "Shiyu Tian", "Tong Guo", "Xinru Zhang", "Peng Shi", "Yafeng Ma", "Jiajin He", "Qinglin Lu"],
    summary: "AdMuse Playable turns text, video, URLs or existing HTML ads into interactive ads. On 40 production examples, it cut creation time from 370 minutes to 16–42 minutes per ad.",
    tags: ["Technical Report", "AdMuse"],
    href: "https://arxiv.org/abs/2612.42888",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2612.42888" },
      { label: "arXiv", url: "https://arxiv.org/abs/2612.42888" },
      { label: "Code", url: "https://github.com/Tencent/Admuse/tree/main/admuse-playable" },
    ],
  },
  {
    title: "AdMuse Image: Image Ads Agent with Dual-Loop Optimisation",
    date: "2026-12-25",
    image: "assets/img/papers/admuse-image.webp",
    imageAlt: "Example image ads generated by AdMuse Image in nine-grid and single-image formats.",
    category: "Technical Report",
    authors: ["Xinru Zhang", "Wenzhe Zhao", "Shiyu Tian", "Hanqian Wu", "Tianyu Chang", "Zining Chen", "Hang Chen", "Zixin Ding", "Xiaojian Li", "Zhiyuan Zhao", "Tong Guo", "Peng Shi", "Shanshan Li", "Qinyu Yang", "Rongwei Quan", "Yafeng Ma", "Jinxiang Lai", "Ming Yi", "Jiajin He", "Qinglin Lu"],
    summary: "AdMuse Image plans nine panels together and improves its plans using feedback from rendered ads and delivery logs. In a two-week live comparison, click-through rate rose 5.56% relative to advertiser-created grids.",
    tags: ["Technical Report", "AdMuse", "Image Generation"],
    href: "https://arxiv.org/abs/2612.42008",
    links: [
      { label: "PDF", url: "https://arxiv.org/pdf/2612.42008" },
      { label: "arXiv", url: "https://arxiv.org/abs/2612.42008" },
      { label: "Code", url: "https://github.com/Tencent/Admuse/tree/main/admuse-image" },
    ],
  },
  // Top-conference paper example (uncomment and edit):
  // {
  //   title: "Your Paper Title",
  //   date: "2026-06-01",
  //   image: "assets/img/papers/your-paper.webp",
  //   imageAlt: "Overview of your paper.",
  //   category: "Paper",
  //   authors: ["Roc Shi*", "Coauthor A*", "Coauthor B†"],
  //   venue: "NeurIPS 2026",
  //   highlight: "Oral", // e.g. "Oral" / "Spotlight" / "Best Paper Award"
  //   summary: "One sentence summarizing the problem, method, and result.",
  //   tags: ["LLM", "Agent"],
  //   format: "PDF",
  //   href: "content/files/papers/your-paper.pdf",
  //   links: [
  //     { label: "Paper", url: "content/files/papers/your-paper.pdf" },
  //     { label: "arXiv", url: "https://arxiv.org/abs/xxxx.xxxxx" },
  //     { label: "Code", url: "https://github.com/pkusp/your-repo" },
  //     { label: "BibTeX", url: "https://..." },
  //   ],
  //   footnote: "* Equal contribution. † Corresponding author.",
  // },
];
