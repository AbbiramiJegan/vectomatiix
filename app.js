/* =========================================================
   VECTOMATRIIX ENGINEERING — site behaviour
   All page content lives in the HTML files. This file only adds:
   navigation state, mobile menu, page transitions, scroll reveals,
   the enquiry form, and the map fallback.
   ========================================================= */

/* ---------------------------------------------------------
   ENQUIRY SUBMISSION — connect your backend here
   (Formspree, EmailJS, your own API...). Resolve on success,
   throw an Error on failure.
   --------------------------------------------------------- */
async function submitEnquiry(payload) {
  // Example:
  // const r = await fetch('https://your-endpoint', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload)
  // });
  // if (!r.ok) throw new Error('Submission failed');
  await new Promise((r) => setTimeout(r, 1100)); // simulated delay: no backend connected yet
  console.info("[Enquiry not sent: no backend configured]", payload);
}

(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Light / dark theme toggle ----------
     The starting theme is set by the small script in each page's <head>.
     A visitor's choice is remembered on their device. */
  const root = document.documentElement;
  function updateToggleLabels() {
    const light = root.getAttribute("data-theme") === "light";
    $$("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
      btn.setAttribute("title", light ? "Dark mode" : "Light mode");
    });
  }
  $$("[data-theme-toggle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      if (!reduceMotion) {
        root.classList.add("theme-anim");
        setTimeout(() => root.classList.remove("theme-anim"), 500);
      }
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("vx-theme", next);
      } catch (e) {}
      updateToggleLabels();
    }),
  );
  updateToggleLabels();

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Navbar: compact on scroll + subtle hero parallax ---------- */
  const nav = $("#nav");
  const parallax = $("[data-parallax]");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    nav && nav.classList.toggle("scrolled", y > 24);
    if (parallax && !reduceMotion && y < 1200) parallax.style.transform = `translateY(${y * 0.08}px)`;
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const drawer = $("#drawer");
  function setMenu(open) {
    if (!burger || !drawer) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open)
      setTimeout(() => {
        const a = drawer.querySelector("a");
        a && a.focus();
      }, 300);
  }
  burger && burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer && drawer.classList.contains("open")) {
      setMenu(false);
      burger.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setMenu(false);
  });

  /* ---------- Page transitions ---------- */
  const wipe = $("#wipe");
  const FLAG = "vx-wipe";
  const store = {
    get() {
      try {
        return sessionStorage.getItem(FLAG);
      } catch (e) {
        return null;
      }
    },
    set() {
      try {
        sessionStorage.setItem(FLAG, "1");
      } catch (e) {}
    },
    clear() {
      try {
        sessionStorage.removeItem(FLAG);
      } catch (e) {}
    },
  };
  // Arriving from an internal link: start covered, then reveal
  if (wipe && !reduceMotion && store.get()) {
    wipe.classList.add("enter");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        wipe.classList.remove("enter");
        wipe.classList.add("leave");
      }),
    );
  }
  store.clear();
  // Leaving via an internal page link: cover, then navigate
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || !wipe || reduceMotion) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin && location.protocol !== "file:") return;
    if (!/\.html$/.test(url.pathname) && !url.pathname.endsWith("/")) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / in-page anchor
    e.preventDefault();
    setMenu(false);
    wipe.classList.remove("leave");
    wipe.classList.add("cover");
    store.set();
    setTimeout(() => {
      location.href = a.href;
    }, 480);
  });
  // Coming back via the browser's back button (page restored from cache)
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && wipe) wipe.classList.remove("cover", "enter");
  });

  /* ---------- Scroll reveals (only items that start below the fold) ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.remove("wait");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    const vh = window.innerHeight;
    $$(".rv").forEach((el, i) => {
      if (el.getBoundingClientRect().top > vh * 0.92) {
        el.classList.add("wait");
        el.style.transitionDelay = (i % 4) * 60 + "ms";
        io.observe(el);
      }
    });
  }

  /* ---------- Map: fall back to a static plate where embeds are blocked (e.g. previews) ---------- */
  const liveMap = $("[data-live-map]");
  if (liveMap && /claude|anthropic/i.test(location.hostname)) {
    liveMap.remove();
    const fb = $("[data-map-fallback]");
    fb && (fb.hidden = false);
  }

  /* ---------- Enquiry form ---------- */
  const form = $("#enquiry");
  if (!form) return;
  const success = $("#success");

  // Preselect the service from links such as contact.html?service=Automation
  const wanted = new URLSearchParams(location.search).get("service");
  const select = $("#f-service");
  if (wanted && select && Array.from(select.options).some((o) => o.value === wanted)) select.value = wanted;

  const rules = {
    "f-name": (v) => (v.trim() ? "" : "Enter your name."),
    "f-email": (v) =>
      !v.trim()
        ? "Enter your email address."
        : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
          ? ""
          : "Enter a valid email, e.g. name@company.com.",
    "f-phone": (v) => (!v.trim() || /^[+()\d\s-]{6,}$/.test(v.trim()) ? "" : "Use digits, spaces, + or - only."),
    "f-service": (v) => (v ? "" : "Choose the solution this relates to."),
    "f-message": (v) => (v.trim().length >= 10 ? "" : "Tell us a little more (at least 10 characters)."),
  };
  function check(id) {
    const el = document.getElementById(id);
    const msg = rules[id](el.value);
    el.closest(".field").classList.toggle("invalid", !!msg);
    el.setAttribute("aria-invalid", String(!!msg));
    document.getElementById(id + "-err").textContent = msg;
    return !msg;
  }
  Object.keys(rules).forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("blur", () => check(id));
    el.addEventListener("input", () => {
      if (el.closest(".field").classList.contains("invalid")) check(id);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) {
      const bad = form.querySelector(".invalid input, .invalid select, .invalid textarea");
      bad && bad.focus();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const btnText = btn.querySelector("span");
    btn.disabled = true;
    btnText.textContent = "Sending…";

    const data = Object.fromEntries(new FormData(form).entries());
    const payload = {
      name: data["f-name"],
      company: data["f-company"],
      email: data["f-email"],
      phone: data["f-phone"],
      service: data["f-service"],
      message: data["f-message"],
      submittedAt: new Date().toISOString(),
    };
    try {
      await submitEnquiry(payload);
      $("[data-success-name]").textContent = payload.name.trim().split(/\s+/)[0];
      $("[data-success-service]").textContent = payload.service;
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch (err) {
      document.getElementById("f-message-err").textContent =
        "The enquiry could not be sent. Check your connection and try again.";
    } finally {
      btn.disabled = false;
      btnText.textContent = "Submit enquiry";
    }
  });

  const again = $("#send-another");
  again &&
    again.addEventListener("click", () => {
      form.reset();
      $$(".field", form).forEach((f) => f.classList.remove("invalid"));
      $$(".err", form).forEach((s) => {
        s.textContent = "";
      });
      success.hidden = true;
      form.hidden = false;
      document.getElementById("f-name").focus();
    });
})();
