/* Shared manual gallery, full-screen viewer and artwork-based comment anchors. */
(() => {
  const dialog = document.querySelector('.maps-gallery-dialog');
  if (!dialog) return;
  const content = dialog.querySelector('.maps-gallery-dialog-content');
  const close = dialog.querySelector('[data-maps-gallery-close]');
  const heading = dialog.querySelector('h2');
  const noteLayer = document.querySelector('.admin-note-layer');
  let active = null, galleryHome, noteHome, previousOverflow = '';
  const closeComment = () => noteLayer.querySelector('.admin-note-tooltip:not([hidden]) [data-close-admin-note]')?.click();
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  document.querySelectorAll('[data-concept-gallery]').forEach(gallery => {
    const stage = gallery.querySelector('[data-concept-gallery-stage]');
    const slides = [...gallery.querySelectorAll('.maps-gallery-slide')];
    const title = gallery.querySelector('[data-concept-gallery-title]');
    const count = gallery.querySelector('[data-concept-gallery-count]');
    const arrows = gallery.querySelector('.reel-ui');
    let index = 0;
    const fixedRatio=gallery.dataset.conceptGallery==='maps'||gallery.dataset.conceptGallery==='concepts-dirtt'?4/3:16/9;
    gallery.style.setProperty('--gallery-ratio',String(fixedRatio));
    gallery.dataset.fixedRatio=String(fixedRatio);
    if (slides.length === 1) { arrows.hidden = true; count.hidden = true; gallery.querySelector('.gallery-toolbar').hidden = true; }

    function anchorComments() {
      const slide = slides[index], img = slide.querySelector('.zoom-image > img');
      const frame = slide.getBoundingClientRect();
      if (!frame.width || !frame.height) return;
      const iw = +img.getAttribute('width'), ih = +img.getAttribute('height');
      const scale = Math.min(frame.width / iw, frame.height / ih);
      const ox = (frame.width - iw * scale) / 2, oy = (frame.height - ih * scale) / 2;
      if(document.body.classList.contains('portfolio-v15')){
        slide.style.setProperty('--concept-edge-x',Math.max(0,ox)+'px');
        slide.style.setProperty('--concept-edge-y',Math.max(0,oy)+'px');
        slide.style.setProperty('--concept-art-width',iw*scale+'px');
        slide.style.setProperty('--concept-art-height',ih*scale+'px');
        slide.style.setProperty('--concept-edge-image','url("'+img.src+'")');
        slide.style.setProperty('--concept-edge-mul',String(iw/Math.min(iw*.065,100)*100)+'%');
      }
      const placed = [];
      slide.querySelectorAll('[data-comment-target-box]').forEach(pin => {
        const [x,y,w,h] = pin.dataset.commentTargetBox.split(' ').map(Number);
        const box = {left:ox+x*scale, top:oy+y*scale, right:ox+(x+w)*scale, bottom:oy+(y+h)*scale};
        const gap = 32, side = pin.dataset.commentSide || 'right';
        const candidates = {
          right:[box.right+gap,(box.top+box.bottom)/2],
          left:[box.left-gap,(box.top+box.bottom)/2],
          bottom:[(box.left+box.right)/2,box.bottom+gap],
          top:[(box.left+box.right)/2,box.top-gap]
        };
        const order = [side,...['right','left','bottom','top'].filter(s=>s!==side)];
        let selected = null;
        for (const key of order) {
          const [px,py] = candidates[key];
          if (px < 24 || px > frame.width-24 || py < 24 || py > frame.height-24) continue;
          if (px > frame.width-60 && py < 60) continue;
          if (placed.some(([a,b])=>Math.hypot(a-px,b-py)<46)) continue;
          selected = [px,py,key]; break;
        }
        if (!selected) selected = [clamp(candidates[side][0],24,frame.width-24),clamp(candidates[side][1],64,frame.height-24)];
        pin.dataset.commentPosition=selected[2]||side;
        pin.style.left = `${selected[0]}px`; pin.style.top = `${selected[1]}px`;
        placed.push(selected);
      });
    }

    function show(next) {
      closeComment();
      index = (next + slides.length) % slides.length;
      slides.forEach((slide,i)=>{slide.hidden = i !== index;});
      title.textContent = slides[index].dataset.galleryTitle;
      stage.setAttribute('aria-label', `${title.textContent}; ${index+1} из ${slides.length}`);
      count.textContent = `${index+1} / ${slides.length}`;
      const img = slides[index].querySelector('.zoom-image > img');
      // The stage geometry is fixed; each artwork is contained without stretching.
      gallery.dataset.artworkRatio=String(+img.getAttribute('width') / +img.getAttribute('height'));
      img.loading = 'eager';
      slides[(index+1)%slides.length].querySelector('.zoom-image > img').loading = 'eager';
      gallery.dataset.slide = String(index+1);
      requestAnimationFrame(anchorComments);
    }
    gallery.querySelector('[data-concept-prev]').addEventListener('click',e=>{show(index-1);e.currentTarget.focus({preventScroll:true});});
    gallery.querySelector('[data-concept-next]').addEventListener('click',e=>{show(index+1);e.currentTarget.focus({preventScroll:true});});
    gallery.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight'].includes(event.key) || slides.length===1) return;
      event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));stage.focus({preventScroll:true});
    });
    gallery.querySelectorAll('.zoom-image').forEach(button=>button.addEventListener('click',event=>{
      event.preventDefault();event.stopImmediatePropagation();
      if (dialog.open) return;
      closeComment();
      active={gallery,anchorComments,returnFocus:()=>slides[index].querySelector('.zoom-image')};
      galleryHome=document.createElement('div');galleryHome.className='maps-gallery-placeholder';
      galleryHome.style.height=`${gallery.offsetHeight}px`;gallery.before(galleryHome);
      noteHome=document.createComment('Shared author comments home');noteLayer.before(noteHome);
      content.append(gallery);dialog.append(noteLayer);
      heading.textContent=gallery.getAttribute('aria-label').replace(/^Картинки кейса: /,'');
      dialog.style.setProperty('--gallery-ratio',gallery.style.getPropertyValue('--gallery-ratio'));
      previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
      dialog.showModal();gallery.dataset.fullscreen='true';
      gallery.querySelectorAll('.zoom-image').forEach(b=>{b.tabIndex=-1;b.setAttribute('aria-disabled','true');});
      anchorComments();close.focus({preventScroll:true});
    },true));
    new ResizeObserver(anchorComments).observe(stage);
    show(0);
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('cancel',event=>{
    event.preventDefault();
    if (noteLayer.querySelector('.admin-note-tooltip:not([hidden])')) closeComment(); else dialog.close();
  });
  dialog.addEventListener('close',()=>{
    closeComment();
    const current=active;
    galleryHome?.replaceWith(current.gallery);noteHome?.replaceWith(noteLayer);
    galleryHome=noteHome=null;document.body.style.overflow=previousOverflow;
    delete current.gallery.dataset.fullscreen;
    current.gallery.querySelectorAll('.zoom-image').forEach(b=>{b.tabIndex=0;b.removeAttribute('aria-disabled');});
    current.anchorComments();current.returnFocus().focus({preventScroll:true});active=null;
  });
  window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();});
})();
