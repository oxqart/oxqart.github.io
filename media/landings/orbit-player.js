(() => {
  const stage = document.querySelector('[data-orbit-player]');
  if (!stage) return;
  const devices = [...stage.querySelectorAll('.orbit-device')];
  const plays = [...stage.querySelectorAll('[data-orbit-play]')];
  const elapsedLabel = stage.querySelector('[data-orbit-elapsed]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 195;
  let elapsed = 62;
  let paused = reduce.matches;
  let visible = false;
  let request;
  let last;
  let lastPaint = 0;

  const resize = () => devices.forEach(device => device.style.setProperty('--orbit-scale', device.getBoundingClientRect().width / 496.241));
  const observer = new ResizeObserver(resize);
  devices.forEach(device => observer.observe(device));
  resize();

  function paint() {
    stage.style.setProperty('--orbit-progress', elapsed / duration);
    elapsedLabel.textContent = Math.floor(elapsed / 60) + ':' + String(Math.floor(elapsed % 60)).padStart(2, '0');
  }
  function frame(now) {
    if (last !== undefined) elapsed = (elapsed + (now - last) / 1000) % duration;
    last = now;
    if (now - lastPaint > 80) { paint(); lastPaint = now; }
    request = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = undefined;
    const running = !paused && visible && !document.hidden;
    stage.classList.toggle('is-playing', running);
    stage.classList.toggle('is-paused', paused);
    plays.forEach(play => {
      play.setAttribute('aria-pressed', String(paused));
      play.setAttribute('aria-label', paused ? 'Продолжить воспроизведение' : 'Приостановить воспроизведение');
    });
    if (running) request = requestAnimationFrame(frame);
  }
  plays.forEach(play => play.addEventListener('click', () => { paused = !paused; sync(); }));
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', () => { paused = reduce.matches; sync(); });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: .25 }).observe(stage);
  if(document.body.classList.contains('portfolio-v15')){
    const dialog=document.querySelector('.orbit-gallery-dialog'),open=stage.querySelector('.orbit-static-open');
    if(dialog&&open){
      let placeholder,previousOverflow='';
      open.addEventListener('click',event=>{
        event.preventDefault();event.stopImmediatePropagation();if(dialog.open)return;
        placeholder=document.createElement('div');placeholder.style.height=stage.offsetHeight+'px';stage.before(placeholder);
        previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
        dialog.querySelector('.orbit-gallery-content').append(stage);dialog.showModal();open.disabled=true;resize();dialog.querySelector('[data-orbit-close]').focus();
      },true);
      dialog.querySelector('[data-orbit-close]').addEventListener('click',()=>dialog.close());
      dialog.addEventListener('close',()=>{placeholder.replaceWith(stage);document.body.style.overflow=previousOverflow;open.disabled=false;resize();open.focus({preventScroll:true});});
    }
  }
  paint();
  sync();
})();
