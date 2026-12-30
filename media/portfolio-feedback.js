/* Shared presentation details: one fullscreen glyph and the same Orbit artwork in the home reel. */
(()=>{
 const icon='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg>';
 document.querySelectorAll('.image-expand-icon,.live-expand').forEach(el=>{el.innerHTML=icon;});
 document.querySelectorAll('.case-card').forEach(card=>{
  const action=card.querySelector('.case-prototype-link'),title=card.querySelector('.title'),domain=card.querySelector('.domain');if(!action||!title||!domain)return;
  const align=()=>{const box=card.getBoundingClientRect(),a=title.getBoundingClientRect(),b=domain.getBoundingClientRect();if(!box.width)return;action.style.left=(a.left-box.left)+'px';action.style.top=(b.bottom-box.top+16)+'px';action.style.bottom='auto';};
  new ResizeObserver(align).observe(card);document.fonts.ready.then(align);align();
 });
 const home=document.querySelector('[data-native-orbit-preview]'),source=document.querySelector('#concepts-orbit .orbit-stage');
 if(home&&source){
  const preview=source.cloneNode(true);preview.className='orbit-stage orbit-home-preview';preview.removeAttribute('data-orbit-player');
  preview.querySelectorAll('.orbit-static-open,.admin-note-marker,.admin-note-popover').forEach(el=>el.remove());preview.querySelectorAll('button').forEach(el=>{const visual=document.createElement('span');for(const attr of el.attributes)if(!['type','tabindex','role','id'].includes(attr.name)&&!attr.name.startsWith('aria-'))visual.setAttribute(attr.name,attr.value);visual.setAttribute('aria-hidden','true');visual.append(...el.childNodes);el.replaceWith(visual);});preview.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  preview.querySelectorAll('.orbit-ui').forEach(el=>{el.style.transformOrigin='0 0';el.style.transform='scale(var(--orbit-scale))';});
  home.append(preview);home.classList.add('has-native-orbit');
  const resize=()=>{const css=getComputedStyle(preview),availableHeight=preview.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom),availableWidth=preview.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),width=Math.max(0,Math.min(availableHeight*496.241/1074.526,(availableWidth-parseFloat(css.gap))/2));preview.style.setProperty('--orbit-home-device-width',width+'px');preview.querySelectorAll('.orbit-device').forEach(el=>el.style.setProperty('--orbit-scale',width/496.241));};new ResizeObserver(resize).observe(home);resize();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');let visible=false;
  const sync=()=>preview.classList.toggle('is-playing',visible&&!document.hidden&&!reduced.matches&&home.dataset.place==='front');
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync();}).observe(home);new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['data-place']});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 }
 // Use the existing selected value; the amount always retains readable digit groups after editing.
 document.querySelectorAll('.af-product').forEach(el=>el.setAttribute('aria-label','Бизнес-ипотека'));
})();
