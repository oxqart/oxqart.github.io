(() => {
  const english=document.documentElement.lang==="en";
  const gallery = document.querySelector('[data-alfa-concepts]');
  if (gallery) {
    const concepts = english ? [
      ['Choose a property', 'Switching between a warehouse, office and apartment changes the 3D object and headline. Mortgage terms and the application button stay in place, making it easy to compare options and calculate a payment'],
      ['Dashboard', 'Payment calculator, terms and the path to closing in one screen. Users can compare the numbers and proceed to an application'],
      ['Room to grow', 'A light design focused on business opportunities. The calculator helps users move from the idea to checking financing terms']
    ] : [
      ['Выбор помещения', 'Склад, офис и квартира на первом экране. При переключении меняются 3D-объект и заголовок, а условия и кнопка заявки остаются на месте.'],
      ['Панель управления', 'Расчёт, условия и путь к сделке на одном экране. Пользователь может сразу сравнить параметры и перейти к заявке.'],
      ['Пространство для роста', 'Светлая страница с акцентом на возможностях бизнеса. Калькулятор помогает перейти от идеи к расчёту условий.']
    ];
    const panels = [...gallery.querySelectorAll('[data-alfa-concept-panel]')];
    const controls = gallery.querySelector('.alfa-concept-controls');
    let concept = 0;
    function choose(next) {
      concept = (next + concepts.length) % concepts.length;
      panels.forEach((panel, i) => { panel.hidden = i !== concept; });
      gallery.querySelector('[data-alfa-concept-title]').textContent = concepts[concept][0];
      gallery.querySelector('[data-alfa-concept-description]').textContent = !english && document.body.classList.contains('portfolio-v15') ? (concept===0 ? 'При переключении между складом, офисом и квартирой меняются 3D-объект и заголовок. Условия ипотеки и кнопка заявки остаются на месте, чтобы можно было сравнить варианты и перейти к расчёту' : concepts[concept][1].replace(/\.$/, '')) : concepts[concept][1];
      gallery.querySelector('[data-alfa-concept-count]').textContent = (concept + 1) + ' / ' + concepts.length;
    }
    gallery.querySelector('[data-alfa-concept-prev]').addEventListener('click', () => choose(concept - 1));
    gallery.querySelector('[data-alfa-concept-next]').addEventListener('click', () => choose(concept + 1));
    controls.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      choose(concept + (event.key === 'ArrowRight' ? 1 : -1));
    });
  }
  const root=document.querySelector('[data-alfa-motion]');if(!root)return;
  // v15: dissolve complete source artboards over an opaque outgoing frame.
  // Keep the complete artboards as a safety layer; the soft-edged object moves independently.
  const scenes=[...root.querySelectorAll('[data-alfa-scene]')];
  if (scenes.length) {
    const zoom=root.querySelector('.zoom-image'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let index=0, visible=false, ready=false, timer, cleanup;
    const numerals=[...root.querySelectorAll('[data-alfa-number]')];
    const benefits=[...root.querySelectorAll('[data-alfa-benefit]')];
    function show(next) {
      const nextImage=scenes[next]?.querySelector('.alfa-scene-base');
      if (next===index || !nextImage?.complete || !nextImage.naturalWidth) return;
      clearTimeout(cleanup);
      const previous=scenes[index], incoming=scenes[next];
      scenes.forEach(scene=>scene.classList.remove('is-active','is-underlay','is-entering'));
      previous.classList.add('is-underlay');
      void incoming.offsetWidth;
      incoming.classList.add('is-active','is-entering');
      numerals.forEach(n=>n.classList.remove('is-active','is-exiting'));
      numerals[index]?.classList.add('is-exiting');
      numerals[next]?.classList.add('is-active');
      benefits.forEach(b=>{
        b.classList.toggle('is-active',Number(b.dataset.alfaBenefit)===next);
        b.classList.toggle('is-exiting',Number(b.dataset.alfaBenefit)===index);
      });
      index=next;
      root.dataset.property=String(index);
      root.style.setProperty('--alfa-option-index', index);
      zoom.dataset.zoomSrc=incoming.dataset.src;
      zoom.dataset.zoomAlt=(english?'Commercial mortgage: ':'Бизнес-ипотека: ')+incoming.dataset.label;
      zoom.setAttribute('aria-label',(english?'Expand mockup: ':'Увеличить макет: ')+incoming.dataset.label);
      cleanup=setTimeout(()=>{previous.classList.remove('is-underlay');incoming.classList.remove('is-entering');}, reduced.matches?0:1250);
    }
    function sync() {
      clearInterval(timer);
      const running=ready && visible && !document.hidden && !reduced.matches;
      root.classList.toggle('is-running',running);
      if(running) timer=setInterval(()=>show((index+1)%scenes.length),6000);
    }
    reduced.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting&&entries[0].intersectionRatio>.15;
      sync();
    },{threshold:[0,.15,.3]}).observe(root);
    root.dataset.property='0';
    Promise.allSettled([...scenes,...numerals,...benefits].flatMap(scene=>[...scene.querySelectorAll('img')].map(img=>img.decode()))).then(()=>{ready=true;sync();});
    return;
  }
  const frames=[...root.querySelectorAll('[data-alfa-chest]')],words=[...root.querySelectorAll('[data-alfa-red]')],options=[...root.querySelectorAll('[data-alfa-option]')];
  const zoom=root.querySelector('.zoom-image'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,visible=false,timer,cleanup;const infos=[...root.querySelectorAll("[data-alfa-info]")];
  function show(next,initial=false){
    clearTimeout(cleanup);index=next;root.dataset.property=String(index);root.style.setProperty('--alfa-option-index',index);
    frames.forEach(frame=>{frame.classList.remove('is-active','is-exiting');frame.setAttribute('aria-hidden','true');});
    words.forEach((word,i)=>word.classList.toggle('is-active',i===index));
    infos.forEach((info,i)=>info.classList.toggle('is-active',i===index));
    options.forEach((option,i)=>option.classList.toggle('is-active',i===index));
    root.classList.remove('is-cycle-start');void root.offsetWidth;root.classList.add('is-cycle-start');
    const enter=()=>{frames[index].classList.add('is-active');frames[index].setAttribute('aria-hidden','false');};
    if(initial||reduced.matches)enter();else cleanup=setTimeout(enter,220);
    zoom.dataset.zoomSrc=frames[index].dataset.src;zoom.dataset.zoomAlt=(english?'Commercial mortgage: ':'Бизнес-ипотека: ')+frames[index].dataset.label;zoom.setAttribute('aria-label',(english?'Expand mockup: ':'Увеличить макет: ')+frames[index].dataset.label);
  }
  function sync(){clearInterval(timer);const running=!reduced.matches&&visible&&!document.hidden;root.classList.toggle('is-running',running);if(running)timer=setInterval(()=>show((index+1)%frames.length),6000);}
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>.15;sync();},{threshold:[0,.15,.3]}).observe(root);
  show(0,true);sync();
})();
