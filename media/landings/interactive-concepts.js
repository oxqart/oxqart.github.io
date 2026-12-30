(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const amount = value => Number(String(value).replace(/[\s\u00a0\u202f]/g,''));
  const formatAmount = value => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(value);
  const money = value => new Intl.NumberFormat('ru-RU', {maximumFractionDigits:0}).format(value) + ' ₽';
  let serial = 0;
  let viewer;
  const notifyVisibility = () => document.dispatchEvent(new Event('live-preview-visibility'));
  function summary(form) {
    if (!form.reportValidity()) return;
    const values = calculate(form);
    if (!values) return;
    const modal = document.createElement('dialog');
    modal.className = 'af-summary-dialog';
    modal.setAttribute('aria-label','Предварительный расчёт');
    modal.innerHTML = `<h2>Предварительный расчёт</h2><dl>${[['Стоимость объекта',money(values.price)],['Первоначальный взнос',money(values.down)],['Сумма кредита',money(values.loan)],['Срок',values.years+' лет'],['Ставка','22% годовых'],['Платёж в месяц',money(values.monthly)]].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl><p>Расчёт по условиям концепта. Итоговые условия определяет банк после рассмотрения заявки.</p><button class="af-primary" type="button">Вернуться к параметрам</button>`;
    document.body.append(modal);
    modal.querySelector('button').addEventListener('click',()=>modal.close());
    modal.addEventListener('close',()=>{modal.remove();notifyVisibility();});
    modal.showModal();notifyVisibility();
  }
  function calculate(form) {
    const price = amount(form.querySelector('[data-af-price]').value);
    const down = amount(form.querySelector('[data-af-down]').value);
    const years = Number(form.querySelector('input[type=radio]:checked').value);
    let error = '';
    if (!Number.isFinite(price)||price<10000000||price>150000000) error='Укажите стоимость от 10 до 150 млн ₽';
    else if (!form.querySelector('[data-af-down]').value || !Number.isFinite(down)||down<0||down>price*.5) error='Взнос должен быть от 0 до 50% стоимости';
    const loan=price-down,rate=.22/12,months=years*12;
    const monthly=loan*rate/(1-Math.pow(1+rate,-months));
    form.querySelector('[data-af-error]').textContent=error;
    form.querySelector('[type=submit]').disabled=!!error;
    form.querySelector('[data-af-monthly]').textContent=error?'—':money(monthly);
    form.querySelector('[data-af-loan]').textContent=error?'—':money(loan);
    if(!error){
      form.querySelector('[data-af-price-range]').value=price;
      form.querySelector('[data-af-down-range]').value=down/price*100;
      form.querySelector('[data-af-down-percent]').textContent=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(down/price*100)+'% от стоимости';
      form.querySelector('[data-af-down]').max=price*.5;
    }
    form.querySelectorAll('input[type=range]').forEach(range=>{const value=(Number(range.value)-Number(range.min))/(Number(range.max)-Number(range.min))*100;range.style.setProperty('--range-fill',value+'%');});
    return error?null:{price,down,loan,years,monthly};
  }
  function initCalc(root) {
    const form=root.querySelector('[data-af-calc]');if(!form)return;
    const price=form.querySelector('[data-af-price]'),down=form.querySelector('[data-af-down]');
    [price,down].forEach(input=>{input.type='text';input.inputMode='numeric';input.value=formatAmount(amount(input.value));input.addEventListener('blur',()=>{if(input.value.trim())input.value=formatAmount(amount(input.value));});});
    form.addEventListener('input',event=>{
      const t=event.target;
      if(t.matches('[data-af-price-range]')){
        const percent=Number(form.querySelector('[data-af-down-range]').value);
        price.value=t.value;down.value=Math.round(amount(price.value)*percent/100);
      }else if(t.matches('[data-af-price]')&&amount(price.value)>=10000000){
        down.value=Math.round(amount(price.value)*Number(form.querySelector('[data-af-down-range]').value)/100);
      }else if(t.matches('[data-af-down-range]'))down.value=Math.round(amount(price.value)*Number(t.value)/100);
      if(t.type==='range'){price.value=formatAmount(amount(price.value));down.value=formatAmount(amount(down.value));}
      calculate(form);
    });
    form.addEventListener('submit',event=>{event.preventDefault();summary(form);});
    root.querySelectorAll('[data-af-review]').forEach(button=>button.addEventListener('click',()=>summary(form)));
    calculate(form);
  }
  function initPetflix(root) {
    const assets='media/landings/interactive-assets/';
    const canvas=root.querySelector('.live-canvas');
    const panels=[...root.querySelectorAll('[data-pf-panel]')];
    const toggle=root.querySelector('[data-pf-toggle]');
    // The UI is a recorded-style demonstration, not a working prototype.
    canvas.inert=true;
    canvas.setAttribute('inert','');
    canvas.setAttribute('aria-hidden','true');
    canvas.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(element=>{element.tabIndex=-1;});
    canvas.querySelectorAll('[data-pf-remote-focus]').forEach(node=>node.remove());
    const focusFrame=document.createElement('div');
    focusFrame.className='pf-remote-focus';
    focusFrame.dataset.pfRemoteFocus='';
    canvas.append(focusFrame);
    const steps=[
      {at:0,screen:'home',name:'home-intro'},
      {at:650,screen:'home',target:'.pf-themes>span:nth-child(3)',name:'home-cats'},
      {at:1600,screen:'home',target:'.pf-themes>span:nth-child(4)',name:'home-mice'},
      {at:2550,screen:'home',target:'.pf-themes+.pf-green',name:'home-categories'},
      {at:3550,screen:'home',target:'.pf-nav [data-pf-go="search"]',name:'home-search'},
      {at:4550,screen:'home',target:'.pf-nav [data-pf-go="search"]',press:true,name:'home-search-confirm'},
      {at:5200,screen:'search',target:'.pf-poster[data-pf-movie="0"]',name:'search-mouse'},
      {at:6250,screen:'search',target:'.pf-poster[data-pf-movie="1"]',name:'search-guardians'},
      {at:7200,screen:'search',target:'.pf-poster[data-pf-movie="2"]',name:'search-catlight'},
      {at:8050,screen:'search',target:'.pf-poster[data-pf-movie="3"]',name:'search-penguins'},
      {at:8950,screen:'search',target:'.pf-poster[data-pf-movie="2"]',name:'search-return-catlight'},
      {at:10000,screen:'search',target:'.pf-poster[data-pf-movie="2"]',press:true,name:'search-confirm'},
      {at:10800,screen:'detail',name:'detail-reveal'},
      {at:11550,screen:'detail',target:'.pf-play',name:'detail-play'},
      {at:12800,screen:'detail',target:'.pf-play',press:true,name:'detail-play-confirm'},
      {at:13600,screen:'play',name:'play-preview'}
    ];
    const duration=16000;
    let elapsed=0,lastTime=null,raf=0,stepIndex=-1,paused=reduce.matches,visible=false,currentTarget=null;
    root.dataset.pfDemo='';
    // Always show the same selected film at the end of the browsing sequence.
    root.querySelector('[data-pf-title]').textContent='The catlight: new meow';
    root.querySelector('[data-pf-playing-title]').textContent='The catlight: new meow';
    root.querySelector('[data-pf-description]').textContent='A little drama, a lot of cats — a new pick for Mr. Whiskers.';
    root.querySelector('.pf-movie-copy>span').textContent='Comedy · Cats';
    root.querySelector('.pf-feature-tags').innerHTML='<span>Comedy</span><span>Cats</span><span>For Mr. Whiskers</span>';
    for(const img of root.querySelectorAll('[data-pf-still],[data-pf-playing-still]')){
      img.src=assets+'petflix-detail-00.webp';img.alt='The catlight: new meow';img.style.objectFit='cover';
    }
    function positionFocus(){
      if(!currentTarget)return;
      const scale=canvas.getBoundingClientRect().width/Number(root.dataset.liveWidth||1024);
      if(!scale)return;
      const frame=canvas.getBoundingClientRect(),target=currentTarget.getBoundingClientRect();
      const panel=currentTarget.closest('.pf-screen');
      const panelRect=panel?.getBoundingClientRect();
      const shiftX=panelRect?(panelRect.left-frame.left)/scale:0;
      const shiftY=panelRect?(panelRect.top-frame.top)/scale:0;
      const pad=currentTarget.closest('.pf-nav')?-4:currentTarget.matches('.pf-poster')?6:5;
      const x=(target.left-frame.left)/scale-shiftX-pad,y=(target.top-frame.top)/scale-shiftY-pad;
      focusFrame.style.width=(target.width/scale+pad*2)+'px';
      focusFrame.style.height=(target.height/scale+pad*2)+'px';
      focusFrame.style.transform='translate3d('+x+'px,'+y+'px,0)';
      focusFrame.style.borderRadius=currentTarget.matches('.pf-poster')?'28px':currentTarget.matches('.pf-play')?'50%':'28px';
    }
    function applyStep(index){
      if(index===stepIndex)return;
      stepIndex=index;
      const step=steps[index],changed=root.dataset.pfScreen!==step.screen,hadTarget=!!currentTarget;
      panels.forEach(panel=>{panel.hidden=panel.dataset.pfPanel!==step.screen;});
      root.dataset.pfScreen=step.screen;
      root.dataset.pfDemoStep=step.name;
      root.classList.toggle('is-movie-playing',step.screen==='play');
      canvas.querySelectorAll('.is-tv-focused').forEach(node=>node.classList.remove('is-tv-focused'));
      currentTarget=step.target?root.querySelector(step.target):null;
      focusFrame.classList.toggle('is-visible',!!currentTarget);
      focusFrame.classList.toggle('is-confirming',!!step.press);
      const relocate=changed||(!hadTarget&&!!currentTarget);
      focusFrame.classList.toggle('is-relocating',relocate);
      root.classList.toggle('is-remote-browsing',step.screen==='search'&&!!currentTarget);
      if(currentTarget){currentTarget.classList.add('is-tv-focused');positionFocus();}
      if(relocate)requestAnimationFrame(()=>focusFrame.classList.remove('is-relocating'));
    }
    function tick(time){
      if(lastTime!==null)elapsed=(elapsed+Math.min(time-lastTime,100))%duration;
      lastTime=time;
      let index=steps.length-1;
      while(index>0&&elapsed<steps[index].at)index--;
      applyStep(index);
      raf=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(raf);raf=0;lastTime=null;
      const blockedByModal=!!document.querySelector('dialog[open]')&&!root.closest('dialog');
      const running=!paused&&visible&&!document.hidden&&!blockedByModal;
      root.classList.toggle('is-demo-running',running);
      root.classList.toggle('is-ambient',running&&!reduce.matches);
      // Old automatic-selection CSS must not compete with the moving TV focus.
      root.classList.remove('is-auto');
      toggle.querySelector('[data-pf-play-icon]').toggleAttribute('hidden', !paused);
      toggle.querySelector('[data-pf-pause-icon]').toggleAttribute('hidden', paused);
      toggle.setAttribute('aria-pressed',String(paused));
      toggle.setAttribute('aria-label',document.documentElement.lang==='en'?(paused?'Resume animation':'Pause animation'):(paused?'Продолжить анимацию':'Приостановить анимацию'));
      if(running)raf=requestAnimationFrame(tick);
    }
    toggle.addEventListener('click',()=>{paused=!paused;sync();});
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.15});
    observer.observe(root);
    const resizeObserver=new ResizeObserver(positionFocus);resizeObserver.observe(root);
    const reduced=()=>{paused=reduce.matches;sync();};
    reduce.addEventListener('change',reduced);
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('live-preview-visibility',sync);
    root.addEventListener('live-preview-destroy',()=>{
      cancelAnimationFrame(raf);observer.disconnect();resizeObserver.disconnect();
      reduce.removeEventListener('change',reduced);
      document.removeEventListener('visibilitychange',sync);
      document.removeEventListener('live-preview-visibility',sync);
    },{once:true});
    applyStep(0);sync();
  }
  function init(root){
    if(root.dataset.liveReady)return;root.dataset.liveReady='true';
    const width=Number(root.dataset.liveWidth),height=Number(root.dataset.liveHeight);
    root.style.aspectRatio=width+'/'+height;
    const resize=()=>root.style.setProperty('--live-scale',root.clientWidth/width);
    const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(root);resize();
    root.addEventListener('live-preview-destroy',()=>resizeObserver.disconnect(),{once:true});
    initCalc(root);if(root.hasAttribute('data-petflix'))initPetflix(root);
    root.querySelector('[data-live-expand]')?.addEventListener('click',()=>open(root));
  }
  function open(root){
    if(viewer?.open)return;
    const opener=document.activeElement;
    const dialog=document.createElement('dialog');viewer=dialog;dialog.className='live-prototype-dialog';dialog.setAttribute('aria-label',root.dataset.liveTitle);
    const header=document.createElement('div');header.className='live-dialog-head';
    const title=document.createElement('h2');title.textContent=root.dataset.liveTitle;
    const close=document.createElement('button');close.type='button';if(root.hasAttribute('data-pf-demo'))close.innerHTML='<svg class="pf-viewer-close" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';else close.textContent='×';close.setAttribute('aria-label',document.documentElement.lang==='en'?(root.hasAttribute('data-pf-demo')?'Close animation':'Close interactive mockup'):(root.hasAttribute('data-pf-demo')?'Закрыть анимацию':'Закрыть интерактивный макет'));close.addEventListener('click',()=>dialog.close());header.append(title,close);
    const body=document.createElement('div');body.className='live-dialog-body';
    const clone=root.cloneNode(true);delete clone.dataset.liveReady;
    const prefix='live-'+(++serial)+'-';
    clone.querySelectorAll('[id]').forEach(node=>{const old=node.id;node.id=prefix+old;clone.querySelectorAll('label').forEach(l=>{if(l.htmlFor===old)l.htmlFor=prefix+old;});clone.querySelectorAll('[aria-describedby]').forEach(n=>{if(n.getAttribute('aria-describedby')===old)n.setAttribute('aria-describedby',prefix+old);});});
    clone.querySelectorAll('input[type=radio]').forEach(n=>n.name=prefix+n.name);
    body.append(clone);dialog.append(header,body);document.body.append(dialog);dialog.showModal();init(clone);notifyVisibility();close.focus();
    dialog.addEventListener('close',()=>{clone.dispatchEvent(new Event('live-preview-destroy'));dialog.remove();viewer=null;opener?.focus({preventScroll:true});notifyVisibility();});
  }
  document.querySelectorAll('[data-live-preview]').forEach(init);
})();
