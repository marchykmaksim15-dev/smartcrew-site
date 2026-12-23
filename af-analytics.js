(()=> {
  'use strict';
  const $=id=>document.getElementById(id);
  const metrics={events:[],goal:null,quizDone:false,chessDone:false,gifts:0};
  const started=performance.now();
  let activeStart=document.hidden?null:started,activeMs=0;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&activeStart!==null){activeMs+=performance.now()-activeStart;activeStart=null;}
    else if(!document.hidden&&activeStart===null)activeStart=performance.now();
  });
  const fmt=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
  const clean=s=>String(s||'').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,40);
  let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:'';}catch{}
  const utm=clean(new URLSearchParams(location.search).get('utm_source'));
  $('ana-source').textContent=utm||ref||'Не определён';
  const ua=navigator.userAgent;
  $('ana-device').textContent=/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)?'Планшет':/Mobi|iPhone|Android/i.test(ua)?'Смартфон':'Компьютер';
  function tick(){$('ana-time').textContent=fmt(activeMs+(activeStart===null?0:performance.now()-activeStart));}
  tick();setInterval(tick,1000);
  const goals={volume:['Больше лидов','Разобрать точки роста конверсии'],quality:['Выше качество лидов','Разобрать критерии квалификации'],explore:['Новый канал','Обсудить источники и гипотезы трафика']};
  function event(title,detail,type='default'){
    metrics.events.push({title,detail,type,time:fmt(performance.now()-started)});
    render();
  }
  function render(){
    $('ana-count').textContent=metrics.events.length;
    $('ana-events-label').textContent='Всего: '+metrics.events.length;
    const list=$('ana-events');
    const follow=list.scrollHeight-list.scrollTop-list.clientHeight<45;
    const events=[{title:'Открыл страницу',detail:'Начало сессии',type:'start',time:'00:00'},...metrics.events].slice(list.children.length);
    for(const entry of events){
      const li=document.createElement('li');li.className='ana-event ana-event-'+entry.type;
      const t=document.createElement('time');t.textContent=entry.time;
      const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');
      const body=document.createElement('div'),b=document.createElement('strong'),span=document.createElement('small');b.textContent=entry.title;span.textContent=entry.detail;
      body.append(b,span);li.append(t,dot,body);list.append(li);
    }
    if(follow)list.scrollTop=list.scrollHeight;
    const completed=Number(metrics.quizDone)+Number(metrics.chessDone)+Number(metrics.gifts>=2);
    $('ana-goal').textContent=metrics.goal?goals[metrics.goal][0]:'Пока не указана';
    $('ana-signal').textContent=completed?'Завершено механик: '+completed+' из 3':metrics.events.some(e=>['quiz','chess','gift'].includes(e.type))?'Пробует интерактивы':'Знакомство с проектом';
    $('ana-recommend').textContent=metrics.goal?goals[metrics.goal][1]:'Уточнить маркетинговую задачу';
    $('ana-link').textContent=metrics.goal?'Собрать бриф →':'Выбрать задачу →';
    $('ana-link').href=metrics.goal?'#estimate':'#approach';
  }
  window.AFAnalytics={
    record:event,
    goal(id){if(!goals[id])return;metrics.goal=id;event('Выбрал задачу',goals[id][0],'goal');},
    chess(e){if(e.type==='chess_unselected')event('Шахматы','Нажал клетку '+e.square+' до выбора ферзя','chess');if(e.type==='chess_select')event('Шахматы','Выбрал ферзя · '+e.square,'chess');if(e.type==='chess_hint')event('Шахматы','Воспользовался подсказкой','chess');if(e.type==='chess_attempt'&&!e.correct)event('Шахматы','Ход '+e.from+' → '+e.to+' · попытка '+e.attempt,'chess');if(e.type==='chess_complete'){metrics.chessDone=true;event('Решил шахматную задачу','Попыток: '+e.attempts+' · подсказок: '+e.hints,'chess');}},
    quiz(index,answer){if(index===2)metrics.quizDone=true;event('Опрос · вопрос '+(index+1),answer,'quiz');},
    gift(prize,opened){metrics.gifts=Math.max(metrics.gifts,opened);event('Открыл подарок',prize,'gift');}
  };
  const tabs=[$('ana-tab-live'),$('ana-tab-model')],panels=[$('ana-live'),$('ana-model')];
  function select(index,focus=false){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(index===i));tab.tabIndex=index===i?0:-1;panels[i].hidden=index!==i;});if(index===0){const history=document.getElementById('ana-events');history.scrollTop=history.scrollHeight;}if(focus)tabs[index].focus();}
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?1:1-i;event('Переключил режим аналитики',tabs[next].textContent,'click');select(next,true);}});});
  // Log navigational clicks and otherwise unhandled controls. Specific mechanics
  // report semantic actions themselves, so the timeline does not double-count.
  document.addEventListener('click',e=>{
    const target=e.target instanceof Element?e.target.closest('button,a,label[for],input[type=file]'):null;
    if(!target)return;
    if(target.matches('#hero-logo,#goals button,#hero-choices button,#calc-formats button,#industries button,#problems button,#bin-items button,[data-preselect],#quiz-demo .quiz-options button,#quiz-demo .quiz-tile,#quiz-demo .quiz-next,#chess-demo button'))return;
    if(target.closest('.ana-events'))return;
    if(target.matches('#logo-drop')){event('Логотип','Открыл выбор файла','logo');return;}
    if(target.id==='telegram-cta'){event('Калькулятор',target.getAttribute('aria-disabled')==='true'?'Нажал Telegram до заполнения брифа':'Перешёл в Telegram с готовым брифом','calc');return;}
    const label=(target.getAttribute('aria-label')||target.textContent||target.title||'Кнопка').replace(/\s+/g,' ').trim().slice(0,100);
    event(target.matches('a')?'Переход по ссылке':'Нажатие на кнопку',label,'click');
  },true);
  // Sections actually viewed, and scroll-depth milestones (not individual wheel ticks).
  const sections={start:'Первый экран',approach:'Подход',mechanics:'Механики',analytics:'Аналитика',formats:'Форматы',cases:'Кейсы',estimate:'Калькулятор',contact:'Контакты'};
  if('IntersectionObserver' in window){
    const seen=new Set(),observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting&&!seen.has(entry.target.id)){
        seen.add(entry.target.id);event('Просмотр раздела',sections[entry.target.id],'view');
      }
    },{threshold:0,rootMargin:'-18% 0px -18% 0px'});
    Object.keys(sections).forEach(id=>{const node=$(id);if(node)observer.observe(node);});
  }
  let maxDepth=0,scrollPending=false;
  window.addEventListener('scroll',()=>{
    if(scrollPending)return;scrollPending=true;requestAnimationFrame(()=>{
      scrollPending=false;const total=document.documentElement.scrollHeight-innerHeight;if(total<=0)return;
      const depth=Math.min(100,Math.max(0,Math.round(scrollY/total*100)));
      const milestone=[25,50,75,100].filter(n=>n<=depth&&n>maxDepth).pop();
      if(milestone){maxDepth=milestone;event('Прокрутка страницы','Глубина '+milestone+'%','view');}
    });
  },{passive:true});
  render();
})();
