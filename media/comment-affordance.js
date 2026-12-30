/* One discoverable, persistent comment affordance for every artwork and viewer. */
(() => {
 const markers=new Map();
 const sync=()=>markers.forEach((visible,marker)=>marker.dataset.commentVisible=String(visible&&!document.hidden));
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>markers.set(entry.target,entry.isIntersecting&&entry.intersectionRatio>.05));sync();},{threshold:[0,.05,.25]});
 function register(root){
  const list=root.matches?.('.admin-note-marker[data-admin-note]')?[root]:[...root.querySelectorAll?.('.admin-note-marker[data-admin-note]')||[]];
  list.forEach(marker=>{
   if(markers.has(marker))return;
   markers.set(marker,false);marker.dataset.commentAffordance='shared';marker.dataset.commentVisible='false';
   marker.title='Открыть комментарий';
   marker.querySelectorAll('.comment-action-badge').forEach(badge=>badge.remove());
   observer.observe(marker);
  });
 }
 register(document);
 new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)register(node);}))).observe(document.body,{subtree:true,childList:true});
 document.addEventListener('visibilitychange',sync);
})();
