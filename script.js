(() => {
  'use strict';
  // Loaded from api-config.js, shared with the separate admin hosting.
  const API_BASE = String(window.ZYNTORIX_API_BASE || '').replace(/\/+$/, '');
  const $ = selector => document.querySelector(selector);
  const demoContent = {
    heroTitle: 'نكتب مستقبل\nالتقنية.',
    heroSubtitle: 'في Zyntorix نصمم برمجيات ذكية تحوّل الأفكار الكبيرة إلى تجارب رقمية استثنائية. حلول اليوم، بمعايير 2050.',
    programs: [
      { id: 'demo-flow', name: 'ZynFlow', category: 'إدارة ذكية', description: 'نظّم مهام فريقك ومشاريعك في مساحة واحدة واضحة وسريعة.', version: 'قريباً' },
      { id: 'demo-pulse', name: 'Neural Pulse', category: 'تحليلات', description: 'لوحة تحليلات تساعدك على تحويل البيانات إلى قرارات أذكى.', version: 'قريباً' },
      { id: 'demo-orbit', name: 'Orbit Studio', category: 'إبداع', description: 'بيئة إبداعية مرنة لصناعة تجارب رقمية بأفكار خارج المألوف.', version: 'قريباً' }
    ],
    posts: [
      { id: 'demo-news-1', title: 'مرحباً بكم في الجيل القادم من Zyntorix', body: 'نبدأ رحلتنا برؤية واضحة: بناء أدوات رقمية تجعل العمل أكثر ذكاءً، والإبداع أكثر سهولة. هذه مجرد البداية.', category: 'إعلان', date: '2026-12-02' },
      { id: 'demo-news-2', title: 'نؤمن أن أفضل تقنية هي التي تفسح المجال لفكرتك', body: 'نصمم منتجاتنا لتكون قوية من الداخل، بسيطة في الاستخدام، ومهيأة لتكبر مع طموحك.', category: 'رؤيتنا', date: '2026-12-02' }
    ]
  };
  let content = demoContent;
  let toastTimer;
  const text = (value) => String(value ?? '');
  function toast(message) {
    const node = $('#toast'); node.textContent = message; node.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 3200);
  }
  function make(tag, className, value) {
    const node = document.createElement(tag); if (className) node.className = className;
    if (value !== undefined) node.textContent = text(value); return node;
  }
  function setHero() {
    const title = $('#heroTitle'); title.replaceChildren();
    const lines = text(content.heroTitle || demoContent.heroTitle).split('\n');
    lines.forEach((line, index) => {
      if (index) title.append(document.createElement('br'));
      const span = document.createElement('span'); span.textContent = line;
      if (index === lines.length - 1) span.className = 'gradient-text';
      title.append(span);
    });
    $('#heroSubtitle').textContent = text(content.heroSubtitle || demoContent.heroSubtitle);
  }
  function renderPrograms() {
    const grid = $('#programGrid'); grid.replaceChildren();
    const list = Array.isArray(content.programs) ? content.programs : [];
    $('#emptyPrograms').hidden = list.length > 0;
    list.forEach(program => {
      const card = make('article', 'product-card');
      const top = make('div', 'product-top');
      top.append(make('div', 'product-icon', text(program.name || 'Z').slice(0, 2).toUpperCase()));
      top.append(make('span', 'product-category', program.category || 'برنامج'));
      card.append(top, make('h3', '', program.name), make('p', '', program.description));
      const bottom = make('div', 'product-bottom'); bottom.append(make('span', 'product-version', program.version || 'Zyntorix'));
      const href = program.downloadUrl || program.fileUrl || program.url || '';
      const button = make('a', 'download-button', href ? 'تحميل البرنامج ↓' : 'قريباً');
      if (href) { button.href = new URL(href, `${API_BASE || window.location.origin}/`).href; button.target = '_blank'; button.rel = 'noopener noreferrer'; }
      else { button.setAttribute('aria-disabled', 'true'); button.style.opacity = '.55'; }
      bottom.append(button); card.append(bottom); grid.append(card);
    });
  }
  function formatDate(value) {
    if (!value) return '';
    try { return new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(`${String(value).slice(0, 10)}T12:00:00`)); }
    catch { return String(value); }
  }
  function renderPosts() {
    const grid = $('#postGrid'); grid.replaceChildren();
    const list = Array.isArray(content.posts) ? content.posts : [];
    $('#emptyPosts').hidden = list.length > 0;
    $('#newsCounter').textContent = `${list.length} ${list.length === 1 ? 'منشور' : 'منشورات'}`;
    [...list].reverse().forEach(post => {
      const card = make('article', 'post-card');
      const meta = make('div', 'post-meta'); meta.append(make('span', 'post-tag', post.category || 'تحديث')); meta.append(make('span', '', 'ZYNTORIX / NEWS'));
      card.append(meta, make('h3', '', post.title), make('p', '', post.body), make('div', 'post-date', formatDate(post.date)));
      grid.append(card);
    });
  }
  async function loadSharedContent() {
    if (!API_BASE) return;
    try {
      const response = await fetch(`${API_BASE.replace(/\/$/, '')}/api/content`, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json(); const value = payload.content || payload;
      content = {
        heroTitle: value.heroTitle ?? value.hero?.title ?? demoContent.heroTitle,
        heroSubtitle: value.heroSubtitle ?? value.hero?.subtitle ?? demoContent.heroSubtitle,
        programs: Array.isArray(value.programs) ? value.programs : [],
        posts: Array.isArray(value.posts) ? value.posts : []
      };
      renderAll();
    } catch (error) {
      console.warn('Zyntorix API unavailable; showing preview content.', error);
      toast('تعذر الاتصال بالخادم؛ المعروض محتوى تجريبي.');
    }
  }
  function renderAll() { setHero(); renderPrograms(); renderPosts(); }
  $('#currentYear').textContent = new Date().getFullYear();
  renderAll();
  loadSharedContent();
})();
