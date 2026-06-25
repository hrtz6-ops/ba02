/* ==========================================================================
   Luxury Healthcare Landing Page — Main JavaScript
   Pure vanilla JS · ES6+ · No dependencies
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. SCROLL FADE-IN ANIMATION
     Uses IntersectionObserver to reveal .fade-in elements as they enter
     the viewport. The CSS side handles opacity/translateY transitions.
     ------------------------------------------------------------------------ */
  const initFadeInObserver = () => {
    const fadeEls = document.querySelectorAll('.fade-in');
    if (!fadeEls.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); // animate once only
          }
        });
      },
      { threshold: 0.1 }
    );

    fadeEls.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     2. FIXED NAVIGATION
     Adds .nav--scrolled to the nav bar once the user scrolls past 80 px,
     giving it a solid background / shadow via CSS.
     ------------------------------------------------------------------------ */
  const initFixedNav = () => {
    const nav = document.getElementById('nav');
    if (!nav) return;

    const SCROLL_THRESHOLD = 80;

    const handleScroll = () => {
      if (window.scrollY > SCROLL_THRESHOLD) {
        nav.classList.add('nav--scrolled');
      } else {
        nav.classList.remove('nav--scrolled');
      }
    };

    // Use passive listener for scroll performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Set correct state on load (e.g. if the page was refreshed mid-scroll)
    handleScroll();
  };

  /* ------------------------------------------------------------------------
     3. SMOOTH SCROLL
     Intercepts clicks on anchor links and scrolls smoothly to the target
     section, offset by the nav height (~80 px).
     ------------------------------------------------------------------------ */
  const initSmoothScroll = () => {
    const NAV_OFFSET = 80;

    document.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (targetId === '#') return; // ignore bare "#" links

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        e.preventDefault();

        const top =
          targetEl.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;

        window.scrollTo({ top, behavior: 'smooth' });

        // Close mobile menu after clicking a nav link (see §4)
        closeMobileMenu();
      });
    });
  };

  /* ------------------------------------------------------------------------
     4. MOBILE HAMBURGER MENU
     Toggles the mobile navigation drawer. Closes when the user:
       • clicks a nav link (handled in §3)
       • clicks anywhere outside the nav
     ------------------------------------------------------------------------ */
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('navHamburger');

  const closeMobileMenu = () => {
    if (!nav || !hamburger) return;
    nav.classList.remove('nav--open');
    hamburger.classList.remove('nav__hamburger--open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  const initMobileMenu = () => {
    if (!nav || !hamburger) return;

    hamburger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('nav--open');
      hamburger.classList.toggle('nav__hamburger--open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close when clicking outside the nav
    document.addEventListener('click', (e) => {
      if (
        nav.classList.contains('nav--open') &&
        !nav.contains(e.target)
      ) {
        closeMobileMenu();
      }
    });
  };

  /* ------------------------------------------------------------------------
     5. FAQ ACCORDION
     Only one item can be open at a time. Uses max-height for a smooth
     CSS height transition on .faq__answer.
     ------------------------------------------------------------------------ */
  const initFaqAccordion = () => {
    const faqItems = document.querySelectorAll('.faq__item');
    if (!faqItems.length) return;

    faqItems.forEach((item) => {
      const question = item.querySelector('.faq__question');
      const answer = item.querySelector('.faq__answer');
      if (!question || !answer) return;

      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('faq__item--open');

        // Close every other item first (single-open behaviour)
        faqItems.forEach((other) => {
          if (other === item) return;
          other.classList.remove('faq__item--open');
          const otherBtn = other.querySelector('.faq__question');
          const otherAns = other.querySelector('.faq__answer');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherAns) otherAns.style.maxHeight = null;
        });

        // Toggle the clicked item
        item.classList.toggle('faq__item--open', !isOpen);
        question.setAttribute('aria-expanded', String(!isOpen));

        if (!isOpen) {
          // Opening — set maxHeight to the content's scroll height
          answer.style.maxHeight = answer.scrollHeight + 'px';
        } else {
          // Closing
          answer.style.maxHeight = null;
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     6. FORM HANDLING — Consultation Form
     Client-side validation with inline error messages. On success the form
     is hidden and a #formSuccess element is revealed with a fade-in.
     ------------------------------------------------------------------------ */
  const initFormHandling = () => {
    const form = document.getElementById('consultationForm');
    if (!form) return;

    /**
     * Validate a single field. Returns true if valid.
     * Adds / removes .form-group--error and shows an inline message.
     */
    const validateField = (input, message) => {
      const group = input.closest('.form-group');
      if (!group) return true;

      // Remove any existing error message
      const existingMsg = group.querySelector('.form-group__error');
      if (existingMsg) existingMsg.remove();

      let isValid = true;

      if (input.type === 'checkbox') {
        isValid = input.checked;
      } else {
        isValid = input.value.trim() !== '';
      }

      // Extra: basic email pattern check
      if (isValid && input.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        isValid = emailRegex.test(input.value.trim());
        if (!isValid) message = '正しいメールアドレスを入力してください';
      }

      if (!isValid) {
        group.classList.add('form-group--error');
        const errorEl = document.createElement('span');
        errorEl.className = 'form-group__error';
        errorEl.setAttribute('role', 'alert');
        errorEl.textContent = message;
        group.appendChild(errorEl);
      } else {
        group.classList.remove('form-group--error');
      }

      return isValid;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.querySelector('[name="name"]');
      const email = form.querySelector('[name="email"]');
      const phone = form.querySelector('[name="phone"]');
      const privacy = form.querySelector('[name="privacy"]');

      // Run all validations (don't short-circuit so every field gets feedback)
      const results = [
        name && validateField(name, 'お名前を入力してください'),
        email && validateField(email, 'メールアドレスを入力してください'),
        phone && validateField(phone, '電話番号を入力してください'),
        privacy && validateField(privacy, 'プライバシーポリシーに同意してください'),
      ];

      const isFormValid = results.every(Boolean);

      if (isFormValid) {
        // Hide form, show success message
        form.style.display = 'none';

        const success = document.getElementById('formSuccess');
        if (success) {
          success.hidden = false;
          success.classList.add('is-visible');
        }
      }
    });

    // Live validation — clear error state on input
    form.querySelectorAll('input, textarea, select').forEach((input) => {
      const event = input.type === 'checkbox' ? 'change' : 'input';
      input.addEventListener(event, () => {
        const group = input.closest('.form-group');
        if (group) {
          group.classList.remove('form-group--error');
          const msg = group.querySelector('.form-group__error');
          if (msg) msg.remove();
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     7. COUNTER ANIMATION (Evidence Section)
     Counts from 0 → data-count over ~2 seconds using requestAnimationFrame.
     Triggered once when .evidence__stats scrolls into view.
     ------------------------------------------------------------------------ */
  const initCounterAnimation = () => {
    const statsContainer = document.querySelector('.evidence__stats');
    if (!statsContainer) return;

    let hasAnimated = false;

    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;

      const duration = 2000; // ms
      const startTime = performance.now();

      const step = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out quad for a smooth deceleration
        const eased = 1 - (1 - progress) * (1 - progress);

        el.textContent = Math.floor(eased * target).toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          // Ensure the final value is exact
          el.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            const counters = statsContainer.querySelectorAll('[data-count]');
            counters.forEach(animateCounter);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(statsContainer);
  };

  /* ------------------------------------------------------------------------
     8. ACTIVE NAV HIGHLIGHTING
     Watches each <section> and applies .active to the matching nav link
     whose href points to that section's id.
     ------------------------------------------------------------------------ */
  const initActiveNavHighlight = () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('#nav a[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute('id');
          const link = document.querySelector(`#nav a[href="#${id}"]`);

          if (entry.isIntersecting) {
            // Remove .active from all links, then add to the current one
            navLinks.forEach((l) => l.classList.remove('active'));
            if (link) link.classList.add('active');
          }
        });
      },
      {
        // Trigger roughly when the section occupies the top portion of the viewport
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  };

  /* ------------------------------------------------------------------------
     9. PRICING CARD HOVER
     Adds/removes .pricing__card--hover on mouse enter/leave for analytics
     tracking of micro-conversions (hover intent).
     ------------------------------------------------------------------------ */
  const initPricingCardHover = () => {
    const cards = document.querySelectorAll('.pricing__card');
    if (!cards.length) return;

    cards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.classList.add('pricing__card--hover');
      });

      card.addEventListener('mouseleave', () => {
        card.classList.remove('pricing__card--hover');
      });
    });
  };

  /* ========================================================================
     INITIALISE EVERYTHING
     ======================================================================== */
  initFadeInObserver();
  initFixedNav();
  initSmoothScroll();
  initMobileMenu();
  initFaqAccordion();
  initFormHandling();
  initCounterAnimation();
  initActiveNavHighlight();
  initPricingCardHover();
});
