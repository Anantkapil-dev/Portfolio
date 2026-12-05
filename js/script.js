/* ============================================================
   Anant Kumar Kapil — Editorial Portfolio Scripts
   ============================================================ */

(function () {
  "use strict";

  const $ = (s, scope = document) => scope.querySelector(s);
  const $$ = (s, scope = document) => Array.from(scope.querySelectorAll(s));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Year */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Sticky navbar */
  const navbar = $("#navbar");
  const onScrollNav = () => {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* Mobile nav */
  const hamburger = $("#hamburger");
  const navLinks = $("#navLinks");
  const closeMenu = () => {
    if (!navLinks || !hamburger) return;
    navLinks.classList.remove("open");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  };
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      hamburger.classList.toggle("open", isOpen);
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });
    $$(".nav-link", navLinks).forEach((l) => l.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* Smooth scroll for in-page anchors */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset + 1;
      window.scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
    });
  });

  /* Reveal animations */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* Back to top */
  const backToTop = $("#backToTop");
  if (backToTop) {
    const toggleBTT = () => backToTop.classList.toggle("show", window.scrollY > 420);
    window.addEventListener("scroll", toggleBTT, { passive: true });
    toggleBTT();
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ============================================================
     Certificate link — open in new tab (HTML target handles it)
     JS enhancement: ensure rel="noopener" for safety
     ============================================================ */
  $$(".cert-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      // HTML already has target="_blank", but we ensure security
      if (link.target === "_blank" && !link.rel.includes("noopener")) {
        link.rel = "noopener noreferrer";
      }
      // Optional: track certificate click (console only, no external deps)
      console.log("Certificate opened:", link.getAttribute("href"));
    });
  });

  /* ============================================================
     Contact form — validation + Web3Forms
     ============================================================ */
  const form = $("#contactForm");
  const statusEl = $("#formStatus");

  const showError = (name, msg) => {
    const field = $(`.form-field [name="${name}"]`);
    if (!field) return;
    const wrapper = field.closest(".form-field");
    const errEl = $(`.form-error[data-error-for="${name}"]`);
    if (wrapper) wrapper.classList.add("invalid");
    if (errEl) errEl.textContent = msg;
  };

  const clearError = (name) => {
    const field = $(`.form-field [name="${name}"]`);
    if (!field) return;
    const wrapper = field.closest(".form-field");
    const errEl = $(`.form-error[data-error-for="${name}"]`);
    if (wrapper) wrapper.classList.remove("invalid");
    if (errEl) errEl.textContent = "";
  };

  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  if (form) {
    $$("input, textarea", form).forEach((input) => {
      input.addEventListener("input", () => clearError(input.name));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      if (name.length < 2) {
        showError("name", "Please enter your name (min 2 characters).");
        valid = false;
      }
      if (!isValidEmail(email)) {
        showError("email", "Please enter a valid email address.");
        valid = false;
      }
      if (message.length < 10) {
        showError("message", "Message should be at least 10 characters.");
        valid = false;
      }

      if (!valid) {
        if (statusEl) {
          statusEl.textContent = "Please fix the highlighted fields.";
          statusEl.style.color = "#c0392b";
        }
        return;
      }

      const submitBtn = form.querySelector("button[type='submit']");
      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = "<span>Sending...</span>";
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.style.color = "";
      }

      try {
        const formData = new FormData(form);
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();

        if (data.success) {
          if (statusEl) {
            statusEl.textContent = "✓ Message sent successfully! I'll reply soon.";
            statusEl.style.color = "#3B1E1E";
          }
          form.reset();
        } else {
          if (statusEl) {
            statusEl.textContent = data.message || "Something went wrong. Please try again.";
            statusEl.style.color = "#c0392b";
          }
        }
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = "Network error. Please check your connection and try again.";
          statusEl.style.color = "#c0392b";
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }
})();