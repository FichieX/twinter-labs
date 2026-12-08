/* Twinter Labs design tokens for Tailwind CDN. Load right AFTER <script src="https://cdn.tailwindcss.com"></script> */
const twinterColors = {
  mint: { DEFAULT: '#0F6E64', soft: '#E7F2F0', deep: '#0A5249' },
  sage: { DEFAULT: '#2E7D72', soft: '#EDF5F3', deep: '#1F5E55' },
  mauve: { DEFAULT: '#B05E18', soft: '#FBF0E4', deep: '#8C4A12' },
  fog: { DEFAULT: '#CDD5D3' },
};

tailwind.config = {
  theme: {
    extend: {
      colors: {
        paper: '#F6F8F7',   // page background
        card:  '#FFFFFF',   // cards, inputs, nav
        ink:   '#0F1E1C',   // headings, primary buttons
        ink2:  '#36423F',   // body text
        muted: '#5B6764',   // secondary text (AA on white/paper)
        line:  '#E1E6E4',   // borders, dividers
        mint: twinterColors.mint,
        sage: twinterColors.sage,
        sea:   { DEFAULT: '#8FB3AC', soft: '#F0F5F4' },
        fog: twinterColors.fog,
        mauve: twinterColors.mauve,
        brand: twinterColors.mint,
        leaf: twinterColors.sage,
        clay: twinterColors.mauve,
        stone: twinterColors.fog
      },
      fontFamily: {
        sans:    ['Inter', 'Noto Sans TC', 'system-ui', 'sans-serif'],
        display: ['Inter', 'Noto Sans TC', 'system-ui', 'sans-serif'],
        mono:    ['Inter', 'Noto Sans TC', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,30,28,.05)',
        lift: '0 1px 2px rgba(15,30,28,.04), 0 10px 28px -14px rgba(15,30,28,.18)'
      }
    }
  }
};
