'use strict';
async function toggleAmbient(){
  const {enabled=true,privacyAccepted=false}=await chrome.storage.local.get(['enabled','privacyAccepted']);
  // Keyboard shortcuts must not bypass the in-product disclosure and consent.
  if(privacyAccepted!==true)return;
  await chrome.storage.local.set({enabled:!enabled});
}
let pending=Promise.resolve();
chrome.commands.onCommand.addListener(command=>{
  if(command!=='toggle-ambient')return;
  // Each key press must read the value saved by the preceding one.
  pending=pending.then(toggleAmbient).catch(error=>console.warn('[BiliGlow] Shortcut failed:',error));
  return pending;
});
