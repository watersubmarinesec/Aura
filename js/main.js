
/**
 * AURA — Luxury Documentation
 * Particle canvas · Lenis · GSAP · Custom Cursor
 * No GLSL — clean, fast, beautiful
 */
(function () {
    if (typeof window.module === 'undefined') { window.module = { exports: {} }; }
})();

(function () {
    'use strict';

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else { boot(); }

    function boot() {
        initParticles();
        initLenis();
        initCursor();
        initNav();
        initTheme();
        initCounters();
        initGSAP();
        initPageReveal();
    }

    /* ═══════════════════════════════════════════════════════════
       AMBIENT PARTICLE CANVAS
       Subtle floating gold dust — no GLSL, no Three.js
    ═══════════════════════════════════════════════════════════ */
    function initParticles() {
        var canvas = document.getElementById('webgl');
        if (!canvas) return;

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        var W, H, particles = [], mouse = { x: -999, y: -999 };
        var COUNT = 80;
        var GOLD = 'rgba(212,175,55,';

        function resize() {
            W = canvas.width  = window.innerWidth;
            H = canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize, { passive: true });

        document.addEventListener('mousemove', function (e) {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        }, { passive: true });

        /* Spawn particles */
        for (var i = 0; i < COUNT; i++) {
            particles.push({
                x:    Math.random() * window.innerWidth,
                y:    Math.random() * window.innerHeight,
                r:    0.6 + Math.random() * 1.4,
                vx:   (Math.random() - 0.5) * 0.18,
                vy:   (Math.random() - 0.5) * 0.18 - 0.04,
                a:    0.08 + Math.random() * 0.22,
                life: Math.random()
            });
        }

        function draw() {
            requestAnimationFrame(draw);
            ctx.clearRect(0, 0, W, H);

            var isDark = document.documentElement.getAttribute('data-theme') !== 'light';
            if (!isDark) {
                /* In light mode — very faint, barely visible */
                ctx.globalAlpha = 0.35;
            } else {
                ctx.globalAlpha = 1;
            }

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];

                /* Gentle mouse repulsion */
                var dx = p.x - mouse.x;
                var dy = p.y - mouse.y;
                var dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    var force = (120 - dist) / 120 * 0.012;
                    p.vx += (dx / dist) * force;
                    p.vy += (dy / dist) * force;
                }

                /* Dampen velocity */
                p.vx *= 0.995;
                p.vy *= 0.995;

                p.x += p.vx;
                p.y += p.vy;
                p.life += 0.003;

                /* Wrap edges */
                if (p.x < -10) p.x = W + 10;
                if (p.x > W + 10) p.x = -10;
                if (p.y < -10) p.y = H + 10;
                if (p.y > H + 10) p.y = -10;

                /* Pulse opacity */
                var alpha = p.a * (0.5 + 0.5 * Math.sin(p.life * 2.5));

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = GOLD + alpha + ')';
                ctx.fill();
            }

            ctx.globalAlpha = 1;
        }

        draw();
    }

    /* ═══════════════════════════════════════════════════════════ LENIS */
    function initLenis() {
        try {
            var L = window.Lenis; if (!L) return;
            var lenis = new L({
                duration: 1.4,
                easing: function (t) { return 1 - Math.pow(1 - t, 4); },
                smooth: true, smoothTouch: false
            });
            if (typeof gsap !== 'undefined') {
                gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
                gsap.ticker.lagSmoothing(0);
            } else {
                (function r(t) { lenis.raf(t); requestAnimationFrame(r); })(0);
            }
        } catch (e) {}
    }

    /* ═══════════════════════════════════════════════════════════ CURSOR */
    function initCursor() {
        var dot  = document.querySelector('.cursor');
        var ring = document.querySelector('.cursor-follower');
        if (!dot || !ring) return;
        var mx = 0, my = 0, rx = 0, ry = 0;
        document.addEventListener('mousemove', function (e) {
            mx = e.clientX; my = e.clientY;
            dot.style.transform = 'translate(' + (mx - 4) + 'px,' + (my - 4) + 'px)';
        });
        (function loop() {
            rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
            ring.style.transform = 'translate(' + (rx - 16) + 'px,' + (ry - 16) + 'px)';
            requestAnimationFrame(loop);
        })();
        document.querySelectorAll('a,button,.feature-card,.model-card,.endpoint,.pred-block,.db-table,.tech-item').forEach(function (el) {
            el.addEventListener('mouseenter', function () { dot.classList.add('is-hovering'); ring.classList.add('is-hovering'); });
            el.addEventListener('mouseleave', function () { dot.classList.remove('is-hovering'); ring.classList.remove('is-hovering'); });
        });
    }

    /* ═══════════════════════════════════════════════════════════ NAV */
    function initNav() {
        var nav = document.querySelector('.nav'); if (!nav) return;
        window.addEventListener('scroll', function () {
            nav.classList.toggle('scrolled', window.pageYOffset > 80);
        }, { passive: true });
        var toggle = document.getElementById('menuToggle');
        var menu   = document.getElementById('mobileMenu');
        if (toggle && menu) {
            toggle.addEventListener('click', function () {
                toggle.classList.toggle('active'); menu.classList.toggle('active');
                document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
            });
            document.querySelectorAll('.mobile-link').forEach(function (l) {
                l.addEventListener('click', function () {
                    toggle.classList.remove('active'); menu.classList.remove('active');
                    document.body.style.overflow = '';
                });
            });
        }
    }

    /* ═══════════════════════════════════════════════════════════ THEME */
    function initTheme() {
        var btn  = document.getElementById('themeToggle');
        var html = document.documentElement;
        if (!btn) return;
        var saved = localStorage.getItem('aura-theme') || 'dark';
        html.setAttribute('data-theme', saved); setIcon(saved);
        btn.addEventListener('click', function () {
            var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', next);
            localStorage.setItem('aura-theme', next); setIcon(next);
        });
        function setIcon(t) {
            var ic = btn.querySelector('.theme-icon');
            if (ic) ic.textContent = t === 'dark' ? '◐' : '◑';
        }
    }

    /* ═══════════════════════════════════════════════════════════ COUNTERS */
    function initCounters() {
        var els = document.querySelectorAll('.stat-number[data-count]'); if (!els.length) return;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting || entry.target._done) return;
                var target = parseFloat(entry.target.dataset.count);
                if (isNaN(target)) return;
                entry.target._done = true;
                var t0 = performance.now(), dur = 1800;
                (function tick(now) {
                    var p = Math.min((now - t0) / dur, 1);
                    entry.target.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
                    if (p < 1) requestAnimationFrame(tick);
                })(t0);
            });
        }, { threshold: 0.5 });
        els.forEach(function (el) { io.observe(el); });
    }

    /* ═══════════════════════════════════════════════════════════ GSAP */
    function initGSAP() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
        gsap.registerPlugin(ScrollTrigger);

        var cards = document.querySelectorAll('.feature-card');
        if (cards.length) {
            gsap.from(cards, {
                scrollTrigger: { trigger: '.features-grid', start: 'top 78%' },
                y: 60, opacity: 0, duration: 1.0, stagger: 0.09, ease: 'power3.out'
            });
        }
        document.querySelectorAll('.tech-item').forEach(function (el, i) {
            gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 82%' }, y: 50, opacity: 0, duration: 0.8, delay: i * 0.1, ease: 'power2.out' });
        });
        document.querySelectorAll('.model-section').forEach(function (el) {
            gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 80%' }, y: 40, opacity: 0, duration: 0.9, ease: 'power2.out' });
        });
        document.querySelectorAll('.pred-block,.api-group,.db-table').forEach(function (el, i) {
            gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 82%' }, y: 40, opacity: 0, duration: 0.8, delay: i * 0.04, ease: 'power2.out' });
        });
        document.querySelectorAll('.section-header').forEach(function (el) {
            gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 85%' }, y: 30, opacity: 0, duration: 0.9, ease: 'power2.out' });
        });
        var eps = document.querySelectorAll('.endpoint');
        if (eps.length) {
            gsap.from(eps, { scrollTrigger: { trigger: eps[0], start: 'top 85%' }, y: 30, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out' });
        }
    }

    /* ═══════════════════════════════════════════════════════════ PAGE REVEAL */
    function initPageReveal() {
        document.body.style.opacity = '0';
        window.addEventListener('load', function () {
            if (typeof gsap !== 'undefined') {
                gsap.to(document.body, { opacity: 1, duration: 0.8, ease: 'power2.out' });
            } else {
                document.body.style.transition = 'opacity 0.6s ease';
                document.body.style.opacity = '1';
            }
        });
        window.addEventListener('beforeunload', function () { document.body.style.opacity = '0'; });
    }

})();
