/**
 * ============================================================
 *  Open Source — repositories, issues, PRs, and contributions
 * ============================================================
 *  How to add an entry:
 *    1. Copy the example below into the list and edit the fields.
 *    2. Refresh the homepage and articles page.
 *
 *  Required fields:
 *    title, date, project, href
 *  Optional fields:
 *    repo       repository path, e.g. "vllm-project/vllm"
 *    role       e.g. "Issue author" / "Contributor" / "Maintainer"
 *    highlight  optional extra badge under the project, e.g. "Merged" / "Author"
 *               (the entry date is displayed under the project automatically)
 *    summary    one sentence describing the repo or contribution
 *    links      e.g. [{ label: "Issue #65385", url: "..." }, { label: "Repository", url: "..." }]
 *    footnote, tags, format, category, featured
 *
 *  Notes:
 *    - `category` defaults to "Open Source"; the homepage group is Open Source.
 *    - `format` defaults to "Link".
 * ============================================================
 */

window.SITE_OPEN_SOURCE = [
  {
    title: "AdMuse Image",
    date: "2026-12-28",
    project: "AdMuse",
    repo: "Tencent/Admuse/admuse-image",
    summary: "Agent skills for creating coordinated nine-panel ads, e-commerce image sets and layouts for different aspect ratios from a product photo.",
    tags: ["Open Source", "AdMuse", "Image Generation"],
    href: "https://github.com/Tencent/Admuse/tree/main/admuse-image",
    links: [
      { label: "GitHub", url: "https://github.com/Tencent/Admuse/tree/main/admuse-image" },
      { label: "Demo Gallery", url: "https://github.com/Tencent/Admuse/tree/main/admuse-image#demo-gallery" },
      { label: "Technical Report", url: "https://arxiv.org/abs/2612.42008" },
    ],
  },
  {
    title: "GDN Triton/FLA prefill gives wrong, non-deterministic results on Hopper with Triton 3.6",
    date: "2026-11-03",
    category: "Open Source",
    project: "vLLM",
    repo: "vllm-project/vllm",
    role: "Issue author",
    summary: "Reported a Triton 3.6 autotune bug in vLLM's GDN prefill path on Hopper: 12 of 27 chunk_scaled_dot_kkt_fwd configs (BK < K, num_warps >= 4) produced wrong, non-deterministic outputs.",
    format: "Link",
    href: "https://github.com/vllm-project/vllm/issues/65385",
    links: [
      { label: "Issue #65385", url: "https://github.com/vllm-project/vllm/issues/65385" },
      { label: "Repository", url: "https://github.com/vllm-project/vllm" },
    ],
  },
  // Open-source repository example (uncomment and edit):
  // {
  //   title: "Your Open-Source Project",
  //   date: "2026-09-01",
  //   category: "Open Source",
  //   project: "MyTool",
  //   repo: "pkusp/my-tool",
  //   role: "Author",
  //   highlight: "Open Source", // e.g. "Author" / "Maintainer" / "Merged PR"
  //   summary: "One sentence describing the repository or contribution.",
  //   format: "Link",
  //   href: "https://github.com/pkusp/my-tool",
  //   links: [
  //     { label: "GitHub", url: "https://github.com/pkusp/my-tool" },
  //     { label: "Docs", url: "https://..." },
  //   ],
  // },
];
