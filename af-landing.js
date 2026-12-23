(function(){
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(cls,text)=>{const b=el('button',cls,text);b.type='button';return b;};
// Moving signals illustrate how one entry point branches into relevant actions.
const flowCopy={cold:'Интерес только формируется — предлагаем подписку, чтобы продолжить знакомство.',warm:'Потребность уже понятна — предлагаем консультацию и снимаем оставшиеся вопросы.',hot:'Человек готов действовать — предлагаем оставить заявку.'};
let picked=null,logoActive=false;
const flowDefault=()=>'';
const flow=$('hero-flow'),canvas=$('flow-canvas'),ctx=canvas.getContext('2d'),plot=flow.querySelector('.flow-plot'),core=$('flow-core');
const incoming=[...flow.querySelectorAll('.flow-source')],outgoing=[...flow.querySelectorAll('.flow-person')];
const hues=['#9d95ff','#fec5fb','#abff84'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('hero-choices').addEventListener('click',e=>{const b=e.target.closest('button[data-ready]');if(!b)return;picked=picked===b.dataset.ready?null:b.dataset.ready;outgoing.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.ready===picked)));$('flow-explain').textContent=picked?flowCopy[picked]:flowDefault();if(reduced)drawFlow(0);window.AFAnalytics?.record('Схема спецпроекта',picked?'Изучил: '+b.textContent.trim():'Закрыл пояснение','click');});
let routes=[],width=0,height=0;
function layoutFlow(){const r=plot.getBoundingClientRect(),c=core.getBoundingClientRect();width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const pt=(rect,side)=>({x:(side==='left'?rect.left:rect.right)-r.left,y:rect.top+rect.height/2-r.top});const mid=pt(c,'left'),end=pt(c,'right');routes=[...incoming.map((n,i)=>({a:pt(n.getBoundingClientRect(),'right'),b:mid,color:'#9d95ff',i,stage:0})),...outgoing.map((n,i)=>({a:end,b:pt(n.getBoundingClientRect(),'left'),color:hues[i],i,stage:1}))];if(reduced)drawFlow(0);}
function drawFlow(time){ctx.clearRect(0,0,width,height);for(const route of routes){const {a,b,color,i,stage}=route;const delta=b.x-a.x,k=Math.max(9,delta*.60),c1={x:a.x+k,y:a.y},c2={x:b.x-k,y:b.y};const faded=stage===1&&picked&&outgoing[i].dataset.ready!==picked;ctx.globalAlpha=faded?.22:1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,b.x,b.y);ctx.strokeStyle=color+'55';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(b.x-2,b.y);ctx.lineTo(b.x-9,b.y-4);ctx.lineTo(b.x-9,b.y+4);ctx.closePath();ctx.fill();for(let j=0;j<3;j++){const t=reduced?.52:((time/2400+i*.29+j*.33+stage*.22)%1),u=1-t,x=u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y=u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y;ctx.beginPath();ctx.globalAlpha=(faded?.18:1)*Math.min(1,t*8,(1-t)*8);ctx.shadowBlur=12;ctx.shadowColor=color;ctx.fillStyle=color;ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}ctx.globalAlpha=1;}}
if(ctx){layoutFlow();new ResizeObserver(layoutFlow).observe(plot);if(!reduced){const animate=t=>{drawFlow(t);requestAnimationFrame(animate);};requestAnimationFrame(animate);}}
// Local-only logo preview; the file is never transferred to a server.
const logoInput=$('hero-logo'),logoDrop=$('logo-drop'),logoPreview=$('logo-preview'),logoPlaceholder=$('logo-placeholder');let activeLogoUrl=null;
async function showLogo(file){
 if(!file)return;window.AFAnalytics?.record('Логотип','Выбрал изображение','logo');
 if(!['image/png','image/jpeg','image/webp','image/gif','image/svg+xml'].includes(file.type)||file.size>10*1024*1024){window.AFAnalytics?.record('Логотип','Неподдерживаемый формат или размер','logo');$('flow-explain').textContent='Выберите изображение PNG, JPG, WebP, GIF или SVG до 10 МБ.';return;}
 const url=URL.createObjectURL(file),test=new Image();test.src=url;
 try{await test.decode();}catch(e){window.AFAnalytics?.record('Логотип','Не удалось открыть изображение','logo');URL.revokeObjectURL(url);$('flow-explain').textContent='Не удалось открыть логотип. Попробуйте другое изображение.';return;}
 if(activeLogoUrl)URL.revokeObjectURL(activeLogoUrl);activeLogoUrl=url;logoPreview.src=url;logoPreview.hidden=false;logoPlaceholder.hidden=true;logoDrop.classList.add('has-logo');core.classList.add('has-logo');logoDrop.setAttribute('aria-label','Заменить ваш логотип');logoActive=true;window.AFAnalytics?.record('Логотип','Добавил логотип в спецпроект','logo');$('flow-project-title').textContent='Ваш спецпроект';$('flow-explain').textContent=flowDefault();picked=null;outgoing.forEach(x=>x.setAttribute('aria-pressed','false'));layoutFlow();
}
logoInput.addEventListener('change',()=>{showLogo(logoInput.files[0]);logoInput.value='';});
for(const name of ['dragenter','dragover'])logoDrop.addEventListener(name,e=>{e.preventDefault();logoDrop.classList.add('dragover');if(e.dataTransfer)e.dataTransfer.dropEffect='copy';});
logoDrop.addEventListener('dragleave',()=>logoDrop.classList.remove('dragover'));
logoDrop.addEventListener('drop',e=>{e.preventDefault();logoDrop.classList.remove('dragover');showLogo(e.dataTransfer.files[0]);});
const goalCopies={
 volume:{title:'Расширим воронку сверху.',description:'Вовлекаем тех, кто пока не готов к покупке, и доводим их до подходящего целевого действия.',base:'Обычный сайт',next:'Со спецпроектом',context:'Одна и та же выборка',rows:[[['4','заявки',20],['2','запроса на звонок',10],['5','подписок на соцсети и рассылку',25]],[['12','заявок',60],['20','запросов на звонок',100],['20','подписок на соцсети и рассылку',100]]],result:'11 → 52',detail:'целевых действия · сценарная оценка'},
 quality:{title:'Прогреем до заявки.',description:'Выясняем потребность, показываем релевантные аргументы и только тогда просим контакт',base:'Прямая форма',next:'Прогрев в интерактиве',context:'Одна и та же выборка',rows:[[['20','всего заявок',100],['5','подтвердили интерес',25],['2','готовы к консультации',10]],[['20','всего заявок',100],['13','подтвердили интерес',65],['8','готовы к консультации',40]]],result:'25% → 65%',detail:'доля заявок с подтверждённым интересом · сценарная оценка'},
 explore:{title:'Откроем новые каналы.',description:'Спецпроект даёт повод выйти на аудиторию там, где прямая реклама продукта не работает.',base:'Прямая реклама',next:'Со спецпроектом',context:'Одни и те же каналы',rows:[[['◐','Контекстная реклама',58],['◐','Таргетированная реклама',44],['—','Тематические сообщества',0],['—','Контент и авторы',0]],[['✓','Контекстная реклама',100],['✓','Таргетированная реклама',100],['✓','Тематические сообщества',100],['✓','Контент и авторы',100]]],result:'2 → 4',detail:'потенциальных канала для тестирования · условная иллюстрация'}
};
let goal='volume';
function showComparison(){
 const g=goalCopies[goal],target=$('comparison');target.dataset.goal=goal;target.replaceChildren();
 const traffic=el('div','land-traffic');traffic.append(el('strong','',g.context));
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
const single=[['⚡','Быстрее освоить профессию',1],['📚','Получить фундаментальные знания',-1],['🤔','Пока не определился',0]];
const multi=[['🛠️','Практика',1],['🧪','Исследования',-1],['💸','Доход',1],['🌍','Новые возможности',-1],['🤝','Команда',0],['🎨','Творчество',0]];
const gear=[['🛡️','Стабильность',1],['⚔️','Амбиции',-1],['🧭','Свобода',0],['💡','Знания',-1],['🧰','Навыки',1],['🚀','Карьера',1]];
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
  const ops=el('div','quiz-options');single.forEach(([icon,label,w])=>{const b=button('',icon+'  '+label+' →');b.addEventListener('click',()=>{window.AFAnalytics?.quiz(quizIndex,label);advance(w);});ops.append(b);});target.append(ops);return;
 }
 const list=quizIndex===1?multi:gear,grid=el('div','quiz-tile-grid'),next=button('land-pill quiz-next','Далее →');next.disabled=true;
 if(quizIndex===1)target.append(el('p','land-small','Выбери несколько вариантов.'));
 let avatar,slots;
 if(quizIndex===2){
  avatar=el('div','quiz-avatar');avatar.append(el('span','avatar-person','🧍'));slots=el('div','avatar-slots');avatar.append(slots);target.append(avatar);
 }
 const chips=[];
 function paint(){chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.has(i))));next.disabled=!selected.size;if(slots){slots.replaceChildren();if(!selected.size)slots.append(el('span','avatar-empty','＋'));[...selected].forEach(i=>slots.append(el('span','avatar-gear',list[i][0])));}}
 list.forEach(([icon,label],i)=>{const b=button('quiz-tile','');b.append(el('span','',icon),el('small','',label));b.addEventListener('click',()=>{const was=selected.has(i);if(was)selected.delete(i);else if(quizIndex!==2||selected.size<3)selected.add(i);window.AFAnalytics?.record('Опрос · вопрос '+(quizIndex+1),(was?'Убрал: ':selected.has(i)?'Выбрал: ':'Нажал (лимит выбора): ')+label,'quiz');paint();});grid.append(b);chips.push(b);});
 next.addEventListener('click',()=>{window.AFAnalytics?.quiz(quizIndex,[...selected].map(i=>list[i][1]).join(', '));advance([...selected].reduce((a,i)=>a+list[i][2],0));});target.append(grid,next);paint();
}
function resetQuiz(){quizIndex=0;quizScore=0;selected=new Set();quiz();}
$('quiz-reset').addEventListener('click',resetQuiz);resetQuiz();
const prizes=[['📚','Бесплатные материалы'],['10%','Скидка 10%'],['🎓','Триал-подписка на месяц'],['💬','Онлайн-консультация']];
function gift(){
 const target=$('gift-demo');target.replaceChildren();
 const deck=[...prizes];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 target.append(el('div','land-small','Сотри любые две карточки.'));
 const grid=el('div','scratch-grid'),reveal=el('div','gift-reveal','Что выпадет вам?');reveal.setAttribute('aria-live','polite');const chosen=new Set(),opened=new Set();
 deck.forEach((p,i)=>{
  const card=el('div','scratch-card'),under=el('div','scratch-prize');under.append(el('b','',p[0]),el('span','',p[1]));card.append(under);
  const c=el('canvas','scratch-canvas');c.width=180;c.height=180;c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Стереть карточку '+(i+1)+'; клавиша Enter раскрывает её');card.append(c);
  const ctx=c.getContext('2d');const grad=ctx.createLinearGradient(0,0,180,180);grad.addColorStop(0,'#aaa1ff');grad.addColorStop(.55,'#625aa9');grad.addColorStop(1,'#eec7f2');ctx.fillStyle=grad;ctx.fillRect(0,0,180,180);ctx.strokeStyle='#ffffff28';for(let j=-180;j<360;j+=12){ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j+180,180);ctx.stroke();}ctx.fillStyle='#fffce1';ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',90,82);ctx.font='13px Arial';ctx.fillText('СОТРИ',90,133);
  let wiping=false,last=null;
  function selectCard(){if(opened.has(i))return false;if(!chosen.has(i)){if(chosen.size>=2)return false;chosen.add(i);window.AFAnalytics?.record('Подарки','Выбрал карточку '+(i+1),'gift');if(chosen.size===2)[...grid.children].forEach((other,k)=>{if(!chosen.has(k)){other.classList.add('is-muted');other.querySelector('canvas').tabIndex=-1;}});}return true;}
  function finish(){if(opened.has(i)||!chosen.has(i))return;opened.add(i);window.AFAnalytics?.gift(deck[i][1],opened.size);card.classList.add('is-open');c.style.opacity='0';c.style.pointerEvents='none';c.tabIndex=-1;reveal.replaceChildren(el('strong','',[...opened].map(k=>deck[k][1]).join(' + ')),el('span','',opened.size===2?'Демо: подарки не отправляются.':'Сотри ещё одну карточку.'));}
  function wipe(e){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*180/r.width,y=(e.clientY-r.top)*180/r.height;ctx.globalCompositeOperation='destination-out';ctx.strokeStyle='#000';ctx.lineWidth=44;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last?last.x:x,last?last.y:y);ctx.lineTo(x+.1,y+.1);ctx.stroke();last={x,y};const data=ctx.getImageData(0,0,180,180).data;let clear=0;for(let k=3;k<data.length;k+=16)if(data[k]<40)clear++;if(clear/(data.length/16)>.24)finish();}
  c.addEventListener('pointerdown',e=>{if(!selectCard())return;e.preventDefault();c.setPointerCapture(e.pointerId);wiping=true;last=null;wipe(e);});c.addEventListener('pointermove',e=>{if(wiping&&!opened.has(i))wipe(e);});c.addEventListener('pointerup',()=>{wiping=false;last=null;});c.addEventListener('pointercancel',()=>{wiping=false;last=null;});
  c.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&selectCard()){e.preventDefault();finish();}});grid.append(card);
 });
 target.append(grid,reveal);
}
$('gift-reset').addEventListener('click',gift);gift();
const formats={external:'Отдельный спецпроект',embedded:'Встраивание в сайт'};
const budgetOptions={external:[[250000,'Тест',12,1,'Базовая'],[500000,'Расширенный тест',25,2,'По сегментам'],[1000000,'Масштабирование',39,3,'По сценариям'],[1500000,'Несколько сценариев',53,4,'По каналам и когортам'],[2000000,'Большой проект',66,5,'Углублённая']],embedded:[[125000,'Тест',12,1,'Базовая'],[225000,'Расширенный тест',25,2,'По сегментам'],[325000,'Оптимизация',39,3,'По сценариям'],[425000,'Несколько сценариев',53,4,'По сегментам и когортам'],[525000,'Углублённый проект',66,5,'Углублённая']]};
const activeBudgets=()=>budgetOptions[state.format||'external'];
const industries=[['🎓','Образование',1],['💳','Финтех',1.12],['🛒','E-commerce',1.04],['💻','IT / SaaS',1.08],['🛠️','Услуги',1],['🏠','Недвижимость',1.10],['🌿','Lifestyle',1.04],['✨','Другое',1.03]];
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
function estimate(i){const [base,scale,count,tests,depth]=activeBudgets()[i],embedded=state.format==='embedded',factor=industries.find(x=>x[1]===state.industry)?.[2]||1;
 const price=Math.min(embedded?525000:Infinity,Math.round(base*factor/5000)*5000);
 return {price,amount:money(price)+(!embedded&&i===4?'+':''),scale,count,tests,depth};}
function testLabel(n){return n+' '+(n===1?'тестовая гипотеза':n<5?'тестовые гипотезы':'тестовых гипотез');}
const problems=['Мало лидов','Низкое качество лидов','Высокая стоимость заявки','Низкая конверсия сайта','Аудитория не прогрета','Нужен новый канал'];
const state={format:null,budget:null,industry:null,problems:new Set()};
function chooseFormat(format){if(!formats[format])return;state.format=format;window.AFAnalytics?.record('Калькулятор · формат',formats[format],'calc');for(const b of $('calc-formats').children)b.setAttribute('aria-pressed',String(b.dataset.format===format));paintBudget();updateBrief();}
$('calc-formats').addEventListener('click',e=>{const b=e.target.closest('[data-format]');if(b)chooseFormat(b.dataset.format);});
document.querySelectorAll('[data-preselect]').forEach(a=>a.addEventListener('click',()=>chooseFormat(a.dataset.preselect)));
const scaleArt=$('scale-art');const people=['🧑','👩','👨','🧔','👩‍🦱','👨‍🦰'];for(let i=0;i<66;i++)scaleArt.append(el('i','',people[i%people.length]));
const slider=$('budget');
function paintBudget(confirm=false){
 const i=Number(slider.value),{amount,scale,count,tests,depth,price}=estimate(i),embedded=state.format==='embedded';
 $('budget-min').textContent=estimate(0).amount;$('budget-max').textContent=estimate(4).amount;
 $('budget-note').textContent=embedded?'Без дополнительного рекламного бюджета. Чем выше масштаб, тем больше гипотез и глубже анализ поведения посетителей.':'50% бюджета — на маркетинг. По вашей текущей стоимости лида согласуем количество лидов и зафиксируем KPI до запуска.';
 $('budget-value').textContent=amount;$('budget-scale').textContent=scale;
 scaleArt.classList.toggle('is-embedded',embedded);for(let j=0;j<scaleArt.children.length;j++){const node=scaleArt.children[j];node.textContent=embedded?(j<5?'✓':''):people[j%people.length];node.classList.toggle('active',j<(embedded?tests:count));}
 const metrics=$('budget-deliverables');metrics.replaceChildren();for(const [label,value] of [['Гипотезы',testLabel(tests)],['Аналитика',depth],...(!embedded?[['На рекламу',money(price/2)]]:[])]){const item=el('div');item.append(el('span','',label),el('strong','',value));metrics.append(item);}
 slider.setAttribute('aria-valuetext',amount+', '+scale);if(confirm){if(state.budget!==i)window.AFAnalytics?.record('Калькулятор · бюджет',amount+' · '+scale,'calc');state.budget=i;updateBrief();}
}
slider.addEventListener('input',()=>paintBudget(true));slider.addEventListener('change',()=>paintBudget(true));slider.addEventListener('pointerup',()=>paintBudget(true));slider.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' ','Enter'].includes(e.key))paintBudget(true);});paintBudget();
for(const [icon,label] of industries){
  const b=button('','');b.append(el('span','',icon),el('div','',label));b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{state.industry=label;window.AFAnalytics?.record('Калькулятор · сфера',label,'calc');for(const other of $('industries').children)other.setAttribute('aria-pressed',String(other===b));paintBudget();updateBrief();});$('industries').append(b);
}
const problemButtons=new Map();
for(const label of problems){
  const b=button('',label);b.dataset.problem=label;b.setAttribute('aria-pressed','false');
  let drag=null,suppressClick=false;
  b.addEventListener('click',()=>{if(!suppressClick)toggleProblem(label);});
  b.addEventListener('pointerdown',e=>{
    if(e.button!==0||state.problems.has(label))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null};
    b.setPointerCapture(e.pointerId);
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
    if(drag.ghost){
      const r=bin.getBoundingClientRect();
      if(!cancel&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){state.problems.add(label);window.AFAnalytics?.record('Калькулятор · корзина','Перетащил: '+label,'calc');paintProblems();}
      drag.ghost.remove();b.classList.remove('is-dragging');bin.classList.remove('dragover');
      suppressClick=true;setTimeout(()=>{suppressClick=false;},0);
    }
    drag=null;
  }
  b.addEventListener('pointerup',e=>endDrag(e));b.addEventListener('pointercancel',e=>endDrag(e,true));
  $('problems').append(b);problemButtons.set(label,b);
}
const bin=$('problem-bin');
bin.addEventListener('dragover',e=>{e.preventDefault();bin.classList.add('dragover');e.dataTransfer.dropEffect='move';});
bin.addEventListener('dragleave',e=>{if(!bin.contains(e.relatedTarget))bin.classList.remove('dragover');});
bin.addEventListener('drop',e=>{e.preventDefault();bin.classList.remove('dragover');const label=e.dataTransfer.getData('text/plain');if(problems.includes(label)){state.problems.add(label);window.AFAnalytics?.record('Калькулятор · корзина','Перетащил: '+label,'calc');paintProblems();}});
function toggleProblem(label){const had=state.problems.has(label);if(had)state.problems.delete(label);else state.problems.add(label);window.AFAnalytics?.record('Калькулятор · корзина',(had?'Убрал: ':'Добавил: ')+label,'calc');paintProblems();}
function paintProblems(){
  const selected=$('bin-items');selected.replaceChildren();
  for(const [label,b] of problemButtons){const active=state.problems.has(label);b.setAttribute('aria-pressed',String(active));b.classList.toggle('is-selected',active);if(active){const chip=button('',label+' ×');chip.setAttribute('aria-label','Убрать из корзины: '+label);chip.addEventListener('click',()=>toggleProblem(label));selected.append(chip);}}
  updateBrief();
}
let briefWasComplete=false;function updateBrief(){
  const values=[['Формат',state.format?formats[state.format]:null],['Сфера',state.industry],['Бюджет',state.budget!==null?estimate(state.budget).amount:null],['Проблемы',state.problems.size?[...state.problems].join(', '):null]];
  const summary=$('brief-summary');summary.replaceChildren();
  for(const [key,value] of values){const row=el('div');row.append(el('dt','',key),el('dd','',value||'Не выбрано'));summary.append(row);}
  const includes=$('brief-includes');includes.replaceChildren();
  if(state.format){const pkg=estimate(Number(slider.value)),external=state.format==='external';includes.append(el('h4','','Что входит в проект'));const list=el('ul');
    const items=['Разработка концепции',external?'Разработка посадочной страницы':'Разработка и интеграция в ваш сайт',testLabel(pkg.tests),'Аналитика · '+pkg.depth.toLowerCase(),...(external?['Рекламный бюджет — 50%','Согласованный объём лидов фиксируем до запуска']:['Оценка прироста конверсии на вашем трафике'])];
    items.forEach(item=>list.append(el('li','',item)));includes.append(list);}
  const count=values.filter(x=>x[1]).length,complete=count===4,cta=$('telegram-cta');if(complete&&!briefWasComplete)window.AFAnalytics?.record('Калькулятор','Собрал полный бриф','calc');briefWasComplete=complete;
  $('brief-count').textContent=count+' / 4';cta.setAttribute('aria-disabled',String(!complete));
  if(complete){
    const pkg=estimate(state.budget);const message='Илья, привет! Хочу обсудить интерактивный спецпроект SCREW.\n\n'+values.map(([k,v])=>k+': '+v).join('\n')+'\n'+testLabel(pkg.tests)+'\nАналитика: '+pkg.depth+'\n\nПодскажите, какие варианты запуска подходят под эту задачу?';
    cta.href='https://t.me/ilya_tseluiko?text='+encodeURIComponent(message);cta.tabIndex=0;$('brief-status').textContent='Бриф готов. Можно обсудить расчёт с Ильёй.';
  }else{cta.removeAttribute('href');cta.tabIndex=-1;$('brief-status').textContent='Заполните все четыре пункта.';}
}
$('telegram-cta').addEventListener('click',e=>{if(e.currentTarget.getAttribute('aria-disabled')==='true')e.preventDefault();});
updateBrief();
})();
