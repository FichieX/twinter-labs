/* Shared catalog and Supabase access for the Custom Sites pages. */
(() => {
    const root = new URL('.', document.currentScript.src);
    const config = window.TLCuteConfig || {};
    const configured = Boolean(config.url && config.anonKey);
    let sdk;
    let fallbackData;

    function loadSDK() {
        if (!sdk) {
            sdk = new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0';
                script.onload = () => window.supabase ? resolve(window.supabase) : reject(new Error('Supabase SDK unavailable'));
                script.onerror = () => reject(new Error('Supabase SDK unavailable'));
                document.head.append(script);
            }).catch(error => {
                sdk = null;
                throw error;
            });
        }
        return sdk;
    }

    async function client(admin = false) {
        if (!configured) return null;
        const { createClient } = await loadSDK();
        return createClient(config.url, config.anonKey, {
            auth: { persistSession: admin, autoRefreshToken: admin, detectSessionInUrl: false, storageKey: 'tl-cute-admin' },
            global: {
                fetch(resource, options) {
                    const headers = new Headers(options?.headers);
                    if (config.anonKey.startsWith('sb_publishable_') && headers.get('Authorization') === 'Bearer ' + config.anonKey) {
                        headers.delete('Authorization');
                    }
                    const isUpload = options?.method === 'POST' && String(resource).includes('/storage/v1/object/');
                    const deadline = AbortSignal.timeout?.(isUpload ? 300000 : 20000);
                    const signal = options?.signal && deadline && AbortSignal.any ? AbortSignal.any([options.signal, deadline]) : options?.signal || deadline;
                    return fetch(resource, { ...options, headers, signal });
                }
            }
        });
    }

    async function checked(result) {
        const { data, error } = await result;
        if (error) throw new Error(error.message);
        return data;
    }

    async function rows(query) {
        const results = [];
        const size = 100; // Below the default PostgREST row limit.
        for (let start = 0; ; start += size) {
            const page = await checked(query().range(start, start + size - 1));
            results.push(...page);
            if (page.length < size) return results;
        }
    }

    function sortQuery(db, table, admin = false) {
        const query = db.from(table).select('*').order('sort').order('id');
        if (admin) return query;
        return table === 'templates' ? query.neq('status', 'hidden') : query.eq('visible', true);
    }

    async function readCatalog(db, admin = false) {
        const [categories, templates, addons, settings] = await Promise.all([
            rows(() => sortQuery(db, 'categories', admin)),
            rows(() => sortQuery(db, 'templates', admin)),
            rows(() => sortQuery(db, 'addons', admin)),
            rows(() => db.from('settings').select('*').order('key'))
        ]);
        return { categories, templates, addons, settings: Object.fromEntries(settings.map(({ key, value }) => [key, value])) };
    }

    async function fallback() {
        if (!fallbackData) {
            fallbackData = fetch(new URL('content/cute-fallback.json', root)).then(response => {
                if (!response.ok) throw new Error('Sample catalog unavailable');
                return response.json();
            });
        }
        return fallbackData;
    }

    async function publicCatalog() {
        try {
            const db = await client();
            if (db) return { data: await readCatalog(db), db };
        } catch {
            return { data: await fallback(), db: null, offline: true };
        }
        return { data: await fallback(), db: null };
    }

    function url(value, external = false) {
        if (typeof value !== 'string' || !value.trim()) return '';
        try {
            const candidate = external ? new URL(value) : new URL(value, root);
            if (candidate.username || candidate.password) return '';
            if (candidate.protocol === 'https:' || (!external && candidate.protocol === 'http:' && candidate.origin === root.origin)) {
                return candidate.href;
            }
        } catch {
            // An invalid URL is treated as missing media or contact information.
        }
        return '';
    }

    function detailURL(slug, lang) {
        const target = new URL('templates.html', root);
        target.searchParams.set('slug', slug);
        if (lang === 'en') target.searchParams.set('lang', 'en');
        return target.href;
    }

    window.TLCute = { root, configured, client, checked, rows, readCatalog, publicCatalog, url, detailURL };
})();
