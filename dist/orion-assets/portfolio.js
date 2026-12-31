const menu = document.querySelector('.et-menu-toggle');
const nav = document.querySelector('#nav');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', () => showMenu(false));
function closeOutside(event) {
  if (!nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
}
document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width: 800px)').addEventListener('change', () => showMenu(false));

const buttons = document.querySelectorAll('[data-case]');
buttons.forEach(button => button.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const item = paths[button.dataset.case];
  for(const field of ['rule','queue','reason','next']) document.getElementById(field).textContent = item[field];
  document.querySelector('#ask').textContent='“'+ item.ask +'”';
  document.querySelector('#summary').textContent=handoff(item);
}));
