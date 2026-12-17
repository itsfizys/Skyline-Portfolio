/* Applies window.SITE_CONFIG to the page. Runs on load and again after re-renders. */
(function () {
  var cfg = window.SITE_CONFIG;
  if (!cfg) return;

  var observer = null;
  var applying = false;
  var timer = 0;

  function lang() {
    return document.documentElement.lang === "ja" ? "ja" : "en";
  }

  function pick(value) {
    if (value && typeof value === "object") {
      return value[lang()] != null ? value[lang()] : value.en;
    }
    return value;
  }

  function setText(node, value) {
    if (!node || value == null) return;
    var next = String(value);
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  function directTextNodes(el) {
    var out = [];
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3) out.push(n);
    }
    return out;
  }

  function visibleTextNode(el) {
    var nodes = directTextNodes(el);
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i].nodeValue.replace(/\u2060/g, "").trim();
      if (t !== "") return nodes[i];
    }
    return null;
  }

  function patchHeader() {
    var header = document.querySelector("header h1 a");
    if (!header) return;
    var spans = header.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      var span = spans[i];
      if (span.getAttribute("lang") === "ja") {
        if (cfg.name && cfg.name.ja) setText(visibleTextNode(span), cfg.name.ja);
      } else if (cfg.name) {
        setText(visibleTextNode(span), pick(cfg.name));
      }
    }
  }

  function patchFooter() {
    if (!cfg.links) return;
    var map = {
      GitHub: cfg.links.github,
      Discord: cfg.links.discord,
      "SSH public key": cfg.links.sshKey
    };
    var links = document.querySelectorAll("footer a[aria-label]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = map[a.getAttribute("aria-label")];
      if (href) a.setAttribute("href", href);
    }
  }

  function patchMeta() {
    if (cfg.title) document.title = cfg.title;
    var metas = [
      ['meta[name="description"]', cfg.description],
      ['meta[property="og:title"]', cfg.title],
      ['meta[property="og:description"]', cfg.description],
      ['meta[property="og:url"]', cfg.url]
    ];
    for (var i = 0; i < metas.length; i++) {
      var el = document.querySelector(metas[i][0]);
      if (el && metas[i][1]) el.setAttribute("content", metas[i][1]);
    }
  }

  function patchSection(section, data) {
    if (!section || !data) return;

    var h2 = section.querySelector("h2");
    if (h2 && data.label) setText(visibleTextNode(h2), pick(data.label));

    var stack = section.querySelector(".space-y-4");
    if (!stack) return;
    var first = stack.children[0];
    var card = stack.children[1];

    if (first) {
      var chip = first.querySelector("a");
      if (chip && data.chip) {
        if (data.chip.url) chip.setAttribute("href", data.chip.url);
        var chipImg = chip.querySelector("img");
        if (chipImg && data.chip.icon) chipImg.setAttribute("src", data.chip.icon);
        if (data.chip.label) setText(visibleTextNode(chip), data.chip.label);
      }
      var desc = pick(data.text);
      if (desc) {
        var textNodes = directTextNodes(first);
        for (var i = textNodes.length - 1; i >= 0; i--) {
          if (textNodes[i].nodeValue.trim() !== "") {
            setText(textNodes[i], desc);
            break;
          }
        }
      }
    }

    if (card && data.project) {
      var p = data.project;
      var titleLink = card.querySelector("a");
      if (titleLink) {
        if (p.url) titleLink.setAttribute("href", p.url);
        var img = titleLink.querySelector("img");
        if (img && p.icon) img.setAttribute("src", p.icon);
        if (p.title) setText(visibleTextNode(titleLink), pick(p.title));
      }
      var meta = card.querySelector("div");
      if (meta) {
        var site = meta.querySelector("span");
        if (site && p.site) setText(visibleTextNode(site), p.site);
        var rel = meta.querySelector("a");
        if (rel) {
          if (p.relatedUrl) rel.setAttribute("href", p.relatedUrl);
          if (p.related) setText(visibleTextNode(rel), pick(p.related));
        }
      }
    }
  }

  function apply() {
    if (applying) return;
    applying = true;
    if (observer) observer.disconnect();
    try {
      patchMeta();
      patchHeader();
      patchFooter();
      var sections = document.querySelectorAll("main section");
      if (sections[0]) patchSection(sections[0], cfg.work);
      if (sections[1]) patchSection(sections[1], cfg.building);
    } catch (err) {
      if (window.console) console.error("apply-config:", err);
    } finally {
      applying = false;
      if (observer) observe();
    }
  }

  function schedule() {
    if (timer) return;
    timer = window.requestAnimationFrame(function () {
      timer = 0;
      apply();
    });
  }

  function observe() {
    if (!observer || !document.body) return;
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true
    });
  }

  function init() {
    apply();
    if ("MutationObserver" in window) {
      observer = new MutationObserver(schedule);
      observe();
    }
    window.addEventListener("load", apply);
  }

  window.applySiteConfig = apply;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
