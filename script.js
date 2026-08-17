/* =========================================================
   DBSM — Don Bosco Skill Mission
   script.js
   ========================================================= */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const isMobileViewport = window.matchMedia('(max-width: 860px)').matches;

  /* ---------------------------------------------------
     Animated starfield background (twinkling stars + falling particles)
  --------------------------------------------------- */
  function initStarfield(canvas) {
    const ctx = canvas.getContext('2d');
    let width, height, stars, particles, animId;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
      initPoints();
    }

    function initPoints() {
      const isHero = canvas.closest('.hero');
      const maxStars = isHero ? 48 : 140;
      const maxParticles = isHero ? 10 : 26;
      const starDivisor = isHero ? 14000 : 9000;
      const particleDivisor = isHero ? 55000 : 40000;

      const starCount = Math.floor((width * height) / starDivisor);
      stars = Array.from({ length: Math.min(starCount, maxStars) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.3,
        baseAlpha: Math.random() * 0.5 + 0.25,
        twinkleSpeed: Math.random() * 0.02 + 0.008,
        twinklePhase: Math.random() * Math.PI * 2,
      }));

      const particleCount = Math.floor((width * height) / particleDivisor);
      particles = Array.from({ length: Math.min(particleCount, maxParticles) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.6,
        speedY: Math.random() * 0.35 + 0.15,
        speedX: (Math.random() - 0.5) * 0.15,
        alpha: Math.random() * 0.4 + 0.15,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      stars.forEach(s => {
        s.twinklePhase += s.twinkleSpeed;
        const alpha = s.baseAlpha + Math.sin(s.twinklePhase) * 0.25;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210, 230, 255, ${Math.max(alpha, 0)})`;
        ctx.fill();
      });

      particles.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(124, 235, 242, ${p.alpha})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener('resize', () => {
      cancelAnimationFrame(animId);
      resize();
      draw();
    }, { passive: true });
  }

  if (!prefersReducedMotion) {
    document.querySelectorAll('canvas.starfield').forEach((canvas) => {
      if (canvas.closest('.hero') && (isTouchDevice || isMobileViewport)) return;
      initStarfield(canvas);
    });
  }

  const heroSection = document.querySelector('.hero');
  if (heroSection && isMobileViewport) {
    heroSection.classList.add('hero--mobile');
  }

  /* ---------------------------------------------------
     Page loader
  --------------------------------------------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('is-hidden');
    }, prefersReducedMotion ? 0 : 500);
  });

  /* ---------------------------------------------------
     Set footer year
  --------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------
     Navbar: glass-on-scroll
  --------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const onScrollNav = () => {
    if (window.scrollY > 40) navbar.classList.add('is-scrolled');
    else navbar.classList.remove('is-scrolled');
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------------------------------------------------
     Active nav link (scroll spy)
  --------------------------------------------------- */
  const navLinkEls = document.querySelectorAll('.nav-link[data-section]');
  const mobileLinkEls = document.querySelectorAll('.mobile-link[data-section]');
  const sectionIds = Array.from(navLinkEls).map(link => link.getAttribute('data-section'));
  const spySections = sectionIds
    .map(id => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(sectionId) {
    navLinkEls.forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('data-section') === sectionId);
    });
    mobileLinkEls.forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('data-section') === sectionId);
    });
  }

  if (spySections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) {
        setActiveNav(visible[0].target.id);
      }
    }, { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.15, 0.35, 0.5] });

    spySections.forEach(section => spyObserver.observe(section));
  } else if (spySections.length) {
    setActiveNav(spySections[0].id);
  }

  /* ---------------------------------------------------
     Mobile hamburger menu
  --------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  let menuScrollY = 0;

  function closeMobileMenu() {
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    document.body.style.top = '';
    if (menuScrollY) {
      window.scrollTo(0, menuScrollY);
      menuScrollY = 0;
    }
  }

  function openMobileMenu() {
    menuScrollY = window.scrollY;
    document.body.classList.add('menu-open');
    document.body.style.top = `-${menuScrollY}px`;
    mobileMenu.classList.add('is-open');
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  hamburger.addEventListener('click', () => {
    if (mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
    }
  });

  /* ---------------------------------------------------
     Scroll reveal (IntersectionObserver)
  --------------------------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------
     Animated counters
  --------------------------------------------------- */
  const counters = document.querySelectorAll('.stat-num');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('en-IN') + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toLocaleString('en-IN') + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(el => counterObserver.observe(el));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------------------------------------------------
     Back-to-top button
  --------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 640) backToTop.classList.add('is-visible');
    else backToTop.classList.remove('is-visible');
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------------------------------------------------
     Subtle 3D tilt on cards (desktop, mouse only)
  --------------------------------------------------- */
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (supportsHover && !prefersReducedMotion) {
    document.querySelectorAll('.tilt').forEach(card => {
      const maxTilt = card.classList.contains('obj-card') ? 8 : 6;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * maxTilt * 2;
        const rotX = (0.5 - y) * maxTilt * 2;
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      });
    });

    /* Hero parallax: floaters + content shift on mouse */
    const hero = document.querySelector('.hero');
    const floaters = document.querySelectorAll('.hero .floater');
    const heroContent = document.getElementById('heroContent');
    const heroBlobs = document.querySelectorAll('.hero-blob');

    if (hero) {
      hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;

        floaters.forEach((floater, i) => {
          const strength = 14 + i * 6;
          floater.style.transform = `translate(${relX * strength}px, ${relY * strength}px)`;
        });

        heroBlobs.forEach((blob, i) => {
          const strength = 8 + i * 4;
          blob.style.transform = `translate(${relX * strength}px, ${relY * strength}px)`;
        });

        if (heroContent) {
          heroContent.style.transform = `translate(${relX * 10}px, ${relY * 6}px)`;
        }
      });

      hero.addEventListener('mouseleave', () => {
        floaters.forEach(f => { f.style.transform = ''; });
        heroBlobs.forEach(b => { b.style.transform = ''; });
        if (heroContent) heroContent.style.transform = '';
      });
    }

    /* Cursor glow that follows mouse subtly */
    const cursorGlow = document.getElementById('cursorGlow');
    let glowActive = false;
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      if (!glowActive) {
        cursorGlow.classList.add('is-active');
        glowActive = true;
      }
    });
    window.addEventListener('mouseleave', () => {
      cursorGlow.classList.remove('is-active');
      glowActive = false;
    });
  }

  /* ---------------------------------------------------
     Hero parallax on scroll (background drifts slower)
  --------------------------------------------------- */
  const heroBg = document.getElementById('heroBg');
  if (heroBg && !prefersReducedMotion && !isTouchDevice && !isMobileViewport) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const offset = window.scrollY;
          if (offset < window.innerHeight * 1.2) {
            heroBg.style.transform = `translateY(${offset * 0.22}px) scale(1.06)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------
     Trigger hero entrance after loader hides
  --------------------------------------------------- */
  const heroContentEl = document.getElementById('heroContent');
  if (heroContentEl && loader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        heroContentEl.classList.add('is-ready');
      }, prefersReducedMotion ? 0 : 400);
    });
  }

  /* ---------------------------------------------------
     Smooth-scroll for in-page anchor links
     (native CSS scroll-behavior handles most; this ensures
     the mobile menu closes and focus moves for a11y)
  --------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.length > 1) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
          targetEl.setAttribute('tabindex', '-1');
          targetEl.focus({ preventScroll: true });
        }
      }
    });
  });

})();
