document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 2. Register GSAP Plugins
    gsap.registerPlugin(ScrollTrigger);

    // Update ScrollTrigger on Lenis scroll
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0, 0);

    // 3. Loader & Intro Setup
    const loader = document.querySelector('.loader');
    setTimeout(() => {
        gsap.to(loader, { 
            clipPath: 'inset(50% 50% 50% 50%)', 
            duration: 1.2, 
            ease: "power3.inOut",
            onComplete: () => loader.remove() 
        });
    }, 500);

    // 4. Navbar Notch & Logo Transition
    const navNotch = document.querySelector('nav .notch');
    const heroLogo = document.querySelector('.home-intro .logo');
    ScrollTrigger.create({
        trigger: '.home-intro',
        start: "top -115vh", // triggers when scrolled past 115vh
        onEnter: () => {
            gsap.to(navNotch, { opacity: 1, paddingTop: '1em', y: 0, duration: 0.5, ease: 'power2.out' });
            gsap.to(heroLogo, { opacity: 0, scale: 0.5, y: -200, duration: 0.75, ease: 'power2.inOut' });
        },
        onLeaveBack: () => {
            gsap.to(navNotch, { opacity: 0, paddingTop: '8.9em', y: -20, duration: 0.5, ease: 'power2.in' });
            gsap.to(heroLogo, { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: 'power2.inOut' });
        }
    });

    // Intro Title Reveal
    gsap.set('.home-intro .title .part', { filter: 'blur(10px)', opacity: 0 });
    gsap.to('.home-intro .title', { opacity: 1 }); // Just to make sure parent is visible
    
    gsap.to('.home-intro .title .part', {
        opacity: 1,
        filter: 'blur(0px)',
        ease: "power2.out",
        stagger: 0.1,
        scrollTrigger: {
            trigger: '.home-intro',
            start: "50% top",
            end: "65% top",
            scrub: true,
        }
    });
    
    gsap.to('.home-intro .title .part', {
        opacity: 0,
        filter: 'blur(10px)',
        ease: "power2.in",
        scrollTrigger: {
            trigger: '.home-intro',
            start: "65% top",
            end: "80% top",
            scrub: true,
        }
    });

    // Text Clip Reveal Utility moved to after Nav Notch
    const textRevealElements = document.querySelectorAll('.text-clip-reveal');
    textRevealElements.forEach(el => {
        const text = el.innerText;
        el.innerHTML = '';
        text.split(' ').forEach(word => {
            if (word.trim() === '') return;
            const wordDiv = document.createElement('div');
            wordDiv.className = 'word';
            wordDiv.innerHTML = `<span>${word}&nbsp;</span>`;
            el.appendChild(wordDiv);
        });

        gsap.to(el.querySelectorAll('.word span'), {
            y: "0%",
            opacity: 1,
            stagger: 0.05,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
                trigger: el,
                start: "top 80%",
            }
        });
    });

    // 6. Circles Animation
    const circleTL = gsap.timeline({
        scrollTrigger: {
            trigger: '.home-circles',
            start: "top top",
            end: "bottom bottom",
            scrub: true,
        }
    });

    // Initial state setup for circles
    gsap.set('.home-circles .circle.a', { xPercent: -150, scale: 0.5 });
    gsap.set('.home-circles .circle.c', { xPercent: 150, scale: 0.5 });
    gsap.set('.home-circles .circle.b', { scale: 0.8 });
    gsap.set('.home-circles .circle-inner', { clipPath: 'circle(0% at center)' });

    // Bring in A and C
    circleTL.to('.home-circles .circle.a', { xPercent: -105, scale: 1, ease: 'none' }, 0)
            .to('.home-circles .circle.c', { xPercent: 105, scale: 1, ease: 'none' }, 0)
            .to('.home-circles .circle.b', { scale: 1, ease: 'none' }, 0);

    // Hollow out effect (box-shadow inset drops to 0)
    circleTL.to('.home-circles .circle', { 
        boxShadow: "inset 0 0 0 1px var(--fg-1)", 
        ease: 'power1.inOut' 
    }, ">");

    // Reveal inner text
    circleTL.to('.home-circles .circle-inner', { 
        clipPath: 'circle(100% at center)', 
        opacity: 1,
        ease: 'power2.inOut' 
    }, "<");

    // Fade out everything at the end
    circleTL.to('.home-circles .circle.a', { xPercent: -150, opacity: 0 }, ">+0.5")
            .to('.home-circles .circle.c', { xPercent: 150, opacity: 0 }, "<")
            .to('.home-circles .circle.b', { scale: 1.5, opacity: 0 }, "<");

    // 7. Burst Sections
    const burstSections = document.querySelectorAll('.home-burst');
    burstSections.forEach((section, i) => {
        const zoom = section.querySelector('.zoom');
        const bgImage = section.querySelector('.bg-image');
        const info = section.querySelector('.info');
        const titleParts = section.querySelectorAll('.title .part');

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top bottom", // Starts when section enters from bottom
                end: "bottom top",   // Ends when section leaves top
                scrub: true,
            }
        });

        // Set initial states for title parts
        if(titleParts[0]) gsap.set(titleParts[0], { x: '-5em' });
        if(titleParts[1]) gsap.set(titleParts[1], { x: '5em' });
        if(titleParts[2]) gsap.set(titleParts[2], { y: '5em' });

        // The mask expands
        tl.to(zoom, { clipPath: 'circle(150% at center)', ease: 'none' }, 0);
        
        // Background scales down
        tl.to(bgImage, { scale: 1, ease: 'none' }, 0);

        // Info text comes in and unblurs
        tl.to(info, { opacity: 1, filter: 'blur(0px)', ease: 'power2.out' }, 0.1);

        // Title parts slide in
        tl.to(titleParts, { x: 0, y: 0, ease: 'power2.out' }, 0.15);
    });

    // 8. Carousel (Horizontal Scroll setup)
    const carouselWrapper = document.querySelector('.carousel-wrapper');
    const carouselContainer = document.querySelector('.carousel-container');
    
    if(carouselContainer) {
        gsap.to(carouselContainer, {
            x: () => -(carouselContainer.scrollWidth - window.innerWidth) + "px",
            ease: "none",
            scrollTrigger: {
                trigger: '.home-show-units',
                start: "top top",
                end: () => "+=" + (carouselContainer.scrollWidth - window.innerWidth),
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true,
            }
        });
    }

    // 9. Facilities Accordion
    const accordions = document.querySelectorAll('.accordion-card');
    accordions.forEach(acc => {
        acc.addEventListener('mouseenter', () => {
            accordions.forEach(a => a.classList.remove('active'));
            acc.classList.add('active');
        });
        // For mobile tap
        acc.addEventListener('click', () => {
            accordions.forEach(a => a.classList.remove('active'));
            acc.classList.add('active');
        });
    });

    // 10. Back to top
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            lenis.scrollTo(0, { duration: 1.5, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
        });
    }
});
