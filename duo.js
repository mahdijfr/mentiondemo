// Both photographs use the same camera. Trace one outline, in their shared 780 × 1140 frame.
const rim = 'M78 141 L80 118 C102 46 264 28 386 27 C513 28 682 52 689 129 L690 146 Q737 175 732 220 C731 235 764 268 697 315 L634 959 Q637 980 629 997 L625 1026 C593 1133 216 1136 162 1041 L148 997 Q137 976 135 941 L67 314 Q13 283 33 239 Q29 180 43 170 Z';
const folds = new Set(['black']);
const inviteButton = (id='') => `<button class="invite" data-invite="${id}">
  ${identity.symbol}<span>${t('دعوت به قهوه','Invite for coffee')}</span>${icon('arrow')}</button>`;

function cupPair(){
  const stripe = typeof pair==='undefined' ? [] : pair;
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <clipPath id="sleeve" clipPathUnits="objectBoundingBox"><path transform="scale(${1/780} ${1/1140})" d="${rim}"/></clipPath>
  </defs></svg>
  ${stripe.map((src,i)=>`<span><img class="cup-photo" data-cup="${i}" alt="" src="${src}" width="780" height="1140"></span>`).join('')}`;
}
function forTwo(){
  return `<div class="duo-cover">
    ${masthead().replace(brand,`<span class="tagline">${mode==='blue'&&signature?identity.symbol:identity.slogan}</span>`)}
    <div class="duo-print">
      <div class="big-word" role="img" aria-label="منشن · Mention">${mode==='blue'&&signature?identity.mention:identity.word}</div>
      <button class="cheers" data-invite="" aria-label="${t('ساخت دعوت‌نامه با لیوان منشن','Make a Mention cup invitation')}">
        ${identity.loop}${identity.curl}
        ${cupPair()}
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
  openPanel(`<div class="composer">
    <h2 id="dialog-title">${t('دعوت به قهوه','Invite for coffee')}</h2>
    <img width="1080" height="1350" alt="${t('پیش‌نمایش دعوت‌نامه','Invitation preview')}">
    <div class="invite-options">
      ${mode==='duo'?'':`<label class="coffee-picker">${icon('black')}
        <select aria-label="${t('انتخاب قهوه برای دعوت‌نامه','Coffee for the invitation')}">
          <option value="">${t('قهوه','Coffee')}</option>
          ${drinks.map(d=>`<option value="${d.id}" ${d.id===id?'selected':''}>${label(d.id)}</option>`).join('')}
        </select></label>`}
      <label>${identity.symbol}<input type="text" dir="auto" spellcheck="false" maxlength="24" autocomplete="off"
        placeholder="${t('اسم دوستت','Your friend’s name')}" aria-label="${t('اسم دوستت','Your friend’s name')}"></label>
      <a download="mention-invitation.png">${t('ذخیرهٔ دعوت‌نامه','Save invitation')}</a>
      <p role="status">${t('برای ذخیره می‌توانی تصویر را هم لمس کنی و نگه داری.','You can also press and hold the image to save it.')}</p>
    </div></div>`);
  const field=dialog.querySelector('input');
  const picker=dialog.querySelector('select');
  const preview=dialog.querySelector('img');
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1350;
  const link=dialog.querySelector('a');
  const status=dialog.querySelector('p');
  const cup=main.querySelector('[data-cup="1"]');
  let url,revision=0;
  const unavailable=()=>{status.textContent=t('تصویر بارگیری نشد. صفحه را دوباره باز کنید.','Image unavailable. Reload the page and try again.')};
  dialog.addEventListener('close',()=>{
    if(url) URL.revokeObjectURL(url);
    field.closest('.composer').remove();
  },{once:true});
  try{
    const type=signature?['800 64px Baloo','800 64px Jakarta']:['800 64px Vazir','800 64px DM'];
    await Promise.all([cup.decode(),document.fonts.load(type[0],'قهوه'),document.fonts.load(type[1],'Coffee'),
      !signature && mode!=='duo' && document.fonts.load('64px Lalezar','قهوه')]);
    if(!preview.isConnected) return;
    field.oninput=()=>{
      const current=++revision;
      link.removeAttribute('href');
      const selected=picker?picker.value:id;
      const drink=selected?label(selected):t('قهوه','coffee');
      drawInvite(canvas,cup,field.value.trim().replace(/^@+/,''),drink);
      canvas.toBlob(blob=>{
        if(!preview.isConnected || current!==revision) return;
        if(!blob) return unavailable();
        if(url) URL.revokeObjectURL(url);
        url=URL.createObjectURL(blob);
        preview.src=link.href=url;
      },'image/png');
    };
    if(picker) picker.onchange=field.oninput;
    field.oninput();
  }catch{ unavailable(); }
}

// Draw with the same letterforms and cup outline as the cover. No network or storage.
function drawInvite(canvas,cup,name,drink){
  const ctx=canvas.getContext('2d');
  const colors=getComputedStyle(body);
  const fresh=mode!=='duo';
  const ink=colors.getPropertyValue(fresh?'--midnight':'--pine'),sky=colors.getPropertyValue('--sky');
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
  function line(text,y,size,width,dir=t('rtl','ltr'),display=false){
    ctx.direction=dir;
    ctx.textAlign='center';
    ctx.fillStyle=ink;
    const font=pt=>signature?'800 '+pt+'px Jakarta,Baloo,Vazir,sans-serif':
      display && fresh && lang==='fa'?pt+'px Lalezar':'800 '+pt+'px DM,Vazir,sans-serif';
    ctx.font=font(size);
    const actual=ctx.measureText(text).width;
    if(actual>width) ctx.font=font(size*width/actual);
    ctx.fillText(text,540,y);
  }
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,1080,1350);
  mark('loop',-194,320,441,orange);
  mark('curl',795,468,465,orange);
  ctx.fillStyle=fresh?orange:ink;
  for(let x=0;x<1080;x+=60){
    ctx.fillRect(x,0,30,43);
    ctx.fillRect(x,1307,30,43);
  }
  const who=name?'@'+name:'';
  line(who,148,74,900,'ltr');
  line(t('یه '+drink+' با هم؟',drink==='coffee'?'Coffee together?':drink+' together?'),name?250:189,fresh?100:84,940,undefined,true);
  ctx.save();
  ctx.translate(267, name?282:235);
  ctx.scale(.7,.7);
  ctx.clip(new Path2D(rim));
  ctx.drawImage(cup,0,0);
  ctx.translate(-142,0);
  line(name,804,37,151);
  ctx.restore();
  mark('word',245,1090,590,fresh?orange:ink);
  mark('slogan',373,1217,334,ink);
}

