(()=> {
  'use strict';
  const $=id=>document.getElementById(id);
  const metrics={events:[],goal:null,quizDone:false,chessDone:false,gifts:0};
  const started=performance.now();
  // Count each challenge once per visit, independent of click frequency or resets.
  // Brief format selection is a calculator choice, not a tracked page mechanic.
  const challengeIds=new Set(['logo','chess','quiz','gift','basket','video']);
  const foundChallenges=new Set();
  const progress=$('interactive-progress');
  let completionTracked=false;
  function trackCompletion(total){
    if(completionTracked)return;
    completionTracked=true;
    const label=total+'/'+total;
    event('Счётчик интерактивов','Собрал все механики · '+label,'complete');
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({event:'adaptive_funnel_complete',mechanics:total,progress:label});
    if(typeof window.ym==='function')window.ym(110915257,'reachGoal','adaptive_funnel_complete',{mechanics:total,progress:label});
    if(typeof window.gtag==='function')window.gtag('event','adaptive_funnel_complete',{mechanics:total,progress:label});
  }
  function complete(id){
    if(!challengeIds.has(id)||foundChallenges.has(id))return;
    foundChallenges.add(id);
    const n=foundChallenges.size,total=challengeIds.size;
    const count=$('interactive-progress-count');if(count)count.textContent=n+'/'+total;
    const toggle=$('interactive-progress-toggle');if(toggle)toggle.setAttribute('aria-label','Найдено интерактивов '+n+' из '+total);
    if(progress){
      [...progress.querySelectorAll('.interactive-progress-track i')].forEach((tick,i)=>tick.classList.toggle('is-found',i<n));
      progress.classList.toggle('is-complete',n===total);
      progress.classList.remove('is-celebrating');void progress.offsetWidth;progress.classList.add('is-celebrating');
    }
    if(n===total)trackCompletion(total);
    syncReward();
  }
  function syncReward(){
    const done=foundChallenges.size===challengeIds.size;
    const icon=$('interactive-progress-icon'),alertIcon=$('interactive-progress-alert'),reward=$('interactive-reward'),intro=$('interactive-progress-title'),video=$('interactive-reward-video'),popoverNode=$('interactive-progress-popover');
    if(icon)icon.hidden=done;
    if(alertIcon)alertIcon.hidden=!done;
    if(reward)reward.hidden=!done;
    if(intro)intro.hidden=done;
    if(popoverNode){
      popoverNode.classList.toggle('is-reward',done);
      if(done)popoverNode.setAttribute('aria-label','Все 6 механик собраны');
      else popoverNode.removeAttribute('aria-label');
    }
    if(video){
      if(done&&popoverOpen())video.play().catch(()=>{});
      else video.pause();
    }
  }
  function popoverOpen(){const node=$('interactive-progress-popover');return !!(node&&!node.hidden);}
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
  function tick(){const elapsed=activeMs+(activeStart===null?0:performance.now()-activeStart);$('ana-time').textContent=fmt(elapsed);if(elapsed>60000&&!metrics.timeLogged){metrics.timeLogged=true;event('Время на странице','Более минуты активного просмотра','view');}}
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

  }
  window.AFAnalytics={
    record:event,
    complete,
    progress(){return {found:foundChallenges.size,total:challengeIds.size,ids:[...foundChallenges]};},
    goal(id){if(!goals[id])return;metrics.goal=id;complete('goal');event('Выбрал задачу',goals[id][0],'goal');},
    chess(e){if(['chess_select','chess_hint','chess_attempt','chess_complete'].includes(e.type))complete('chess');if(e.type==='chess_unselected')event('Шахматы','Нажал клетку '+e.square+' до выбора ферзя','chess');if(e.type==='chess_select')event('Шахматы','Выбрал ферзя · '+e.square,'chess');if(e.type==='chess_hint')event('Шахматы','Воспользовался подсказкой','chess');if(e.type==='chess_attempt'&&!e.correct)event('Шахматы','Ход '+e.from+' → '+e.to+' · попытка '+e.attempt,'chess');if(e.type==='chess_complete'){metrics.chessDone=true;event('Решил шахматную задачу','Попыток: '+e.attempts+' · подсказок: '+e.hints,'chess');}},
    quiz(index,answer){complete('quiz');if(index===2)metrics.quizDone=true;event('Опрос · вопрос '+(index+1),answer,'quiz');},
    gift(prize,opened){metrics.gifts=Math.max(metrics.gifts,opened);if(opened>=2)complete('gift');event('Открыл подарок',prize,'gift');}
  };
  // Log navigational clicks and otherwise unhandled controls. Specific mechanics
  // report semantic actions themselves, so the timeline does not double-count.
  document.addEventListener('click',e=>{
    const target=e.target instanceof Element?e.target.closest('button,a,label[for],input[type=file]'):null;
    if(!target)return;
    if(target.matches('#hero-logo,#goals button,#hero-choices button,#calc-formats button,#industries button,#problems button,#bin-items button,[data-preselect],#quiz-demo .quiz-options button,#quiz-demo .quiz-tile,#quiz-demo .quiz-next,#chess-demo button,#interactive-progress-toggle,#interactive-progress-close'))return;
    if(target.closest('.ana-events'))return;
    if(target.matches('#logo-drop')){event('Логотип','Открыл выбор файла','logo');return;}
    if(target.id==='telegram-cta'){event('Калькулятор','Перешёл в Telegram','calc');return;}
    const label=(target.getAttribute('aria-label')||target.textContent||target.title||'Кнопка').replace(/\s+/g,' ').trim().slice(0,100);
    event(target.matches('a')?'Переход по ссылке':'Нажатие на кнопку',label,'click');
  },true);
  // Sections actually viewed, and scroll-depth milestones (not individual wheel ticks).
  const sections={start:'Первый экран',approach:'Подход',mechanics:'Механики',analytics:'Аналитика',formats:'Форматы',cases:'Опыт',faq:'FAQ',estimate:'Калькулятор',contact:'Контакты'};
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
  const popover=$('interactive-progress-popover'),toggle=$('interactive-progress-toggle'),closeBtn=$('interactive-progress-close');
  function setPopover(open){
    if(!popover||!toggle)return;
    popover.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    progress?.classList.toggle('is-open',open);
    syncReward();
  }
  toggle?.addEventListener('click',e=>{e.stopPropagation();setPopover(popover.hidden);event('Счётчик интерактивов',popover.hidden?'Закрыл пояснение':'Открыл пояснение','click');});
  closeBtn?.addEventListener('click',e=>{e.stopPropagation();setPopover(false);event('Счётчик интерактивов','Закрыл пояснение','click');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&popover&&!popover.hidden)setPopover(false);});
  window.addEventListener('scroll',()=>{if(popover&&!popover.hidden)setPopover(false);},{passive:true});
  render();
})();
