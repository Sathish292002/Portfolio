"use strict";

document.addEventListener("DOMContentLoaded", () => {
  /* PRELOADER */
  const preloader = document.getElementById("preloader");
  window.addEventListener("load", () => {
    setTimeout(() => {
      preloader.classList.add("hide");
      document.body.classList.add("loaded");
      initReveal();
    }, 1400);
  });
  setTimeout(() => {
    if (preloader && !preloader.classList.contains("hide")) {
      preloader.classList.add("hide");
      initReveal();
    }
  }, 4000);

  /* CUSTOM CURSOR */
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-ring");
  const isFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  if (isFinePointer && cursorDot && cursorRing) {
    let mouseX = 0,
      mouseY = 0,
      ringX = 0,
      ringY = 0;
    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });
    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const hoverTargets =
      "a, button, .skill-card, .project-card, input, textarea, .tab-btn";
    document.querySelectorAll(hoverTargets).forEach((el) => {
      el.addEventListener("mouseenter", () =>
        cursorRing.classList.add("hover"),
      );
      el.addEventListener("mouseleave", () =>
        cursorRing.classList.remove("hover"),
      );
    });
  }

  /* SCROLL PROGRESS */
  const scrollProgress = document.querySelector(".scroll-progress");
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${percent}%`;
  }

  /* NAV SCROLL + ACTIVE LINK */
  const nav = document.getElementById("nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  function updateNav() {
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");

    const scrollPos = window.scrollY + 120;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      const id = sec.getAttribute("id");
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${id}`,
          );
        });
      }
    });
  }

  /* MOBILE MENU */
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.classList.toggle("active");
      mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen);
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("active");
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* TYPEWRITER */
  const typewriter = document.getElementById("typewriter");
  if (typewriter) {
    const words = [
      "modern web apps",
      "responsive UIs",
      "React experiences",
      "clean interfaces",
      "performant sites",
    ];
    let wordIdx = 0,
      charIdx = 0,
      deleting = false;

    function typeLoop() {
      const word = words[wordIdx];

      if (!deleting) {
        typewriter.textContent = word.substring(0, charIdx + 1);
        charIdx++;
        if (charIdx === word.length) {
          deleting = true;
          setTimeout(typeLoop, 1800);
          return;
        }
        setTimeout(typeLoop, 80);
      } else {
        typewriter.textContent = word.substring(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          setTimeout(typeLoop, 300);
          return;
        }
        setTimeout(typeLoop, 45);
      }
    }
    typeLoop();
  }

  /* STAT COUNTERS */
  const statNumbers = document.querySelectorAll("[data-count]");
  let statsAnimated = false;

  function animateStats() {
    if (statsAnimated) return;
    const firstStat = statNumbers[0];
    if (!firstStat) return;
    const rect = firstStat.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
      statsAnimated = true;
      statNumbers.forEach((el) => {
        const target = parseInt(el.dataset.count, 10);
        let current = 0;
        const step = Math.max(1, Math.floor(target / 30));
        const interval = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(interval);
          }
          el.textContent = current;
        }, 30);
      });
    }
  }

  /* MARQUEE */
  const marqueeTrack = document.getElementById("marqueeTrack");
  if (marqueeTrack) {
    const items = [
      { icon: "fa-brands fa-react", label: "React" },
      { icon: "fa-brands fa-js", label: "JavaScript" },
      { icon: "fa-brands fa-node-js", label: "Node.js" },
      { icon: "fa-brands fa-python", label: "Python" },
      { icon: "fa-brands fa-wordpress", label: "WordPress" },
      { icon: "fa-brands fa-figma", label: "Figma" },
      { icon: "fa-brands fa-git-alt", label: "Git" },
      { icon: "fa-brands fa-html5", label: "HTML5" },
      { icon: "fa-brands fa-css3-alt", label: "CSS3" },
      { icon: "fa-solid fa-database", label: "MySQL" },
    ];
    const buildItem = (item) =>
      `<div class="marquee-item"><i class="${item.icon}"></i> ${item.label}</div>`;
    marqueeTrack.innerHTML =
      items.map(buildItem).join("") + items.map(buildItem).join("");
  }

  /* SKILLS TABS */
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabPanels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const panel = document.querySelector(`[data-panel="${tab}"]`);
      if (panel) {
        panel.classList.add("active");
        panel
          .querySelectorAll(".skill-card")
          .forEach((card, i) => card.style.setProperty("--i", i));
      }
    });
  });

  /* REVEAL */
  let revealObserver;
  function initReveal() {
    const reveals = document.querySelectorAll(".reveal");
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" },
    );
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* CONTACT FORM */
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const toast = document.getElementById("toast");
  const charCount = document.getElementById("charCount");
  const messageField = document.getElementById("message");

  if (messageField && charCount) {
    messageField.addEventListener("input", () => {
      charCount.textContent = messageField.value.length;
    });
  }

  function showToast(type, title, message) {
    if (!toast) return;
    const icon = type === "success" ? "✓" : type === "error" ? "✕" : "!";
    toast.className = `toast ${type}`;
    toast.querySelector(".toast-icon").textContent = icon;
    toast.querySelector(".toast-title").textContent = title;
    toast.querySelector(".toast-message").textContent = message;
    setTimeout(() => toast.classList.add("show"), 50);
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 4500);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const firstName = form.first_name.value.trim();
      const lastName = form.last_name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      if (!firstName || !lastName || !email || !message) {
        showToast(
          "warning",
          "Missing fields",
          "Please fill in all required fields.",
        );
        highlightEmpty();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast(
          "error",
          "Invalid email",
          "Please enter a valid email address.",
        );
        form.email.classList.add("error");
        return;
      }

      if (message.length > 1000) {
        showToast(
          "warning",
          "Too long",
          "Message must be under 1000 characters.",
        );
        return;
      }

      submitBtn.classList.add("loading");
      submitBtn.disabled = true;
      submitBtn.querySelector(".btn-text").textContent = "Sending";

      try {
        const formData = new FormData(form);
        const res = await fetch(form.action, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });
        const data = await res.json();
        if (data.success) {
          showToast(
            "success",
            "Message sent!",
            "Thanks for reaching out. I'll get back to you soon.",
          );
          form.reset();
          if (charCount) charCount.textContent = "0";
        } else {
          showToast(
            "error",
            "Failed to send",
            data.message || "Something went wrong. Please try again.",
          );
        }
      } catch (err) {
        showToast(
          "error",
          "Network error",
          "Please check your connection and try again.",
        );
      } finally {
        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
        submitBtn.querySelector(".btn-text").textContent = "Send Message";
      }
    });
  }

  function highlightEmpty() {
    ["first_name", "last_name", "email", "message"].forEach((name) => {
      const field = form.querySelector(`[name="${name}"]`);
      if (field && !field.value.trim()) field.classList.add("error");
      else if (field) field.classList.remove("error");
    });
  }

  if (form) {
    form.querySelectorAll("input, textarea").forEach((input) => {
      input.addEventListener("input", () => input.classList.remove("error"));
    });
  }

  /* BACK TO TOP */
  const backToTop = document.getElementById("backToTop");
  const progressCircle = document.querySelector(".progress-ring-circle");

  if (backToTop && progressCircle) {
    const radius = progressCircle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    progressCircle.style.strokeDasharray = circumference;
    progressCircle.style.strokeDashoffset = circumference;

    function updateBackToTop() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      progressCircle.style.strokeDashoffset = circumference * (1 - progress);
      if (scrollTop > 400) backToTop.classList.add("visible");
      else backToTop.classList.remove("visible");
    }

    backToTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" }),
    );
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
  }

  /* FAVICON ANIMATION */
  const favicons = [
    "https://res.cloudinary.com/dncyjrbtx/image/upload/v1750729623/search_sdyn1k.png",
    "https://cdn-icons-png.flaticon.com/512/1055/1055687.png",
    "https://cdn-icons-png.flaticon.com/512/2721/2721297.png",
    "https://cdn-icons-png.flaticon.com/512/3275/3275464.png",
  ];
  let faviconIndex = 0;
  setInterval(() => {
    const favicon = document.getElementById("favicon");
    if (favicon) {
      faviconIndex = (faviconIndex + 1) % favicons.length;
      favicon.href = favicons[faviconIndex];
    }
  }, 5000);

  /* YEAR */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* COMBINED SCROLL */
  let ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollProgress();
        updateNav();
        animateStats();
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  initReveal();

  /* SMOOTH ANCHOR */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href === "#" || href.length < 2) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: "smooth" });
      }
    });
  });
});
