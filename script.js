(() => {
  function init() {
    document.documentElement.classList.add('js');
    const button=document.getElementById('hamburger');
    const menu=document.getElementById('nav-links');
    const groups=[...document.querySelectorAll('.nav-group')];
    const closeMenu=()=>{if(!button||!menu)return;menu.classList.remove('is-open');button.setAttribute('aria-expanded','false');groups.forEach(group=>group.open=false);};
    if(button&&menu){
      button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';menu.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));if(!open)groups.forEach(group=>group.open=false);});
      menu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
    }
    groups.forEach(group=>group.addEventListener('toggle',()=>{if(group.open)groups.forEach(other=>{if(other!==group)other.open=false;});}));
    document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const opened=groups.find(group=>group.open);if(opened){opened.open=false;opened.querySelector('summary')?.focus();}else if(button?.getAttribute('aria-expanded')==='true'){closeMenu();button.focus();}});
    document.addEventListener('click',event=>{if(!event.target.closest('.site-navigation'))groups.forEach(group=>group.open=false);});
    const file=location.pathname.split('/').pop()||'index.html';
    document.querySelectorAll('.site-navigation a').forEach(link=>{if(link.getAttribute('href')===file)link.setAttribute('aria-current','page');});
    document.querySelectorAll('[data-current-year]').forEach(node=>node.textContent=String(new Date().getFullYear()));
    const media=window.matchMedia('(min-width:761px)');media.addEventListener('change',closeMenu);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
