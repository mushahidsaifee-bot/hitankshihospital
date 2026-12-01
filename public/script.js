// Hitankshi Hospital — Interactive Behavior (ES6+)

const WHATSAPP_NUMBER = "919167461211"; // EDIT: confirm this number is on WhatsApp

document.addEventListener("DOMContentLoaded", () => {
  const rootEl = document.documentElement;
  rootEl.classList.add("has-js");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Auto-updating copyright year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Graceful fallback if any image fails to load
  document.querySelectorAll(".media-img").forEach((imgEl) => {
    const showFallback = () => {
      imgEl.hidden = true;
      const fallbackEl = imgEl.parentElement ? imgEl.parentElement.querySelector(".media-fallback") : null;
      if (fallbackEl) {
        fallbackEl.hidden = false;
      }
    };
    imgEl.addEventListener("error", showFallback);
    if (imgEl.complete && imgEl.naturalWidth === 0) {
      showFallback();
    }
  });

  // 2. Sticky header compact state & back-to-top visibility
  const headerEl = document.getElementById("site-header");
  const backToTopBtn = document.getElementById("back-to-top");

  const updateScrollUI = () => {
    const scrollY = window.scrollY;
    if (headerEl) {
      headerEl.classList.toggle("is-scrolled", scrollY > 24);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollY > 420);
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  // 3. Mobile navigation drawer
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link, .mobile-nav-cta a");

  const setMenuState = (isOpen) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    mobileNav.setAttribute("aria-hidden", String(!isOpen));
    mobileNav.classList.toggle("is-open", isOpen);
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isExpanded);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  // 4. Active navigation link highlighting on scroll
  const observedSections = document.querySelectorAll(".section-observed[id]");
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("is-active", href === `#${sectionId}`);
    });
  };

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -50% 0px",
        threshold: 0,
      }
    );

    observedSections.forEach((section) => navObserver.observe(section));
  }

  // 5. Scroll reveal animations (only hides below-the-fold items when supported)
  const revealItems = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window && revealItems.length > 0) {
    rootEl.classList.add("has-reveal");
    const viewportCutoff = window.innerHeight * 0.94;

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -40px 0px",
        threshold: 0.08,
      }
    );

    revealItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top > viewportCutoff) {
        item.classList.add("reveal-pending");
        revealObserver.observe(item);
      } else {
        item.classList.add("is-visible");
      }
    });
  }

  // 6. Reviews slider (arrows, dots, swipe, pause button, hover/focus pause)
  const sliderEl = document.getElementById("reviews-slider");
  const trackEl = document.getElementById("reviews-track");
  const viewportEl = document.getElementById("reviews-viewport");
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");
  const pauseBtn = document.getElementById("slider-pause");
  const dotBtns = document.querySelectorAll(".slider-dot");

  if (sliderEl && trackEl && viewportEl) {
    const slides = trackEl.querySelectorAll(".review-card");
    const totalSlides = slides.length;
    let currentSlide = 0;
    let isUserPaused = prefersReducedMotion;
    let isHoverOrFocusPaused = false;
    let autoplayTimer = null;
    let touchStartX = 0;

    sliderEl.classList.add("has-slider");

    const renderSlider = () => {
      trackEl.style.transform = `translateX(-${currentSlide * 100}%)`;
      dotBtns.forEach((dot, idx) => {
        const active = idx === currentSlide;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    };

    const goToSlide = (index) => {
      currentSlide = (index + totalSlides) % totalSlides;
      renderSlider();
    };

    const stopAutoplay = () => {
      if (autoplayTimer !== null) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (prefersReducedMotion || isUserPaused || isHoverOrFocusPaused || totalSlides <= 1) {
        return;
      }
      autoplayTimer = window.setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 5000);
    };

    const updatePauseButton = () => {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-pressed", String(isUserPaused));
      pauseBtn.textContent = isUserPaused ? "Resume" : "Pause";
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goToSlide(currentSlide - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToSlide(currentSlide + 1);
        startAutoplay();
      });
    }

    dotBtns.forEach((dot) => {
      dot.addEventListener("click", () => {
        const targetIndex = Number(dot.dataset.slide || 0);
        goToSlide(targetIndex);
        startAutoplay();
      });
    });

    if (pauseBtn) {
      updatePauseButton();
      pauseBtn.addEventListener("click", () => {
        isUserPaused = !isUserPaused;
        updatePauseButton();
        if (isUserPaused) {
          stopAutoplay();
        } else {
          startAutoplay();
        }
      });
    }

    sliderEl.addEventListener("mouseenter", () => {
      isHoverOrFocusPaused = true;
      stopAutoplay();
    });

    sliderEl.addEventListener("mouseleave", () => {
      isHoverOrFocusPaused = false;
      startAutoplay();
    });

    sliderEl.addEventListener("focusin", () => {
      isHoverOrFocusPaused = true;
      stopAutoplay();
    });

    sliderEl.addEventListener("focusout", (event) => {
      if (!sliderEl.contains(event.relatedTarget)) {
        isHoverOrFocusPaused = false;
        startAutoplay();
      }
    });

    sliderEl.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        goToSlide(currentSlide - 1);
        startAutoplay();
      } else if (event.key === "ArrowRight") {
        goToSlide(currentSlide + 1);
        startAutoplay();
      }
    });

    viewportEl.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );

    viewportEl.addEventListener(
      "touchend",
      (event) => {
        const touchEndX = event.changedTouches[0].clientX;
        const deltaX = touchEndX - touchStartX;
        if (Math.abs(deltaX) > 40) {
          goToSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
          startAutoplay();
        }
      },
      { passive: true }
    );

    renderSlider();
    startAutoplay();
  }

  // 7. FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      trigger.setAttribute("aria-expanded", String(!isExpanded));
      if (panel) {
        panel.classList.toggle("is-open", !isExpanded);
      }
    });
  });

  // 8. Appointment Request Form Validation & WhatsApp Handoff (no data stored)
  const appointmentForm = document.getElementById("appointment-form");
  const nameInput = document.getElementById("patient-name");
  const mobileInput = document.getElementById("patient-mobile");
  const deptSelect = document.getElementById("patient-department");
  const dateInput = document.getElementById("preferred-date");
  const messageInput = document.getElementById("patient-message");
  const feedbackBox = document.getElementById("form-feedback");

  const getTodayLocalISO = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  if (dateInput) {
    dateInput.setAttribute("min", getTodayLocalISO());
  }

  const setFieldError = (inputEl, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = message;
    }
    if (inputEl) {
      inputEl.classList.toggle("is-invalid", Boolean(message));
      inputEl.setAttribute("aria-invalid", message ? "true" : "false");
    }
  };

  const validateName = () => {
    const value = nameInput ? nameInput.value.trim() : "";
    if (!value) {
      setFieldError(nameInput, "name-error", "Please enter your name.");
      return false;
    }
    if (value.length < 2) {
      setFieldError(nameInput, "name-error", "Please enter at least 2 characters.");
      return false;
    }
    setFieldError(nameInput, "name-error", "");
    return true;
  };

  const validateMobile = () => {
    const raw = mobileInput ? mobileInput.value.replace(/[\s-]/g, "").trim() : "";
    if (!raw) {
      setFieldError(mobileInput, "mobile-error", "Please enter your 10-digit mobile number.");
      return false;
    }
    if (!/^[6-9]\d{9}$/.test(raw)) {
      setFieldError(
        mobileInput,
        "mobile-error",
        "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
      );
      return false;
    }
    setFieldError(mobileInput, "mobile-error", "");
    return true;
  };

  const validateDepartment = () => {
    const value = deptSelect ? deptSelect.value.trim() : "";
    if (!value) {
      setFieldError(deptSelect, "department-error", "Please choose a department.");
      return false;
    }
    setFieldError(deptSelect, "department-error", "");
    return true;
  };

  const validateDate = () => {
    const value = dateInput ? dateInput.value.trim() : "";
    if (!value) {
      setFieldError(dateInput, "date-error", "Please select a preferred date.");
      return false;
    }
    if (value < getTodayLocalISO()) {
      setFieldError(dateInput, "date-error", "Preferred date cannot be in the past.");
      return false;
    }
    setFieldError(dateInput, "date-error", "");
    return true;
  };

  if (appointmentForm) {
    if (nameInput) nameInput.addEventListener("input", validateName);
    if (mobileInput) mobileInput.addEventListener("input", validateMobile);
    if (deptSelect) deptSelect.addEventListener("change", validateDepartment);
    if (dateInput) dateInput.addEventListener("change", validateDate);

    appointmentForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const isNameValid = validateName();
      const isMobileValid = validateMobile();
      const isDeptValid = validateDepartment();
      const isDateValid = validateDate();

      if (!isNameValid || !isMobileValid || !isDeptValid || !isDateValid) {
        const firstInvalid = appointmentForm.querySelector(".is-invalid");
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      const cleanName = nameInput.value.trim();
      const cleanMobile = mobileInput.value.replace(/[\s-]/g, "").trim();
      const selectedDept = deptSelect.value.trim();
      const selectedDate = dateInput.value.trim();
      const cleanMessage = messageInput ? messageInput.value.trim() : "";

      const lines = [
        "Hello Hitankshi Hospital,",
        "I would like to request an appointment:",
        `Name: ${cleanName}`,
        `Mobile: ${cleanMobile}`,
        `Department: ${selectedDept}`,
        `Preferred Date: ${selectedDate}`,
      ];

      if (cleanMessage) {
        lines.push(`Message: ${cleanMessage}`);
      }

      const encodedText = encodeURIComponent(lines.join("\n"));
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;

      // Trigger navigation in a new tab via anchor element
      const tempLink = document.createElement("a");
      tempLink.href = whatsappUrl;
      tempLink.target = "_blank";
      tempLink.rel = "noopener noreferrer";
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);

      if (feedbackBox) {
        feedbackBox.hidden = false;
        feedbackBox.textContent = "";

        const summaryPara = document.createElement("p");
        summaryPara.textContent =
          "Your WhatsApp message is ready. Your appointment is confirmed only after the hospital replies. For urgent help, please call 091674 61211.";
        feedbackBox.appendChild(summaryPara);

        const directLink = document.createElement("a");
        directLink.href = whatsappUrl;
        directLink.target = "_blank";
        directLink.rel = "noopener noreferrer";
        directLink.className = "btn btn-outline btn-sm form-feedback-link";
        directLink.textContent = "Open WhatsApp again";
        feedbackBox.appendChild(directLink);
      }
    });
  }
});
