(() => {
  const STORAGE_KEY = "fsts-landing-lang";
  const SUPPORTED = ["de", "en", "ru"];
  const catalog = window.FSTS_I18N || {};

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function detectLang() {
    const fromQuery = new URLSearchParams(window.location.search).get("lang");
    if (fromQuery) {
      const short = fromQuery.toLowerCase().slice(0, 2);
      if (SUPPORTED.includes(short)) return short;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {
      /* ignore */
    }
    const nav = (navigator.language || "en").toLowerCase();
    if (nav.startsWith("de")) return "de";
    if (nav.startsWith("ru")) return "ru";
    return "en";
  }

  function applyLang(lang) {
    const t = catalog[lang] || catalog.en;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const value = t[key];
      if (value == null) return;
      if (el.tagName === "META" && el.getAttribute("name") === "description") {
        el.setAttribute("content", value);
      } else if (el.tagName === "TITLE") {
        document.title = value;
      } else {
        el.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const value = t[key];
      if (value == null) return;
      el.innerHTML = value;
    });

    const stages = document.querySelector("[data-i18n-stages]");
    if (stages && Array.isArray(t.stages)) {
      stages.innerHTML = t.stages.map((name) => `<li>${name}</li>`).join("");
    }

    const app = document.getElementById("app-preview");
    if (app) {
      app.href = `https://alinaosh.github.io/from-shadow-to-self/?lang=${lang}`;
    }

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const active = btn.getAttribute("data-set-lang") === lang;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.classList.toggle("is-active", active);
    });

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      /* ignore */
    }

    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
  }

  function setupLangSwitch() {
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-set-lang");
        if (SUPPORTED.includes(next)) applyLang(next);
      });
    });
  }

  function setupReveal() {
    const nodes = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    nodes.forEach((el) => observer.observe(el));
  }

  setupLangSwitch();
  applyLang(detectLang());
  setupReveal();
})();
