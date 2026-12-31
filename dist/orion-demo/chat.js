const get = id => document.getElementById(id);
const log = document.querySelector('.thread');
const choices = get('options');
function say(who, text) {
  const row = document.createElement('div');
  if(who === 'You') row.className = 'customer';
  const name = document.createElement('strong');
  name.textContent = who;
  const message = document.createElement('p');
  message.textContent = text;
  row.append(name, message);
  log.append(row);
}
function offer(options, focus = true) {
  choices.replaceChildren();
  for (const [label, action] of options) {
    const button = document.createElement('button');
    button.textContent = label;
    button.addEventListener('click',action);
    choices.append(button);
  }
  if (focus) choices.firstElementChild.focus({preventScroll:true});
  log.scrollTop = log.scrollHeight;
}
function start(focus) {
  get('transfer').hidden = true;
  get('stage').textContent = 'Your demo card';
  get('title').textContent = 'Orion Platinum';
  get('description').textContent = 'Card ending 0427 · Fictional account';
  get('context').textContent = get('step').textContent = '';
  log.replaceChildren();
  say('Orion assistant','Welcome to Orion. How can I help with your card today?');
  offer(Object.values(paths).map(item=>[item.label,()=>begin(item)]),focus);
}
function begin(item) {
  say('You',item.ask);
  get('stage').textContent='Example activity';
  get('title').textContent='Card ending 0427';
  get('description').textContent=item.detail;
  say('Orion assistant',item.clarify);
  offer([[item.response,()=>confirmIssue(item)],['Choose another issue',()=>start(true)]]);
}
function confirmIssue(item) {
  say('You',item.response);
  say('Orion assistant','I can share your summary with the '+item.queue+' team. Would you like to speak with a specialist?');
  offer([['Chat with a representative',()=>transfer(item)],['End chat',()=>finish(false)]]);
}
function transfer(item) {
  say('You','Please connect me to a representative.');
  get('stage').textContent='Specialist view · Simulated';
  get('title').textContent=item.queue;
  get('transfer').hidden=false;
  get('context').textContent=handoff(item);
  get('step').textContent=item.next;
  say('Simulated handoff',item.queue+' received your summary. Identity verification is still required.');
  say('Taylor · '+item.queue,item.reply);
  offer([['View handoff summary',()=>{get('stage').scrollIntoView({block:'center'}); get('title').tabIndex=-1;get('title').focus({preventScroll:true})}],['End chat',()=>finish(true)]]);
}
function finish(shared) {
  say('Simulation complete',shared?'The specialist received the reason for contact. No account action was taken.':'The conversation ended before transfer. No summary was shared.');
  offer([['Try another scenario',()=>start(true)]]);
}
get('reset').addEventListener('click',()=>start(true));
start(false);
