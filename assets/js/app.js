/**
 * 个人主页交互与渲染
 * 内容来自 content/ 目录：
 *   content/site.js        站点与个人信息
 *   content/papers.js      论文（Publications）
 *   content/open-source.js 开源项目与贡献（Open Source）
 *   content/notes.js       笔记与文章（Writing）
 * 同一份脚本由 index.html / articles.html / article.html / about.html / contact.html 共用，
 * 各页面只会渲染自己包含的元素。Markdown 渲染在 assets/js/markdown.js。
 */
(function () {
  "use strict";

  var content = window.SITE_CONTENT;
  if (!content) {
    console.error("[site] window.SITE_CONTENT not found. Check that content/site.js is loaded before app.js.");
    return;
  }

  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };

  function getPath(object, path) {
    return String(path)
      .split(".")
      .reduce(function (current, key) {
        if (current === null || typeof current === "undefined") return undefined;
        return current[key];
      }, object);
  }

  function safeText(value, fallback) {
    if (value === null || typeof value === "undefined") return fallback || "";
    var text = String(value).trim();
    return text || fallback || "";
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  /* ------------------------------------------------------------
   * 绑定文案与个人信息
   * ---------------------------------------------------------- */
  function applyBindings() {
    var page = document.body.getAttribute("data-page") || "home";
    var meta = content.meta || {};
    var name = safeText(content.profile && content.profile.name);

    if (page === "home") {
      if (meta.title) {
        document.title = meta.title;
        var ogTitle = $('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute("content", meta.title);
      }
      if (meta.description) {
        var desc = $('meta[name="description"]');
        if (desc) desc.setAttribute("content", meta.description);
        var ogDesc = $('meta[property="og:description"]');
        if (ogDesc) ogDesc.setAttribute("content", meta.description);
      }
    } else {
      var pageLabels = { articles: "Articles", about: "About", contact: "Contact" };
      if (pageLabels[page] && name) document.title = pageLabels[page] + " · " + name;
    }

    $$("[data-bind]").forEach(function (node) {
      var value = getPath(content, node.getAttribute("data-bind"));
      if (value === undefined || value === null) return;
      node.textContent = value;
    });

    var profile = content.profile || {};

    /* 没有填写的可选字段直接隐藏，避免出现空行 */
    var roleLine = $(".home-role");
    if (roleLine) roleLine.hidden = !safeText(profile.role);

    var footerAffiliation = $(".footer-affiliation");
    if (footerAffiliation) footerAffiliation.hidden = !safeText(profile.affiliation);

    $$("[data-bind-src]").forEach(function (node) {
      var src = safeText(getPath(content, node.getAttribute("data-bind-src")));
      if (src) node.setAttribute("src", src);
    });

    $$("[data-bind-alt]").forEach(function (node) {
      var alt = safeText(getPath(content, node.getAttribute("data-bind-alt")));
      if (alt) node.setAttribute("alt", alt + "'s portrait");
    });

    $$("[data-bind-initial]").forEach(function (node) {
      var initial = safeText(getPath(content, node.getAttribute("data-bind-initial")));
      node.textContent = initial ? Array.from(initial)[0] : "";
    });

    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* 邮箱与个人主页链接：首页和联系页共用同一份配置 */
  function renderProfileLinks() {
    var profile = content.profile || {};
    var email = safeText(profile.email);
    var links = (Array.isArray(profile.links) ? profile.links : []).filter(function (item) {
      return item && safeText(item.url);
    });

    $$(".js-profile-links").forEach(function (container) {
      container.textContent = "";

      if (email) {
        var emailItem = el("li");
        var emailLink = el("a", "", email);
        emailLink.href = "mailto:" + email;
        emailItem.appendChild(emailLink);
        container.appendChild(emailItem);
      }

      links.forEach(function (link) {
        var item = el("li");
        var anchor = el("a", "", safeText(link.label, safeText(link.url)));
        anchor.href = safeText(link.url);
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        item.appendChild(anchor);
        container.appendChild(item);
      });

      container.hidden = !container.children.length;
    });
  }

  /* 首页研究方向 */
  function renderInterests() {
    var wrapper = $("#interests");
    var list = $("#interest-list");
    if (!wrapper || !list) return;
    var interests = (content.profile && Array.isArray(content.profile.interests)) ? content.profile.interests : [];
    list.textContent = "";
    interests.forEach(function (interest) {
      var label = typeof interest === "string" ? safeText(interest) : safeText(interest && interest.label);
      var en = typeof interest === "string" ? "" : safeText(interest && interest.en);
      if (!label && !en) return;
      var item = el("li", "interest-item");
      item.appendChild(el("span", "interest-label", label || en));
      if (label && en) item.appendChild(el("span", "interest-en", en));
      list.appendChild(item);
    });
    wrapper.hidden = !list.children.length;
  }

  function renderAbout() {
    var paragraphs = $("#about-paragraphs");
    if (paragraphs) {
      paragraphs.textContent = "";
      var list = (content.about && Array.isArray(content.about.paragraphs)) ? content.about.paragraphs : [];
      list.forEach(function (text) {
        var value = safeText(text);
        if (value) paragraphs.appendChild(el("p", "", value));
      });
      paragraphs.hidden = !paragraphs.children.length;
    }

    var factsContainer = $("#about-facts");
    if (factsContainer) {
      factsContainer.textContent = "";
      var facts = (content.about && Array.isArray(content.about.facts)) ? content.about.facts : [];
      if (!facts.length) {
        factsContainer.hidden = true;
        return;
      }
      facts.forEach(function (fact) {
        var row = el("div", "fact-row");
        row.appendChild(el("dt", "fact-label", safeText(fact.label)));
        row.appendChild(el("dd", "fact-value", safeText(fact.value)));
        factsContainer.appendChild(row);
      });
    }
  }

  /* ------------------------------------------------------------
   * 文章列表（仅 articles.html）
   * ---------------------------------------------------------- */
  var articleList = $("#article-list");
  var articleEmpty = $("#article-empty");
  var articleCount = $("#article-count");
  var filtersContainer = $("#article-filters");
  var filterButtons = [];
  var articleItems = [];
  var activeFilter = "";

  /* 合并三个内容集合：论文 / 开源 / 笔记与文章，并为每类补上默认 kind 与 category */
  var CONTENT_SOURCES = [
    { globalName: "SITE_PAPERS", defaults: { kind: "paper", category: "Paper" } },
    { globalName: "SITE_OPEN_SOURCE", defaults: { kind: "opensource", category: "Open Source", format: "Link" } },
    { globalName: "SITE_NOTES", defaults: { kind: "writing", category: "Note" } },
  ];

  function normalizeEntry(entry, defaults) {
    var copy = {};
    Object.keys(entry || {}).forEach(function (key) { copy[key] = entry[key]; });
    if (!safeText(copy.kind)) copy.kind = defaults.kind;
    if (!safeText(copy.category)) copy.category = defaults.category;
    if (defaults.format && !safeText(copy.format)) copy.format = defaults.format;
    return copy;
  }

  var articles = [];
  CONTENT_SOURCES.forEach(function (source) {
    var entries = window[source.globalName];
    (Array.isArray(entries) ? entries : []).forEach(function (entry) {
      if (entry && typeof entry === "object" && (safeText(entry.title) || safeText(entry.href))) {
        articles.push(normalizeEntry(entry, source.defaults));
      }
    });
  });

  /* 置顶优先，其余按日期从新到旧；同日期保持原配置顺序 */
  articles.sort(function (a, b) {
    var featuredA = a.featured ? 1 : 0;
    var featuredB = b.featured ? 1 : 0;
    if (featuredA !== featuredB) return featuredB - featuredA;
    return parseDate(b.date) - parseDate(a.date);
  });

  function parseDate(value) {
    var time = Date.parse(value);
    return isNaN(time) ? 0 : time;
  }

  function formatDate(value) {
    var raw = safeText(value);
    var match = raw.match(/^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?/);
    if (!match) return raw;
    var out = match[1] + "." + ("0" + match[2]).slice(-2);
    if (match[3]) out += "." + ("0" + match[3]).slice(-2);
    return out;
  }

  function inferFormat(article) {
    var format = safeText(article.format);
    if (format) return format;
    var href = safeText(article.href).split(/[?#]/)[0];
    if (/\.pdf$/i.test(href)) return "PDF";
    if (/\.(md|markdown)$/i.test(href)) return "MD";
    if (/\.html?$/i.test(href)) return "HTML";
    return "Link";
  }

  function isPdfArticle(article) {
    var href = safeText(article.href).split(/[?#]/)[0];
    return /\.pdf$/i.test(href) || inferFormat(article).toUpperCase() === "PDF";
  }

  function isMarkdownArticle(article) {
    var href = safeText(article.href).split(/[?#]/)[0];
    return /\.(md|markdown)$/i.test(href) || inferFormat(article).toUpperCase() === "MD";
  }

  function isLocalMarkdown(article) {
    var href = safeText(article.href);
    if (!isMarkdownArticle(article)) return false;
    return !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
  }

  /* 本地 Markdown 文件指向独立阅读页 article.html?file=... */
  function readerUrl(value, embedded) {
    var clean = safeText(value).split(/[?#]/)[0];
    return "article.html?file=" + encodeURIComponent(clean) + (embedded ? "&embedded=1" : "");
  }

  function resolveArticleHref(value) {
    var href = safeText(value, "#");
    if (href === "#") return href;
    if (!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href) && /\.(md|markdown)(?:[?#].*)?$/i.test(href)) {
      return readerUrl(href, false);
    }
    return href;
  }

  function isPreviewable(article) {
    if (!safeText(article.href) || safeText(article.href) === "#") return false;
    if (typeof article.preview === "boolean") return article.preview;
    return isPdfArticle(article) || isMarkdownArticle(article);
  }

  function buildPreviewUrl(article) {
    var href = safeText(article.href);
    if (isLocalMarkdown(article)) return readerUrl(href, true);
    if (isPdfArticle(article) && href.indexOf("#") === -1) return href + "#view=FitH";
    return href;
  }

  /* 作者行：自己的名字自动加粗（忽略 * † ‡ 等标记） */
  function buildAuthorLine(article, className) {
    var authors = Array.isArray(article.authors)
      ? article.authors.map(function (author) { return safeText(author); }).filter(Boolean)
      : [];
    if (!authors.length) return null;
    var authorLine = el("p", className);
    var selfName = safeText(content.profile && content.profile.name).toLowerCase();
    authors.forEach(function (author, authorIndex) {
      if (authorIndex > 0) authorLine.appendChild(document.createTextNode(", "));
      var isSelf = selfName && author.replace(/[*†‡]/g, "").trim().toLowerCase() === selfName;
      authorLine.appendChild(isSelf ? el("strong", "", author) : document.createTextNode(author));
    });
    return authorLine;
  }

  /* 额外链接：[Paper] [arXiv] [Code] [BibTeX] 等 */
  function buildExtraLinks(article) {
    var extraLinks = (Array.isArray(article.links) ? article.links : []).filter(function (entry) {
      return entry && safeText(entry.url);
    });
    if (!extraLinks.length) return null;
    var linkList = el("ul", "article-extra-links");
    linkList.setAttribute("aria-label", "Related links");
    extraLinks.forEach(function (entry) {
      var li = el("li");
      var anchor = el("a", "", safeText(entry.label, "Link"));
      anchor.href = safeText(entry.url);
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      li.appendChild(anchor);
      linkList.appendChild(li);
    });
    return linkList;
  }

  /* 构建单条文章条目：文章页与首页 Writing 分组共用 */
  function buildArticleItem(article, options) {
    options = options || {};
    var title = safeText(article.title, "Untitled");
    var href = resolveArticleHref(article.href);
    var category = safeText(article.category, "Uncategorized");
    var format = inferFormat(article);

    var item = el("article", "article-item" + (article.featured ? " is-featured" : ""));
    item.dataset.category = category;

    var date = el("time", "article-date", formatDate(article.date));
    if (safeText(article.date)) date.setAttribute("datetime", safeText(article.date));

    var body = el("div", "article-body");
    var heading = el(options.heading || "h2", "article-title");
    var link = el("a", "article-link", title);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (typeof options.previewIndex === "number" && isPreviewable(article)) {
      link.dataset.preview = String(options.previewIndex);
      link.setAttribute("aria-haspopup", "dialog");
    }
    heading.appendChild(link);
    heading.appendChild(el("span", "format-badge", format));
    if (article.featured) heading.appendChild(el("span", "article-featured", "Featured"));
    body.appendChild(heading);

    var authorLine = buildAuthorLine(article, "article-authors");
    if (authorLine) body.appendChild(authorLine);

    var venue = safeText(article.venue);
    if (venue) body.appendChild(el("p", "article-venue", venue));

    var summary = safeText(article.summary);
    if (summary) body.appendChild(el("p", "article-summary", summary));

    var tags = Array.isArray(article.tags) ? article.tags.map(function (tag) { return safeText(tag); }).filter(Boolean) : [];
    if (tags.length) {
      var tagList = el("ul", "article-tags");
      tagList.setAttribute("aria-label", "Tags");
      tags.forEach(function (tag) {
        tagList.appendChild(el("li", "article-tag", tag));
      });
      body.appendChild(tagList);
    }

    var links = buildExtraLinks(article);
    if (links) body.appendChild(links);

    item.appendChild(date);
    item.appendChild(body);
    return item;
  }

  /* 判断条目类型：paper（论文）/ opensource（开源项目与贡献）/ writing（其他文章） */
  function getEntryKind(article) {
    if (!article) return "writing";
    var kind = safeText(article.kind).toLowerCase();
    if (kind === "paper" || kind === "publication" || kind === "preprint") return "paper";
    if (kind === "opensource" || kind === "open-source" || kind === "code" || kind === "repo" || kind === "repository" || kind === "project") {
      return "opensource";
    }
    if (kind === "writing" || kind === "article" || kind === "essay" || kind === "note" || kind === "blog") return "writing";
    if (safeText(article.venue)) return "paper";
    var category = safeText(article.category).toLowerCase();
    if (category === "paper" || category === "publication" || category === "preprint" || category === "论文") return "paper";
    if (category === "open source" || category === "open-source" || category === "opensource" || category === "code" || category === "开源") {
      return "opensource";
    }
    if (safeText(article.project)) return "opensource";
    return "writing";
  }

  /* 学术论文条目：左侧发表处与高亮标签，右侧标题 / 作者 / 摘要 / 链接 / 脚注 */
  function buildPaperItem(article) {
    var title = safeText(article.title, "Untitled Paper");
    var href = resolveArticleHref(article.href);
    var venue = safeText(article.venue, safeText(article.category, "Paper"));
    var highlight = safeText(article.highlight);

    var item = el("article", "pub-item");

    var side = el("div", "pub-side");
    side.appendChild(el("span", "pub-venue", venue));
    if (highlight) side.appendChild(el("span", "pub-highlight", highlight));
    item.appendChild(side);

    var body = el("div", "pub-body");
    var heading = el("h4", "pub-title");
    var link = el("a", "pub-link", title);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    heading.appendChild(link);
    body.appendChild(heading);

    var authorLine = buildAuthorLine(article, "pub-authors");
    if (authorLine) body.appendChild(authorLine);

    var summary = safeText(article.summary);
    if (summary) body.appendChild(el("p", "pub-summary", summary));

    var links = buildExtraLinks(article);
    if (links) body.appendChild(links);

    var footnote = safeText(article.footnote);
    if (footnote) body.appendChild(el("p", "pub-footnote", footnote));

    item.appendChild(body);
    return item;
  }

  /* 开源条目：左侧项目名与标签，右侧标题 / 角色与仓库 / 摘要 / 链接 / 脚注 */
  function buildOpenSourceItem(article) {
    var title = safeText(article.title, "Untitled Open Source Work");
    var href = resolveArticleHref(article.href);
    var project = safeText(article.project, safeText(article.category, "Open Source"));
    var highlight = safeText(article.highlight);

    var item = el("article", "pub-item oss-item");

    var side = el("div", "pub-side");
    side.appendChild(el("span", "pub-venue oss-project", project));
    if (highlight) side.appendChild(el("span", "pub-highlight", highlight));
    item.appendChild(side);

    var body = el("div", "pub-body");
    var heading = el("h4", "pub-title");
    var link = el("a", "pub-link", title);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    heading.appendChild(link);
    body.appendChild(heading);

    var role = safeText(article.role);
    var repo = safeText(article.repo);
    if (role || repo) {
      var meta = el("p", "oss-meta");
      if (role) meta.appendChild(el("span", "oss-role", role));
      if (repo) meta.appendChild(el("span", "oss-repo", repo));
      body.appendChild(meta);
    }

    var summary = safeText(article.summary);
    if (summary) body.appendChild(el("p", "pub-summary", summary));

    var links = buildExtraLinks(article);
    if (links) body.appendChild(links);

    var footnote = safeText(article.footnote);
    if (footnote) body.appendChild(el("p", "pub-footnote", footnote));

    item.appendChild(body);
    return item;
  }

  function renderArticles() {
    if (!articleList) return;
    articleList.textContent = "";
    articleItems = [];

    articles.forEach(function (article, index) {
      var item = buildArticleItem(article, { heading: "h2", previewIndex: index });
      articleList.appendChild(item);
      articleItems.push({ node: item, category: safeText(article.category, "Uncategorized") });
    });
  }

  function buildWorkGroup(id, label, listClass, items, builder) {
    var group = el("section", "work-group");
    group.setAttribute("aria-labelledby", id);
    var title = el("h3", "work-group-title", label);
    title.id = id;
    group.appendChild(title);
    var list = el("div", listClass);
    items.forEach(function (article) {
      list.appendChild(builder(article));
    });
    group.appendChild(list);
    return group;
  }

  /* 自动取数：按 Publications → Open Source → Writing 的优先级补足 limit */
  function pickRecentWork(limit) {
    var buckets = { paper: [], opensource: [], writing: [] };
    articles.forEach(function (article) {
      buckets[getEntryKind(article)].push(article);
    });
    var selected = [];
    ["paper", "opensource", "writing"].forEach(function (kind) {
      if (selected.length >= limit) return;
      selected = selected.concat(buckets[kind].slice(0, limit - selected.length));
    });
    return selected;
  }

  function renderRecentWork() {
    var list = $("#recent-work-list");
    if (!list) return;

    var config = (content.recentWork && typeof content.recentWork === "object") ? content.recentWork : {};
    var titleNode = $("#recent-work-title-text");
    if (titleNode) titleNode.textContent = safeText(config.title, "Recent Work");

    var labelNode = $("#recent-work-label");
    if (labelNode) {
      var label = safeText(config.label);
      labelNode.textContent = label;
      labelNode.hidden = !label;
    }

    var intro = $("#recent-work-intro");
    if (intro) {
      var introText = safeText(config.intro);
      intro.textContent = introText;
      intro.hidden = !introText;
    }

    var more = $("#recent-work-more");
    if (more) {
      var moreLabel = safeText(config.moreLabel);
      var moreText = $("[data-more-label]", more);
      if (moreText) moreText.textContent = moreLabel;
      if (safeText(config.moreUrl)) more.href = safeText(config.moreUrl);
      more.hidden = !moreLabel;
    }

    var limit = parseInt(config.limit, 10);
    if (!(limit > 0)) limit = 5;

    var items = pickRecentWork(limit);

    var papers = [];
    var openSource = [];
    var writings = [];
    items.forEach(function (article) {
      var kind = getEntryKind(article);
      if (kind === "paper") papers.push(article);
      else if (kind === "opensource") openSource.push(article);
      else writings.push(article);
    });
    var publicationsLabel = safeText(config.publicationsLabel, "Publications");
    var openSourceLabel = safeText(config.openSourceLabel, "Open Source");
    var writingLabel = safeText(config.writingLabel, "Writing");

    /* 分组顺序固定：Publications → Open Source → Writing */
    list.textContent = "";
    if (papers.length) {
      list.appendChild(buildWorkGroup("recent-publications-title", publicationsLabel, "pub-list", papers, buildPaperItem));
    }
    if (openSource.length) {
      list.appendChild(buildWorkGroup("recent-opensource-title", openSourceLabel, "pub-list", openSource, buildOpenSourceItem));
    }
    if (writings.length) {
      list.appendChild(buildWorkGroup("recent-writing-title", writingLabel, "work-list", writings, function (article) {
        return buildArticleItem(article, { heading: "h4" });
      }));
    }
    list.hidden = !list.children.length;

    var empty = $("#recent-work-empty");
    if (empty) empty.hidden = list.children.length > 0;
  }

  function renderFilters() {
    if (!filtersContainer) return;
    filtersContainer.textContent = "";
    filterButtons = [];

    if (!articles.length) {
      filtersContainer.hidden = true;
      applyFilter("");
      return;
    }
    filtersContainer.hidden = false;

    var categories = [];
    articles.forEach(function (article) {
      var category = safeText(article.category, "Uncategorized");
      if (categories.indexOf(category) === -1) categories.push(category);
    });

    var options = [{
      label: safeText(content.writing && content.writing.allLabel, "All"),
      value: "",
      count: articles.length,
    }];
    categories.forEach(function (category) {
      options.push({
        label: category,
        value: category,
        count: articles.filter(function (article) { return safeText(article.category, "Uncategorized") === category; }).length,
      });
    });

    options.forEach(function (option) {
      var button = el("button", "filter-btn");
      button.type = "button";
      button.dataset.filter = option.value;
      button.setAttribute("aria-pressed", "false");
      button.appendChild(document.createTextNode(option.label));
      button.appendChild(el("span", "filter-count", String(option.count)));
      button.addEventListener("click", function () { applyFilter(option.value); });
      filtersContainer.appendChild(button);
      filterButtons.push(button);
    });

    applyFilter("");
  }

  function applyFilter(value) {
    activeFilter = value;
    filterButtons.forEach(function (button) {
      var isActive = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    var shown = 0;
    articleItems.forEach(function (entry) {
      var matches = !activeFilter || entry.category === activeFilter;
      entry.node.hidden = !matches;
      if (matches) shown += 1;
    });

    if (articleCount) {
      if (!articles.length) articleCount.textContent = "No articles yet";
      else if (!activeFilter) articleCount.textContent = articles.length + (articles.length === 1 ? " article" : " articles");
      else articleCount.textContent = "Showing " + shown + " of " + articles.length;
    }

    if (articleEmpty) {
      articleEmpty.hidden = shown > 0;
      var emptyText = $("[data-empty-text]", articleEmpty);
      if (emptyText) {
        emptyText.textContent = articles.length
          ? "No articles in this category yet. Try another one."
          : "Articles are on the way. Stay tuned.";
      }
    }
    if (articleList) articleList.hidden = shown === 0;
  }

  /* ------------------------------------------------------------
   * 文章预览弹窗（仅 articles.html）
   * ---------------------------------------------------------- */
  var modal = $("#article-modal");
  var modalDialog = modal ? $(".modal-dialog", modal) : null;
  var modalFrame = modal ? $("#modal-frame", modal) : null;
  var modalTitle = modal ? $("#modal-title", modal) : null;
  var modalKicker = modal ? $("#modal-kicker", modal) : null;
  var modalDownload = modal ? $("#modal-download", modal) : null;
  var modalOpen = modal ? $("#modal-open", modal) : null;
  var modalIsOpen = false;
  var closeTimer = null;
  var lastFocused = null;

  function openArticleModal(article) {
    if (!modal) return;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    lastFocused = document.activeElement;

    var title = safeText(article.title, "Article preview");
    var category = safeText(article.category);
    var format = inferFormat(article);
    var href = safeText(article.href, "#");

    if (modalTitle) modalTitle.textContent = title;
    if (modalKicker) {
      modalKicker.textContent = [category, format + " preview"].filter(Boolean).join(" · ");
    }
    if (modalFrame) {
      modalFrame.title = "Preview: " + title;
      modalFrame.src = buildPreviewUrl(article);
    }
    if (modalDownload) modalDownload.href = href;
    if (modalOpen) modalOpen.href = resolveArticleHref(href);

    modal.hidden = false;
    modalIsOpen = true;
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(function () {
      modal.classList.add("is-open");
      if (modalDialog) modalDialog.focus({ preventScroll: true });
    });
  }

  function closeArticleModal() {
    if (!modal || !modalIsOpen) return;
    modalIsOpen = false;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");

    closeTimer = window.setTimeout(function () {
      modal.hidden = true;
      if (modalFrame) modalFrame.src = "about:blank";
      closeTimer = null;
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus({ preventScroll: true });
      }
      lastFocused = null;
    }, 170);
  }

  function initModal() {
    if (!modal) return;

    if (articleList) {
      articleList.addEventListener("click", function (event) {
        var link = event.target.closest ? event.target.closest("a.article-link") : null;
        if (!link || !modal) return;
        var previewIndex = link.getAttribute("data-preview");
        if (previewIndex === null) return;
        /* 按住修饰键时，保留浏览器默认的新标签页行为 */
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var article = articles[parseInt(previewIndex, 10)];
        if (!article) return;
        event.preventDefault();
        openArticleModal(article);
      });
    }

    modal.addEventListener("click", function (event) {
      var closer = event.target.closest ? event.target.closest("[data-modal-close]") : null;
      if (closer) closeArticleModal();
    });

    modal.addEventListener("keydown", function (event) {
      if (event.key !== "Tab" || !modalDialog) return;
      var focusable = $$("a[href], button:not([disabled])", modalDialog).filter(function (node) {
        return node.getClientRects().length > 0;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === modalDialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    document.addEventListener("keydown", function (event) {
      if ((event.key === "Escape" || event.key === "Esc") && modalIsOpen) {
        event.preventDefault();
        closeArticleModal();
      }
    });
  }

  /* ------------------------------------------------------------
   * 独立 Markdown 阅读页（article.html?file=...，渲染逻辑在 markdown.js）
   * ---------------------------------------------------------- */
  function initMarkdownReader() {
    var container = $("#markdown-content");
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var file = safeText(params.get("file"));
    if (params.get("embedded") === "1") document.body.classList.add("is-embedded");

    var titleEl = $("#article-title");
    var eyebrow = $("#article-eyebrow");
    var categoryEl = $("#article-category");
    var dateEl = $("#article-date");
    var metaEl = $("#article-meta");

    function showError(message) {
      container.textContent = "";
      container.appendChild(el("p", "", message));
      if (titleEl) titleEl.textContent = "Article not found";
      if (eyebrow) eyebrow.hidden = true;
      if (metaEl) metaEl.hidden = true;
    }

    if (!file || file.indexOf("..") !== -1 || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(file) || !/\.(md|markdown)$/i.test(file)) {
      showError("No readable Markdown file was specified.");
      return;
    }

    if (!window.SiteMarkdown || typeof window.SiteMarkdown.render !== "function") {
      showError("Markdown renderer is not loaded. Check that assets/js/markdown.js is included.");
      return;
    }

    var entry = articles.filter(function (article) {
      return safeText(article.href).split(/[?#]/)[0] === file;
    })[0];

    if (entry) {
      if (categoryEl) categoryEl.textContent = safeText(entry.category, "Article");
      if (dateEl) {
        dateEl.textContent = formatDate(entry.date);
        if (safeText(entry.date)) dateEl.setAttribute("datetime", safeText(entry.date));
      }
      if (eyebrow) eyebrow.hidden = false;
      if (metaEl) metaEl.hidden = false;
    } else {
      if (eyebrow) eyebrow.hidden = true;
      if (metaEl) metaEl.hidden = true;
    }

    fetch(file, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      })
      .then(function (source) {
        var headingMatch = source.match(/^\s*#\s+(.+?)\s*(?:\n+|$)/);
        var headingText = "";
        if (headingMatch) {
          headingText = headingMatch[1].replace(/[*_`]/g, "").trim();
          source = source.slice(headingMatch[0].length);
        }
        var title = safeText(entry && entry.title) || headingText || "Article";
        var siteName = safeText(content.profile && content.profile.name);
        if (titleEl) titleEl.textContent = title;
        document.title = title + (siteName ? " · " + siteName : "");
        container.innerHTML = window.SiteMarkdown.render(source);
      })
      .catch(function () {
        showError("Could not load this article. Make sure the Markdown file exists at the path configured in content/notes.js.");
      });
  }

  function initAvatarFallback() {
    var image = $("#avatar-img");
    if (!image) return;
    var frame = image.closest(".hero-photo");
    if (!frame) return;
    /* 没有配置头像时不显示头像区域 */
    if (!safeText(content.profile && content.profile.avatar)) {
      frame.hidden = true;
      return;
    }
    frame.hidden = false;
    image.addEventListener("error", function () { frame.classList.add("is-fallback"); });
    image.addEventListener("load", function () { frame.classList.remove("is-fallback"); });
    if (image.complete && image.naturalWidth === 0) frame.classList.add("is-fallback");
  }

  function init() {
    applyBindings();
    renderProfileLinks();
    renderInterests();
    renderAbout();
    initAvatarFallback();
    renderRecentWork();
    renderArticles();
    renderFilters();
    initModal();
    initMarkdownReader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
