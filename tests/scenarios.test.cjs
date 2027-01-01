const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = __dirname + '/../dist/';
const read = path => fs.readFileSync(root+path,'utf8');
const {paths,handoff} = vm.runInNewContext(read('orion-demo/scenarios.js')+'\n;({paths,handoff})');
const page=read('index.html');
for(const [id,queue] of Object.entries({fraud:'Fraud review',duplicate:'Card disputes',lost:'Lost card support'})){
  test(id+' keeps the issue and leaves identity unverified',()=>{
    assert.ok(page.includes('data-case="'+id+'"'));
    const item = paths[id];
    assert.equal(item.queue,queue);
    assert.ok(handoff(item).includes(item.summary));
    assert.match(handoff(item),/Identity unverified · No action taken$/);
    assert.doesNotMatch(JSON.stringify(item),/\d{8,}/);
  });
}
test('demo has no data capture or network integration',()=>{
  const source = ['index.html','chat.js','scenarios.js','../orion-assets/portfolio.js'].map(f=>read('orion-demo/'+f)).join('\n');
  // Only these user-initiated profile and portfolio links may leave the demo.
  const withoutLinks = source.replace(/<a\b[^>]*\bhref="(https?:[^"]+)"[^>]*>/gi, (_, url) => {
    assert.ok(['https://hireedwardthornton.click/', 'https://hireedwardthornton.click/#projects',
      'https://github.com/RedLeopard', 'https://www.linkedin.com/in/edwardtthornton/'].includes(url), url);
    return '';
  });
  assert.doesNotMatch(withoutLinks,/<input|<textarea|<form|\bfetch\s*\(|XMLHttpRequest|WebSocket|localStorage|https?:\/\//i);
});
test('all local assets and routes resolve',()=>{
  for(const file of ['index.html','orion-demo/index.html']){
    for(const [,ref] of read(file).matchAll(/(?:href|src)="([^"]+)"/g)){
      if(/^(#|https:)/.test(ref))continue;
      assert.ok(fs.existsSync(require('node:path').resolve(root,require('node:path').dirname(file),ref.split('#')[0])),ref);
    }
  }
});

test('both pages provide a visible portfolio Home link and matching section links',()=>{
  for(const file of ['index.html','orion-demo/index.html']){
    const header = read(file).match(/<header[^>]*>([\s\S]*?)<\/header>/)[1];
    assert.ok(header.includes('class="et-home" href="https://hireedwardthornton.click/"'));
    assert.ok(header.indexOf('class="et-home"') < header.indexOf('<nav'));
    assert.ok(header.includes('href="https://hireedwardthornton.click/#projects"'));
    const prefix = file === 'index.html' ? '' : '../index.html';
    for(const section of ['architecture','decisions','build-log']){
      assert.ok(header.includes('href="'+prefix+'#'+section+'"'));
      assert.ok(page.includes('id="'+section+'"'));
    }
  }
});

test('architecture stays left-to-right and roadmap is removed',()=>{
  const css=read('orion-assets/portfolio.css');
  assert.match(page,/<div class="arch-scroll"[^>]+tabindex="0">\s*<div class="target-arch"/);
  assert.match(css,/\.case-study \.arch-scroll\{[^}]*overflow-x:auto/);
  assert.match(css,/\.case-study \.target-arch\{[^}]*min-width:920px/);
  assert.doesNotMatch(css,/\.case-study \.target-arch\{[^}]*grid-template-columns:1fr\s*[;}]/);
  assert.doesNotMatch(css,/\.case-study \.arch-arrow\{[^}]*rotate\(/);
  for(const file of ['index.html','orion-demo/index.html']) {
    assert.doesNotMatch(read(file),/id="roadmap"|href="[^"]*#roadmap"/i);
  }
});
