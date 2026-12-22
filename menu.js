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

/* Christmas Eve button: shows on every page and takes itself down after December 24, 2026. */
(function(){
  if(new Date()>=new Date(2026,11,25))return;
  var header=document.querySelector('.site-header'),actions=document.querySelector('.header-actions');
  if(!header||!actions||document.querySelector('.btn-xmas'))return;
  var here=/christmas-eve(\.html)?$/.test(location.pathname);
  function link(){var a=document.createElement('a');a.href='christmas-eve.html';a.className='btn-xmas';a.innerHTML='<span>Upcoming Christmas Eve Services</span>';if(here)a.setAttribute('aria-current','page');return a;}
  actions.insertBefore(link(),actions.firstChild);
  var bar=document.createElement('div');bar.className='xmas-bar';bar.appendChild(link());header.parentNode.insertBefore(bar,header);
})();
