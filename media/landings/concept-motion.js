(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = document.querySelector('[data-dirtt-preview]');
  if (preview) {
    let visible = false;
    const sync = () => preview.classList.toggle('is-floating', visible && !document.hidden && !reduce.matches);
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, {threshold:.15}).observe(preview);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
  }
  // One visibility/reduced-motion contract for the screen-specific SVG effects.
  document.querySelectorAll('[data-ui-motion]').forEach(surface=>{
    let visible=false;
    const sync=()=>surface.classList.toggle('is-preview-running',visible&&!document.hidden&&!reduce.matches&&!surface.closest('[data-fullscreen]'));
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.15});
    observer.observe(surface);
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',sync);
    new MutationObserver(sync).observe(surface.closest('[data-concept-gallery]'),{attributes:true,attributeFilter:['data-fullscreen']});
  });
})();
