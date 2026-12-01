/* Shared Twinter Labs privacy modal. The detail page adds order-specific disclosure. */
(() => {
    const template = document.createElement('template');
    template.innerHTML = `<div id="privacy-modal" role="dialog" aria-modal="true" aria-labelledby="privacy-title" class="hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-card border border-line rounded-2xl max-w-lg w-full text-ink2 space-y-4 shadow-soft relative p-5 sm:p-6 hover:border-sea hover:shadow-lift transition">
            <div class="flex items-center justify-between border-b border-line pb-3">
                <h3 id="privacy-title" class="font-display text-lg font-bold text-ink" data-i18n="priv_title">隱私權聲明</h3>
                <button type="button" data-privacy-close aria-label="Close" class="text-muted hover:text-mint-deep text-xl leading-none min-w-[44px] min-h-[44px]">&times;</button>
            </div>
            <div class="space-y-3 text-xs leading-relaxed text-muted max-h-[60vh] overflow-y-auto pr-1" data-i18n="priv_body"><p><strong class="text-ink">1. Cookie：</strong>你按「同意」後，我們才會用 Google Analytics 的 Cookie 計算造訪人數。按「不同意」就不會追蹤。隨時可以在頁尾「Cookie 設定」更改。</p><p><strong class="text-ink">聯絡資料</strong>　我們使用你提供的姓名、聯絡方式和需求來回覆詢問、估價及提供專案服務。</p><p><strong class="text-ink">查詢與更正</strong>　你可寄信到 Twinterlabs@gmail.com，查詢、更正或刪除聯絡資料。</p></div>
            <div class="pt-2 text-right">
                <button type="button" data-privacy-close class="bg-mint text-white rounded-xl px-5 py-3.5 font-semibold hover:bg-mint-deep transition min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2" data-i18n="priv_close">關閉</button>
            </div>
        </div>
    </div>`;
    const modal = template.content.firstElementChild;
    if (document.body.dataset.cutePage === 'detail') {
        const body = modal.querySelector('[data-i18n="priv_body"]');
        const disclosure = document.createElement('p');
        disclosure.dataset.i18n = 'privacy_order_data';
        body.after(disclosure);
    }
    document.body.append(modal);
    const close = () => {
        modal.classList.add('hidden');
        const opener = document.querySelector('[data-privacy-active]');
        if (opener) {
            opener.removeAttribute('data-privacy-active');
            opener.focus();
        }
    };
    modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('[data-privacy-close]')) close();
    });
    document.addEventListener('keydown', event => {
        if (modal.classList.contains('hidden')) return;
        if (event.key === 'Escape') close();
        if (event.key === 'Tab' && modal.contains(document.activeElement)) {
            const controls = [...modal.querySelectorAll('button')];
            const boundary = event.shiftKey ? controls[0] : controls.at(-1);
            if (document.activeElement === boundary) {
                event.preventDefault();
                (event.shiftKey ? controls.at(-1) : controls[0]).focus();
            }
        }
    });
    for (const button of document.querySelectorAll('[data-privacy-open]')) {
        button.addEventListener('click', () => {
            button.dataset.privacyActive = '';
            modal.classList.remove('hidden');
            modal.querySelector('[data-privacy-close]').focus();
        });
    }
})();
