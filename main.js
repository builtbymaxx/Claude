/* =============================================
   ADDI — Main JavaScript
   Handles: Neural canvas, scroll reveals,
   brainwave, counters, ring charts,
   journey progress, buy particles
============================================= */

(function () {
  'use strict';

  /* ─── 1. NAV SCROLL ─────────────────────── */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });


  /* ─── 2. NEURAL PARTICLE CANVAS ────────── */
  const canvas = document.getElementById('neural-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [], animFrame;
  const PARTICLE_COUNT = 90;
  const MAX_DIST       = 140;
  const COLORS         = ['#06b6d4', '#8b5cf6', '#10b981'];

  function resizeCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : (Math.random() < 0.5 ? -10 : H + 10);
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.r  = Math.random() * 1.8 + 0.5;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < -20 || this.x > W + 20 || this.y < -20 || this.y > H + 20) {
        this.reset(false);
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = particles[i].color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function animateNeural() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    ctx.globalAlpha = 1;
    animFrame = requestAnimationFrame(animateNeural);
  }

  resizeCanvas();
  initParticles();
  animateNeural();
  window.addEventListener('resize', () => { resizeCanvas(); initParticles(); }, { passive: true });


  /* ─── 3. BRAINWAVE CANVAS ───────────────── */
  const bwCanvas = document.getElementById('brainwave-canvas');
  if (bwCanvas) {
    const bwCtx = bwCanvas.getContext('2d');
    let bwW, bwH, bwT = 0;

    function resizeBW() {
      bwW = bwCanvas.width  = bwCanvas.offsetWidth;
      bwH = bwCanvas.height = bwCanvas.offsetHeight;
    }

    function drawBrainwave() {
      bwCtx.clearRect(0, 0, bwW, bwH);
      const waves = [
        { amp: 18, freq: 0.018, speed: 0.015, color: '#06b6d4', alpha: 0.6 },
        { amp: 10, freq: 0.032, speed: 0.025, color: '#8b5cf6', alpha: 0.4 },
        { amp: 6,  freq: 0.055, speed: 0.040, color: '#10b981', alpha: 0.3 },
      ];
      waves.forEach(wave => {
        bwCtx.beginPath();
        for (let x = 0; x <= bwW; x++) {
          const y = bwH / 2 + Math.sin((x * wave.freq) + bwT * wave.speed * 80) * wave.amp
                             + Math.sin((x * wave.freq * 1.7) + bwT * wave.speed * 50) * (wave.amp * 0.4);
          x === 0 ? bwCtx.moveTo(x, y) : bwCtx.lineTo(x, y);
        }
        bwCtx.strokeStyle = wave.color;
        bwCtx.globalAlpha = wave.alpha;
        bwCtx.lineWidth   = 1.5;
        bwCtx.stroke();
      });
      bwCtx.globalAlpha = 1;
      bwT++;
      requestAnimationFrame(drawBrainwave);
    }

    resizeBW();
    drawBrainwave();
    window.addEventListener('resize', resizeBW, { passive: true });
  }


  /* ─── 4. BUY SECTION FLOATING PARTICLES ── */
  const buyParticles = document.getElementById('buy-particles');
  if (buyParticles) {
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      p.style.cssText = `
        position:absolute;
        width:${Math.random()*4+2}px;
        height:${Math.random()*4+2}px;
        border-radius:50%;
        background:${Math.random() > 0.5 ? '#06b6d4' : '#8b5cf6'};
        left:${Math.random()*100}%;
        top:${Math.random()*100}%;
        opacity:${Math.random()*0.4+0.1};
        animation: float-particle ${Math.random()*8+6}s ease-in-out ${Math.random()*4}s infinite alternate;
      `;
      buyParticles.appendChild(p);
    }
    // inject keyframe
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float-particle {
        from { transform: translate(0,0) scale(1); }
        to   { transform: translate(${Math.random()*60-30}px, ${Math.random()*-60-20}px) scale(1.3); }
      }
    `;
    document.head.appendChild(style);
  }


  /* ─── 5. SCROLL REVEAL ──────────────────── */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-fade, ' +
    '.reveal-card, .reveal-stat, .reveal-timeline, .reveal-milestone'
  ).forEach(el => revealObs.observe(el));


  /* ─── 6. HERO COUNTER ANIMATION ────────── */
  function animateCounter(el, target, duration = 1800) {
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const heroObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('[data-target]').forEach(el => {
          animateCounter(el, parseInt(el.dataset.target, 10));
        });
        heroObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) heroObs.observe(heroStats);


  /* ─── 7. RING CHART ANIMATION ───────────── */
  function animateRings() {
    document.querySelectorAll('.ring-fill').forEach(ring => {
      const pct     = parseInt(ring.dataset.percent, 10);
      const total   = 2 * Math.PI * 40; // circumference for r=40
      const offset  = total * (1 - pct / 100);

      // Add gradient def to the SVG
      const svg = ring.closest('svg');
      if (!svg.querySelector('#ring-gradient')) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#06b6d4"/>
            <stop offset="100%" stop-color="#8b5cf6"/>
          </linearGradient>`;
        svg.prepend(defs);
      }

      setTimeout(() => {
        ring.style.strokeDashoffset = offset;
        ring.style.stroke = 'url(#ring-gradient)';
      }, 200);
    });
  }

  const scienceObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateRings();
        entry.target.querySelectorAll('.count-up').forEach(el => {
          animateCounter(el, parseInt(el.dataset.target, 10));
        });
        scienceObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const scienceSection = document.getElementById('science');
  if (scienceSection) scienceObs.observe(scienceSection);


  /* ─── 8. JOURNEY PROGRESS BAR ───────────── */
  const journeyFill = document.getElementById('journey-fill');
  if (journeyFill) {
    const journeyObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            journeyFill.style.width = '100%';
          }, 300);
          journeyObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    const journeySection = document.getElementById('journey');
    if (journeySection) journeyObs.observe(journeySection);
  }


  /* ─── 9. HERO STATS COUNTER ON LOAD ─────── */
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.querySelectorAll('.hero-stats .stat-num[data-target]').forEach(el => {
        animateCounter(el, parseInt(el.dataset.target, 10));
      });
    }, 1200);
  });


  /* ─── 10. SMOOTH SCROLL FOR NAV LINKS ───── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 72; // nav height
        const top    = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ─── 11. PARALLAX HERO GLOWS ───────────── */
  document.addEventListener('mousemove', (e) => {
    const xPct = (e.clientX / window.innerWidth  - 0.5) * 20;
    const yPct = (e.clientY / window.innerHeight - 0.5) * 20;
    const g1   = document.querySelector('.glow-1');
    const g2   = document.querySelector('.glow-2');
    if (g1) g1.style.transform = `translate(${xPct * 0.8}px, ${yPct * 0.8}px)`;
    if (g2) g2.style.transform = `translate(${-xPct * 0.6}px, ${-yPct * 0.6}px)`;
  }, { passive: true });


  /* ─── 12. MILESTONE ACTIVATE ON SCROLL ──── */
  const milestoneObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const milestones = document.querySelectorAll('.journey-milestone');
        milestones.forEach((m, i) => {
          setTimeout(() => {
            m.querySelector('.milestone-dot').style.background    = '#06b6d4';
            m.querySelector('.milestone-dot').style.borderColor   = '#06b6d4';
            m.querySelector('.milestone-dot').style.boxShadow     = '0 0 16px #06b6d4';
            m.querySelector('.milestone-pulse').style.borderColor = 'rgba(6,182,212,0.3)';
          }, i * 400);
        });
        milestoneObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const journeySection2 = document.getElementById('journey');
  if (journeySection2) milestoneObs.observe(journeySection2);


  /* ─── 13. INGREDIENT CARD TILT ──────────── */
  document.querySelectorAll('.ingredient-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
      card.style.transition = 'transform 0.1s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s cubic-bezier(0.4,0,0.2,1)';
    });
  });


  /* ─── 14. TYPING EFFECT FOR HERO TITLE ──── */
  // subtle text glow pulse on hero title
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    const gradientSpan = heroTitle.querySelector('.gradient-text');
    if (gradientSpan) {
      let glowing = false;
      setInterval(() => {
        glowing = !glowing;
        gradientSpan.style.filter = glowing
          ? 'drop-shadow(0 0 20px rgba(6,182,212,0.5))'
          : 'none';
      }, 2500);
    }
  }


  /* ─── 15. CURSOR TRAIL (subtle) ─────────── */
  const trail = [];
  const TRAIL_LEN = 8;

  for (let i = 0; i < TRAIL_LEN; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position:fixed;
      pointer-events:none;
      border-radius:50%;
      z-index:9999;
      mix-blend-mode:screen;
      transition: opacity 0.3s;
      background: radial-gradient(circle, rgba(6,182,212,0.6), transparent);
    `;
    document.body.appendChild(dot);
    trail.push({ el: dot, x: 0, y: 0 });
  }

  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  (function animateTrail() {
    let lx = mx, ly = my;
    trail.forEach((dot, i) => {
      const size = (TRAIL_LEN - i) * 2.5;
      dot.x += (lx - dot.x) * (0.15 + i * 0.04);
      dot.y += (ly - dot.y) * (0.15 + i * 0.04);
      dot.el.style.cssText += `
        width:${size}px; height:${size}px;
        left:${dot.x - size/2}px; top:${dot.y - size/2}px;
        opacity:${(1 - i / TRAIL_LEN) * 0.18};
      `;
      lx = dot.x; ly = dot.y;
    });
    requestAnimationFrame(animateTrail);
  })();

})();
