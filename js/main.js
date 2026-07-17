// ============================================================
//  main.js — Scroll Reveal + Auto-Populating Gallery Carousel
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    // ---- 0. BURGER MENU ----
    const burger = document.getElementById('burgerBtn');
    const navLinks = document.getElementById('navLinks');

    // Create overlay element
    const overlay = document.createElement('div');
    overlay.classList.add('nav-overlay');
    document.body.appendChild(overlay);

    function toggleMenu() {
        const isOpen = navLinks.classList.toggle('open');
        burger.classList.toggle('active');
        burger.setAttribute('aria-expanded', isOpen);
        overlay.classList.toggle('active');
        // Prevent body scroll when menu is open
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    function closeMenu() {
        navLinks.classList.remove('open');
        burger.classList.remove('active');
        burger.setAttribute('aria-expanded', 'false');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    burger.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', closeMenu);

    // Close menu when a nav link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });
    // ---- 1. SCROLL REVEAL ----
    const reveals = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => revealObserver.observe(el));


    // ---- 2. CAROUSEL — Auto-populate from images/gallery/ ----

    // ⚙️ CONFIGURATION — Change these to match your repo
    const GITHUB_USER = 'akshaymathur5';   // <-- Replace with your GitHub username
    const GITHUB_REPO = 'akshaymathur5.github.io'; // <-- Replace with your repo name
    const GALLERY_PATH = 'images/gallery';
    const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

    const track = document.getElementById('carouselTrack');
    const dotsContainer = document.getElementById('carouselDots');
    const counter = document.getElementById('carouselCounter');
    let currentIndex = 0;
    let totalSlides = 0;
    let autoPlayTimer;

    // Fetch gallery images from GitHub API
    async function loadGalleryImages() {
        try {
            const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${GALLERY_PATH}`;
            const response = await fetch(apiUrl);

            if (!response.ok) {
                console.warn('Gallery folder not found or empty. Showing placeholder.');
                initCarousel();
                return;
            }

            const files = await response.json();

            // Filter to image files only, sort alphabetically
            const images = files
                .filter(f => IMAGE_EXTENSIONS.some(ext => f.name.toLowerCase().endsWith(ext)))
                .sort((a, b) => a.name.localeCompare(b.name));

            if (images.length === 0) {
                console.warn('No images found in gallery folder.');
                initCarousel();
                return;
            }

            // Clear the placeholder slide
            track.innerHTML = '';

            // Build slides from discovered images
            images.forEach((img, index) => {
                // Generate caption from filename:
                //   "01_Conference_Presentation.jpg" → "Conference Presentation"
                const caption = img.name
                    .replace(/\.[^.]+$/, '')           // remove extension
                    .replace(/^\d+[_\-\s]*/, '')       // remove leading numbers
                    .replace(/[_\-]/g, ' ')            // underscores/hyphens → spaces
                    .replace(/\b\w/g, c => c.toUpperCase()); // title case

                const slide = document.createElement('div');
                slide.classList.add('carousel-slide');
                slide.innerHTML = `
                    <div class="slide-image">
                        <img src="${GALLERY_PATH}/${img.name}" alt="${caption}" loading="lazy">
                    </div>
                    <div class="slide-caption">
                        <div class="caption-number">${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}</div>
                        ${caption}
                    </div>
                `;
                track.appendChild(slide);
            });

            initCarousel();

        } catch (error) {
            console.error('Error loading gallery:', error);
            initCarousel();
        }
    }

    // Initialize carousel controls
    function initCarousel() {
        const slides = track.querySelectorAll('.carousel-slide');
        totalSlides = slides.length;

        // Build dots
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.classList.add('carousel-dot');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }

        updateCarousel();
        startAutoPlay();
    }

    function updateCarousel() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        // Update dots
        dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });

        // Update counter
        if (totalSlides > 0) {
            counter.textContent = `${currentIndex + 1} / ${totalSlides}`;
        }
    }

    // Exposed globally for onclick arrows in HTML
    window.moveSlide = function(direction) {
        currentIndex = (currentIndex + direction + totalSlides) % totalSlides;
        updateCarousel();
        resetAutoPlay();
    };

    function goToSlide(index) {
        currentIndex = index;
        updateCarousel();
        resetAutoPlay();
    }

    function startAutoPlay() {
        autoPlayTimer = setInterval(() => {
            currentIndex = (currentIndex + 1) % totalSlides;
            updateCarousel();
        }, 5000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        startAutoPlay();
    }

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') window.moveSlide(-1);
        if (e.key === 'ArrowRight') window.moveSlide(1);
    });

    // Touch/swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) {
            window.moveSlide(diff > 0 ? 1 : -1);
        }
    }, { passive: true });

    // 🚀 Load gallery images on page load
    loadGalleryImages();
});
