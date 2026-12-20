/**
 * 个人主页交互与渲染
 * 内容全部来自同目录下的 content.js 中的 window.SITE_CONTENT
 * 同一份脚本由 index.html / articles.html / about.html / contact.html 共用，
 * 各页面只会渲染自己包含的元素。
 */
(function () {
  "use strict";

  var content = window.SITE_CONTENT;
  if (!content) {
    console.error("[site] 未找到 window.SITE_CONTENT，请检查 content.js 是否已正确加载。");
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
      var pageLabels = { articles: "文章", about: "关于", contact: "联系" };
      if (pageLabels[page] && name) document.title = pageLabels[page] + " · " + name;
    }

    $$("[data-bind]").forEach(function (node) {
      var value = getPath(content, node.getAttribute("data-bind"));
      if (value === undefined || value === null) return;
      node.textContent = value;
    });

    var profile = content.profile || {};

    /* 没有填写的可选字段直接隐藏，避免出现空行 */
    var affiliation = $(".intro-affiliation");
    if (affiliation) affiliation.hidden = !safeText(profile.affiliation);

    var nameEn = $(".intro-en");
    if (nameEn) {
      var en = safeText(profile.nameEn);
      nameEn.hidden = !en || en.toLowerCase() === name.toLowerCase();
    }

    var now = $(".intro-now");
    if (now) now.hidden = !safeText(profile.currently);

    $$("[data-bind-src]").forEach(function (node) {
      var src = safeText(getPath(content, node.getAttribute("data-bind-src")));
      if (src) node.setAttribute("src", src);
    });

    $$("[data-bind-alt]").forEach(function (node) {
      var alt = safeText(getPath(content, node.getAttribute("data-bind-alt")));
      if (alt) node.setAttribute("alt", alt + " 的头像");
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

  var articles = (Array.isArray(content.articles) ? content.articles : []).map(function (article, index) {
    var copy = {};
    Object.keys(article || {}).forEach(function (key) { copy[key] = article[key]; });
    copy._sourceIndex = index;
    return copy;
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
    if (/\.html?$/i.test(href)) return "HTML";
    return "链接";
  }

  function isPdfArticle(article) {
    var href = safeText(article.href).split(/[?#]/)[0];
    return /\.pdf$/i.test(href) || inferFormat(article).toUpperCase() === "PDF";
  }

  function isPreviewable(article) {
    if (!safeText(article.href) || safeText(article.href) === "#") return false;
    if (typeof article.preview === "boolean") return article.preview;
    return isPdfArticle(article);
  }

  function buildPreviewUrl(article) {
    var href = safeText(article.href);
    if (isPdfArticle(article) && href.indexOf("#") === -1) return href + "#view=FitH";
    return href;
  }

  function renderArticles() {
    if (!articleList) return;
    articleList.textContent = "";
    articleItems = [];

    articles.forEach(function (article, index) {
      var title = safeText(article.title, "未命名文章");
      var href = safeText(article.href, "#");
      var category = safeText(article.category, "未分类");
      var format = inferFormat(article);
      var previewable = isPreviewable(article);

      var item = el("article", "article-item" + (article.featured ? " is-featured" : ""));
      item.dataset.category = category;

      var date = el("time", "article-date", formatDate(article.date));
      if (safeText(article.date)) date.setAttribute("datetime", safeText(article.date));

      var body = el("div", "article-body");
      var heading = el("h2", "article-title");
      var link = el("a", "article-link", title);
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      if (previewable) {
        link.dataset.preview = String(index);
        link.setAttribute("aria-haspopup", "dialog");
      }
      heading.appendChild(link);
      heading.appendChild(el("span", "format-badge", format));
      if (article.featured) heading.appendChild(el("span", "article-featured", "置顶"));
      body.appendChild(heading);

      /* 论文信息：作者（自己的名字加粗）与发表处 */
      var authors = Array.isArray(article.authors)
        ? article.authors.map(function (author) { return safeText(author); }).filter(Boolean)
        : [];
      if (authors.length) {
        var authorLine = el("p", "article-authors");
        var selfName = safeText(content.profile && content.profile.name).toLowerCase();
        authors.forEach(function (author, authorIndex) {
          if (authorIndex > 0) authorLine.appendChild(document.createTextNode(", "));
          var isSelf = selfName && author.replace(/[*†‡]/g, "").trim().toLowerCase() === selfName;
          authorLine.appendChild(isSelf ? el("strong", "", author) : document.createTextNode(author));
        });
        body.appendChild(authorLine);
      }

      var venue = safeText(article.venue);
      if (venue) body.appendChild(el("p", "article-venue", venue));

      var summary = safeText(article.summary);
      if (summary) body.appendChild(el("p", "article-summary", summary));

      var tags = Array.isArray(article.tags) ? article.tags.map(function (tag) { return safeText(tag); }).filter(Boolean) : [];
      if (tags.length) {
        var tagList = el("ul", "article-tags");
        tagList.setAttribute("aria-label", "文章标签");
        tags.forEach(function (tag) {
          tagList.appendChild(el("li", "article-tag", tag));
        });
        body.appendChild(tagList);
      }

      /* 额外链接：[arXiv] [Code] [BibTeX] 等 */
      var extraLinks = (Array.isArray(article.links) ? article.links : []).filter(function (entry) {
        return entry && safeText(entry.url);
      });
      if (extraLinks.length) {
        var linkList = el("ul", "article-extra-links");
        linkList.setAttribute("aria-label", "相关链接");
        extraLinks.forEach(function (entry) {
          var li = el("li");
          var anchor = el("a", "", safeText(entry.label, "Link"));
          anchor.href = safeText(entry.url);
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          li.appendChild(anchor);
          linkList.appendChild(li);
        });
        body.appendChild(linkList);
      }

      item.appendChild(date);
      item.appendChild(body);
      articleList.appendChild(item);
      articleItems.push({ node: item, category: category });
    });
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
      var category = safeText(article.category, "未分类");
      if (categories.indexOf(category) === -1) categories.push(category);
    });

    var options = [{
      label: safeText(content.writing && content.writing.allLabel, "全部"),
      value: "",
      count: articles.length,
    }];
    categories.forEach(function (category) {
      options.push({
        label: category,
        value: category,
        count: articles.filter(function (article) { return safeText(article.category, "未分类") === category; }).length,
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
      if (!articles.length) articleCount.textContent = "还没有文章";
      else if (!activeFilter) articleCount.textContent = "共 " + articles.length + " 篇文章";
      else articleCount.textContent = "显示 " + shown + " / " + articles.length + " 篇";
    }

    if (articleEmpty) {
      articleEmpty.hidden = shown > 0;
      var emptyText = $("[data-empty-text]", articleEmpty);
      if (emptyText) {
        emptyText.textContent = articles.length
          ? "这个分类下暂时还没有文章，换一个看看吧。"
          : "文章正在路上，敬请期待。";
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

    var title = safeText(article.title, "文章预览");
    var category = safeText(article.category);
    var format = inferFormat(article);
    var href = safeText(article.href, "#");

    if (modalTitle) modalTitle.textContent = title;
    if (modalKicker) {
      modalKicker.textContent = [category, format + " 预览"].filter(Boolean).join(" · ");
    }
    if (modalFrame) {
      modalFrame.title = "《" + title + "》预览";
      modalFrame.src = buildPreviewUrl(article);
    }
    if (modalDownload) modalDownload.href = href;
    if (modalOpen) modalOpen.href = href;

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

  function initAvatarFallback() {
    var image = $("#avatar-img");
    if (!image) return;
    var frame = image.closest(".intro-photo");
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
    renderArticles();
    renderFilters();
    initModal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
