/*
 * Twinter Labs — header behaviour for index.html.
 * Mobile menu toggle, highlights the section you are reading, and adds a shadow once the page scrolls.
 */
(function () {
    'use strict';
    var header = document.getElementById('siteHeader');
    var nav = document.getElementById('primaryNav');
    var btn = document.getElementById('menuBtn');
    if (!header || !nav || !btn) return;

    function setOpen(open) {
        nav.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
        if (nav.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
    });
    window.matchMedia('(min-width: 64rem)').addEventListener('change', function () { setOpen(false); });

    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active link: the section whose top has most recently passed just under the header.
    var links = Array.prototype.slice.call(document.querySelectorAll('.tl-nav-links a[href^="#"]'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); })
        .filter(function (el, i, all) { return el && all.indexOf(el) === i; });
    function markActive() {
        var line = header.offsetHeight + window.innerHeight * 0.25;
        var current = null;
        sections.forEach(function (sec) { if (sec.getBoundingClientRect().top <= line) current = sec; });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1] || current;
        links.forEach(function (a) {
            if (current && a.getAttribute('href') === '#' + current.id) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
        });
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { markActive(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', markActive);
    markActive();
})();
