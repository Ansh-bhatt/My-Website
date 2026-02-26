/* =============================================
   MY WEBSITE — main.js
   GSAP + Custom interactions + Scroll effects
   ============================================= */

(() => {
    'use strict';

    /* ── GSAP INIT ── */
    gsap.registerPlugin(ScrollTrigger);

    /* ── LOADER ── */
    const loader = document.getElementById('loader');
    const loaderBar = document.getElementById('loader-bar');
    let progress = 0;

    // Spawn loader particles
    spawnLoaderParticles();

    const loadInterval = setInterval(() => {
        progress += Math.random() * 18 + 4;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadInterval);
            loaderBar.style.width = '100%';

            setTimeout(hideLoader, 600);
        }
        loaderBar.style.width = Math.min(progress, 95) + '%';
    }, 120);

    function hideLoader() {
        gsap.to(loader, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: () => {
                loader.style.display = 'none';
                document.body.classList.remove('loading');
                initHeroParticles();
            }
        });
    }

    document.body.classList.add('loading');

    /* ── CUSTOM CURSOR ── */
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });

    // Smoothly follow
    (function animateFollower() {
        followerX += (mouseX - followerX) * 0.12;
        followerY += (mouseY - followerY) * 0.12;
        follower.style.left = followerX + 'px';
        follower.style.top = followerY + 'px';
        requestAnimationFrame(animateFollower);
    })();

    // Hover state
    const hoverTargets = 'a, button, .showcase-card, .service-item, .gallery-item, .social-link, .nav-link';
    document.querySelectorAll(hoverTargets).forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hover');
            follower.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hover');
            follower.classList.remove('hover');
        });
    });

    /* ── NAVBAR SCROLL ── */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
        updateParallax();
    }, { passive: true });

    /* ── MOBILE HAMBURGER ── */
    const hamburger = document.getElementById('hamburger');
    hamburger.addEventListener('click', () => {
        document.body.classList.toggle('nav-open');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            document.body.classList.remove('nav-open');
        });
    });

    /* ── SMOOTH SCROLL ── */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ── SCROLL REVEAL ── */
    const reveals = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(el => revealObserver.observe(el));

    /* ── COUNTER ANIMATION ── */
    const counters = document.querySelectorAll('.stat-num');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));

    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10);
        const duration = 1800;
        const start = performance.now();
        const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            el.textContent = Math.floor(ease(progress) * target);
            if (progress < 1) requestAnimationFrame(update);
            else el.textContent = target;
        }
        requestAnimationFrame(update);
    }

    /* ── PARALLAX ── */
    const parallaxImgs = document.querySelectorAll('.parallax-img');

    function updateParallax() {
        const scrollY = window.scrollY;
        parallaxImgs.forEach(img => {
            const speed = parseFloat(img.dataset.speed) || 0.06;
            const rect = img.closest('.about-img-wrap').getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            const viewportCenter = window.innerHeight / 2;
            const offset = (centerY - viewportCenter) * speed;
            img.style.transform = `translateY(${offset}px) scale(1.08)`;
        });
    }

    /* ── HERO PARALLAX (device on scroll) ── */
    const heroDevice = document.getElementById('hero-device');
    if (heroDevice) {
        ScrollTrigger.create({
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            onUpdate: self => {
                const p = self.progress;
                gsap.set(heroDevice.parentElement, {
                    yPercent: p * 25,
                    opacity: 1 - p * 0.6
                });
            }
        });
    }

    /* ── HERO TITLE MOUSE PARALLAX ── */
    const heroTitle = document.getElementById('hero-title');
    document.addEventListener('mousemove', (e) => {
        if (!heroTitle) return;
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const dx = (e.clientX - cx) / cx;
        const dy = (e.clientY - cy) / cy;
        gsap.to(heroTitle, {
            x: dx * 8,
            y: dy * 4,
            duration: 1.2,
            ease: 'power2.out'
        });
    });

    /* ── GSAP SHOWCASE CARD TILT ── */
    document.querySelectorAll('.showcase-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const tiltX = ((y - cy) / cy) * 7;
            const tiltY = ((x - cx) / cx) * -7;
            gsap.to(card, {
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 800,
                duration: 0.4,
                ease: 'power2.out'
            });

            // Glow follows cursor
            const glow = card.querySelector('.card-glow');
            if (glow) {
                const px = (x / rect.width) * 100;
                const py = (y / rect.height) * 100;
                glow.style.background = `radial-gradient(ellipse at ${px}% ${py}%, rgba(192,24,26,0.2) 0%, transparent 60%)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power2.out' });
        });
    });

    /* ── GALLERY HOVER DEPTH ── */
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('mousemove', (e) => {
            const rect = item.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const tiltX = ((y - cy) / cy) * 5;
            const tiltY = ((x - cx) / cx) * -5;
            gsap.to(item, { rotateX: tiltX, rotateY: tiltY, transformPerspective: 600, duration: 0.5, ease: 'power2.out' });
        });
        item.addEventListener('mouseleave', () => {
            gsap.to(item, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power2.out' });
        });
    });

    /* ── GSAP SCROLL SECTION LINES ── */
    gsap.utils.toArray('.service-item').forEach((item, i) => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.7,
            delay: i * 0.08,
            ease: 'power3.out'
        });
    });

    /* ── CONTACT FORM ── */
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = document.getElementById('submit-btn');
            btn.innerHTML = '<span>Sending…</span>';
            btn.disabled = true;
            setTimeout(() => {
                btn.innerHTML = '<span>Message Sent ✓</span>';
                btn.style.background = '#1a7d3a';
                form.reset();
                setTimeout(() => {
                    btn.innerHTML = '<span>Send Message</span> <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m22 2-7 20-4-9-9-4 20-7z"/></svg>';
                    btn.style.background = '';
                    btn.disabled = false;
                }, 3000);
            }, 1400);
        });
    }

    /* ── PARTICLE HELPERS ── */
    function spawnLoaderParticles() {
        const container = document.getElementById('loader-particles');
        if (!container) return;
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 3 + 1;
            p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        top:${Math.random() * 100}%;
        opacity:${Math.random() * 0.5 + 0.1};
        animation: particleFloat ${4 + Math.random() * 6}s ease-in-out ${Math.random() * 4}s infinite alternate;
      `;
            container.appendChild(p);
        }

        // Inject particle animation keyframes
        if (!document.getElementById('particle-styles')) {
            const style = document.createElement('style');
            style.id = 'particle-styles';
            style.textContent = `
        @keyframes particleFloat {
          from { transform: translateY(0) translateX(0); opacity: 0.1; }
          to   { transform: translateY(-40px) translateX(${20}px); opacity: 0.6; }
        }
      `;
            document.head.appendChild(style);
        }
    }

    function initHeroParticles() {
        const container = document.getElementById('hero-particles');
        if (!container) return;
        for (let i = 0; i < 40; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 2.5 + 0.5;
            const duration = 8 + Math.random() * 14;
            const delay = Math.random() * 8;
            p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        top:${Math.random() * 100}%;
        opacity:${Math.random() * 0.4 + 0.05};
        animation: heroParticle ${duration}s ease-in-out ${delay}s infinite;
      `;
            container.appendChild(p);
        }

        if (!document.getElementById('hero-particle-styles')) {
            const style = document.createElement('style');
            style.id = 'hero-particle-styles';
            style.textContent = `
        @keyframes heroParticle {
          0%   { transform: translateY(0) translateX(0) scale(1); opacity: 0.05; }
          50%  { transform: translateY(-60px) translateX(30px) scale(1.2); opacity: 0.4; }
          100% { transform: translateY(-120px) translateX(-20px) scale(0.8); opacity: 0; }
        }
      `;
            document.head.appendChild(style);
        }
    }

    /* ── ORB MOUSE FOLLOW (subtle) ── */
    const orb1 = document.querySelector('.orb-1');
    let lastMX = 0, lastMY = 0;
    document.addEventListener('mousemove', (e) => {
        lastMX = e.clientX;
        lastMY = e.clientY;
    });

    (function animateOrb() {
        if (orb1) {
            const dx = (lastMX / window.innerWidth - 0.5) * 30;
            const dy = (lastMY / window.innerHeight - 0.5) * 20;
            gsap.to(orb1, { x: dx, y: dy, duration: 3, ease: 'power1.out', overwrite: 'auto' });
        }
        requestAnimationFrame(animateOrb);
    })();

    /* ── ACTIVE NAV LINK ── */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.style.color = '';
                    if (link.getAttribute('href') === '#' + id) {
                        link.style.color = 'var(--white)';
                    }
                });
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(s => sectionObserver.observe(s));

    /* ── GSAP SECTION CINEMATIC FADE ── */
    gsap.utils.toArray('.section').forEach(sec => {
        gsap.fromTo(sec, { opacity: 0.85 }, {
            opacity: 1,
            scrollTrigger: {
                trigger: sec,
                start: 'top 90%',
                end: 'top 40%',
                scrub: 1
            }
        });
    });

    /* ── FORM INPUT GLOW ── */
    document.querySelectorAll('.form-group input, .form-group textarea').forEach(input => {
        input.addEventListener('focus', () => {
            gsap.to(input, { boxShadow: '0 0 0 3px rgba(192,24,26,0.12)', duration: 0.3 });
        });
        input.addEventListener('blur', () => {
            gsap.to(input, { boxShadow: 'none', duration: 0.3 });
        });
    });

    console.log('%c⬛ MY WEBSITE', 'font-size:24px; font-weight:bold; color:#c0181a;');
    console.log('%cCrafted with passion. Built for excellence.', 'color:#888; font-size:13px;');

})();
