(() => {
  "use strict";
  document.documentElement.classList.add("js");

  /* Header: solid background once the page scrolls past the hero top */
  const header = document.querySelector(".site-header");
  const callBar = document.querySelector(".call-bar");
  const hero = document.querySelector(".hero");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-solid", y > 40);
    if (callBar && hero) callBar.classList.toggle("is-visible", y > hero.offsetHeight * 0.6);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile navigation */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  const setNav = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

  /* Menu tabs (WAI-ARIA tabs pattern) */
  const tabs = Array.from(document.querySelectorAll('.menu-tabs [role="tab"]'));
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  const select = (i, focus) => {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    if (focus) tabs[i].focus();
    tabs[i].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i, false));
    tab.addEventListener("keydown", (e) => {
      const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (e.key in map) {
        e.preventDefault();
        select((map[e.key] + tabs.length) % tabs.length, true);
      }
    });
  });
  panels.forEach((p, j) => { p.hidden = j !== 0; p.tabIndex = 0; });

  /* Open / closed status, in Williams time (Arizona does not observe DST) */
  const OPEN = 11, CLOSE = 22;
  const updateStatus = () => {
    const hour = Number(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Phoenix", hour: "numeric", hourCycle: "h23",
    }).format(new Date()));
    const open = hour >= OPEN && hour < CLOSE;
    document.querySelectorAll("[data-open-status]").forEach((el) => {
      el.textContent = open ? "Open now" : "Closed now · opens 11 AM";
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
    });
  };
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  /* Gallery lightbox */
  const dialog = document.querySelector(".lightbox");
  const links = Array.from(document.querySelectorAll("[data-lightbox]"));
  if (dialog && typeof dialog.showModal === "function" && links.length) {
    const img = dialog.querySelector("img");
    let index = 0;
    const show = (i) => {
      index = (i + links.length) % links.length;
      const thumb = links[index].querySelector("img");
      img.src = links[index].href;
      img.alt = thumb ? thumb.alt : "";
    };
    links.forEach((a, i) => a.addEventListener("click", (e) => {
      e.preventDefault();
      show(i);
      dialog.showModal();
    }));
    dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
    dialog.querySelector(".lightbox-prev").addEventListener("click", () => show(index - 1));
    dialog.querySelector(".lightbox-next").addEventListener("click", () => show(index + 1));
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    });
  }

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
