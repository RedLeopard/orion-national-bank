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
  const source = ['index.html','chat.js','scenarios.js'].map(f=>read('orion-demo/'+f)).join('\n');
  assert.doesNotMatch(source,/<input|<textarea|<form|\bfetch\s*\(|XMLHttpRequest|WebSocket|localStorage|https?:\/\//i);
});
test('all local assets and routes resolve',()=>{
  for(const file of ['index.html','orion-demo/index.html']){
    for(const [,ref] of read(file).matchAll(/(?:href|src)="([^"]+)"/g)){
      if(/^(#|https:)/.test(ref))continue;
      assert.ok(fs.existsSync(require('node:path').resolve(root,require('node:path').dirname(file),ref.split('#')[0])),ref);
    }
  }
});
