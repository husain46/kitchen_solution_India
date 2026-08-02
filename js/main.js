/* ============================================================
   KITCHEN SERVICES INDIA — V2.0 MAIN JS
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Lenis smooth scroll (graceful fallback) ---------- */
  try {
    if (window.Lenis) {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
      });
      function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
      window.lenis = lenis;
    }
  } catch(e){}

  /* ---------- Scroll progress ---------- */
  const progressFill = document.getElementById('progressFill');
  function updateProgress(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    if(progressFill) progressFill.style.width = scrolled + '%';
  }

  /* ---------- Nav: scrolled state + auto-hide on scroll down ---------- */
  const nav = document.getElementById('nav');
  let lastScroll = 0;
  function updateNav(y){
    if (!nav) return;
    nav.classList.toggle('scrolled', y > 40);
    if (y > lastScroll && y > 160) nav.classList.add('hide-nav');
    else nav.classList.remove('hide-nav');
    lastScroll = y;
  }
  updateNav(window.scrollY);

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (burger && mobileMenu) {
    burger.setAttribute('aria-expanded', 'false');
    function closeMenu(){
      mobileMenu.classList.remove('open');
      burger.classList.remove('active');
      document.body.classList.remove('menu-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
    }
    function openMenu(){
      mobileMenu.classList.add('open');
      burger.classList.add('active');
      document.body.classList.add('menu-open');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Close menu');
    }
    burger.addEventListener('click', () => {
      mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
    });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Hero letter-by-letter reveal ---------- */
  document.querySelectorAll('[data-split]').forEach((el, lineIndex) => {
    const text = el.textContent;
    el.textContent = '';
    el.style.display = 'block';
    const wrap = document.createElement('span');
    wrap.style.display = 'inline-block';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.display = 'inline-block';
      span.style.opacity = '0';
      span.style.transform = 'translateY(115%) rotate(3deg)';
      span.style.transition = `opacity .8s cubic-bezier(.16,.84,.44,1) ${(lineIndex*0.15) + i*0.026}s, transform .9s cubic-bezier(.16,.84,.44,1) ${(lineIndex*0.15) + i*0.026}s`;
      wrap.appendChild(span);
    });
    el.appendChild(wrap);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      wrap.querySelectorAll('span').forEach(span => {
        span.style.opacity = '1';
        span.style.transform = 'translateY(0) rotate(0)';
      });
    }));
  });
  document.querySelectorAll('.hero .reveal-fade, .hero .hero-badge, .hero .hero-ctas, .hero .hero-scroll-cue').forEach(el => {
    setTimeout(() => el.classList.add('in'), 300);
  });

  /* ---------- Generic scroll reveal ---------- */
  const revealSelectors = '.reveal-up, .reveal-row, .reveal-fade, .reveal-mask, .reveal-word, .reveal-scale, .coverage-ring';
  const revealEls = document.querySelectorAll(revealSelectors);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const siblings = [...(el.parentElement ? el.parentElement.children : [])].filter(c => c.classList && (c.classList.contains('reveal-row') || c.classList.contains('reveal-up')));
        const delayIndex = siblings.indexOf(el);
        const delay = delayIndex > 0 ? Math.min(delayIndex * 70, 420) : 0;
        setTimeout(() => el.classList.add('in'), delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1700;
        const start = performance.now();
        function tick(now){
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.floor(eased * target).toLocaleString('en-IN') + suffix;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = target.toLocaleString('en-IN') + suffix;
        }
        requestAnimationFrame(tick);
        counterIO.unobserve(el);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(el => counterIO.observe(el));

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
  });

  /* ---------- Button ripple effect ---------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e){
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------- Custom magnetic cursor ---------- */
  const cursorDot = document.getElementById('cursorDot');
  if (cursorDot && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.left = e.clientX + 'px';
      cursorDot.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => { cursorDot.style.width = '30px'; cursorDot.style.height = '30px'; });
      el.addEventListener('mouseleave', () => { cursorDot.style.width = '12px'; cursorDot.style.height = '12px'; });
    });
  }

  /* ---------- Hero parallax ---------- */
  const heroImg = document.querySelector('.hero-media img');
  function updateHeroParallax(y){
    if (!heroImg) return;
    if (y < window.innerHeight) heroImg.style.transform = `scale(1.06) translateY(${y * 0.12}px)`;
  }

  /* ---------- Single rAF-batched scroll updater ----------
     Runs all scroll-driven reads/writes together once per frame instead of
     as separate 'scroll' listeners, so the desktop wheel path (which Lenis
     drives at a steady per-frame rate) doesn't thrash layout with repeated
     synchronous style writes. Touch scrolling is unaffected either way
     since it's handled natively by the browser. */
  let scrollTicking = false;
  function onScroll(){
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      updateProgress();
      updateNav(y);
      updateHeroParallax(y);
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- FAQ accordion (shared pattern) ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-a').style.maxHeight = null;
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Floating CTA ---------- */
  const floatingCta = document.getElementById('floatingCta');
  const floatingCtaToggle = document.getElementById('floatingCtaToggle');
  if (floatingCta && floatingCtaToggle) {
    floatingCtaToggle.addEventListener('click', () => {
      const isOpen = floatingCta.classList.toggle('open');
      floatingCtaToggle.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('click', (e) => {
      if (floatingCta.classList.contains('open') && !floatingCta.contains(e.target)) {
        floatingCta.classList.remove('open');
        floatingCtaToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && floatingCta.classList.contains('open')) {
        floatingCta.classList.remove('open');
        floatingCtaToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

});
