/* ==========================================================================
   Madhavan Seshadri — Personal Site Interactions
   Lightweight vanilla JS: theme persistence, filtering, reveals, clipboard.
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const THEME_KEY = "ms-theme";

  // Theme initialization
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      const next = theme === "dark" ? "light" : "dark";
      toggle.setAttribute("aria-label", `Switch to ${next} mode`);
      toggle.setAttribute("title", `Switch to ${next} mode`);
    }
  }

  applyTheme(getPreferredTheme());

  document.addEventListener("DOMContentLoaded", () => {
    // Theme toggle button
    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
      });
    }

    // Sticky nav border on scroll
    const nav = document.getElementById("site-nav");
    if (nav) {
      const onScroll = () => {
        nav.classList.toggle("is-scrolled", window.scrollY > 12);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // Mobile menu drawer
    const menuToggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuToggle && mobileNav) {
      const closeMenu = () => {
        mobileNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      };

      menuToggle.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        document.body.style.overflow = isOpen ? "hidden" : "";
      });

      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMenu();
      });
    }

    // Active nav section highlight
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (navLinks.length > 0 && "IntersectionObserver" in window) {
      const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );

      sections.forEach((sec) => sectionObserver.observe(sec));
    }

    // Generic filter bar handler (Publications & Patents)
    function initFilter(barId, itemSelector, countId, labelSingular, labelPlural) {
      const bar = document.getElementById(barId);
      if (!bar) return;
      const buttons = Array.from(bar.querySelectorAll(".filter-tab"));
      const items = Array.from(document.querySelectorAll(itemSelector));
      const countEl = document.getElementById(countId);

      function updateCount(visible) {
        if (!countEl) return;
        countEl.textContent = `${visible} ${visible === 1 ? labelSingular : labelPlural}`;
      }

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const filter = btn.dataset.filter;
          buttons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });

          let visible = 0;
          items.forEach((item) => {
            const tags = (item.dataset.category || "").split(/\s+/).filter(Boolean);
            const show = filter === "all" || tags.includes(filter);
            item.hidden = !show;
            if (show) visible += 1;
          });
          updateCount(visible);
        });
      });

      updateCount(items.length);
    }

    initFilter("pub-filters", ".pub-item", "pub-count", "paper", "papers");
    initFilter("patent-filters", ".patent-row", "patent-count", "filing", "filings");

    // Copy email toast
    const copyBtn = document.getElementById("copy-email-btn");
    const toast = document.getElementById("toast");
    let toastTimer = null;

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
      }, 2400);
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email = copyBtn.dataset.email || "mseshadri7@gmail.com";
        try {
          await navigator.clipboard.writeText(email);
          showToast(`Copied ${email}`);
        } catch (_) {
          const input = document.createElement("input");
          input.value = email;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          input.remove();
          showToast(`Copied ${email}`);
        }
      });
    }

    // Subtle scroll reveal
    const revealEls = Array.from(document.querySelectorAll(".reveal"));
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  });
})();
