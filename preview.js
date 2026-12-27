const language=document.querySelector('#lang');
const previewNames = {fa:['ویترین','دفتر قهوه','پوستر','دو فنجان'], en:['Showcase','Coffee journal','Posters','For two']};
const linkIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
function update(lang) {
  const fa=lang==='fa';
  document.documentElement.lang=lang;
  document.documentElement.dir=fa?'rtl':'ltr';
  document.querySelector('h1').textContent=fa?'منوی قهوه':'Coffee menus';
  document.title=fa?'منشن | چهار طرح منوی قهوه':'Mention | Four coffee menus';
  document.querySelector('header span').textContent=fa?'قیمت‌ها نمونه‌اند':'Sample prices';
  language.textContent=fa?'English':'فارسی';
  language.lang=fa?'en':'fa';
  const qr=document.querySelector('#qr');
  qr.title=fa?'ساخت کد QR':'Make QR cards';
  qr.setAttribute('aria-label',qr.title);
  qr.href=fa?'qr.html':'qr.html?lang=en';
  document.querySelectorAll('section').forEach((section,i)=>{
    const link=section.querySelector('a');
    const frame=section.querySelector('iframe');
    const name=previewNames[lang][i];
    tabs[i].textContent=name;
    link.innerHTML='<span>'+name+'</span>'+linkIcon;
    link.title=fa?'نمای کامل '+name:'Open '+name;
    frame.title=name;
    const url=new URL(link.href);
    if(fa) url.searchParams.delete('lang');else url.searchParams.set('lang','en');
    link.href=url.href;
    if(frame.src!==link.href) frame.src=link.href;
  });
}
const tabs=document.querySelectorAll('#variants button');
tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));
  document.querySelectorAll('section').forEach((s,j)=>s.classList.toggle('active',i===j));
}));
language.addEventListener('click',()=>update(language.lang));
update(new URLSearchParams(location.search).get('lang')==='en'?'en':'fa');
