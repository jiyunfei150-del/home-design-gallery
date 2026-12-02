(() => {
  'use strict';
  const data=window.HOME_DESIGN;
  const furnitureStudy=window.FURNITURE_STUDY||{images:[]};
  const colors={chinese:['#a38967','#ece8db','#a8b5a5'],european:['#e5daca','#b7a997','#c7ae87'],oak:['#d4bb8d','#eee9dd','#b6bca6'],minimal:['#e6e3da','#bdc0b7','#4b514a'],american:['#e1d5bd','#a48257','#7d8b70'],japanese:['#d4c6a6','#eee9dc','#aca98e']};
  const copy={public:'用适中沙发和地毯聚合观影区，餐区与入户保持独立使用；四人餐桌不占主要通道。',bedrooms:'B作主卧、C作次卧、A作书房兼客房。三个房间分别呈现，床柜尺寸仍需按现场复核。',wet:'小厨房以简洁台面为主；客卫先满足基本功能，主卫研究紧凑淋浴，不做奢侈大浴缸。',balcony:'家政与休闲分在两端，中段留空。半开放状态、洗衣位和排水均为待现场确认的概念。'};
  const state={style:'chinese',room:'all',mode:'style',viewing:[],index:0};
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const dialog=$('#lightbox'); let lastFocus=null;
  const findStyle=k=>data.styles.find(x=>x.key===k);
  const findBoard=k=>data.boards.find(x=>x.key===k);
  const galleryImages=()=>state.mode==='room'?data.images.filter(x=>x.board===state.room).sort((a,b)=>a.id.localeCompare(b.id)):data.images.filter(x=>x.style===state.style&&(state.room==='all'||x.board===state.room)).sort((a,b)=>a.id.localeCompare(b.id));
  const labelOf=x=>x.id==='floorplan'?'原始户型图':x.version==='v3'?'家具重设计 · '+x.name+' · '+x.tag:findStyle(x.style).name+' · '+x.title+'（上一版）';
  function render(){
    const style=findStyle(state.style), compare=state.mode==='room';
    $$('#styles button').forEach(b=>{b.classList.toggle('active',b.dataset.style===state.style);b.setAttribute('aria-pressed',String(b.dataset.style===state.style));});
    $('#styles').hidden=compare;
    $('#style-note').innerHTML=compare?'<strong>同空间，横向比较</strong><span>六种风格保持相同功能定位，重点比较配色、柜门、家具轮廓与软装，不把渲染差异当作真实户型变化。</span>':`<strong>${style.name} · ${style.tag}</strong><span>${style.advice}</span>`;
    $('#rooms').innerHTML=(compare?[]:[{key:'all',name:'全屋'}]).concat(data.boards).map(b=>`<button class="room-button ${state.room===b.key?'active':''}" data-room="${b.key}" aria-pressed="${state.room===b.key}">${b.name}</button>`).join('');
    const imgs=galleryImages();
    $('#gallery-heading').textContent=compare?findBoard(state.room).name+' · 六种风格对照':style.name+' · '+(state.room==='all'?'全屋方案':findBoard(state.room).name);
    $('#gallery-count').textContent=`${imgs.length} 张图板 · 点击放大`;
    $('#gallery').innerHTML=imgs.map(x=>`<article class="gallery-card"><div class="poster"><button class="image-open" data-image="${x.id}" aria-label="放大${labelOf(x)}"><img src="${x.src}" width="${x.width}" height="${x.height}" loading="lazy" decoding="async" alt="${labelOf(x)}，包含${x.rooms.join('、')}的概念效果图"></button><span class="poster-hint">点击放大看细节</span></div><div class="card-copy"><div class="card-top"><h4>${compare?findStyle(x.style).name:x.title}</h4><span class="card-label">${compare?x.title:'风格意向'}</span></div><div class="room-list">${x.rooms.join(' ／ ')}</div><p>${copy[x.board]}</p><div class="card-links"><button data-image="${x.id}">放大图板</button><a href="${x.src}" target="_blank" rel="noopener">全尺寸图</a></div></div></article>`).join('');
    $$('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===state.mode);b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));});
    try{sessionStorage.setItem('home-design-view',JSON.stringify({style:state.style,room:state.room,mode:state.mode}));}catch{}
  }
  function updateViewer(){
    const x=state.viewing[state.index];
    $('#viewer-title').textContent=labelOf(x);$('#viewer-index').textContent=`${state.index+1} / ${state.viewing.length} · 概念图中的位置与尺度不作为施工依据`;
    $('#viewer-image').src=x.src;$('#viewer-image').alt=labelOf(x);$('#original-link').href=x.src;
    $('#image-viewer').classList.remove('zoom');$('#zoom-button').setAttribute('aria-pressed','false');$('#zoom-button').textContent='查看细节';
    $('#previous-image').disabled=state.viewing.length<2;$('#next-image').disabled=state.viewing.length<2;
  }
  function openImage(id){
    const x=id==='floorplan'?{id,src:'assets/floorplan.webp'}:furnitureStudy.images.find(x=>x.id===id)||data.images.find(x=>x.id===id);if(!x)return;
    const visible=x.version==='v3'?furnitureStudy.images:galleryImages();state.viewing=id==='floorplan'?[x]:visible.some(v=>v.id===id)?visible:[x];state.index=state.viewing.findIndex(v=>v.id===id);lastFocus=document.activeElement;updateViewer();dialog.showModal();document.body.style.overflow='hidden';$('#close-viewer').focus();
  }
  function closeImage(){dialog.close();}
  function shift(n){state.index=(state.index+n+state.viewing.length)%state.viewing.length;updateViewer();}
  $('#styles').innerHTML=data.styles.map(s=>`<button class="style-button" data-style="${s.key}" aria-pressed="false"><span class="swatches" aria-hidden="true">${colors[s.key].map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${s.name}</b><small>${s.tag}</small></button>`).join('');
  const directory=[['客厅','public'],['餐区','public'],['玄关','public'],['B主卧 · 19㎡','bedrooms'],['C次卧 · 12㎡','bedrooms'],['A书房兼客房 · 7.8㎡','bedrooms'],['厨房 · 5.3㎡','wet'],['客卫A · 2.9㎡','wet'],['主卫B · 4.7㎡','wet'],['阳台 · 11.6㎡','balcony']];
  $('#room-directory').innerHTML=directory.map(([name,board])=>`<button class="directory-button" data-directory="${board}">${name}</button>`).join('');
  document.addEventListener('click',e=>{
    const image=e.target.closest('[data-image]');if(image){openImage(image.dataset.image);return;}
    const style=e.target.closest('[data-style]');if(style){state.style=style.dataset.style;render();return;}
    const room=e.target.closest('[data-room]');if(room){state.room=room.dataset.room;render();return;}
    const mode=e.target.closest('[data-mode]');if(mode){state.mode=mode.dataset.mode;if(state.mode==='room'&&state.room==='all')state.room='public';render();return;}
    const directory=e.target.closest('[data-directory]');if(directory){state.room=directory.dataset.directory;state.mode='style';render();$('#explore').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  });
  $('#close-viewer').addEventListener('click',closeImage);$('#previous-image').addEventListener('click',()=>shift(-1));$('#next-image').addEventListener('click',()=>shift(1));
  $('#zoom-button').addEventListener('click',()=>{const z=$('#image-viewer').classList.toggle('zoom');$('#zoom-button').setAttribute('aria-pressed',String(z));$('#zoom-button').textContent=z?'适应屏幕':'查看细节';});
  dialog.addEventListener('click',e=>{if(e.target===dialog)closeImage();});dialog.addEventListener('close',()=>{document.body.style.overflow='';lastFocus?.focus();});
  document.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='ArrowLeft'){e.preventDefault();shift(-1);}if(e.key==='ArrowRight'){e.preventDefault();shift(1);}});
  try{const s=JSON.parse(sessionStorage.getItem('home-design-view'));if(s&&data.styles.some(v=>v.key===s.style)&&['style','room'].includes(s.mode)&&['all',...data.boards.map(v=>v.key)].includes(s.room)){Object.assign(state,s);if(state.mode==='room'&&state.room==='all')state.room='public';}}catch{}
  $('#furniture-gallery').innerHTML=furnitureStudy.images.map(x=>`<article class="furniture-card"><button class="image-open" data-image="${x.id}" aria-label="放大${x.name}家具组合"><img src="${x.src}" width="${x.width}" height="${x.height}" loading="lazy" decoding="async" alt="${x.name}家具组合：${x.furniture.join('、')}"><span class="poster-hint">点击放大看家具</span></button><div class="furniture-card-copy"><div class="furniture-card-title"><h3>${x.name}</h3><span>客厅重设计</span></div><div class="furniture-tag">${x.tag}</div><ul class="furniture-list">${x.furniture.map(f=>`<li>${f}</li>`).join('')}</ul><p class="layout-note"><strong>摆位意向：</strong>${x.layout}</p></div></article>`).join('');
  render();
})();
