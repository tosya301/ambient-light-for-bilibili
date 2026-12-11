const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=name=>fs.readFileSync(__dirname+'/../extension/'+name,'utf8');
const settle=()=>new Promise(setImmediate);

function harness({popup=false,read=false}={}){
  const saved={privacyAccepted:true,enabled:true,strength:102},listeners=new Set(),controls=new Map();
  const faults={write:false,remove:false,read};
  const notify=changes=>listeners.forEach(listener=>listener(changes,'local'));
  const local={
    async get(){if(faults.read)throw Error('read');return {...saved};},
    async set(patch){
      if(faults.write)throw Error('write');
      Object.assign(saved,patch);
      notify(Object.fromEntries(Object.entries(patch).map(([key,newValue])=>[key,{newValue}])));
    },
    async remove(key){
      if(faults.remove)throw Error('remove');
      assert.equal(key,'privacyAccepted');
      delete saved[key];notify({privacyAccepted:{oldValue:true}});
    }
  };
  function el(selector){
    if(!controls.has(selector))controls.set(selector,{dataset:{},events:{},getAttribute(){return 'false';},
      focus(){root.activeElement=this;},addEventListener(type,fn){this.events[type]=fn;},click(){this.events.click();}});
    return controls.get(selector);
  }
  const toggle=el('#enabled');
  Object.assign(toggle,{type:'checkbox',dataset:{setting:'enabled'}});
  const slider=el('#strength');
  Object.assign(slider,{type:'range',dataset:{setting:'strength',unit:'%'},style:{setProperty(){}}});
  const root={querySelector:el,querySelectorAll:s=>s==='[data-setting]'?[toggle,slider]:[]};
  const storage={local,onChanged:{addListener:f=>listeners.add(f),removeListener:f=>listeners.delete(f)}};
  let poll,queries=0;
  function load(){
    const ctx=vm.createContext({setTimeout,clearTimeout,setInterval(fn){poll=fn;},window:{addEventListener(){}},
      document:{querySelector:()=>({attachShadow:()=>root})},chrome:{storage,tabs:{
        async query(){queries++;return [{id:1}];},async sendMessage(){return {text:'播放中'};}
      }}});
    vm.runInContext(source('shared.js'),ctx);return ctx;
  }
  const ctx=load();
  if(popup)vm.runInContext(source('popup.js'),ctx);
  const panel=popup?null:ctx.BiliGlow.mountPanel(root,{closable:true});
  return {el,root,panel,toggle,local,saved,load,faults,api:ctx.BiliGlow,poll,queries:()=>queries,
    status:()=>el('[data-status]').textContent,revoke:()=>el('[data-privacy-revoke]').click()};
}

test('initial panel focus follows loaded consent, without taking focus back from the page',async()=>{
  const h=harness(),moved=harness();
  h.panel.focus();moved.panel.focus();moved.root.activeElement=null;
  await settle();
  assert.equal(h.root.activeElement,h.toggle);
  assert.equal(moved.root.activeElement,null);
});

test('a failed toggle rolls back and stays visibly unsaved across popup polling until retried',async()=>{
  const h=harness({popup:true});await settle();
  h.faults.write=true;
  h.toggle.checked=false;h.toggle.events.input();await settle();await h.poll();
  assert.equal(h.toggle.checked,true);
  assert.match(h.status(),/保存失败/);
  h.faults.write=false;h.el('[data-retry]').click();await settle();
  assert.equal(h.saved.enabled,false);assert.equal(h.toggle.checked,false);
  assert.doesNotMatch(h.status(),/失败/);
});

test('quota failure can revoke by removing only the consent key, including in another context',async()=>{
  const h=harness();await settle();
  const other=h.load().BiliGlow;
  let stopped=false;
  other.storage.subscribe(()=>{},{onRevoke(){stopped=true;}});
  h.faults.write=true;h.revoke();await settle();
  assert.equal(stopped,true);
  assert.equal((await other.storage.get()).privacyAccepted,false);
  assert.equal(h.saved.strength,102);assert.doesNotMatch(h.status(),/失败/);
});

test('failed revoke blocks local processing through unrelated changes and can be retried',async()=>{
  const h=harness({popup:true});await settle();
  let active=true;
  h.api.storage.subscribe(next=>{active=h.api.isActive(next);},{onRevoke(){active=false;}});
  h.faults.write=h.faults.remove=true;h.revoke();assert.equal(active,false);
  await settle();const before=h.queries();
  h.faults.write=false;await h.local.set({strength:99});await settle();await h.poll();
  assert.equal(h.saved.privacyAccepted,true);
  assert.equal(active,false);assert.equal(h.queries(),before);
  assert.match(h.status(),/撤回失败/);
  h.el('[data-retry]').click();await settle();
  assert.equal((await h.api.storage.get()).privacyAccepted,false);
  assert.doesNotMatch(h.status(),/失败/);
  await h.local.set({privacyAccepted:true});await settle();
  assert.equal(active,true);assert.equal(h.el('.panel').dataset.consent,'true');
});

test('revocation from another tab resolves a failed local revoke',async()=>{
  const h=harness();await settle();
  h.faults.write=h.faults.remove=true;h.revoke();await settle();
  assert.match(h.status(),/撤回失败/);
  h.faults.write=false;await h.local.set({privacyAccepted:false});await settle();
  assert.doesNotMatch(h.status(),/失败/);
  assert.equal(h.el('[data-privacy-accept]').disabled,false);
});

test('a pending slider cannot make revocation exceed quota or erase other preferences',async()=>{
  const h=harness();await settle();
  const slider=h.el('#strength');slider.value='84';slider.events.input();
  h.faults.write=true;h.revoke();await settle();
  assert.equal((await h.api.storage.get()).privacyAccepted,false);
  assert.equal(h.saved.strength,102);
  assert.doesNotMatch(h.status(),/撤回失败/);
});

test('generic retry can never replay an old consent grant after another tab revokes',async()=>{
  const h=harness();await settle();
  await h.local.set({privacyAccepted:false});await settle();
  h.faults.write=true;h.el('[data-privacy-accept]').click();await settle();
  assert.match(h.status(),/失败/);
  h.faults.write=false;
  await h.local.set({privacyAccepted:true,enabled:false});await settle();
  await h.local.set({privacyAccepted:false});await settle();
  assert.equal(h.el('[data-retry]').hidden,true);
  h.el('[data-retry]').click();await settle();
  assert.equal(h.saved.privacyAccepted,false);assert.equal(h.saved.enabled,false);
});

test('failed initial read offers a retry without enabling consent',async()=>{
  const h=harness({read:true});await settle();
  assert.match(h.status(),/读取失败/);
  assert.equal(h.el('[data-privacy-accept]').disabled,true);
  h.faults.read=false;h.el('[data-retry]').click();await settle();
  assert.equal(h.el('.panel').dataset.consent,'true');
  assert.equal(h.el('[data-retry]').hidden,true);
});
