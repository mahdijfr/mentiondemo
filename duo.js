// Both photographs use the same camera. Trace one outline, in their shared 780 × 1140 frame.
const rim = 'M78 141 L80 118 C102 46 264 28 386 27 C513 28 682 52 689 129 L690 146 Q737 175 732 220 C731 235 764 268 697 315 L634 959 Q637 980 629 997 L625 1026 C593 1133 216 1136 162 1041 L148 997 Q137 976 135 941 L67 314 Q13 283 33 239 Q29 180 43 170 Z';
const folds = new Set(['black']);
const inviteButton = (id='') => `<button class="invite" data-invite="${id}">
  ${identity.symbol}<span>${t('دعوت به قهوه','Invite for coffee')}</span>${icon('arrow')}</button>`;

function forTwo(){
  const stripe = typeof pair==='undefined' ? [] : pair;
  return `<div class="duo-cover">
    ${masthead().replace(brand,`<span class="tagline">${identity.slogan}</span>`)}
    <div class="duo-print">
      <div class="big-word" role="img" aria-label="منشن · Mention">${identity.word}</div>
      <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
        <clipPath id="sleeve" clipPathUnits="objectBoundingBox"><path transform="scale(${1/780} ${1/1140})" d="${rim}"/></clipPath>
      </defs></svg>
      <button class="cheers" data-invite="" aria-label="${t('ساخت دعوت‌نامه با لیوان منشن','Make a Mention cup invitation')}">
        ${identity.loop}${identity.curl}
        ${stripe.map(src=>`<span><img src="${src}" width="780" height="1140" alt=""></span>`).join('')}
      </button>
    </div>
    ${inviteButton()}
  </div>
  <div class="duo-menu">
    <div class="duo-head"><h1>${t('منوی قهوه','Coffee menu')}</h1><button data-unfold>${unfoldText()}</button></div>
    ${categories.map((g,i)=>`<section class="fold ${g}-fold">
      <h2><button class="band" data-fold="${g}" aria-controls="${g}-list" aria-expanded="${folds.has(g)}">
        <span class="band-art" style="--cut:${-i*100}%">${identity.ribbon}</span>
        ${groupName(g)}<small>(${number(drinks.filter(d=>d.group===g).length)})</small>
        <span class="cross" aria-hidden="true"></span>
      </button></h2>
      <div id="${g}-list" class="slip" ${folds.has(g)?'':'hidden'}>
        ${drinks.filter(d=>d.group===g).map(d=>`<article>
          <button class="duo-drink" data-open="${d.id}">
            <span><strong>${label(d.id)}</strong><small lang="${t('en','fa')}">${d[t('en','fa')][0]}</small></span>
            <span class="leader"></span>${price(d)}
          </button>${heart(d.id)}</article>`).join('')}
      </div>
    </section>`).join('')}
    <footer>${brand}</footer>
  </div>`;
}
function unfoldText(){
  return folds.size===categories.length?t('بستن همه','Close all'):t('نمایش همه','Open all');
}
function duoClick(button){
  const a=button.dataset;
  if('invite' in a) composeInvite(a.invite);
  if(!('fold' in a || 'unfold' in a)) return;
  const allOpen=folds.size===categories.length;
  for(const band of main.querySelectorAll('[data-fold]')){
    const id=band.dataset.fold;
    if(a.fold && a.fold!==id) continue;
    const show=a.fold?!folds.has(id):!allOpen;
    if(show) folds.add(id); else folds.delete(id);
    band.setAttribute('aria-expanded',show);
    document.getElementById(id+'-list').hidden=!show;
  }
  main.querySelector('[data-unfold]').textContent=unfoldText();
}

async function composeInvite(id){
  const drink=id?label(id):t('قهوه','coffee');
  openPanel(`<div class="composer">
    <h2 id="dialog-title">${t('دعوت به قهوه','Invite for coffee')}</h2>
    <img width="1080" height="1350" alt="${t('پیش‌نمایش دعوت‌نامه','Invitation preview')}">
    <div class="invite-options">
      <label>${identity.symbol}<input type="text" dir="auto" spellcheck="false" maxlength="24" autocomplete="off"
        placeholder="${t('اسم دوستت','Your friend’s name')}" aria-label="${t('اسم دوستت','Your friend’s name')}"></label>
      <a download="mention-invitation.png">${t('ذخیرهٔ دعوت‌نامه','Save invitation')}</a>
      <p role="status">${t('برای ذخیره می‌توانی تصویر را هم لمس کنی و نگه داری.','You can also press and hold the image to save it.')}</p>
    </div></div>`);
  const field=dialog.querySelector('input');
  const preview=dialog.querySelector('img');
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1350;
  const link=dialog.querySelector('a');
  const status=dialog.querySelector('p');
  const cup=main.querySelector('.cheers span:last-child img');
  let url,revision=0;
  const unavailable=()=>{status.textContent=t('تصویر بارگیری نشد. صفحه را دوباره باز کنید.','Image unavailable. Reload the page and try again.')};
  dialog.addEventListener('close',()=>{
    if(url) URL.revokeObjectURL(url);
    field.closest('.composer').remove();
  },{once:true});
  try{
    await Promise.all([cup.decode(),document.fonts.load('800 64px Vazir','قهوه'),document.fonts.load('800 64px DM')]);
    if(!preview.isConnected) return;
    field.oninput=()=>{
      const current=++revision;
      link.removeAttribute('href');
      drawInvite(canvas,cup,field.value.trim().replace(/^@+/,''),drink);
      canvas.toBlob(blob=>{
        if(!preview.isConnected || current!==revision) return;
        if(!blob) return unavailable();
        if(url) URL.revokeObjectURL(url);
        url=URL.createObjectURL(blob);
        preview.src=link.href=url;
      },'image/png');
    };
    field.oninput();
  }catch{ unavailable(); }
}

// Draw with the same letterforms and cup outline as the cover. No network or storage.
function drawInvite(canvas,cup,name,drink){
  const ctx=canvas.getContext('2d');
  const colors=getComputedStyle(root);
  const ink=colors.getPropertyValue('--pine'),sky=colors.getPropertyValue('--sky');
  const orange=colors.getPropertyValue('--sun');
  function mark(key,x,y,w,color){
    const svg=new DOMParser().parseFromString(identity[key],'image/svg+xml').documentElement;
    const [left,top,width]=svg.getAttribute('viewBox').split(' ').map(Number);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w/width,w/width);
    ctx.translate(-left,-top);
    ctx.fillStyle=color;
    ctx.fill(new Path2D(svg.querySelector('path').getAttribute('d')),'evenodd');
    ctx.restore();
  }
  function line(text,y,size,width,dir=t('rtl','ltr')){
    ctx.direction=dir;
    ctx.textAlign='center';
    ctx.fillStyle=ink;
    ctx.font='800 '+size+'px DM,Vazir,sans-serif';
    const actual=ctx.measureText(text).width;
    if(actual>width) ctx.font='800 '+(size*width/actual)+'px DM,Vazir,sans-serif';
    ctx.fillText(text,540,y);
  }
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,1080,1350);
  mark('loop',-194,320,441,orange);
  mark('curl',795,468,465,orange);
  ctx.fillStyle=ink;
  for(let x=0;x<1080;x+=60){
    ctx.fillRect(x,0,30,43);
    ctx.fillRect(x,1307,30,43);
  }
  const who=name?'@'+name:'';
  line(who,148,74,900,'ltr');
  line(t('یه '+drink+' با هم؟',drink==='coffee'?'Coffee together?':drink+' together?'),name?250:189,84,940);
  ctx.save();
  ctx.translate(267, name?282:235);
  ctx.scale(.7,.7);
  ctx.clip(new Path2D(rim));
  ctx.drawImage(cup,0,0);
  ctx.translate(-142,0);
  line(name,804,37,151);
  ctx.restore();
  mark('word',245,1090,590,ink);
  mark('slogan',373,1217,334,ink);
}

