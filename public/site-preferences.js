(() => {
  const languageKey='portfolio-language', themeKey='portfolio-theme';
  const html=document.documentElement, body=document.body;
  const read=(key,allowed,fallback)=>{try{const v=localStorage.getItem(key);return allowed.includes(v)?v:fallback}catch{return fallback}};
  let language=read(languageKey,['en','pt-PT'],'en');
  let theme=read(themeKey,['dark','light'],'dark');
  const languageButton=document.getElementById('lang'), themeButton=document.getElementById('theme');
  const apply=()=>{
    html.dataset.language=language;html.dataset.theme=theme;html.lang=language;
    body.classList.toggle('en',language==='en');
    const themeColor=document.querySelector('meta[name="theme-color"]');
    if(themeColor)themeColor.content=theme==='dark'?'#090b10':'#f5f4ef';
    const pageTitle=html.dataset[language==='en'?'titleEn':'titlePt'];if(pageTitle)document.title=pageTitle;
    if(languageButton){languageButton.textContent=language==='en'?'PT':'EN';languageButton.setAttribute('aria-label',language==='en'?'Switch language to Portuguese':'Mudar idioma para inglês')}
    if(themeButton){const next=theme==='dark'?'light':'dark';themeButton.textContent=theme==='dark'?(language==='en'?'Light':'Claro'):(language==='en'?'Dark':'Escuro');themeButton.setAttribute('aria-label',language==='en'?(next==='light'?'Switch to light theme':'Switch to dark theme'):(next==='light'?'Ativar tema claro':'Ativar tema escuro'));themeButton.setAttribute('aria-pressed',String(theme==='dark'))}
  };
  const persist=()=>{try{localStorage.setItem(languageKey,language);localStorage.setItem(themeKey,theme)}catch{}};
  apply();
  languageButton?.addEventListener('click',()=>{language=language==='en'?'pt-PT':'en';apply();persist()});
  themeButton?.addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';apply();persist()});
  window.addEventListener('storage',event=>{if(event.key===languageKey&&(event.newValue==='en'||event.newValue==='pt-PT'))language=event.newValue;if(event.key===themeKey&&(event.newValue==='dark'||event.newValue==='light'))theme=event.newValue;if(event.key===languageKey||event.key===themeKey)apply()});
})();