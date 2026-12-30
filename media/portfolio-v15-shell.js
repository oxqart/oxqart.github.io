/* Keep language on the same page and section, with the original UI assets. */
const portfolioEnglish=document.documentElement.lang==="en";
const portfolioT=(ru,en)=>portfolioEnglish?en:ru;
/* Account for device emulators and mobile browser chrome reporting a
   narrower visual viewport than the layout viewport. Do not shrink on pinch
   zoom; zoom is a user accessibility interaction. */
(()=>{
 const sync=()=>{
  const root=document.documentElement;
  const layout=Math.min(window.innerWidth,root.clientWidth||window.innerWidth);
  const vv=window.visualViewport;
  const width=vv&&Math.abs(vv.scale-1)<.025?Math.min(layout,vv.width):layout;
  if(layout<=1050&&width>0)root.style.setProperty("--p-device-width",Math.floor(width)+"px");
  else root.style.removeProperty("--p-device-width");
 };
 sync();window.addEventListener("resize",sync,{passive:true});
 window.visualViewport?.addEventListener("resize",sync,{passive:true});
})();
const portfolioLanguagePositionKey="portfolio-language-position";
const portfolioLanguageAnchors=()=>[...document.querySelectorAll("main :is(section[id],article.view,.decision[id],.studio-case,.experience-note,.concept-entry,.concept-project,.landing-project,.lux-other,[id=work],[id=featured])")];
function rememberLanguagePosition(target){
 const y=Math.max(0,window.scrollY);
 const line=(document.querySelector(".lux-header")?.getBoundingClientRect().bottom||0)+16;
 const anchors=portfolioLanguageAnchors();
 let chosen=-1,best=-Infinity;
 if(y>0)anchors.forEach((element,index)=>{
  const r=element.getBoundingClientRect();
  if(r.width && r.height && r.top<=line && r.bottom>line && r.top>=best){chosen=index;best=r.top}
 });
 const element=anchors[chosen];
 return {target,hash:location.hash,y,id:element?.id||"",index:chosen,offset:element?line-element.getBoundingClientRect().top:0};
}
document.addEventListener("click",event=>{
 const button=event.target.closest("button[data-language]");
 if(!button||button.disabled)return;
 const en=button.dataset.language==="en";
 if(en===portfolioEnglish)return;
 const current=location.pathname;
 let target=current.replace(/-v15(?:-en)?\.html$/,"-v15"+(en?"-en":"")+".html");
 if(current.endsWith("/")||current.endsWith("/index.html")){
  target=(current.endsWith("/")?current:current.slice(0,-10))+"home-experience-concept-v15"+(en?"-en":"")+".html";
 }
 if(target===current)return;
 try{
  sessionStorage.setItem(portfolioLanguagePositionKey,JSON.stringify(rememberLanguagePosition(target)));
  // Avoid native anchor jumps while the translated layout and fonts settle.
  location.assign(target+location.search);
 }catch{location.assign(target+location.search+location.hash)}
});
(()=>{
 let saved;
 try{
  saved=JSON.parse(sessionStorage.getItem(portfolioLanguagePositionKey)||"null");
  if(!saved||saved.target!==location.pathname)return;
  sessionStorage.removeItem(portfolioLanguagePositionKey);
 }catch{return}
 const restore=()=>{
  const line=(document.querySelector(".lux-header")?.getBoundingClientRect().bottom||0)+16;
  const element=saved.id?document.getElementById(saved.id):portfolioLanguageAnchors()[saved.index];
  const y=saved.y===0?0:(element?window.scrollY+element.getBoundingClientRect().top+Math.min(saved.offset,element.getBoundingClientRect().height)-line:saved.y);
  window.scrollTo({top:Math.max(0,y),behavior:"instant"});
  if(saved.hash)history.replaceState(history.state,"",location.pathname+location.search+saved.hash);
 };
 (document.fonts?.ready||Promise.resolve()).then(()=>requestAnimationFrame(()=>requestAnimationFrame(restore)));
})();
/* Shared editorial navigation state. Native case content and gallery routing are not changed. */
(() => {
  const nav = document.querySelector(".portfolio-v15 .lux-header nav");
  if (!nav) return;
  const works = nav.querySelector('a[href$="#featured"]');
  const experience = nav.querySelector('a[href$="#work"]');
  if (!works || !experience) return;
  const isHome = document.body.classList.contains("portfolio-home");
  const featured = isHome && document.getElementById("featured");
  const header = document.querySelector(".lux-header");
  let frame = 0;
  function syncCurrent() {
    frame = 0;
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const line = Number.isFinite(padding) ? padding : header.getBoundingClientRect().height;
    const active = featured && featured.getBoundingClientRect().top > line + 2 ? experience : works;
    [works, experience].forEach(link => {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(syncCurrent);
  }
  if (featured) {
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    window.addEventListener("load", schedule);
    if (document.fonts) document.fonts.ready.then(schedule);
  }
  syncCurrent();
})();

/* Mobile disclosures preserve the desktop shell and original case media. */
(() => {
  const mobile = matchMedia("(max-width:760px)");
  const chapters = document.querySelector("article.view .case-body > .chapters");
  const header = document.querySelector(".lux-header .header-inner");
  const nav = header?.querySelector("nav");
  if (header && nav) {
    const toggle=document.createElement("button");
    toggle.type="button";toggle.className="mobile-toc-toggle";
    toggle.setAttribute("aria-label",portfolioT("Меню","Menu"));toggle.setAttribute("aria-expanded","false");
    toggle.setAttribute("aria-controls","mobile-portfolio-menu");
    toggle.innerHTML='<svg class="mobile-toc-menu-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><svg class="mobile-toc-close-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    header.append(toggle);
    const panel=document.createElement("div");panel.id="mobile-portfolio-menu";panel.className="mobile-portfolio-menu";panel.hidden=true;
    const scrim=document.createElement("div");scrim.className="mobile-toc-scrim";scrim.hidden=true;scrim.setAttribute("aria-hidden","true");document.body.append(scrim,panel);
    function updatePanel(){
      const navigation=nav.cloneNode(true);navigation.className="mobile-global-nav";
      panel.replaceChildren(navigation);
      if(chapters){
        const title=document.createElement("p");title.className="mobile-toc-title";title.textContent=portfolioT("Оглавление","Contents");
        const toc=chapters.cloneNode(true);toc.removeAttribute("id");toc.classList.add("mobile-menu-chapters");
        const group=document.createElement("div");group.className="mobile-menu-work-contents";group.append(title,toc);
        navigation.querySelector('a[href$="#featured"]')?.after(group);
      }
      const language=header.querySelector(".lux-language-switch")?.cloneNode(true);
      if(language){language.classList.add("mobile-menu-language");panel.append(language)}
    }
    const setOpen=(open,focus=false)=>{
      toggle.setAttribute("aria-expanded",String(open));panel.hidden=!open;scrim.hidden=!open;
      if(open)updatePanel();
      if(focus)(open?panel.querySelector('a[aria-current]')||panel.querySelector("a"):toggle)?.focus({preventScroll:true});
    };
    toggle.addEventListener("click",event=>setOpen(panel.hidden,event.detail===0));
    panel.addEventListener("click",event=>{if(event.target.closest("a"))setOpen(false)});
    scrim.addEventListener("click",()=>setOpen(false));
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!panel.hidden){event.preventDefault();setOpen(false,true)}});
    mobile.addEventListener("change",()=>setOpen(false));
    setOpen(false);
  }
  const notes = [...document.querySelectorAll(".experience-note")];
  notes.forEach(note=>{
    const popup = note.querySelector(".experience-hover"), more = note.querySelector(".experience-more");
    if(!popup||!more)return;
    const button = document.createElement("button");
    button.type="button";button.className="mobile-experience-toggle";
    button.textContent=more.textContent.trim();button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls",popup.id);
    more.after(button);
    const close=()=>{delete note.dataset.mobileOpen;button.setAttribute("aria-expanded","false");button.textContent=more.textContent.trim()};
    button.addEventListener("click",()=>{
      if(!mobile.matches)return;
      if(note.dataset.mobileOpen==="true"){close();return;}
      delete note.dataset.dismissed;note.dataset.mobileOpen="true";button.textContent=portfolioT("Свернуть","Collapse");button.setAttribute("aria-expanded","true");
    });
    const sync=()=>{if(mobile.matches){note.removeAttribute("tabindex");popup.setAttribute("role","region");note.removeAttribute("aria-describedby");}
      else{close();note.setAttribute("tabindex","0");popup.setAttribute("role","tooltip");note.setAttribute("aria-describedby",popup.id);}};
    mobile.addEventListener("change",sync);sync();
  });
  const gallery=document.querySelector(".project-gallery");
  if(gallery){
    const toolbar=gallery.querySelector(".gallery-toolbar"), count=toolbar?.querySelector("[data-project-count]");
    if(count){
      const zoom=document.createElement("button");zoom.type="button";zoom.className="mobile-gallery-zoom";
      zoom.textContent=portfolioT("Увеличить","Zoom in");zoom.setAttribute("aria-pressed","false");count.after(zoom);
      const content=gallery.querySelector(".project-gallery-content");
      const reset=()=>{gallery.classList.remove("is-mobile-zoomed");zoom.setAttribute("aria-pressed","false");zoom.textContent=portfolioT("Увеличить","Zoom in");if(content){content.scrollLeft=0;content.scrollTop=0;}};
      zoom.addEventListener("click",()=>{const on=gallery.classList.toggle("is-mobile-zoomed");zoom.setAttribute("aria-pressed",String(on));zoom.textContent=on?portfolioT("Вписать","Fit"):portfolioT("Увеличить","Zoom in")});
      gallery.addEventListener("close",reset);mobile.addEventListener("change",reset);
    }
  }
})();

/* Cover microdemos on touch screens follow the visible artwork, not taps. */
(() => {
  const cards=[...document.querySelectorAll(".portfolio-home .studio-case")];
  if(!cards.length)return;
  const mobile=matchMedia("(max-width:760px)"), reduced=matchMedia("(prefers-reduced-motion:reduce)");
  const header=document.querySelector(".lux-header"), cta=document.querySelector(".lux-cta");
  let pending=0,lastY=null;
  const update=()=>{
    pending=0;
    document.body.toggleAttribute("data-cover-scroll-mode",mobile.matches);
    if(!mobile.matches||reduced.matches){document.body.removeAttribute("data-cover-stack");cards.forEach(card=>delete card.dataset.scrollActive);lastY=null;return}
    if(document.hidden)return;
    const y=Math.max(0,window.scrollY),direction=lastY===null?0:Math.sign(y-lastY);
    lastY=y;
    const top=header?.getBoundingClientRect().bottom||0;
    const bottom=(cta?.getBoundingClientRect().top??innerHeight)-12;
    const available=Math.max(1,bottom-top);
    // Keep the entire active card readable above the floating contact CTA.
    const stacking=Math.max(...cards.map(card=>card.offsetHeight))+36<=available;
    document.body.toggleAttribute("data-cover-stack",stacking);
    for(const [index,card] of cards.entries()){
      const art=card.querySelector(".studio-art");
      if(!art)continue;
      const r=art.getBoundingClientRect();
      // Enter at 55% of the available artwork; keep the state until the
      // same boundary is crossed in reverse. An 8px dead zone avoids flicker.
      const progress=stacking ? top+12+index*8+48-card.getBoundingClientRect().top : bottom-r.top-Math.min(art.offsetHeight,available)*.55;
      if(direction===0) {
        if(progress>=0)card.dataset.scrollActive="true";
        else if(progress < -8)delete card.dataset.scrollActive;
      } else if(direction>0 && progress>=0)card.dataset.scrollActive="true";
      else if(direction<0 && progress < -8)delete card.dataset.scrollActive;
    }
  };
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(update)};
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule);
  window.addEventListener("load",schedule);
  document.addEventListener("visibilitychange",schedule);
  mobile.addEventListener("change",schedule);reduced.addEventListener("change",schedule);
  if(document.fonts)document.fonts.ready.then(schedule);
  update();
})();

/* One visible mobile affordance per expandable visual and per featured card. */
(() => {
 const expandSvg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg>';
 const arrowSvg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 18 6M8 6h10v10"/></svg>';
 document.querySelectorAll(".portfolio-home .studio-case .studio-caption").forEach(caption=>{
   const arrow=document.createElement("span");arrow.className="mobile-case-arrow";arrow.setAttribute("aria-hidden","true");arrow.innerHTML=arrowSvg;caption.append(arrow);
 });
 document.querySelectorAll("main article.view .diagram-preview").forEach(preview=>{
   if(preview.querySelector(".diagram-expand"))return;
   const button=document.createElement("button");button.type="button";button.className="diagram-expand mobile-generated-expand";button.setAttribute("aria-label",portfolioT("Открыть схему во весь экран","Open diagram full screen"));button.innerHTML=expandSvg;preview.append(button);
 });
 document.querySelectorAll("main article.view :is(.admin-frame-toggle,.diagram-expand)").forEach(button=>{
   const glyph=document.createElement("span");glyph.className="mobile-expand-glyph";glyph.setAttribute("aria-hidden","true");glyph.innerHTML=expandSvg;button.append(glyph);
 });
 document.querySelectorAll("main article.view :is(.zoom-image,.landing-demo-preview[data-demo],[data-live-expand])").forEach(opener=>{
   const tv=opener.closest(".petflix-device-scene");
   if(tv&&opener.hasAttribute("data-live-expand")){
     const button=document.createElement("button");button.type="button";button.className="mobile-preview-expand";button.setAttribute("aria-label",opener.getAttribute("aria-label")||portfolioT("Открыть во весь экран","Open full screen"));button.innerHTML=expandSvg;button.addEventListener("click",()=>opener.click());tv.append(button);return;
   }
   const icon=document.createElement("span");icon.className="mobile-preview-expand";icon.setAttribute("aria-hidden","true");icon.innerHTML=expandSvg;opener.append(icon);
 });
})();
