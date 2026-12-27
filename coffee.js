const params = new URLSearchParams(location.search);
const modes = ['sky', 'forest', 'print', 'duo', 'blue', 'together', 'blue-type', 'together-type'];
const view = modes.includes(params.get('view')) ? params.get('view') : 'sky';
const signature = view.endsWith('-type');
const mode = view.replace(/-type$/,'');
const hasInvite = ['duo','blue','together'].includes(mode);
const isPairMenu = mode==='duo'||mode==='blue';
const isShowcase = mode==='sky'||mode==='together';
const body = document.body;
const root = document.documentElement;
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const saved = new Set();
const categories = ['black', 'milk', 'ice'];
const featured = ['iced', 'flat', 'cappuccino'];
const order = ['tonic', 'iced', 'cold', 'espresso', 'americano', 'cortado', 'cappuccino', 'latte', 'flat'];
let lang = params.get('lang') === 'en' ? 'en' : 'fa';
let category = 'all';
let page = 0;
const t = (fa, en) => lang === 'fa' ? fa : en;
const groupName = id => ({
  all: t('همه','All'), black: t('کلاسیک','Classic'), milk: t('با شیر','With milk'), ice: t('سرد','Iced')
})[id];
const get = id => drinks.find(d => d.id === id);
const number = n => n.toLocaleString(t('fa-IR','en-US'));
const price = d => `<span class="price"><bdi>${number(d.price)}</bdi> <small>${t('تومان','toman')}</small></span>`;
const iconPaths = {
  heart:'<path d="M20.5 5.9a5.4 5.4 0 0 0-7.7 0l-.8.9-.9-.9a5.4 5.4 0 0 0-7.7 7.6l8.6 8 8.5-8a5.3 5.3 0 0 0 0-7.6Z"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  list:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c5.4 4.7 5.4 14.3 0 19-5.4-4.7-5.4-14.3 0-19Z"/>',
  black:'<path d="M3 8h14v4a7 7 0 0 1-14 0zm14 1h2a3 3 0 0 1 0 6h-2M2 21h17M8 3v1m4-1v1"/>',
  milk:'<path d="M6 3h7v4l4 4v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9l2-4zm0 4h7M4 12h13M5 3h9"/>',
  ice:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M7 18l1-4-4-1m16-2-4-1 1-4"/>'
};
const icon = name => `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
const picture = d => `<span class="cup cup${d.photo}" aria-hidden="true"></span>`;
const brand = `<span class="brand" role="img" aria-label="Mention · منشن">${identity.mention}</span>`;
const label = id => get(id)[lang][0];
const heartLabel = id => (saved.has(id) ? t('حذف از علاقه‌مندی‌ها','Remove from favorites') : t('افزودن به علاقه‌مندی‌ها','Add to favorites')) + ' · ' + label(id);
const heart = id => `<button class="favorite" data-save="${id}" aria-pressed="${saved.has(id)}" aria-label="${heartLabel(id)}">${icon('heart')}</button>`;
function masthead() {
  return `<header>
    <button class="language" data-lang lang="${t('en','fa')}" aria-label="${t('Switch to English','نمایش فارسی')}">${icon('globe')}${t('EN','فا')}</button>
    ${brand}
    <button class="saved" data-saved aria-label="${t('علاقه‌مندی‌ها','Favorites')}">${icon('heart')}<b>${saved.size ? number(saved.size) : ''}</b></button>
  </header>`;
}
function tabs(ids, active) {
  return `<nav aria-label="${t('دسته‌بندی قهوه','Coffee categories')}">${ids.map(id =>
    `<button data-group="${id}" aria-pressed="${id === active}">${mode === 'print' ? icon(id) : ''}${groupName(id)}</button>`).join('')}</nav>`;
}
function feature() {
  const d = get(featured[page]);
  return `<button class="spotlight" data-open="${d.id}">
    <span class="feature-text"><strong>${label(d.id)}</strong>${otherName(d)}${price(d)}
    <span class="more">${t('مشاهدهٔ جزئیات','View details')}${icon('arrow')}</span></span>
    <span class="feature-art">${identity.loop}${picture(d)}</span>
  </button>
  <div class="dots">${featured.map((id,i)=>`<button data-index="${i}" aria-label="${label(id)}" aria-pressed="${i === page}"></button>`).join('')}</div>`;
}
function otherName(d){
  if(mode!=='together'||!signature) return '';
  const alt=t('en','fa');
  return `<span class="second-name" lang="${alt}" dir="${t('ltr','rtl')}">${d[alt][0]}</span>`;
}
function grid() {
  return drinks.filter(d=>category==='all'||d.group===category).map(d=>`
    <article>
      <button class="product" data-open="${d.id}">
        <span class="tile tone${d.photo}">${picture(d)}</span>
        <strong>${label(d.id)}</strong>${otherName(d)}${price(d)}
      </button>
      ${heart(d.id)}
    </article>`).join('');
}
function sky() {
  return `<div class="sky-top">${masthead()}<h1 class="sr">${t('منوی قهوه','Coffee menu')}</h1>
    <div class="feature" data-swipe>${feature()}</div></div>
    <div class="catalog">${tabs(['all',...categories],category)}
    <section class="grid" aria-live="polite">${grid()}</section></div>`;
}
function together() {
  const groups=['all',...categories];
  // Keep the supplied contours inline so the gallery works over file:// too.
  const ribbon=identity.ribbon.replace('<svg ','<svg id="packaging-ribbon" width="310" height="912" ');
  const thread=`<svg viewBox="110 0 1568 310" aria-hidden="true">
    <g transform="translate(1788 0) rotate(90)">
      <use href="#packaging-ribbon"/><use href="#packaging-ribbon" y="876"/>
    </g>
  </svg>`;
  return `<div class="sky-top">${masthead()}
    <h1 class="sr">${t('منوی قهوه','Coffee menu')}</h1>
    <div class="feature" data-swipe>${feature()}</div>
    <button class="invite-strip" data-invite="${featured[page]}">
      <span class="mini-pair">${cupPair()}</span>
      <span class="strip-copy"><strong>${t('یه قهوه با هم؟','Coffee together?')}</strong>
        <span>${t('ساخت دعوت‌نامه','Make an invitation')}</span></span>
      ${icon('arrow')}
    </button>
  </div>
  <div class="catalog">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${ribbon}</defs></svg>
    <nav aria-label="${t('دسته‌بندی قهوه','Coffee categories')}">
      ${groups.map((id,i)=>`<button data-group="${id}" aria-pressed="${category===id}">
        ${groupName(id)}<span class="thread" aria-hidden="true" style="--segment:${lang==='fa'?3-i:i}">${thread}</span>
      </button>`).join('')}
    </nav>
    <section class="grid" aria-live="polite">${grid()}</section>
    <footer>${identity.slogan}</footer>
  </div>`;
}
function row(d) {
  return `<article class="row"><button data-open="${d.id}">
    <span><strong>${label(d.id)}</strong><small>${d[lang][1]}</small></span>
    ${price(d)}${icon('next')}</button></article>`;
}
function forest() {
  return `<div class="photo">${masthead()}
    <div class="caption"><h1>${t('منوی قهوه','Coffee')}</h1>
      <span lang="${t('en','fa')}">${t('Coffee menu','منوی قهوه')}</span>
    </div></div>
    <div class="journal">${tabs(categories,category==='all'?'black':category)}
    ${categories.map(g=>`<section id="${g}"><h2>${icon(g)}${groupName(g)}</h2>
      ${drinks.filter(d=>d.group===g).map(row).join('')}</section>`).join('')}
    <footer>${identity.symbol}${identity.slogan}</footer></div>`;
}
function posterBody() {
  const d = get(order[page]);
  const alt = t('en','fa');
  return `<div class="poster-page" aria-live="polite">
    <h1>${label(d.id)}</h1>
    <p lang="${alt}">${d[alt][0]}</p>
    <button class="portrait" data-open="${d.id}" aria-label="${label(d.id)}">${identity.curl}${picture(d)}</button>
    <div class="poster-info"><p>${d[lang][1]}</p>${price(d)}</div></div>
    <div class="pager"><button data-step="-1" aria-label="${t('قبلی','Previous')}">${icon('arrow')}</button>
    <button data-step="1" aria-label="${t('بعدی','Next')}">${icon('arrow')}</button></div>
    <div class="poster-controls">${heart(d.id)}
    <button class="info" data-open="${d.id}">${t('جزئیات قهوه','Drink details')}${icon('arrow')}</button>
    <button class="contents" data-list aria-label="${t('فهرست قهوه‌ها','Coffee index')}">${icon('list')}<span class="counter" dir="ltr">${number(page+1)} / ${number(order.length)}</span></button></div>`;
}
function printMenu() {
  return `${masthead()}<div class="poster" data-swipe>${posterBody()}</div>
    ${tabs(categories,get(order[page]).group)}`;
}
function setTone() {
  const palette = ['#af4c2f','#c7e4ff','#25422b','#fdecd2','#af4c2f','#25422b','#c7e4ff','#af4c2f','#fdecd2'];
  const color = mode==='print'?palette[page]:mode==='duo'?'#fdecd2':mode==='forest'?'#162e21':'#c7e4ff';
  body.style.setProperty('--tone',color);
  body.classList.toggle('light', color==='#c7e4ff'||color==='#fdecd2');
  document.querySelector('meta[name=theme-color]').content=color;
}
function render() {
  root.lang=lang;
  root.dir=t('rtl','ltr');
  body.className=mode==='blue'?'duo edition blue':mode==='together'?'edition together':mode;
  body.classList.toggle('signature',signature);
  document.title=t('منوی قهوه | منشن','Coffee menu | Mention');
  setTone();
  main.innerHTML=({sky,forest,print:printMenu,duo:forTwo,blue:forTwo,together})[mode]();
  if (mode==='forest') syncJournal();
}
function selectGroup(id) {
  category=id;
  for (const b of main.querySelectorAll('[data-group]')) b.setAttribute('aria-pressed',b.dataset.group===id);
}
function syncJournal() {
  const y=main.querySelector('nav').getBoundingClientRect().bottom+36;
  const bottom=scrollY>0 && scrollY+innerHeight >= root.scrollHeight-2;
  const current=bottom?'ice':categories.filter(id=>document.getElementById(id).getBoundingClientRect().top<=y).pop() || 'black';
  if(current!==category) selectGroup(current);
}
function changePage(i) {
  const size=isShowcase?featured.length:order.length;
  page=(i+size)%size;
  if(isShowcase) {
    main.querySelector('.feature').innerHTML=feature();
    if(mode==='together') main.querySelector('.invite-strip').dataset.invite=featured[page];
  } else {
    setTone();
    main.querySelector('.poster').innerHTML=posterBody();
    selectGroup(get(order[page]).group);
  }
}
function openPanel(content) {
  dialog.innerHTML=`<button class="close" data-close aria-label="${t('بستن','Close')}">${icon('close')}</button>${content}`;
  if(!dialog.open) dialog.showModal();
  else dialog.querySelector('[data-close]').focus({preventScroll:true});
  dialog.scrollTop=0;
}
function detail(id) {
  const d=get(id);
  if(isPairMenu){
    openPanel(`<div class="detail-copy duo-detail"><div class="meta">${icon(d.group)} ${groupName(d.group)} · ${number(d.ml)} ${t('میلی‌لیتر','ml')}</div>
      <h2 id="dialog-title">${label(id)}</h2><p>${d[lang][2]}</p>
      <div class="detail-actions">${price(d)}${heart(id)}</div>${inviteButton(id)}</div>`);
    return;
  }
  openPanel(`<div class="detail-art tone${d.photo}">${picture(d)}</div>
    <div class="detail-copy">
      <div class="meta">${icon(d.group)} ${groupName(d.group)} <span>·</span> ${number(d.ml)} ${t('میلی‌لیتر','ml')}</div>
      <h2 id="dialog-title">${label(id)}</h2>
      <p>${d[lang][2]}</p>
      <div class="detail-actions">${price(d)}${heart(id)}</div>
      ${hasInvite?inviteButton(id):''}
    </div>`);
}
function showList(favorites) {
  const items = favorites ? drinks.filter(d=>saved.has(d.id)) : order.map(get);
  const title=favorites?t('علاقه‌مندی‌ها','Favorites'):t('فهرست قهوه‌ها','Coffee index');
  openPanel(`<div class="collection"><h2 id="dialog-title">${title}</h2>${items.length ? items.map(d=>`
    <div class="choice"><button ${favorites?'data-open':'data-jump'}="${d.id}">${isPairMenu?icon(d.group):picture(d)}
      <span>${label(d.id)}${price(d)}</span></button>${favorites?heart(d.id):''}</div>`).join('') :
    `<p>${t('با لمس قلب کنار هر قهوه، آن را اینجا نگه دارید.','Tap the heart on a coffee to keep it here.')}</p>`}</div>`);
}
function toggleHeart(id) {
  if(saved.has(id)) saved.delete(id); else saved.add(id);
  main.querySelector('.saved b').textContent=saved.size?number(saved.size):'';
  document.querySelectorAll('[data-save]').forEach(b=>{
    if(b.dataset.save===id) {
      b.setAttribute('aria-pressed',saved.has(id));
      b.setAttribute('aria-label',heartLabel(id));
    }
  });
  if(dialog.querySelector('.collection')) {
    showList(true);
  }
}
document.addEventListener('click',e=>{
  if(e.target===dialog) {
    const r=dialog.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right) dialog.close();
    return;
  }
  const b=e.target.closest('button');
  if(!b) return;
  const a=b.dataset;
  if('lang' in a) {
    lang=t('en','fa');
    render();
    main.querySelector('[data-lang]').focus({preventScroll:true});
  }
  if('saved' in a) showList(true);
  if('list' in a) showList(false);
  if('close' in a) dialog.close();
  if(a.save) toggleHeart(a.save);
  if(a.open) detail(a.open);
  if(hasInvite) duoClick(b);
  if(a.jump) {dialog.close();changePage(order.indexOf(a.jump));}
  if(a.group) {
    if(mode==='print') changePage(order.findIndex(id=>get(id).group===a.group));
    else if(isShowcase) {
      selectGroup(a.group);
      main.querySelector('.grid').innerHTML=grid();
      const catalog=main.querySelector('.catalog');
      if(catalog.getBoundingClientRect().top<0) catalog.scrollIntoView();
    } else document.getElementById(a.group).scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
  }
  if(a.step || a.index!==undefined) {
    changePage(a.step?page+Number(a.step):Number(a.index));
    if(e.detail===0) main.querySelector(a.step?`[data-step="${a.step}"]`:`[data-index="${page}"]`).focus({preventScroll:true});
  }
});
let start;
main.addEventListener('touchstart',e=>{
  start=e.target.closest('[data-swipe]') && e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
main.addEventListener('touchend',e=>{
  if(!start) return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) changePage(page+Math.sign(dx)*t(1,-1));
},{passive:true});
document.addEventListener('keydown',e=>{
  if(dialog.open || mode!=='print' || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
  changePage(page+(e.key==='ArrowLeft'?1:-1)*t(1,-1));
});
if(hasInvite){
  if(mode==='blue'){
    folds.clear();
    folds.add('ice');
  }
  const art=document.createElement('script');
  art.src='art/pair.js';
  art.onload=render;
  art.onerror=render;
  document.head.append(art);
}else render();
if(mode==='forest') {
  addEventListener('scroll',syncJournal,{passive:true});
  addEventListener('resize',syncJournal);
}
