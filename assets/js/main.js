// Gus&Co — main script. No dependencies; every block checks that its elements exist.
(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 0. Stand-by screen before the drop (drop.js sets GUS_DROP_AT and the is-standby class).
    //    Counts down, then reveals the site in place at the drop time, without a reload.
    const root = document.documentElement;
    const standby = document.querySelector('.standby');
    if (standby && root.classList.contains('is-standby')) {
        const video = standby.querySelector('.standby-video');
        if (video && video.dataset.src) {
            video.src = video.dataset.src; // loaded only while the stand-by screen is shown
            video.play().catch(() => {});
        }
        const fields = ['d', 'h', 'm', 's'].map((k) => standby.querySelector(`[data-${k}]`));
        const pad = (n) => String(n).padStart(2, '0');
        let timer = null;
        const tick = () => {
            let left = Math.ceil((window.GUS_DROP_AT - Date.now()) / 1000); // reaches 0 exactly at the drop
            if (left <= 0) {
                if (timer) clearInterval(timer);
                root.classList.remove('is-standby');
                if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
                window.scrollTo(0, 0);
                return;
            }
            const d = Math.floor(left / 86400); left -= d * 86400;
            const h = Math.floor(left / 3600); left -= h * 3600;
            const m = Math.floor(left / 60);
            const values = [d, h, m, left - m * 60];
            fields.forEach((el, i) => { el.textContent = pad(values[i]); });
        };
        tick();
        if (root.classList.contains('is-standby')) timer = setInterval(tick, 1000);
    }

    // 1. Home header: see-through over the photo, solid once the page is scrolled
    const header = document.querySelector('.site-header[data-overlay]');
    if (header) {
        const update = () => header.classList.toggle('is-solid', window.scrollY > 40);
        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    // 2. Fade elements in as they enter the viewport
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        reveals.forEach((el) => observer.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add('is-visible'));
    }

    // 3. Film: loaded on first view, plays only while visible (reduced motion: controls, no autoplay)
    const film = document.querySelector('.film video');
    if (film) {
        const load = () => { if (!film.getAttribute('src')) film.src = film.dataset.src; };
        if (reduceMotion || !('IntersectionObserver' in window)) {
            film.controls = true;
            film.preload = 'metadata';
            load();
        } else {
            new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) { load(); film.play().catch(() => { film.controls = true; }); }
                else if (!film.paused) film.pause();
            }, { threshold: 0.25 }).observe(film);
        }
    }

    // 4. Colorway picker (product page): photos, buy link and other-colorway link
    const picker = document.querySelector('[data-colorway-picker]');
    if (picker) {
        const swatches = [...picker.querySelectorAll('[data-colorway]')];
        const buyLink = document.getElementById('buy-link');
        const buyLabel = buyLink.querySelector('[data-buy-label]');
        const nameEl = document.getElementById('colorway-name');
        const gallery = document.querySelector('.product-gallery');
        const photos = [...gallery.querySelectorAll('button')];
        const others = [...document.querySelectorAll('[data-other]')];

        const select = (id) => {
            const swatch = swatches.find((s) => s.dataset.colorway === id);
            if (!swatch) return;
            swatches.forEach((s) => s.setAttribute('aria-pressed', String(s === swatch)));
            nameEl.textContent = swatch.dataset.name;
            buyLabel.textContent = swatch.dataset.name;
            buyLink.href = swatch.dataset.url;
            let lead = true;
            photos.forEach((p) => {
                p.hidden = !(p.dataset.photo === id || p.dataset.photo === 'both');
                p.classList.toggle('is-lead', !p.hidden && lead);
                if (!p.hidden) lead = false;
            });
            others.forEach((o) => { o.hidden = o.dataset.other === id; });
            gallery.scrollTo({ left: 0 });
        };

        swatches.forEach((s) => s.addEventListener('click', () => {
            select(s.dataset.colorway);
            history.replaceState(null, '', `#${s.dataset.colorway}`);
        }));
        const fromHash = () => location.hash.slice(1) || 'blanc';
        select(fromHash());
        window.addEventListener('hashchange', () => { select(fromHash()); window.scrollTo(0, 0); });
    }

    // 5. Lightbox for the gallery marked with data-lightbox
    const galleryEl = document.querySelector('[data-lightbox]');
    const lightbox = document.getElementById('lightbox');
    if (galleryEl && lightbox) {
        const img = lightbox.querySelector('.lightbox-stage img');
        const counter = lightbox.querySelector('[data-counter]');
        const closeBtn = lightbox.querySelector('[data-close]');
        const focusables = [...lightbox.querySelectorAll('button')];
        let items = [];
        let index = 0;
        let opener = null;

        const show = (i) => {
            index = (i + items.length) % items.length;
            const source = items[index].querySelector('img');
            img.src = source.getAttribute('src');
            img.alt = source.alt;
            img.className = source.className;
            counter.textContent = `${index + 1} / ${items.length}`;
        };
        const open = (button) => {
            items = [...galleryEl.querySelectorAll('button:not([hidden])')]; // read at open time: depends on the colorway
            opener = button;
            show(items.indexOf(button));
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        };
        const close = () => {
            lightbox.hidden = true;
            document.body.style.overflow = '';
            if (opener) opener.focus();
        };

        galleryEl.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (button) open(button);
        });
        closeBtn.addEventListener('click', close);
        lightbox.querySelector('[data-prev]').addEventListener('click', () => show(index - 1));
        lightbox.querySelector('[data-next]').addEventListener('click', () => show(index + 1));
        lightbox.querySelector('.lightbox-stage').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) close();
        });
        document.addEventListener('keydown', (e) => {
            if (lightbox.hidden) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') show(index + 1);
            if (e.key === 'ArrowLeft') show(index - 1);
            if (e.key === 'Tab') { // keep keyboard focus inside the dialog
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });

        let touchX = null;
        lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
        lightbox.addEventListener('touchend', (e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
            touchX = null;
        }, { passive: true });
    }
})();
