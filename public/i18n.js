// Knot site languages. The HTML is in English; i18n/<language>.json maps each English text to its
// translation. A text without a translation stays in English.
(() => {
  const LANGUAGES = {
    en: "English",
    "pt-BR": "Português",
    es: "Español",
    fr: "Français",
    de: "Deutsch",
    ru: "Русский",
    "zh-CN": "简体中文",
    ja: "日本語",
    hi: "हिन्दी",
    ar: "العربية",
    id: "Indonesia",
  };
  const KEY = "knot-language";
  const base = (tag) => tag.toLowerCase().split(/[-_]/)[0];
  const match = (tag) => tag && Object.keys(LANGUAGES).find((known) => base(known) === base(tag));
  const saved = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  const save = (language) => {
    try {
      localStorage.setItem(KEY, language);
    } catch {
      // Storage is blocked: the choice lasts for this page only.
    }
  };

  // An explicit choice wins (?lang= or the menu), then the browser's languages in order, then English.
  const asked = match(new URLSearchParams(location.search).get("lang"));
  if (asked) save(asked);
  const language = asked || match(saved()) || (navigator.languages ?? [navigator.language]).map(match).find(Boolean) || "en";

  const root = document.documentElement;
  const clean = (text) => text.replace(/\s+/g, " ").trim();
  let texts = {};
  const t = (text) => texts[clean(text)] ?? text;

  const translate = () => {
    const swap = (node, name) => {
      const value = node.getAttribute(name);
      if (value) node.setAttribute(name, t(value));
    };
    document.title = t(document.title);
    swap(document.querySelector('meta[name="description"]'), "content");
    document.querySelectorAll("[aria-label]").forEach((node) => swap(node, "aria-label"));
    document.querySelectorAll("img[alt]").forEach((node) => swap(node, "alt"));
    // Sentences with links or code inside are translated whole, markup included.
    document.querySelectorAll("[data-i18n-html]").forEach((node) => (node.innerHTML = t(node.innerHTML)));
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) =>
      node.nodeType === 1 && node.matches("[data-i18n-html], [data-i18n-skip], svg, script")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.nodeType === 3 && clean(node.data);
      if (text && texts[text]) node.data = node.data.replace(node.data.trim(), () => texts[text]);
    }
    document.querySelectorAll("[data-i18n-only]").forEach((node) => (node.hidden = false));
    root.lang = language;
  };

  const loaded = new Promise((done) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", done, { once: true });
    else done();
  });
  const menu = () => {
    const select = document.querySelector("#language");
    select.replaceChildren(...Object.entries(LANGUAGES).map(([code, name]) => new Option(name, code, false, code === language)));
    select.addEventListener("change", () => {
      save(select.value);
      const url = new URL(location.href);
      url.searchParams.delete("lang");
      history.replaceState(null, "", url);
      location.reload();
    });
  };

  let ready = Promise.resolve();
  if (language !== "en") {
    // Nothing shows until the texts are in place, or after 3 seconds in English.
    root.classList.add("translating");
    const file = fetch(`i18n/${language}.json`, { signal: AbortSignal.timeout?.(3000) }).then((answer) => {
      if (!answer.ok) throw new Error(answer.status);
      return answer.json();
    });
    ready = Promise.all([file, loaded])
      .then(([map]) => {
        texts = map;
        translate();
      })
      .catch(() => loaded)
      .finally(() => root.classList.remove("translating"));
  }
  loaded.then(menu);
  window.knotLanguage = { t, ready };
})();
