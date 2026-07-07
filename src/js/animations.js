// ========================================
// Animations Module
// ========================================

// Scroll reveal with IntersectionObserver
export function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children');

    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(el => observer.observe(el));
}

// 3D tilt effect on cards (enhanced transitions)
export function initTiltCards() {
    const cards = document.querySelectorAll('.tilt-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;

            card.style.transition = 'none';
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s ease';
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });
}

// Animated counters
export function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');

    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.counter);
                const suffix = el.dataset.suffix || '';
                const duration = 2000;
                const start = performance.now();

                function update(now) {
                    const elapsed = now - start;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.floor(eased * target);
                    el.textContent = current.toLocaleString() + suffix;

                    if (progress < 1) {
                        requestAnimationFrame(update);
                    }
                }

                requestAnimationFrame(update);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
}

// Create floating particles
export function initParticles(container) {
    if (!container) return;

    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const tx = (Math.random() - 0.5) * 200;
        const ty = -(Math.random() * 300 + 100);
        const size = Math.random() * 3 + 1;
        const duration = Math.random() * 6 + 4;
        const delay = Math.random() * 8;
        const hue = Math.random() > 0.5 ? '188' : '270'; // cyan or purple

        particle.style.cssText = `
      left: ${x}%;
      bottom: ${y}%;
      width: ${size}px;
      height: ${size}px;
      --tx: ${tx}px;
      --ty: ${ty}px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      background: hsl(${hue}, 100%, 60%);
      box-shadow: 0 0 ${size * 3}px hsl(${hue}, 100%, 60%);
    `;

        container.appendChild(particle);
    }
}

// Smooth parallax on scroll
export function initParallax() {
    const elements = document.querySelectorAll('[data-parallax]');

    if (!elements.length) return;

    function update() {
        const scrollY = window.scrollY;
        elements.forEach(el => {
            const speed = parseFloat(el.dataset.parallax) || 0.5;
            el.style.transform = `translateY(${scrollY * speed}px)`;
        });
    }

    window.addEventListener('scroll', update, { passive: true });
}

// Ambient glow mouse tracker
export function initAmbientGlow() {
    const glow = document.getElementById('ambient-glow');
    if (!glow) return;

    let rafPending = false;

    window.addEventListener('mousemove', (e) => {
        if (rafPending) return;
        rafPending = true;

        requestAnimationFrame(() => {
            glow.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`;
            rafPending = false;
        });
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
    });

    document.documentElement.addEventListener('mouseenter', () => {
        glow.style.opacity = '1';
    });
}

// Initialize all animations
export function initAllAnimations() {
    initScrollReveal();
    initTiltCards();
    initCounters();
    initParallax();
    initAmbientGlow();

    const particlesContainer = document.querySelector('.particles-container');
    if (particlesContainer) {
        initParticles(particlesContainer);
    }
}
