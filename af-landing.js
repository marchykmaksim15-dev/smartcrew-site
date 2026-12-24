(function(){
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(cls,text)=>{const b=el('button',cls,text);b.type='button';return b;};
// Inline vector artwork is independent of the platform emoji font.
const iconPaths={
 arrow:'<path d="M6 18 18 6M6 6h12v12"/>', target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', spark:'<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>', window:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',
 cap:'<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6M22 9v8"/>', card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>', cart:'<path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>', laptop:'<rect x="5" y="3" width="14" height="13" rx="2"/><path d="m5 16-3 4h20l-3-4"/>', tools:'<path d="m4 20 9-9M14 3a5 5 0 0 0 6 6l-3-3 3-3a5 5 0 0 0-6 6L5 18a2 2 0 0 0 3 3l9-10"/>', house:'<path d="m2 11 10-8 10 8M5 10v11h14V10M10 21v-7h4v7"/>', leaf:'<path d="M20 3C8 3 3 10 6 17s15 1 14-14ZM3 21 15 9"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>', book:'<path d="M12 6C8 3 4 4 3 5v15c3-2 6-2 9 0 3-2 6-2 9 0V5c-1-1-5-2-9 1Zm0 0v14"/>', help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>', flask:'<path d="M9 3h6m-5 0v7l-6 8a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-8V3M7 15h10"/>', money:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h1m10 0h1"/>', globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>', team:'<circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m1-16a3 3 0 0 1 0 6m5 10v-2a6 6 0 0 0-4-6"/>', palette:'<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4c-1-1 0-2 2-2h1a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z"/><path d="M7 10h.01M10 6h.01M15 7h.01M17 11h.01" stroke-width="3"/>',
 shield:'<path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6l-8-3Z"/>', sword:'<path d="m4 20 5-5m-5-3 8 8M8 16 19 5l1-3-3 1L6 14"/>', compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>', bulb:'<path d="M9 18h6m-5 3h4M8 15a6 6 0 1 1 8 0l-1 3H9l-1-3Z"/>', briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v3h4v-3"/>', rocket:'<path d="M9 15 5 12l5-5c3-3 7-4 11-4 0 4-1 8-4 11l-5 5-3-4ZM8 16l-4 4m9-10h.01"/>', person:'<circle cx="12" cy="6" r="3"/><path d="M5 21v-4a7 7 0 0 1 14 0v4z"/>', check:'<path d="m4 12 5 5L20 6"/>', chat:'<path d="M4 4h16v13H9l-5 4zM8 9h8m-8 4h5"/>', plus:'<path d="M12 4v16M4 12h16"/>', path:'<path d="M3 16h6l6-8h6M16 3l5 5-5 5"/>', pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>'
};
function iconNode(name){const wrap=el('span','af-icon');wrap.dataset.iconName=name;wrap.setAttribute('aria-hidden','true');wrap.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(iconPaths[name]||iconPaths.spark)+'</svg>';return wrap;}
document.querySelectorAll('[data-af-icon]').forEach(node=>node.replaceChildren(iconNode(node.dataset.afIcon)));
// Video easter egg: a shutter-style reveal, without requesting camera access.
const cameraDialog=$('camera-dialog'),cameraVideo=$('camera-video'),cameraButton=$('camera-egg');
cameraButton.addEventListener('click',()=>{if(cameraDialog.open)return;cameraDialog.classList.remove('is-revealed');cameraDialog.showModal();cameraVideo.muted=true;cameraVideo.volume=0;cameraVideo.currentTime=0;cameraVideo.play().catch(()=>{cameraDialog.classList.add('is-revealed');});});
cameraVideo.addEventListener('playing',()=>{if(cameraDialog.open&&!cameraDialog.classList.contains('is-revealed')){cameraDialog.classList.add('is-revealed');window.AFAnalytics?.complete('video');window.AFAnalytics?.record('Видео-пасхалка','Запустил видео','click');}});
$('camera-close').addEventListener('click',()=>cameraDialog.close());
cameraDialog.addEventListener('click',e=>{if(e.target===cameraDialog)cameraDialog.close();});
cameraDialog.addEventListener('close',()=>{cameraVideo.pause();cameraDialog.classList.remove('is-revealed');cameraButton.focus();});
// Moving signals illustrate how one entry point branches into relevant actions.
const flowCopy={cold:'Интерес только формируется — предлагаем подписку, чтобы продолжить знакомство.',warm:'Потребность уже понятна — предлагаем консультацию и снимаем оставшиеся вопросы.',hot:'Человек готов действовать — предлагаем оставить заявку.'};
let picked=null,logoActive=false;
const flowDefault=()=>'';
const flow=$('hero-flow'),canvas=$('flow-canvas'),ctx=canvas.getContext('2d'),plot=flow.querySelector('.flow-plot'),core=$('flow-core');
const mixed=flow.querySelector('.flow-mixed'),outgoing=[...flow.querySelectorAll('.flow-person')];
const hues=['#9d95ff','#fec5fb','#abff84'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('hero-choices').addEventListener('click',e=>{const b=e.target.closest('button[data-ready]');if(!b)return;picked=picked===b.dataset.ready?null:b.dataset.ready;if(picked)window.AFAnalytics?.complete('audience');outgoing.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.ready===picked)));$('flow-explain').textContent=picked?flowCopy[picked]:flowDefault();if(reduced)drawFlow(0);window.AFAnalytics?.record('Схема интерспеца',picked?'Изучил: '+b.textContent.trim():'Закрыл пояснение','click');});
let routes=[],stream=null,width=0,height=0;
function layoutFlow(){
 const r=plot.getBoundingClientRect(),c=core.getBoundingClientRect(),m=mixed.getBoundingClientRect();
 width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 const pt=(rect,side)=>({x:(side==='left'?rect.left:rect.right)-r.left,y:rect.top+rect.height/2-r.top});
 const mid=pt(c,'left'),end=pt(c,'right');
 stream={x:Math.max(1,m.left-r.left),end:mid.x-2,y:mid.y,spread:Math.max(27,Math.min(76,c.height*.33))};
 routes=outgoing.map((n,i)=>({a:end,b:pt(n.getBoundingClientRect(),'left'),color:hues[i],i}));
 if(reduced)drawFlow(0);
}
function drawMixed(time){
 if(!stream)return;const {x,end,y,spread}=stream,L=end-x;if(L<10)return;
 // The mixed traffic is made of individual signals, without an arrow silhouette.
 ctx.save();
 for(let i=0;i<60;i++){
  const t=reduced?(i+.5)/60:((time/(1800+(i%5)*170)+i*.173)%1);
  const px=x+L*t, offset=Math.sin(i*2.39+t*5.6)*spread*.92*(1-t*.72),py=y+offset;
  ctx.globalAlpha=Math.min(1,t*5,(1-t)*9)*(.60+(i%4)*.12);ctx.fillStyle=hues[i%3];ctx.shadowBlur=9;ctx.shadowColor=hues[i%3];ctx.beginPath();ctx.arc(px,py,1.8+(i%3)*.65,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();ctx.globalAlpha=1;
}
function drawFlow(time){
 ctx.clearRect(0,0,width,height);drawMixed(time);
 for(const {a,b,color,i} of routes){
  const k=Math.max(7,(b.x-a.x)*.53),c1={x:a.x+k,y:a.y},c2={x:b.x-k,y:b.y},faded=picked&&outgoing[i].dataset.ready!==picked;
  ctx.globalAlpha=faded?.22:1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,b.x,b.y);ctx.strokeStyle=color+'77';ctx.lineWidth=1.6;ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(b.x-2,b.y);ctx.lineTo(b.x-9,b.y-4);ctx.lineTo(b.x-9,b.y+4);ctx.closePath();ctx.fill();
  for(let j=0;j<3;j++){const t=reduced?.52:((time/2400+i*.29+j*.33)%1),u=1-t,x=u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y=u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y;ctx.beginPath();ctx.globalAlpha=(faded?.18:1)*Math.min(1,t*8,(1-t)*8);ctx.shadowBlur=12;ctx.shadowColor=color;ctx.fillStyle=color;ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}ctx.globalAlpha=1;
 }
}
if(ctx){layoutFlow();new ResizeObserver(layoutFlow).observe(plot);if(!reduced){const animate=t=>{drawFlow(t);requestAnimationFrame(animate);};requestAnimationFrame(animate);}}
// Local-only logo preview; the file is never transferred to a server.
const logoInput=$('hero-logo'),logoDrop=$('logo-drop'),logoPreview=$('logo-preview'),logoPlaceholder=$('logo-placeholder');let activeLogoUrl=null;
async function showLogo(file){
 if(!file)return;window.AFAnalytics?.record('Логотип','Выбрал изображение','logo');
 if(!['image/png','image/jpeg','image/webp','image/gif','image/svg+xml'].includes(file.type)||file.size>10*1024*1024){window.AFAnalytics?.record('Логотип','Неподдерживаемый формат или размер','logo');$('flow-explain').textContent='Выберите изображение PNG, JPG, WebP, GIF или SVG до 10 МБ.';return;}
 const url=URL.createObjectURL(file),test=new Image();test.src=url;
 try{await test.decode();}catch(e){window.AFAnalytics?.record('Логотип','Не удалось открыть изображение','logo');URL.revokeObjectURL(url);$('flow-explain').textContent='Не удалось открыть логотип. Попробуйте другое изображение.';return;}
 if(activeLogoUrl)URL.revokeObjectURL(activeLogoUrl);activeLogoUrl=url;logoPreview.src=url;logoPreview.hidden=false;logoPlaceholder.hidden=true;logoDrop.classList.add('has-logo');logoDrop.classList.toggle('has-photo',!['image/png','image/svg+xml'].includes(file.type));core.classList.add('has-logo');logoDrop.setAttribute('aria-label','Заменить ваш логотип');logoActive=true;window.AFAnalytics?.complete('logo');window.AFAnalytics?.record('Логотип','Добавил логотип в интерспец','logo');$('flow-project-title').textContent='Ваш интерспец';$('flow-explain').textContent=flowDefault();picked=null;outgoing.forEach(x=>x.setAttribute('aria-pressed','false'));layoutFlow();
}
logoInput.addEventListener('change',()=>{showLogo(logoInput.files[0]);logoInput.value='';});
for(const name of ['dragenter','dragover'])logoDrop.addEventListener(name,e=>{e.preventDefault();logoDrop.classList.add('dragover');if(e.dataTransfer)e.dataTransfer.dropEffect='copy';});
logoDrop.addEventListener('dragleave',()=>logoDrop.classList.remove('dragover'));
logoDrop.addEventListener('drop',e=>{e.preventDefault();logoDrop.classList.remove('dragover');showLogo(e.dataTransfer.files[0]);});
const goalCopies={
 volume:{title:'Расширим воронку сверху',description:'Вовлекаем тех, кто пока не готов к покупке, и предлагаем им следующий шаг: от подписки до заявки.',base:'Прямой трафик',next:'Целевой бенчмарк',rows:[[['4','заявки',20],['2','запроса на звонок',10],['5','подписок на соцсети и рассылку',25]],[['12','заявок',60],['20','запросов на звонок',100],['20','подписок на соцсети и рассылку',100]]],result:'11 → 52',detail:'целевых действий · ориентир роста за счёт холодной аудитории на шагах подписки, звонка и заявки'},
 quality:{title:'Прогреем до заявки',description:'Выясняем потребность, показываем релевантные аргументы и только тогда просим контакт',base:'Прямая форма',next:'После интерактивного прогрева',rows:[[['20','всего заявок',100],['5','подтвердили интерес',25],['2','готовы к консультации',10]],[['20','всего заявок',100],['13','подтвердили интерес',65],['8','готовы к консультации',40]]],result:'25% → 65%',detail:'доля заявок с подтверждённым интересом · 25% на прямой форме → целевой бенчмарк до 65%'},
 explore:{title:'Откроем новые каналы',description:'Интерспец помогает выйти на аудиторию там, где прямая реклама продукта не работает.',base:'Прямая реклама продукта',next:'Целевой бенчмарк каналов',rows:[[['◐','Контекстная реклама',58],['◐','Таргетированная реклама',44],['—','Тематические сообщества',0],['—','Контент и авторы',0]],[['✓','Контекстная реклама',100],['✓','Таргетированная реклама',100],['✓','Тематические сообщества',100],['✓','Контент и авторы',100]]],result:'2 → 4',detail:'каналов · ориентир выхода туда, где прямая реклама продукта не окупается'}
};
let goal='volume';
function showComparison(){
 const g=goalCopies[goal],target=$('comparison');target.dataset.goal=goal;target.replaceChildren();
 const traffic=el('div','land-traffic');const heading=el('div','land-benchmark-head');heading.append(el('strong','','Бенчмарки, на которые ориентируемся'),el('p','land-benchmark-note','Целевые ориентиры по опыту наших запусков — финальные KPI рассчитываем и фиксируем под вашу нишу до старта.'));traffic.append(heading);
 const grid=el('div','land-compare-grid');
 [g.base,g.next].forEach((label,i)=>{const card=el('div','land-funnel '+(i?'adaptive':'standard')),n=el('div','land-numbers');card.append(el('h3','',label));g.rows[i].forEach(([num,text,pct])=>{const row=el('div');const bar=el('i');bar.style.setProperty('--pct',pct+'%');row.append(el('strong','',num),el('span','',text),bar);n.append(row);});card.append(n);grid.append(card);});
 const result=el('div','land-result');result.append(el('span','',g.result),el('p','',g.detail));
 target.append(traffic,grid,result);target.classList.remove('is-changing');void target.offsetWidth;target.classList.add('is-changing');
}
$('goals').addEventListener('click',e=>{
 const b=e.target.closest('[data-goal]');if(!b)return;window.AFAnalytics?.goal(b.dataset.goal);if(b.dataset.goal===goal)return;goal=b.dataset.goal;
 for(const choice of $('goals').children)choice.setAttribute('aria-pressed',String(choice===b));
 const copy=$('adapt-copy');copy.dataset.theme=goal;copy.classList.remove('is-changing');void copy.offsetWidth;
 $('adapt-title').textContent=goalCopies[goal].title;$('adapt-description').textContent=goalCopies[goal].description;copy.classList.add('is-changing');showComparison();
});
$('adapt-description').textContent=goalCopies.volume.description;showComparison();
let chessCleanup;
function chess(){if(chessCleanup)chessCleanup();if(window.AFChess)chessCleanup=AFChess.mount($('chess-demo'),{goal:'quality',demo:true,onEvent:event=>window.AFAnalytics?.chess(event)});}
$('chess-reset').addEventListener('click',chess);chess();
const single=[['bolt','Быстрее освоить профессию',1],['book','Получить фундаментальные знания',-1],['help','Пока не определился',0]];
const multi=[['tools','Практика',1],['flask','Исследования',-1],['money','Доход',1],['globe','Новые возможности',-1],['team','Команда',0],['palette','Творчество',0]];
const gear=[['shield','Стабильность',1],['sword','Амбиции',-1],['compass','Свобода',0],['bulb','Знания',-1],['briefcase','Навыки',1],['rocket','Карьера',1]];
const gearEmoji={shield:'🛡️',sword:'⚔️',compass:'🧭',bulb:'💡',briefcase:'💼',rocket:'🚀'};
function emojiNode(value){const node=el('span','af-emoji',value);node.setAttribute('aria-hidden','true');return node;}
let quizIndex=0,quizScore=0,selected=new Set();
function advance(score){quizScore+=score;quizIndex++;selected=new Set();quiz();}
function quiz(){
 const target=$('quiz-demo');target.replaceChildren();
 const bar=el('div','quiz-progress'),fill=el('i');fill.style.width=(quizIndex/3*100)+'%';bar.append(fill);target.append(bar);
 if(quizIndex>=3){
   const res=el('div','quiz-result'),profile=quizScore>=2?'college':quizScore<=-2?'university':'both';
   const images=el('div','quiz-result-photos '+profile);
   const pic=(src,alt)=>{const image=el('img');image.src='./assets/adaptive-media/'+src;image.alt=alt;return image;};
   if(profile!=='university')images.append(pic('robotics.webp','Практическое занятие по робототехнике'));
   if(profile!=='college')images.append(pic('Без названия (2).webp','Студенты в университетской аудитории'));
   const story=el('div','quiz-result-story'),caption=el('div','quiz-result-caption');
   caption.append(el('strong','',profile==='college'?'Тебе ближе колледж':profile==='university'?'Тебе ближе вуз':'Сравни оба формата'),el('p','',profile==='college'?'Тебе важны практика, навыки и ранний старт карьеры.':profile==='university'?'Тебе интересны глубокие знания, исследования и выбор будущей профессии.':'Посмотри, какие программы и возможности подходят именно тебе.'));
   story.append(images,caption);const again=button('land-pill','Ещё раз ↻');again.addEventListener('click',resetQuiz);res.append(story,again);target.append(res);return;
 }
 target.append(el('div','land-small','Вопрос '+(quizIndex+1)+' из 3'));
 const title=el('h4','quiz-question',['Что важнее после школы?','Что тебя мотивирует?','Собери свою экипировку'][quizIndex]);target.append(title);
 if(quizIndex===0){
  const ops=el('div','quiz-options');single.forEach(([icon,label,w])=>{const b=button('','');b.append(iconNode(icon),document.createTextNode(label+' →'));b.addEventListener('click',()=>{window.AFAnalytics?.quiz(quizIndex,label);advance(w);});ops.append(b);});target.append(ops);return;
 }
 const list=quizIndex===1?multi:gear,grid=el('div','quiz-tile-grid'),next=button('land-pill quiz-next','Далее →');next.disabled=true;
 if(quizIndex===1)target.append(el('p','land-small','Выбери несколько вариантов.'));
 let avatar,slots;
 if(quizIndex===2){
  avatar=el('div','quiz-avatar');const person=el('span','avatar-person');person.append(emojiNode('🧑'));avatar.append(person);slots=el('div','avatar-slots');avatar.append(slots);target.append(avatar);
 }
 const chips=[];
 function paint(){chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.has(i))));next.disabled=!selected.size;if(slots){slots.replaceChildren();if(!selected.size)slots.append(el('span','avatar-empty','＋'));[...selected].forEach(i=>{const item=el('span','avatar-gear');item.append(emojiNode(gearEmoji[list[i][0]]));slots.append(item);});}}
 list.forEach(([icon,label],i)=>{const b=button('quiz-tile','');b.append(quizIndex===2?emojiNode(gearEmoji[icon]):iconNode(icon),el('small','',label));b.addEventListener('click',()=>{const was=selected.has(i);if(was)selected.delete(i);else if(quizIndex!==2||selected.size<3)selected.add(i);window.AFAnalytics?.record('Опрос · вопрос '+(quizIndex+1),(was?'Убрал: ':selected.has(i)?'Выбрал: ':'Нажал (лимит выбора): ')+label,'quiz');paint();});grid.append(b);chips.push(b);});
 next.addEventListener('click',()=>{window.AFAnalytics?.quiz(quizIndex,[...selected].map(i=>list[i][1]).join(', '));advance([...selected].reduce((a,i)=>a+list[i][2],0));});target.append(grid,next);paint();
}
function resetQuiz(){quizIndex=0;quizScore=0;selected=new Set();quiz();}
$('quiz-reset').addEventListener('click',resetQuiz);resetQuiz();
const prizes=[['book','Бесплатные материалы'],['10%','Скидка 10%'],['cap','Триал-подписка на месяц'],['chat','Онлайн-консультация']];
function gift(){
 const target=$('gift-demo');target.replaceChildren();
 const deck=[...prizes];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 target.append(el('div','land-small','Сотри любые две карточки.'));
 const grid=el('div','scratch-grid'),reveal=el('div','gift-reveal','Что выпадет вам?');reveal.setAttribute('aria-live','polite');const chosen=new Set(),opened=new Set();
 deck.forEach((p,i)=>{
  const card=el('div','scratch-card'),under=el('div','scratch-prize');const prizeIcon=el('b');if(p[0]==='10%')prizeIcon.textContent=p[0];else prizeIcon.append(iconNode(p[0]));under.append(prizeIcon,el('span','',p[1]));card.append(under);
  const c=el('canvas','scratch-canvas');c.width=180;c.height=180;c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Стереть карточку '+(i+1)+'; клавиша Enter раскрывает её');card.append(c);
  const ctx=c.getContext('2d');const grad=ctx.createLinearGradient(0,0,180,180);grad.addColorStop(0,'#aaa1ff');grad.addColorStop(.55,'#625aa9');grad.addColorStop(1,'#eec7f2');ctx.fillStyle=grad;ctx.fillRect(0,0,180,180);ctx.strokeStyle='#ffffff28';for(let j=-180;j<360;j+=12){ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j+180,180);ctx.stroke();}ctx.fillStyle='#fffce1';ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',90,82);ctx.font='13px Arial';ctx.fillText('СТЕРЕТЬ ЗДЕСЬ',90,133);
  let wiping=false,last=null;
  function selectCard(){if(opened.has(i))return false;if(!chosen.has(i)){if(chosen.size>=2)return false;chosen.add(i);window.AFAnalytics?.complete('gift');window.AFAnalytics?.record('Подарки','Выбрал карточку '+(i+1),'gift');if(chosen.size===2)[...grid.children].forEach((other,k)=>{if(!chosen.has(k)){other.classList.add('is-muted');other.querySelector('canvas').tabIndex=-1;}});}return true;}
  function finish(){if(opened.has(i)||!chosen.has(i))return;opened.add(i);window.AFAnalytics?.gift(deck[i][1],opened.size);card.classList.add('is-open');c.style.opacity='0';c.style.pointerEvents='none';c.tabIndex=-1;reveal.replaceChildren(el('strong','',[...opened].map(k=>deck[k][1]).join(' + ')));if(opened.size<2)reveal.append(el('span','','Сотри ещё одну карточку.'));}
  function wipe(e){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*180/r.width,y=(e.clientY-r.top)*180/r.height;ctx.globalCompositeOperation='destination-out';ctx.strokeStyle='#000';ctx.lineWidth=44;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last?last.x:x,last?last.y:y);ctx.lineTo(x+.1,y+.1);ctx.stroke();last={x,y};const data=ctx.getImageData(0,0,180,180).data;let clear=0;for(let k=3;k<data.length;k+=16)if(data[k]<40)clear++;if(clear/(data.length/16)>.24)finish();}
  c.addEventListener('pointerdown',e=>{if(!selectCard())return;e.preventDefault();c.setPointerCapture(e.pointerId);wiping=true;last=null;wipe(e);});c.addEventListener('pointermove',e=>{if(wiping&&!opened.has(i))wipe(e);});c.addEventListener('pointerup',()=>{wiping=false;last=null;});c.addEventListener('pointercancel',()=>{wiping=false;last=null;});
  c.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&selectCard()){e.preventDefault();finish();}});grid.append(card);
 });
 target.append(grid,reveal);
}
$('gift-reset').addEventListener('click',gift);gift();
const formats={external:'Отдельный интерспец',embedded:'Встраивание в сайт'};
const budgetOptions={external:[[250000,'Тест',12,1,'Базовая'],[500000,'Расширенный тест',25,2,'По сегментам'],[1000000,'Масштабирование',39,3,'По сценариям'],[1500000,'Несколько сценариев',53,4,'По каналам и когортам'],[2000000,'Большой проект',66,5,'Углублённая']],embedded:[[125000,'Тест',12,1,'Базовая'],[225000,'Расширенный тест',25,2,'По сегментам'],[325000,'Оптимизация',39,3,'По сценариям'],[425000,'Несколько сценариев',53,4,'По сегментам и когортам'],[525000,'Углублённый проект',66,5,'Углублённая']]};
const activeBudgets=()=>budgetOptions[state.format||'external'];
const industries=[['cap','Образование'],['card','Финтех'],['cart','E-commerce'],['laptop','IT / SaaS'],['tools','Услуги'],['house','Недвижимость'],['leaf','Lifestyle'],['spark','Другое']];
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
function estimate(i){const [base,scale,count,tests,depth]=activeBudgets()[i],embedded=state.format==='embedded';
 const price=Math.min(embedded?525000:Infinity,Math.round(base/5000)*5000);
 return {price,amount:money(price)+(!embedded&&i===4?'+':''),scale,count,tests,depth};}
function testLabel(n){return n+' '+(n===1?'тестовая гипотеза':n<5?'тестовые гипотезы':'тестовых гипотез');}
const problems=['Мало лидов','Низкое качество лидов','Высокая стоимость заявки','Низкая конверсия сайта','Аудитория не прогрета','Нужен новый канал'];
const state={format:null,budget:null,industry:null,problems:new Set()};
function chooseFormat(format){if(!formats[format])return;state.format=format;window.AFAnalytics?.record('Калькулятор · формат',formats[format],'calc');for(const b of $('calc-formats').children)b.setAttribute('aria-pressed',String(b.dataset.format===format));paintBudget();updateBrief();}
$('calc-formats').addEventListener('click',e=>{const b=e.target.closest('[data-format]');if(b)chooseFormat(b.dataset.format);});
document.querySelectorAll('[data-preselect]').forEach(a=>a.addEventListener('click',()=>chooseFormat(a.dataset.preselect)));
const crowdEmoji=['👨','👩','👨','👩','🧑','👩','👨','🧑'];
const scaleArt=$('scale-art');for(let i=0;i<66;i++){const node=el('i');node.append(emojiNode(crowdEmoji[i%crowdEmoji.length]));node.dataset.art='person';scaleArt.append(node);}
const slider=$('budget');
function paintBudget(confirm=false){
 const i=Number(slider.value),{amount,scale,count,tests,depth,price}=estimate(i),embedded=state.format==='embedded';
 $('budget-min').textContent=estimate(0).amount;$('budget-max').textContent=estimate(4).amount;
 $('budget-note').textContent=embedded?'Без дополнительного рекламного бюджета. Чем выше масштаб, тем больше гипотез и глубже анализ поведения посетителей.':'50% бюджета — на маркетинг. По вашей текущей стоимости лида согласуем количество лидов и зафиксируем KPI до запуска.';
 $('budget-value').textContent=amount;$('budget-scale').textContent=scale;
 scaleArt.classList.toggle('is-embedded',embedded);for(let j=0;j<scaleArt.children.length;j++){const node=scaleArt.children[j];const name=embedded?'check':'person';if(node.dataset.art!==name){node.replaceChildren(embedded?iconNode('check'):emojiNode(crowdEmoji[j%crowdEmoji.length]));node.dataset.art=name;}node.classList.toggle('active',j<(embedded?tests:count));}
 const metrics=$('budget-deliverables');metrics.replaceChildren();for(const [label,value] of [['Гипотезы',testLabel(tests)],['Аналитика',depth],...(!embedded?[['На рекламу',money(price/2)]]:[])]){const item=el('div');item.append(el('span','',label),el('strong','',value));metrics.append(item);}
 slider.style.setProperty('--budget-progress',(i/4*100)+'%');slider.setAttribute('aria-valuetext',amount+', '+scale);if(confirm){window.AFAnalytics?.complete('budget');if(state.budget!==i)window.AFAnalytics?.record('Калькулятор · бюджет',amount+' · '+scale,'calc');state.budget=i;updateBrief();}
}
slider.addEventListener('input',()=>paintBudget(true));slider.addEventListener('change',()=>paintBudget(true));slider.addEventListener('pointerup',()=>paintBudget(true));slider.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' ','Enter'].includes(e.key))paintBudget(true);});paintBudget();
for(const [icon,label] of industries){
  const b=button('land-industry-chip','');b.append(iconNode(icon),el('span','',label));b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{state.industry=label;window.AFAnalytics?.record('Калькулятор · сфера',label,'calc');for(const other of $('industries').children)other.setAttribute('aria-pressed',String(other===b));paintBudget();updateBrief();});$('industries').append(b);
}
const problemButtons=new Map();
for(const label of problems){
  const b=button('',label);b.dataset.problem=label;b.setAttribute('aria-pressed','false');
  let drag=null,suppressClick=false;
  b.addEventListener('click',()=>{if(!suppressClick)toggleProblem(label);});
  b.addEventListener('pointerdown',e=>{
    suppressClick=false;
    if(e.button!==0||!e.isPrimary||state.problems.has(label))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null};
    try{b.setPointerCapture(e.pointerId);}catch{drag=null;}
  });
  b.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
      drag.ghost=el('div','land-drag-ghost',label);document.body.append(drag.ghost);b.classList.add('is-dragging');
    }
    if(!drag.ghost)return;
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    const r=bin.getBoundingClientRect();bin.classList.toggle('dragover',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
  });
  function endDrag(e,cancel=false){
    if(!drag||drag.id!==e.pointerId)return;
    const finished=drag;drag=null;
    if(finished.ghost){
      const r=bin.getBoundingClientRect();
      const dropped=!cancel&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
      finished.ghost.remove();b.classList.remove('is-dragging');bin.classList.remove('dragover');
      suppressClick=true;setTimeout(()=>{suppressClick=false;},350);
      if(dropped){state.problems.add(label);window.AFAnalytics?.record('Калькулятор · корзина','Перетащил: '+label,'calc');paintProblems();}
    }
    if(b.hasPointerCapture(finished.id))try{b.releasePointerCapture(finished.id);}catch{}
  }
  const cancelDrag=()=>{if(drag)endDrag({pointerId:drag.id},true);};
  b.addEventListener('pointerup',e=>endDrag(e));b.addEventListener('pointercancel',e=>endDrag(e,true));b.addEventListener('lostpointercapture',e=>endDrag(e,true));
  window.addEventListener('pointerup',e=>endDrag(e));window.addEventListener('pointercancel',e=>endDrag(e,true));window.addEventListener('blur',cancelDrag);window.addEventListener('scroll',cancelDrag,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag();});
  $('problems').append(b);problemButtons.set(label,b);
}
const bin=$('problem-bin');
bin.addEventListener('dragover',e=>{e.preventDefault();bin.classList.add('dragover');e.dataTransfer.dropEffect='move';});
bin.addEventListener('dragleave',e=>{if(!bin.contains(e.relatedTarget))bin.classList.remove('dragover');});
bin.addEventListener('drop',e=>{e.preventDefault();bin.classList.remove('dragover');const label=e.dataTransfer.getData('text/plain');if(problems.includes(label)){state.problems.add(label);window.AFAnalytics?.record('Калькулятор · корзина','Перетащил: '+label,'calc');paintProblems();}});
function toggleProblem(label){const had=state.problems.has(label);if(had)state.problems.delete(label);else state.problems.add(label);window.AFAnalytics?.record('Калькулятор · корзина',(had?'Убрал: ':'Добавил: ')+label,'calc');paintProblems();}
function paintProblems(){
  if(state.problems.size)window.AFAnalytics?.complete('basket');
  const selected=$('bin-items');selected.replaceChildren();
  for(const [label,b] of problemButtons){const active=state.problems.has(label);b.setAttribute('aria-pressed',String(active));b.classList.toggle('is-selected',active);if(active){const chip=button('',label+' ×');chip.setAttribute('aria-label','Убрать из корзины: '+label);chip.addEventListener('click',()=>toggleProblem(label));selected.append(chip);}}
  updateBrief();
}
let briefWasComplete=false;function updateBrief(){
  const values=[['Формат',state.format?formats[state.format]:null],['Сфера',state.industry],['Бюджет',state.budget!==null?estimate(state.budget).amount:null],['Проблемы',state.problems.size?[...state.problems].join(', '):null]];
  const summary=$('brief-summary');summary.replaceChildren();
  for(const [key,value] of values){const row=el('div');row.append(el('dt','',key),el('dd','',value||'Не выбрано'));summary.append(row);}
  const count=values.filter(x=>x[1]).length,complete=count===4,cta=$('telegram-cta');if(complete&&!briefWasComplete)window.AFAnalytics?.record('Калькулятор','Собрал полный бриф','calc');briefWasComplete=complete;
  $('brief-count').textContent=count+' / 4';
  const selected=values.filter(x=>x[1]);
  const message=selected.length?('Привет! Хочу обсудить запуск интерспеца.\n\n'+selected.map(([k,v])=>k+': '+v).join('\n')):'Привет! Хочу обсудить запуск интерспеца.';
  cta.href='https://t.me/ilya_tseluiko?text='+encodeURIComponent(message);cta.removeAttribute('aria-disabled');cta.tabIndex=0;
  $('brief-status').textContent=complete?'Бриф сохранен. Можно обсудить':'Можно сразу обсудить запуск в Telegram.';
}
updateBrief();
const faqFilters=$('faq-filters'),faqList=$('faq-list'),faqResolved=new Set();
function paintFaqProgress(){const node=$('faq-resolved-count');if(node)node.textContent=faqResolved.size+'/6';}
function setFaqOpen(item,open){
  const q=item.querySelector('.faq-question'),answer=item.querySelector('.faq-answer');
  item.classList.toggle('is-open',open);q.setAttribute('aria-expanded',String(open));answer.hidden=!open;
}
faqFilters?.addEventListener('click',e=>{
  const b=e.target.closest('[data-faq-filter]');if(!b)return;
  const filter=b.dataset.faqFilter;
  for(const other of faqFilters.children)other.setAttribute('aria-pressed',String(other===b));
  for(const item of faqList.children)item.hidden=filter!=='all'&&item.dataset.faqRole!==filter;
  window.AFAnalytics?.record('Разбор сомнений','Фильтр: '+b.textContent.trim(),'faq');
});
faqList?.addEventListener('click',e=>{
  const question=e.target.closest('.faq-question');
  if(question){
    const item=question.closest('.faq-item'),open=question.getAttribute('aria-expanded')!=='true';
    setFaqOpen(item,open);
    window.AFAnalytics?.record('Разбор сомнений',(open?'Открыл: ':'Закрыл: ')+question.textContent.trim(),'faq');
    return;
  }
  const resolve=e.target.closest('.faq-resolve');
  if(resolve){
    const item=resolve.closest('.faq-item'),id=item.dataset.faqId,title=item.querySelector('.faq-question span').textContent.trim();
    if(!faqResolved.has(id)){faqResolved.add(id);item.classList.add('is-resolved');resolve.textContent='Закрыто';resolve.disabled=true;paintFaqProgress();window.AFAnalytics?.record('Разбор сомнений','Закрыл вопрос: '+title,'faq');}
    return;
  }
  const clarify=e.target.closest('.faq-clarify');
  if(clarify){
    const title=clarify.closest('.faq-item').querySelector('.faq-question span').textContent.trim();
    window.AFAnalytics?.record('Разбор сомнений','Уточнить: '+title,'faq');
  }
});
paintFaqProgress();
})();
