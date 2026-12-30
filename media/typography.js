/* Russian short words stay with the next word in static and dynamically rendered UI. */
(()=>{'use strict';
 const excluded='script,style,pre,code,textarea,input,svg,math,template,[contenteditable],[data-no-typography]';
 const shortWords=/(^|[\s([{«„“"'—–])((?:[Вв]|[Кк]|[Сс]|[Уу]|[Оо]|[Вв]о|[Кк]о|[Сс]о|[Оо]б|[Оо]бо|[Ии]зо|[Оо]то|[Ии]з[-‑][Зз]а|[Ии]з[-‑][Пп]од|[Аа]|[Ии]|[Яя]|[Нн]а|[Нн]е|[Нн]и|[Нн]о|[Дд]о|[Пп]о|[Оо]т|[Зз]а|[Ии]з|[Бб]ез|[Дд]ля|[Пп]ри|[Нн]ад|[Пп]од|[Пп]ро|[Чч]ерез|[Пп]еред|[Мм]ежду)) +(?=[\p{L}\p{N}«"([])/gu;
 function bind(text){let result=text;for(let i=0;i<2;i++)result=result.replace(shortWords,'$1$2\u00a0');return result.replace(/([А-ЯЁ]\.) +(?=[А-ЯЁ])/gu,'$1\u00a0').replace(/№ +(?=[\p{L}\p{N}])/gu,'№\u00a0').replace(/(\d) +(?=%|₽|руб\.)/gu,'$1\u00a0');}
 function apply(node){if(node.nodeType===Node.TEXT_NODE){if(node.parentElement?.closest(excluded))return;const next=bind(node.nodeValue);if(next!==node.nodeValue)node.nodeValue=next;return;}if(node.nodeType!==Node.ELEMENT_NODE||node.matches(excluded))return;const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);while(walker.nextNode())apply(walker.currentNode);}
 function start(){apply(document.body);const observer=new MutationObserver(records=>{observer.disconnect();for(const record of records){if(record.type==='characterData')apply(record.target);else record.addedNodes.forEach(apply);}observer.observe(document.body,{subtree:true,childList:true,characterData:true});});observer.observe(document.body,{subtree:true,childList:true,characterData:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* Preserve keyboard focus without drawing keyboard rings after pointer actions. */
(()=>{'use strict';
 const root=document.documentElement;root.dataset.inputModality='pointer';
 document.addEventListener('pointerdown',()=>{root.dataset.inputModality='pointer';},true);
 document.addEventListener('keydown',event=>{if(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(event.key)&&!event.metaKey&&!event.ctrlKey&&!event.altKey)root.dataset.inputModality='keyboard';},true);
 const style=document.createElement('style');style.textContent='html[data-input-modality="pointer"] :focus{outline:none!important}html[data-input-modality="pointer"] .message-check:has(input:focus-visible)>span,html[data-input-modality="pointer"] .radio-option:has(input:focus-visible) .radio-option-title{outline:none!important}';document.head.append(style);
})();
