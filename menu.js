(function(){
  var menu=document.getElementById('site-menu'),openBtn=document.getElementById('menu-open'),closeBtn=document.getElementById('menu-close');
  if(!menu)return;
  var grid=menu.querySelector('.menu-grid');
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(grid&&window.NRBA_MENU){
    grid.innerHTML=window.NRBA_MENU.map(function(it){
      var link=(it.link||'').split('#')[0].toLowerCase();
      var subs=it.subs||[];
      var cur=link===here||subs.some(function(s){return (s.link||'').split('#')[0].toLowerCase()===here;});
      return '<div class="menu-item'+(cur?' is-current':'')+'"><a href="'+esc(it.link)+'" class="menu-link"'+(link===here?' aria-current="page"':'')+'><span>'+esc(it.title)+'</span><span class="menu-dot" style="background:'+esc(it.color||'#FBF8F3')+'"></span></a>'+
        (it.description?'<p>'+esc(it.description)+'</p>':'')+
        (subs.length?'<div class="menu-subs">'+subs.map(function(s){return '<a href="'+esc(s.link)+'"><span class="menu-sub-title">↳ '+esc(s.title)+'</span>'+(s.description?'<span class="menu-sub-desc">'+esc(s.description)+'</span>':'')+'</a>';}).join('')+'</div>':'')+
        '</div>';
    }).join('');
  }
  function open(){menu.hidden=false;openBtn.setAttribute('aria-expanded','true');document.body.classList.add('menu-open');closeBtn.focus();}
  function close(){menu.hidden=true;openBtn.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');openBtn.focus();}
  openBtn.addEventListener('click',open);closeBtn.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)close();});
  menu.addEventListener('click',function(e){if(e.target.closest('a')){menu.hidden=true;document.body.classList.remove('menu-open');}});
})();

/* Visitor counting (Google Analytics). The ID is set in the editor's Site tab.
   Not counted: the editor's own preview, test copies on this computer, and
   browsers where someone has signed in to the website editor (staff visits). */
(function(){
  try{if(window.top!==window.self)return;}catch(e){return;}
  if(/^(localhost|127\.)/.test(location.hostname)||location.protocol==='file:')return;
  try{if(localStorage.getItem('nrba-editor-auth'))return;}catch(e){}
  function init(){
    if(window.__nrbaGa)return;
    var id=String((window.NRBA_CONFIG||{}).gaMeasurementId||'').trim();
    if(!/^G-[A-Z0-9]{4,}$/i.test(id))return;
    window.__nrbaGa=true;
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('js',new Date());window.gtag('config',id);
  }
  function go(){if(window.NRBA_CONFIG){init();return;}var s=document.createElement('script');s.src='site-config.js';s.onload=init;document.head.appendChild(s);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* Site search: adds the magnifying glass to the header (search.js). */
(function(){
  try{if(window.top!==window.self)return;}catch(e){return;}
  if(!document.querySelector('.header-actions')||document.getElementById('search-js'))return;
  var s=document.createElement('script');s.id='search-js';s.src='search.js';document.body.appendChild(s);
})();

/* Pinned header: adds a soft shadow and a slimmer header on phones once the page scrolls. */
(function(){
  var on=false;
  function check(){var s=window.scrollY>8;if(s!==on){on=s;document.body.classList.toggle('is-scrolled',s);}}
  window.addEventListener('scroll',check,{passive:true});check();
})();

/* New Year's Eve button: shows on every page and takes itself down when January 1, 2027 begins. */
(function(){
  if(new Date()>=new Date(2027,0,1))return;
  var header=document.querySelector('.site-header'),actions=document.querySelector('.header-actions');
  if(!header||!actions||document.querySelector('.btn-nye'))return;
  var here=/new-years-eve(\.html)?$/.test(location.pathname);
  function link(text){var a=document.createElement('a');a.href='new-years-eve.html';a.className='btn-nye';a.innerHTML='<span>'+text+'</span>';if(here)a.setAttribute('aria-current','page');return a;}
  actions.insertBefore(link('New Year\u2019s Eve'),actions.firstChild);
  var bar=document.createElement('div');bar.className='nye-bar';bar.appendChild(link('New Year\u2019s Eve Services &amp; Events'));header.parentNode.insertBefore(bar,header);
})();

/* Header buttons: adds Apply for Funds and puts the buttons in a row that slides sideways when they do not all fit.
   An arrow shows when there is more to see. With a mouse, resting on either end of the row slides it that way. */
(function(){
  var actions=document.querySelector('.header-actions'),menuBtn=document.getElementById('menu-open');
  if(!actions||!menuBtn||document.querySelector('.hb'))return;
  var links=[].slice.call(actions.children).filter(function(e){return e.tagName==='A';});
  var apply=document.createElement('a');apply.href='apply-for-funds.html';apply.className='btn-apply';apply.textContent='Apply for Funds';
  if(/apply-for-funds(\.html)?$/.test(location.pathname))apply.setAttribute('aria-current','page');
  var box=document.createElement('div'),row=document.createElement('div');box.className='hb';row.className='hb-row';
  links.concat([apply]).forEach(function(a){row.appendChild(a);});
  function arrow(dir){
    var b=document.createElement('button');b.type='button';b.className='hb-arrow '+(dir<0?'hb-prev':'hb-next');b.tabIndex=-1;b.hidden=true;
    b.setAttribute('aria-label',dir<0?'Show earlier buttons':'Show more buttons');
    b.innerHTML='<span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="'+(dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"></path></svg></span>';
    b.addEventListener('click',function(){stop();var x=row.scrollLeft+dir*Math.max(120,row.clientWidth*.7);
      try{row.scrollTo({left:x,behavior:calm()?'auto':'smooth'});}catch(e){row.scrollLeft=x;}paused=Date.now()+700;});
    return b;
  }
  var prev=arrow(-1),next=arrow(1),raf=0,dirNow=0,pos=0,last=0,paused=0;
  box.appendChild(row);box.appendChild(prev);box.appendChild(next);actions.insertBefore(box,actions.firstChild);
  function max(){return row.scrollWidth-row.clientWidth;}
  function calm(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function update(){var m=max();prev.hidden=!(m>4&&row.scrollLeft>4);next.hidden=!(m>4&&row.scrollLeft<m-4);}
  function stop(){dirNow=0;if(raf)cancelAnimationFrame(raf);raf=0;}
  function step(t){
    raf=0;if(!dirNow)return;
    var dt=Math.min(50,t-(last||t));last=t;
    if(Date.now()<paused){pos=row.scrollLeft;}
    else{pos=Math.max(0,Math.min(max(),pos+dirNow*dt*.17));row.scrollLeft=pos;if(dirNow>0?pos>=max():pos<=0){dirNow=0;return;}}
    raf=requestAnimationFrame(step);
  }
  function go(d){if(d===dirNow)return;stop();if(!d||calm()||max()<=4)return;dirNow=d;pos=row.scrollLeft;last=0;raf=requestAnimationFrame(step);}
  box.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse')return;
    var r=box.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;
    go(f>.6?1:f<.25?-1:0);
  });
  box.addEventListener('pointerleave',stop);
  row.addEventListener('wheel',stop,{passive:true});
  row.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);window.addEventListener('load',update);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(update);
  update();
})();
