document.addEventListener('DOMContentLoaded', () => {
    // 0. Smooth Scrolling (Lenis) Integration
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 0.9, // Fast and snappy scrolling
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            touchMultiplier: 1.5,
        });

        // Synchronize with GSAP ScrollTrigger if loaded, otherwise fall back to native RAF
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            
            // Sync Lenis scroll limits with ScrollTrigger's height recalculations
            ScrollTrigger.addEventListener('refresh', () => lenis.resize());

            gsap.ticker.add((time) => {
                lenis.raf(time * 1000); // Convert seconds to milliseconds
            });

            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => {
                lenis.raf(time);
                requestAnimationFrame(raf);
            };
            requestAnimationFrame(raf);
        }
    }

    // 1. Theme Toggle Logic
    const themeBtn = document.getElementById('theme-btn');
    const currentTheme = localStorage.getItem('theme') || 'dark';
    
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const theme = document.documentElement.getAttribute('data-theme');
            const newTheme = theme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // 1b. Mobile Navigation Drawer Toggle Logic
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navNavigation = document.getElementById('nav-navigation');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileMenuBtn && navNavigation) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navNavigation.classList.toggle('is-open');
        });

        // Close mobile drawer when a navigation link is tapped
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuBtn.classList.remove('active');
                navNavigation.classList.remove('is-open');
            });
        });
    }

    // 2. Navbar Scrolling Logic
    const header = document.getElementById('main-header');
    const handleNavbarScroll = () => {
        if (!header) return;
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    // 3. Image Mouse Parallax Effect (Left Split Pane)
    const imagePane = document.getElementById('image-pane');
    const profileImg = document.getElementById('profile-img');
    
    if (imagePane && profileImg) {
        imagePane.addEventListener('mousemove', (e) => {
            if (window.scrollY > 20) return; // Disable hover parallax when scrolled past threshold to prevent transform conflicts
            const rect = imagePane.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Map coordinate to offset: center is (0,0), limits [-12px, 12px]
            const xOffset = ((x / rect.width) - 0.5) * -20;
            const yOffset = ((y / rect.height) - 0.5) * -20;
            
            profileImg.style.transform = `scale(1.08) translate(${xOffset}px, ${yOffset}px)`;
        });
        
        imagePane.addEventListener('mouseleave', () => {
            if (window.scrollY > 20) return;
            // Smoothly snap back to original state
            profileImg.style.transform = 'scale(1.02) translate(0, 0)';
        });
    }

    // 4. Touch/Hover Interactive Quote Splintering
    const quoteContainer = document.getElementById('interactive-quote');
    if (quoteContainer) {
        const text = quoteContainer.textContent.trim();
        quoteContainer.textContent = '';
        
        // Split text by space to isolate words
        const words = text.split(' ');
        
        words.forEach((wordText, wIndex) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'quote-word';
            
            // Split word by character to isolate letters
            const chars = wordText.split('');
            chars.forEach((charText) => {
                const charSpan = document.createElement('span');
                charSpan.className = 'quote-char';
                charSpan.textContent = charText;
                
                // Mouseenter trigger
                charSpan.addEventListener('mouseenter', () => {
                    triggerGlow(charSpan);
                });
                
                wordSpan.appendChild(charSpan);
            });
            
            quoteContainer.appendChild(wordSpan);
            
            // Add spacing between words
            if (wIndex < words.length - 1) {
                const spaceSpan = document.createElement('span');
                spaceSpan.innerHTML = '&nbsp;';
                quoteContainer.appendChild(spaceSpan);
            }
        });

        // Touch swipe trigger for mobile screens
        quoteContainer.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            
            if (element && element.classList.contains('quote-char')) {
                triggerGlow(element);
            }
        }, { passive: true });
    }

    function triggerGlow(element) {
        element.classList.add('hovered');
        setTimeout(() => {
            element.classList.remove('hovered');
        }, 850);
    }

    // 5. Ensure Autoplay Video works on all modern devices
    const heroMedia = document.getElementById('hero-media');
    if (heroMedia) {
        // Explicitly play video to bypass browser restriction policies if needed
        heroMedia.play().catch(error => {
            console.log("Autoplay was prevented, attempting manual trigger: ", error);
            // Setup a body click listener to activate video as fallback
            document.body.addEventListener('click', () => {
                heroMedia.play();
            }, { once: true });
        });
    }

    // 6. Manifesto Section Staggered Mask Reveal (Clean, Bold, Aesthetic)
    const manifestoText = document.getElementById('manifesto-text-reveal');
    if (manifestoText) {
        const text = manifestoText.textContent.trim();
        manifestoText.textContent = '';
        const words = text.split(/\s+/);
        
        words.forEach((wordText) => {
            // Create the overflow mask element
            const maskSpan = document.createElement('span');
            maskSpan.className = 'word-mask';
            
            // Create the inner text block that translates up
            const innerSpan = document.createElement('span');
            innerSpan.className = 'word-inner';
            innerSpan.textContent = wordText;
            
            maskSpan.appendChild(innerSpan);
            manifestoText.appendChild(maskSpan);
        });
        
        // Setup GSAP ScrollTrigger stagger linked to scroll movement (scrub)
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            const revealWords = manifestoText.querySelectorAll('.word-inner');
            
            gsap.to(revealWords, {
                scrollTrigger: {
                    trigger: '#manifesto-text-reveal',
                    start: 'top 85%', // Starts when text top enters the lower viewport
                    end: 'bottom 45%', // Completes when text bottom reaches upper viewport (relative to full text height)
                    scrub: 1.0,       // 1.0-second responsive lag for snappy scroll matching
                },
                y: '0%',
                rotation: 0,
                opacity: 1,
                stagger: 0.012,    // Cascades word start times across the full text height scroll
                ease: 'power1.out'
            });
        }
    }

    // 7. Projects Horizontal Scroll (GSAP + ScrollTrigger)
    const projectsSection = document.querySelector('.projects-section');
    const projectsTrack = document.getElementById('projects-horizontal-track');
    
    if (projectsSection && projectsTrack) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            // GSAP horizontal scroll tween
            gsap.to(projectsTrack, {
                x: () => -(projectsTrack.scrollWidth - window.innerWidth),
                ease: 'none',
                scrollTrigger: {
                    trigger: '.projects-section',
                    start: 'top top',
                    end: () => `+=${projectsTrack.scrollWidth - window.innerWidth}`,
                    scrub: 1.0, // smooth scrolling scrub
                    pin: true, // pin the section while scrolling horizontally
                    invalidateOnRefresh: true, // handles window resize recalculation
                }
            });
            
            // Staggered entrance animation for header elements (plays once)
            gsap.from('.projects-header-left > *, .projects-title', {
                scrollTrigger: {
                    trigger: '.projects-section',
                    start: 'top 80%',
                    toggleActions: 'play none none none'
                },
                y: 30,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: 'power3.out'
            });
            
            // Staggered entrance animation for project cards (plays once)
            gsap.from('.project-card', {
                scrollTrigger: {
                    trigger: '.projects-section',
                    start: 'top 75%',
                    toggleActions: 'play none none none'
                },
                y: 50,
                opacity: 0,
                duration: 1.0,
                stagger: 0.15,
                ease: 'power3.out',
                clearProps: 'all' // Clears GSAP inline styles after completion so CSS hovers continue working
            });
        }
    }

    // 8. Services Scroll Highlighting (GSAP + ScrollTrigger)
    const servicesSection = document.querySelector('.services-section');
    const serviceItems = document.querySelectorAll('.service-item');
    
    if (servicesSection && serviceItems.length > 0) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            // Create a single timeline linked to the scroll position of the pinned section
            const servicesTl = gsap.timeline({
                scrollTrigger: {
                    trigger: '.services-section',
                    start: 'top top',
                    end: () => `+=${window.innerHeight * 1.5}`, // Vertical scroll distance for pinning
                    scrub: 1.0, // Match Lenis smooth scroll
                    pin: true, // Pin the section natively
                    invalidateOnRefresh: true,
                }
            });
            
            // Sequentially highlight each service item
            serviceItems.forEach((item, index) => {
                // Phase 1: Activate item (light up and scale to 1.0)
                servicesTl.to(item, {
                    opacity: 1.0,
                    scale: 1.0,
                    duration: 0.5,
                    onStart: () => item.classList.add('is-active'),
                    onReverseComplete: () => item.classList.remove('is-active'),
                })
                // Phase 2: Hold active state
                .to({}, { duration: 0.8 })
                // Phase 3: Deactivate item (fade down, except for the last item)
                .to(item, {
                    opacity: 0.15,
                    scale: 0.97,
                    duration: 0.5,
                    onStart: () => {
                        if (index < serviceItems.length - 1) {
                            item.classList.remove('is-active');
                        }
                    },
                    onReverseComplete: () => {
                        if (index < serviceItems.length - 1) {
                            item.classList.add('is-active');
                        }
                    }
                });
            });
        }
    }

    // 9. Quote Section Animations (GSAP + ScrollTrigger)
    const quoteSection = document.getElementById('quote-page');
    const quoteRevealText = document.getElementById('quote-reveal-text');
    
    if (quoteSection && quoteRevealText) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            // Tokenize text into separate word spans
            const words = quoteRevealText.textContent.trim().split(/\s+/);
            quoteRevealText.innerHTML = words.map(word => `<span class="quote-word">${word}</span>`).join(' ');
            
            const quoteWords = quoteSection.querySelectorAll('.quote-word');
            
            // Create GSAP timeline for pinning the section and revealing words
            const quoteTl = gsap.timeline({
                scrollTrigger: {
                    trigger: quoteSection,
                    start: 'top top',
                    end: () => `+=${window.innerHeight * 1.5}`, // Pinned scroll distance
                    scrub: 0.5, // Snappy scroll matching
                    pin: true, // Pins the section (keeps the left image stable)
                    invalidateOnRefresh: true
                }
            });
            
            // Sequentially light up each word to orange, then fade back to charcoal
            quoteWords.forEach((word) => {
                quoteTl.to(word, {
                    opacity: 1.0,
                    color: '#ff5800',
                    duration: 0.35
                })
                .to(word, {
                    color: '#12131a',
                    duration: 0.35
                });
            });
        }
    }

    // 10. Tech Stack Section Animations (GSAP + ScrollTrigger)
    const techSection = document.getElementById('tech');
    const techRow1 = document.getElementById('tech-row-1');
    const techRow2 = document.getElementById('tech-row-2');
    const techWords = document.querySelectorAll('.tech-word');
    
    if (techSection && techRow1 && techRow2) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            // Create timeline for pinning the section and moving rows in opposite directions
            const techTl = gsap.timeline({
                scrollTrigger: {
                    trigger: techSection,
                    start: 'top top',
                    end: () => `+=${window.innerHeight * 1.0}`, // Pinned scroll track height
                    scrub: 1.0, // Smooth scrolling match
                    pin: true, // Keep tech stack in position
                    invalidateOnRefresh: true
                }
            });
            
            // Row 1 slides left
            techTl.to(techRow1, {
                x: () => -(techRow1.scrollWidth - techRow1.parentElement.offsetWidth) * 0.5,
                ease: 'none'
            }, 0);
            
            // Row 2 starts offset to the left and slides right
            techTl.fromTo(techRow2, 
                { x: () => -(techRow2.scrollWidth - techRow2.parentElement.offsetWidth) * 0.5 },
                { x: 0, ease: 'none' }, 
                0
            );
        }
    }

    // 10b. High-speed Text Scramble / Decrypt Animation on Hover
    if (techWords.length > 0) {
        techWords.forEach(word => {
            const originalText = word.getAttribute('data-word');
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            
            word.addEventListener('mouseenter', () => {
                let iterations = 0;
                
                if (word.scrambleInterval) {
                    clearInterval(word.scrambleInterval);
                }
                
                word.scrambleInterval = setInterval(() => {
                    word.textContent = originalText
                        .split('')
                        .map((char, index) => {
                            if (index < iterations) {
                                return originalText[index];
                            }
                            return chars[Math.floor(Math.random() * chars.length)];
                        })
                        .join('');
                    
                    if (iterations >= originalText.length) {
                        clearInterval(word.scrambleInterval);
                        word.textContent = originalText;
                    }
                    
                    iterations += 1/2; // High speed resolution (resolves in ~150ms)
                }, 25);
            });
            
            word.addEventListener('mouseleave', () => {
                if (word.scrambleInterval) {
                    clearInterval(word.scrambleInterval);
                }
                word.textContent = originalText;
            });
        });
    }

    // 11. Certifications Section Animations (GSAP + ScrollTrigger)
    const certSection = document.getElementById('certifications');
    const certItems = document.querySelectorAll('.cert-item');
    
    if (certSection && certItems.length > 0) {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            
            // Staggered fade and slide-up of cert items
            gsap.from(certItems, {
                scrollTrigger: {
                    trigger: certSection,
                    start: 'top 90%', // Triggers reliably when section comes into viewport
                    toggleActions: 'play none none none'
                },
                y: 30,
                opacity: 0,
                duration: 0.8,
                stagger: 0.15,
                ease: 'power3.out',
                clearProps: 'opacity,transform' // Ensures items are always fully visible regardless of nav clicks or scroll triggers
            });
        }
    }

    // 12. Matter.js Physics Gravity Playground
    const physicsContainer = document.getElementById('physics-container');
    if (physicsContainer && typeof Matter !== 'undefined') {
        const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;
        
        // Create engine with standard gravity
        const engine = Engine.create({
            gravity: { y: 0.8 }
        });
        
        const containerWidth = physicsContainer.clientWidth;
        const containerHeight = physicsContainer.clientHeight;
        
        // Create renderer
        const render = Render.create({
            element: physicsContainer,
            engine: engine,
            options: {
                width: containerWidth,
                height: containerHeight,
                wireframes: false,
                background: 'transparent',
                pixelRatio: Math.min(window.devicePixelRatio, 2)
            }
        });
        
        Render.run(render);
        
        // Create runner
        const runner = Runner.create();
        Runner.run(runner, engine);
        
        // Add static boundaries (ground, left wall, right wall)
        const wallThickness = 60;
        const wallOptions = { isStatic: true, render: { visible: false } };
        const ground = Bodies.rectangle(containerWidth / 2, containerHeight + wallThickness / 2, containerWidth * 2, wallThickness, wallOptions);
        const leftWall = Bodies.rectangle(-wallThickness / 2, containerHeight / 2, wallThickness, containerHeight * 2, wallOptions);
        const rightWall = Bodies.rectangle(containerWidth + wallThickness / 2, containerHeight / 2, wallThickness, containerHeight * 2, wallOptions);
        
        Composite.add(engine.world, [ground, leftWall, rightWall]);
        
        // Interactive Skill Pills
        const words = [
            'Creative', 'Python', 'Java', 'HTML5', 'CSS3', 
            'React', 'Node.js', 'Angular', 'Vercel', 'GSAP', 
            'Lenis', 'C++', 'Framer', 'Railway', 'Interactive',
            'Experiences', 'Code', 'Design', 'Data Science', 'Security'
        ];
        
        // Sleek, brand-harmonic colors matching our design tokens
        const colors = ['#ff5800', '#00f2fe', '#9d4edd', '#ff9f1c', '#4ecdc4', '#ff6b6b'];
        const bodies = [];
        
        words.forEach((word, index) => {
            // Estimate body size based on text length
            const width = word.length * 9 + 34;
            const height = 38;
            
            // Random horizontal spawn, staggered vertical spawn
            const x = Math.random() * (containerWidth - 160) + 80;
            const y = -50 - (index * 45);
            
            const theme = document.documentElement.getAttribute('data-theme');
            const isDark = theme !== 'light';
            const bodyColor = colors[index % colors.length];
            
            const body = Bodies.rectangle(x, y, width, height, {
                restitution: 0.55, // Natural bounce
                friction: 0.08,
                frictionAir: 0.015,
                chamfer: { radius: 18 }, // Perfectly rounded pill corners
                render: {
                    fillStyle: bodyColor,
                    strokeStyle: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                    lineWidth: 1
                }
            });
            
            body.labelText = word;
            body.textColor = '#ffffff'; // High-contrast white text
            bodies.push(body);
        });
        
        Composite.add(engine.world, bodies);
        
        // Add mouse constraint to allow dragging and tossing
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: {
                stiffness: 0.15,
                render: { visible: false }
            }
        });
        
        Composite.add(engine.world, mouseConstraint);
        
        // Synchronize mouse with rendering
        render.mouse = mouse;
        
        // Custom draw event to render text labels over the physics shapes
        Events.on(render, 'afterRender', () => {
            const context = render.context;
            context.font = '800 13px "Space Grotesk", sans-serif';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            
            bodies.forEach(body => {
                context.save();
                context.translate(body.position.x, body.position.y);
                context.rotate(body.angle);
                context.fillStyle = body.textColor;
                context.fillText(body.labelText, 0, 0);
                context.restore();
            });
        });
        
        // Handle window resizing
        window.addEventListener('resize', () => {
            const newWidth = physicsContainer.clientWidth;
            const newHeight = physicsContainer.clientHeight;
            
            render.canvas.width = newWidth;
            render.canvas.height = newHeight;
            render.options.width = newWidth;
            render.options.height = newHeight;
            
            // Reposition boundaries
            Matter.Body.setPosition(ground, { x: newWidth / 2, y: newHeight + wallThickness / 2 });
            Matter.Body.setPosition(rightWall, { x: newWidth + wallThickness / 2, y: newHeight / 2 });
        });
    }

    // 13. Interactive Contact Form Logic
    const servicePills = document.querySelectorAll('.service-pill');
    const sendMailBtn = document.getElementById('send-mail-btn');
    const clientEmailInput = document.getElementById('client-email');
    
    // Toggle selected state for service pills
    servicePills.forEach(pill => {
        pill.addEventListener('click', () => {
            pill.classList.toggle('selected');
        });
    });
    
    // Send email with pre-filled details on button click
    if (sendMailBtn && clientEmailInput) {
        sendMailBtn.addEventListener('click', () => {
            const emailVal = clientEmailInput.value.trim();
            
            // Basic email validation
            if (!emailVal || !emailVal.includes('@')) {
                clientEmailInput.focus();
                clientEmailInput.style.borderColor = '#ff3333';
                setTimeout(() => {
                    clientEmailInput.style.borderColor = '';
                }, 1500);
                return;
            }
            
            // Gather selected services
            const selectedPills = document.querySelectorAll('.service-pill.selected');
            const selectedServices = Array.from(selectedPills)
                .map(pill => pill.getAttribute('data-service'))
                .join(', ');
                
            const recipient = 'builtuntilyoubreak@gmail.com';
            const subject = encodeURIComponent('Project Inquiry from ' + emailVal);
            
            const bodyMessage = `Hello Arda,\n\nI would like to discuss a project with you.\n\n` +
                `Client Email: ${emailVal}\n` +
                `Selected Services: ${selectedServices || 'None selected'}\n\n` +
                `Best regards,`;
                
            const body = encodeURIComponent(bodyMessage);
            
            // Open user's local mail client with pre-filled details
            window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
        });
    }

    // 14. Word-by-Word Text Reveal and Vanish Loop
    const revealTextElement = document.getElementById('word-reveal-text');
    if (revealTextElement && typeof gsap !== 'undefined') {
        const sentences = [
            "MAKE A WEBSITE PEOPLE CAN'T RESIST TO WAIT ON",
            "LET'S CODE DESIGN AND CREATE EXTRAORDINARY EXPERIENCES",
            "BUILT UNTIL YOU BREAK WITH SLEEK CREATIVE CODE"
        ];
        
        let currentIndex = 0;
        
        function animateNextSentence() {
            const sentence = sentences[currentIndex];
            const words = sentence.split(' ');
            
            // Clear previous content and wrap each word in a span
            revealTextElement.innerHTML = '';
            words.forEach(word => {
                const span = document.createElement('span');
                span.textContent = word;
                revealTextElement.appendChild(span);
            });
            
            const spans = revealTextElement.querySelectorAll('span');
            
            // Create GSAP Timeline for the reveal, hold, and vanish sequence
            const tl = gsap.timeline({
                onComplete: () => {
                    // Move to next sentence and loop
                    currentIndex = (currentIndex + 1) % sentences.length;
                    animateNextSentence();
                }
            });
            
            // 1. Reveal word-by-word
            tl.to(spans, {
                opacity: 1,
                y: 0,
                duration: 0.38,
                stagger: 0.12,
                ease: 'power2.out'
            });
            
            // 2. Stay on for 1 second
            tl.to({}, { duration: 1.0 }); // Empty tween for 1s pause
            
            // 3. Vanish word-by-word
            tl.to(spans, {
                opacity: 0,
                y: -22,
                duration: 0.25,
                stagger: 0.08,
                ease: 'power2.in'
            });
        }
        
        // Start the loop
        animateNextSentence();
    }

    // 15. Live Footer Clock
    const footerClock = document.getElementById('footer-clock');
    if (footerClock) {
        function updateFooterClock() {
            const now = new Date();
            // Format: HH:MM:SS AM/PM
            let hours = now.getHours();
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12; // The hour '0' should be '12'
            const formattedHours = String(hours).padStart(2, '0');
            
            footerClock.textContent = `${formattedHours}:${minutes}:${seconds} ${ampm}`;
        }
        setInterval(updateFooterClock, 1000);
        updateFooterClock(); // Initial run
    }

    // 16. Custom Cursor (Clean Dot + Trailing Ring)
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    
    if (cursorDot && cursorRing && typeof gsap !== 'undefined') {
        // GSAP quickTo for silky-smooth following
        const dotX = gsap.quickTo(cursorDot, "x", { duration: 0.05, ease: "none" });
        const dotY = gsap.quickTo(cursorDot, "y", { duration: 0.05, ease: "none" });
        const ringX = gsap.quickTo(cursorRing, "x", { duration: 0.35, ease: "power3.out" });
        const ringY = gsap.quickTo(cursorRing, "y", { duration: 0.35, ease: "power3.out" });
        
        window.addEventListener('mousemove', (e) => {
            dotX(e.clientX - 4);   // offset by half width (8/2)
            dotY(e.clientY - 4);
            ringX(e.clientX - 20); // offset by half width (40/2)
            ringY(e.clientY - 20);
        });
        
        // Toggle hover state on interactive elements
        const interactiveSelector = 'a, button, input, textarea, select, .service-pill, .quote-char, .project-card, .footer-link, .theme-toggle';
        
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(interactiveSelector)) {
                document.body.classList.add('cursor-hover');
            } else {
                document.body.classList.remove('cursor-hover');
            }
        });
        
        // Hide when leaving the window
        document.addEventListener('mouseleave', () => {
            cursorDot.style.opacity = '0';
            cursorRing.style.opacity = '0';
        });
        document.addEventListener('mouseenter', () => {
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
        });
    }

    // Scroll event setup (navbar check only)
    if (lenis) {
        lenis.on('scroll', handleNavbarScroll);
    } else {
        window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    }
    
    // Refresh ScrollTrigger to ensure all positions are calculated correctly
    if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
    }

    // Refresh again after full window load (images & fonts loaded)
    window.addEventListener('load', () => {
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
    });
    
    // Initial run
    handleNavbarScroll();
});
