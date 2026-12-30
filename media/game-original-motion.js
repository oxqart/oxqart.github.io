/* Actual Figma sprite phases. The camera and characters never change position. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),scenes=[...document.querySelectorAll('.game-original-scene')],states=new Map();let ticker;
 scenes.forEach(scene=>states.set(scene,{visible:false,time:0,frame:0}));
 function tick(){states.forEach((state,scene)=>{if(!state.visible||reduced.matches||document.hidden)return;state.time+=120;state.frame++;
  scene.querySelectorAll('[data-sprite-sequence]').forEach(stack=>{const images=[...stack.children],rate=['coin','pigeon'].includes(stack.dataset.spriteSequence)?1:['boss','scooter','king','umbrella'].includes(stack.dataset.spriteSequence)?2:5;const active=stack.dataset.spriteSequence==='hero'?(state.frame%28===23||state.frame%28===24?1:0):(Math.floor(state.frame/rate)+(+stack.dataset.spriteOffset||0))%images.length;images.forEach((im,i)=>{im.style.opacity=i===active?'1':'0';});});
  scene.querySelectorAll('[data-game-clock]').forEach(el=>{const seconds=+el.dataset.gameClock+Math.floor(state.time/1000);el.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');});
 });}
 function sync(){clearInterval(ticker);states.forEach((s,scene)=>scene.classList.toggle('is-playing',s.visible&&!document.hidden&&!reduced.matches));if(!reduced.matches&&!document.hidden&&[...states.values()].some(s=>s.visible))ticker=setInterval(tick,120);}
 if(!scenes.length)return;
 new IntersectionObserver(entries=>{entries.forEach(e=>states.get(e.target).visible=e.isIntersecting);sync();},{threshold:0}).observe(scenes[0]);
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>states.get(e.target).visible=e.isIntersecting);sync();});scenes.slice(1).forEach(scene=>observer.observe(scene));document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
})();
