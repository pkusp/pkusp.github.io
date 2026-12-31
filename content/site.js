/**
 * ============================================================
 *  Site settings: profile, homepage copy, and static page text
 * ============================================================
 *  Other content lives in its own file under `content/`:
 *  - content/papers.js       top-conference / journal papers (Publications)
 *  - content/open-source.js  open-source repos & contributions (Open Source)
 *  - content/notes.js        notes, essays, and articles (Writing)
 *
 *  Edit this file for personal info, links, about/contact copy, and footer.
 * ============================================================
 */

window.SITE_CONTENT = {
  /* Browser tab title and search description for the homepage */
  meta: {
    title: "Roc Shi · AI Researcher",
    description: "Roc Shi is an AI researcher. This site collects recent work, papers, and technical notes.",
  },

  /* Homepage: personal info */
  profile: {
    name: "Roc Shi",
    publicationName: "Peng Shi",
    role: "AI Researcher",
    affiliation: "PKU / Tencent · Beijing, China", // shown in the homepage footer; leave "" to hide
    bio: "Exploring how models understand, reason, and act. This site collects my recent work, papers, and technical notes.",
    avatar: "", // e.g. "assets/img/me.jpg" (path relative to the pages); leave "" to hide
    email: "pkusp@outlook.com", // shown in the homepage footer and contact page; leave "" to hide
    links: [
      { label: "GitHub", url: "https://github.com/pkusp" },
      // { label: "Google Scholar", url: "https://scholar.google.com/citations?user=YOUR_ID" },
      // { label: "arXiv", url: "https://arxiv.org/a/YOUR_ID" },
      // { label: "CV", url: "assets/files/cv.pdf" },
    ],

    /*
     * Research interests: shown in the top intro block of the homepage.
     * `label` is the main text; `en` is an optional secondary note (omit to hide).
     */
    interests: [
      { label: "Large Language Models" },
      { label: "LLM-based Agents" },
      { label: "Multimodal Generation" },
      { label: "Reinforcement Learning & Alignment" },
    ],
  },

  /*
   * Homepage Recent Work settings
   * ------------------------------------------------------------
   * Entries are read from `content/papers.js` and `content/open-source.js`,
   * and always rendered in this fixed group order:
   *   Publications -> Technical Reports -> Open Source
   * Notes in `content/notes.js` are listed on the articles page only.
   * Groups share the limit. Featured entries come first within each group,
   * followed by the newest entries.
   */
  recentWork: {
    title: "Recent Work",
    label: "", // optional small label next to the title; leave "" to hide
    intro: "", // optional one-line intro under the title; leave "" to hide
    limit: 7, // max number of entries shown on the homepage
    moreLabel: "All Articles", // text of the "more" link; leave "" to hide it
    moreUrl: "articles.html", // where the "more" link points
    publicationsLabel: "Publications", // heading of the paper group
    reportsLabel: "Technical Reports",
    openSourceLabel: "Open Source", // heading of the open-source group
  },

  /* Articles page title and intro */
  writing: {
    title: "Articles",
    intro: "Papers, technical notes, and essays. Each item opens in a new page.",
    allLabel: "All",
  },

  /* About page */
  about: {
    title: "About",
    paragraphs: [
      "I’m an AI researcher at Tencent, where I work on generating videos of digital humans and creating image ads. I’m particularly interested in how language agents plan a series of images that tell a coherent story.",
      "Before joining Tencent, I worked at Microsoft Research Asia (MSRA), Alimama, and Baidu Fengchao. I graduated from Peking University.",
      "Writing helps me think through research problems, so I share my technical notes here alongside my papers and open-source projects.",
    ],
    facts: [
      { label: "Research", value: "Artificial Intelligence: Large Language Models, Agents, Multimodal Generation" },
      { label: "Affiliation", value: "PKU / Tencent" },
      { label: "Interests", value: "Marathon · Dota" },
    ],
  },

  /* Contact page (email and profile links come from profile.email / profile.links) */
  contact: {
    title: "Contact",
    text: "I welcome inquiries about research collaborations, academic exchanges, internships, and job opportunities. Email is the fastest way to reach me.",
  },

  /* Footer */
  footer: {
    tagline: "Stay curious, keep writing.",
  },
};
