const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function showMenu(open) {
  nav.classList.toggle('show',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click',()=>showMenu(!nav.classList.contains('show')));
nav.addEventListener('click',()=>showMenu(false));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('show')) { showMenu(false);menu.focus(); }
});
const buttons = document.querySelectorAll('[data-case]');
buttons.forEach(button => button.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const item = paths[button.dataset.case];
  for(const field of ['rule','queue','reason','next']) document.getElementById(field).textContent = item[field];
  document.querySelector('#ask').textContent='“'+ item.ask +'”';
  document.querySelector('#summary').textContent=handoff(item);
}));
