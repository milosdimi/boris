/* ============================================================
   Boris Ognjanovic Tennis Coach – main.js
============================================================ */

'use strict';

/* ── Language System ─────────────────────────────────────── */
const LANG_KEY = 'bo_lang';
let currentLang = localStorage.getItem(LANG_KEY) || 'sr';

const typewriterStrings = {
  sr: 'Postani šampion na terenu',
  en: 'Become a Champion on the Court',
};

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang === 'sr' ? 'sr' : 'en';

  const label = document.getElementById('langLabel');
  if (label) label.textContent = lang === 'sr' ? 'EN' : 'SR';

  document.querySelectorAll('[data-sr][data-en]').forEach(el => {
    el.textContent = lang === 'sr' ? el.dataset.sr : el.dataset.en;
  });

  // Update placeholder attributes
  document.querySelectorAll('[data-sr-placeholder][data-en-placeholder]').forEach(el => {
    el.placeholder = lang === 'sr' ? el.dataset.srPlaceholder : el.dataset.enPlaceholder;
  });

  // Update <select> <option> text
  document.querySelectorAll('select option[data-sr][data-en]').forEach(opt => {
    opt.textContent = lang === 'sr' ? opt.dataset.sr : opt.dataset.en;
  });

  // Restart typewriter with new language string
  startTypewriter(typewriterStrings[lang]);
}

document.getElementById('langBtn')?.addEventListener('click', () => {
  applyLanguage(currentLang === 'sr' ? 'en' : 'sr');
});

/* ── Typewriter Effect ───────────────────────────────────── */
let typewriterTimeout = null;

function startTypewriter(text) {
  const el = document.getElementById('typewriter-text');
  if (!el) return;
  if (typewriterTimeout) clearTimeout(typewriterTimeout);
  el.textContent = '';

  let i = 0;
  const speed = 60;

  function type() {
    if (i < text.length) {
      el.textContent += text[i++];
      typewriterTimeout = setTimeout(type, speed);
    }
  }
  // Small delay on start so the cursor is visible first
  typewriterTimeout = setTimeout(type, 300);
}

/* ── Navbar Scroll ───────────────────────────────────────── */
const mainNav = document.getElementById('mainNav');

function handleNavScroll() {
  if (window.scrollY > 60) {
    mainNav.classList.add('scrolled');
  } else {
    mainNav.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavScroll, { passive: true });

/* ── Active Nav Link on Scroll ───────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

function updateActiveLink() {
  const scrollY = window.scrollY + 120;
  sections.forEach(sec => {
    if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
      navLinks.forEach(l => l.classList.remove('active'));
      const match = document.querySelector(`.nav-link[href="#${sec.id}"]`);
      if (match) match.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateActiveLink, { passive: true });

/* ── Smooth Scroll for anchor links ─────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();

    const scrollToTarget = () => {
      // Re-measure navbar height after collapse finishes
      const offset = (mainNav ? mainNav.offsetHeight : 70) + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    };

    const navCollapse = document.getElementById('navbarContent');
    const isOpen = navCollapse?.classList.contains('show');

    if (isOpen) {
      // Wait for Bootstrap collapse animation to fully finish before scrolling
      navCollapse.addEventListener('hidden.bs.collapse', scrollToTarget, { once: true });
      const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
      if (bsCollapse) bsCollapse.hide();
    } else {
      scrollToTarget();
    }
  });
});

/* ── Reveal on Scroll (IntersectionObserver) ─────────────── */
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── Animated Counters (IntersectionObserver) ────────────── */
let countersStarted = false;

function animateCounters() {
  document.querySelectorAll('.counter').forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    const duration = 1800;
    const step = target / (duration / 16);
    let current = 0;

    const update = () => {
      current += step;
      if (current < target) {
        counter.textContent = Math.floor(current);
        requestAnimationFrame(update);
      } else {
        counter.textContent = target;
      }
    };
    requestAnimationFrame(update);
  });
}

const statsSection = document.getElementById('stats');
if (statsSection) {
  const statsObserver = new IntersectionObserver(
    entries => {
      if (entries[0].isIntersecting && !countersStarted) {
        countersStarted = true;
        animateCounters();
        statsObserver.disconnect();
      }
    },
    { threshold: 0.3 }
  );
  statsObserver.observe(statsSection);
}

/* ── Parallax Background ─────────────────────────────────── */
const parallaxBg = document.querySelector('.parallax-bg');

function handleParallax() {
  if (!parallaxBg) return;
  const aboutSection = document.getElementById('about');
  if (!aboutSection) return;
  const rect = aboutSection.getBoundingClientRect();
  const scrolled = -rect.top * 0.3;
  parallaxBg.style.transform = `translateY(${scrolled}px)`;
}

window.addEventListener('scroll', handleParallax, { passive: true });

/* ── Custom Cursor ───────────────────────────────────────── */
const cursor = document.getElementById('custom-cursor');

if (cursor && window.matchMedia('(pointer: fine)').matches) {
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top  = e.clientY + 'px';
  });

  document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });
  document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });

  document.querySelectorAll('a, button, [role="button"]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    });
  });
}

/* ── Contact Form (Formspree) ────────────────────────────── */
const FORMSPREE = 'https://formspree.io/f/xrejllpv';

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    const submitBtn    = document.getElementById('cf-submit');
    const btnText      = submitBtn.querySelector('.btn-submit-text');
    const btnLoading   = submitBtn.querySelector('.btn-submit-loading');
    const successMsg   = document.getElementById('form-success');
    const errorMsg     = document.getElementById('form-error');
    const fieldErrName = document.getElementById('err-name');
    const fieldErrEmail= document.getElementById('err-email');
    const fieldErrMsg  = document.getElementById('err-message');

    // Clear previous state
    successMsg.hidden = true;
    errorMsg.hidden   = true;
    [fieldErrName, fieldErrEmail, fieldErrMsg].forEach(el => { if (el) el.textContent = ''; });
    contactForm.querySelectorAll('.cf-input').forEach(el => el.removeAttribute('aria-invalid'));

    // Client-side validation
    let valid = true;
    const nameEl  = document.getElementById('cf-name');
    const emailEl = document.getElementById('cf-email');
    const msgEl   = document.getElementById('cf-message');

    const requiredSR = 'Ovo polje je obavezno.';
    const requiredEN = 'This field is required.';
    const emailSR    = 'Unesite ispravnu email adresu.';
    const emailEN    = 'Please enter a valid email address.';

    if (!nameEl.value.trim()) {
      fieldErrName.textContent = currentLang === 'sr' ? requiredSR : requiredEN;
      nameEl.setAttribute('aria-invalid', 'true');
      valid = false;
    }
    if (!emailEl.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
      fieldErrEmail.textContent = currentLang === 'sr' ? emailSR : emailEN;
      emailEl.setAttribute('aria-invalid', 'true');
      valid = false;
    }
    if (!msgEl.value.trim()) {
      fieldErrMsg.textContent = currentLang === 'sr' ? requiredSR : requiredEN;
      msgEl.setAttribute('aria-invalid', 'true');
      valid = false;
    }
    if (!valid) return;

    // Loading state
    submitBtn.disabled = true;
    btnText.hidden     = true;
    btnLoading.hidden  = false;

    try {
      const res = await fetch(FORMSPREE, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(contactForm),
      });

      if (res.ok) {
        contactForm.reset();
        successMsg.hidden = false;
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.errors) {
          data.errors.forEach(err => {
            if (err.field === 'email' && fieldErrEmail) {
              fieldErrEmail.textContent = err.message;
              emailEl.setAttribute('aria-invalid', 'true');
            }
          });
        }
        errorMsg.hidden = false;
      }
    } catch {
      errorMsg.hidden = false;
    } finally {
      submitBtn.disabled = false;
      btnText.hidden     = false;
      btnLoading.hidden  = true;
    }
  });
}

/* ── GLightbox Init ──────────────────────────────────────── */
if (typeof GLightbox !== 'undefined') {
  GLightbox({
    selector: '.glightbox',
    touchNavigation: true,
    loop: true,
    autoplayVideos: false,
    skin: 'clean',
  });

  // Blur the trigger before GLightbox sets aria-hidden on the parent section,
  // otherwise the browser warns about a focused element inside aria-hidden.
  document.querySelectorAll('a.glightbox').forEach(el => {
    el.addEventListener('click', () => el.blur());
  });
}

/* ── Back to Top ─────────────────────────────────────────── */
const backToTopBtn = document.getElementById('backToTop');
if (backToTopBtn) {
  window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── Hero Video: hide gradient fallback when video plays ─── */
const heroVideo = document.querySelector('.hero-video');
const heroBg    = document.querySelector('.hero-gradient-bg');
if (heroVideo && heroBg) {
  heroVideo.addEventListener('canplay', () => {
    heroBg.classList.add('video-playing');
  });
}

/* ── Falling Ball: remove after animation ────────────────── */
const fallingBall = document.getElementById('falling-ball');
if (fallingBall) {
  fallingBall.addEventListener('animationend', () => {
    fallingBall.style.display = 'none';
  });
}

/* ── Init on DOMContentLoaded ────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(currentLang);
  handleNavScroll();
  updateActiveLink();
});
