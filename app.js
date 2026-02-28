// =====================================================
//  IMPACT Conference — Main App Script
// =====================================================

import { submitRegistration, fetchData } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', async () => {

    // --- Preloader Logic ---
    const preloader = document.getElementById('preloader');
    const hidePreloader = () => {
        if (!preloader || preloader.classList.contains('fade-out')) return;
        preloader.classList.add('fade-out');
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    };

    // Create a promise for a minimum display time (e.g., 1.5s)
    const minDisplayPromise = new Promise(resolve => setTimeout(resolve, 1500));

    // --- 0. Initialize Dynamic Content ---
    // Make sure it returns a promise
    const dataLoadedPromise = loadDynamicContent();

    // Wait for BOTH the minimum time AND the data to be ready
    Promise.all([minDisplayPromise, dataLoadedPromise]).then(() => {
        hidePreloader();
    }).catch(err => {
        console.error("Error loading data:", err);
        hidePreloader();
    });

    // Fallback
    setTimeout(hidePreloader, 6000);

    // --- 1. Particles.js Initialization ---
    if (typeof particlesJS !== 'undefined') {
        particlesJS("particles-js", {
            "particles": {
                "number": { "value": 120, "density": { "enable": true, "value_area": 800 } },
                "color": { "value": ["#2b308b", "#633991", "#00aeef"] },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.6, "random": true },
                "size": { "value": 4, "random": true },
                "line_linked": {
                    "enable": true,
                    "distance": 160,
                    "color": "#633991",
                    "opacity": 0.35,
                    "width": 1.5
                },
                "move": {
                    "enable": true,
                    "speed": 1.5,
                    "direction": "none",
                    "random": true,
                    "out_mode": "out"
                }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": {
                    "onhover": { "enable": true, "mode": "grab" },
                    "onclick": { "enable": true, "mode": "push" },
                    "resize": true
                },
                "modes": {
                    "grab": { "distance": 180, "line_linked": { "opacity": 0.8 } }
                }
            },
            "retina_detect": true
        });
    }

    // --- 1.5 Theme Toggle Switch ---
    const themeSwitches = document.querySelectorAll('.theme-toggle-switch');

    // Check for saved theme preference or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Default is light. If user chose dark, or no choice but system is dark
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    themeSwitches.forEach(toggleSwitch => {
        toggleSwitch.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            let newTheme = 'light';

            if (currentTheme === 'dark') {
                newTheme = 'light';
                document.documentElement.removeAttribute('data-theme');
            } else {
                newTheme = 'dark';
                document.documentElement.setAttribute('data-theme', 'dark');
            }

            localStorage.setItem('theme', newTheme);
        });
    });

    // --- 2. Navbar Scroll Effect & Mobile Menu ---
    const navbar = document.getElementById('navbar');
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinksList = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });

    // --- 2.5 Scroll to Top Button ---
    const scrollTopBtn = document.querySelector('.scroll-top-btn');

    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });

        scrollTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    if (mobileToggle && navLinksList) {
        mobileToggle.addEventListener('click', () => {
            navLinksList.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });
    }

    if (navLinksList && navLinks) {
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navLinksList.classList.remove('active');
                if (mobileToggle) {
                    const icon = mobileToggle.querySelector('i');
                    if (icon) {
                        icon.classList.add('fa-bars');
                        icon.classList.remove('fa-times');
                    }
                }
            });
        });
    }

    // --- 3. Scroll Reveal Animations ---
    const animatedElements = document.querySelectorAll('[data-animation]');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.getAttribute('data-delay');
                if (delay) {
                    setTimeout(() => {
                        entry.target.classList.add('is-visible');
                    }, parseInt(delay));
                } else {
                    entry.target.classList.add('is-visible');
                }
                // Optional: Stop observing once animated
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => observer.observe(el));

    // --- 4. Animated Counters ---
    const numElements = document.querySelectorAll('.stat-number');
    let hasAnimated = false;

    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimated) {
                hasAnimated = true;
                numElements.forEach(el => {
                    const target = parseInt(el.getAttribute('data-target'));
                    const duration = 2000; // 2 seconds
                    const step = target / (duration / 16); // 60fps
                    let current = 0;

                    const updateCount = () => {
                        current += step;
                        if (current < target) {
                            el.innerText = Math.ceil(current);
                            requestAnimationFrame(updateCount);
                        } else {
                            el.innerText = target;
                        }
                    };
                    updateCount();
                });
            }
        });
    }, observerOptions);

    if (document.querySelector('.stats-banner')) {
        countObserver.observe(document.querySelector('.stats-banner'));
    }

    // --- 5. Form Handling (Firebase) ---
    const regForm = document.getElementById('registrationForm');

    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // UI elements
            const submitBtn = regForm.querySelector('.submit-btn');
            const btnText = submitBtn.querySelector('.btn-text');
            const loader = submitBtn.querySelector('.loader');
            const messageEl = document.getElementById('formMessage');

            // Set loading state
            btnText.classList.add('hidden');
            loader.classList.remove('hidden');
            submitBtn.disabled = true;
            messageEl.classList.add('hidden');
            messageEl.className = 'form-message hidden';

            // Gather data
            const formData = {
                fullName: regForm.fullName.value,
                email: regForm.email.value,
                phone: regForm.phone.value,
                profession: regForm.profession.value,
                organization: regForm.organization.value,
            };

            // Submit to Firebase
            const result = await submitRegistration(formData);

            // Reset UI state
            btnText.classList.remove('hidden');
            loader.classList.add('hidden');
            submitBtn.disabled = false;

            // Show message
            messageEl.classList.remove('hidden');
            if (result.success) {
                messageEl.textContent = 'تم تسجيلك بنجاح! سنتواصل معك قريباً.';
                messageEl.classList.add('success');
                regForm.reset();
            } else {
                messageEl.textContent = 'حدث خطأ أثناء التسجيل. يرجى المحاولة لاحقاً.';
                messageEl.classList.add('error');
                console.error(result.error);
            }
        });
    }

    /**
     * Load & Render Dynamic Content
     */
    async function loadDynamicContent() {
        await Promise.all([
            renderSpeakers(),
            renderAttendees(),
            renderLeadership(),
            renderSchedule()
        ]);
    }

    async function renderSpeakers() {
        const container = document.getElementById('speakersContainer');
        if (!container) return;

        const speakers = await fetchData('speakers');
        if (speakers.length > 0) {
            container.innerHTML = speakers.map((s, idx) => `
                <div class="speaker-card" data-animation="fade-up" data-delay="${(idx + 1) * 100}">
                    <div class="speaker-img">
                        ${s.imageUrl ? `<img src="${s.imageUrl}" alt="${s.name}" style="width: 100%; height: 100%; object-fit: cover;">` : `<div class="img-placeholder"><i class="fas fa-user-md"></i></div>`}
                    </div>
                    <div class="speaker-info glass-card">
                        <h3>${s.name}</h3>
                        <p class="speaker-role">${s.role}</p>
                        <p class="speaker-org">${s.org || ''}</p>
                        <div class="speaker-social">
                            <a href="#"><i class="fab fa-linkedin-in"></i></a>
                            <a href="#"><i class="fab fa-twitter"></i></a>
                        </div>
                    </div>
                </div>
            `).join('');
            // Reinstate animations for new elements
            const newElements = container.querySelectorAll('[data-animation]');
            if (typeof observer !== 'undefined') newElements.forEach(el => observer.observe(el));
        }
    }

    async function renderAttendees() {
        const track = document.getElementById('attendeesTrack');
        const carouselContainer = document.querySelector('.attendees-carousel');
        if (!track || !carouselContainer) return;

        const attendees = await fetchData('attendees');
        if (attendees.length > 0) {
            // Duplicate items for infinite effect
            const list = [...attendees, ...attendees];
            track.innerHTML = list.map(a => `
                <div class="attendee-item">
                    <div class="attendee-img">
                        ${a.imageUrl ? `<img src="${a.imageUrl}" alt="${a.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : `<div class="img-placeholder"><i class="fas fa-user-tie"></i></div>`}
                    </div>
                    <h4>${a.name}</h4>
                    <p>${a.role}</p>
                </div>
            `).join('');

            // Initialize Drag to Scroll
            let isDown = false;
            let startX;
            let scrollLeft;

            carouselContainer.addEventListener('mousedown', (e) => {
                isDown = true;
                carouselContainer.classList.add('active');
                startX = e.pageX - carouselContainer.offsetLeft;
                scrollLeft = carouselContainer.scrollLeft;
                // Pause CSS animation if any (optional based on your CSS)
                track.style.animationPlayState = 'paused';
            });
            carouselContainer.addEventListener('mouseleave', () => {
                isDown = false;
                carouselContainer.classList.remove('active');
                track.style.animationPlayState = 'running';
            });
            carouselContainer.addEventListener('mouseup', () => {
                isDown = false;
                carouselContainer.classList.remove('active');
                track.style.animationPlayState = 'running';
            });
            carouselContainer.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                e.preventDefault();
                const x = e.pageX - carouselContainer.offsetLeft;
                const walk = (x - startX) * 2; // Scroll-fast multiplier
                carouselContainer.scrollLeft = scrollLeft - walk;
            });

            // Touch Events for Mobile Swiping
            carouselContainer.addEventListener('touchstart', (e) => {
                isDown = true;
                startX = e.touches[0].pageX - carouselContainer.offsetLeft;
                scrollLeft = carouselContainer.scrollLeft;
                track.style.animationPlayState = 'paused';
            }, { passive: true });

            carouselContainer.addEventListener('touchend', () => {
                isDown = false;
                track.style.animationPlayState = 'running';
            });

            carouselContainer.addEventListener('touchmove', (e) => {
                if (!isDown) return;
                const x = e.touches[0].pageX - carouselContainer.offsetLeft;
                const walk = (x - startX) * 2;
                carouselContainer.scrollLeft = scrollLeft - walk;
            }, { passive: true });
        }
    }

    async function renderLeadership() {
        const container = document.getElementById('leadershipContainer');
        if (!container) return;

        const leadership = await fetchData('leadership');
        if (leadership.length > 0) {
            container.innerHTML = leadership.map((l, idx) => `
                <div class="patron-card" data-animation="fade-up" data-delay="${(idx + 1) * 100}">
                    <div class="patron-glass">
                        <div class="patron-img">
                            ${l.imageUrl ? `<img src="${l.imageUrl}" alt="${l.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : `<div class="img-placeholder"><i class="fas fa-user-tie"></i></div>`}
                        </div>
                        <h3>${l.role}</h3>
                        <p class="patron-name">${l.name}</p>
                    </div>
                </div>
            `).join('');
            // Reinstate animations
            const newElements = container.querySelectorAll('[data-animation]');
            if (typeof observer !== 'undefined') newElements.forEach(el => observer.observe(el));
        }
    }

    async function renderSchedule() {
        const scheduleContainer = document.querySelector('.schedule-timeline');
        // If not found or if it still has the static items, let's clear it and add loading inside
        if (!scheduleContainer) return;

        // Show loading state
        scheduleContainer.innerHTML = `
            <div class="loading-spinner" style="width: 100%; display: flex; justify-content: center; align-items: center; flex-direction: column; padding: 4rem 0;">
                <i class="fas fa-spinner fa-spin fa-2x"></i>
                <p style="margin-top: 1rem">جاري تحميل الجدول الزمني...</p>
            </div>
        `;

        // Fetch both collections
        const [scheduleData, rawDays] = await Promise.all([
            fetchData('schedule'),
            fetchData('scheduleDays')
        ]);

        if (scheduleData.length === 0) {
            scheduleContainer.innerHTML = '<div style="text-align: center; padding: 4rem;">لا توجد جلسات مجدولة حالياً.</div>';
            return;
        }

        // Sort days by order
        rawDays.sort((a, b) => (a.order || 0) - (b.order || 0));

        // Create a map for quick day lookup
        const daysDict = {};
        rawDays.forEach(d => {
            daysDict[d.id] = d;
        });

        // Client sort for schedule items
        scheduleData.sort((a, b) => parseInt(a.order || 0) - parseInt(b.order || 0));

        // Group by Day ID
        const daysMap = {};
        scheduleData.forEach(item => {
            const dayId = item.day || 'unknown';

            if (!daysMap[dayId]) {
                let dayTitle = daysDict[dayId] ? daysDict[dayId].name : 'يوم غير محدد';
                daysMap[dayId] = { title: dayTitle, id: dayId, order: daysDict[dayId] ? daysDict[dayId].order : 999, sessions: [] };
            }
            daysMap[dayId].sessions.push(item);
        });

        // Generate HTML
        let html = '';

        // Sort grouped days by their specific order property
        const sortedDays = Object.values(daysMap).sort((a, b) => a.order - b.order);

        sortedDays.forEach((dayGroup, dayIndex) => {
            // Add day header
            const marginTop = dayIndex > 0 ? 'style="margin-top: 4rem;"' : '';
            const headerBorderColor = dayIndex % 2 !== 0 ? 'style="border-color: var(--clr-primary);"' : '';

            html += `
                <div class="timeline-day" data-animation="fade-up" ${marginTop}>
                    <div class="day-header glass-card" ${headerBorderColor}>
                        <h3>${dayGroup.title}</h3>
                    </div>
                </div>
                <div class="timeline-container">
            `;

            // Note: Simplistic sort assuming chronological entry for exact times, otherwise customize sort here
            dayGroup.sessions.forEach((session, sessionIndex) => {
                const animation = sessionIndex % 2 === 0 ? 'fade-right' : 'fade-left';
                const styleMod = dayIndex % 2 !== 0 ? 'style="background: var(--clr-primary); box-shadow: 0 0 15px var(--clr-primary);"' : '';
                const timeColorMod = dayIndex % 2 !== 0 ? 'style="color: var(--clr-primary);"' : '';

                html += `
                    <div class="timeline-item" data-animation="${animation}">
                        <div class="timeline-dot" ${styleMod}></div>
                        <div class="timeline-content glass-card">
                            <span class="time" ${timeColorMod}><i class="far fa-clock"></i> ${session.time}</span>
                            <h4>${session.name}</h4>
                            <p>${session.desc || ''}</p>
                        </div>
                    </div>
                `;
            });

            html += `</div>`; // Close timeline-container
        });

        scheduleContainer.innerHTML = html;

        // initialize or resize canvas after we have data
        if (typeof window.initScheduleCanvas === 'function') {
            window.initScheduleCanvas();
        }

        // Reinstate observer for new timeline items
        const newElements = scheduleContainer.querySelectorAll('[data-animation]');
        if (typeof observer !== 'undefined') newElements.forEach(el => observer.observe(el));
    }
});
window.initScheduleCanvas = function () {
    const canvas = document.getElementById('scheduleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    function resize() {
        width = canvas.parentElement.offsetWidth;
        height = canvas.parentElement.offsetHeight;
        canvas.width = width;
        canvas.height = height;
    }

    window.addEventListener('resize', resize);

    // Wait briefly for layout to settle before initial resize
    setTimeout(() => {
        resize();
        createParticles();
        animate();
    }, 100);

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            // Slower, floating movement
            this.vx = (Math.random() * 0.3) - 0.15;
            this.vy = (Math.random() * 0.3) - 0.15;
            this.baseRadius = Math.random() * 2 + 0.5;
            this.radius = this.baseRadius;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges smoothly
            if (this.x < 0 || this.x > width) this.vx = -this.vx;
            if (this.y < 0 || this.y > height) this.vy = -this.vy;

            // Antigravity Mouse interaction
            if (mouse.x != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    // Push particles away (antigravity effect)
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.x -= forceDirectionX * force * 2;
                    this.y -= forceDirectionY * force * 2;
                    this.radius = this.baseRadius * 1.8; // Glow up
                } else {
                    this.radius = this.baseRadius;
                }
            } else {
                this.radius = this.baseRadius;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

            // Adaptive color based on theme - Make it glowy blue/purple for that Antigravity feel
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            ctx.fillStyle = isDark ? 'rgba(147, 197, 253, 0.7)' : 'rgba(43, 48, 139, 0.6)';

            // Add a soft glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = isDark ? 'rgba(147, 197, 253, 0.8)' : 'rgba(43, 48, 139, 0.5)';
            ctx.fill();

            ctx.shadowBlur = 0; // Reset for lines
        }
    }

    function createParticles() {
        particles = [];
        // Slightly higher density for better network effect
        const numParticles = Math.min(Math.floor((width * height) / 10000), 120);
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const lineColor = isDark ? 'rgba(147, 197, 253, ' : 'rgba(43, 48, 139, ';

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Draw connections between particles
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    const opacity = 1 - (distance / 120);
                    ctx.strokeStyle = `${lineColor}${opacity * 0.25})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            // Draw connection to mouse
            if (mouse.x != null) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    const opacity = 1 - (dist / 150);
                    ctx.strokeStyle = `${lineColor}${opacity * 0.4})`;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }

    // Ensure animation restarts if schedule items load dynamically and change section height
    const observer = new MutationObserver(() => {
        if (Math.abs(height - canvas.parentElement.offsetHeight) > 50) {
            resize();
        }
    });

    const timelineContainer = document.querySelector('.schedule-timeline');
    if (timelineContainer) {
        observer.observe(timelineContainer, { childList: true, subtree: true });
    }
}
