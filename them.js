
// Slider functionality - initialize all sliders on the page
function initSlider(sliderEl) {
    const sliderContainer = sliderEl.querySelector('.slider-container');
    if (!sliderContainer) return;

    const slides = Array.from(sliderContainer.querySelectorAll('.slide'));
    if (!slides.length) return;

    let current = 0;
    const total = slides.length;

    // create dots container
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'slider-dots';
    sliderEl.appendChild(dotsContainer);

    const dots = slides.map((_, i) => {
        const btn = document.createElement('button');
        btn.className = 'slider-dot';
        btn.setAttribute('aria-label', `Go to slide ${i+1}`);
        btn.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(btn);
        return btn;
    });

    function update() {
        sliderContainer.style.transform = `translateX(-${current * 100}%)`;
        slides.forEach((s, idx) => s.classList.toggle('active', idx === current));
        dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
    }

    function goTo(index) {
        current = (index + total) % total;
        update();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    // pointer/drag handling (works for touch and mouse)
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;

    const slideWidth = () => sliderContainer.clientWidth;

    function setTranslate(x) {
        sliderContainer.style.transform = `translateX(${x}px)`;
    }

    function pointerDown(e) {
        isDragging = true;
        startX = (e.type === 'pointerdown') ? e.clientX : (e.touches ? e.touches[0].clientX : e.clientX);
        prevTranslate = -current * sliderContainer.clientWidth;
        currentTranslate = prevTranslate;
        sliderContainer.style.transition = 'none';
        pause();
        e.target.setPointerCapture?.(e.pointerId);
    }

    function pointerMove(e) {
        if (!isDragging) return;
        const clientX = e.type === 'pointermove' ? e.clientX : (e.touches ? e.touches[0].clientX : e.clientX);
        const diff = clientX - startX;
        currentTranslate = prevTranslate + diff;
        setTranslate(currentTranslate);
    }

    function pointerUp(e) {
        if (!isDragging) return;
        isDragging = false;
        sliderContainer.style.transition = '';
        const moved = currentTranslate - prevTranslate;
        const movedPercent = Math.abs(moved) / sliderContainer.clientWidth;
        const threshold = 0.18; // 18% of width to change slide
        if (movedPercent > threshold) {
            if (moved < 0) next(); else prev();
        } else {
            // snap back
            update();
        }
        setTimeout(resume, 250);
    }

    // Pointer events (pointer is best, falls back gracefully)
    sliderContainer.addEventListener('pointerdown', pointerDown);
    sliderContainer.addEventListener('pointermove', pointerMove);
    sliderContainer.addEventListener('pointerup', pointerUp);
    sliderContainer.addEventListener('pointercancel', pointerUp);
    // For older browsers/inputs also add touch fallback
    sliderContainer.addEventListener('touchstart', pointerDown, { passive: true });
    sliderContainer.addEventListener('touchmove', pointerMove, { passive: true });
    sliderContainer.addEventListener('touchend', pointerUp);

    // autoplay: interval can be configured via data-autoplay-interval attribute (milliseconds)
    // default is 3500ms to make the slider slower and more readable
    const autoplayInterval = parseInt(sliderEl.getAttribute('data-autoplay-interval'), 10) || 3500;
    let auto = setInterval(next, autoplayInterval);
    function pause() { if (auto) { clearInterval(auto); auto = null; sliderEl.classList.add('paused'); } }
    function resume() { if (!auto) { auto = setInterval(next, autoplayInterval); sliderEl.classList.remove('paused'); } }

    // pause on hover
    sliderEl.addEventListener('mouseenter', pause);
    sliderEl.addEventListener('mouseleave', resume);

    // keyboard navigation when slider is focused
    sliderEl.tabIndex = -1; // make focusable if needed
    sliderEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
    });

    // initialize
    update();
}

// initialize all sliders found
document.querySelectorAll('.unique-slider').forEach(initSlider);

// Campus Gallery slider
(function initCampusGallery(){
    const gallery = document.querySelector('.campus-gallery');
    if (!gallery) return;
    const slidesWrap = gallery.querySelector('.cg-slides');
    const slides = Array.from(gallery.querySelectorAll('.cg-slide'));
    const thumbs = Array.from(gallery.querySelectorAll('.cg-thumb'));
    const prevBtn = gallery.querySelector('.cg-prev');
    const nextBtn = gallery.querySelector('.cg-next');
    if (!slides.length || !slidesWrap) return;

    let current = 0;

    function update(){
        slidesWrap.style.transform = `translateX(-${current * 100}%)`;
        slides.forEach((s, i)=> s.classList.toggle('active', i===current));
        thumbs.forEach((t, i)=> t.classList.toggle('active', i===current));
    }
    function goTo(i){ current = (i + slides.length) % slides.length; update(); }
    function next(){ goTo(current + 1); }
    function prev(){ goTo(current - 1); }

    thumbs.forEach((btn)=> {
        btn.addEventListener('click', ()=> {
            const i = parseInt(btn.getAttribute('data-index') || '0', 10);
            goTo(i);
        });
    });
    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    // Swipe support on viewport
    const viewport = gallery.querySelector('.cg-viewport');
    if (viewport){
        let dragging=false, startX=0, startTx=0;
        viewport.addEventListener('pointerdown', (e)=>{ dragging=true; startX=e.clientX; startTx = -current * viewport.clientWidth; slidesWrap.style.transition='none'; });
        viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-startX; slidesWrap.style.transform = `translateX(${startTx+dx}px)`; });
        viewport.addEventListener('pointerup', (e)=>{ if(!dragging) return; dragging=false; slidesWrap.style.transition=''; const dx=e.clientX-startX; const threshold = viewport.clientWidth*0.18; if (Math.abs(dx)>threshold){ if (dx<0) next(); else prev(); } else { update(); } });
        viewport.addEventListener('pointercancel', ()=>{ dragging=false; slidesWrap.style.transition=''; update(); });
    }

    update();
})();

// Compact Campus Mini Slider
(function initCampusMini(){
    const mini = document.querySelector('.campus-mini');
    if (!mini) return;
    const wrap = mini.querySelector('.cm-slides');
    const slides = Array.from(mini.querySelectorAll('.cm-slide'));
    const prev = mini.querySelector('.cm-prev');
    const next = mini.querySelector('.cm-next');
    const viewport = mini.querySelector('.cm-viewport');
    if (!wrap || !slides.length) return;

    let current = 0;
    let auto = null;
    function update(){ wrap.style.transform = `translateX(-${current*100}%)`; }
    function goTo(i){ current = (i + slides.length) % slides.length; update(); }
    function goNext(){ goTo(current+1); }
    function goPrev(){ goTo(current-1); }
    if (prev) prev.addEventListener('click', goPrev);
    if (next) next.addEventListener('click', goNext);

    // swipe
    if (viewport){
        let dragging=false, sx=0, stx=0;
        viewport.addEventListener('pointerdown', (e)=>{ dragging=true; sx=e.clientX; stx=-current*viewport.clientWidth; wrap.style.transition='none'; stop(); });
        viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-sx; wrap.style.transform=`translateX(${stx+dx}px)`; });
        viewport.addEventListener('pointerup', (e)=>{ if(!dragging) return; dragging=false; wrap.style.transition=''; const dx=e.clientX-sx; const th=viewport.clientWidth*0.18; if (Math.abs(dx)>th){ if(dx<0) goNext(); else goPrev(); } else { update(); } start(); });
        viewport.addEventListener('pointercancel', ()=>{ dragging=false; wrap.style.transition=''; update(); start(); });
    }

    function start(){ if (mini.getAttribute('data-autoplay')==='true' && !auto){ auto=setInterval(goNext, 3000); } }
    function stop(){ if (auto){ clearInterval(auto); auto=null; } }
    mini.addEventListener('mouseenter', stop);
    mini.addEventListener('mouseleave', start);

    update();
    start();
})();

// Activities Gallery Slider - Same as Campus Mini
(function initActivitiesGallery() {
    const gallery = document.querySelector('.activities-gallery');
    if (!gallery) return;
    const wrap = gallery.querySelector('.ag-slides');
    const slides = Array.from(gallery.querySelectorAll('.ag-slide'));
    const prev = gallery.querySelector('.ag-prev');
    const next = gallery.querySelector('.ag-next');
    const viewport = gallery.querySelector('.ag-viewport');
    if (!wrap || !slides.length) return;

    let current = 0;
    let auto = null;
    function update(){ wrap.style.transform = `translateX(-${current*100}%)`; }
    function goTo(i){ current = (i + slides.length) % slides.length; update(); }
    function goNext(){ goTo(current+1); }
    function goPrev(){ goTo(current-1); }
    if (prev) prev.addEventListener('click', goPrev);
    if (next) next.addEventListener('click', goNext);

    // swipe
    if (viewport){
        let dragging=false, sx=0, stx=0;
        viewport.addEventListener('pointerdown', (e)=>{ dragging=true; sx=e.clientX; stx=-current*viewport.clientWidth; wrap.style.transition='none'; stop(); });
        viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; const dx=e.clientX-sx; wrap.style.transform=`translateX(${stx+dx}px)`; });
        viewport.addEventListener('pointerup', (e)=>{ if(!dragging) return; dragging=false; wrap.style.transition=''; const dx=e.clientX-sx; const th=viewport.clientWidth*0.18; if (Math.abs(dx)>th){ if(dx<0) goNext(); else goPrev(); } else { update(); } start(); });
        viewport.addEventListener('pointercancel', ()=>{ dragging=false; wrap.style.transition=''; update(); start(); });
    }

    function start(){ if (gallery.getAttribute('data-autoplay')==='true' && !auto){ auto=setInterval(goNext, 3000); } }
    function stop(){ if (auto){ clearInterval(auto); auto=null; } }
    gallery.addEventListener('mouseenter', stop);
    gallery.addEventListener('mouseleave', start);

    update();
    start();
})();

// Scroll Animation Function
function initScrollAnimations() {
    // Initialize Intersection Observer for reveal animations
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                if (entry.target.classList.contains('process-cards')) {
                    entry.target.querySelectorAll('.process-card').forEach((card, index) => {
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, index * 200); // Stagger the animations
                    });
                }
            }

                /* Read More Modal: open/close and populate content based on program card */
                (function initReadMoreModal(){
                    const modal = document.getElementById('readMoreModal');
                    if (!modal) return;
                    const overlay = modal.querySelector('.readmore-overlay');
                    const closeBtns = modal.querySelectorAll('[data-action="close"]');
                    const body = document.getElementById('readMoreBody');
                    const titleEl = document.getElementById('readMoreTitle');

                    // Default contents keyed by card heading text
                    const contents = {
                        'Foundation Stage': `
                            <h4>Foundation Stage Program</h4>
                            <p>Every child deserves the best possible environment to start their education and our Foundation Stage program has been explicitly designed keeping this in mind. Each child's progress is maintained and tracked from the very first day and subsequently shared with parents.</p>
                            <p><strong>Key Features:</strong></p>
                            <ul>
                                <li>Designed to provide the best start to a child's education journey</li>
                                <li>Student progress is tracked from day one and shared with parents</li>
                                <li>Encourages parent-teacher collaboration for personalized attention</li>
                                <li>Core subjects include English, Urdu, Math, Science, Islamiyat and more</li>
                                <li>Play-based learning approach to make education fun and engaging</li>
                                <li>Small class sizes for individual attention</li>
                                <li>Regular assessments and progress reports</li>
                            </ul>
                            <p><strong>Notice:</strong> Admissions are now open for the upcoming academic year. Limited seats available. Contact our admission office for more details.</p>
                        `,
                        'Primary & Elementary': `
                            <h4>Primary & Elementary Program</h4>
                            <p>The curriculum at the primary and elementary school levels continues to build an understanding of the concepts learned earlier. We focus on foundational literacy and numeracy with a broad range of co-curricular activities.</p>
                            <p><strong>Program Highlights:</strong></p>
                            <ul>
                                <li>Comprehensive curriculum covering all core subjects</li>
                                <li>Focus on foundational literacy and numeracy skills</li>
                                <li>Wide range of co-curricular activities</li>
                                <li>Interactive learning methods and modern teaching techniques</li>
                                <li>Regular assessments and continuous evaluation</li>
                                <li>Character building and moral education</li>
                                <li>Extracurricular activities including sports, arts, and clubs</li>
                            </ul>
                            <p><strong>Notice:</strong> New session enrollment is in progress. Early registration discounts available. Visit our campus or contact us for admission procedures.</p>
                        `,
                        'Secondary School': `
                            <h4>Secondary School Program</h4>
                            <p>At the secondary level, ICMS offers a well-integrated educational program designed to help all types of students. We prepare students for higher studies and real-world challenges.</p>
                            <p><strong>Program Benefits:</strong></p>
                            <ul>
                                <li>Well-integrated educational program for all types of students</li>
                                <li>Preparation for higher studies and competitive examinations</li>
                                <li>Real-world application of knowledge and skills</li>
                                <li>Career counseling and guidance services</li>
                                <li>Advanced science and computer laboratories</li>
                                <li>Leadership development programs</li>
                                <li>Scholarship opportunities for meritorious students</li>
                            </ul>
                            <p><strong>Notice:</strong> Scholarship test dates will be announced soon. Merit-based scholarships available for outstanding students. Stay updated with our latest announcements.</p>
                        `,
                        'Distinct Programmes': `
                            <h4>Distinct Programmes</h4>
                            <p>Contemporary world requires creativity and innovation along with strong decision making skills. Project-based learning, specialized workshops and mentorship are part of this offering.</p>
                            <p><strong>Program Components:</strong></p>
                            <ul>
                                <li>Project-based learning approach</li>
                                <li>Specialized workshops and training sessions</li>
                                <li>One-on-one mentorship programs</li>
                                <li>Focus on creativity and innovation</li>
                                <li>Development of critical thinking and decision-making skills</li>
                                <li>Industry partnerships and internships</li>
                                <li>Research opportunities for advanced students</li>
                            </ul>
                            <p><strong>Notice:</strong> Special workshops and training sessions are scheduled throughout the year. Registration for upcoming workshops is now open. Limited seats available.</p>
                        `
                    };

                    function openModal(sourceCard){
                        // Determine title from card h3
                        const heading = sourceCard.querySelector('h3')?.textContent?.trim() || 'Details';
                        titleEl.textContent = heading;
                        // If card has a data-detail attribute use it, otherwise fallback to default
                        const custom = sourceCard.getAttribute('data-detail');
                        body.innerHTML = custom ? custom : (contents[heading] || sourceCard.querySelector('p')?.outerHTML || '<p>No additional information available.</p>');

                        modal.classList.add('open');
                        modal.setAttribute('aria-hidden', 'false');
                        // prevent background scroll
                        document.documentElement.style.overflow = 'hidden';
                        document.body.style.overflow = 'hidden';
                        // focus the modal body for accessibility
                        setTimeout(()=> body.focus(), 120);
                    }

                    function closeModal(){
                        modal.classList.remove('open');
                        modal.setAttribute('aria-hidden', 'true');
                        document.documentElement.style.overflow = '';
                        document.body.style.overflow = '';
                    }

                    // Attach click handlers to every read-more-btn inside program-cards
                    document.querySelectorAll('.program-cards .card').forEach(card => {
                        const btn = card.querySelector('.read-more-btn');
                        if (!btn) return;
                        btn.addEventListener('click', (e)=>{
                            e.preventDefault();
                            openModal(card);
                        });
                    });

                    overlay.addEventListener('click', closeModal);
                    closeBtns.forEach(b=> b.addEventListener('click', closeModal));

                    // Close on ESC key
                    document.addEventListener('keydown', (e)=>{
                        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
                    });

                })();
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px'
    });

    // Observe all elements with reveal class
    document.querySelectorAll('.reveal').forEach(element => {
        revealObserver.observe(element);
    });

    // Initialize animations for elements with animate class
    document.querySelectorAll('.animate').forEach(element => {
        element.style.opacity = '0';
        element.style.visibility = 'hidden';
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    element.style.visibility = 'visible';
                    element.style.opacity = '1';
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px'
        });
        
        observer.observe(element);
    });
    // Add animation classes to sections
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        // Skip sections that already have animation classes
        if (!section.classList.contains('fade-in') && 
            !section.classList.contains('slide-in-left') && 
            !section.classList.contains('slide-in-right')) {
            
            // Alternate between different animations for variety
            switch (index % 5) {
                case 0:
                    section.classList.add('slide-in-left');
                    break;
                case 1:
                    section.classList.add('slide-in-right');
                    break;
                case 2:
                    section.classList.add('scale-up');
                    break;
                case 3:
                    section.classList.add('fade-in');
                    break;
                case 4:
                    section.classList.add('slide-in-bottom');
                    break;
            }
        }

        // Add stagger delay to children
        const children = section.children;
        Array.from(children).forEach((child, childIndex) => {
            if (!child.classList.contains('delay-1') && 
                !child.classList.contains('delay-2') && 
                !child.classList.contains('delay-3')) {
                child.classList.add(`delay-${(childIndex % 5) + 1}`);
            }
        });
    });

    // Initialize hover effects on interactive elements
    const buttons = document.querySelectorAll('button, .btn, .card');
    buttons.forEach(button => {
        if (!button.classList.contains('hover-float')) {
            button.classList.add('hover-float');
        }
    });

    // Add bounce effect to cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        if (!card.classList.contains('bounce-in')) {
            card.classList.add('bounce-in');
        }
    });

    // Observe all animated elements
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .scale-up, .rotate-in, .slide-in-top, .slide-in-bottom, .bounce-in');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px'
    });

    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

// Foundation Stage Notice Modal Functions
function showFoundationNotice(event) {
    event.preventDefault();
    const modal = document.getElementById('foundationNoticeModal');
    if (!modal) return;
    
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    // Prevent background scroll
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
}

function closeFoundationNotice() {
    const modal = document.getElementById('foundationNoticeModal');
    if (!modal) return;
    
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
}

// Primary & Elementary Notice Modal Functions
function showprimaryNotice(event) {
    event.preventDefault();
    const modal = document.getElementById('primaryNoticeModal');
    if (!modal) return;
    
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
}

function closeprimaryNotice() {
    const modal = document.getElementById('primaryNoticeModal');
    if (!modal) return;
    
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
}

// Secondary School Notice Modal Functions
function showsecondaryNotice(event) {
    event.preventDefault();
    const modal = document.getElementById('secondaryNoticeModal');
    if (!modal) return;
    
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
}

function closesecondaryNotice() {
    const modal = document.getElementById('secondaryNoticeModal');
    if (!modal) return;
    
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
}

// Distinct Programmes Notice Modal Functions
function showdistinctNotice(event) {
    event.preventDefault();
    const modal = document.getElementById('distinctNoticeModal');
    if (!modal) return;
    
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
}

function closedistinctNotice() {
    const modal = document.getElementById('distinctNoticeModal');
    if (!modal) return;
    
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
}

// Close Foundation Notice Modal on overlay click and ESC key
document.addEventListener('DOMContentLoaded', function() {
    const foundationModal = document.getElementById('foundationNoticeModal');
    if (foundationModal) {
        const overlay = foundationModal.querySelector('.foundation-notice-overlay');
        if (overlay) {
            overlay.addEventListener('click', closeFoundationNotice);
        }
    }
    
    // Primary Modal overlay and ESC
    const primaryModal = document.getElementById('primaryNoticeModal');
    if (primaryModal) {
        const overlay = primaryModal.querySelector('.foundation-notice-overlay');
        if (overlay) {
            overlay.addEventListener('click', closeprimaryNotice);
        }
    }
    
    // Secondary Modal overlay and ESC
    const secondaryModal = document.getElementById('secondaryNoticeModal');
    if (secondaryModal) {
        const overlay = secondaryModal.querySelector('.foundation-notice-overlay');
        if (overlay) {
            overlay.addEventListener('click', closesecondaryNotice);
        }
    }
    
    // Distinct Modal overlay and ESC
    const distinctModal = document.getElementById('distinctNoticeModal');
    if (distinctModal) {
        const overlay = distinctModal.querySelector('.foundation-notice-overlay');
        if (overlay) {
            overlay.addEventListener('click', closedistinctNotice);
        }
    }
    
    // Close on ESC key for all modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (foundationModal && foundationModal.classList.contains('show')) {
                closeFoundationNotice();
            } else if (primaryModal && primaryModal.classList.contains('show')) {
                closeprimaryNotice();
            } else if (secondaryModal && secondaryModal.classList.contains('show')) {
                closesecondaryNotice();
            } else if (distinctModal && distinctModal.classList.contains('show')) {
                closedistinctNotice();
            }
        }
    });
});

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
});

// Smooth Scroll with Navbar Offset
(function initSmoothScroll() {
    // Add smooth scroll behavior with navbar offset
    document.addEventListener('DOMContentLoaded', function() {
        const navbar = document.querySelector('.fscs-navbar');
        const navbarHeight = navbar ? navbar.offsetHeight : 0;
        
        // Handle anchor links
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        
        anchorLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Skip if it's just "#"
                if (href === '#') return;
                
                const targetElement = document.querySelector(href);
                
                if (targetElement) {
                    e.preventDefault();
                    
                    const targetPosition = targetElement.offsetTop - navbarHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    const hamburger = document.getElementById('navbarHamburger');
                    const menu = document.querySelector('.fscs-navbar-menu');
                    
                    if (hamburger && menu && menu.classList.contains('active')) {
                        hamburger.classList.remove('active');
                        menu.classList.remove('active');
                    }
                }
            });
        });
        
        // Handle page load with hash
        if (window.location.hash) {
            setTimeout(() => {
                const targetElement = document.querySelector(window.location.hash);
                if (targetElement) {
                    const targetPosition = targetElement.offsetTop - navbarHeight - 20;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }, 100);
        }
    });
})();

// Hamburger menu toggle for mobile with animation
const hamburger = document.getElementById('navbarHamburger');
const menu = document.querySelector('.fscs-navbar-menu');
const contact = document.querySelector('.fscs-navbar-contact');

if (hamburger && menu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        menu.classList.toggle('active');
        if (contact) contact.classList.toggle('active');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const dropdowns = menu.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove('open');
            }
        });
    });

    // Dropdown open/close for mobile
    menu.querySelectorAll('.dropdown > a').forEach(link => {
        link.addEventListener('click', function(e) {
            if (window.innerWidth <= 700) {
                e.preventDefault();
                const parent = this.parentElement;
                
                // Close other open dropdowns
                menu.querySelectorAll('.dropdown').forEach(otherDropdown => {
                    if (otherDropdown !== parent) {
                        otherDropdown.classList.remove('open');
                    }
                });

                parent.classList.toggle('open');
                e.stopPropagation(); // Prevent document click from immediately closing it
            }
        });
    });

    // Close menu and dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
            menu.classList.remove('active');
            hamburger.classList.remove('active');
            if (contact) contact.classList.remove('active');
            menu.querySelectorAll('.dropdown').forEach(dropdown => {
                dropdown.classList.remove('open');
            });
        }
    });
}