/* =================================================
   EVENTSPHERE EVENTS — JAVASCRIPT
   Bokeh Canvas | Scroll Animations | Counters |
   FAQ Accordion | Navbar | Mobile Menu | Form
   ================================================= */

(function () {
  'use strict';

  // ============================================================
  // 1. BOKEH / PARTICLE CANVAS ANIMATION (Performance Optimized)
  // ============================================================
  (function initBokeh() {
    const canvas = document.getElementById('bokeh-canvas');
    if (!canvas) return;
    // willReadFrequently: false since we never read pixels
    const ctx = canvas.getContext('2d', { alpha: true });

    let W = 0, H = 0;
    let particles = [];
    let animFrameId = null;
    let lastTime = 0;
    const TARGET_FPS = 30; // cap at 30fps — invisible to eye, saves GPU
    const FRAME_INTERVAL = 1000 / TARGET_FPS;

    // Pre-build color stops — avoid string concat inside draw loop
    const COLORS = [
      [201, 150, 60],
      [232, 192, 104],
      [240, 216, 152],
      [180, 130, 40],
      [220, 200, 180]
    ];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function createParticle() {
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        // Larger radius means we need fewer particles for coverage
        r: 15 + Math.random() * 35,
        alpha: 0.04 + Math.random() * 0.1,
        r0: c[0], g0: c[1], b0: c[2],
        speedX: (Math.random() - 0.5) * 0.15,
        speedY: -0.06 - Math.random() * 0.12,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.008 + Math.random() * 0.012
      };
    }

    function initParticles() {
      particles = [];
      // Fewer, larger particles = same visual effect, far cheaper
      const count = Math.min(30, Math.floor((W * H) / 40000));
      for (let i = 0; i < count; i++) particles.push(createParticle());
    }

    function drawParticle(p) {
      // Use large radial gradient instead of blur filter
      // Radial gradients are GPU-accelerated; ctx.filter is not
      const alpha = p.alpha * (0.75 + 0.25 * Math.sin(p.pulse));
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0,   `rgba(${p.r0},${p.g0},${p.b0},${alpha})`);
      grad.addColorStop(0.4, `rgba(${p.r0},${p.g0},${p.b0},${alpha * 0.4})`);
      grad.addColorStop(1,   `rgba(${p.r0},${p.g0},${p.b0},0)`);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    function animate(timestamp) {
      animFrameId = requestAnimationFrame(animate);

      // Frame throttle — skip frames to stay at 30fps
      const elapsed = timestamp - lastTime;
      if (elapsed < FRAME_INTERVAL) return;
      lastTime = timestamp - (elapsed % FRAME_INTERVAL);

      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.pulse += p.pulseSpeed;

        if (p.y + p.r < 0)  { p.y = H + p.r; p.x = Math.random() * W; }
        if (p.x + p.r < 0)  p.x = W + p.r;
        if (p.x - p.r > W)  p.x = -p.r;

        drawParticle(p);
      }
    }

    // Pause animation when tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(animFrameId);
      } else {
        lastTime = 0;
        animFrameId = requestAnimationFrame(animate);
      }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); initParticles(); }, 200);
    });

    resize();
    initParticles();
    animFrameId = requestAnimationFrame(animate);
  })();

  // ============================================================
  // 2. NAVBAR — Scroll behavior + transparent → frosted glass
  // ============================================================
  (function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    function onScroll() {
      if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  // ============================================================
  // 3. MOBILE MENU
  // ============================================================
  (function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const overlay = document.getElementById('mobile-overlay');
    const closeBtn = document.getElementById('mobile-close');
    const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');

    if (!hamburger || !overlay) return;

    function openMenu() {
      overlay.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
      overlay.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', openMenu);
    closeBtn && closeBtn.addEventListener('click', closeMenu);
    mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

    // Close on escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMenu();
    });
  })();

  // ============================================================
  // 4. SCROLL-IN ANIMATIONS (Intersection Observer)
  // ============================================================
  (function initScrollAnimations() {
    // Trigger hero animations on load
    const heroEls = document.querySelectorAll('.hero-prelabel, .hero-heading, .hero-sub, .hero-btns');
    const delays = [0, 200, 500, 800];
    heroEls.forEach((el, i) => {
      setTimeout(() => el.classList.add('visible'), delays[i]);
    });

    // General fade-up on scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
  })();

  // ============================================================
  // 5. COUNTER ANIMATION (Stats)
  // ============================================================
  (function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    if (!counters.length) return;

    let animated = false;

    function animateCount(el) {
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 2000;
      const start = performance.now();

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(ease * target);
        el.textContent = current.toLocaleString('en-IN') + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString('en-IN') + suffix;
      }

      requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          counters.forEach(animateCount);
          observer.disconnect();
        }
      });
    }, { threshold: 0.5 });

    const statsSection = document.getElementById('stats');
    if (statsSection) observer.observe(statsSection);
  })();

  // ============================================================
  // 6. FAQ ACCORDION
  // ============================================================
  (function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-question');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // Close all others
        faqItems.forEach(other => {
          if (other !== item) {
            other.classList.remove('open');
            const otherBtn = other.querySelector('.faq-question');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle current
        item.classList.toggle('open', !isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  })();

  // ============================================================
  // 7. SCROLL TO TOP BUTTON
  // ============================================================
  (function initScrollTop() {
    const btn = document.getElementById('scroll-top-btn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  // ============================================================
  // 8. SMOOTH SCROLL FOR ALL ANCHOR LINKS
  // ============================================================
  (function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const target = this.getAttribute('href');
        if (target === '#') return;
        const el = document.querySelector(target);
        if (!el) return;
        e.preventDefault();
        const navHeight = document.getElementById('navbar')?.offsetHeight || 80;
        const top = el.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  })();

  // ============================================================
  // 9. CONTACT FORM
  // ============================================================
  (function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const submitBtn = document.getElementById('contact-submit-btn');
      if (!submitBtn) return;

      // Simple validation feedback
      const nameEl = document.getElementById('full-name');
      const emailEl = document.getElementById('email');

      if (!nameEl.value.trim() || !emailEl.value.trim()) {
        shakeBtn(submitBtn);
        return;
      }

      // Simulate async submission
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';

      setTimeout(() => {
        submitBtn.textContent = '✓ Enquiry Sent!';
        submitBtn.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
        submitBtn.style.opacity = '1';

        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
          form.reset();
        }, 3000);
      }, 1500);
    });

    function shakeBtn(btn) {
      btn.style.animation = 'shake 0.4s ease';
      btn.addEventListener('animationend', () => btn.style.animation = '', { once: true });
    }
  })();

  // ============================================================
  // 10. GALLERY IMAGE PLACEHOLDERS
  // ============================================================
  (function initGalleryPlaceholders() {
    const labels = [
      'Wedding Setup', 'Corporate Gala Night', 'Music Concert',
      'Birthday Decoration', 'Product Launch Stage', 'Festival Grounds',
      'Conference Hall', 'Private Dinner Setup', 'Outdoor Wedding'
    ];
    const emojis = ['💍', '🏢', '🎵', '🎂', '🚀', '🎪', '🎤', '🥂', '💐'];

    document.querySelectorAll('.gallery-item').forEach((item, i) => {
      item.setAttribute('data-label', labels[i] || '');

      // If image src is a local path that may not exist, inject SVG placeholder
      const img = item.querySelector('.gallery-img');
      if (img) {
        img.addEventListener('error', function () {
          this.style.display = 'none';
          if (!item.querySelector('.gallery-placeholder')) {
            const ph = document.createElement('div');
            ph.className = 'gallery-placeholder';
            ph.innerHTML = `
              <div style="font-size:3rem;margin-bottom:0.75rem">${emojis[i] || '🎉'}</div>
              <div style="font-family:'Cormorant Garamond',serif;font-size:1.1rem;color:rgba(201,150,60,0.6)">${labels[i] || ''}</div>
            `;
            ph.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:1rem';
            item.appendChild(ph);
          }
        });
        // Trigger error check
        if (img.complete && img.naturalWidth === 0) {
          img.dispatchEvent(new Event('error'));
        }
      }
    });
  })();

  // ============================================================
  // 11. ABOUT IMAGE PLACEHOLDER
  // ============================================================
  (function initAboutPlaceholder() {
    const img = document.getElementById('about-img');
    if (!img) return;

    img.addEventListener('error', function () {
      this.style.display = 'none';
      const wrapper = this.parentElement;
      if (!wrapper || wrapper.querySelector('.about-img-ph')) return;
      const ph = document.createElement('div');
      ph.className = 'about-img-ph';
      ph.style.cssText = `
        width: 100%; height: 560px;
        background: linear-gradient(135deg, #0d1535 0%, #1a2550 40%, #0c1020 100%);
        border: 1px solid rgba(201,150,60,0.15);
        border-radius: 4px;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        gap: 1rem;
      `;
      ph.innerHTML = `
        <div style="font-size:4rem">🌟</div>
        <div style="font-family:'Cormorant Garamond',serif;font-size:1.4rem;color:rgba(201,150,60,0.6);text-align:center;padding:0 2rem">EventSphere's Award-Winning Team</div>
        <div style="font-size:0.8rem;color:rgba(154,160,184,0.6);letter-spacing:0.1em;text-transform:uppercase">Est. 2015 · Mumbai</div>
      `;
      wrapper.insertBefore(ph, wrapper.firstChild);
    });

    if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event('error'));
    }
  })();

})();

/* ============================================================
   CSS INJECTION FOR SHAKE ANIMATION
   ============================================================ */
(function () {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-5px); }
      80% { transform: translateX(5px); }
    }
  `;
  document.head.appendChild(style);
})();
