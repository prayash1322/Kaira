'use strict';

class KairaCarousel {
  constructor(trackId, prevBtnId, nextBtnId, visibleItems = 3, gap = 24) {
    this.track = document.getElementById(trackId);
    this.prevBtn = document.getElementById(prevBtnId);
    this.nextBtn = document.getElementById(nextBtnId);
    this.visible = visibleItems;
    this.gap = gap;
    this.index = 0;

    if (!this.track || !this.prevBtn || !this.nextBtn) return;

    this.cards = Array.from(this.track.children);
    this.total = this.cards.length;

    this._bindEvents();
    this._update();
  }

  _maxIndex() {
    return Math.max(0, this.total - this.visible);
  }

  _update() {
    const cardW = this.track.parentElement.offsetWidth;
    const single = (cardW - (this.visible - 1) * this.gap) / this.visible;
    const offset = this.index * (single + this.gap);
    this.track.style.transform = `translateX(-${offset}px)`;
    this.prevBtn.style.opacity = this.index <= 0 ? '0.3' : '1';
    this.prevBtn.style.pointerEvents = this.index <= 0 ? 'none' : 'auto';
    this.nextBtn.style.opacity = this.index >= this._maxIndex() ? '0.3' : '1';
    this.nextBtn.style.pointerEvents = this.index >= this._maxIndex() ? 'none' : 'auto';
  }

  _bindEvents() {
    this.prevBtn.addEventListener('click', () => {
      this.index = Math.max(0, this.index - 1);
      this._update();
    });

    this.nextBtn.addEventListener('click', () => {
      this.index = Math.min(this._maxIndex(), this.index + 1);
      this._update();
    });

    window.addEventListener('resize', () => this._update());

    let startX = 0;
    let dragging = false;

    this.track.addEventListener('mousedown', (e) => {
      startX = e.clientX;
      dragging = true;
    });

    this.track.addEventListener('mousemove', (e) => {
      if (dragging) e.preventDefault();
    });

    this.track.addEventListener('mouseup', (e) => {
      if (!dragging) return;
      dragging = false;
      const diff = startX - e.clientX;
      if (diff > 60) this.nextBtn.click();
      if (diff < -60) this.prevBtn.click();
    });

    this.track.addEventListener('mouseleave', () => {
      dragging = false;
    });

    this.track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    this.track.addEventListener('touchend', (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (diff > 50) this.nextBtn.click();
      if (diff < -50) this.prevBtn.click();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new KairaCarousel('collectionsTrack', 'collArrowPrev', 'collArrowNext', 3, 28);
  new KairaCarousel('arrivalsTrack', 'arrivalsArrowPrev', 'arrivalsArrowNext', 4, 24);
  new KairaCarousel('bestTrack', 'bestArrowPrev', 'bestArrowNext', 4, 24);
  new KairaCarousel('alsoTrack', 'alsoArrowPrev', 'alsoArrowNext', 4, 24);

  const ghostLeft = document.querySelector('.ghost-left');
  const testimonialMain = document.querySelector('.testimonial-main');
  const ghostRight = document.querySelector('.ghost-right');
  const dots = document.querySelectorAll('.t-dot');

  if (ghostLeft && testimonialMain && ghostRight && dots.length === 3) {
    const buildSlide = (slide) => ({
      quote: slide.querySelector('p')?.textContent.trim() || '',
      author: slide.querySelector('.author-info span')?.textContent.trim() || ''
    });

    const testimonialSlides = [
      buildSlide(ghostLeft),
      buildSlide(testimonialMain),
      buildSlide(ghostRight)
    ];

    let activeTestimonial = 1;
    let isAnimating = false;

    const updateTestimonialContent = (index) => {
      const total = testimonialSlides.length;
      const prev = testimonialSlides[(index - 1 + total) % total];
      const curr = testimonialSlides[index];
      const next = testimonialSlides[(index + 1) % total];

      ghostLeft.querySelector('p').textContent = prev.quote;
      ghostLeft.querySelector('.author-info span').textContent = prev.author;
      testimonialMain.querySelector('.testimonial-quote').textContent = curr.quote;
      testimonialMain.querySelector('.author-info span').textContent = curr.author;
      ghostRight.querySelector('p').textContent = next.quote;
      ghostRight.querySelector('.author-info span').textContent = next.author;

      dots.forEach((dot, idx) => dot.classList.toggle('active', idx === index));
    };

    const renderTestimonial = (index, instant = false) => {
      if (isAnimating && !instant) return;
      activeTestimonial = index;

      if (instant) {
        updateTestimonialContent(index);
        return;
      }

      isAnimating = true;
      testimonialMain.classList.add('slide-out');
      ghostLeft.classList.add('slide-out');
      ghostRight.classList.add('slide-out');

      window.setTimeout(() => {
        updateTestimonialContent(index);
        testimonialMain.classList.remove('slide-out');
        ghostLeft.classList.remove('slide-out');
        ghostRight.classList.remove('slide-out');
        isAnimating = false;
      }, 280);
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => renderTestimonial(idx));
    });

    let testimonialTimer = window.setInterval(() => {
      renderTestimonial((activeTestimonial + 1) % testimonialSlides.length);
    }, 4000);

    [ghostLeft, testimonialMain, ghostRight, ...dots].forEach((item) => {
      item.addEventListener('mouseenter', () => window.clearInterval(testimonialTimer));
      item.addEventListener('mouseleave', () => {
        testimonialTimer = window.setInterval(() => {
          renderTestimonial((activeTestimonial + 1) % testimonialSlides.length);
        }, 7000);
      });
    });

    renderTestimonial(activeTestimonial);
  }

  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.style.boxShadow = window.scrollY > 20 ? '0 2px 24px rgba(0,0,0,0.06)' : 'none';
    }, { passive: true });
  }

  const playBtn = document.querySelector('.video-play-btn');
  let videoPlaying = false;
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      videoPlaying = !videoPlaying;
      playBtn.classList.toggle('playing', videoPlaying);
      playBtn.querySelector('i').className = videoPlaying ? 'bi bi-pause-fill' : 'bi bi-play-fill';
      playBtn.style.opacity = videoPlaying ? '0.9' : '1';
      playBtn.setAttribute('aria-pressed', String(videoPlaying));
    });
  }

  const newsletterBtn = document.querySelector('.btn-newsletter');
  const newsletterInput = document.querySelector('.newsletter-input');
  if (newsletterBtn && newsletterInput) {
    newsletterBtn.addEventListener('click', () => {
      const val = newsletterInput.value.trim();
      if (!val || !val.includes('@')) {
        newsletterInput.style.borderColor = '#e04040';
        newsletterInput.focus();
        return;
      }
      newsletterInput.style.borderColor = '#4caf50';
      newsletterBtn.textContent = 'Subscribed ✓';
      newsletterBtn.style.background = '#4caf50';
      newsletterBtn.disabled = true;
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.querySelectorAll('.btn-wishlist').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const icon = btn.querySelector('i');
      if (!icon) return;
      if (icon.classList.contains('bi-heart')) {
        icon.classList.replace('bi-heart', 'bi-heart-fill');
        btn.style.background = 'var(--black)';
        btn.style.color = 'var(--white)';
      } else {
        icon.classList.replace('bi-heart-fill', 'bi-heart');
        btn.style.background = 'var(--white)';
        btn.style.color = 'var(--black)';
      }
    });
  });

  document.querySelectorAll('.qb-size').forEach((sizeBtn) => {
    sizeBtn.addEventListener('click', () => {
      const sizeGroup = sizeBtn.closest('.qb-sizes');
      if (!sizeGroup) return;
      const isActive = sizeBtn.classList.contains('active');
      sizeGroup.querySelectorAll('.qb-size').forEach((s) => s.classList.remove('active'));
      if (!isActive) {
        sizeBtn.classList.add('active');
      }
    });
  });

  document.querySelectorAll('.btn-add-cart').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const original = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.style.background = '#4caf50';
      window.setTimeout(() => {
        btn.textContent = original;
        btn.style.background = 'var(--black)';
      }, 1800);
    });
  });

  const revealElements = document.querySelectorAll('.section-collections, .section-features, .section-category-grid, .section-products, .section-editorial, .section-blog, .section-brands, .section-newsletter, .section-instagram');
  revealElements.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.75s ease, transform 0.75s ease';
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.2 });

  revealElements.forEach((el) => observer.observe(el));
});