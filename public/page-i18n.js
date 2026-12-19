// Shared language and theme handling for standalone pages.
// External file so the strict CSP needs no inline script hashes.
(() => {
  const body = document.body;
  const stored = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const query = new URLSearchParams(location.search).get('lang');
  const saved = stored('portfolio-language');
  const lang = (query === 'pt' || query === 'pt-PT') ? 'pt-PT'
    : query === 'en' ? 'en'
    : (saved === 'pt-PT' || saved === 'en') ? saved
    : ((navigator.language || '').toLowerCase().startsWith('pt') ? 'pt-PT' : 'en');
  const theme = stored('portfolio-theme') === 'light' ? 'light' : 'dark';

  // Case studies: #lang button, data-lang blocks, alt text and metadata.
  const caseButton = document.getElementById('lang');
  if (caseButton) {
    const titlePt = document.title;
    const titleEn = titlePt.replace('Estudo de caso', 'Case study');
    const metaDesc = document.querySelector('meta[name="description"]');
    const descPt = metaDesc ? metaDesc.content : '';
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const descEn = ogDesc ? ogDesc.content : descPt;
    document.querySelectorAll('img[data-alt-pt]').forEach((img) => { img.dataset.altEn = img.alt; });
    const applyLang = (en) => {
      body.classList.toggle('en', en);
      document.documentElement.lang = en ? 'en' : 'pt-PT';
      document.title = en ? titleEn : titlePt;
      if (metaDesc) metaDesc.content = en ? descEn : descPt;
      document.querySelectorAll('img[data-alt-pt]').forEach((img) => {
        img.alt = en ? (img.dataset.altEn || img.alt) : (img.dataset.altPt || img.alt);
      });
      caseButton.textContent = en ? 'PT' : 'EN';
    };
    body.classList.toggle('dark', theme !== 'light');
    applyLang(lang !== 'pt-PT');
    caseButton.addEventListener('click', () => {
      const en = !body.classList.contains('en');
      applyLang(en);
      save('portfolio-language', en ? 'en' : 'pt-PT');
    });
    return;
  }

  // FAQ, privacy and terms: en/pt body classes hide the other language.
  const faqButton = document.getElementById('faq-lang');
  const legalNav = document.querySelector('nav[aria-label="Idiomas"]');
  if (faqButton || legalNav) {
    const titles = {
      '/faq': ['FAQ | Leonardo Alves | Estudante de Desenvolvimento de Software', 'FAQ | Leonardo Alves | Software Development Student'],
      '/privacy': ['Política de Privacidade | Leonardo Alves', 'Privacy Policy | Leonardo Alves'],
      '/terms': ['Termos de Utilização | Leonardo Alves', 'Terms of Use | Leonardo Alves'],
    };
    const path = location.pathname.replace(/\.html$/, '');
    const pair = titles[path];
    body.classList.toggle('en', lang === 'en');
    body.classList.toggle('pt', lang === 'pt-PT');
    body.classList.toggle('dark', theme === 'dark');
    const sync = () => {
      const en = body.classList.contains('en');
      if (faqButton) faqButton.textContent = en ? 'PT' : 'EN';
      document.documentElement.lang = en ? 'en' : 'pt-PT';
      if (pair) document.title = en ? pair[1] : pair[0];
    };
    sync();
    if (faqButton) faqButton.addEventListener('click', () => {
      const en = !body.classList.contains('en');
      body.classList.toggle('en', en);
      body.classList.toggle('pt', !en);
      save('portfolio-language', en ? 'en' : 'pt-PT');
      sync();
    });
    if (legalNav) legalNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      const en = link.hash === '#en';
      body.classList.toggle('en', en);
      body.classList.toggle('pt', !en);
      save('portfolio-language', en ? 'en' : 'pt-PT');
      sync();
    }));
    return;
  }

  // 404 and thanks: single-language text swapped when English is chosen.
  if (lang !== 'en') return;
  const byId = (id) => document.getElementById(id);
  document.documentElement.lang = 'en';
  if (location.pathname.includes('thanks')) {
    document.title = 'Message sent | Leonardo Alves';
    if (byId('e')) byId('e').textContent = '16ALVES02 · CONTACT';
    if (byId('h')) byId('h').textContent = 'Thank you for your message.';
    if (byId('p')) byId('p').textContent = 'Your message has been forwarded. I will reply as soon as possible. You can also write directly to 16alves02@gmail.com.';
    if (byId('a1')) byId('a1').textContent = 'Back to the portfolio';
  } else {
    document.title = '404 - Page not found | Leonardo Alves';
    const m = document.querySelector('meta[name="description"]');
    if (m) m.content = 'Page not found on Leonardo Alves portfolio.';
    if (byId('e')) byId('e').textContent = 'ERROR 404 · PAGE NOT FOUND';
    if (byId('h')) byId('h').innerHTML = 'This page<br><span>does not exist.</span>';
    if (byId('p')) byId('p').textContent = 'The address may be incorrect or the page has moved. Return to the portfolio or check the frequently asked questions.';
    if (byId('a1')) byId('a1').textContent = 'Back to home';
    if (byId('a2')) byId('a2').textContent = 'View FAQ';
  }
})();
