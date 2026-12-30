// Source: UwIN4o9JMvrQmZHXjE7A8d / 1:8881. Layout, copy and artwork follow the supplied landing.
const assets='../edo-assets/';
const image=(name,width,height,style='',cls='')=>`<img src="${assets+name}" width="${width}" height="${height}" alt="" loading="lazy" class="${cls}"${style?` style="${style}"`:''}>`;
const cat=n=>'img1Shutterstock1840481812'+n+'.png';
function productPicture(kind){
 let layers=image(cat(1),683,1024,'','base-cat')+`<div class="picture-layer">${image(cat(2),1024,1024,'height:96.52%;left:-5.02%;top:1.43%;width:110.05%')}</div><div class="picture-layer">${image(cat(3),1024,1024,`height:161.59%;left:${kind==='insurance'?'-2.8%':'-7.01%'};top:-1.32%;width:114.02%`)}</div>`;
 if(kind==='reconciliation'||kind==='mercury')layers+=image(cat(4),1024,1024)+`<div class="picture-layer">${image(cat(5),1664,1024,'height:105.59%;left:-6.8%;top:-5.59%;width:113.6%')}</div>`;
 if(kind==='reconciliation')layers+=image(cat(6),1024,1024,'','bottom-cat');
 if(kind==='pharma'||kind==='gateway')layers+=image(cat(7),1590,1024);
 if(kind==='gateway')layers+=image(cat(8),1554,1024);
 return `<div class="product-picture ${['insurance','pharma','gateway'].includes(kind)?'mirrored':''}" aria-hidden="true"><div class="picture-stack ${['insurance','pharma','gateway'].includes(kind)?'portrait':''}">${layers}</div></div>`;
}
function illustration(kind){
 if(kind==='people')return `<div class="illustration illus-people" aria-hidden="true">${image('imgPeople2.svg',190.969,130.991)}</div>`;
 if(kind==='chart')return `<div class="illustration illus-chart" aria-hidden="true">${image('imgDataChartBarsCursor.svg',310.765,164.939)}</div>`;
 if(kind==='box')return `<div class="illustration illus-box" aria-hidden="true">${image('imgBox.svg',187.131,142.028)}</div>`;
 if(kind==='doc')return `<div class="illustration illus-doc" aria-hidden="true">${image('imgDoc.svg',131.951,159.3,'left:30.517px;top:0;transform:scaleX(-1)')}${image('imgArrowLeft.svg',95.4825,73.5211,'left:0;top:69.57px')}${image('imgArrowRight.svg',95.4825,73.5211,'left:96.92px;top:28.31px;transform:rotate(180deg)')}</div>`;
 if(kind==='codes')return `<div class="illustration illus-codes" aria-hidden="true">${image('imgQr1.svg',80.4667,80.4667,'left:-1px;top:26.82px')}${image('imgCheck.svg',130.4,130.4,'left:97.44px;top:-1px')}<div class="barcode"><i style="left:11.42px;width:12.84px"></i><i style="left:25.85px;width:3.52px"></i><i style="left:33.21px;width:1.408px"></i><i style="left:35.67px;width:1.408px"></i><i style="left:38.52px;width:8.56px"></i><i style="left:51.19px;width:3.168px"></i><i style="left:55.41px;width:1.408px"></i><i style="left:58.59px;width:7.041px"></i></div></div>`;
 return `<div class="illustration illus-shield" aria-hidden="true">${image('imgGroup5.svg',186.542,187.501,'left:-.34px;top:-.13px')}</div>`;
}
const products=[
 {id:'reconciliation',name:'Взаиморасчёты',status:'Активное развитие',description:'Сервис для работы с актами сверок',tasks:'Формирование актов сверки, автоматическое сопоставление и выявление расхождений.',people:['1 аналитик<br>3 разработчика','1 тестировщик<br>1 эксперт'],art:'chart'},
 {id:'mercury',name:'Меркурий',status:'Активное развитие',description:'Модуль для взаимодействия с ГИС «Меркурий», включает в себя 2 шины. Завязаны продукты: Меркурий, 1С Меркурий, Маркет',tasks:'Оформление и гашение ВСД, оформление производственных и транспортных документов',people:['1 аналитик<br>2 разработчика','1 тестировщик<br>1 эксперт'],art:'box'},
 {id:'insurance',name:'Страхование',status:'Активное развитие',description:'Сервис для безбумажного обмена страховыми документами',tasks:'Передача медицинских персональных данных по защищённым каналам, отправка документов без ручного ввода, отслеживание статуса документов.',people:['1 аналитик<br>3 разработчика<br>1 тестировщик','1 тестировщик<br>1 эксперт'],art:'doc'},
 {id:'pharma',name:'Фарма',status:'Заморожен',description:'Веб-сервис для отчётности в Честный ЗНАК об операциях с медикаментами',tasks:'Сверка и проверка законности кодов маркировки, передача сведений в МДЛП, формирование и передача сведений о внутреннем перемещении и о реализации',people:['1 разработчик<br>1 эксперт'],art:'codes'},
 {id:'gateway',name:'Шина, шлюз, прослежка',status:'Поддержка и развитие',description:'Три продукта объединены в одну команду. Продукты обеспечивают интеграцию с ГИС МТ. Завязаны продукты: Маркировка, Диадок, Маркет',tasks:'Выпуск, проверка, отслеживание, списание кодов маркировки, контроль изменений от ГИС МТ, контроль бесперебойной работы сервиса',people:['1 аналитик<br>3 разработчика<br>1 тестировщик','1 тестировщик<br>1 эксперт'],art:'shield'}
];
document.querySelector('#product-sections').innerHTML=products.map(p=>`<section class="product container reveal" id="${p.id}" aria-labelledby="${p.id}-title"><div class="section-heading"><h2 id="${p.id}-title">${p.name}</h2><span class="status ${p.id==='pharma'?'frozen':''}">${p.status}</span></div><div class="product-main"><div class="product-copy"><h3>Продукт</h3><p>${p.description}</p><a class="more" href="#${p.id}-tasks" aria-label="Подробнее о задачах: ${p.name}">Подробнее <span aria-hidden="true">→</span></a></div>${productPicture(p.id)}</div><div class="card-grid"><section class="info-card" id="${p.id}-tasks" aria-labelledby="${p.id}-tasks-title"><div><h3 id="${p.id}-tasks-title" tabindex="-1">Решаемые задачи</h3><p class="task-description">${p.tasks}</p></div>${illustration(p.art)}</section><section class="info-card" aria-labelledby="${p.id}-people-title"><div><h3 id="${p.id}-people-title">Количество людей</h3><div class="team-count">${p.people.map(t=>`<p>${t}</p>`).join('')}</div></div>${illustration('people')}</section></div></section>`).join('');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
if(!reducedMotion.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.06,rootMargin:'0px 0px 30px 0px'});
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
 document.documentElement.classList.add('motion');
}
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{const target=document.querySelector(link.getAttribute('href'));if(!target)return;event.preventDefault();history.pushState({},'',link.getAttribute('href'));target.scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});const heading=target.querySelector('h2,h3')||target;if(!heading.matches('a,button,[tabindex]'))heading.tabIndex=-1;heading.focus({preventScroll:true});}));
const dialog=document.querySelector('#contact-dialog'),contactButton=document.querySelector('#contact-button');
contactButton.addEventListener('click',()=>dialog.showModal());
dialog.querySelectorAll('.dialog-close,[data-close-dialog]').forEach(button=>button.addEventListener('click',()=>dialog.close()));
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
dialog.addEventListener('close',()=>contactButton.focus({preventScroll:true}));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!dialog.open&&parent!==window){parent.postMessage({type:'portfolio:close-demo'},'*');}});

(() => {const header=document.querySelector('[data-edo-sticky]'),brand=document.querySelector('.hero-copy>.brand');if(!header||!brand)return;new IntersectionObserver(entries=>{const show=!entries[0].isIntersecting&&entries[0].boundingClientRect.bottom<0;header.classList.toggle('is-visible',show);header.setAttribute('aria-hidden',String(!show));header.inert=!show;},{threshold:0}).observe(brand);})();
