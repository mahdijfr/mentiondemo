const english=new URLSearchParams(location.search).get('lang')==='en';
const form=document.querySelector('form');
const input=form.querySelector('input');
const result=document.querySelector('section');
const error=document.querySelector('[role=alert]');
if(english){
  document.documentElement.lang='en';
  document.documentElement.dir='ltr';
  document.querySelector('a').href='index.html?lang=en';
  document.querySelector('a').textContent='Back to designs';
  document.querySelector('h1').textContent='Menu QR cards';
  document.querySelector('p').textContent='After hosting the menu, enter the URL of the folder containing coffee.html. Codes are made on this device. Test the links on a phone before printing.';
  form.querySelector('button').textContent='Make cards';
  input.setAttribute('aria-label','Menu folder URL');
}
const designs=[
  ['sky','ویترین','Showcase','#c7e4ff','#25422b'],
  ['forest','دفتر قهوه','Coffee journal','#25422b','#fdecd2'],
  ['print','پوستر','Posters','#af4c2f','#fdecd2'],
  ['duo','دو فنجان','For two','#fdecd2','#25422b']
];
function makeCard(url,background,ink){
  const qr=qrcode(0,'M');
  qr.addData(url);
  qr.make();
  const n=qr.getModuleCount();
  let path='';
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(qr.isDark(y,x)) path+='M'+x+' '+y+'h1v1h-1Z';
  const stripes=Array.from({length:15},(_,i)=>`<rect x="${i*20}" width="10" height="14"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 300 400">
    <rect width="300" height="400" fill="${background}"/><g fill="${ink}">${stripes}</g>
    <g color="${ink}">${identity.mention.replace('<svg ','<svg x="52" y="46" width="196" height="41" ')}</g>
    <svg x="36" y="112" width="228" height="228" viewBox="-4 -4 ${n+8} ${n+8}">
      <rect x="-4" y="-4" width="${n+8}" height="${n+8}" fill="white"/>
      <path d="${path}" fill="#152e1c"/></svg>
    <text x="150" y="373" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="2">COFFEE MENU</text></svg>`;
}
function clearCards(){
  for(const a of result.querySelectorAll('a')) URL.revokeObjectURL(a.href);
  result.replaceChildren();
  error.textContent='';
}
input.addEventListener('input',clearCards);
form.addEventListener('submit',event=>{
  event.preventDefault();
  clearCards();
  let base;
  try{
    base=new URL(input.value.trim());
    if(!['https:','http:'].includes(base.protocol)||base.username||base.password||['localhost','127.0.0.1','[::1]','0.0.0.0'].includes(base.hostname)) throw Error();
    base.pathname=base.pathname.replace(/(coffee|index)\.html$/,'').replace(/\/?$/,'/');
  }catch{
    error.textContent=english?'Use a valid web address your guests can reach from their phones.':'آدرس معتبری وارد کنید که از گوشی مهمانان باز شود.';
    return;
  }
  try{
    for(const [key,fa,en,bg,ink] of designs){
      const target=new URL('coffee.html?view='+key,base);
      const svg=makeCard(target.href,bg,ink);
      const entry=document.createElement('article');
      entry.innerHTML=svg;
      const link=document.createElement('a');
      link.textContent=english?'Save '+en+' · SVG':'ذخیرهٔ '+fa+' · SVG';
      link.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
      link.download='mention-'+key+'.svg';
      entry.append(link);
      result.append(entry);
    }
  }catch(exception){
    clearCards();
    console.error(exception);
    error.textContent=english?'Could not make the QR cards. Check that the menu files are together and try a shorter address.':'ساخت کارت‌ها انجام نشد. فایل‌های منو را کنار هم قرار دهید و با آدرس کوتاه‌تری امتحان کنید.';
  }
});
