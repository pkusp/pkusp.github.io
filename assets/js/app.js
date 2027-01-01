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

  /* 本地 Markdown 文件指向独立阅读页 article.html?file=... */
  function readerUrl(value) {
    var clean = safeText(value).split(/[?#]/)[0];
    return "article.html?file=" + encodeURIComponent(clean);
  }

  function resolveArticleHref(value) {
    var href = safeText(value, "#");
    if (href === "#") return href;
    if (!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href) && /\.(md|markdown)(?:[?#].*)?$/i.test(href)) {
      return readerUrl(href);
    }
    return href;
  }

  /* 作者超过 5 位时，只显示本人附近的 3 位，前方用省略号，后方用 et al. */
  function buildAuthorLine(article, className) {
    var authors = Array.isArray(article.authors)
      ? article.authors.map(function (author) { return safeText(author); }).filter(Boolean)
      : [];
    if (!authors.length) return null;

    var authorLine = el("p", className);
    var profile = content.profile || {};
    var selfNames = [profile.name, profile.publicationName].map(function (name) {
      return safeText(name).toLowerCase();
    }).filter(Boolean);
    function isSelf(author) {
      return selfNames.indexOf(author.replace(/[*†‡]/g, "").trim().toLowerCase()) !== -1;
    }

    var windowSize = 3;
    var start = 0;
    var end = authors.length;
    if (authors.length > 5) {
      var selfIndex = -1;
      authors.forEach(function (author, index) {
        if (selfIndex === -1 && isSelf(author)) selfIndex = index;
      });
      end = Math.min(authors.length, windowSize);
      if (selfIndex !== -1) {
        start = Math.max(0, Math.min(selfIndex - 1, authors.length - windowSize));
        end = start + windowSize;
      }
    }

    if (start > 0) authorLine.appendChild(document.createTextNode("…, "));
    for (var i = start; i < end; i++) {
      if (i > start) authorLine.appendChild(document.createTextNode(", "));
      authorLine.appendChild(isSelf(authors[i]) ? el("strong", "", authors[i]) : document.createTextNode(authors[i]));
    }
    if (end < authors.length) {
      authorLine.appendChild(document.createTextNode(", "));
      authorLine.appendChild(el("em", "", "et al."));
    }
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
    heading.appendChild(link);
    heading.appendChild(el("span", "format-badge", format));
    if (article.featured) heading.appendChild(el("span", "article-featured", "Featured"));
    body.appendChild(heading);

    var authorLine = buildAuthorLine(article, "article-authors");
    if (authorLine) body.appendChild(authorLine);

    var venue = [safeText(article.venue), safeText(article.highlight)].filter(Boolean).join(" · ");
    if (venue) body.appendChild(el("p", "article-venue", venue));
    var footnote = safeText(article.footnote);
    if (footnote) body.appendChild(el("p", "pub-footnote", footnote));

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

  /* 论文与技术报告：有主图时左图右文，否则保持日期左栏。 */
  function buildPaperItem(article) {
    var title = safeText(article.title, "Untitled Paper");
    var href = resolveArticleHref(article.href);
    var venue = safeText(article.venue);
    var highlight = safeText(article.highlight);
    var image = safeText(article.image);
    var dateText = formatDate(article.date);

    var item = el("article", "pub-item" + (image ? " has-figure" : ""));

    var body = el("div", "pub-body");
    if (image) {
      var figure = el("figure", "pub-figure");
      var img = el("img");
      img.src = image;
      img.alt = safeText(article.imageAlt, title + " — overview figure");
      img.loading = "lazy";
      img.decoding = "async";
      figure.appendChild(img);
      item.appendChild(figure);

      if (dateText || venue || highlight) {
        var meta = el("div", "pub-meta");
        if (dateText) {
          var metaDate = el("time", "pub-meta-date", dateText);
          if (safeText(article.date)) metaDate.dateTime = safeText(article.date);
          meta.appendChild(metaDate);
        }
        if (venue) meta.appendChild(el("span", "pub-meta-venue", venue));
        if (highlight) meta.appendChild(el("span", "pub-highlight", highlight));
        body.appendChild(meta);
      }
    } else {
      var side = el("div", "pub-side");
      if (venue) {
        side.appendChild(el("span", "pub-venue", venue));
      } else if (dateText) {
        var date = el("time", "article-date", dateText);
        if (safeText(article.date)) date.dateTime = safeText(article.date);
        side.appendChild(date);
      }
      if (highlight) side.appendChild(el("span", "pub-highlight", highlight));
      item.appendChild(side);
    }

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
    var dateText = formatDate(article.date);
    if (dateText) side.appendChild(el("span", "oss-date", dateText));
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

    articles.forEach(function (article) {
      var item = buildArticleItem(article, { heading: "h2" });
      articleList.appendChild(item);
      articleItems.push({ node: item, topics: getEntryTopics(article) });
    });
  }

  /* 文章页筛选标签：优先使用 tags，没有 tags 时退回 category */
  function getEntryTopics(article) {
    var tags = Array.isArray(article.tags)
      ? article.tags.map(function (tag) { return safeText(tag); }).filter(Boolean)
      : [];
    if (tags.length) return tags;
    return [safeText(article.category, "Uncategorized")];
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

    var papers = [];
    var reports = [];
    var openSource = [];
    articles.forEach(function (article) {
      var kind = getEntryKind(article);
      if (kind === "opensource") openSource.push(article);
      if (kind === "paper") {
        if (article.category === "Technical Report") reports.push(article);
        else papers.push(article);
      }
    });

    /* 各组按展示顺序共用首页名额，笔记仅在文章页展示。 */
    list.textContent = "";
    function appendGroup(id, label, entries, builder) {
      if (!entries.length || !limit) return;
      var items = entries.slice(0, limit);
      list.appendChild(buildWorkGroup(id, label, "pub-list", items, builder));
      limit -= items.length;
    }
    appendGroup("recent-publications-title", safeText(config.publicationsLabel, "Publications"), papers, buildPaperItem);
    appendGroup("recent-reports-title", safeText(config.reportsLabel, "Technical Reports"), reports, buildPaperItem);
    appendGroup("recent-opensource-title", safeText(config.openSourceLabel, "Open Source"), openSource, buildOpenSourceItem);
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

    var topicCounts = [];
    articles.forEach(function (article) {
      getEntryTopics(article).forEach(function (topic) {
        var existing = topicCounts.filter(function (entry) { return entry.label === topic; })[0];
        if (existing) existing.count += 1;
        else topicCounts.push({ label: topic, count: 1 });
      });
    });
    /* 出现次数多的标签排前面，其次保持文章列表中的出现顺序 */
    topicCounts.sort(function (a, b) { return b.count - a.count; });

    var options = [{
      label: safeText(content.writing && content.writing.allLabel, "All"),
      value: "",
      count: articles.length,
    }];
    topicCounts.forEach(function (topic) {
      options.push({
        label: topic.label,
        value: topic.label,
        count: topic.count,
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
      var matches = !activeFilter || entry.topics.indexOf(activeFilter) !== -1;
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
          ? "No articles with this tag yet. Try another one."
          : "Articles are on the way. Stay tuned.";
      }
    }
    if (articleList) articleList.hidden = shown === 0;
  }

  /* ------------------------------------------------------------
   * 独立 Markdown 阅读页（article.html?file=...，渲染逻辑在 markdown.js）
   * ---------------------------------------------------------- */
  function initMarkdownReader() {
    var container = $("#markdown-content");
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var file = safeText(params.get("file"));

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
        if (typeof window.SiteMarkdown.typeset === "function") {
          window.SiteMarkdown.typeset(container);
        }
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
    initMarkdownReader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
