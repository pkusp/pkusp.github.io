/**
 * Lightweight Markdown renderer (no external dependencies)
 * Exposes window.SiteMarkdown.render(source) -> HTML string and
 * window.SiteMarkdown.typeset(container) for KaTeX math.
 * Supports headings, paragraphs, lists, blockquotes, fenced code blocks,
 * inline code, bold, italic, strikethrough, links, horizontal rules,
 * and inline/display math with `$...$` / `$$...$$` delimiters.
 * Input is HTML-escaped before any markup is generated.
 */
(function () {
  "use strict";

  function safeText(value) {
    if (value === null || typeof value === "undefined") return "";
    return String(value).trim();
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    var value = safeText(url);
    if (!value) return "";
    if (/^(?:https?:|mailto:|#|\/|\.{1,2}\/)/i.test(value)) return value;
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return "#";
    return value;
  }

  function applyEmphasis(text) {
    return text
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/__([^_]+)__/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
      .replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>")
      .replace(/~~([^~]+)~~/g, "<del>$1</del>");
  }

  function renderInlineMarkdown(text) {
    var tokens = [];
    function stash(html) {
      tokens.push(html);
      return "@@MDTOKEN" + (tokens.length - 1) + "@@";
    }

    var html = escapeHtml(text);
    html = html.replace(/`([^`]+)`/g, function (match, code) {
      return stash("<code>" + code + "</code>");
    });
    html = html.replace(/\$([^$\n]+)\$/g, function (match, tex) {
      return stash('<span class="math-inline">' + tex + "</span>");
    });
    html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (match, label, url) {
      var cleanUrl = safeUrl(url).replace(/"/g, "&quot;");
      return stash('<a href="' + cleanUrl + '" target="_blank" rel="noopener noreferrer">' + applyEmphasis(label) + "</a>");
    });
    html = applyEmphasis(html);
    html = html.replace(/@@MDTOKEN(\d+)@@/g, function (match, index) {
      return tokens[parseInt(index, 10)] || "";
    });
    return html;
  }

  function renderMarkdown(source) {
    var lines = String(source || "").replace(/\r\n?/g, "\n").split("\n");
    var out = [];
    var i = 0;

    function isBlank(line) { return /^\s*$/.test(line); }

    while (i < lines.length) {
      var line = lines[i];

      if (isBlank(line)) {
        i++;
        continue;
      }

      /* fenced code block */
      var fence = line.match(/^\s*(```|~~~)\s*([\w-]*)\s*$/);
      if (fence) {
        var marker = fence[1];
        var language = fence[2];
        var codeLines = [];
        i++;
        while (i < lines.length && lines[i].trim() !== marker) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        out.push('<pre><code' + (language ? ' class="language-' + escapeHtml(language) + '"' : "") + ">" + escapeHtml(codeLines.join("\n")) + "</code></pre>");
        continue;
      }

      /* display math: $$ ... $$ */
      if (/^\s*\$\$/.test(line)) {
        var rest = line.replace(/^\s*\$\$/, "");
        var mathLines = [];
        var closeAt = rest.indexOf("$$");
        if (closeAt !== -1) {
          mathLines.push(rest.slice(0, closeAt));
          i++;
        } else {
          if (rest.trim()) mathLines.push(rest);
          i++;
          while (i < lines.length) {
            var closePos = lines[i].indexOf("$$");
            if (closePos !== -1) {
              mathLines.push(lines[i].slice(0, closePos));
              i++;
              break;
            }
            mathLines.push(lines[i]);
            i++;
          }
        }
        out.push('<div class="math-display">' + escapeHtml(mathLines.join("\n").trim()) + "</div>");
        continue;
      }

      /* heading */
      var heading = line.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
      if (heading) {
        var level = heading[1].length;
        out.push("<h" + level + ">" + renderInlineMarkdown(heading[2]) + "</h" + level + ">");
        i++;
        continue;
      }

      /* horizontal rule */
      if (/^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/.test(line)) {
        out.push("<hr>");
        i++;
        continue;
      }

      /* blockquote */
      if (/^\s{0,3}>\s?/.test(line)) {
        var quoteLines = [];
        while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^\s{0,3}>\s?/, ""));
          i++;
        }
        out.push("<blockquote>" + renderMarkdown(quoteLines.join("\n")) + "</blockquote>");
        continue;
      }

      /* unordered list */
      if (/^\s{0,3}[-*+]\s+/.test(line)) {
        var ulItems = [];
        while (i < lines.length && /^\s{0,3}[-*+]\s+/.test(lines[i])) {
          ulItems.push(lines[i].replace(/^\s{0,3}[-*+]\s+/, ""));
          i++;
        }
        out.push("<ul>" + ulItems.map(function (item) {
          return "<li>" + renderInlineMarkdown(item) + "</li>";
        }).join("") + "</ul>");
        continue;
      }

      /* ordered list */
      if (/^\s{0,3}\d+[.)]\s+/.test(line)) {
        var olItems = [];
        while (i < lines.length && /^\s{0,3}\d+[.)]\s+/.test(lines[i])) {
          olItems.push(lines[i].replace(/^\s{0,3}\d+[.)]\s+/, ""));
          i++;
        }
        out.push("<ol>" + olItems.map(function (item) {
          return "<li>" + renderInlineMarkdown(item) + "</li>";
        }).join("") + "</ol>");
        continue;
      }

      /* paragraph */
      var paraLines = [];
      while (i < lines.length && !isBlank(lines[i]) &&
        !/^\s{0,3}(#{1,6})\s+/.test(lines[i]) &&
        !/^\s{0,3}(```|~~~)/.test(lines[i]) &&
        !/^\s*\$\$/.test(lines[i]) &&
        !/^\s{0,3}>\s?/.test(lines[i]) &&
        !/^\s{0,3}[-*+]\s+/.test(lines[i]) &&
        !/^\s{0,3}\d+[.)]\s+/.test(lines[i]) &&
        !/^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/.test(lines[i])) {
        paraLines.push(lines[i].trim());
        i++;
      }
      if (paraLines.length) {
        out.push("<p>" + renderInlineMarkdown(paraLines.join(" ")) + "</p>");
      } else {
        i++;
      }
    }

    return out.join("\n");
  }

  /* Replace math placeholders with KaTeX output when KaTeX is loaded */
  function typesetMath(container) {
    if (!container || !window.katex || typeof window.katex.render !== "function") return;
    var nodes = container.querySelectorAll(".math-inline, .math-display");
    Array.prototype.forEach.call(nodes, function (node) {
      var tex = node.textContent || "";
      if (!tex.trim()) return;
      try {
        window.katex.render(tex, node, {
          displayMode: node.classList.contains("math-display"),
          throwOnError: false,
        });
      } catch (error) {
        /* keep raw TeX visible if rendering fails */
      }
    });
  }

  window.SiteMarkdown = {
    render: renderMarkdown,
    typeset: typesetMath,
  };
})();
