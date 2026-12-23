(function () {
  'use strict';
  const registry = new WeakMap();
  const signals = [
    {label:'Трафик', symbol:'↗'},
    {label:'Интерес', symbol:'✳'},
    {label:'Контекст', symbol:'◉'}
  ];
  const data = [
    {label:'Ответы', symbol:'✓'},
    {label:'Контекст', symbol:'◉'},
    {label:'Поведение', symbol:'↗'}
  ];
  const outputs = [
    {label:'Узнать больше', symbol:'○'},
    {label:'Попробовать', symbol:'◐'},
    {label:'Действовать', symbol:'●'}
  ];
  const captions = {
    1:['Один вход. Разные сценарии.', 'Взаимодействие','Действие','Спрос не одинаковый.','Маршруты меняются.'],
    2:['Каждый ответ уточняет маршрут.', 'Сигналы','Следующий шаг','Контекст + ИИ.','Адаптация сценария.'],
    3:['Следующий шаг зависит от готовности.', 'Данные','Результат','Персональный сценарий.','Механика на основе ответов.']
  };
  const goalMatch = {volume:0, quality:2, channel:1, scale:0, leads:2, new:1, quantity:0, explore:1, reach:0};
  const readyMatch = {cold:0, warm:1, hot:2, unaware:0, considering:1, ready:2, low:0, medium:1, high:2, mixed:-1, all:-1, unknown:-1};
  function indexOfValue(value, map) {
    if(typeof value==='number') return value >= 0 && value <= 2 ? value : -1;
    return Object.prototype.hasOwnProperty.call(map,value) ? map[value] : -1;
  }
  function escape(str) {
    return String(str).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  }
  function nodes(title,items,kind,selected,showActive) {
    return '<div class="afv-column afv-'+kind+'"><div class="afv-column-title">'+escape(title)+'</div>'+items.map((item,i)=>{
      const shade=showActive && selected>=0?(i===selected?' active':' ghost'):'';
      return '<div class="afv-node'+shade+'" data-afv-index="'+i+'"><span class="afv-node-symbol" aria-hidden="true">'+escape(item.symbol)+'</span><span class="afv-node-label">'+escape(item.label)+'</span></div>';
    }).join('')+'</div>';
  }
  function mount(container, state) {
    if(typeof container==='string') container=document.querySelector(container);
    if(!container) return;
    state=state||{};
    unmount(container);
    const step=Math.min(3,Math.max(1,Number(state.step)||1)); const hero=Boolean(state.hero);
    const readyIndex=indexOfValue(state.readiness,readyMatch);
    const goalIndex=indexOfValue(state.goal,goalMatch);
    const cap=captions[step];
    container.innerHTML='<div class="afv-map" data-step="'+step+'" role="img" aria-label="'+escape(cap[0]+' Трафик и ответы анализируются для выбора следующего действия.')+'"><div class="afv-meta"><strong>'+escape(cap[0])+'</strong><span class="afv-legend">Сигнал</span></div><div class="afv-plot"><canvas class="afv-canvas" aria-hidden="true"></canvas><div class="afv-grid">'+nodes(cap[1],step===1?signals:data,'in',goalIndex,step===2)+'<div class="afv-core-wrap"><div class="afv-core"><div class="afv-core-title">ИИ</div><div class="afv-core-label">Данные</div></div></div>'+nodes(cap[2],outputs,'out',readyIndex,step===3||hero)+'</div></div><div class="afv-footer"><b>'+escape(cap[3])+'</b><span>'+escape(cap[4])+'</span></div></div>';
    const map=container.firstElementChild, plot=map.querySelector('.afv-plot'), canvas=map.querySelector('canvas'), ctx=canvas.getContext('2d');
    if(!ctx) return;
    const core=map.querySelector('.afv-core'); if(hero){core.querySelector('.afv-core-title').textContent='Геймификация';core.querySelector('.afv-core-label').textContent='+ ИИ + данные';}
    const inNodes=[...map.querySelectorAll('.afv-in .afv-node')], outNodes=[...map.querySelectorAll('.afv-out .afv-node')];
    let tracks=[], width=0, height=0, frame=0, observer, dead=false;
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colors=['#bc926b','#5b9c84','#6c88c2'];
    function point(rect,side,root) {
      return {x:(side==='left'?rect.left:side==='right'?rect.right:rect.left+rect.width/2)-root.left,y:(side==='top'?rect.top:side==='bottom'?rect.bottom:rect.top+rect.height/2)-root.top};
    }
    function route(a,b,vertical,relevant,color,offset,stage) {
      const k=vertical?Math.max(13,Math.abs(b.y-a.y)*.55):Math.max(12,Math.abs(b.x-a.x)*.58);
      return {a,b,c1:{x:vertical?a.x:a.x+k,y:vertical?a.y+k:a.y},c2:{x:vertical?b.x:b.x-k,y:vertical?b.y-k:b.y},relevant,color,offset,stage};
    }
    function size() {
      if(dead) return;
      const rect=plot.getBoundingClientRect(); width=rect.width; height=rect.height;
      if(width<1||height<1) return;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const coreRect=core.getBoundingClientRect(), inRect=inNodes[0].getBoundingClientRect();
      const vertical=inRect.bottom<coreRect.top;
      const coreIn=point(coreRect,vertical?'top':'left',rect), coreOut=point(coreRect,vertical?'bottom':'right',rect);
      tracks=inNodes.map((n,i)=>route(point(n.getBoundingClientRect(),vertical?'bottom':'right',rect),coreIn,vertical,step!==2||goalIndex<0||goalIndex===i,colors[i],i*.31,0));
      tracks.push(...outNodes.map((n,i)=>route(coreOut,point(n.getBoundingClientRect(),vertical?'top':'left',rect),vertical,(step!==3&&!hero)||readyIndex<0||readyIndex===i,colors[i],i*.32+.46,1)));
      draw(performance.now());
    }
    function cubic(t,a,c1,c2,b) {
      const u=1-t;return {x:u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y:u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y};
    }
    function draw(now) {
      if(dead||!width||!height)return;
      ctx.clearRect(0,0,width,height);
      tracks.forEach((tr,i)=>{
        ctx.beginPath();ctx.moveTo(tr.a.x,tr.a.y);ctx.bezierCurveTo(tr.c1.x,tr.c1.y,tr.c2.x,tr.c2.y,tr.b.x,tr.b.y);
        ctx.strokeStyle=tr.relevant?((step===3||hero)&&tr.stage===1&&readyIndex>=0?'#7892c8':'#a6aaa5'):'#c5c6c1';
        ctx.lineWidth=tr.relevant?1.15:0.7;
        if(!tr.relevant)ctx.setLineDash([3,5]);else ctx.setLineDash([]);
        ctx.stroke();ctx.setLineDash([]);
        if(!tr.relevant)return;
        const progress=reduce ? .46 : ((now/(step===3?3600:4200)+tr.offset)%1);
        const p=cubic(progress,tr.a,tr.c1,tr.c2,tr.b);
        const alpha=reduce?1:Math.min(1,progress*9,(1-progress)*9);
        ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=tr.color;
        ctx.shadowBlur=10;ctx.shadowColor=tr.color;ctx.beginPath();ctx.arc(p.x,p.y,2.6,0,Math.PI*2);ctx.fill();
        ctx.restore();
      });
    }
    function tick(now) {
      if(dead)return;
      if(!container.isConnected||!map.isConnected){dispose();return;}
      draw(now);frame=requestAnimationFrame(tick);
    }
    function dispose(){
      dead=true;if(frame)cancelAnimationFrame(frame);
      if(observer)observer.disconnect();
      window.removeEventListener('resize',size);
      if(registry.get(container)===dispose)registry.delete(container);
    }
    registry.set(container,dispose);
    if(typeof ResizeObserver==='function'){observer=new ResizeObserver(size);observer.observe(plot);}
    else window.addEventListener('resize',size);
    size();
    if(!reduce)frame=requestAnimationFrame(tick);
    return dispose;
  }
  function unmount(container) {
    if(typeof container==='string')container=document.querySelector(container);
    const dispose=container&&registry.get(container);if(dispose)dispose();
  }
  window.AFVisual={mount,unmount};
})();
