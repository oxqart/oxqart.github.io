(function(){
'use strict';
const tr=(ru,en)=>document.documentElement.lang==='en'?en:ru;
const views=[...document.querySelectorAll('article.view')],main=document.querySelector('main'),header=document.querySelector('header');
const box=document.querySelector('.lightbox'),largeImage=box.querySelector('img'),closeImage=box.querySelector('[data-image-close]');
const demo=document.querySelector('.demo-dialog'),demoClose=demo.querySelector('[data-demo-close]');
let activeView=null,currentHash='',imageOpener=null,demoOpener=null,demoPage=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.body.classList.add('js-routing');
function idFromHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
function focus(el){if(!el)return;if(!el.matches('a,button,summary'))el.tabIndex=-1;el.focus({preventScroll:true});}
function destination(el){return el.matches('section,article,footer')?(el.querySelector('h1,h2')||el):el;}
function scrollToTarget(el){const top=el.getBoundingClientRect().top+window.scrollY-header.getBoundingClientRect().height-24;window.scrollTo({top:Math.max(0,top),behavior:'instant'});}
function render(initial=false){
 const id=idFromHash(),target=document.getElementById(['practice','practice-title'].includes(id)?'experience':id),view=target?.closest('article.view')||document.querySelector('article.view.is-active')||views[0];
 const changed=activeView!==view;
 const disclosure=target?.closest('details[data-concept-details]');if(disclosure)disclosure.open=true;
 if(!box.hidden)shutImage();if(demo.open)demo.close();if(adminProjectDialog.open)adminProjectDialog.close();if(diagramDialog.open)diagramDialog.close();
 views.forEach(page=>page.classList.toggle('is-active',page===view));activeView=view;
 const activeSection=view.id!=='home'?'#cases':['practice','practice-title'].includes(id)?'#experience':id==='experience'?'#experience':id==='contacts'?'#contacts':id==='cases'?'#cases':null;document.querySelectorAll('.nav a').forEach(a=>{if(activeSection&&a.hash===activeSection)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
 const finishRender=()=>{
  if(target&&target!==view){const point=destination(target);scrollToTarget(target.matches('.landing-project,.orbit-project,.concept-project,.concept-entry,.concept-entry-group')?target:point);if(!initial)focus(point);}
  else{window.scrollTo({top:0,behavior:'instant'});if(changed&&!initial)focus(view.querySelector('h1'));}
  markChapters();scheduleReel();scheduleDiagramRedraw();
 };
 if(initial)document.fonts.ready.then(()=>requestAnimationFrame(finishRender));else requestAnimationFrame(finishRender);
 currentHash=id;
}
function navigate(id){if(!document.getElementById(id))return;history.pushState({},'','#'+id);render(false);}
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="#"]');if(!a||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 const id=a.getAttribute('href').slice(1);if(!id||!document.getElementById(id))return;event.preventDefault();navigate(id);
});
window.addEventListener('popstate',()=>render(false));window.addEventListener('hashchange',()=>{if(idFromHash()!==currentHash)render(false);});
function scheduleReel(){}
let imageGroup=[],imageIndex=0;
function showImage(next){
 imageIndex=(next+imageGroup.length)%imageGroup.length;const img=imageGroup[imageIndex].querySelector('img');
 largeImage.src=imageGroup[imageIndex].dataset.zoomSrc||img.currentSrc||img.src;largeImage.alt=imageGroup[imageIndex].dataset.zoomAlt||img.alt;
 box.querySelector('.image-count').textContent=(imageIndex+1)+' / '+imageGroup.length;
 box.querySelector('[data-image-prev]').hidden=imageGroup.length<2;box.querySelector('[data-image-next]').hidden=imageGroup.length<2;
}
function openImage(button){
 imageOpener=button;const reel=button.closest('.shot-reel');imageGroup=reel?[...reel.querySelectorAll('.zoom-image')]:[button];
 showImage(imageGroup.indexOf(button));box.hidden=false;main.inert=true;header.inert=true;document.querySelector('.skip').inert=true;document.body.style.overflow='hidden';focus(closeImage);
}
function shutImage(){box.hidden=true;largeImage.removeAttribute('src');largeImage.alt='';main.inert=false;header.inert=false;document.querySelector('.skip').inert=false;document.body.style.overflow='';focus(imageOpener);}
document.querySelectorAll('.zoom-image').forEach(button=>button.addEventListener('click',()=>openImage(button)));
closeImage.addEventListener('click',shutImage);
box.querySelector('[data-image-prev]').addEventListener('click',()=>showImage(imageIndex-1));
box.querySelector('[data-image-next]').addEventListener('click',()=>showImage(imageIndex+1));
box.addEventListener('click',event=>{if(event.target===box)shutImage();});
document.addEventListener('keydown',event=>{
 if(box.hidden)return;
 if(event.key==='Escape'){event.preventDefault();shutImage();}
 else if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();showImage(imageIndex+(event.key==='ArrowRight'?1:-1));}
 else if(event.key==='Tab'){
  const buttons=[...box.querySelectorAll('button')].filter(b=>!b.hidden),i=buttons.indexOf(document.activeElement);
  event.preventDefault();focus(buttons[(i+(event.shiftKey?-1:1)+buttons.length)%buttons.length]);
 }
});
document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>{
 demoOpener=button;demoPage=document.getElementById(button.dataset.demoCase)||button.closest('article.view');
 const demoTitle=button.dataset.demoTitle||demoPage.dataset.demoTitle||tr('Демо сценария','Workflow demo'),demoSrc=button.dataset.demoSrc||demoPage.dataset.demoSrc;
 demo.querySelector('#demo-title').textContent=demoTitle;
 demo.querySelector('[data-demo-description]').textContent=button.dataset.demoDescription||demoPage.dataset.demoDescription||tr('Интерактивный прототип готовится.','Interactive prototype is in preparation.');
 const prototype=demo.querySelector('.demo-prototype'),hasPrototype=Boolean(demoSrc);
 const ownToolbar=hasPrototype&&(button.hasAttribute('data-demo-own-toolbar')||demoPage.hasAttribute('data-demo-own-toolbar'));demo.classList.toggle('has-own-toolbar',ownToolbar);demo.classList.toggle('is-prototype',hasPrototype);demo.querySelector('.demo-info').hidden=hasPrototype;prototype.hidden=!hasPrototype;
 demo.querySelector('[data-demo-bar]').textContent=hasPrototype?demoTitle+tr(' — интерактивный прототип',' — interactive prototype'):tr('Демо сценария','Workflow demo');
 demo.querySelector('#demo-status').textContent=hasPrototype?tr('Интерактивный прототип: ','Interactive prototype: ')+demoTitle:tr('Демо готовится','Demo in preparation');
 prototype.title=tr('Кликабельный прототип: ','Interactive prototype: ')+demoTitle;
 if(hasPrototype&&prototype.getAttribute('src')!==demoSrc)prototype.src=demoSrc;
 document.body.style.overflow='hidden';demo.showModal();focus(ownToolbar?prototype:demoClose);
}));
const prototypeFrame=demo.querySelector('.demo-prototype');
window.addEventListener('message',event=>{if(event.source===prototypeFrame.contentWindow&&event.data?.type==='portfolio:close-demo'&&demo.open&&!prototypeFrame.hidden)demo.close();});
demoClose.addEventListener('click',()=>demo.close());demo.addEventListener('click',event=>{if(event.target!==demo)return;const r=demo.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)demo.close();});
demo.addEventListener('close',()=>{document.body.style.overflow='';focus(demoOpener);});
demo.querySelector('[data-return-solution]').addEventListener('click',()=>{const page=demoPage;demo.close();const target=page.querySelector('.case-copy h2[id]')?.id;const solution=page.querySelector('h2[id$="solution"]')||page.querySelector('#solution');if(solution)navigate(solution.id);else if(target)navigate(target);});
document.querySelectorAll('.shot-reel:not([data-concept-gallery-stage])').forEach(view=>{
 const figure=view.closest('figure'),images=[...view.querySelectorAll('img')],buttons=[...figure.querySelectorAll('.alfa-ui button')],controls=figure.querySelector('.shot-controls'),counter=controls.querySelector('.shot-count');let index=0;
 function show(next){index=(next+images.length)%images.length;images.forEach((img,i)=>{img.classList.toggle('is-on',i===index);img.closest('.zoom-image').hidden=i!==index;});buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));counter.textContent=(index+1)+' / '+images.length;const caption=figure.querySelector('figcaption');if(images[index].dataset.label)caption.textContent=images[index].dataset.label;}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)));controls.querySelector('.reel-prev').addEventListener('click',()=>show(index-1));controls.querySelector('.reel-next').addEventListener('click',()=>show(index+1));view.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));focus(images[index].closest('.zoom-image'));});show(0);
});
function markChapters(){
 if(activeView?.id==='home'){
  let section=null;const threshold=header.getBoundingClientRect().height+64;
  ['cases','experience','contacts'].forEach(id=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=threshold)section='#'+id;});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-8)section='#contacts';
  document.querySelectorAll('.nav a').forEach(a=>{if(a.hash===section)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
 }

 if(!activeView)return;const links=[...activeView.querySelectorAll('.chapters a')];if(!links.length)return;
 let selected=links[0];const threshold=header.getBoundingClientRect().height+80;
 links.forEach(a=>{if(document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=threshold)selected=a;});
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-8)selected=links[links.length-1];
 links.forEach(a=>{if(a===selected)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
 activeView.querySelectorAll('.has-subchapters').forEach(item=>item.classList.toggle('is-current-branch',item.contains(selected)));
}
window.addEventListener('scroll',markChapters,{passive:true});window.addEventListener('resize',markChapters);

// Pins open persistent, non-modal author comments; the illustrated product is static.
const adminNoteButtons=[...document.querySelectorAll('[data-admin-note]')];
let adminNoteButton=null,adminNoteTip=null;
function hideAdminNote(restoreFocus=false){
 const opener=adminNoteButton;
 if(adminNoteTip)adminNoteTip.hidden=true;
 if(opener)opener.setAttribute('aria-expanded','false');
 adminNoteButton=null;adminNoteTip=null;
 if(restoreFocus&&opener)focus(opener);
}
function placeAdminNote(){
 if(!adminNoteButton||!adminNoteTip)return;
 const anchor=adminNoteButton.getBoundingClientRect(),tip=adminNoteTip.getBoundingClientRect(),gap=10;
 const left=Math.max(12,Math.min(innerWidth-tip.width-12,anchor.left+anchor.width/2-tip.width/2));
 const below=innerHeight-anchor.bottom>=tip.height+gap+12;
 const safeTop=adminProjectDialog.open?adminProjectDialog.querySelector('.project-gallery-bar').getBoundingClientRect().bottom:header.getBoundingClientRect().bottom;
 const top=below?anchor.bottom+gap:Math.max(safeTop+12,anchor.top-tip.height-gap);
 adminNoteTip.style.left=left+'px';adminNoteTip.style.top=top+'px';adminNoteTip.dataset.side=below?'below':'above';
 adminNoteTip.style.setProperty('--note-arrow-left',Math.max(14,Math.min(tip.width-24,anchor.left+anchor.width/2-left-5))+'px');
}
function showAdminNote(button){
 hideAdminNote();
 adminNoteButton=button;adminNoteTip=document.getElementById(button.dataset.adminNote);
 adminNoteTip.hidden=false;button.setAttribute('aria-expanded','true');placeAdminNote();
 focus(adminNoteTip.querySelector('[data-close-admin-note]'));
}
adminNoteButtons.forEach(button=>button.addEventListener('click',()=>{
 if(adminNoteButton===button)hideAdminNote();else showAdminNote(button);
}));
document.querySelectorAll('[data-close-admin-note]').forEach(button=>button.addEventListener('click',()=>hideAdminNote(true)));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&adminNoteButton){event.preventDefault();hideAdminNote(true);}});
document.addEventListener('click',event=>{if(adminNoteButton&&!event.target.closest('[data-admin-note],.admin-note-tooltip'))hideAdminNote();});
function trackAdminNote(){requestAnimationFrame(()=>{
 if(!adminNoteButton)return;
 const r=adminNoteButton.getBoundingClientRect(),pane=adminNoteButton.closest('.admin-viewport').getBoundingClientRect();
 if(r.bottom<(adminProjectDialog.open?adminProjectDialog.querySelector('.project-gallery-bar').getBoundingClientRect().bottom:header.getBoundingClientRect().bottom)||r.top>innerHeight||r.right<pane.left||r.left>pane.right)hideAdminNote();else placeAdminNote();
});}
window.addEventListener('scroll',trackAdminNote,{passive:true});window.addEventListener('resize',trackAdminNote);
document.querySelectorAll('.admin-viewport').forEach(viewport=>viewport.addEventListener('scroll',trackAdminNote,{passive:true}));

// Figura: native UI actions use official Phosphor Icons paths (MIT, @phosphor-icons/react); preserve original SVGs and product semantic states.
const brusnikaPhosphorIcons={"0b5a1a23":["DotsNine-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M76%2C60A16%2C16%2C0%2C1%2C1%2C60%2C44%2C16%2C16%2C0%2C0%2C1%2C76%2C60Zm52-16a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C128%2C44Zm68%2C32a16%2C16%2C0%2C1%2C0-16-16A16%2C16%2C0%2C0%2C0%2C196%2C76ZM60%2C112a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C60%2C112Zm68%2C0a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C128%2C112Zm68%2C0a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C196%2C112ZM60%2C180a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C60%2C180Zm68%2C0a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C128%2C180Zm68%2C0a16%2C16%2C0%2C1%2C0%2C16%2C16A16%2C16%2C0%2C0%2C0%2C196%2C180Z%22%2F%3E%3C%2Fsvg%3E"],"fbc9f23b":["Bell-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M225.29%2C165.93C216.61%2C151%2C212%2C129.57%2C212%2C104a84%2C84%2C0%2C0%2C0-168%2C0c0%2C25.58-4.59%2C47-13.27%2C61.93A20.08%2C20.08%2C0%2C0%2C0%2C30.66%2C186%2C19.77%2C19.77%2C0%2C0%2C0%2C48%2C196H84.18a44%2C44%2C0%2C0%2C0%2C87.64%2C0H208a19.77%2C19.77%2C0%2C0%2C0%2C17.31-10A20.08%2C20.08%2C0%2C0%2C0%2C225.29%2C165.93ZM128%2C212a20%2C20%2C0%2C0%2C1-19.6-16h39.2A20%2C20%2C0%2C0%2C1%2C128%2C212ZM54.66%2C172C63.51%2C154%2C68%2C131.14%2C68%2C104a60%2C60%2C0%2C0%2C1%2C120%2C0c0%2C27.13%2C4.48%2C50%2C13.33%2C68Z%22%2F%3E%3Ccircle%20cx%3D%22176%22%20cy%3D%2280%22%20r%3D%2248%22%20fill%3D%22%23F44336%22%2F%3E%3C%2Fsvg%3E"],"49d36851":["ArrowsOutSimple-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M220%2C48V96a12%2C12%2C0%2C0%2C1-24%2C0V77l-39.51%2C39.52a12%2C12%2C0%2C0%2C1-17-17L179%2C60H160a12%2C12%2C0%2C0%2C1%2C0-24h48A12%2C12%2C0%2C0%2C1%2C220%2C48ZM99.51%2C139.51%2C60%2C179V160a12%2C12%2C0%2C0%2C0-24%2C0v48a12%2C12%2C0%2C0%2C0%2C12%2C12H96a12%2C12%2C0%2C0%2C0%2C0-24H77l39.52-39.51a12%2C12%2C0%2C0%2C0-17-17Z%22%2F%3E%3C%2Fsvg%3E"],"da70bda7":["MagnifyingGlass-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M232.49%2C215.51%2C185%2C168a92.12%2C92.12%2C0%2C1%2C0-17%2C17l47.53%2C47.54a12%2C12%2C0%2C0%2C0%2C17-17ZM44%2C112a68%2C68%2C0%2C1%2C1%2C68%2C68A68.07%2C68.07%2C0%2C0%2C1%2C44%2C112Z%22%2F%3E%3C%2Fsvg%3E"],"9d199d5a":["MagnifyingGlass-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M232.49%2C215.51%2C185%2C168a92.12%2C92.12%2C0%2C1%2C0-17%2C17l47.53%2C47.54a12%2C12%2C0%2C0%2C0%2C17-17ZM44%2C112a68%2C68%2C0%2C1%2C1%2C68%2C68A68.07%2C68.07%2C0%2C0%2C1%2C44%2C112Z%22%2F%3E%3C%2Fsvg%3E"],"3b5791d6":["MagnifyingGlass-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M232.49%2C215.51%2C185%2C168a92.12%2C92.12%2C0%2C1%2C0-17%2C17l47.53%2C47.54a12%2C12%2C0%2C0%2C0%2C17-17ZM44%2C112a68%2C68%2C0%2C1%2C1%2C68%2C68A68.07%2C68.07%2C0%2C0%2C1%2C44%2C112Z%22%2F%3E%3C%2Fsvg%3E"],"5febe1ed":["DownloadSimple-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M228%2C144v64a12%2C12%2C0%2C0%2C1-12%2C12H40a12%2C12%2C0%2C0%2C1-12-12V144a12%2C12%2C0%2C0%2C1%2C24%2C0v52H204V144a12%2C12%2C0%2C0%2C1%2C24%2C0Zm-108.49%2C8.49a12%2C12%2C0%2C0%2C0%2C17%2C0l40-40a12%2C12%2C0%2C0%2C0-17-17L140%2C115V32a12%2C12%2C0%2C0%2C0-24%2C0v83L96.49%2C95.51a12%2C12%2C0%2C0%2C0-17%2C17Z%22%2F%3E%3C%2Fsvg%3E"],"9c241642":["Star-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M243%2C96a20.33%2C20.33%2C0%2C0%2C0-17.74-14l-56.59-4.57L146.83%2C24.62a20.36%2C20.36%2C0%2C0%2C0-37.66%2C0L87.35%2C77.44%2C30.76%2C82A20.45%2C20.45%2C0%2C0%2C0%2C19.1%2C117.88l43.18%2C37.24-13.2%2C55.7A20.37%2C20.37%2C0%2C0%2C0%2C79.57%2C233L128%2C203.19%2C176.43%2C233a20.39%2C20.39%2C0%2C0%2C0%2C30.49-22.15l-13.2-55.7%2C43.18-37.24A20.43%2C20.43%2C0%2C0%2C0%2C243%2C96ZM172.53%2C141.7a12%2C12%2C0%2C0%2C0-3.84%2C11.86L181.58%2C208l-47.29-29.08a12%2C12%2C0%2C0%2C0-12.58%2C0L74.42%2C208l12.89-54.4a12%2C12%2C0%2C0%2C0-3.84-11.86L41.2%2C105.24l55.4-4.47a12%2C12%2C0%2C0%2C0%2C10.13-7.38L128%2C41.89l21.27%2C51.5a12%2C12%2C0%2C0%2C0%2C10.13%2C7.38l55.4%2C4.47Z%22%2F%3E%3C%2Fsvg%3E"],"96422304":["Star-fill","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M234.29%2C114.85l-45%2C38.83L203%2C211.75a16.4%2C16.4%2C0%2C0%2C1-24.5%2C17.82L128%2C198.49%2C77.47%2C229.57A16.4%2C16.4%2C0%2C0%2C1%2C53%2C211.75l13.76-58.07-45-38.83A16.46%2C16.46%2C0%2C0%2C1%2C31.08%2C86l59-4.76%2C22.76-55.08a16.36%2C16.36%2C0%2C0%2C1%2C30.27%2C0l22.75%2C55.08%2C59%2C4.76a16.46%2C16.46%2C0%2C0%2C1%2C9.37%2C28.86Z%22%2F%3E%3C%2Fsvg%3E"],"8c97118f":["Clock-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23F44336%22%3E%3Cpath%20d%3D%22M128%2C20A108%2C108%2C0%2C1%2C0%2C236%2C128%2C108.12%2C108.12%2C0%2C0%2C0%2C128%2C20Zm0%2C192a84%2C84%2C0%2C1%2C1%2C84-84A84.09%2C84.09%2C0%2C0%2C1%2C128%2C212Zm68-84a12%2C12%2C0%2C0%2C1-12%2C12H128a12%2C12%2C0%2C0%2C1-12-12V72a12%2C12%2C0%2C0%2C1%2C24%2C0v44h44A12%2C12%2C0%2C0%2C1%2C196%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"d5abd870":["Clock-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23F44336%22%3E%3Cpath%20d%3D%22M128%2C20A108%2C108%2C0%2C1%2C0%2C236%2C128%2C108.12%2C108.12%2C0%2C0%2C0%2C128%2C20Zm0%2C192a84%2C84%2C0%2C1%2C1%2C84-84A84.09%2C84.09%2C0%2C0%2C1%2C128%2C212Zm68-84a12%2C12%2C0%2C0%2C1-12%2C12H128a12%2C12%2C0%2C0%2C1-12-12V72a12%2C12%2C0%2C0%2C1%2C24%2C0v44h44A12%2C12%2C0%2C0%2C1%2C196%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"7e8a553a":["CaretLeft-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23bcbcbc%22%3E%3Cpath%20d%3D%22M168.49%2C199.51a12%2C12%2C0%2C0%2C1-17%2C17l-80-80a12%2C12%2C0%2C0%2C1%2C0-17l80-80a12%2C12%2C0%2C0%2C1%2C17%2C17L97%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"8a977176":["CaretRight-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M184.49%2C136.49l-80%2C80a12%2C12%2C0%2C0%2C1-17-17L159%2C128%2C87.51%2C56.49a12%2C12%2C0%2C1%2C1%2C17-17l80%2C80A12%2C12%2C0%2C0%2C1%2C184.49%2C136.49Z%22%2F%3E%3C%2Fsvg%3E"],"bc27f31e":["CaretDown-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M216.49%2C104.49l-80%2C80a12%2C12%2C0%2C0%2C1-17%2C0l-80-80a12%2C12%2C0%2C0%2C1%2C17-17L128%2C159l71.51-71.52a12%2C12%2C0%2C0%2C1%2C17%2C17Z%22%2F%3E%3C%2Fsvg%3E"],"69f7abc9":["CaretLeft-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M168.49%2C199.51a12%2C12%2C0%2C0%2C1-17%2C17l-80-80a12%2C12%2C0%2C0%2C1%2C0-17l80-80a12%2C12%2C0%2C0%2C1%2C17%2C17L97%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"bc5bcf26":["CaretLeft-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M168.49%2C199.51a12%2C12%2C0%2C0%2C1-17%2C17l-80-80a12%2C12%2C0%2C0%2C1%2C0-17l80-80a12%2C12%2C0%2C0%2C1%2C17%2C17L97%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"6dac9605":["X-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M208.49%2C191.51a12%2C12%2C0%2C0%2C1-17%2C17L128%2C145%2C64.49%2C208.49a12%2C12%2C0%2C0%2C1-17-17L111%2C128%2C47.51%2C64.49a12%2C12%2C0%2C0%2C1%2C17-17L128%2C111l63.51-63.52a12%2C12%2C0%2C0%2C1%2C17%2C17L145%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"5c494436":["X-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M208.49%2C191.51a12%2C12%2C0%2C0%2C1-17%2C17L128%2C145%2C64.49%2C208.49a12%2C12%2C0%2C0%2C1-17-17L111%2C128%2C47.51%2C64.49a12%2C12%2C0%2C0%2C1%2C17-17L128%2C111l63.51-63.52a12%2C12%2C0%2C0%2C1%2C17%2C17L145%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"6197dac3":["X-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M208.49%2C191.51a12%2C12%2C0%2C0%2C1-17%2C17L128%2C145%2C64.49%2C208.49a12%2C12%2C0%2C0%2C1-17-17L111%2C128%2C47.51%2C64.49a12%2C12%2C0%2C0%2C1%2C17-17L128%2C111l63.51-63.52a12%2C12%2C0%2C0%2C1%2C17%2C17L145%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"87e279fa":["X-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M208.49%2C191.51a12%2C12%2C0%2C0%2C1-17%2C17L128%2C145%2C64.49%2C208.49a12%2C12%2C0%2C0%2C1-17-17L111%2C128%2C47.51%2C64.49a12%2C12%2C0%2C0%2C1%2C17-17L128%2C111l63.51-63.52a12%2C12%2C0%2C0%2C1%2C17%2C17L145%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"e509b29e":["X-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M208.49%2C191.51a12%2C12%2C0%2C0%2C1-17%2C17L128%2C145%2C64.49%2C208.49a12%2C12%2C0%2C0%2C1-17-17L111%2C128%2C47.51%2C64.49a12%2C12%2C0%2C0%2C1%2C17-17L128%2C111l63.51-63.52a12%2C12%2C0%2C0%2C1%2C17%2C17L145%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"9b7f727a":["CaretRight-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M184.49%2C136.49l-80%2C80a12%2C12%2C0%2C0%2C1-17-17L159%2C128%2C87.51%2C56.49a12%2C12%2C0%2C1%2C1%2C17-17l80%2C80A12%2C12%2C0%2C0%2C1%2C184.49%2C136.49Z%22%2F%3E%3C%2Fsvg%3E"],"4696767e":["CaretRight-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M184.49%2C136.49l-80%2C80a12%2C12%2C0%2C0%2C1-17-17L159%2C128%2C87.51%2C56.49a12%2C12%2C0%2C1%2C1%2C17-17l80%2C80A12%2C12%2C0%2C0%2C1%2C184.49%2C136.49Z%22%2F%3E%3C%2Fsvg%3E"],"dab6baac":["CaretRight-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M184.49%2C136.49l-80%2C80a12%2C12%2C0%2C0%2C1-17-17L159%2C128%2C87.51%2C56.49a12%2C12%2C0%2C1%2C1%2C17-17l80%2C80A12%2C12%2C0%2C0%2C1%2C184.49%2C136.49Z%22%2F%3E%3C%2Fsvg%3E"],"3b3bc97c":["CaretRight-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M184.49%2C136.49l-80%2C80a12%2C12%2C0%2C0%2C1-17-17L159%2C128%2C87.51%2C56.49a12%2C12%2C0%2C1%2C1%2C17-17l80%2C80A12%2C12%2C0%2C0%2C1%2C184.49%2C136.49Z%22%2F%3E%3C%2Fsvg%3E"],"5b101c19":["CaretRight-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M184.49%2C136.49l-80%2C80a12%2C12%2C0%2C0%2C1-17-17L159%2C128%2C87.51%2C56.49a12%2C12%2C0%2C1%2C1%2C17-17l80%2C80A12%2C12%2C0%2C0%2C1%2C184.49%2C136.49Z%22%2F%3E%3C%2Fsvg%3E"],"e1ed6e63":["Funnel-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M234.29%2C47.91A20%2C20%2C0%2C0%2C0%2C216%2C36H40A20%2C20%2C0%2C0%2C0%2C25.2%2C69.45l.12.14L92%2C140.75V216a20%2C20%2C0%2C0%2C0%2C31.1%2C16.64l32-21.33A20%2C20%2C0%2C0%2C0%2C164%2C194.66V140.75l66.67-71.16.12-.14A20%2C20%2C0%2C0%2C0%2C234.29%2C47.91Zm-91%2C79.89A12%2C12%2C0%2C0%2C0%2C140%2C136v56.52l-24%2C16V136a12%2C12%2C0%2C0%2C0-3.25-8.2L49.23%2C60H206.77Z%22%2F%3E%3C%2Fsvg%3E"],"1991341a":["ArrowSquareOut-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%231E1E1E%22%3E%3Cpath%20d%3D%22M228%2C104a12%2C12%2C0%2C0%2C1-24%2C0V69l-59.51%2C59.51a12%2C12%2C0%2C0%2C1-17-17L187%2C52H152a12%2C12%2C0%2C0%2C1%2C0-24h64a12%2C12%2C0%2C0%2C1%2C12%2C12Zm-44%2C24a12%2C12%2C0%2C0%2C0-12%2C12v64H52V84h64a12%2C12%2C0%2C0%2C0%2C0-24H48A20%2C20%2C0%2C0%2C0%2C28%2C80V208a20%2C20%2C0%2C0%2C0%2C20%2C20H176a20%2C20%2C0%2C0%2C0%2C20-20V140A12%2C12%2C0%2C0%2C0%2C184%2C128Z%22%2F%3E%3C%2Fsvg%3E"],"687bfbf1":["ClockCounterClockwise-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M140%2C80v41.21l34.17%2C20.5a12%2C12%2C0%2C1%2C1-12.34%2C20.58l-40-24A12%2C12%2C0%2C0%2C1%2C116%2C128V80a12%2C12%2C0%2C0%2C1%2C24%2C0ZM128%2C28A99.38%2C99.38%2C0%2C0%2C0%2C57.24%2C57.34c-4.69%2C4.74-9%2C9.37-13.24%2C14V64a12%2C12%2C0%2C0%2C0-24%2C0v40a12%2C12%2C0%2C0%2C0%2C12%2C12H72a12%2C12%2C0%2C0%2C0%2C0-24H57.77C63%2C86%2C68.37%2C80.22%2C74.26%2C74.26a76%2C76%2C0%2C1%2C1%2C1.58%2C109%2C12%2C12%2C0%2C0%2C0-16.48%2C17.46A100%2C100%2C0%2C1%2C0%2C128%2C28Z%22%2F%3E%3C%2Fsvg%3E"],"0c5e482d":["Info-bold","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M108%2C84a16%2C16%2C0%2C1%2C1%2C16%2C16A16%2C16%2C0%2C0%2C1%2C108%2C84Zm128%2C44A108%2C108%2C0%2C1%2C1%2C128%2C20%2C108.12%2C108.12%2C0%2C0%2C1%2C236%2C128Zm-24%2C0a84%2C84%2C0%2C1%2C0-84%2C84A84.09%2C84.09%2C0%2C0%2C0%2C212%2C128Zm-72%2C36.68V132a20%2C20%2C0%2C0%2C0-20-20%2C12%2C12%2C0%2C0%2C0-4%2C23.32V168a20%2C20%2C0%2C0%2C0%2C20%2C20%2C12%2C12%2C0%2C0%2C0%2C4-23.32Z%22%2F%3E%3C%2Fsvg%3E"],"c83101f6":["CheckCircle-fill","data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20256%20256%22%20fill%3D%22%23787878%22%3E%3Cpath%20d%3D%22M128%2C24A104%2C104%2C0%2C1%2C0%2C232%2C128%2C104.11%2C104.11%2C0%2C0%2C0%2C128%2C24Zm45.66%2C85.66-56%2C56a8%2C8%2C0%2C0%2C1-11.32%2C0l-24-24a8%2C8%2C0%2C0%2C1%2C11.32-11.32L112%2C148.69l50.34-50.35a8%2C8%2C0%2C0%2C1%2C11.32%2C11.32Z%22%2F%3E%3C%2Fsvg%3E"]};
document.querySelectorAll('.br-ui img[src^="media/brusnika-legal/native/"]').forEach(img=>{const icon=brusnikaPhosphorIcons[img.getAttribute('src').split('/').pop().slice(0,8)];if(icon){img.dataset.phosphorIcon=icon[0];img.src=icon[1];}});
// The page previews and the modal share the same live HTML artboards and comments.
const adminNoteTargets={
"br-note-blacklist":{"selector":".br-list .br-blacklist","anchor":"top","outline":false},"br-note-overdue-count":{"selector":".br-list [data-name=\"badge\"]","anchor":"top","matchText":"1"},
"br-note-focus":{"selector":".br-filter-caption","matchText":"Мои:","anchor":"bottom"},"br-note-tasks":{"selector":".br-c15736bca78 .br-cf4e5e25712","anchor":"top"},"br-note-advance":{"selector":".br-advance-table tbody tr:first-child td:nth-child(4)","anchor":"top"},"br-note-acceptance":{"selector":".br-ep-title [data-name=\"Switch Item\"]","anchor":"top"},"br-note-complete":{"selector":".br-complete .br-c4ac3db412d","anchor":"right"},
"vzr-note-1":{"selector":".source-note-target"},"vzr-note-2":{"selector":".source-note-target"},"vzr-note-3":{"selector":".source-note-target"},
"rt-note-priority":{"selector": ".rt-list-caption>span", "text": true},"rt-note-status":{"selector": ".rt-row:first-child .rt-status"},"rt-note-selection":{"selector": ".rt-selection>.rt-blue", "text":true},"rt-note-location":{"selector": ".rt-filter-panel h5", "text":true},"rt-note-detail":{"selector": ".rt-detail-content>h4", "text": true},"rt-note-ports":{"selector": ".rt-port-title", "text": true},"game-note-level":{"selector": ".source-note-target"},"game-note-menu":{"selector": ".source-note-target"},
"kep-note-statuses":{"selector":".kp-history-card:first-child .kp-approved>span:first-of-type","text":true},"kep-note-thread":{"selector":".kp-history-card:nth-child(2) .kp-event-chain","anchor":"right"},"kep-note-refusal":{"selector": ".kp-error-reason"},"kep-note-patients":{"selector": ".kp-second-patient .kp-patient-heading","text":true},"kep-note-services":{"selector": ".kp-service-head"},"kep-note-signature":{"selector": ".kp-signature-hint"},"kep-note-choose":{"selector": ".kp-select-mandate"},"kep-note-check":{"selector": ".kp-selected-cert"},"kep-note-warning":{"selector": ".kp-warning"},"kep-note-recovery":{"selector": ".kp-error-copy"},

 'note-before-readonly':{selector:'.ap-control',local:true},
 'note-before-role':{selector:'.ap-control',local:true},
 'note-before-control':{selector:'.ap-old-check .ap-check',local:true},
 'note-before-grouping':{selector:'.ap-old-integration .ap-field:first-child',outline:false,anchor:'right'},
 'note-before-bank':{selector:'.ap-old-bank-raw',insideBefore:'hr'},
 'note-before-table-grid':{selector:'.ap-old-partner-head'},
 'note-before-table-reading':{selector:'.ap-old-partner-row>span:nth-child(2)',text:true},
 'note-after-role':{selector:'.ap-badge',text:true,outline:false,anchor:'right'},
 'note-after-identity':{selector:'.ap-meta-columns'},
 'note-after-grouping':{selector:'.ap-setting-chapter:first-child',anchor:'right'},
 'note-after-bank':{selector:'.ap-bank-default'},
 'admin-note-1':{selector:'.ap-table-head>span:nth-child(4)',text:true,anchor:'right'},
 'admin-note-2':{selector:'.ap-table-head'},
 'admin-note-3':{selector:'.ap-partner-name .ap-secondary',text:true},
 'admin-note-4':{selector:'.ap-batch',outline:false},
 'note-after-notifications-columns':{selector:'.ap-table-head.ap-notification-row>span:nth-child(3)',text:true},
 'note-after-notifications-grouping':{selector:'.ap-table-row.ap-notification-row>div:first-child',anchor:'left'},
 'note-after-pagination':{selector:'.ap-pager>span:last-child',outline:false},
 'note-after-users':{selector:'.ap-table-row.ap-user-row:nth-child(5)>div:nth-child(3)',text:true,anchor:'right'}
};
function anchorAdminNotes(viewport,scale){
 const pane=viewport.getBoundingClientRect(),prepared=viewport.hasAttribute('data-detail-active'),art=viewport.querySelector(prepared?'.case-detail-art':'.ap-canvas'),drawing=art.getBoundingClientRect(),placed=[];
 const bounds={left:Math.max(pane.left,drawing.left)+8,top:Math.max(pane.top,drawing.top)+8,right:Math.min(pane.right,drawing.right)-8,bottom:Math.min(pane.bottom,drawing.bottom)-8};
 const zoom=viewport.querySelector('[data-expand-admin-art]');if(zoom&&getComputedStyle(zoom).display!=='none'&&getComputedStyle(zoom).opacity!=='0'){const r=zoom.getBoundingClientRect();placed.push(r);}
 viewport.querySelectorAll('.admin-note-marker').forEach(button=>{
  button.style.translate='none';const rect=button.getBoundingClientRect(),config=adminNoteTargets[button.dataset.adminNote];
  const scope=config?.local&&!prepared?button.parentElement:art;
  const completionTarget=prepared&&button.dataset.adminNote==='br-note-complete'?art.querySelector('.br-complete [data-name="TextField"]'):null;
  const target=completionTarget||(config?(config.matchText?[...scope.querySelectorAll(config.selector)].find(el=>el.textContent.trim().startsWith(config.matchText)):scope.querySelector(config.selector)):null);let r=target?.getBoundingClientRect();
  button.hidden=!!(prepared&&(!r||r.bottom<pane.top||r.top>pane.bottom||r.right<pane.left||r.left>pane.right));
  if(button.hidden)return;
  if(target&&config.text){const range=document.createRange();range.selectNodeContents(target);r=range.getBoundingClientRect();}
  if(!r||r.width<1)return;
  // Keep the shared bottom-left pin shape; position the pin near its real target without covering other controls.
  if(prepared){
   const marker=button.querySelector(':scope > span').getBoundingClientRect();
   const hit=button.getBoundingClientRect(),ox=marker.left-hit.left,oy=marker.top-hit.top;
   const w=hit.width,h=hit.height,mw=marker.width,mh=marker.height;
   const pad=3,gap=4,edge={left:r.left-pad,right:r.right+pad,top:r.top-pad,bottom:r.bottom+pad};
   const limits={left:pane.left+4,top:pane.top+4,right:pane.right-4,bottom:pane.bottom-4};
   const options=[
    ['top','bl',edge.right-ox,edge.top-gap-mh-oy],
    ['top','br',edge.left-mw-ox,edge.top-gap-mh-oy],
    ['bottom','tl',edge.right-ox,edge.bottom+gap-oy],
    ['bottom','tr',edge.left-mw-ox,edge.bottom+gap-oy],
    ['right','bl',edge.right+gap-ox,edge.top-mh-oy],
    ['right','tl',edge.right+gap-ox,edge.bottom-oy],
    ['left','br',edge.left-gap-mw-ox,edge.top-mh-oy],
    ['left','tr',edge.left-gap-mw-ox,edge.bottom-oy],
    ['top','bl',(edge.left+edge.right)/2-ox,edge.top-gap-mh-oy],
    ['top','br',(edge.left+edge.right)/2-mw-ox,edge.top-gap-mh-oy],
    ['bottom','tl',(edge.left+edge.right)/2-ox,edge.bottom+gap-oy],
    ['bottom','tr',(edge.left+edge.right)/2-mw-ox,edge.bottom+gap-oy]
   ].sort((a,b)=>Number(b[1]==='bl')-Number(a[1]==='bl')||Number(b[0]===config.anchor)-Number(a[0]===config.anchor));
   if(config?.insideBefore){
    const boundary=target.querySelector(config.insideBefore)?.getBoundingClientRect();
    if(boundary){const x=r.right-w-4,y=boundary.top-h-4;if(x>=r.left+4&&y>=r.top+4)options.unshift(['inside','bl',x,y]);}
   }
   const within=([,,x,y])=>x>=limits.left&&y>=limits.top&&x+w<=limits.right&&y+h<=limits.bottom;
   const free=([,,x,y])=>!placed.some(p=>x<p.right+4&&x+w>p.left-4&&y<p.bottom+4&&y+h>p.top-4);
   const chosen=options.find(o=>within(o)&&free(o))||options.find(within)||options[0];
   const [side,,x,y]=chosen,pinScale=button.closest('.ap-canvas')?scale:1;
   button.dataset.commentPosition=side;
   button.style.translate=((x-hit.left)/pinScale)+'px '+((y-hit.top)/pinScale)+'px';
   placed.push({left:x,top:y,right:x+w,bottom:y+h});return;
  }
  const w=rect.width,h=rect.height,gap=12,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
  const choices=config?.anchor?[
 ['right',r.right+3,cy-h+6],
 ['top',cx-6,r.top-h+4],
 ['left',r.left-w-3,cy-h+6],
 ['bottom',cx-w/2,r.bottom+3]
 ].sort((a,b)=>Number(b[0]===config.anchor)-Number(a[0]===config.anchor)):[['right',r.right+gap,cy-h],['top',cx,r.top-h-gap],['left',r.left-w-gap,r.top-h-gap],['bottom',r.right+gap,r.bottom+gap]];
  let chosen=choices.find(([,x,y])=>x>=bounds.left&&y>=bounds.top&&x+w<=bounds.right&&y+h<=bounds.bottom&&!placed.some(p=>x<p.right+8&&x+w>p.left-8&&y<p.bottom+8&&y+h>p.top-8));
  if(!chosen){const c=choices[0];chosen=[c[0],Math.max(bounds.left,Math.min(bounds.right-w,c[1])),Math.max(bounds.top,Math.min(bounds.bottom-h,c[2]))];}
  const [side,x,y]=chosen,pinScale=button.closest('.ap-canvas')?scale:1;button.dataset.commentPosition=side;
  button.style.translate=((x-rect.left)/pinScale)+'px '+((y-rect.top)/pinScale)+'px';placed.push({left:x,top:y,right:x+w,bottom:y+h});
 });
}

// TaskCard: a single reading order for open and completed states.
function layoutBrusnikaTaskCards(root){
 root.querySelectorAll('[data-name="MP/TaskCard"]').forEach(card=>{
  const header=card.querySelector('.br-c9a8df6457a'),org=card.querySelector('.br-cc68903a21d,.br-cae6ecfd76e');
  if(!header||!org)return;
  card.classList.add('br-task-card-layout');org.classList.add('br-task-organisation');
  header.before(org);
 });
}
function prepareCaseDetail(viewport,source){
 let detail=viewport.querySelector('.case-detail-art');
 if(detail)return detail;
 const kind=viewport.dataset.previewDetail;
 detail=document.createElement('div');detail.className='case-detail-art br-ui';detail.dataset.detailKind=kind;
 const clone=(scope,selector)=>scope.querySelector(selector)?.cloneNode(true);
 const removeAfter=(elements,count)=>Array.from(elements).slice(count).forEach(el=>el.remove());
 if(kind.startsWith('fasten-')){
  const type=kind.slice(7);detail.classList.remove('br-ui');detail.classList.add('kontur-case-detail');
  const original=source.cloneNode(true);original.classList.add('kontur-detail-canvas');original.querySelectorAll('.admin-note-marker').forEach(el=>el.remove());
  original.querySelector('.ap-sidebar')?.remove();
  if(type==='settings'){
   const settings=original.querySelector('.ap-settings');if(settings){const chapters=[...settings.querySelectorAll(':scope > .ap-setting-chapter')];const first=chapters[0];if(first){first.querySelectorAll(':scope > .ap-subheading').forEach(el=>{const list=el.nextElementSibling;if(list?.classList.contains('ap-field-list'))list.remove();el.remove();});first.querySelectorAll('.ap-check-row').forEach(el=>el.remove());}const second=chapters[1];if(second)[...second.querySelectorAll('.ap-field')].slice(1).forEach(el=>el.remove());}
  }else if(['partners','notifications','users'].includes(type)){
   original.querySelector('.ap-identity')?.remove();
   const rows=[...original.querySelectorAll('.ap-table-row')],limit=type==='partners'?3:type==='notifications'?3:5;rows.slice(limit).forEach(el=>el.remove());if(type==='notifications')original.querySelectorAll('.ap-notification-row').forEach(row=>[...row.children].slice(6).forEach(el=>el.remove()));if(type==='notifications')original.querySelectorAll('.ap-notification-row .ap-secondary').forEach(email=>{const t=email.textContent,i=t.indexOf('@');if(i>=0)email.replaceChildren(document.createTextNode(t.slice(0,i+1)),document.createElement('wbr'),document.createTextNode(t.slice(i+1)));});
  }else if(type==='before'){
   if(original.classList.contains('ap-legacy')){original.querySelectorAll('.ap-old-integration .ap-field').forEach((el,i)=>{if(i>2)el.remove();});}
   if(original.classList.contains('ap-legacy-lower')){original.querySelectorAll('.ap-old-partner-row').forEach((el,i)=>{if(i>2)el.remove();});}
  }
  source.querySelectorAll('.admin-note-marker').forEach(pin=>viewport.append(pin));
  detail.append(original);
 }else if(kind.startsWith('letters-')){
  const type=kind.slice(8);detail.classList.remove('br-ui');detail.classList.add('letters-case-detail');
  const original=source.cloneNode(true);original.classList.remove('ap-canvas');original.classList.add('letters-detail-canvas');
  original.querySelectorAll('.admin-note-marker').forEach(pin=>pin.remove());
  source.querySelectorAll('.admin-note-marker').forEach(pin=>viewport.append(pin));
  // The third original history column repeats the expanded chain from the second.
  if(type==='history'){original.querySelector('.kp-history-tail')?.remove();const second=original.querySelector('.kp-history-card:nth-child(2)');second?.querySelector('.kp-statuses')?.remove();second?.querySelector('.kp-history-parties')?.remove();}
  if(type==='letter'){
   const firstTable=original.querySelector('.kp-services');firstTable?.querySelectorAll('.kp-service-row').forEach((row,i)=>{if(i>2)row.remove();});
   const count=original.querySelector('.kp-tab-on span');if(count&&count.textContent.trim()==='8')count.textContent='4';
   const tab=original.querySelector('.kp-tab-on');if(tab&&!count)tab.innerHTML=tab.innerHTML.replace(/8(?=\s*$)/,'4');
  }
  detail.append(original);
 }else if(kind.startsWith('rack-')){
  const type=kind.slice(5);detail.classList.remove('br-ui');detail.classList.add('rack-case-detail');
  const original=source.cloneNode(true);original.classList.remove('ap-canvas');original.classList.add('rack-detail-canvas');
  original.querySelectorAll('.admin-note-marker').forEach(pin=>pin.remove());
  source.querySelectorAll('.admin-note-marker').forEach(pin=>viewport.append(pin));
  original.querySelector('.rt-header')?.remove();original.querySelector('.rt-pagination')?.remove();
  const table=original.querySelector('.rt-table');
  const keep=type==='detail'?[1,4,6]:type==='filter'?[0,1,3,4,6]:[1,3,4,5,6];
  table?.querySelectorAll('tr').forEach(row=>[...row.children].forEach((cell,index)=>{if(!keep.includes(index))cell.remove()}));
  table?.querySelectorAll('tbody>tr').forEach((row,i)=>{if(i>=(type==='filter'?4:3))row.remove()});
  if(type==='detail'){
   original.querySelector('.rt-tools')?.remove();
   const pane=original.querySelector('.rt-detail');pane?.querySelectorAll('dl>div').forEach(row=>{if(['Visible label','Asset tag'].includes(row.querySelector('dt')?.textContent))row.remove()});
  }
  if(type==='filter'){original.querySelector('.rt-tools')?.remove();original.querySelector('.rt-title')?.remove();}
  detail.append(original);
 }else if(kind==='monitor'){
  const head=document.createElement('div');head.className='case-detail-heading';
  const title=clone(source,'.br-page-title .br-cbb6706b6ea')||clone(source,'.br-page-title');
  if(title)head.append(title);
  const filtered=source.querySelector('.br-filter-caption')?.closest('[data-name="SegmentedButton"]')?.cloneNode(true);
  if(filtered)head.append(filtered);
  detail.append(head);
  const list=clone(source,'.br-list');
  if(list){
   removeAfter(list.querySelectorAll('[data-name="Row"]'),3);
   [...list.querySelectorAll('.br-c2c6ed304d7')].forEach((row,i)=>{
    const keep=i===0?[0,2,5,6]:[0,2,3,6,7,8];
    [...row.children].forEach((cell,j)=>{if(!keep.includes(j))cell.remove()});
   });
   detail.append(list);
  }
 }else if(kind==='tasks'){
  const panel=clone(source,'.br-panel');if(panel){
   removeAfter(panel.querySelectorAll('[data-name="MP/TaskCard"]'),2);
   // Retain the search and filter bar: the comment explains the completed-task filter.
   detail.append(panel);
  }
 }else if(kind==='advance'){
  const panel=clone(source,'.br-panel');if(panel){
   const table=panel.querySelector('.br-advance-table');
   // Keep the actual full first payment group; omit later groups, never split a rowspan.
   if(table)removeAfter(table.querySelectorAll('tbody > tr'),7);
   detail.append(panel);
  }
 }else if(kind==='acceptance'){
  const area=clone(source,'.br-side-content');
  if(area){const title=area.querySelector('.br-ep-title'),table=title?.nextElementSibling;
   [...area.children].forEach(el=>{if(el!==title&&el!==table)el.remove()});
   if(table)removeAfter(table.querySelectorAll('.br-c8c32c5ce0a'),5);
   detail.append(area);
  }
 }else if(kind==='complete'){
  const flow=document.createElement('div');flow.className='case-detail-flow case-completion-pair';
  const modal=clone(source,'.br-complete');
  if(modal)flow.append(modal);
  // Release 9351:82780: return confirmation, without repeating the task card.
  if(modal){
   const restore=modal.cloneNode(true);restore.classList.add('case-return-confirm');
   restore.querySelector('.br-c6a3454ad48')?.remove();
   restore.querySelector('.br-c8123957bb1').textContent='Вернуть задачу в работу?';
   const buttons=[...restore.querySelectorAll('[data-name="CommonButtons"]')];buttons[1].querySelector('p').textContent='Вернуть';
   flow.append(restore);
  }
  detail.append(flow);
 }
 if(kind==='tasks')layoutBrusnikaTaskCards(detail);
 // Preserve the source styles and actual UI values, with safe independent IDs.
 detail.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 detail.querySelectorAll('[aria-controls]').forEach(el=>el.removeAttribute('aria-controls'));
 viewport.append(detail);
 return detail;
}
function fitAdminArt(viewport){
 const art=viewport.querySelector('.ap-canvas');if(!art)return;
 const artWidth=Number(viewport.dataset.artWidth)||1200,artHeight=Number(viewport.dataset.artHeight)||675;
 viewport.style.setProperty('--admin-art-ratio',artWidth+' / '+artHeight);
 viewport.style.setProperty('--admin-art-height',artHeight+'px');
 const width=viewport.clientWidth,height=viewport.clientHeight;if(width<1||height<1)return;
 const inset=parseFloat(getComputedStyle(viewport).getPropertyValue('--admin-art-inset'))||0;
 const isDetail=!!viewport.dataset.previewDetail;
 viewport.toggleAttribute('data-detail-active',isDetail);
 if(isDetail){
  const detail=prepareCaseDetail(viewport,art);
  const style=getComputedStyle(viewport),paddingX=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight),paddingY=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
  const frameMax=parseFloat(style.getPropertyValue('--p-detail-compact-frame'))||420;
  const inGallery=!!viewport.closest('.project-gallery');
  if(!inGallery&&!viewport.closest('[data-preview-pair]')){
   const scale=Math.min(1,(width-paddingX)/detail.offsetWidth,(frameMax-paddingY)/detail.offsetHeight);
   viewport.style.setProperty('--detail-preview-scale',String(Math.max(.05,scale)));
  }
  if(viewport.closest('[data-preview-pair]')){
   const base=740,pair=viewport.closest('[data-preview-pair]'),members=[...pair.querySelectorAll('.admin-viewport')];
   const maxHeight=Math.max(...members.map(v=>v.querySelector('.case-detail-art')?.offsetHeight||0),detail.offsetHeight);
   const minWidth=Math.min(...members.map(v=>v.clientWidth||width),width);
   const scale=Math.min(1,minWidth/base,inGallery?1:(frameMax-48)/maxHeight);
   members.forEach(v=>v.style.setProperty('--pair-zoom',String(Math.max(.05,scale))));
  }else if(viewport.closest('.project-gallery')){
   const padding=16;
   const detailScale=Math.min((width-padding*2)/detail.offsetWidth,(height-padding*2)/detail.offsetHeight);
   viewport.style.setProperty('--detail-expanded-scale',String(detailScale));
  }
  viewport.style.setProperty('--admin-art-scale','1');
  anchorAdminNotes(viewport,1);
  if(adminNoteButton?.closest('.admin-viewport')===viewport)placeAdminNote();
  return;
 }
 const scale=Math.min((width-2*inset)/artWidth,(height-2*inset)/artHeight);
 viewport.style.setProperty('--admin-art-scale',String(scale));art.style.width=artWidth+'px';
 art.style.left=((width-artWidth*scale)/2/scale)+'px';
 art.style.top=((height-artHeight*scale)/2/scale)+'px';
 if(art.classList.contains('kp-history')){const heights=[...art.querySelectorAll('.kp-history-heading>div')].map(el=>el.offsetHeight);art.style.setProperty('--kp-history-header-height',Math.max(...heights)+'px');}
 if(art.classList.contains('kp-canvas'))art.querySelectorAll('.admin-note-marker').forEach(pin=>viewport.append(pin));
 anchorAdminNotes(viewport,scale);
 if(adminNoteButton?.closest('.admin-viewport')===viewport)placeAdminNote();
}
// Track the actual transformed art during preview zoom; sibling pins remain anchored.
const previewMotionJobs=new WeakMap();
function updatePreviewNotes(art){
 const viewport=art.closest('.admin-viewport');
 if(!viewport||!viewport.closest('article.view'))return;
 const drawing=art.getBoundingClientRect();
 const effectiveScale=drawing.width/Math.max(1,art.offsetWidth);
 anchorAdminNotes(viewport,effectiveScale||1);
 if(adminNoteButton?.closest('.admin-viewport')===viewport)placeAdminNote();
}
document.addEventListener('transitionrun',event=>{
 const art=event.target;
 if(event.propertyName!=='scale'||!art.matches('article.view .admin-viewport > :is(.ap-canvas,.case-detail-art)'))return;
 const prior=previewMotionJobs.get(art);if(prior)cancelAnimationFrame(prior);
 const tick=()=>{updatePreviewNotes(art);previewMotionJobs.set(art,requestAnimationFrame(tick));};
 previewMotionJobs.set(art,requestAnimationFrame(tick));
});
for(const type of ['transitionend','transitioncancel']) document.addEventListener(type,event=>{
 const art=event.target;if(event.propertyName!=='scale'||!art.matches('article.view .admin-viewport > :is(.ap-canvas,.case-detail-art)'))return;
 const raf=previewMotionJobs.get(art);if(raf)cancelAnimationFrame(raf);
 previewMotionJobs.delete(art);updatePreviewNotes(art);
});
const adminArtObserver=new ResizeObserver(entries=>entries.forEach(entry=>fitAdminArt(entry.target)));
document.querySelectorAll('.admin-viewport').forEach(viewport=>adminArtObserver.observe(viewport));
document.fonts.ready.then(()=>document.querySelectorAll('.kp-history,.rt-canvas,.game-canvas').forEach(art=>fitAdminArt(art.closest('.admin-viewport'))));
document.querySelectorAll('.kep-gallery').forEach(gallery=>{
 const slides=[...gallery.querySelectorAll('.kep-gallery-slide')];let index=0;
 function show(next){hideAdminNote();index=(next+slides.length)%slides.length;slides.forEach((slide,i)=>slide.hidden=i!==index);gallery.querySelector('.kep-gallery-count').textContent=(index+1)+' / '+slides.length;fitAdminArt(slides[index].querySelector('.admin-viewport'));}
 gallery.querySelector('[data-kep-prev]').addEventListener('click',()=>show(index-1));gallery.querySelector('[data-kep-next]').addEventListener('click',()=>show(index+1));
 gallery.addEventListener('keydown',event=>{if(event.target.closest('[data-admin-note]')||!['ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));focus(slides[index].querySelector('[data-expand-admin-art]'));});
});

const adminProjectDialog=document.querySelector('.project-gallery');
const projectStage=adminProjectDialog.querySelector('.project-gallery-stage');
projectStage.addEventListener('scroll',trackAdminNote,{passive:true});
const projectTitle=adminProjectDialog.querySelector('#project-gallery-title');
const projectCount=adminProjectDialog.querySelector('[data-project-count]');
const projectClose=adminProjectDialog.querySelector('[data-project-close]');
const noteLayer=document.querySelector('.admin-note-layer');
const noteLayerHome=document.createComment('Author comment layer');noteLayer.before(noteLayerHome);
const beforePair=document.querySelector('#fasten [data-preview-pair]');
const adminProjectFrames=[...document.querySelectorAll('#fasten .admin-figure')].filter(figure=>!beforePair?.contains(figure)||figure===beforePair.querySelector('figure')).map(figure=>beforePair?.contains(figure)?{figure,pair:beforePair,title:tr('Интерфейс до изменений','Interface before changes'),viewport:figure.querySelector('.admin-viewport')}:{figure,title:figure.querySelector('figcaption').textContent,viewport:figure.querySelector('.admin-viewport'),prototype:figure.id==='fasten-cover-art'?figure.closest('article').dataset.demoSrc:null});
const vzrProjectFrames=[...document.querySelectorAll('#vzr .source-figure')].map(figure=>({figure,title:figure.querySelector('figcaption').textContent,viewport:figure.querySelector('.admin-viewport')}));
const brusnikaProjectFrames=[...document.querySelectorAll('#brusnika .brusnika-figure')].map(figure=>({figure,title:figure.querySelector('figcaption').textContent,viewport:figure.querySelector('.admin-viewport')}));
const brusnikaDiagram=document.querySelector('#brusnika .br-data-preview');
if(brusnikaDiagram)brusnikaProjectFrames.splice(1,0,{figure:brusnikaDiagram.closest('.journey-figure'),title:brusnikaDiagram.dataset.diagramTitle,diagram:brusnikaDiagram});
const rtProjectFrames=[...document.querySelectorAll('#yc .native-figure')].map(figure=>({figure,title:figure.querySelector('figcaption').textContent,viewport:figure.querySelector('.admin-viewport'),prototype:figure.id==='rack-cover-art'?figure.closest('article').dataset.demoSrc:null}));
const gameProjectFrames=[...document.querySelectorAll('#game .native-figure')].map(figure=>({figure,title:figure.querySelector('figcaption').textContent,viewport:figure.querySelector('.admin-viewport')}));
const kepProjectFrames=[...document.querySelectorAll('#case .kep-figure,#case .journey-figure')].map(figure=>{const diagram=figure.querySelector('.diagram-preview');return diagram?{figure,title:diagram.dataset.diagramTitle,diagram}:{figure,title:figure.querySelector('figcaption').textContent,viewport:figure.querySelector('.admin-viewport'),prototype:figure.id==='letters-cover-art'?figure.closest('article').dataset.demoSrc:null};});
let projectFrames=adminProjectFrames;
let projectFrameIndex=0,projectFrameHome=null,projectMovedFrame=null,projectOpener=null,projectDiagramArt=null,projectDiagramHome=null,projectPrototype=null;
// Original Release details panel (9351:82352); product prototype is local only.
function setupBrusnikaDemo(viewport){
 const app=viewport.querySelector('.br-cover-window .br-desktop');if(!app)return;
 if(app.dataset.demoReady){app.dataset.brusnikaDemo='';app.inert=false;app._activateDemo?.();return;}
 app.dataset.demoReady='true';app.dataset.brusnikaDemo='';
 const panel=app.querySelector('.br-panel'),shell=panel.querySelector('.br-contract-panel');
 const contract=shell.querySelector('.br-contract-content');
 const tasks=document.querySelector('#brusnika-tasks-art .ap-canvas .br-cd449b51f35').cloneNode(true);
 tasks.classList.add('br-demo-tabbody');tasks.dataset.tabBody='Задачи';tasks.hidden=true;
 const initialDone=tasks.querySelector('.br-c27b59c16bc')?.cloneNode(true);
 if(initialDone){initialDone.dataset.initialCompleted='true';initialDone.dataset.completed='true';initialDone.dataset.due='2026-08-12';initialDone.querySelector('.br-c5c6fc23f31').textContent='Проверить отработку по калькуляции №КЛК3345УО03';initialDone.querySelector('.br-cd6a6e227e2 p').textContent='Просрочено: 10 дней';initialDone.hidden=true;tasks.append(initialDone);}
 layoutBrusnikaTaskCards(tasks);

 const info=document.createElement('div');info.className='br-demo-info br-demo-tabbody';info.dataset.tabBody='Сведения';info.hidden=true;
 const check=brusnikaPhosphorIcons['c83101f6'][1];
 const values=[['Регионы присутствия','Екатеринбург'],['Претензии (открытые)','1'],['Задачи','9'],['Раскрыл налоговую тайну','Да'],['ОГРН','1027700132195']];
 const statuses=['Действует','Действует','Окончен','Расторгнут','Действует'];
 info.innerHTML='<dl class="br-demo-kv">'+values.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><table class="br-demo-info-table"><colgroup><col style="width:25.55%"><col style="width:15.38%"><col style="width:25.55%"><col style="width:20.33%"><col style="width:13.19%"></colgroup><thead><tr><th>Договор</th><th>Объект</th><th>Вид работ</th><th>Допуск ОТ и ПБ</th><th>Статус</th></tr></thead><tbody>'+statuses.map((status,i)=>'<tr'+(i===2||i===3?' class="br-demo-muted"':'')+'><td>'+(i+1)+'. 2011СМР/АКД06 от 22.06.2025</td><td>АКД04</td><td>Монолит, Фундамент</td><td class="br-demo-check">'+(i>1?'<img src="'+check+'" alt="Допуск есть">':'')+'</td><td><span class="br-demo-status" data-status="'+status+'">'+status+'</span></td></tr>').join('')+'</tbody></table>';
 contract.dataset.tabBody='Договоры';contract.classList.add('br-demo-tabbody');
 shell.append(info,tasks);
 const partialInfo=document.createElement('div');partialInfo.className='br-demo-info br-demo-tabbody';partialInfo.hidden=true;shell.append(partialInfo);
 const empty=document.createElement('div');empty.className='br-demo-empty br-demo-tabbody';empty.hidden=true;shell.append(empty);
 const tabs=[...shell.querySelectorAll('[data-name="HorizontalTabs"]')];
 let taskFilterClose=()=>{},resetTaskFilters=()=>{},refreshTaskCards=()=>{},resetCompletion=()=>{};
 const tabbar=shell.querySelector('[data-name="HorizontalTabbar"]');tabbar.setAttribute('role','tablist');
 const button=(el,label,click)=>{if(!el)return;el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',label);el.classList.add('br-demo-button');el.addEventListener('click',e=>{if(!app.hasAttribute('data-brusnika-demo')||el.getAttribute('aria-disabled')==='true')return;e.stopPropagation();click(e);});el.addEventListener('keydown',e=>{if(app.hasAttribute('data-brusnika-demo')&&el.getAttribute('aria-disabled')!=='true'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();click(e);}});};
 const tooltip=document.createElement('span');tooltip.className='br-demo-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;app.append(tooltip);
 const hideTip=()=>tooltip.hidden=true;
 function selectTab(name){
  hideTip();taskFilterClose();
  const original=selectedRow===demoRow;if(!original)name='Сведения';
  [contract,info,tasks].forEach(body=>body.hidden=!original||body.dataset.tabBody!==name);
  partialInfo.hidden=original||name!=='Сведения';empty.hidden=original||name==='Сведения';
  if(!empty.hidden)empty.textContent='Подробные данные по этому подрядчику не включены в демо';
  tabs.forEach(t=>{const active=t.dataset.tabName===name;t.setAttribute('aria-selected',String(active));t.classList.toggle('br-cf7472f6d2a',active);t.classList.toggle('br-cb418ef1c56',!active);const caption=t.firstElementChild;caption.classList.toggle('br-c50bc2646af',active);caption.classList.toggle('br-c6cfef310f4',!active);});
 }
 tabs.forEach(t=>{
  t.dataset.tabName=t.querySelector('p').textContent.trim();
  button(t,t.dataset.tabName,()=>selectTab(t.dataset.tabName));t.setAttribute('role','tab');
  t.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();const next=tabs[(tabs.indexOf(t)+(e.key==='ArrowRight'?1:2))%3];selectTab(next.dataset.tabName);next.focus();}});
 });
 const rows=[...app.querySelectorAll('.br-list [data-name="Row"]')];
 const demoRow=rows.find(row=>row.textContent.includes('Промышленный Стандарт'));
 let selectedRow=demoRow;
 const title=shell.querySelector('.br-c6469098bc6 .br-c8123957bb1'),blacklist=shell.querySelector('.br-blacklist');
 const rowName=row=>row.querySelector('.br-ca546533ab9')?.textContent.trim()||row.querySelector('.br-c7b5794e27d p')?.textContent.trim()||'Подрядчик';
 const cell=(row,i)=>row.children[i]?.textContent.trim()||'—';
 function renderPartial(row){
  const items=[['ИНН',row.querySelector('.br-c35b893e454')?.textContent.trim()||'—'],['Аванс, тыс. ₽',cell(row,1)],['Неотработанный аванс, тыс. ₽',cell(row,2)],['Доля неотработанного аванса',cell(row,3)],['Претензии / суды',cell(row,6)],['Задачи',cell(row,7)],['Просрочки исполнения обязательств',row.querySelector('img[data-phosphor-icon="Clock-bold"]')?'Есть':'Нет']];
  const dl=document.createElement('dl');dl.className='br-demo-kv';items.forEach(([key,value])=>{const group=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;group.append(dt,dd);dl.append(group);});partialInfo.replaceChildren(dl);
 }
 function updateSelection(row){
  selectedRow=row;
  rows.forEach(el=>{const active=el===row;el.classList.toggle('br-demo-selected',active);el.setAttribute('aria-pressed',String(active));});
  title.textContent=rowName(row);blacklist.hidden=!row.querySelector('.br-blacklist');
  tabs.forEach(t=>{const disabled=row!==demoRow&&t.dataset.tabName!=='Сведения';t.setAttribute('aria-disabled',String(disabled));if(disabled)t.dataset.brTooltip='Детализация недоступна в демо';else delete t.dataset.brTooltip;const badge=t.querySelector('[data-name="badge"]');if(!badge)return;const isTasks=t.dataset.tabName==='Задачи';badge.hidden=row!==demoRow&&!isTasks;badge.querySelector('p').textContent=row===demoRow?'9':cell(row,7)==='—'?'0':cell(row,7);});
  if(row!==demoRow)renderPartial(row);
 }
 let panelTimer=0;
 function closePanel(){hideTip();taskFilterClose();clearTimeout(panelTimer);panel.classList.add('br-demo-panel-away');panel.inert=true;app.dataset.panelClosed='';rows.forEach(el=>{el.classList.remove('br-demo-selected');el.setAttribute('aria-pressed','false');});panelTimer=setTimeout(()=>{panel.hidden=true;},matchMedia('(prefers-reduced-motion:reduce)').matches?0:180);selectedRow?.focus();}
 function openPanel(tab='Договоры',row=demoRow){hideTip();clearTimeout(panelTimer);const opening=panel.hidden||panel.classList.contains('br-demo-panel-away');panel.hidden=false;panel.inert=false;delete app.dataset.panelClosed;updateSelection(row);selectTab(tab);if(opening){panel.classList.add('br-demo-panel-away');void panel.offsetWidth;requestAnimationFrame(()=>panel.classList.remove('br-demo-panel-away'));}else panel.classList.remove('br-demo-panel-away');}
 button(shell.querySelector('.br-c0b9704cfcf [data-name="IconButtons"]'),'Закрыть карточку подрядчика',closePanel);
 rows.forEach(row=>{
  button(row,'Открыть карточку '+rowName(row),()=>openPanel(row===demoRow?'Договоры':'Сведения',row));
  const badge=[...row.querySelectorAll('[data-name="badge"]')].find(el=>/^\d+$/.test(el.textContent.trim()));
  if(badge&&row===demoRow)button(badge,'Открыть просроченные задачи подрядчика',()=>openPanel('Задачи',row));
 });
 updateSelection(demoRow);
 const addTip=(el,label)=>{if(el&&!el.dataset.brTooltip)el.dataset.brTooltip=label;};
 app.querySelectorAll('.br-blacklist').forEach(el=>addTip(el,'Подрядчик в чёрном списке'));
 app.querySelectorAll('.br-list img[data-phosphor-icon="Clock-bold"]').forEach(el=>addTip(el.parentElement,'Есть просрочки исполнения обязательств'));
 app.querySelectorAll('.br-list [data-name="badge"]').forEach(el=>{const value=el.textContent.trim();if(value.includes('%'))addTip(el,'Доля неотработанного аванса: '+value);else if(/^\d+$/.test(value))addTip(el,'Просроченные задачи: '+value);});
 app.querySelectorAll('.br-list img[data-phosphor-icon^="Star-"]').forEach(el=>addTip(el.parentElement,'Избранное'));
 addTip(shell.querySelector('.br-c0b9704cfcf [data-name="IconButtons"]'),'Закрыть');
 addTip(tasks.querySelector('.br-cf4e5e25712'),'Фильтр задач');
 addTip(app.querySelector('.br-tools .br-download-icon')?.closest('[data-name="IconButtons"]'),'Скачать отчёт');
 const statePaint=[...app.querySelectorAll('.br-list [style*="background-image"],.br-contract-table [style*="background-image"]')].map(el=>[el,el.style.backgroundImage]);
 const clearPaint=()=>statePaint.forEach(([el])=>el.style.removeProperty('background-image'));
 const restorePaint=()=>statePaint.forEach(([el,value])=>el.style.backgroundImage=value);
 const segments=[...app.querySelectorAll('.br-tools [data-name="SegmentedButtonItem"]')],searchText=app.querySelector('.br-tools .br-c4323bccb78 p');
 const search=document.createElement('input');search.type='search';search.className='br-demo-search';search.placeholder='Поиск';search.setAttribute('aria-label','Поиск подрядчиков');searchText?.replaceWith(search);
 const matches=[()=>true,()=>false,row=>!!row.querySelector('img[data-phosphor-icon="Clock-bold"]'),row=>parseInt(cell(row,7))>0,row=>parseInt(cell(row,6))>0];
 const total=app.querySelector('.br-pager [data-name="Total"] p'),originalTotal=total?.textContent;
 const counts=segments.map(el=>el.querySelector('.br-filter-count')),originalCounts=counts.map(el=>el?.textContent);
 let filter=0,page=0,pageSize=10,sortKey=-1,sortAscending=true;
 const table=rows[0].parentElement,pages=app.querySelector('.br-pager [data-name="Pages"]'),options=app.querySelector('.br-pager [data-name="options"]'),pageButtons=[...pages.querySelectorAll('[data-name="IconButtons"]')],prev=pages.querySelector('[data-name="prev"]'),next=pages.querySelector('[data-name="Next"]'),amountControl=app.querySelector('.br-pager [data-name="SelectInput"]');
 const amountLabel=amountControl.querySelector('p'),originalPageAmount=amountLabel.textContent;
 const initialFavorites=rows.map(row=>{const icon=row.querySelector('img[data-phosphor-icon^="Star-"]');return {icon,src:icon?.src,name:icon?.dataset.phosphorIcon};});
 const iconFor=name=>Object.values(brusnikaPhosphorIcons).find(x=>x[0]===name)?.[1];
 const plural=n=>n%100>=11&&n%100<=14?'подрядчиков':n%10===1?'подрядчик':n%10>=2&&n%10<=4?'подрядчика':'подрядчиков';
 let filteredRows=[];
 const numberVal=(r,i)=>{const text=cell(r,i).split('/')[0].replace(/[^0-9,.-]/g,'').replace(',','.');return Number(text)||0;};
 const emptyList=document.createElement('div');emptyList.className='br-demo-list-empty';emptyList.textContent='Подрядчики не найдены';emptyList.hidden=true;table.append(emptyList);
 function applyFilters(resetPage=false){
  if(resetPage)page=0;const q=search.value.toLocaleLowerCase('ru').trim();
  const filtered=rows.filter(row=>matches[filter](row)&&(!q||row.textContent.toLocaleLowerCase('ru').includes(q)));
  if(sortKey>=0)filtered.sort((a,b)=>(sortKey===0?rowName(a).localeCompare(rowName(b),'ru'):numberVal(a,sortKey)-numberVal(b,sortKey))*(sortAscending?1:-1));
  filteredRows=filtered;const count=filtered.length,numPages=Math.max(1,Math.ceil(count/pageSize));page=Math.min(page,numPages-1);
  rows.forEach(row=>row.hidden=true);filtered.forEach(row=>table.append(row));filtered.slice(page*pageSize,(page+1)*pageSize).forEach(row=>row.hidden=false);
  if(selectedRow?.hidden&&!panel.hidden)closePanel();
  segments.forEach((el,i)=>{el.classList.toggle('br-demo-seg-active',i===filter);el.setAttribute('aria-pressed',String(i===filter));if(counts[i])counts[i].textContent=i===1?'—':rows.filter(matches[i]).length;});
  if(total)total.textContent='Всего '+count+' '+plural(count);
  pages.hidden=numPages<=1;options.hidden=numPages<=1&&count<=10;
  pageButtons.forEach((el,i)=>{el.hidden=i>=numPages;el.setAttribute('aria-current',i===page?'page':'false');el.classList.toggle('br-demo-current-page',i===page);});
  prev.setAttribute('aria-disabled',String(page===0));next.setAttribute('aria-disabled',String(page===numPages-1));amountLabel.textContent=pageSize;emptyList.hidden=count!==0;
 }
 segments.forEach((el,i)=>{button(el,el.textContent.trim(),()=>{filter=i;applyFilters(true);});if(i===1){el.setAttribute('aria-disabled','true');addTip(el,'В демо нет данных о назначении юристов');}});
 const relevant=[...app.querySelectorAll('.br-tools [data-name="Checkbox"]')].find(el=>el.textContent.includes('Только актуальные'))||[...app.querySelectorAll('.br-tools p')].find(el=>el.textContent==='Только актуальные')?.parentElement?.parentElement;
 if(relevant){relevant.setAttribute('aria-disabled','true');addTip(relevant,'В демо нет данных об актуальности');}
 search.addEventListener('input',()=>applyFilters(true));
 button(prev,'Предыдущая страница',()=>{page--;applyFilters();});button(next,'Следующая страница',()=>{page++;applyFilters();});
 pageButtons.forEach((el,i)=>button(el,'Страница '+(i+1),()=>{page=i;applyFilters();}));
 const sizeSelect=document.createElement('select');sizeSelect.className='br-demo-page-size';sizeSelect.setAttribute('aria-label','Количество подрядчиков на странице');sizeSelect.innerHTML='<option>10</option><option>20</option><option>50</option>';amountControl.append(sizeSelect);sizeSelect.addEventListener('change',()=>{pageSize=Number(sizeSelect.value);applyFilters(true);});
 const headCells=[...app.querySelectorAll('.br-list [data-name="Table_header"] > [data-name="Cell Header"]')],keys=[0,1,2,4,5,6,7];
 headCells.forEach((el,i)=>{button(el,'Сортировка: '+el.textContent.trim(),()=>{sortAscending=sortKey===keys[i]?!sortAscending:true;sortKey=keys[i];headCells.forEach(x=>x.removeAttribute('aria-sort'));el.setAttribute('aria-sort',sortAscending?'ascending':'descending');applyFilters(true);});});
 initialFavorites.forEach(({icon})=>{if(!icon)return;const el=icon.parentElement;button(el,'Избранное',()=>{const selected=icon.dataset.phosphorIcon==='Star-fill';const name=selected?'Star-bold':'Star-fill';icon.src=iconFor(name);icon.dataset.phosphorIcon=name;el.setAttribute('aria-pressed',String(!selected));el.dataset.brTooltip=selected?'Добавить в избранное':'Убрать из избранного';});});
 app._activateDemo=()=>{clearPaint();if(searchText?.isConnected)searchText.replaceWith(search);filter=0;page=0;pageSize=10;sortKey=-1;search.value='';sizeSelect.value='10';applyFilters();};
 const snackbar=document.createElement('div');snackbar.className='br-demo-snackbar';snackbar.setAttribute('role','status');snackbar.hidden=true;app.append(snackbar);let snackTimer;
 const hideSnack=()=>{clearTimeout(snackTimer);snackbar.hidden=true;};
 const showSnack=message=>{hideSnack();const icon=document.createElement('img');icon.src=check;icon.alt='';const label=document.createElement('span');label.textContent=message;snackbar.replaceChildren(icon,label);snackbar.hidden=false;snackTimer=setTimeout(hideSnack,3500);};
 const download=app.querySelector('.br-tools .br-download-icon')?.closest('[data-name="IconButtons"]');
 button(download,'Скачать отчёт',()=>{hideTip();const csv=[['Подрядчик','Аванс','НА','% НА','Штрафы','Рекламации','Претензии/суды','Задачи','Просрочки'],...filteredRows.map(row=>[rowName(row),...Array.from({length:7},(_,i)=>cell(row,i+1)),row.querySelector('img[data-phosphor-icon="Clock-bold"]')?'Есть':'Нет'])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='Монитор подрядчиков — демо.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);showSnack('Отчёт скачан');});
 const resetFilters=()=>{filter=0;page=0;pageSize=10;sortKey=-1;search.value='';rows.forEach(row=>{row.hidden=false;table.append(row);});initialFavorites.forEach(({icon,src,name})=>{if(icon){icon.src=src;icon.dataset.phosphorIcon=name;}});segments.forEach((el,i)=>{el.classList.remove('br-demo-seg-active');if(counts[i])counts[i].textContent=originalCounts[i];});pages.hidden=false;options.hidden=false;pageButtons.forEach(el=>{el.hidden=false;el.classList.remove('br-demo-current-page');});amountLabel.textContent=originalPageAmount;emptyList.hidden=true;headCells.forEach(el=>el.removeAttribute('aria-sort'));if(total)total.textContent=originalTotal;search.replaceWith(searchText);};
 app._activateDemo();
 const contractRows=[...contract.querySelectorAll('.br-contract-table > [data-name^="Component"]')];
 const first=contractRows[0],nested=document.createElement('div');nested.className='br-demo-nested';nested.hidden=true;panel.append(nested);
 let historyPopover=null;
 const closeHistory=()=>{historyPopover?.remove();historyPopover=null;};
 const closeNested=()=>{closeHistory();nested.hidden=true;nested.replaceChildren();};
 function showHistory(anchor){
  if(historyPopover){closeHistory();return;}hideTip();
  const pop=document.createElement('div');pop.className='br-demo-filter-popover br-demo-history-popover';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Корректировки калькуляции');
  const versions=[['3СС.2.3.01.4/3 от 15.06.25','Действующая','active'],['2СС.2.3.01.4/3 от 23.09.26','На согласовании','pending'],['2СС.2.3.01.4/2 от 5.02.25','Черновик','neutral'],['2СС.2.3.01.4/1 от 1.01.25','Перестала действовать','neutral'],['1СС.2.3.01.4/1 от 1.01.25','Аннулирована','neutral']];
  pop.innerHTML='<header><strong>Корректировки калькуляции</strong><button type="button" aria-label="Закрыть корректировки">×</button></header><div class="br-demo-history-list">'+versions.map(([v,status,tone])=>'<section><div class="br-demo-history-title"><strong>'+v+'</strong><span data-tone="'+tone+'">'+status+'</span></div><table><thead><tr><th>Сумма, тыс. ₽</th><th>Аванс, тыс. ₽</th><th>План</th></tr></thead><tbody><tr><td>104,4</td><td>104,4</td><td>08.08.26–21.12.26</td></tr></tbody></table></section>').join('')+'</div>';
  app.append(pop);historyPopover=pop;const a=app.getBoundingClientRect(),r=anchor.getBoundingClientRect(),scale=a.width/app.offsetWidth;pop.style.left=Math.max(4,Math.min((r.left-a.left)/scale,app.offsetWidth-pop.offsetWidth-4))+'px';pop.style.top=Math.max(4,Math.min((r.bottom-a.top)/scale+8,app.offsetHeight-pop.offsetHeight-4))+'px';pop.querySelector('button').addEventListener('click',closeHistory);pop.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeHistory();anchor.focus();}});
 }
 app.addEventListener('pointerdown',e=>{if(historyPopover&&!historyPopover.contains(e.target)&&!e.target.closest('.br-demo-history-trigger'))closeHistory();});
 const openNested=(kind)=>{
  hideTip();closeHistory();const source=kind==='advance'?document.querySelector('#brusnika-advance-art .ap-canvas .br-panel > div'):document.querySelector('#brusnika-acceptance-art .ap-canvas .br-sidepage');if(!source)return;
  const art=source.cloneNode(true);nested.replaceChildren(art);nested.hidden=false;art.style.width='100%';art.style.height='auto';
  art.querySelectorAll('[data-name="Title"] [data-name="IconButtons"]').forEach(el=>{button(el,'Назад',closeNested);el.classList.add('br-demo-hoverable');addTip(el,'Назад');});
  art.querySelectorAll('.br-c0b9704cfcf [data-name="IconButtons"]').forEach(el=>{button(el,'Закрыть',closeNested);el.classList.add('br-demo-hoverable');addTip(el,'Закрыть');});
  if(kind==='acceptance'){
   const history=art.querySelector('[data-name="Information"]');if(history){history.classList.add('br-demo-history-trigger');button(history,'Корректировки калькуляции',()=>showHistory(history));addTip(history,'Корректировки калькуляции');}
   const entries=[...art.querySelectorAll('.br-c8c32c5ce0a[data-name="EP"]')],toggle=art.querySelector('.br-ep-title [data-name="Switch Item"]');
   const isOverdue=entry=>!!entry.querySelector('.br-c1c1d490fbc');let only=false,reverse=false;
   if(toggle){button(toggle,'Только с просрочками',()=>{only=!only;toggle.setAttribute('aria-pressed',String(only));toggle.classList.toggle('br-demo-switch-active',only);entries.forEach(e=>e.hidden=only&&!isOverdue(e));});}
   const sort=art.querySelector('.br-cb06f48fa8a [data-name="IconButtons"]');if(sort){button(sort,'Сортировать по графику работ',()=>{reverse=!reverse;const ordered=[...entries].sort((a,b)=>{let x=parseInt(a.querySelector('.br-c1c1d490fbc')?.textContent||'0'),y=parseInt(b.querySelector('.br-c1c1d490fbc')?.textContent||'0');return (x-y)*(reverse?-1:1);});ordered.forEach(e=>e.parentElement.append(e));sort.setAttribute('aria-pressed',String(reverse));});addTip(sort,'Сортировать по графику работ');}
   entries.forEach(e=>{e.querySelectorAll('.br-c1c1d490fbc').forEach(el=>addTip(el.parentElement,'Просрочка по графику работ'));e.querySelectorAll('img[data-phosphor-icon="CheckCircle-fill"]').forEach(el=>addTip(el.parentElement,'Оплачено'));});
   addTip(art.querySelector('.br-ep-title [data-name="IconInfoStroke"]'),'Единицы приёмки');
  }
 };
 let child=null;
 if(first){
  child=first.cloneNode(true);child.dataset.name='Калькуляция';child.classList.add('br-demo-calc-row');child.hidden=true;first.after(child);
  child.querySelector('.br-c06ab1534b0').textContent='№1СС.2.3.01.4';child.querySelector('.br-ccd65e874ef').textContent='20.05.25';
  const arrow=child.querySelector('[data-name="IconButtons"]');if(arrow)arrow.style.visibility='hidden';
  const tag=child.querySelector('.br-contract-tag');if(tag){const clock=document.createElement('img');clock.src=brusnikaPhosphorIcons['8c97118f'][1];clock.alt='Просрочки';clock.style.width='12px';tag.replaceWith(clock);}
  const klk=child.querySelector('.br-cf72f155939'),clock=child.querySelector('[data-name="RightIcon"] img');if(klk&&clock){klk.textContent=String(document.querySelectorAll('#brusnika-acceptance-art .ap-canvas .br-c8c32c5ce0a .br-c1c1d490fbc').length);klk.classList.add('br-demo-overdue-count');clock.classList.add('br-demo-clock');const group=child.querySelector('[data-name="RightIcon"]');group.classList.add('br-demo-risk-group');group.replaceChildren(clock,klk);addTip(group,klk.textContent+' просрочки');}
  ['564,6','564,6','0','108,1','14,4','0'].forEach((v,i)=>{const c=child.children[i+1];if(c?.querySelector('p'))c.querySelector('p').textContent=v;});
  const badges=child.querySelectorAll('[data-name="badge"] p');if(badges[0])badges[0].textContent='0%';if(badges[1]){badges[1].textContent='12%';const badge=badges[1].closest('[data-name="badge"]');badge.classList.add('br-demo-advance-warning');addTip(badge,'Работы по калькуляции завершены, но остался неотработанный аванс');}
  const toggle=()=>{child.hidden=!child.hidden;first.setAttribute('aria-expanded',String(!child.hidden));};
  button(first.querySelector('[data-name="IconButtons"]'),'Раскрыть договор 8ДУО03',toggle);first.setAttribute('aria-expanded','false');
  button(child,'Открыть калькуляцию',()=>openNested('acceptance'));
  const advanceLink=child.children[4]?.querySelector('p');button(advanceLink,'Детализация авансов',()=>openNested('advance'));advanceLink?.classList.add('br-demo-advance-link');
  contract.querySelectorAll('.br-ccc60b03f68').forEach(el=>addTip(el,'В договоре есть завершённые калькуляции с неотработанным авансом'));contract.querySelectorAll('.br-contract-tag-risk').forEach(el=>addTip(el,'Договор расторгнут'));contract.querySelectorAll('.br-contract-tag-neutral').forEach(el=>addTip(el,'Договор окончен'));contract.querySelectorAll('.br-cf72f155939:not(.br-demo-overdue-count)').forEach(el=>addTip(el,'Калькуляций в договоре'));
  contractRows.slice(1).forEach(row=>{const name=row.querySelector('.br-c06ab1534b0');const control=row.querySelector('[data-name="IconButtons"]');[name,control].filter(Boolean).forEach(el=>{el.setAttribute('aria-disabled','true');addTip(el,'Детализация недоступна в демо');});});
 }
 const contractSearchText=contract.querySelector('.br-c4323bccb78 p'),contractSearch=document.createElement('input');contractSearch.className='br-demo-search';contractSearch.type='search';contractSearch.placeholder='Поиск';contractSearch.setAttribute('aria-label','Поиск договоров');if(contractSearchText){contractSearchText.replaceWith(contractSearch);contractSearch.addEventListener('input',()=>{const q=contractSearch.value.toLowerCase().trim();contractRows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q)&&!(row===first&&child?.textContent.toLowerCase().includes(q)));if(child)child.hidden=first.hidden||first.getAttribute('aria-expanded')!=='true';});}
 const taskSearchText=tasks.querySelector('.br-c4323bccb78 p'),taskSearch=document.createElement('input');taskSearch.type='search';taskSearch.className='br-demo-search';taskSearch.placeholder='Поиск';taskSearch.setAttribute('aria-label','Поиск задач');if(taskSearchText)taskSearchText.replaceWith(taskSearch);
 const taskFilter=tasks.querySelector('.br-cf4e5e25712');
 if(taskFilter){
  const taskCards=[...tasks.querySelectorAll('.br-c27b59c16bc')];
  const pop=document.createElement('div');pop.className='br-demo-filter-popover';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Фильтры задач');pop.innerHTML='<header><strong>Фильтры</strong><button type="button" aria-label="Закрыть фильтры">×</button></header><div class="br-demo-filter-content"><fieldset><legend>Период</legend><div class="br-demo-date-range"><input type="date" aria-label="Начало периода"><span>—</span><input type="date" aria-label="Конец периода"></div></fieldset><fieldset><legend>Срок</legend><label><input type="radio" name="br-task-deadline" value="all" checked>Все</label><label><input type="radio" name="br-task-deadline" value="overdue">Просроченные</label></fieldset><fieldset><legend>Тип</legend>'+[1,2,3].map(n=>'<label data-br-tooltip="В демо нет данных о типах задач"><input type="checkbox" checked disabled>Тип '+n+'</label>').join('')+'</fieldset><label class="br-demo-switch"><input type="checkbox" role="switch">Выполненные</label></div>';app.append(pop);
  const [from,to]=pop.querySelectorAll('input[type="date"]'),overdue=pop.querySelector('[value="overdue"]'),all=pop.querySelector('[value="all"]'),completed=pop.querySelector('[role="switch"]');
  refreshTaskCards=()=>{taskCards.forEach(card=>{const text=card.textContent;const date=text.match(/Срок\s*(\d{2})\.(\d{2})\.(\d{4})/);const iso=card.dataset.due||(date?date[3]+'-'+date[2]+'-'+date[1]:'');const inPeriod=(!from.value||iso>=from.value)&&(!to.value||iso<=to.value);const isOverdue=/просроч/i.test(text)&&!card.dataset.completed;card.hidden=(!completed.checked&&card.dataset.completed==='true')||(overdue.checked&&!isOverdue)||!inPeriod||!text.toLowerCase().includes(taskSearch.value.toLowerCase().trim());});taskFilter.classList.toggle('br-demo-filter-active',overdue.checked||completed.checked||!!from.value||!!to.value);};
  const position=()=>{const a=app.getBoundingClientRect(),r=taskFilter.getBoundingClientRect(),scale=a.width/app.offsetWidth;pop.style.left=Math.max(4,Math.min((r.right-a.left)/scale-pop.offsetWidth,app.offsetWidth-pop.offsetWidth-4))+'px';pop.style.top=(r.bottom-a.top)/scale+8+'px';};
  taskFilterClose=()=>{pop.hidden=true;taskFilter.setAttribute('aria-expanded','false');hideTip();};
  button(taskFilter,'Фильтры задач',()=>{if(!pop.hidden){taskFilterClose();return;}hideTip();pop.hidden=false;taskFilter.setAttribute('aria-expanded','true');position();});
  pop.querySelector('header button').addEventListener('click',taskFilterClose);pop.addEventListener('change',refreshTaskCards);taskSearch.addEventListener('input',refreshTaskCards);
  app.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!taskFilter.contains(e.target))taskFilterClose();});
  pop.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();taskFilterClose();taskFilter.focus();}});
  resetTaskFilters=()=>{taskSearch.value='';from.value='';to.value='';all.checked=true;completed.checked=false;resetCompletion();refreshTaskCards();taskFilterClose();};
 }

 tasks.querySelectorAll('[data-name="CommonButtons"]').forEach(el=>{if(el.textContent.includes('1С')){el.setAttribute('aria-disabled','true');addTip(el,'Переход в 1С недоступен в демо');}});
 function showTip(el){
  if(!app.hasAttribute('data-brusnika-demo'))return;
  // release 9351:82435 — original black Formular tooltip, not an author annotation.
  tooltip.textContent=el.dataset.brTooltip;tooltip.hidden=false;
  const a=app.getBoundingClientRect(),r=el.getBoundingClientRect(),scale=a.width/app.offsetWidth;
  const x=el.querySelector('.br-download-icon')?(r.right-a.left)/scale-tooltip.offsetWidth:(r.left+r.width/2-a.left)/scale-tooltip.offsetWidth/2;
  const y=(r.top-a.top)/scale-tooltip.offsetHeight-8;
  tooltip.style.left=Math.max(4,Math.min(x,app.offsetWidth-tooltip.offsetWidth-4))+'px';
  tooltip.style.top=(y<48?(r.bottom-a.top)/scale+8:y)+'px';
 }
 app.addEventListener('pointerover',e=>{const el=e.target.closest('[data-br-tooltip]');if(el&&!el.contains(e.relatedTarget))showTip(el);});
 app.addEventListener('pointerout',e=>{const el=e.target.closest('[data-br-tooltip]');if(el&&!el.contains(e.relatedTarget))hideTip();});
 app.addEventListener('focusin',e=>{const el=e.target.closest('[data-br-tooltip]');if(el)showTip(el);});
 app.addEventListener('focusout',hideTip);
 app.addEventListener('pointerleave',hideTip);
 // The complete-task dialog uses the same original UI as the fifth case fragment.
 const overlay=document.createElement('div');overlay.className='br-demo-modal-layer';overlay.hidden=true;
 const modal=document.querySelector('#brusnika-complete-art .ap-canvas .br-complete').cloneNode(true);
 overlay.append(modal);app.append(overlay);
 const field=modal.querySelector('[data-name="TextField"]');
 const fieldText=field.querySelector('p');const input=document.createElement('input');input.type='url';input.placeholder=fieldText.textContent;input.setAttribute('aria-label','Ссылка на 1С');fieldText.replaceWith(input);
 const error=document.createElement('p');error.id='br-demo-url-error';error.className='br-demo-field-error';error.hidden=true;field.after(error);const fieldRow=field.parentElement;fieldRow.classList.add('br-demo-validation-row');
 const clearError=()=>{error.hidden=true;error.textContent='';field.classList.remove('br-demo-input-invalid');input.removeAttribute('aria-invalid');};
 function validateLink(){let message='';if(!input.value.trim())message='Укажите ссылку на документ в 1С';else {try {const url=new URL(input.value);if(!['http:','https:'].includes(url.protocol))throw new Error();}catch{message='Введите корректную ссылку';}}if(message){error.textContent=message;error.hidden=false;field.classList.add('br-demo-input-invalid');input.setAttribute('aria-invalid','true');return false;}clearError();return true;}
 input.setAttribute('aria-describedby',error.id);input.addEventListener('input',()=>{if(input.getAttribute('aria-invalid')==='true')validateLink();});
 let taskCompleteControl=null;
 const closeModal=()=>{overlay.hidden=true;input.value='';clearError();taskCompleteControl=null;};
 button(modal.querySelector('.br-c0b9704cfcf [data-name="IconButtons"]'),'Закрыть диалог',closeModal);
 const completeButtons=[...modal.querySelectorAll('[data-name="CommonButtons"]')];
 const returnOverlay=document.createElement('div');returnOverlay.className='br-demo-modal-layer br-demo-return-overlay';returnOverlay.hidden=true;app.append(returnOverlay);
 const returnModal=modal.cloneNode(true);returnModal.querySelector('.br-c6a3454ad48')?.remove();returnModal.classList.add('br-demo-return-modal');returnModal.querySelector('.br-c8123957bb1').textContent='Вернуть задачу в работу?';returnOverlay.append(returnModal);
 const returnButtons=[...returnModal.querySelectorAll('[data-name="CommonButtons"]')];returnButtons[1].querySelector('p').textContent='Вернуть';
 let returnTask=null;
 const closeReturn=()=>{returnOverlay.hidden=true;returnTask=null;};
 function openReturn(card,complete,restore){returnTask={card,complete,restore};returnOverlay.hidden=false;returnButtons[1].focus();}
 function clearCompleted(card){delete card.dataset.completed;card.classList.remove('br-demo-completed-card');card.querySelectorAll('.br-demo-task-done,.br-demo-return-button').forEach(el=>el.remove());const due=card.querySelector('.br-cb3fac41115,.br-ce0ea5091f1');if(due)due.hidden=false;card.querySelectorAll('[data-br-complete-button]').forEach(el=>el.hidden=false);const late=card.querySelector('.br-cd6a6e227e2 p');if(late)late.textContent=late.textContent.replace('Опоздание:','Просрочено:');}
 function showCompleted(card,control,date){card.dataset.completed='true';card.classList.add('br-demo-completed-card');control.hidden=true;const due=card.querySelector('.br-cb3fac41115,.br-ce0ea5091f1');if(due)due.hidden=true;
  const late=card.querySelector('.br-cd6a6e227e2 p');if(late)late.textContent=late.textContent.replace('Просрочено:','Опоздание:');
  const status=document.createElement('span');status.className='br-demo-task-done';status.textContent='Выполнено '+date;(card.querySelector('.br-c9a8df6457a')||card).append(status);
  const restore=control.cloneNode(true);restore.hidden=false;restore.removeAttribute('data-br-complete-button');restore.classList.add('br-demo-return-button');restore.querySelector('p').textContent='Вернуть в работу';const icon=document.createElement('img');icon.src=iconFor('ClockCounterClockwise-bold');icon.alt='';restore.querySelector('[data-name="Container"]')?.prepend(icon);control.after(restore);button(restore,'Вернуть в работу',()=>openReturn(card,control,restore));}
 button(returnModal.querySelector('.br-c0b9704cfcf [data-name="IconButtons"]'),'Закрыть подтверждение',closeReturn);button(returnButtons[0],'Отменить возврат',closeReturn);button(returnButtons[1],'Вернуть',()=>{if(returnTask)clearCompleted(returnTask.card);closeReturn();refreshTaskCards();showSnack('Задача возвращена в работу');});
 app.addEventListener('keydown',event=>{if(event.key==='Escape'&&(!overlay.hidden||!returnOverlay.hidden||!nested.hidden||historyPopover)){event.preventDefault();event.stopPropagation();if(!returnOverlay.hidden)closeReturn();else if(!overlay.hidden)closeModal();else if(historyPopover)closeHistory();else closeNested();}});

 button(completeButtons[0],'Отменить',closeModal);
 button(completeButtons[1],'Завершить задачу в демо',()=>{if(!validateLink()){input.focus();return;}if(taskCompleteControl){const card=taskCompleteControl.closest('.br-c27b59c16bc');if(card)showCompleted(card,taskCompleteControl,new Date().toLocaleDateString('ru-RU'));}closeModal();refreshTaskCards();showSnack('Задача выполнена');});
 input.required=true;
 tasks.querySelectorAll('[data-name="CommonButtons"]').forEach(el=>{if(el.textContent.trim()==='Завершить'){el.dataset.brCompleteButton='';button(el,'Завершить задачу',()=>{hideTip();taskFilterClose();taskCompleteControl=el;overlay.hidden=false;input.focus();});}});
 resetCompletion=()=>{tasks.querySelectorAll('.br-c27b59c16bc').forEach(card=>{clearCompleted(card);if(card.dataset.initialCompleted)showCompleted(card,card.querySelector('[data-br-complete-button]'),'22.08.2026');});};resetCompletion();refreshTaskCards();
 app.querySelectorAll('[data-name="SegmentedButtonItem"], [data-name="IconButtons"], [data-name="CommonButtons"]').forEach(el=>el.classList.add('br-demo-hoverable'));
 app._resetDemo=()=>{resetFilters();resetTaskFilters();restorePaint();hideSnack();closeNested();closeReturn();contractSearch.value='';contractRows.forEach(row=>row.hidden=false);if(child){child.hidden=true;first.setAttribute('aria-expanded','false');}openPanel();closeModal();hideTip();delete app.dataset.brusnikaDemo;app.inert=true;};
 selectTab('Договоры');
}
function fitProjectDiagram(){if(!projectDiagramArt)return;const inset=24,w=projectStage.clientWidth,h=projectStage.clientHeight,scale=Math.min((w-inset*2)/projectDiagramArt.offsetWidth,(h-inset*2)/projectDiagramArt.offsetHeight);if(scale<=0)return;projectDiagramArt.style.transform='scale('+scale+')';projectDiagramArt.style.left=(w-projectDiagramArt.offsetWidth*scale)/2+'px';projectDiagramArt.style.top=(h-projectDiagramArt.offsetHeight*scale)/2+'px';}
new ResizeObserver(fitProjectDiagram).observe(projectStage);
function fitProjectPrototype(){if(!projectPrototype)return;const w=projectStage.clientWidth,h=projectStage.clientHeight,scale=Math.min((w-32)/1440,(h-32)/900);projectPrototype.style.transform='translate(-50%,-50%) scale('+Math.max(.05,scale)+')';}
new ResizeObserver(fitProjectPrototype).observe(projectStage);
window.addEventListener('message',event=>{if(projectPrototype&&event.source===projectPrototype.contentWindow&&event.data?.type==='portfolio:close-demo'&&adminProjectDialog.open)adminProjectDialog.close();});
let projectPrototypeControls=null;
function setupProjectPrototypeControls(frame){
 if(!frame.src.includes('guarantee-letters.html')||frame!==projectPrototype)return;
 const doc=frame.contentDocument,role=doc?.querySelector('#demo-role'),scenario=doc?.querySelector('#demo-scenario'),reset=doc?.querySelector('#reset-demo');
 if(!role||!scenario||!reset)return;
 const controls=document.createElement('div');controls.className='project-prototype-controls';controls.setAttribute('aria-label',tr('Управление прототипом','Prototype controls'));
 const copies=[];
 for(const [caption,source] of [[tr('Роль','Role'),role],[tr('Сценарий','Scenario'),scenario]]){
  const label=document.createElement('label'),text=document.createElement('span'),select=source.cloneNode(true);
  text.textContent=caption;select.removeAttribute('id');select.value=source.value;
  if(document.documentElement.lang==='en'){const choices={insurer:'Insurer',clinic:'Clinic',normal:'No errors',network:'Interrupted connection',revoked:'Revoked power of attorney'};for(const option of select.options)option.textContent=choices[option.value]||option.textContent;}
  select.addEventListener('change',()=>{source.value=select.value;source.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));});
  label.append(text,select);controls.append(label);copies.push([select,source]);
 }
 const restart=document.createElement('button');restart.type='button';restart.textContent=tr('Начать заново','Restart');restart.addEventListener('click',()=>reset.click());controls.append(restart);
 const sync=()=>{copies.forEach(([outer,inner])=>{outer.value=inner.value;});};doc.addEventListener('change',sync);doc.addEventListener('click',()=>requestAnimationFrame(sync));sync();
 adminProjectDialog.querySelector('.gallery-toolbar .reel-ui').before(controls);projectPrototypeControls=controls;
}
function restoreProjectFrame(){if(projectPrototypeControls){projectPrototypeControls.remove();projectPrototypeControls=null;}if(projectPrototype){projectPrototype.remove();projectPrototype=null;projectStage.removeAttribute('data-prototype-gallery');}
 if(projectDiagramArt){projectDiagramHome.append(projectDiagramArt);projectDiagramArt.style.transform='';projectDiagramArt.style.left='';projectDiagramArt.style.top='';projectDiagramArt=null;projectDiagramHome=null;projectStage.removeAttribute('data-diagram-gallery');scheduleDiagramRedraw();}
 if(projectMovedFrame&&projectFrameHome){projectMovedFrame.querySelector('.br-cover-window .br-desktop')?._resetDemo?.();projectFrameHome.replaceWith(projectMovedFrame);if(projectMovedFrame.matches('[data-preview-pair]'))projectMovedFrame.querySelectorAll('.admin-viewport').forEach(fitAdminArt);projectMovedFrame.style.removeProperty('--detail-expanded-width');projectMovedFrame.style.removeProperty('--detail-expanded-scale');if(!projectMovedFrame.matches('[data-preview-pair]'))fitAdminArt(projectMovedFrame);}
 projectMovedFrame=null;projectFrameHome=null;projectStage.replaceChildren();projectStage.removeAttribute('data-detail-gallery');projectStage.removeAttribute('data-pair-gallery');
}
function showProjectFrame(index){
 hideAdminNote();restoreProjectFrame();projectFrameIndex=(index+projectFrames.length)%projectFrames.length;
 const item=projectFrames[projectFrameIndex];
 const ratio=item.viewport?(Number(item.viewport.dataset.artWidth)||1200)/(Number(item.viewport.dataset.artHeight)||675):16/9;
 projectStage.style.setProperty("--project-frame-ratio",String(ratio));
 // Desktop retains one gallery ratio; the expanded mobile canvas uses the current frame ratio.
 const step=item.figure?.closest('.decision')?.querySelector('.decision-step')?.textContent.trim();projectTitle.textContent=(step?step+' · ':'')+item.title;projectCount.textContent=(projectFrameIndex+1)+' / '+projectFrames.length;
 if(item.prototype){const frame=document.createElement('iframe');frame.className='project-prototype-frame';frame.title=item.title;frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-forms');frame.src=item.prototype;projectPrototype=frame;projectStage.setAttribute('data-prototype-gallery','');projectStage.append(frame);frame.addEventListener('load',()=>setupProjectPrototypeControls(frame),{once:true});fitProjectPrototype();}
 else if(item.pair){
  projectFrameHome=document.createElement('div');projectFrameHome.className='admin-viewport-placeholder';projectFrameHome.style.height=item.pair.offsetHeight+'px';
  item.pair.before(projectFrameHome);projectMovedFrame=item.pair;projectStage.setAttribute('data-pair-gallery','');projectStage.append(item.pair);projectStage.scrollTop=0;
  item.pair.querySelectorAll('.admin-viewport').forEach(fitAdminArt);
 }
 else if(item.diagram){projectDiagramHome=item.diagram.querySelector('.diagram-preview-viewport');projectDiagramArt=projectDiagramHome.querySelector('.diagram-art');projectStage.setAttribute('data-diagram-gallery','');projectStage.append(projectDiagramArt);fitProjectDiagram();scheduleDiagramRedraw();}
 else if(item.cover){const image=document.createElement('img');image.className='project-gallery-cover';image.src=item.cover;image.alt=tr('Интерфейс админки на фоне зелёного луга','Admin interface on a green meadow background');projectStage.append(image);}
 else{
  const viewport=item.viewport;
  if(viewport.dataset.previewDetail){fitAdminArt(viewport);const detail=viewport.querySelector('.case-detail-art')||prepareCaseDetail(viewport,viewport.querySelector('.ap-canvas'));const width=detail.offsetWidth||parseFloat(getComputedStyle(detail).getPropertyValue('--detail-width'))||740;viewport.style.setProperty('--detail-expanded-width',width+'px');projectStage.setAttribute('data-detail-gallery','');}
  projectFrameHome=document.createElement('div');projectFrameHome.className='admin-viewport-placeholder';
  projectFrameHome.style.height=viewport.offsetHeight+'px';
  viewport.before(projectFrameHome);projectMovedFrame=viewport;projectStage.append(viewport);if(item.figure.id==='brusnika-cover-art')setupBrusnikaDemo(viewport);fitAdminArt(viewport);
 }
 if(adminProjectDialog.open&&!adminProjectDialog.contains(document.activeElement))focus(projectClose);
}
function openProjectGallery(figure,opener){
 projectFrames=({'brusnika':brusnikaProjectFrames,'case':kepProjectFrames,'yc':rtProjectFrames,'game':gameProjectFrames,'vzr':vzrProjectFrames})[figure.closest('article').id]||adminProjectFrames;
 const referenceFrame=projectFrames.find(frame=>frame.viewport)?.viewport;
 const galleryRatio=referenceFrame?Number(referenceFrame.dataset.artWidth)/Number(referenceFrame.dataset.artHeight):16/9;
 projectStage.style.setProperty('--project-ratio',String(galleryRatio));
 hideAdminNote();projectOpener=opener;noteLayerHome.after(noteLayer);adminProjectDialog.append(noteLayer);
 document.body.style.overflow='hidden';adminProjectDialog.showModal();
 showProjectFrame(projectFrames.findIndex(item=>item.figure===figure||item.pair?.contains(figure)));focus(projectClose);
}
function closeProjectGallery(){hideAdminNote();adminProjectDialog.close();}
adminProjectDialog.querySelector('[data-project-prev]').addEventListener('click',()=>showProjectFrame(projectFrameIndex-1));
adminProjectDialog.querySelector('[data-project-next]').addEventListener('click',()=>showProjectFrame(projectFrameIndex+1));
projectClose.addEventListener('click',closeProjectGallery);
adminProjectDialog.addEventListener('cancel',event=>{event.preventDefault();closeProjectGallery();});
adminProjectDialog.addEventListener('close',()=>{hideAdminNote();restoreProjectFrame();noteLayerHome.after(noteLayer);document.body.style.overflow='';focus(projectOpener);});
adminProjectDialog.addEventListener('keydown',event=>{
 if((event.key==='ArrowLeft'||event.key==='ArrowRight')&&!event.target.closest('input,textarea,[role=tab]')){event.preventDefault();showProjectFrame(projectFrameIndex+(event.key==='ArrowRight'?1:-1));}
});
document.querySelectorAll('[data-expand-admin-art]').forEach(button=>button.addEventListener('click',()=>openProjectGallery(document.getElementById(button.dataset.expandAdminArt),button)));
document.querySelectorAll('.rt-location-trigger').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();hideAdminNote();const panel=document.getElementById(button.getAttribute('aria-controls'));const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));panel.hidden=!open;const viewport=button.closest('.admin-viewport');const note=viewport.querySelector('[data-admin-note="rt-note-location"]');if(note)note.hidden=!open;fitAdminArt(viewport);}));
// The artwork opens the gallery; author comments remain independent controls.
document.querySelectorAll('[data-preview-pair]').forEach(pair=>pair.addEventListener('click',event=>{if(adminProjectDialog.open||event.target.closest('.admin-note-marker,[data-expand-admin-art]'))return;const figure=pair.querySelector('figure');openProjectGallery(figure,figure.querySelector('[data-expand-admin-art]'));}));
document.querySelectorAll('#fasten .admin-figure,.kep-figure').forEach(figure=>{
 const viewport=figure.querySelector('.admin-viewport'),opener=viewport.querySelector('[data-expand-admin-art]');
 viewport.addEventListener('click',event=>{
  if(adminProjectDialog.open||event.target.closest('.admin-note-marker,[data-expand-admin-art],[data-game-pause]'))return;
  openProjectGallery(figure,opener);
 });
});




// Keep previews small while preserving one complete, readable diagram source.
const diagramDialog=document.querySelector('.diagram-dialog');
const diagramStage=diagramDialog.querySelector('.diagram-dialog-scroll');
const diagramClose=diagramDialog.querySelector('[data-diagram-close]');
const diagramPreviews=[...document.querySelectorAll('.diagram-preview')];
let diagramGroup=[],diagramIndex=0,diagramOpener=null,diagramArt=null,diagramHome=null;
function fitDiagramPreviews(){
 diagramPreviews.forEach(preview=>{
  const viewport=preview.querySelector('.diagram-preview-viewport'),art=viewport.querySelector('.diagram-art');
  if(!art||!viewport.clientWidth)return;
  const inset=parseFloat(getComputedStyle(preview).getPropertyValue("--diagram-preview-inset"))||0;
  const scale=Math.min((viewport.clientWidth-2*inset)/art.offsetWidth,(viewport.clientHeight-2*inset)/art.offsetHeight);
  art.style.transform='scale('+scale+')';
  art.style.left=((viewport.clientWidth-art.offsetWidth*scale)/2)+'px';
  art.style.top=((viewport.clientHeight-art.offsetHeight*scale)/2)+'px';
 });
}
function restoreDiagram(){
 if(diagramArt&&diagramHome){diagramHome.append(diagramArt);diagramArt.style.transform='';diagramArt.style.left='';diagramArt.style.top='';diagramArt.style.width='';}
 diagramArt=null;diagramHome=null;
}
function fitDiagramViewer(){
 if(!diagramArt||!diagramStage.clientWidth||!diagramStage.clientHeight)return;
 const inset=diagramStage.clientWidth<768?16:24;
 const availableWidth=Math.max(1,diagramStage.clientWidth-inset*2);
 const availableHeight=Math.max(1,diagramStage.clientHeight-inset*2);
 const scale=Math.min(availableWidth/diagramArt.offsetWidth,availableHeight/diagramArt.offsetHeight);
 diagramArt.style.transform='scale('+scale+')';
 diagramArt.style.left=((diagramStage.clientWidth-diagramArt.offsetWidth*scale)/2)+'px';
 diagramArt.style.top=((diagramStage.clientHeight-diagramArt.offsetHeight*scale)/2)+'px';
}
function showDiagram(next){
 restoreDiagram();diagramIndex=(next+diagramGroup.length)%diagramGroup.length;
 const preview=diagramGroup[diagramIndex];diagramHome=preview.querySelector('.diagram-preview-viewport');diagramArt=diagramHome.querySelector('.diagram-art');
 diagramArt.style.transform='none';diagramArt.style.left='';diagramArt.style.top='';diagramStage.append(diagramArt);
 diagramDialog.querySelector('#diagram-dialog-title').textContent=preview.dataset.diagramTitle;
 diagramDialog.querySelector('.diagram-count').textContent=(diagramIndex+1)+' / '+diagramGroup.length;
 diagramDialog.querySelector('[data-diagram-prev]').hidden=diagramGroup.length<2;
 diagramDialog.querySelector('[data-diagram-next]').hidden=diagramGroup.length<2;
 diagramStage.scrollTop=0;diagramStage.scrollLeft=0;fitDiagramViewer();scheduleDiagramRedraw();
}
diagramPreviews.forEach(preview=>{
 preview.addEventListener('click',()=>{
  if(preview===brusnikaDiagram||preview.closest('#case')){openProjectGallery(preview.closest('.journey-figure'),preview.querySelector('.diagram-expand'));return;}
  diagramOpener=preview.querySelector('.diagram-expand');diagramGroup=diagramPreviews.filter(item=>item.closest('article')===preview.closest('article'));
  document.body.style.overflow='hidden';diagramDialog.showModal();showDiagram(diagramGroup.indexOf(preview));focus(diagramClose);
 });
 new ResizeObserver(()=>scheduleDiagramRedraw()).observe(preview);
});
diagramDialog.querySelector('[data-diagram-prev]').addEventListener('click',()=>showDiagram(diagramIndex-1));
diagramDialog.querySelector('[data-diagram-next]').addEventListener('click',()=>showDiagram(diagramIndex+1));
diagramClose.addEventListener('click',()=>diagramDialog.close());
diagramDialog.addEventListener('close',()=>{restoreDiagram();document.body.style.overflow='';scheduleDiagramRedraw();focus(diagramOpener);});
diagramDialog.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)&&event.target!==diagramStage){event.preventDefault();showDiagram(diagramIndex+(event.key==='ArrowRight'?1:-1));}});

// Draw only the transitions already present in each source flow.
const diagramRoots=[...document.querySelectorAll('.figflow,.steps-canvas')];
const diagramNS='http://www.w3.org/2000/svg';
function diagramElement(name,attrs){const el=document.createElementNS(diagramNS,name);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));return el;}
function drawDiagram(root,index){
 if(!root.clientWidth||!root.clientHeight)return;
 let svg=root.querySelector(':scope>.diagram-connectors');
 if(!svg){svg=diagramElement('svg',{class:'diagram-connectors','aria-hidden':'true',focusable:'false'});root.prepend(svg);}
 svg.setAttribute('viewBox','0 0 '+root.clientWidth+' '+root.clientHeight);
 const defs=diagramElement('defs',{}),marker=diagramElement('marker',{id:'diagram-arrow-'+index,viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:7,markerHeight:7,orient:'auto',markerUnits:'userSpaceOnUse'});
 marker.append(diagramElement('path',{d:'M1 1 L7 4 L1 7 Z'}));defs.append(marker);svg.replaceChildren(defs);
 const isDataFlow=root.classList.contains("br-data-flow");
 const box=root.getBoundingClientRect(),scaleX=box.width/root.clientWidth,scaleY=box.height/root.clientHeight;
 function bounds(el){const r=el.getBoundingClientRect();return {x:(r.left-box.left)/scaleX,y:(r.top-box.top)/scaleY,w:r.width/scaleX,h:r.height/scaleY};}
 function connect(from,to){
  if(!from||!to)return;
  const a=bounds(from),b=bounds(to);if(!a.w||!b.w)return;
  let sx,sy,ex,ey,d;
  if(root.classList.contains('letters-flow')){
   const ax=a.x+a.w/2,bx=b.x+b.w/2,ay=a.y+a.h/2,by=b.y+b.h/2;
   const dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);if(length<1)return;
   const ux=dx/length,uy=dy/length;
   // Intersect a direct connector with the actual rectangular card borders.
   // The arrowhead shares its direction with the shaft, even across lanes.
   const reach=r=>Math.min(Math.abs(ux)>.001?r.w/2/Math.abs(ux):Infinity,Math.abs(uy)>.001?r.h/2/Math.abs(uy):Infinity);
   const start=reach(a)+4,end=reach(b)+4;
   const sx=ax+ux*start,sy=ay+uy*start,ex=bx-ux*end,ey=by-uy*end;
   const hx=ex-ux*8,hy=ey-uy*8;
   const manual=root.classList.contains('flow-fragmented')||from.dataset.step[0]===to.dataset.step[0];
   svg.append(diagramElement('path',{d:`M ${sx} ${sy} L ${ex} ${ey}`,class:manual?'flow-manual-wire':'flow-data-wire'}),diagramElement('path',{d:`M ${hx-uy*5} ${hy+ux*5} L ${ex} ${ey} L ${hx+uy*5} ${hy-ux*5}`}));
   return;
  }
  if(root.classList.contains('flow-simple')){
   const legal=bounds(root.querySelector('.flow-legal')),erp=bounds(root.querySelector('.flow-erp'));
   const edge=from.dataset.step;
   const source=edge==='source-quality'||edge==='source-safety';
   const data=source||edge==='erp-data';
   const outward=source||edge==='task';
   let sy,ey,sx,ex;
   if(source){sx=a.x+a.w+4;ex=legal.x-4;sy=a.y+a.h/2;ey=legal.y+legal.h*(edge==='source-quality'?.42:.56);}
   else if(edge==='erp-data'){sx=erp.x-4;ex=legal.x+legal.w+4;sy=ey=legal.y+legal.h/2;}
   else if(edge==='task'){sx=legal.x+legal.w+4;ex=erp.x-4;sy=ey=legal.y+legal.h*.70;}
   else{sx=erp.x-4;ex=legal.x+legal.w+4;sy=ey=legal.y+legal.h*.90;}
   const sign=outward?1:-1,mid=(sx+ex)/2;
   const d=source?`M ${sx} ${sy} C ${mid} ${sy}, ${mid} ${ey}, ${ex} ${ey}`:`M ${sx} ${sy} H ${ex}`;
   svg.append(diagramElement('path',{d,class:data?'flow-data-wire':'flow-manual-wire'}),diagramElement('path',{d:`M ${ex-sign*8} ${ey-5} L ${ex} ${ey} L ${ex-sign*8} ${ey+5}`}));
   if(edge==='erp-data'){
    const label=diagramElement('text',{x:mid,y:sy-20,'text-anchor':'middle',class:'flow-edge-data'});
    const first=diagramElement('tspan',{x:mid,dy:-8});first.textContent=tr('Договоры, калькуляции,','Contracts, cost estimates,');
    const second=diagramElement('tspan',{x:mid,dy:16});second.textContent=tr('график, статус сотрудничества','schedule, contractor status');
    label.append(first,second);svg.append(label);
   } else if(edge==='task'||edge==='erp-actions'){
    const hasDoc=edge==='task',title=hasDoc?tr('Письмо / претензия','Notice / claim'):tr('Ссылка на документ','Document link');
    const g=diagramElement('g',{class:'flow-edge-chip',transform:`translate(${mid} ${sy})`});
    const label=diagramElement('text',{x:hasDoc?10:0,y:0,'text-anchor':'middle','dominant-baseline':'middle',class:'flow-edge-label'});label.textContent=title;
    g.append(label);svg.append(g);
    const width=label.getComputedTextLength()+24+(hasDoc?20:0);
    g.prepend(diagramElement('rect',{x:-width/2,y:-12,width,height:24,rx:12,class:'flow-edge-pill'}));
    if(hasDoc){const icon=diagramElement('g',{class:'flow-edge-document',transform:`translate(${-width/2+8} -8) scale(.8)`});icon.append(diagramElement('path',{d:'M5 1 H12 L17 6 V19 H5 Z M12 1 V6 H17 M8 10 H14 M8 14 H14'}));g.append(icon);}
   }
   return;
  }
  if(isDataFlow){
   sx=a.x+a.w;sy=a.y+a.h/2;ex=b.x-4;ey=b.y+b.h/2;
   // Route the three sources through the column gutter, with separate entry points.
   const entryOffset=from.dataset.step==='source-1c'?-28:from.dataset.step==='source-safety'?28:0;
   ey+=entryOffset;
   const bend=(sx+ex)/2;
   const turn=Math.min(6,Math.abs(ey-sy)/2,Math.abs(ex-sx)/4);
   d=Math.abs(ey-sy)>.5
    ? `M ${sx} ${sy} H ${bend-turn} Q ${bend} ${sy} ${bend} ${sy+Math.sign(ey-sy)*turn} V ${ey-Math.sign(ey-sy)*turn} Q ${bend} ${ey} ${bend+turn} ${ey} H ${ex}`
    : `M ${sx} ${sy} H ${ex}`;
   svg.append(diagramElement('path',{d}),diagramElement('path',{d:`M ${ex-8} ${ey-5} L ${ex} ${ey} L ${ex-8} ${ey+5}`}));
   return;
  }
  if(b.x>=a.x+a.w-2&&Math.abs(a.y-b.y)<8){
   sx=a.x+a.w;sy=a.y+a.h/2;ex=b.x-3;ey=b.y+b.h/2;const mid=(sx+ex)/2;d=`M ${sx} ${sy} C ${mid} ${sy}, ${mid} ${ey}, ${ex} ${ey}`;
  }else{
   const up=b.y+b.h<a.y;
   sx=a.x+a.w/2;sy=up?a.y:a.y+a.h;ex=b.x+b.w/2;ey=up?b.y+b.h+3:b.y-3;
   const mid=(sy+ey)/2;d=`M ${sx} ${sy} C ${sx} ${mid}, ${ex} ${mid}, ${ex} ${ey}`;
  }
  const path=diagramElement('path',{d,'marker-end':'url(#diagram-arrow-'+index+')'});if(root.classList.contains('flow-fragmented'))path.setAttribute('stroke-dasharray','4 4');
  svg.append(path,diagramElement('circle',{cx:sx,cy:sy,r:2}));
 }
 if(root.matches('.journey-flow')){
  root.dataset.journeyEdges.split(',').forEach(edge=>{const [from,to]=edge.split(':');connect(root.querySelector('[data-step="'+from+'"]'),root.querySelector('[data-step="'+to+'"]'));});
 }else if(root.matches('.steps-canvas')){const items=[...root.querySelectorAll('.steps>li')];items.slice(0,-1).forEach((item,i)=>connect(item,items[i+1]));}
 else{root.querySelectorAll('.flow-row').forEach(lane=>{const items=[...lane.children].filter(el=>el.matches('.node,.stack'));items.slice(0,-1).forEach((item,i)=>{if(item.classList.contains('arr'))connect(item,items[i+1]);});});}
}

let diagramRedrawPending=false;
function scheduleDiagramRedraw(){if(diagramRedrawPending)return;diagramRedrawPending=true;requestAnimationFrame(()=>{diagramRedrawPending=false;fitDiagramViewer();fitDiagramPreviews();diagramRoots.forEach(drawDiagram);});}
const diagramObserver=new ResizeObserver(scheduleDiagramRedraw);diagramRoots.forEach(el=>diagramObserver.observe(el));diagramObserver.observe(diagramStage);
window.addEventListener('resize',scheduleDiagramRedraw);document.fonts.ready.then(scheduleDiagramRedraw);


// Align editorial copy to the visible image rather than to its gallery controls.
const caseMediaPairs=[...document.querySelectorAll('.case-copy .decision')].map(row=>({copy:row.firstElementChild,panel:row.children[1]})).filter(pair=>pair.panel);
const problemCopy=document.querySelector('#fasten-problem~.split'),problemMedia=document.querySelector('#fasten-problem~.admin-before-evidence');
if(problemCopy&&problemMedia)caseMediaPairs.push({copy:problemCopy,panel:problemMedia});
caseMediaPairs.forEach(({copy})=>copy.classList.add('case-media-copy'));
function alignCaseMediaCopy(){
 caseMediaPairs.forEach(({copy,panel})=>{
  const image=[...panel.querySelectorAll('.admin-viewport,.zoom-image,.admin-viewport-placeholder')].find(el=>el.getBoundingClientRect().width>0);
  const offset=image?Math.max(0,image.getBoundingClientRect().top-panel.getBoundingClientRect().top):0;
  copy.style.setProperty('--media-heading-height',offset+'px');
 });
}
const caseMediaObserver=new ResizeObserver(alignCaseMediaCopy);
caseMediaPairs.forEach(({panel})=>caseMediaObserver.observe(panel));
window.addEventListener('resize',alignCaseMediaCopy);window.addEventListener('hashchange',()=>requestAnimationFrame(alignCaseMediaCopy));document.fonts.ready.then(alignCaseMediaCopy);

render(true);
})();
