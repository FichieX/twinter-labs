(() => {
    const cute = window.TLCute;
    const home = document.getElementById('cute');
    const detail = document.getElementById('cute-detail');
    if (!home && !detail) return;

    const text = {
        all: ['全部', 'All templates'],
        categories: ['範本分類', 'Template categories'],
        demo: ['看範例', 'View demo'],
        more: ['了解更多', 'Learn more'],
        title: ['客製可愛網站', 'Custom Cute Websites'],
        intro: ['100% 客製化：名字、照片、文字、顏色、音樂都能改', 'Fully customizable: names, photos, text, colors, music'],
        offline: ['暫時連不上範本目錄，這裡先顯示示範資料。', 'The live catalog is temporarily unavailable. Here’s a sample catalog to browse.'],
        unavailable: ['暫時無法載入範本，請稍後再試。', 'We couldn’t load the templates. Please try again later.'],
        empty: ['這個分類目前沒有範本。', 'There are no templates in this category yet.'],
        coming: ['即將推出', 'Coming soon'],
        back: ['瀏覽客製網站', 'Browse Custom Sites'],
        loading: ['載入範本中…', 'Loading template…'],
        preview_denied: ['請先登入客製網站管理頁面。', 'Sign in to the Custom Sites admin to view this preview.'],
        preview_private: ['這是管理員預覽。', 'This is a private admin preview.'],
        not_found: ['找不到這個範本。', 'This template is unavailable.'],
        preview: ['範本預覽', 'Template preview'],
        open_demo: ['開啟完整範例', 'Open full demo'],
        video: ['觀看示範影片', 'Watch the demo video'],
        samples: ['範例照片僅供展示，你的網站會使用你提供的照片。', 'Demo photos are samples. Your site uses your own photos.'],
        features: ['包含項目', 'What’s included'],
        customizable: ['可以客製哪些內容', 'What you can customize'],
        addons: ['加購項目', 'Add-ons'],
        addon: ['項目', 'Add-on'],
        price: ['價格', 'Price'],
        process: ['製作流程', 'How it works'],
        step1: ['選擇範本', 'Choose a template'],
        step2: ['提供照片與文字', 'Send your photos and text'],
        step3: ['我們在 2–5 天內完成製作', 'We build it in 2–5 days'],
        step4: ['收到你的專屬連結與 QR Code', 'Get your link and QR code'],
        order: ['訂購這款網站', 'Order this website'],
        form: ['填寫訂購表單', 'Send an order request'],
        name: ['姓名', 'Name'],
        contact_method: ['聯絡方式', 'Contact method'],
        contact: ['帳號、信箱或電話', 'Handle, email or phone number'],
        email: ['電子郵件', 'Email'],
        phone: ['電話', 'Phone'],
        event_date: ['活動日期（選填）', 'Event date (optional)'],
        budget: ['預算 NT$（選填）', 'Budget in NT$ (optional)'],
        message: ['想告訴我們的事（選填）', 'Message (optional)'],
        consent: ['我已閱讀並同意', 'I’ve read and agree to the'],
        privacy: ['隱私權聲明', 'Privacy policy'],
        priv_title: ['隱私權聲明', 'Privacy policy'],
        priv_close: ['關閉', 'Close'],
        privacy_order_data: ['訂購表單資料儲存在 Twinter Labs 的 Supabase 專案中。', 'Order requests are stored in the Twinter Labs Supabase project.'],
        cookies: ['Cookie 設定', 'Cookie settings'],
        submit: ['送出訂購需求', 'Send order request'],
        submitting: ['傳送中…', 'Sending…'],
        success: ['已收到你的需求！我們會在 24 小時內回覆。', 'We received your request and will reply within 24 hours.'],
        failed: ['目前無法送出，請重試或透過上方的方式聯絡我們。', 'We couldn’t send your request. Try again or use a contact option above.'],
        sample_order: ['目前是示範目錄。請透過上方的方式聯絡我們。', 'You’re viewing the sample catalog. Use a contact option above to get in touch.'],
        offline_order: ['表單暫時無法使用，請透過上方的方式聯絡我們。', 'The order form is temporarily unavailable. Use a contact option above to get in touch.'],
        coming_order: ['這款範本即將推出。歡迎先私訊詢問。', 'This template is coming soon. Message us to ask about it.']
    };

    const $ = id => document.getElementById(id);
    const lang = () => document.documentElement.lang === 'en' ? 'en' : 'zh';
    const t = key => text[key]?.[lang() === 'en' ? 1 : 0] || '';
    const choose = (row, field) => row[field + '_' + lang()] || row[field + '_' + (lang() === 'en' ? 'zh' : 'en')] || '';
    const put = (id, value) => { $(id).textContent = value; };
    const amount = value => 'NT$ ' + Number(value).toLocaleString(lang() === 'en' ? 'en-US' : 'zh-TW');
    const priceFrom = value => lang() === 'en' ? 'From ' + amount(value) : amount(value) + ' 起';
    const badgeFor = row => choose(row, 'badge') || (row.status === 'coming_soon' ? t('coming') : '');
    const dataState = { selected: '', status: 'loading', result: '', submitting: false };
    const query = new URLSearchParams(location.search);
    const slug = document.body.dataset.templateSlug || query.get('slug');
    const adminPreview = detail && query.get('preview') === '1';

    function el(tag, className, label) {
        const item = document.createElement(tag);
        if (className) item.className = className;
        if (label) item.textContent = label;
        return item;
    }

    function link(label, href, primary = false, external = false) {
        const anchor = el('a', 'tl-button ' + (primary ? 'tl-primary' : 'tl-outline'), label);
        anchor.href = href;
        if (external) {
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
        }
        return anchor;
    }

    function mediaImage(row) {
        return cute.url(row.cover_image) || cute.url(row.poster_image);
    }

    function cover(row, color = '', load = 'lazy') {
        const container = el('div', 'tl-cute-cover' + color + (row.poster_image && !row.cover_image ? ' tl-cute-cover-video' : ''));
        container.append(el('span', '', choose(row, 'title')));
        const src = mediaImage(row);
        if (src) {
            const img = el('img');
            img.alt = '';
            img.loading = load;
            img.addEventListener('error', () => img.remove(), { once: true });
            img.src = src;
            container.append(img);
        }
        return container;
    }

    function card(row, category) {
        const color = { couple: ' tl-cute-cover-mauve', invitations: ' tl-cute-cover-sage', gifts: ' tl-cute-cover-mauve' }[category.slug] || '';
        const article = el('article', 'tl-cute-card');
        const body = el('div', 'tl-cute-card-body');
        const badge = badgeFor(row);
        if (badge) body.append(el('p', 'tl-badge justify-self-start text-sm', badge));
        body.append(el('h3', '', choose(row, 'title')), el('p', '', choose(row, 'tagline')),
            el('p', 'tl-cute-price', priceFrom(row.price_from)));
        const actions = el('div', 'tl-cute-actions');
        const demo = cute.url(row.demo_url, true);
        const more = cute.detailURL(row.slug, lang());
        if (demo) actions.append(link(t('demo'), demo, false, true));
        else if (cute.url(row.video_url)) actions.append(link(t('demo'), more + '#detail-preview-section'));
        actions.append(link(t('more'), more, true));
        article.append(cover(row, color), body, actions);
        return article;
    }

    function renderHome() {
        const { data, offline, status } = dataState;
        const grid = $('cute-catalog');
        put('cute-title', data && choose(data.settings, 'hero_title') || t('title'));
        put('cute-intro', data && choose(data.settings, 'hero_intro') || t('intro'));
        const image = $('cute-hero-image');
        if (data && image) {
            image.alt = choose(data.settings, 'hero_image_alt');
            const src = cute.url(data.settings.hero_image);
            if (src && !image.dataset.requested) {
                image.dataset.requested = 'true';
                image.addEventListener('error', () => {
                    image.hidden = true;
                    image.removeAttribute('src');
                }, { once: true });
                image.src = src;
                image.hidden = false;
            }
        }
        if (status === 'loading') return;
        grid.setAttribute('aria-busy', 'false');
        grid.replaceChildren();
        if (!data) {
            put('cute-notice', t('unavailable'));
            return;
        }

        const tabs = $('cute-tabs');
        const focused = tabs.contains(document.activeElement);
        tabs.setAttribute('aria-label', t('categories'));
        tabs.replaceChildren();
        const populated = new Set(data.templates.map(row => row.category_id));
        const visibleCategories = data.categories.filter(category => populated.has(category.id));
        const categories = new Map(visibleCategories.map(category => [category.id, category]));
        if (!categories.has(dataState.selected)) dataState.selected = '';
        for (const [id, label] of [['', t('all')], ...visibleCategories.map(row => [row.id, choose(row, 'name')])]) {
            const button = el('button', 'tl-button tl-outline', label);
            button.type = 'button';
            button.setAttribute('aria-pressed', String(dataState.selected === id));
            button.onclick = () => { dataState.selected = id; renderHome(); };
            tabs.append(button);
        }
        if (focused) tabs.querySelector('[aria-pressed="true"]')?.focus();
        const shown = data.templates.filter(row => categories.has(row.category_id) &&
            (!dataState.selected || dataState.selected === row.category_id));
        grid.append(...shown.map(row => card(row, categories.get(row.category_id))));
        put('cute-notice', [offline && t('offline'), !shown.length && t('empty')].filter(Boolean).join(' '));
    }

    const originalPrivacy = document.querySelector('[data-i18n="priv_body"]')?.innerHTML;
    const englishPrivacy = '<p><strong>Cookies</strong> We use Google Analytics cookies to count visits after you accept. You can change your choice in the footer.</p><p><strong>Contact details</strong> We use your name, contact details and request to respond, quote and provide services.</p><p><strong>Your data rights</strong> Email Twinterlabs@gmail.com to access, correct or delete your contact information.</p>';

    function translateDetail() {
        for (const node of document.querySelectorAll('[data-i18n]')) {
            const translated = t(node.dataset.i18n);
            if (translated) node.textContent = translated;
        }
        const english = lang() === 'en';
        const policy = document.querySelector('[data-i18n="priv_body"]');
        if (policy) policy.innerHTML = english ? englishPrivacy : originalPrivacy;
        document.querySelector('#privacy-modal [aria-label]')?.setAttribute('aria-label', t('priv_close'));
        $('cute-language').textContent = english ? '中文' : 'EN';
        $('cute-language').setAttribute('lang', english ? 'zh-Hant' : 'en');
        for (const anchor of document.querySelectorAll('[data-cute-home]')) {
            anchor.href = new URL(english ? 'index.html?lang=en#cute' : 'index.html#cute', cute.root).href;
        }
    }

    function renderMetadata(row) {
        const title = choose(row, 'title') + ' | Twinter Labs';
        const description = choose(row, 'description') || choose(row, 'tagline');
        document.title = title;
        document.querySelector('meta[name="description"]').content = description;
        const canonical = document.querySelector('link[rel="canonical"]');
        const published = document.body.dataset.templateIndex?.split(' ').includes(row.slug);
        const path = published ? 'templates/' + row.slug + '.html' : 'templates.html?slug=' + encodeURIComponent(row.slug);
        if (published && !adminPreview && !document.body.dataset.templateSlug) {
            const shareURL = new URL(path, cute.root);
            shareURL.hash = location.hash;
            if (lang() === 'en') shareURL.searchParams.set('lang', 'en');
            history.replaceState(history.state, '', shareURL);
        }
        canonical.href = new URL(path, 'https://www.twinterlabs.com/').href;
        const coverName = document.body.dataset.templateCovers?.split(' ').includes(row.slug) ? row.slug : 'custom-sites';
        const image = mediaImage(row) || new URL('images/cute/' + coverName + '.png', cute.root).href;
        for (const [key, value] of Object.entries({ title, description, image, url: canonical.href })) {
            document.querySelector(`meta[property="og:${key}"]`).content = value;
        }
    }

    function renderPreview(row) {
        const title = choose(row, 'title');
        const demo = cute.url(row.demo_url, true);
        const videoURL = cute.url(row.video_url);
        const preview = $('detail-preview');

        // Keep an interactive demo in place when changing the UI language.
        if (!preview.children.length) {
            if (demo) {
                const frame = el('div', 'tl-cute-phone');
                const iframe = el('iframe');
                iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
                iframe.loading = 'lazy';
                iframe.referrerPolicy = 'no-referrer';
                iframe.src = demo;
                frame.append(iframe);
                preview.append(frame, link(t('open_demo'), demo, true, true));
            }
            if (videoURL) {
                const section = el('details');
                const video = el('video', 'mx-auto');
                const poster = cute.url(row.poster_image) || cute.url(row.cover_image);
                video.controls = true;
                video.playsInline = true;
                video.preload = 'none';
                if (poster) video.poster = poster;
                video.src = videoURL;
                if (demo) {
                    section.append(el('summary', 'tl-inline-link cursor-pointer', t('video')), video);
                    preview.append(section);
                } else {
                    preview.append(video);
                }
            }
        }
        const iframe = preview.querySelector('iframe');
        if (iframe) {
            iframe.title = title + ' · ' + t('preview');
            preview.querySelector('a').textContent = t('open_demo');
        }
        const summary = preview.querySelector('summary');
        if (summary) summary.textContent = t('video');
        if (!demo && !videoURL) preview.replaceChildren(cover(row, '', 'eager'));
    }

    function fillList(id, items) {
        $(id).replaceChildren(...items.map(item => typeof item === 'string' ? item : item?.[lang()] || item?.en || item?.zh)
            .filter(Boolean).map(label => el('li', '', label)));
    }

    function renderAddons(addons) {
        $('detail-addons-wrap').hidden = !addons.length;
        $('order-addons').hidden = !addons.length;
        const table = $('detail-addons');
        const checks = $('order-addon-options');
        const selected = new Set([...checks.querySelectorAll('input:checked')].map(input => input.value));
        table.replaceChildren();
        checks.replaceChildren();
        for (const addon of addons) {
            const name = choose(addon, 'name');
            const price = amount(addon.price);
            const tr = el('tr');
            tr.append(el('td', '', name), el('td', '', price));
            table.append(tr);
            const label = el('label', 'tl-cute-check');
            const input = el('input');
            input.type = 'checkbox';
            input.name = 'addons';
            input.value = addon.id;
            input.checked = selected.has(addon.id);
            label.append(input, el('span', '', name + ' · ' + price));
            checks.append(label);
        }
    }

    function renderOrderStatus() {
        put('order-result', t(dataState.result));
        $('order-result').dataset.error = String(dataState.result === 'failed');
        const submit = $('order-form').querySelector('button[type="submit"]');
        submit.disabled = dataState.submitting || !dataState.db;
        submit.textContent = t(dataState.submitting ? 'submitting' : 'submit');
    }

    function renderOrder(row, settings) {
        put('order-note', choose(settings, 'order_note'));
        const channels = $('order-channels');
        channels.replaceChildren();
        const instagram = (settings.ig_handle || 'twinterlabs').trim().replace(/^@/, '');
        if (/^[a-z\d_.]{1,30}$/i.test(instagram)) {
            channels.append(link('Instagram DM @' + instagram, 'https://www.instagram.com/' + instagram + '/', false, true));
        }
        const line = cute.url(settings.line_url, true);
        if (line) {
            const id = /^https:\/\/line\.me\/R\/ti\/p\/(?:%40|@)([a-z\d_.-]+)(?:[/?#]|$)/i.exec(line)?.[1];
            channels.append(link(id ? 'LINE @' + id : 'LINE', line, false, true));
        }
        const number = (settings.whatsapp_number || '').replace(/[^\d]/g, '');
        if (/^[1-9]\d{6,14}$/.test(number)) {
            const title = choose(row, 'title');
            const message = lang() === 'en' ? `Hi, I’d like to ask about the “${title}” website template.` : `你好，我想詢問「${title}」網站範本。`;
            channels.append(link('WhatsApp', `https://wa.me/${number}?text=${encodeURIComponent(message)}`, false, true));
        }
        $('order-form').hidden = row.status !== 'live' || adminPreview;
        // Preview the form in sample mode without sending or retaining contact details.
        const reason = row.status !== 'live' ? 'coming_order' :
            dataState.db ? '' : dataState.offline ? 'offline_order' : 'sample_order';
        put('order-availability', t(reason));
        renderOrderStatus();
    }

    function renderDetail() {
        translateDetail();
        const row = dataState.data?.templates.find(template => template.slug === slug);
        if (!row) {
            const state = dataState.status === 'loading' ? 'loading' : dataState.data ? 'not_found' : adminPreview ? 'preview_denied' : 'unavailable';
            put('detail-state', t(state));
            if (state === 'not_found') {
                const robots = el('meta');
                robots.name = 'robots';
                robots.content = 'noindex';
                if (!document.querySelector('meta[name="robots"]')) document.head.append(robots);
            }
            return;
        }

        detail.hidden = false;
        put('detail-state', adminPreview ? t('preview_private') : dataState.offline ? t('offline') : '');
        const badge = badgeFor(row);
        put('detail-badge', badge);
        $('detail-badge').hidden = !badge;
        put('detail-title', choose(row, 'title'));
        put('detail-tagline', choose(row, 'tagline'));
        put('detail-description', choose(row, 'description'));
        put('detail-price', priceFrom(row.price_from));
        put('detail-price-note', choose(row, 'price_note'));
        put('detail-days', lang() === 'en' ? `Delivery: ${row.delivery_days} days` : `製作時間：${row.delivery_days} 天`);
        fillList('detail-features', row.features);
        fillList('detail-customizable', row.customizable);
        renderMetadata(row);
        renderPreview(row);
        renderAddons(dataState.data.addons);
        renderOrder(row, dataState.data.settings);
    }

    function wireDetail() {
        document.documentElement.lang = query.get('lang') === 'en' ? 'en' : 'zh-Hant';
        $('cute-language').onclick = () => {
            if (dataState.submitting) return;
            const target = new URL(location.href);
            if (lang() === 'en') {
                target.searchParams.delete('lang');
                document.documentElement.lang = 'zh-Hant';
            } else {
                target.searchParams.set('lang', 'en');
                document.documentElement.lang = 'en';
            }
            history.replaceState(history.state, '', target);
        };

        $('order-form').onsubmit = async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const template = dataState.data?.templates.find(row => row.slug === slug);
            if (!dataState.db || dataState.submitting || template?.status !== 'live') return;
            const fields = new FormData(form);
            const controls = [...form.elements].filter(control => !control.disabled);
            controls.forEach(control => { control.disabled = true; });
            dataState.submitting = true;
            dataState.result = '';
            renderOrderStatus();
            try {
                await cute.checked(dataState.db.from('orders').insert({
                    name: fields.get('name').trim(),
                    contact_method: fields.get('contact_method'),
                    contact: fields.get('contact').trim(),
                    template_id: template.id,
                    event_date: fields.get('event_date') || null,
                    budget: fields.get('budget') ? Number(fields.get('budget')) : null,
                    message: fields.get('message').trim(),
                    addons: fields.getAll('addons'),
                    privacy_consent: fields.has('privacy_consent')
                }));
                form.reset();
                dataState.result = 'success';
            } catch {
                dataState.result = 'failed';
            } finally {
                dataState.submitting = false;
                controls.forEach(control => { control.disabled = false; });
                renderOrderStatus();
            }
        };
    }

    async function loadPrivatePreview() {
        const db = await cute.client(true);
        if (!db) throw new Error('Admin access required');
        const { session } = await cute.checked(db.auth.getSession());
        if (!session || !(await cute.checked(db.rpc('is_cute_admin')))) throw new Error('Admin access required');
        const [template, addons, settings] = await Promise.all([
            cute.checked(db.from('templates').select('*').eq('slug', slug).maybeSingle()),
            cute.rows(() => db.from('addons').select('*').eq('visible', true).order('sort').order('id')),
            cute.rows(() => db.from('settings').select('*').order('key'))
        ]);
        return { data: { templates: template ? [template] : [], addons, settings: Object.fromEntries(settings.map(row => [row.key, row.value])) } };
    }

    if (detail) wireDetail();
    const render = home ? renderHome : renderDetail;
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    render();
    if (detail && !slug) {
        dataState.status = 'ready';
        dataState.data = { templates: [] };
        render();
    } else {
        const load = adminPreview ? loadPrivatePreview() : cute.publicCatalog();
        load.then(result => Object.assign(dataState, result)).catch(() => {}).finally(() => {
            dataState.status = 'ready';
            render();
        });
    }
})();
