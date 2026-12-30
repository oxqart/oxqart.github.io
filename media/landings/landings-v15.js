/* Preserve the exact animated first Alfa artboard during full-screen viewing. */
(() => {
  const art = document.querySelector('[data-alfa-motion]');
  const opener = art?.querySelector('.alfa-motion-stage');
  const dialog = document.querySelector('.alfa-animation-dialog');
  if (opener && dialog) {
    const home = art.parentElement;
    const body = dialog.querySelector('.live-dialog-body');
    const close = dialog.querySelector('[data-alfa-animation-close]');
    opener.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (dialog.open) return;
      body.append(art);
      dialog.showModal();
      close.focus();
    }, true);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      home.append(art);
      opener.focus({ preventScroll: true });
    });
    window.addEventListener('hashchange', () => { if(dialog.open) dialog.close(); });
  }
  // Card itself opens the real product UI; internal controls are interactive
  // only after entering full-screen, avoiding a second competing focus order.
  document.querySelectorAll('#alfa .af-live .live-canvas').forEach(canvas => {canvas.inert = true;});
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType === 1 && node.matches('.live-prototype-dialog')) {
        const canvas = node.querySelector('.af-live .live-canvas');
        if (canvas) canvas.inert = false;
      }
    }
  }).observe(document.body, {childList:true});
})();
