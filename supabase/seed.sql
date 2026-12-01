-- Initial catalog. Existing records are kept when re-running this file.
begin;

insert into public.categories (id, slug, name_zh, name_en, sort, visible) values
  ('ba71f1dd-f725-5027-9ddb-fda2ce40ea2a', 'couple', '情侶', 'Couple', 10, true),
  ('8bf85e27-7a6a-55d1-95dc-7b89c7432406', 'invitations', '邀請函', 'Invitations', 20, true),
  ('bccd8313-905c-5a90-b860-18a9d9bb1c6f', 'business', '商家', 'Business', 30, true),
  ('7b7ad705-9c42-50fd-a441-163d3a99147b', 'gifts', '送禮', 'Gifts', 40, true)
on conflict (slug) do nothing;

insert into public.templates (id, slug, category_id, title_zh, title_en, tagline_zh, tagline_en, description_zh, description_en, demo_url, cover_image, poster_image, video_url, features, customizable, price_from, price_note_zh, price_note_en, delivery_days, badge_zh, badge_en, status, sort) values
  ('51a12bed-4f8f-5220-8149-b0d0a5bc9320', 'date-invitation', (select id from public.categories where slug = 'couple'), '蠟筆手繪約會邀請', 'Date invitation (crayon)', '用一張手繪卡片問對方要不要約會。', 'Ask them out with a hand-drawn card.', '帶點童趣的蠟筆畫風，適合安排一場驚喜約會。', 'A playful crayon-style invitation for a surprise date.', 'https://blaiirytale.github.io/date-invitation/', '', '', '', '[{"zh": "手繪風邀請與互動回覆", "en": "Hand-drawn invitation and interactive replies"}, {"zh": "手機友善的專屬網頁", "en": "A mobile-friendly website"}, {"zh": "可分享的專屬連結與 QR Code", "en": "A shareable link and QR code"}]', '[{"zh": "名字與稱呼", "en": "Names and nicknames"}, {"zh": "你提供的照片", "en": "Your photos"}, {"zh": "文字與日期", "en": "Text and dates"}, {"zh": "配色", "en": "Color palette"}, {"zh": "背景音樂", "en": "Background music"}]', 1290, '依客製需求與加購項目報價。', 'Final quote depends on customization and add-ons.', 2, '熱銷', 'Popular', 'live', 10),
  ('d54d8868-f58c-5bcd-b8ed-ae885a34c695', 'date-invite-boy', (select id from public.categories where slug = 'couple'), '男孩的約會邀請', 'Boy asks girl', '把想說的話做成一份小驚喜。', 'Turn the question you want to ask into a little surprise.', '有互動按鈕的俏皮邀請，可以放進你們的照片和一句私房話。', 'A playful interactive invitation for your photos and a personal note.', 'https://blaiirytale.github.io/date-invite-boy/', '', '', '', '[{"zh": "互動邀請按鈕", "en": "Interactive invitation buttons"}, {"zh": "手機友善的專屬網頁", "en": "A mobile-friendly website"}, {"zh": "可分享的專屬連結與 QR Code", "en": "A shareable link and QR code"}]', '[{"zh": "名字與稱呼", "en": "Names and nicknames"}, {"zh": "你提供的照片", "en": "Your photos"}, {"zh": "文字與日期", "en": "Text and dates"}, {"zh": "配色", "en": "Color palette"}, {"zh": "背景音樂", "en": "Background music"}]', 1390, '依客製需求與加購項目報價。', 'Final quote depends on customization and add-ons.', 2, '', '', 'live', 20),
  ('00191111-50d5-55e8-b45b-d08812580d7c', 'wedding-invite', (select id from public.categories where slug = 'invitations'), '婚禮電子喜帖', 'Wedding invitation', '一個連結分享婚禮資訊與你們的故事。', 'Share your wedding details and story in one link.', '把婚禮時間、地點與合照收進一張手機電子喜帖。', 'Collect your wedding schedule, venue, and photos in a mobile invitation.', 'https://blaiirytale.github.io/wedding-invite/', '', '', '', '[{"zh": "婚禮資訊與地點", "en": "Wedding details and venue"}, {"zh": "手機友善的專屬網頁", "en": "A mobile-friendly website"}, {"zh": "可分享的專屬連結與 QR Code", "en": "A shareable link and QR code"}]', '[{"zh": "名字與稱呼", "en": "Names and nicknames"}, {"zh": "你提供的照片", "en": "Your photos"}, {"zh": "文字與日期", "en": "Text and dates"}, {"zh": "配色", "en": "Color palette"}, {"zh": "背景音樂", "en": "Background music"}]', 2690, '依客製需求與加購項目報價。', 'Final quote depends on customization and add-ons.', 5, '熱銷', 'Popular', 'live', 30),
  ('c4ea4f7a-0c0e-54b6-bfff-f307cb450f17', 'birthday-invite', (select id from public.categories where slug = 'invitations'), 'Y2K 生日邀請函', 'Birthday invitation (Y2K)', '把生日派對變成復古網路小卡。', 'Give your birthday party a throwback web invitation.', '用 Y2K 風格分享派對時間、地點與照片。', 'Share your party date, venue, and photos in a Y2K-themed invitation.', 'https://blaiirytale.github.io/birthday-invite/', '', '', '', '[{"zh": "派對資訊與復古版面", "en": "Party details and retro layout"}, {"zh": "手機友善的專屬網頁", "en": "A mobile-friendly website"}, {"zh": "可分享的專屬連結與 QR Code", "en": "A shareable link and QR code"}]', '[{"zh": "名字與稱呼", "en": "Names and nicknames"}, {"zh": "你提供的照片", "en": "Your photos"}, {"zh": "文字與日期", "en": "Text and dates"}, {"zh": "配色", "en": "Color palette"}, {"zh": "背景音樂", "en": "Background music"}]', 1690, '依客製需求與加購項目報價。', 'Final quote depends on customization and add-ons.', 3, '新品', 'New', 'live', 40),
  ('0fe9aea9-d0d0-5664-aed8-df9f54d8cb83', 'xmas-promo', (select id from public.categories where slug = 'business'), '聖誕促銷與優惠券', 'Christmas promo + coupon', '用季節限定的頁面分享店家優惠。', 'Share a seasonal offer with a festive landing page.', '把活動內容和優惠券放在同一頁，讓顧客從手機開啟。', 'Put your Christmas campaign and coupon on one mobile-friendly page.', 'https://blaiirytale.github.io/xmas-promo/', '', 'images/xmas-promo-poster.jpg', 'videos/xmas-promo-demo.mp4', '[{"zh": "活動介紹與優惠券互動", "en": "Campaign details and interactive coupon"}, {"zh": "手機友善的專屬網頁", "en": "A mobile-friendly website"}, {"zh": "可分享的專屬連結與 QR Code", "en": "A shareable link and QR code"}]', '[{"zh": "名字與稱呼", "en": "Names and nicknames"}, {"zh": "你提供的照片", "en": "Your photos"}, {"zh": "文字與日期", "en": "Text and dates"}, {"zh": "配色", "en": "Color palette"}, {"zh": "背景音樂", "en": "Background music"}]', 3490, '依客製需求與加購項目報價。', 'Final quote depends on customization and add-ons.', 5, '新品', 'New', 'live', 50),
  ('632d4fe9-046c-537e-939d-5a95b5120ab3', 'christmas-advent', (select id from public.categories where slug = 'gifts'), '聖誕倒數禮物網站', 'Christmas gift site (advent calendar)', '每天開一格，慢慢拆開你的聖誕心意。', 'Open a new door each day to discover a little Christmas surprise.', '把照片和祝福藏在聖誕倒數格子裡。', 'Hide photos and messages behind the doors of an advent calendar.', '', '', '', '', '[{"zh": "聖誕倒數格子與每日留言", "en": "Advent calendar and daily messages"}, {"zh": "手機友善的專屬網頁", "en": "A mobile-friendly website"}, {"zh": "可分享的專屬連結與 QR Code", "en": "A shareable link and QR code"}]', '[{"zh": "名字與稱呼", "en": "Names and nicknames"}, {"zh": "你提供的照片", "en": "Your photos"}, {"zh": "文字與日期", "en": "Text and dates"}, {"zh": "配色", "en": "Color palette"}, {"zh": "背景音樂", "en": "Background music"}]', 2390, '依客製需求與加購項目報價。', 'Final quote depends on customization and add-ons.', 4, '即將推出', 'Coming soon', 'coming_soon', 60)
on conflict (slug) do nothing;

insert into public.addons (id, name_zh, name_en, price, visible, sort) values
  ('abb72997-5f9a-5996-9809-01c16d12c13d', '加購照片', 'Extra photos', 200, true, 10),
  ('c1b41870-4697-5e3a-b734-157e8ac60f24', '加入背景音樂', 'Background music', 300, true, 20),
  ('20fe2652-25b6-5c37-81bc-6221abdbaebf', '24 小時急件', '24-hour rush', 900, true, 30),
  ('070d5999-e897-5324-a865-ef661593543a', '自訂網域', 'Custom domain', 800, true, 40),
  ('e5c3877e-10b5-5438-8cb0-5e00b81ec80c', '延長上線時間', 'Extended hosting', 500, true, 50)
on conflict (id) do nothing;

insert into public.settings (key, value) values
  ('ig_handle', 'twinterlabs'),
  ('line_url', 'https://line.me/ti/p/rsc69htRfX'),
  ('whatsapp_number', ''),
  ('hero_title_zh', '客製可愛網站'),
  ('hero_title_en', 'Custom Cute Websites'),
  ('hero_intro_zh', '100% 客製化：名字、照片、文字、顏色、音樂都能改'),
  ('hero_intro_en', 'Fully customizable: names, photos, text, colors, music'),
  ('order_note_zh', '有指定日期的話，請在表單告訴我們。'),
  ('order_note_en', 'Have a date in mind? Include it in your request.')
on conflict (key) do nothing;

commit;
