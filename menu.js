(function(){
  var menu=document.getElementById('site-menu'),openBtn=document.getElementById('menu-open'),closeBtn=document.getElementById('menu-close');
  if(!menu)return;
  function open(){menu.hidden=false;openBtn.setAttribute('aria-expanded','true');document.body.classList.add('menu-open');closeBtn.focus();}
  function close(){menu.hidden=true;openBtn.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');openBtn.focus();}
  openBtn.addEventListener('click',open);closeBtn.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)close();});
  menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu.hidden=true;document.body.classList.remove('menu-open');});});
})();
