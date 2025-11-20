document.addEventListener('DOMContentLoaded', () => {
    initSliders();
});

function initSliders() {
    const selectors = ['.cm-slider', '.ag-slider'];
    document.querySelectorAll(selectors.join(',')).forEach(initSlider);
}

function initSlider(slider) {
    // find slides container (class contains "-slides")
    const slidesContainer = Array.from(slider.querySelectorAll('*'))
        .find(el => el.className && el.className.includes('-slides'));
    if (!slidesContainer) return;

    const slides = Array.from(slidesContainer.children);
    if (!slides.length) return;

    // Ensure basic layout so JS works even without CSS tweaks
    slidesContainer.style.display = 'flex';
    slidesContainer.style.transition = 'transform 0.5s ease';
    slides.forEach(s => {
        s.style.minWidth = '100%';
        s.style.boxSizing = 'border-box';
    });

    // find controls
    const prevBtn = slider.querySelector('[class*="prev"]');
    const nextBtn = slider.querySelector('[class*="next"]');

    // initial index from an element with .active or 0
    let index = slides.findIndex(s => s.classList.contains('active'));
    if (index < 0) index = 0;

    function go(to) {
        index = ((to % slides.length) + slides.length) % slides.length;
        slidesContainer.style.transform = `translateX(-${index * 100}%)`;
        slides.forEach((s, i) => s.classList.toggle('active', i === index));
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { go(index - 1); resetAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { go(index + 1); resetAutoplay(); });

    // keyboard support
    if (!slider.hasAttribute('tabindex')) slider.setAttribute('tabindex', '0');
    slider.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevBtn && prevBtn.click();
        if (e.key === 'ArrowRight') nextBtn && nextBtn.click();
    });

    // simple touch support (swipe)
    let startX = null;
    slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; stopAutoplay(); }, {passive: true});
    slider.addEventListener('touchmove', (e) => {
        if (!startX) return;
        const dx = e.touches[0].clientX - startX;
        // small threshold to avoid accidental swipes
        if (Math.abs(dx) > 50) {
            if (dx > 0) prevBtn && prevBtn.click();
            else nextBtn && nextBtn.click();
            startX = null;
        }
    }, {passive: true});
    slider.addEventListener('touchend', () => startAutoplay());

    // autoplay handling
    let intervalId = null;
    const autoplayAttr = slider.getAttribute('data-autoplay');
    const autoplay = autoplayAttr !== null && (autoplayAttr === 'true' || autoplayAttr === '');
    const delay = parseInt(slider.getAttribute('data-delay')) || 4000;

    function startAutoplay() {
        if (!autoplay) return;
        stopAutoplay();
        intervalId = setInterval(() => go(index + 1), delay);
    }
    function stopAutoplay() {
        if (intervalId) { clearInterval(intervalId); intervalId = null; }
    }
    function resetAutoplay() { stopAutoplay(); startAutoplay(); }

    // pause on hover/focus
    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);
    slider.addEventListener('focusin', stopAutoplay);
    slider.addEventListener('focusout', startAutoplay);

    // start
    go(index);
    startAutoplay();
}