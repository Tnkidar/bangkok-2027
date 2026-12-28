(() => {
  document.documentElement.classList.add('js');

  // 1. Solid navigation bar after scrolling past hero
  const nav = document.getElementById('site-nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-solid', window.scrollY > 80);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Staggered reveal for text and full-bleed photographic drift
  const reveals = document.querySelectorAll('.reveal');
  const fullBleeds = document.querySelectorAll('.full-bleed');

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = Array.from(el.parentElement?.children || []).filter((n) =>
            n.classList.contains('reveal')
          );
          const idx = Math.max(0, siblings.indexOf(el));
          el.style.transitionDelay = `${Math.min(idx * 80, 240)}ms`;
          el.classList.add('is-in');
          revealObs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => revealObs.observe(el));

    const bleedObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.15 }
    );
    fullBleeds.forEach((el) => bleedObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
    fullBleeds.forEach((el) => el.classList.add('is-visible'));
  }

  // Reveal anything already in or above the current viewport
  const revealVisibleNow = () => {
    const vh = window.innerHeight || 900;
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.05) {
        el.classList.add('is-in');
      }
    });
    fullBleeds.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.05 && r.bottom > 0) {
        el.classList.add('is-visible');
      }
    });
  };

  window.addEventListener('DOMContentLoaded', revealVisibleNow);
  window.addEventListener('load', revealVisibleNow);
  window.addEventListener('hashchange', () => setTimeout(revealVisibleNow, 50));

  // Smooth scroll only for explicit in-page anchor clicks
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.pushState(null, '', id);
    });
  });

  // 3. Chapter drawer controls
  const drawer = document.getElementById('chapter-drawer');
  const openDrawerBtn = document.getElementById('open-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer');

  const setDrawer = (open) => {
    if (!drawer || !openDrawerBtn) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    openDrawerBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  openDrawerBtn?.addEventListener('click', () => setDrawer(true));
  closeDrawerBtn?.addEventListener('click', () => setDrawer(false));
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer) setDrawer(false);
  });
  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  // 4. Fullscreen photo lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach((fig) => {
    fig.addEventListener('click', () => {
      const img = fig.querySelector('img');
      if (!img || !lightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = fig.getAttribute('data-caption') || img.alt;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawer(false);
      closeLightbox();
    }
  });
})();
