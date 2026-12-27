const language=document.querySelector('#lang');
const previewNames = {
  fa:['ویترین','دفتر قهوه','پوستر','دو فنجان','دو فنجان آبی','ویترین دونفره','دو فنجان آبی','ویترین دونفره'],
  en:['Showcase','Coffee journal','Posters','For two','For Two in Blue','Showcase for Two','For Two in Blue','Showcase for Two']
};
const sets = [...document.querySelectorAll('#sets button')];
const sections = [...document.querySelectorAll('main section')];
const variants = document.querySelector('#variants');
const tabs = sections.map(()=>variants.appendChild(document.createElement('button')));
const groups = {original:[0,1,2,3],fresh:[4,5],'signature-set':[6,7]};
// Keep the same menu in view when changing type on a narrow screen.
const selected = {original:0,pair:0};
let activeSet;
function selectSet(key){
  activeSet=key;
  document.body.className=key==='original'?'original':'fresh';
  const group=groups[key];
  const current=group[selected[key==='original'?'original':'pair']];
  for(const button of sets) button.setAttribute('aria-pressed',button.dataset.set===key);
  sections.forEach((section,i)=>{
    section.hidden=tabs[i].hidden=!group.includes(i);
    section.classList.toggle('active',i===current);
    tabs[i].setAttribute('aria-pressed',i===current);
  });
}
const linkIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
function update(lang) {
  const fa=lang==='fa';
  document.documentElement.lang=lang;
  document.documentElement.dir=fa?'rtl':'ltr';
  document.querySelector('h1').textContent=fa?'منوی قهوه':'Coffee menus';
  document.title=fa?'منشن | هشت طرح منوی قهوه':'Mention | Eight coffee menus';
  sets[0].textContent=fa?'چهار طرح اول':'Original four';
  sets[1].textContent=fa?'آبی و نارنجی':'Blue & orange';
  sets[2].textContent=fa?'تایپ منشن':'Mention type';
  sets[0].parentNode.setAttribute('aria-label',fa?'انتخاب مجموعه':'Select a set');
  document.querySelector('header span').textContent=fa?'قیمت‌ها نمونه‌اند':'Sample prices';
  language.textContent=fa?'English':'فارسی';
  language.lang=fa?'en':'fa';
  const qr=document.querySelector('#qr');
  qr.title=fa?'ساخت کد QR چهار طرح اول':'QR cards for the original four';
  qr.setAttribute('aria-label',qr.title);
  qr.href=fa?'qr.html':'qr.html?lang=en';
  sections.forEach((section,i)=>{
    const link=section.querySelector('a');
    const frame=section.querySelector('iframe');
    const name=previewNames[lang][i];
    tabs[i].textContent=name;
    link.innerHTML='<span>'+name+'</span>'+linkIcon;
    link.title=fa?'نمای کامل '+name:'Open '+name;
    frame.title=name+(i>=6?(fa?' با تایپ منشن':' · Mention type'):'');
    const url=new URL(link.href);
    if(fa) url.searchParams.delete('lang');else url.searchParams.set('lang','en');
    link.href=url.href;
    if(frame.src!==link.href) frame.src=link.href;
  });
}
tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
  const key=activeSet;
  selected[key==='original'?'original':'pair']=groups[key].indexOf(i);
  selectSet(key);
}));
sets.forEach(button=>button.addEventListener('click',()=>selectSet(button.dataset.set)));
const params=new URLSearchParams(location.search);
const initial=params.get('set');
selectSet(Object.hasOwn(groups,initial)?initial:'signature-set');
language.addEventListener('click',()=>update(language.lang));
update(params.get('lang')==='en'?'en':'fa');
