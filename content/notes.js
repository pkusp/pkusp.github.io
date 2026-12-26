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
 *    summary, tags, format, links, featured, preview
 *
 *  Notes:
 *    - Local Markdown example: href: "content/files/notes/your-note.md"
 *    - `.md` files are rendered by `article.html` and previewed in the modal.
 *    - `category` defaults to "Note"; the homepage group is Writing.
 *      Use categories like "Note", "Essay", or "Tutorial" to group entries
 *      with the filter buttons on the articles page.
 * ============================================================
 */

window.SITE_NOTES = [
  {
    title: "Notes on Flow Matching",
    date: "2026-02-10",
    category: "Note",
    summary: "Core ideas of flow matching: simulation-free training of continuous normalising flows, conditional vector fields, Gaussian paths, and why coupling and optimal transport matter.",
    tags: ["Flow Matching", "Generative Models"],
    format: "MD",
    href: "content/files/notes/flow-matching-notes.md",
    featured: true,
  },
  // New note example (uncomment and edit):
  // {
  //   title: "My New Note",
  //   date: "2026-03-01",
  //   category: "Note", // or "Essay" / "Tutorial" etc.
  //   summary: "One or two sentences about what this note covers.",
  //   tags: ["LLM", "Agents"],
  //   format: "MD",
  //   href: "content/files/notes/my-new-note.md",
  // },
];
