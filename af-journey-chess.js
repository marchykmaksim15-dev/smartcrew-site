(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AFChess=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const puzzles={
    volume:{title:'Откройте новую линию',from:'d1',to:'d8',king:'g8',target:'ладью',notation:'Фd1×d8+',pieces:{g1:'wK',d1:'wQ',g8:'bK',d8:'bR',f7:'bP',h7:'bP'},hint:'Вертикаль d свободна. Ферзь может пройти всю доску одним ходом.',explanation:'Как и в лидогенерации: не ограничивайтесь уже готовым спросом. Открытая линия даёт доступ к новой аудитории.'},
    quality:{title:'Найдите точную цель',from:'h5',to:'f7',king:'e8',target:'коня',notation:'Фh5×f7+',pieces:{g1:'wK',h5:'wQ',c4:'wB',e8:'bK',f7:'bN',c8:'bB',d7:'bP',g7:'bP'},hint:'Посмотрите на диагональ от h5 через g6. Белый слон защищает целевую клетку.',explanation:'Здесь важна не длина хода, а его точность. В воронке точно так же выбираем действие по сигналам конкретного человека.'},
    explore:{title:'Найдите другой маршрут',from:'a4',to:'d7',king:'e8',target:'слона',notation:'Фa4×d7+',pieces:{g1:'wK',a4:'wQ',d1:'wR',e8:'bK',d7:'bB',f7:'bP',h7:'bP'},hint:'Проследите диагональ a4–b5–c6. На ней находится чёрная фигура.',explanation:'Другой путь может привести к тому же результату. Вместо привычной рекламы тестируем интерактивный вход в продукт.'}
  };
  const files='abcdefgh', glyph={wK:'♔',wQ:'♕',wR:'♖',wB:'♗',bK:'♚',bR:'♜',bB:'♝',bN:'♞',bP:'♟'};
  const names={wK:'белый король',wQ:'белый ферзь',wR:'белая ладья',wB:'белый слон',bK:'чёрный король',bR:'чёрная ладья',bB:'чёрный слон',bN:'чёрный конь',bP:'чёрная пешка'};
  function line(from,to){
    const x=files.indexOf(from[0]),y=Number(from[1]),a=files.indexOf(to[0]),b=Number(to[1]),dx=a-x,dy=b-y;
    if(x<0||a<0||y<1||y>8||b<1||b>8||(!dx&&!dy)||(dx&&dy&&Math.abs(dx)!==Math.abs(dy)))return null;
    const path=[];for(let i=1;i<=Math.max(Math.abs(dx),Math.abs(dy));i++)path.push(files[x+i*Math.sign(dx)]+(y+i*Math.sign(dy)));return path;
  }
  function canMove(pieces,from,to){const path=line(from,to);return !!path&&!path.slice(0,-1).some(s=>pieces[s])&&(!pieces[to]||pieces[to][0]!=='w');}
  function valid(p){if(!canMove(p.pieces,p.from,p.to)||p.pieces[p.from]!=='wQ'||!p.pieces[p.to]||p.pieces[p.to][0]!=='b')return false;const moved={...p.pieces,[p.to]:'wQ'};delete moved[p.from];return canMove(moved,p.to,p.king);}
  const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const btn=(cls,value)=>{const n=el('button',cls,value);n.type='button';return n;};
  const now=()=>performance.now();
  function mount(container,config){
    const p=puzzles[config.goal]||puzzles.volume, start=now(), pieces={...p.pieces};
    let selected=false,hints=0,attempts=0,wrong=0,solved=false,disposed=false,done=false,solvedMs=0;
    const shell=el('div','afg-game afch-game');container.replaceChildren(shell);
    const emit=(type,data={})=>{if(!disposed&&config.onEvent)config.onEvent({type,elapsedMs:Math.round(now()-start),...data});};
    const header=el('div','afg-top');header.append(el('span','afg-game-label','Шахматная мини-задача'),el('span','afg-count','Белые ходят'));
    const headline=el('h2','afch-title',p.title);
    const instruction=el('p','afg-instruction','Возьмите ферзём '+p.target+' и поставьте шах чёрному королю.');
    const board=el('div','afch-board');board.setAttribute('role','group');board.setAttribute('aria-label','Шахматная доска, белые ходят');
    const feedback=el('p','afch-feedback','Прямо в браузере');feedback.setAttribute('aria-live','polite');
    const controls=el('div','afch-controls'),hint=btn('afch-hint','Подсказка →'),next=btn('afg-next','Продолжить →');next.hidden=true;controls.append(hint,next);
    const caption=el('div','afch-caption');caption.append(el('span','','♕  Белый ферзь'),el('span','','♚  Чёрный король'));
    shell.append(header,headline,instruction,board,caption,feedback,controls);
    const cells={};
    for(let rank=8;rank>=1;rank--)for(let i=0;i<8;i++){
      const square=files[i]+rank,cell=btn('afch-cell '+((i+rank)%2?'is-dark':'is-light'),'');
      cell.dataset.square=square;
      if(i===0)cell.append(el('span','afch-rank',rank));
      if(rank===1)cell.append(el('span','afch-file',files[i]));
      const piece=el('span','afch-piece');cell.append(piece);cells[square]={cell,piece};
      cell.addEventListener('click',()=>choose(square));
      board.append(cell);
    }
    function paint(){
      const path=line(p.from,p.to)||[];
      for(const [sq,{cell,piece}] of Object.entries(cells)){
        const code=pieces[sq];piece.textContent=glyph[code]||'';piece.className='afch-piece'+(code?' '+(code[0]==='w'?'is-white':'is-black'):'');
        cell.setAttribute('aria-label',sq+(code?', '+names[code]:', пустая клетка'));
        cell.classList.toggle('is-selected',!solved&&selected&&sq===p.from);cell.classList.toggle('is-legal',!solved&&selected&&canMove(pieces,p.from,sq)&&pieces[sq]!=='bK');cell.classList.toggle('is-capture',!solved&&selected&&canMove(pieces,p.from,sq)&&Boolean(pieces[sq])&&pieces[sq]!=='bK');
        cell.classList.toggle('is-hinted',!solved&&hints>=2&&path.includes(sq));
        cell.classList.toggle('is-target',!solved&&hints>=2&&sq===p.to);
        cell.classList.toggle('is-check',solved&&sq===p.king);
        cell.classList.toggle('is-moved',solved&&(sq===p.from||sq===p.to));
        cell.disabled=solved;
      }
    }
    function choose(square){
      if(solved||disposed)return;
      if(square===p.from){selected=true;feedback.textContent='Ферзь выбран. Куда пойдём?';emit('chess_select',{square});paint();return;}
      if(!selected){emit('chess_unselected',{square});feedback.textContent='Сначала нажмите на белого ферзя.';return;}
      attempts++;
      const correct=square===p.to&&valid(p);
      emit('chess_attempt',{from:p.from,to:square,correct,attempt:attempts});
      if(!correct){wrong++;feedback.textContent=canMove(pieces,p.from,square)?'Так ферзь ходит, но задача не решена. Нужно одновременно взять фигуру и дать шах.':'Этот ход невозможен. Ферзь ходит по прямой или диагонали, не перепрыгивая фигуры.';return;}
      solved=true;solvedMs=Math.round(now()-start);delete pieces[p.from];pieces[p.to]='wQ';paint();
      feedback.classList.add('is-success');feedback.textContent=config.demo?'Шах! '+p.notation:'Шах! '+p.notation+' · '+p.explanation;
      hint.hidden=true;next.hidden=Boolean(config.demo);header.lastChild.textContent='Шах ✓';emit('chess_complete',{move:p.notation,attempts,wrong,hints,durationMs:solvedMs});
      if(!config.demo)next.focus({preventScroll:true});
    }
    hint.addEventListener('click',()=>{
      if(solved||hints>=2)return;hints++;emit('chess_hint',{hint:hints});
      feedback.textContent=hints===1?p.hint:'Выберите ферзя на '+p.from+' и нажмите на выделенную клетку '+p.to+'.';
      if(hints===2){selected=true;hint.disabled=true;hint.textContent='Маршрут показан';}else hint.textContent='Показать маршрут →';
      paint();
    });
    next.addEventListener('click',()=>{
      if(!solved||disposed)return;
      shell.replaceChildren();
      const score=el('div','afg-score');const scoreText=el('div','afg-score-text');scoreText.append(el('strong','','Шах. Сценарий пройден.'),el('p','',p.explanation));score.append(el('span','afg-score-mark','♕'),scoreText);shell.append(score,el('p','afg-instruction','С какой аудиторией вам важнее работать?'));
      const choices=el('div','afg-audience'),intentArea=el('div','afg-intent-area');intentArea.hidden=true;
      let audience=null;
      const audiences=[['cold','○','Новая аудитория','Ещё не знает продукт'],['warm','◐','Знакомая аудитория','Интересуется, но не решила'],['mixed','◉','Смешанная аудитория','Разные уровни готовности']];
      audiences.forEach(([id,icon,label,desc])=>{
        const b=btn('afg-audience-option',''),copy=el('span','afg-target-copy');copy.append(el('strong','',label),el('small','',desc));b.append(el('i','afg-target-symbol',icon),copy,el('span','afg-choice-arrow','→'));b.setAttribute('aria-pressed','false');
        b.addEventListener('click',()=>{audience=id;Array.from(choices.children).forEach(n=>{n.classList.toggle('is-chosen',n===b);n.setAttribute('aria-pressed',String(n===b));});emit('game_audience',{choice:id,label});intentArea.hidden=false;});
        choices.append(b);
      });
      intentArea.append(el('p','afg-instruction','А вы сейчас на каком этапе?'));
      const intents=el('div','afg-intents');
      [['learn','Изучаю подход'],['evaluate','Оцениваю для своего продукта'],['pilot','Готов обсудить пилот']].forEach(([id,label])=>{
        const b=btn('afg-intent',label+' →');
        b.addEventListener('click',()=>{if(!audience||done||disposed)return;done=true;
          const record={person:p.title,destination:p.notation,durationMs:solvedMs,correct:true},details={roundsCompleted:1,totalRounds:1,rounds:[record],answers:[record],correct:1,elapsedMs:Math.round(now()-start),choice:audience,readiness:audience,intent:id,intentLabel:label,chess:{scenario:p.title,move:p.notation,attempts,wrong,hints,durationMs:solvedMs}};
          emit('game_intent',{intent:id,intentLabel:label});emit('game_complete',{intent:id,choice:audience});config.onComplete(audience,details);
        });intents.append(b);
      });intentArea.append(intents);shell.append(choices,intentArea);choices.firstChild.focus({preventScroll:true});
    });
    paint();emit('game_start',{goal:config.goal,totalRounds:1,scenario:p.title});
    return ()=>{disposed=true;};
  }
  return {mount,puzzles,line,canMove,valid};
});
