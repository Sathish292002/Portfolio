"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const desktop = matchMedia("(min-width: 1025px)");
const root = document.documentElement;
root.classList.add("js");

/* =========================================================
   NAVIGATION
   ========================================================= */
function initNavigation() {
  const toggle = $("#navToggle");
  const menu = $("#mobileMenu");
  const backdrop = $("#menuBackdrop");
  const main = $("#main");
  const footer = $(".footer");
  const desktopNav = $("#navLinks");
  const resume = $("#resumeBtn");
  if (!toggle || !menu || !backdrop) return;

  let open = false;

  const setMenu = (next, restoreFocus = false) => {
    if (next === open) return;
    open = next;
    toggle.classList.toggle("active", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    menu.inert = !open;
    backdrop.hidden = !open;
    if (main) main.inert = open;
    if (footer) footer.inert = open;
    if (desktopNav) desktopNav.inert = open;
    if (resume) resume.inert = open;
    document.body.classList.toggle("menu-open", open);
    if (open) $(".mobile-link", menu)?.focus();
    else if (restoreFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => setMenu(!open, true));
  backdrop.addEventListener("click", () => setMenu(false, true));

  $$(".mobile-link", menu).forEach((link) =>
    link.addEventListener("click", () => {
      setMenu(false);
      const id = link.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }),
  );

  document.addEventListener("keydown", (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setMenu(false, true);
    }
    if (event.key === "Tab") {
      const nodes = [toggle, ...$$("a[href]", menu)];
      const current = nodes.indexOf(document.activeElement);
      if (event.shiftKey && current <= 0) {
        event.preventDefault();
        nodes.at(-1).focus();
      } else if (
        !event.shiftKey &&
        (current === nodes.length - 1 || current < 0)
      ) {
        event.preventDefault();
        nodes[0].focus();
      }
    }
  });

  desktop.addEventListener("change", (e) => {
    if (e.matches && open) {
      setMenu(false);
      $(".nav-link.active")?.focus();
    }
  });
}

/* =========================================================
   SCROLL PROGRESS + ACTIVE SECTION
   ========================================================= */
function initScroll() {
  const progress = $(".scroll-progress");
  const nav = $("#nav");
  const back = $("#backToTop");
  const circle = $(".progress-ring-circle");
  const links = $$(".nav-link, .mobile-link");
  const sections = $$("main > section[id]");
  if (!progress || !nav || !back || !circle || !sections.length) return;

  const circumference = 2 * Math.PI * 25;
  circle.style.strokeDasharray = String(circumference);

  let queued = false;
  let activeId = "";
  let docHeight = 0;

  const measure = () => {
    docHeight = root.scrollHeight;
  };
  if ("ResizeObserver" in window)
    new ResizeObserver(measure).observe(document.body);
  measure();

  function update() {
    queued = false;
    const y = window.scrollY;
    const range = Math.max(0, docHeight - window.innerHeight);
    const ratio = range ? Math.min(1, Math.max(0, y / range)) : 0;

    progress.style.transform = `scaleX(${ratio})`;
    circle.style.strokeDashoffset = String(circumference * (1 - ratio));
    nav.classList.toggle("scrolled", y > 40);

    const visible = y > 400;
    back.hidden = !visible;
    back.classList.toggle("visible", visible);

    let current = sections[0]?.id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 150) current = section.id;
    }
    if (range > 0 && y >= range - 2) current = sections.at(-1)?.id;

    if (current !== activeId) {
      activeId = current;
      links.forEach((link) => {
        const active = link.hash === `#${current}`;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
  }

  const schedule = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      measure();
      schedule();
    },
    { passive: true },
  );

  back.addEventListener("click", () => {
    const home = $("#home");
    if (home) {
      home.tabIndex = -1;
      home.focus({ preventScroll: true });
    }
    window.scrollTo({
      top: 0,
      behavior:
        reduced.matches || root.classList.contains("motion-paused")
          ? "instant"
          : "smooth",
    });
  });

  update();
}

/* =========================================================
   SKILL TABS
   ========================================================= */
function initTabs() {
  const bar = $("#skillTabs");
  if (!bar) return;
  const tabs = $$(".tab-btn", bar);
  const panels = $$(".tab-panel");
  if (!tabs.length) return;

  bar.setAttribute("role", "tablist");
  bar.hidden = false;

  tabs.forEach((tab) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `panel-${tab.dataset.tab}`);
  });
  panels.forEach((panel) => {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", `tab-${panel.dataset.panel}`);
    panel.tabIndex = 0;
  });

  function activate(index, focus = false) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !selected;
        panel.classList.toggle("active", selected);
      }
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(index));
    tab.addEventListener("keydown", (e) => {
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[e.key];
      if (next !== undefined) {
        e.preventDefault();
        activate(next, true);
      }
    });
  });

  activate(0);
}

/* =========================================================
   MARQUEE
   ========================================================= */
function initMarquee() {
  const track = $("#marqueeTrack");
  if (!track) return;
  const items = [
    "React",
    "JavaScript",
    "Next.js",
    "Node.js",
    "Python",
    "WordPress",
    "Figma",
    "Git",
    "HTML5",
    "CSS3",
    "MySQL",
  ];
  const group = document.createElement("div");
  group.className = "marquee-group";
  items.forEach((text) => {
    const item = document.createElement("span");
    item.className = "marquee-item";
    item.textContent = text;
    group.append(item);
  });
  track.append(group, group.cloneNode(true));
}

/* =========================================================
   MOTION / TYPEWRITER / CURSOR / TILT
   ========================================================= */
function initMotion() {
  const button = $("#motionToggle");
  const type = $("#typewriter");
  const reveals = $$(".reveal");
  const hero = $(".hero");
  const spotlight = $(".hero-spotlight");
  const card = $("#aboutCard");
  const dot = $(".cursor-dot");
  const ring = $(".cursor-ring");
  const words = [
    "modern web apps",
    "responsive UIs",
    "React experiences",
    "clean interfaces",
    "performant sites",
  ];

  let timer, observer;
  let userPaused = false;
  let word = 0;
  let char = words[0].length;
  let deleting = true;
  let pointerFrame = 0;
  const mouse = { x: 0, y: 0 };

  try {
    userPaused = localStorage.getItem("portfolio-motion") === "paused";
  } catch {}

  const paused = () => reduced.matches || userPaused;
  const canAnimate = () => !paused() && !document.hidden;
  const pointerEnabled = () => canAnimate() && fine.matches;

  function typeNext() {
    if (!canAnimate() || !type) return;
    const text = words[word];
    char += deleting ? -1 : 1;
    type.textContent = text.slice(0, char);
    let delay = deleting ? 40 : 70;
    if (deleting && char === 0) {
      deleting = false;
      word = (word + 1) % words.length;
      delay = 250;
    } else if (!deleting && char === text.length) {
      deleting = true;
      delay = 1700;
    }
    timer = setTimeout(typeNext, delay);
  }

  function resetPointer() {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    root.classList.remove("pointer-active");
    if (card) card.style.transform = "";
    if (ring) ring.classList.remove("hover");
  }

  function apply() {
    clearTimeout(timer);
    observer?.disconnect();

    root.classList.toggle("motion-paused", paused());

    if (button) {
      button.hidden = reduced.matches;
      button.setAttribute("aria-pressed", String(userPaused));
      button.textContent = userPaused
        ? "Resume animations"
        : "Pause animations";
    }

    if (!pointerEnabled()) resetPointer();

    if (paused()) {
      if (type) type.textContent = words[0];
      word = 0;
      char = words[0].length;
      deleting = true;
    }

    if (canAnimate()) timer = setTimeout(typeNext, 1400);

    if (!paused() && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("reveal-pending");
              entry.target.dataset.revealed = "true";
              observer.unobserve(entry.target);
            }
          }),
        { threshold: 0.06 },
      );

      reveals.forEach((el) => {
        if (
          el.getBoundingClientRect().top > innerHeight &&
          !el.dataset.revealed
        ) {
          el.classList.add("reveal-pending");
          observer.observe(el);
        } else {
          el.classList.remove("reveal-pending");
          el.dataset.revealed = "true";
        }
      });
    } else {
      reveals.forEach((el) => el.classList.remove("reveal-pending"));
    }
  }

  if (button) {
    button.addEventListener("click", () => {
      userPaused = !userPaused;
      try {
        localStorage.setItem(
          "portfolio-motion",
          userPaused ? "paused" : "running",
        );
      } catch {}
      apply();
    });
  }

  reduced.addEventListener("change", apply);
  fine.addEventListener("change", apply);
  document.addEventListener("visibilitychange", apply);

  document.addEventListener(
    "pointermove",
    (e) => {
      if (!pointerEnabled() || e.pointerType !== "mouse") return;
      if (!dot || !ring) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      root.classList.add("pointer-active");
      ring.classList.toggle("hover", !!e.target.closest("a, button"));
      if (!pointerFrame) {
        pointerFrame = requestAnimationFrame(() => {
          pointerFrame = 0;
          const transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) translate(-50%, -50%)`;
          dot.style.transform = ring.style.transform = transform;
        });
      }
    },
    { passive: true },
  );

  root.addEventListener("pointerleave", resetPointer);

  if (hero && spotlight) {
    hero.addEventListener(
      "pointermove",
      (e) => {
        if (!pointerEnabled()) return;
        const r = hero.getBoundingClientRect();
        spotlight.style.setProperty(
          "--mx",
          `${((e.clientX - r.left) / r.width) * 100}%`,
        );
        spotlight.style.setProperty(
          "--my",
          `${((e.clientY - r.top) / r.height) * 100}%`,
        );
      },
      { passive: true },
    );
  }

  if (card) {
    card.addEventListener(
      "pointermove",
      (e) => {
        if (!pointerEnabled()) return;
        const r = card.getBoundingClientRect();
        card.style.transform =
          `perspective(1000px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 10}deg) ` +
          `rotateX(${((e.clientY - r.top) / r.height - 0.5) * -10}deg)`;
      },
      { passive: true },
    );
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  }

  apply();
}

/* =========================================================
   CONTACT FORM
   ========================================================= */
function initContact() {
  const form = $("#contactForm");
  const button = $("#submitBtn");
  const message = $("#message");
  const count = $("#charCount");
  const status = $("#formStatus");
  if (!form || !button || !message || !status) return;

  const text = $(".btn-text", button);
  const fields = $$("input[required], textarea[required]", form);
  let sending = false;

  const updateCount = () => {
    if (count) count.textContent = String(message.value.length);
  };
  message.addEventListener("input", updateCount);
  updateCount();

  fields.forEach((field) =>
    field.addEventListener("input", () => {
      field.setCustomValidity("");
      field.removeAttribute("aria-invalid");
      field.classList.remove("error");
    }),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;

    fields.forEach((field) => {
      field.value = field.value.trim();
      field.setCustomValidity(field.value ? "" : "Please complete this field.");
      field.classList.toggle("error", !field.validity.valid);
      if (!field.validity.valid) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    });
    updateCount();
    if (!form.reportValidity()) return;

    sending = true;
    button.disabled = true;
    button.classList.add("loading");
    if (text) text.textContent = "Sending";
    form.setAttribute("aria-busy", "true");
    status.className = "form-status";
    status.textContent = "Sending your message…";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const data = new FormData(form);
      const firstName = $("#firstName")?.value || "";
      const lastName = $("#lastName")?.value || "";
      data.set("name", `${firstName} ${lastName}`.trim());
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result.success !== true)
        throw new Error("Submission rejected");
      status.className = "form-status success";
      status.textContent =
        "Message sent successfully. Thank you for reaching out!";
      form.reset();
      updateCount();
    } catch (error) {
      status.className = "form-status error";
      status.textContent =
        error.name === "AbortError"
          ? "The request timed out. Check your connection before trying again."
          : "Unable to send your message. Please try again or contact me by email.";
    } finally {
      clearTimeout(timeout);
      sending = false;
      button.disabled = false;
      button.classList.remove("loading");
      if (text) text.textContent = "Send Message";
      form.removeAttribute("aria-busy");
    }
  });
}

/* =========================================================
   ROBOT CURSOR TRACKING
   ========================================================= */
function initRobot() {
  const stage = document.getElementById("robotStage");
  const mover = document.getElementById("robotMover");
  const head = document.getElementById("robotHead");
  const eyes = document.getElementById("robotEyes");
  if (!stage || !mover || !head || !eyes) return;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const current = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let frame = 0;
  let visible = true;
  let lastTime = 0;

  const enabled = () =>
    fine.matches &&
    !reduced.matches &&
    !root.classList.contains("motion-paused") &&
    !document.hidden &&
    visible;

  function render() {
    const { x, y } = current;
    mover.style.transform = `translate3d(${x * 30}px, ${y * 25}px, 0) rotateY(${x * 17}deg) rotateX(${-y * 13}deg)`;
    head.setAttribute("transform", `rotate(${x * 7} 210 225)`);
    eyes.setAttribute("transform", `translate(${x * 13} ${y * 10})`);
  }

  function tick(time) {
    frame = 0;
    if (!enabled()) {
      reset(true);
      return;
    }
    const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16.7;
    lastTime = time;
    const ease = 1 - Math.exp(-elapsed / 105);
    current.x += (target.x - current.x) * ease;
    current.y += (target.y - current.y) * ease;
    if (
      Math.abs(target.x - current.x) + Math.abs(target.y - current.y) <
      0.002
    ) {
      current.x = target.x;
      current.y = target.y;
      lastTime = 0;
      render();
      return;
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    if (!frame && enabled()) {
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  function reset(immediate = false) {
    target.x = target.y = 0;
    if (immediate || !enabled()) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      current.x = current.y = 0;
      render();
    } else schedule();
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!enabled() || event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.x = clamp(
        (event.clientX - rect.left - rect.width / 2) / (rect.width / 2),
        -1,
        1,
      );
      target.y = clamp(
        (event.clientY - rect.top - rect.height / 2) / (rect.height / 2),
        -1,
        1,
      );
      schedule();
    },
    { passive: true },
  );

  root.addEventListener("pointerleave", () => reset());
  window.addEventListener("blur", () => reset(true));
  window.addEventListener("resize", () => reset(true), { passive: true });
  document.addEventListener("visibilitychange", () => reset(true));
  reduced.addEventListener("change", () => reset(true));
  fine.addEventListener("change", () => reset(true));

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (!visible) reset(true);
    }).observe(stage);
  }

  render();
}

/* =========================================================
   BOOT
   ========================================================= */
const yearEl = $("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

initNavigation();
initScroll();
initTabs();
initMarquee();
initMotion();
initRobot();
initContact();
