(() => {
    const cute = window.TLCute;
    const $ = id => document.getElementById(id);
    const tabs = ['templates', 'categories', 'addons', 'orders', 'settings'];
    const templateStatuses = ['live', 'coming_soon', 'hidden'];
    const orderStatuses = ['new', 'contacted', 'paid', 'done', 'cancelled'];
    const text = {
        heading: ['客製網站管理', 'Custom Sites admin'], logout: ['登出', 'Log out'], login: ['管理員登入', 'Admin sign-in'],
        sign_in: ['登入', 'Sign in'], email: ['電子郵件', 'Email'], password: ['密碼', 'Password'],
        loading: ['載入中…', 'Loading…'], saving: ['儲存中…', 'Saving…'], saved: ['已儲存。', 'Saved.'],
        setup: ['請先在 supabase-config.js 設定 Supabase。', 'Set up Supabase in supabase-config.js to use the admin.'],
        login_error: ['無法登入。請確認電子郵件與密碼。', 'Sign-in failed. Check your email and password.'],
        denied: ['這個帳號沒有管理員權限。', 'This account doesn’t have admin access.'],
        error: ['操作失敗，請重試。', 'The operation failed. Please try again.'],
        unsaved: ['有未儲存的變更。', 'You have unsaved changes.'],
        discard: ['要捨棄未儲存的變更嗎？', 'Discard your unsaved changes?'],
        templates: ['範本', 'Templates'], categories: ['分類', 'Categories'], addons: ['加購項目', 'Add-ons'],
        orders: ['訂單', 'Orders'], settings: ['設定', 'Settings'],
        add: ['新增', 'Add'], edit: ['編輯', 'Edit'], close: ['關閉', 'Close'], save: ['儲存', 'Save'],
        edit_price: ['修改價格', 'Edit price'], preview: ['預覽', 'Preview'], slug: ['網址代稱', 'URL slug'], category_id: ['分類', 'Category'],
        title: ['標題', 'Title'], tagline: ['簡介', 'Tagline'], description: ['詳細說明', 'Description'],
        demo_url: ['範例網址', 'Demo URL'], cover_image: ['封面圖片', 'Cover image'], poster_image: ['影片預覽圖', 'Video poster'],
        video_url: ['示範影片', 'Demo video'], media_help: ['輸入 HTTPS 網址或站內路徑，或選擇檔案後儲存上傳。', 'Enter an HTTPS URL or site path, or select a file and save to upload.'],
        features: ['包含項目', 'What’s included'], customizable: ['客製項目', 'Customizable items'],
        price_from: ['起價（NT$）', 'Starting price (NT$)'], price_note: ['價格備註', 'Price note'],
        delivery_days: ['製作天數', 'Delivery days'], badge: ['標籤', 'Badge'], status: ['狀態', 'Status'],
        sort: ['排序', 'Sort order'], updated_at: ['更新時間', 'Last updated'], visible: ['公開顯示', 'Visible'],
        name: ['名稱', 'Name'], price: ['價格（NT$）', 'Price (NT$)'], language_zh: ['中文', 'Chinese'], language_en: ['英文', 'English'],
        live: ['已上線', 'Live'], coming_soon: ['即將推出', 'Coming soon'], hidden: ['隱藏', 'Hidden'],
        new: ['新訂單', 'New'], contacted: ['已聯絡', 'Contacted'], paid: ['已付款', 'Paid'],
        done: ['已完成', 'Done'], cancelled: ['已取消', 'Cancelled'], all: ['全部狀態', 'All statuses'],
        move_up: ['上移', 'Move up'], move_down: ['下移', 'Move down'], drag: ['拖曳排序', 'Drag to reorder'],
        sort_help: ['拖曳範本或用上下移動按鈕調整順序。完成後儲存排序。', 'Drag a template or use Move up and Move down. Save the order when you’re done.'],
        save_order: ['儲存排序', 'Save order'], remove: ['移除', 'Remove'],
        none: ['目前沒有資料。', 'Nothing here yet.'], filter: ['依狀態篩選', 'Filter by status'],
        export: ['匯出 CSV', 'Export CSV'], created_at: ['收到時間', 'Received'], template: ['範本', 'Template'],
        contact_method: ['聯絡方式', 'Contact method'], contact: ['聯絡資料', 'Contact details'], copy: ['複製聯絡資訊', 'Copy contact'],
        copied: ['已複製聯絡資訊。', 'Contact copied.'], details: ['訂單詳情', 'Order details'],
        event_date: ['活動日期', 'Event date'], budget: ['預算（NT$）', 'Budget (NT$)'],
        message: ['留言', 'Message'], admin_note: ['管理員備註', 'Admin note'],
        ig_handle: ['Instagram 帳號', 'Instagram handle'], line_url: ['LINE 網址', 'LINE URL'],
        whatsapp_number: ['WhatsApp 國際電話（含國碼）', 'WhatsApp number (with country code)'],
        hero_title: ['目錄標題', 'Catalog heading'], hero_intro: ['目錄簡介', 'Catalog intro'],
        hero_image: ['目錄圖片', 'Catalog image'], hero_image_alt: ['目錄圖片替代文字', 'Catalog image description'],
        website_admin: ['網站管理', 'Website admin'],
        order_note: ['訂購說明', 'Order note'], invalid_upload: ['請使用支援的媒體檔案（上限 50 MB）。', 'Select a supported media file under 50 MB.'],
        invalid_url: ['請輸入有效的 HTTPS 網址或站內路徑。', 'Enter a valid HTTPS URL or site path.'],
        category_required: ['請先新增分類。', 'Add a category first.']
    };

    const params = new URLSearchParams(location.search);
    if (params.get('embedded') === '1' && window.parent !== window) document.body.dataset.cuteEmbedded = '';
    const state = { lang: params.get('lang') === 'en' ? 'en' : 'zh', tab: 'templates', orders: [], filter: '' };
    const t = key => text[key]?.[state.lang === 'en' ? 1 : 0] || key;
    const local = (row, key) => row?.[key + '_' + state.lang] || row?.[key + '_en'] || row?.[key + '_zh'] || '';
    const workspace = $('admin-workspace');
    const notice = $('admin-notice');
    const dialog = $('admin-dialog');
    const login = $('admin-login');
    let db;

    function el(tag, className, label) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (label !== undefined) element.textContent = label;
        return element;
    }

    function translated(tag, key, className) {
        const element = el(tag, className, t(key));
        element.dataset.i18n = key;
        return element;
    }

    function button(key, action, primary = false) {
        const element = translated('button', key, 'tl-button ' + (primary ? 'tl-primary' : 'tl-outline'));
        element.type = 'button';
        element.addEventListener('click', action);
        return element;
    }

    function saveButton(key = 'save') {
        const element = translated('button', key, 'tl-button tl-primary');
        element.type = 'submit';
        return element;
    }

    function panel(title) {
        const section = el('section', 'tl-cute-panel');
        if (title) section.append(translated('h2', title));
        return section;
    }

    function field(label, control) {
        const wrapper = el('label', 'tl-cute-field');
        control.setAttribute('aria-label', label);
        wrapper.append(el('span', '', label), control);
        return wrapper;
    }

    function control(name, value, { type = 'text', required, min, max, pattern, placeholder, options } = {}) {
        const node = el(options ? 'select' : type === 'textarea' ? 'textarea' : 'input', 'tl-cute-input');
        if (options) {
            for (const [id, label] of options) node.add(new Option(label, id));
        } else if (type !== 'textarea') {
            node.type = type;
        }
        node.name = name;
        node.value = value ?? '';
        node.required = Boolean(required);
        if (node.type === 'number') {
            node.step = '1';
            node.min = min ?? -2147483648;
            node.max = max ?? 2147483647;
        }
        if (pattern) node.pattern = pattern;
        if (placeholder) node.placeholder = placeholder;
        return node;
    }

    function namedField(name, value, options) {
        return field(t(name), control(name, value, options));
    }

    function languageFields(name, row, options) {
        const group = el('div', 'tl-cute-fields');
        for (const lang of ['zh', 'en']) {
            const key = name + '_' + lang;
            const label = t(name) + ' · ' + t('language_' + lang);
            group.append(field(label, control(key, row[key], options)));
        }
        return group;
    }

    function statusOptions(values) {
        return values.map(value => [value, t(value)]);
    }

    function setNotice(key = '', error = false, detail = '') {
        state.notice = { key, error, detail };
        renderNotice();
    }

    function renderNotice() {
        const { key, error, detail } = state.notice ?? {};
        const output = dialog.open ? dialog.querySelector('[data-dialog-notice]') : notice;
        output.dataset.error = String(Boolean(error));
        output.textContent = key ? [t(key), detail].filter(Boolean).join(' ') : '';
    }

    function dirty(value) {
        state.dirty = value;
        const label = (dialog.open ? dialog : workspace).querySelector('[data-unsaved]');
        if (label) label.hidden = !value;
    }

    function discard() {
        return !state.busy && (!state.dirty || window.confirm(t('discard')));
    }

    function allowEdits(container) {
        container.addEventListener('input', () => dirty(true));
        container.addEventListener('change', () => dirty(true));
    }

    function unsavedLabel() {
        const label = translated('p', 'unsaved', 'tl-cute-small');
        label.dataset.unsaved = '';
        label.hidden = true;
        return label;
    }

    function lock(container) {
        const controls = [...container.querySelectorAll('button, input, select, textarea')].filter(node => !node.disabled);
        controls.forEach(node => { node.disabled = true; });
        return () => controls.forEach(node => { node.disabled = false; });
    }

    async function mutate(container, operation, completed) {
        if (state.busy) return false;
        state.busy = true;
        const unlock = lock(container);
        $('admin-logout').disabled = true;
        setNotice('saving');
        try {
            await operation();
            if (!state.catalog) return false;
            dirty(false);
            completed?.();
            setNotice('saved');
            return true;
        } catch (error) {
            setNotice(error.key || 'error', true, error.key ? '' : error.message);
            return false;
        } finally {
            state.busy = false;
            unlock();
            $('admin-logout').disabled = false;
        }
    }

    function issue(key) {
        return Object.assign(new Error(t(key)), { key });
    }

    function renderTabs() {
        const nav = $('admin-tabs');
        nav.setAttribute('aria-label', t('heading'));
        nav.replaceChildren();
        for (const tab of tabs) {
            const node = button(tab, () => {
                if (tab === state.tab || !discard()) return;
                selectTab(tab);
                nav.querySelector('[aria-current="page"]')?.focus();
            });
            node.setAttribute('aria-pressed', String(tab === state.tab));
            if (tab === state.tab) node.setAttribute('aria-current', 'page');
            if (tab === 'orders') {
                const count = state.orders.filter(row => row.status === 'new').length;
                const badge = el('span', 'tl-badge ml-2 text-sm', String(count));
                badge.setAttribute('aria-label', t('new') + ' ' + count);
                node.append(badge);
            }
            nav.append(node);
        }
    }

    function selectTab(tab) {
        state.tab = tab;
        state.editing = undefined;
        state.sortIds = undefined;
        dirty(false);
        setNotice();
        render();
    }

    function render() {
        document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-Hant';
        document.title = t('heading') + ' | Twinter Labs';
        $('admin-lang').textContent = state.lang === 'en' ? '中文' : 'EN';
        $('admin-lang').setAttribute('lang', state.lang === 'en' ? 'zh-Hant' : 'en');
        $('admin-home').href = state.lang === 'en' ? 'index.html?lang=en#cute' : 'index.html#cute';
        document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
        renderNotice();
        if (!state.catalog) return;
        renderTabs();
        workspace.replaceChildren();
        if (state.tab === 'orders') renderOrders();
        else if (state.tab === 'settings') renderSettings();
        else renderCollection(state.tab);
    }

    function orderList(source, ids) {
        if (!ids) return source;
        const byId = new Map(source.map(row => [row.id, row]));
        return ids.map(id => byId.get(id));
    }

    function reorder(rows, sourceId, targetIndex) {
        const ids = rows.map(row => row.id);
        const from = ids.indexOf(sourceId);
        if (targetIndex === from || targetIndex < 0 || targetIndex >= ids.length) return;
        ids.splice(targetIndex, 0, ids.splice(from, 1)[0]);
        state.sortIds = ids;
        render();
        dirty(true);
        [...workspace.querySelectorAll('[data-row]')].find(node => node.dataset.row === sourceId)?.querySelector('.tl-cute-sort-handle')?.focus();
    }

    function sortHandle(rows, row, item, list) {
        const handle = el('button', 'tl-cute-sort-handle', '⠿');
        handle.type = 'button';
        handle.title = t('drag');
        handle.setAttribute('aria-label', t('drag') + ' · ' + local(row, 'title'));
        handle.addEventListener('pointerdown', event => {
            if (state.busy || event.button !== 0) return;
            handle.setPointerCapture(event.pointerId);
        });
        const rowsInList = () => [...list.querySelectorAll('[data-row]')];
        const targetAt = y => rowsInList().findIndex(node => {
            const rect = node.getBoundingClientRect();
            return y >= rect.top && y <= rect.bottom;
        });
        const highlight = index => rowsInList().forEach((node, i) => { node.dataset.drop = String(index === i && node !== item); });
        handle.addEventListener('pointermove', event => {
            if (handle.hasPointerCapture(event.pointerId)) highlight(targetAt(event.clientY));
        });
        handle.addEventListener('pointerup', event => {
            if (!handle.hasPointerCapture(event.pointerId)) return;
            highlight(-1);
            reorder(rows, row.id, targetAt(event.clientY));
        });
        handle.addEventListener('lostpointercapture', () => highlight(-1));
        return handle;
    }

    function renderCollection(table) {
        if (state.editing !== undefined) {
            renderEditor(table);
            return;
        }
        const templates = table === 'templates';
        const section = panel(table);
        const list = el('ul', 'tl-cute-admin-list');
        const rows = orderList(state.catalog[table], templates && state.sortIds);
        const toolbar = el('div', 'tl-cute-admin-actions');
        const add = button('add', () => editRow(null), true);
        toolbar.append(add);
        if (templates) {
            toolbar.append(button('save_order', async () => {
                if (!state.sortIds) return;
                await mutate(section, () => cute.checked(db.rpc('sort_cute_templates', { template_ids: state.sortIds })), () => {
                    state.catalog.templates = rows.map((row, i) => ({ ...row, sort: (i + 1) * 10 }));
                    state.sortIds = undefined;
                    render();
                });
            }));
            toolbar.lastElementChild.disabled = !state.sortIds;
        }
        section.append(toolbar);
        if (templates && rows.length > 1) section.append(translated('p', 'sort_help', 'tl-cute-small'));
        section.append(unsavedLabel(), list);
        rows.forEach((row, i) => {
            const item = el('li', 'tl-cute-admin-item');
            item.dataset.row = row.id;
            const title = el('div');
            const name = local(row, templates ? 'title' : 'name');
            title.append(el('strong', '', name));
            const info = [templates ? t(row.status) : t(row.visible ? 'visible' : 'hidden'), row.slug];
            title.append(el('p', 'tl-cute-small', info.filter(Boolean).join(' · ')));
            if (templates || table === 'addons') {
                const priceField = templates ? 'price_from' : 'price';
                const price = Number(row[priceField]).toLocaleString(state.lang === 'en' ? 'en-US' : 'zh-TW');
                const priceButton = button('edit_price', () => editRow(row, priceField));
                priceButton.className = 'tl-cute-price-edit';
                priceButton.textContent = t('edit_price') + ' · NT$ ' + price;
                priceButton.setAttribute('aria-label', priceButton.textContent + ' · ' + name);
                title.append(priceButton);
            }
            const actions = el('div', 'tl-cute-admin-actions');
            if (templates) {
                const up = button('move_up', () => reorder(rows, row.id, i - 1));
                const down = button('move_down', () => reorder(rows, row.id, i + 1));
                up.disabled = i === 0;
                down.disabled = i === rows.length - 1;
                actions.append(sortHandle(rows, row, item, list), up, down, previewLink(row));
            }
            actions.append(button('edit', () => editRow(row)));
            item.append(title, actions);
            list.append(item);
        });
        if (!rows.length) section.append(translated('p', 'none', 'tl-cute-small'));
        workspace.append(section);
    }

    function editRow(row, focusField) {
        if (!discard()) return;
        if (state.tab === 'templates' && !state.catalog.categories.length) {
            setNotice('category_required', true);
            return;
        }
        state.editing = row;
        state.sortIds = undefined;
        dirty(false);
        setNotice();
        render();
        const selector = focusField ? '[name="' + focusField + '"]' : 'input, select';
        workspace.querySelector(selector)?.focus();
    }

    function previewLink(row) {
        const link = translated('a', 'preview', 'tl-button tl-outline');
        link.href = cute.detailURL(row.slug, state.lang) + (row.status === 'hidden' ? '&preview=1' : '');
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        return link;
    }

    function bilingualList(key, items) {
        const box = el('fieldset', 'tl-cute-sublist');
        const list = el('div', 'tl-cute-sublist');
        box.dataset.list = key;
        box.append(translated('legend', key, 'font-bold'), list);
        function append(item = {}) {
            const pair = el('div', 'tl-cute-pair');
            pair.dataset.pair = '';
            const row = typeof item === 'string' ? { item_zh: item, item_en: item } : { item_zh: item.zh, item_en: item.en };
            const fields = el('div', 'tl-cute-fields');
            for (const lang of ['zh', 'en']) {
                fields.append(field(t('language_' + lang), control('item_' + lang, row['item_' + lang], { required: true })));
            }
            pair.append(fields, button('remove', () => { pair.remove(); dirty(true); }));
            list.append(pair);
            return pair;
        }
        (items || []).forEach(append);
        box.append(button('add', () => { append().querySelector('input').focus(); dirty(true); }));
        return box;
    }

    function mediaField(name, value, kind) {
        const group = el('div', 'tl-cute-field');
        group.dataset.media = name;
        const file = control(name + '_file', '', { type: 'file' });
        file.accept = kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp,image/avif,image/gif';
        group.append(namedField(name, value), field(t(name) + ' · ' + t('media_help'), file));
        const image = kind === 'image' && cute.url(value);
        if (image) {
            const preview = el('img', 'tl-cute-media-preview');
            preview.alt = t(name);
            preview.loading = 'lazy';
            preview.addEventListener('error', () => preview.remove(), { once: true });
            preview.src = image;
            group.append(preview);
        }
        return group;
    }

    function templateFields(form, row) {
        const categories = state.catalog.categories.map(category => [category.id, local(category, 'name')]);
        form.append(namedField('slug', row.slug, { required: true, pattern: '[a-z0-9]+(-[a-z0-9]+)*' }),
            namedField('category_id', row.category_id, { required: true, options: categories }));
        if (!row.category_id) form.elements.category_id.selectedIndex = 0;
        const numbers = el('div', 'tl-cute-fields');
        numbers.append(namedField('price_from', row.price_from ?? 0, { type: 'number', min: 0, required: true }),
            namedField('delivery_days', row.delivery_days ?? 3, { type: 'number', min: 1, required: true }));
        form.append(numbers, namedField('status', row.status || 'hidden', { options: statusOptions(templateStatuses) }));
        for (const key of ['title', 'tagline', 'description', 'price_note', 'badge']) {
            form.append(languageFields(key, row, { required: key === 'title', type: key === 'description' ? 'textarea' : 'text' }));
        }
        form.append(namedField('demo_url', row.demo_url),
            mediaField('cover_image', row.cover_image, 'image'),
            mediaField('poster_image', row.poster_image, 'image'),
            mediaField('video_url', row.video_url, 'video'),
            bilingualList('features', row.features),
            bilingualList('customizable', row.customizable));
        if (row.updated_at) {
            form.append(el('p', 'tl-cute-small', t('updated_at') + ' · ' + dateTime(row.updated_at)));
        }
    }

    function collectionFields(form, table, row) {
        if (table === 'categories') form.append(namedField('slug', row.slug, { required: true, pattern: '[a-z0-9]+(-[a-z0-9]+)*' }));
        form.append(languageFields('name', row, { required: true }));
        if (table === 'addons') form.append(namedField('price', row.price ?? 0, { type: 'number', required: true, min: 0 }));
        const visible = control('visible', '', { type: 'checkbox' });
        visible.className = '';
        visible.checked = row.visible ?? true;
        const label = el('label', 'tl-cute-check');
        label.append(visible, translated('span', 'visible'));
        form.append(label);
    }

    async function payloadFor(form, table) {
        const values = {};
        for (const node of form.querySelectorAll('[name]')) {
            if (node.type === 'file' || node.closest('[data-list]')) continue;
            if (node.type === 'checkbox') values[node.name] = node.checked;
            else if (node.type === 'number') values[node.name] = node.valueAsNumber;
            else values[node.name] = node.value.trim();
        }
        if (table !== 'templates') return values;
        if (values.demo_url && !cute.url(values.demo_url, true)) throw issue('invalid_url');
        for (const list of form.querySelectorAll('[data-list]')) {
            values[list.dataset.list] = [...list.querySelectorAll('[data-pair]')].map(pair => ({
                zh: pair.querySelector('[name="item_zh"]').value.trim(),
                en: pair.querySelector('[name="item_en"]').value.trim()
            }));
        }
        await saveMediaFields(form, values, values.slug);
        return values;
    }

    async function saveMediaFields(form, values, slug) {
        const uploads = [];
        for (const group of form.querySelectorAll('[data-media]')) {
            const name = group.dataset.media;
            const input = group.querySelector('[type="file"]');
            const file = input.files[0];
            if (file) {
                if (!input.accept.split(',').includes(file.type) || file.size > 50 * 1024 * 1024) throw issue('invalid_upload');
                uploads.push({ name, input, file });
            } else if (values[name] && !cute.url(values[name])) {
                throw issue('invalid_url');
            }
        }
        if (!uploads.length) return;
        const bucket = db.storage.from('media');
        for (const { name, input, file } of uploads) {
            const extension = file.name.split('.').pop().toLowerCase().match(/^[a-z0-9]{1,8}$/)?.[0] || 'media';
            const folder = { video_url: 'videos', poster_image: 'posters', cover_image: 'covers', hero_image: 'catalog' }[name];
            const path = folder + '/' + slug + '-' + crypto.randomUUID() + '.' + extension;
            await cute.checked(bucket.upload(path, file, { contentType: file.type }));
            values[name] = bucket.getPublicUrl(path).data.publicUrl;
            form.elements[name].value = values[name];
            input.value = '';
        }
    }

    function renderEditor(table) {
        const row = state.editing || {};
        const section = panel(row.id ? 'edit' : 'add');
        const form = el('form', 'tl-cute-form');
        const nextSort = Math.max(0, ...state.catalog[table].map(item => item.sort)) + 10;
        const actions = el('div', 'tl-cute-admin-actions tl-cute-editor-actions');
        const close = button('close', () => {
            if (!discard()) return;
            state.editing = undefined;
            dirty(false);
            setNotice();
            render();
        });
        actions.append(saveButton(), close);
        if (row.id && table === 'templates') actions.append(previewLink(row));
        actions.append(unsavedLabel());
        form.append(actions);
        if (table === 'templates') templateFields(form, row);
        else collectionFields(form, table, row);
        form.append(namedField('sort', row.sort ?? nextSort, { type: 'number', required: true }));
        allowEdits(form);
        form.onsubmit = event => {
            event.preventDefault();
            let saved;
            mutate(section, async () => {
                const payload = await payloadFor(form, table);
                const target = db.from(table);
                const write = row.id ? target.update(payload).eq('id', row.id) : target.insert(payload);
                saved = await cute.checked(write.select().single());
            }, () => {
                const remaining = state.catalog[table].filter(record => record.id !== saved.id);
                state.catalog[table] = [...remaining, saved].sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
                state.editing = saved;
                render();
            });
        };
        section.append(form);
        workspace.append(section);
    }

    function renderSettings() {
        const section = panel('settings');
        const form = el('form', 'tl-cute-form');
        const settings = state.catalog.settings;
        for (const key of ['ig_handle', 'line_url', 'whatsapp_number']) {
            const pattern = key === 'ig_handle' ? '@?[A-Za-z0-9_.]{1,30}' : key === 'whatsapp_number' ? '\\+?[1-9][0-9]{6,14}' : '';
            form.append(namedField(key, settings[key], { pattern, type: key === 'whatsapp_number' ? 'tel' : 'text' }));
        }
        for (const key of ['hero_title', 'hero_intro', 'order_note']) {
            form.append(languageFields(key, settings, { type: key === 'hero_title' ? 'text' : 'textarea' }));
        }
        form.append(mediaField('hero_image', settings.hero_image, 'image'),
            languageFields('hero_image_alt', settings), unsavedLabel(), saveButton());
        allowEdits(form);
        form.onsubmit = event => {
            event.preventDefault();
            const fields = [...new FormData(form)].filter(([, value]) => typeof value === 'string');
            const changed = Object.fromEntries(fields.map(([key, value]) => [key, value.trim()]));
            mutate(section, async () => {
                if (changed.line_url && !cute.url(changed.line_url, true)) throw issue('invalid_url');
                await saveMediaFields(form, changed, 'custom-sites');
                const records = Object.entries(changed).map(([key, value]) => ({ key, value }));
                await cute.checked(db.from('settings').upsert(records));
            }, () => {
                Object.assign(settings, changed);
                render();
            });
        };
        section.append(form);
        workspace.append(section);
    }

    const dateTime = value => new Intl.DateTimeFormat(state.lang === 'en' ? 'en' : 'zh-TW', {
        dateStyle: 'medium', timeStyle: 'short'
    }).format(new Date(value));

    function orderTemplate(row) {
        return local(state.catalog.templates.find(template => template.id === row.template_id), 'title') || row.template_id;
    }

    function orderAddons(row) {
        return (row.addons || []).map(id => local(state.catalog.addons.find(addon => addon.id === id), 'name') || String(id)).join(', ');
    }

    async function copyContact(contact) {
        try {
            await navigator.clipboard.writeText(contact);
            setNotice('copied');
        } catch {
            setNotice('error', true);
        }
    }

    function filteredOrders() {
        return state.orders.filter(row => !state.filter || row.status === state.filter);
    }

    function exportOrders() {
        const keys = ['id', 'created_at', 'name', 'contact_method', 'contact', 'template_id', 'template', 'event_date',
            'budget', 'message', 'addons', 'status', 'admin_note', 'privacy_consent'];
        const cell = value => {
            let valueText = String(value ?? '');
            if (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(valueText)) valueText = "'" + valueText;
            return '"' + valueText.replaceAll('"', '""') + '"';
        };
        const lines = [keys.join(','), ...filteredOrders().map(row => {
            const record = { ...row, template: orderTemplate(row), addons: orderAddons(row) };
            return keys.map(key => cell(record[key])).join(',');
        })];
        const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
        const link = el('a');
        link.href = url;
        link.download = 'twinter-cute-orders-' + new Date().toISOString().slice(0, 10) + '.csv';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    async function saveOrder(row, patch) {
        const saved = await cute.checked(db.from('orders').update(patch).eq('id', row.id).select().single());
        Object.assign(row, saved);
    }

    function renderOrders() {
        const section = panel('orders');
        const toolbar = el('div', 'tl-cute-admin-actions');
        const filters = [['', t('all')], ...statusOptions(orderStatuses)];
        const filter = control('filter', state.filter, { options: filters });
        filter.onchange = () => {
            state.filter = filter.value;
            render();
            workspace.querySelector('[name="filter"]').focus();
        };
        toolbar.append(field(t('filter'), filter), button('export', exportOrders));
        section.append(toolbar);
        const rows = filteredOrders();
        if (!rows.length) {
            section.append(translated('p', 'none', 'tl-cute-small'));
            workspace.append(section);
            return;
        }

        const table = el('table', 'tl-cute-table tl-cute-admin-table');
        const thead = el('thead');
        const heading = el('tr');
        const columns = ['created_at', 'name', 'template', 'status', 'details'];
        for (const key of columns) {
            const th = translated('th', key);
            th.scope = 'col';
            heading.append(th);
        }
        thead.append(heading);
        const tbody = el('tbody');
        for (const row of rows) {
            const tr = el('tr');
            const status = control('status', row.status, { options: statusOptions(orderStatuses) });
            status.setAttribute('aria-label', t('status') + ' · ' + row.name);
            status.onchange = async () => {
                const value = status.value;
                const saved = await mutate(section, () => saveOrder(row, { status: value }), render);
                if (!saved) status.value = row.status;
            };
            const actions = el('div', 'tl-cute-admin-actions');
            actions.append(button('details', () => orderDetails(row)), button('copy', () => copyContact(row.contact)));
            const values = [dateTime(row.created_at), row.name, orderTemplate(row), status, actions];
            for (const [i, value] of values.entries()) {
                const td = el('td');
                if (i < columns.length - 1) td.dataset.label = t(columns[i]);
                td.append(value);
                tr.append(td);
            }
            tbody.append(tr);
        }
        table.append(thead, tbody);
        const wrapper = el('div', 'tl-cute-table-wrap');
        wrapper.append(table);
        section.append(wrapper);
        workspace.append(section);
    }

    function orderDetails(row) {
        const heading = translated('h2', 'details');
        heading.id = 'admin-dialog-title';
        const details = el('dl', 'tl-cute-order-details');
        const data = {
            created_at: dateTime(row.created_at), name: row.name, template: orderTemplate(row),
            contact_method: row.contact_method, contact: row.contact, event_date: row.event_date,
            budget: row.budget, addons: orderAddons(row), message: row.message
        };
        for (const [key, value] of Object.entries(data)) details.append(translated('dt', key), el('dd', '', value ?? '—'));
        const form = el('form', 'tl-cute-form');
        const actions = el('div', 'tl-cute-admin-actions');
        actions.append(saveButton(), button('copy', () => copyContact(row.contact)), button('close', () => {
            if (!discard()) return;
            dirty(false);
            dialog.close();
            setNotice();
        }));
        const result = el('p', 'tl-cute-notice');
        result.dataset.dialogNotice = '';
        result.setAttribute('role', 'status');
        form.append(namedField('status', row.status, { options: statusOptions(orderStatuses) }),
            namedField('admin_note', row.admin_note, { type: 'textarea' }), unsavedLabel(), actions, result);
        allowEdits(form);
        form.onsubmit = event => {
            event.preventDefault();
            const values = Object.fromEntries(new FormData(form));
            mutate(dialog, () => saveOrder(row, values), () => {
                dialog.close();
                render();
            });
        };
        dialog.replaceChildren(heading, details, form);
        dialog.showModal();
    }

    dialog.addEventListener('cancel', event => {
        if (!discard()) event.preventDefault();
        else dirty(false);
    });

    async function authorize() {
        const allowed = await cute.checked(db.rpc('is_cute_admin'));
        if (!allowed) {
            await db.auth.signOut({ scope: 'local' });
            setNotice('denied', true);
            return;
        }
        const [catalog, orders] = await Promise.all([
            cute.readCatalog(db, true),
            cute.rows(() => db.from('orders').select('*').order('created_at', { ascending: false }).order('id', { ascending: false }))
        ]);
        state.catalog = catalog;
        state.orders = orders;
        login.reset();
        login.hidden = true;
        $('admin-app').hidden = false;
        $('admin-logout').hidden = false;
        selectTab('templates');
    }

    function clearSession() {
        if (dialog.open) dialog.close();
        state.catalog = undefined;
        state.orders = [];
        state.filter = '';
        workspace.replaceChildren();
        $('admin-tabs').replaceChildren();
        $('admin-app').hidden = true;
        $('admin-logout').hidden = true;
        login.hidden = false;
        dirty(false);
    }

    login.onsubmit = async event => {
        event.preventDefault();
        if (state.busy) return;
        const fields = new FormData(login);
        const unlock = lock(login);
        state.busy = true;
        setNotice('loading');
        try {
            const { error } = await db.auth.signInWithPassword({ email: fields.get('email').trim(), password: fields.get('password') });
            if (error) setNotice('login_error', true);
            else await authorize();
        } catch (error) {
            setNotice('error', true, error.message);
        } finally {
            unlock();
            state.busy = false;
        }
    };

    $('admin-logout').onclick = async () => {
        if (!discard()) return;
        state.busy = true;
        try {
            await cute.checked(db.auth.signOut({ scope: 'local' }));
            clearSession();
            setNotice();
        } catch (error) {
            setNotice('error', true, error.message);
        } finally {
            state.busy = false;
        }
    };

    $('admin-lang').onclick = () => {
        if (!discard()) return;
        const openOrder = dialog.open;
        if (openOrder) {
            dirty(false);
            dialog.close();
            setNotice();
        }
        if (state.dirty) {
            state.sortIds = undefined;
            dirty(false);
        }
        state.lang = state.lang === 'en' ? 'zh' : 'en';
        const target = new URL(location.href);
        if (state.lang === 'en') target.searchParams.set('lang', 'en');
        else target.searchParams.delete('lang');
        history.replaceState(history.state, '', target);
        render();
    };

    window.addEventListener('beforeunload', event => {
        if (!state.dirty && !state.busy) return;
        event.preventDefault();
        event.returnValue = '';
    });

    async function start() {
        render();
        if (!cute.configured) {
            setNotice('setup');
            return;
        }
        setNotice('loading');
        try {
            db = await cute.client(true);
            db.auth.onAuthStateChange(event => {
                if (event === 'SIGNED_OUT') clearSession();
            });
            const { session } = await cute.checked(db.auth.getSession());
            if (session) await authorize();
            else { login.hidden = false; setNotice(); }
        } catch (error) {
            login.hidden = !db;
            setNotice('error', true, error.message);
        }
    }

    start();
})();
