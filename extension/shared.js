/* Shared by the isolated content script, popup and local demo. No remote code. */
(() => {
  'use strict';
  // The unpacked demo has no extension runtime. Both real panels and the
  // playback marker always follow the manifest of the loaded package.
  const version=globalThis.chrome?.runtime?.getManifest?.()?.version||'0.5.11';
  const preferences = Object.freeze({enabled:true, hideLauncher:false, glassControls:false, clearBackground:false, roundedCorners:false, frameShadow:0, strength:80, spread:100, blur:72, saturation:130, smoothing:65, fps:24, dark:true, removeHorizontalBars:false, removeVerticalBars:false, detectColoredBars:false, fillRemovedBars:false});
  const defaults = Object.freeze({privacyAccepted:false,...preferences});
  const ranges = Object.freeze({strength:[0,150], spread:[30,400], blur:[20,140], saturation:[50,200], smoothing:[0,95], fps:[8,30], frameShadow:[0,100]});
  const presets = Object.freeze({
    soft: {strength:55,spread:75,blur:85,saturation:110,smoothing:80,fps:15},
    cinema: {strength:80,spread:100,blur:72,saturation:130,smoothing:65,fps:24},
    vivid: {strength:100,spread:310,blur:60,saturation:160,smoothing:45,fps:30}
  });
  function sanitize(values={}) {
    const out = {...defaults};
    for (const key of Object.keys(defaults)) {
      if (typeof defaults[key] === 'boolean') { if (typeof values[key] === 'boolean') out[key]=values[key]; }
      else if (Number.isFinite(values[key])) out[key]=Math.round(Math.min(ranges[key][1],Math.max(ranges[key][0],values[key])));
    }
    return out;
  }
  const isActive=settings=>settings.privacyAccepted===true&&settings.enabled===true;
  function contentRect(rect, vw, vh, fit='contain') {
    if (!vw || !vh || fit==='fill' || fit==='cover') return {...rect};
    const scale=Math.min(rect.width/vw,rect.height/vh);
    const width=vw*scale,height=vh*scale;
    return {left:rect.left+(rect.width-width)/2,top:rect.top+(rect.height-height)/2,width,height};
  }
  function blendAlpha(dt, smoothing) { return smoothing===0 ? 1 : 1-Math.exp(-Math.max(0,dt)/(40+smoothing*7)); }
  function glowGeometry(rect,viewport,settings,mode='normal') {
    const immersive=mode!=='normal';
    const blur=immersive?Math.max(100,settings.blur*1.4):settings.blur;
    const x=immersive?Math.max(240,(viewport.width-rect.width)/2+130):100;
    const y=immersive?Math.max(180,Math.min(300,viewport.height*.23)):100;
    // 30–100% remains a local halo. 100–400% progressively fills the viewport.
    // Each edge has its own target: a left-aligned video needs much more light
    // on the recommendation side. Overscan prevents blur fading to the page's
    // dark base at the viewport edges, without allocating a huge 4x surface.
    const bleed=Math.ceil(blur*3)+2;
    const local=Math.min(settings.spread/100,1);
    const fill=Math.max(0,Math.min(1,(settings.spread-100)/300));
    const expand=(base,distance)=>base*local+(Math.max(base,distance)-base)*fill;
    const left=rect.left-expand(x,rect.left+bleed);
    const top=rect.top-expand(y,rect.top+bleed);
    const right=rect.left+rect.width+expand(x,viewport.width-rect.left-rect.width+bleed);
    const bottom=rect.top+rect.height+expand(y,viewport.height-rect.top-rect.height+bleed);
    return {left,top,width:right-left,height:bottom-top,blur};
  }
  function clearBackgroundPlan(sourceWidth,sourceHeight,viewport,dpr=1) {
    if(![sourceWidth,sourceHeight,viewport?.width,viewport?.height].every(value=>Number.isFinite(value)&&value>0))return null;
    // Crop only the background copy to cover the viewport. Keep both its CSS
    // filter surface and bitmap bounded, even for extreme source aspect ratios.
    const scale=Math.max(viewport.width/sourceWidth,viewport.height/sourceHeight);
    const sw=viewport.width/scale,sh=viewport.height/scale;
    const density=Number.isFinite(dpr)&&dpr>0?Math.min(2,dpr):1;
    const sampleScale=Math.min(1,scale*density,1920/Math.max(sw,sh));
    return {left:0,top:0,width:viewport.width,height:viewport.height,blur:0,
      sx:(sourceWidth-sw)/2,sy:(sourceHeight-sh)/2,sw,sh,
      pixelWidth:Math.max(1,Math.floor(sw*sampleScale)),pixelHeight:Math.max(1,Math.floor(sh*sampleScale))};
  }
  const listeners=new Set(),revocations=new Set();
  let memory={...defaults},revokePending=false;
  const storage = {
    get revokePending(){return revokePending;},
    async get() { if (globalThis.chrome?.storage?.local) return sanitize(await chrome.storage.local.get(Object.keys(defaults))); return {...memory}; },
    async set(patch) {
      const clean=sanitize(patch), selected={};
      for(const key of Object.keys(patch)) if(key in defaults) selected[key]=clean[key];
      // Revocation is fail-closed in this context before an asynchronous storage write.
      const revoke=selected.privacyAccepted===false;
      if(revoke){revokePending=true;revocations.forEach(fn=>fn());}
      const local=globalThis.chrome?.storage?.local;
      if(local){
        try{await local.set(selected);}
        catch(error){
          // A full store may reject even a small write. A missing consent key
          // also means "not granted", and removing it preserves all preferences.
          if(!revoke||!local.remove||Object.keys(selected).length!==1)throw error;
          await local.remove('privacyAccepted');
        }
        if(revoke)revokePending=false;
      }else{
        memory={...memory,...selected};revokePending=false;
        listeners.forEach(fn=>fn({...memory}));
      }
    },
    subscribe(fn,{onRevoke=()=>{}}={}) {
      let revision=0;
      const revoke=()=>{revision++;onRevoke();};
      revocations.add(revoke);
      if(globalThis.chrome?.storage?.onChanged) {
        const handler=(changes,area)=>{
          if(area!=='local'||!Object.keys(changes).some(k=>k in defaults))return;
          // Other tabs stop now, without waiting for another storage read or video tick.
          if('privacyAccepted' in changes){
            if(changes.privacyAccepted.newValue!==true){revokePending=false;revoke();}
            else if(changes.privacyAccepted.oldValue!==true)revokePending=false;
          }
          const currentRevision=++revision;
          storage.get().then(settings=>{
            // An unrelated setting must not resume this page after a failed revoke.
            if(currentRevision===revision&&!revokePending)fn(settings);
          }).catch(()=>{});
        };
        chrome.storage.onChanged.addListener(handler);
        return()=>{revision++;revocations.delete(revoke);chrome.storage.onChanged.removeListener(handler);};
      }
      listeners.add(fn);return()=>{revocations.delete(revoke);listeners.delete(fn);};
    }
  };
  const privacyURL=globalThis.chrome?.runtime?.getManifest?.()?.browser_specific_settings?.gecko
    ?chrome.runtime.getURL('privacy.html'):'https://tosya301.github.io/ambient-light-for-bilibili/';
  // Lossless copy of icons/128.png for shadow roots; no public asset URL is needed.
  const mark='<img class="brand-mark" src="data:image/webp;base64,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" alt="" aria-hidden="true" width="48" height="48">';
  const glyph=(paths)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const icons={
    light:glyph('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'),
    frame:glyph('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 9h3M7 9v3m10 3h-3m3 0v-3"/>'),
    sliders:glyph('<path d="M4 7h3m6 0h7M4 17h9m6 0h1"/><circle cx="10" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>'),
    leaf:glyph('<path d="M19 4C9 3 3 7 5 14s12 5 14-10Z"/><path d="m4 21 10-12"/>'),
    cinema:glyph('<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8m-4-3v3m-1-10 4 3-4 3Z"/>'),
    vivid:glyph('<path d="m12 2 2.8 6.8L22 12l-7.2 3.2L12 22l-2.8-6.8L2 12l7.2-3.2Z"/>'),
    close:glyph('<path d="m6 6 12 12M6 18 18 6"/>'),
    reset:glyph('<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>')
  };
  // Bilibili-inspired controls on the original blue-gray ambient palette.
  const css=`
    :host{all:initial;color-scheme:dark;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;color:#e7edf8;font-size:13px;line-height:1.5}
    *{box-sizing:border-box}button,input,select{font:inherit}button{cursor:pointer}button,input,select{-webkit-tap-highlight-color:transparent}button:focus-visible,input:focus-visible,select:focus-visible,[role=tabpanel]:focus-visible{outline:2px solid #48c9f5;outline-offset:3px}[hidden]{display:none!important}
    svg{width:18px;height:18px;display:block;flex-shrink:0}button{transition:background .16s,color .16s,border-color .16s}p,h2{margin:0}.brand-mark{display:block;object-fit:cover;flex-shrink:0;border-radius:10px}
    .panel{--base:#171d2a;--surface:#202838;--ink:#e7edf8;--muted:#98a6bd;--accent:#00aeec;--accent-light:#72d8ff;--line:#ffffff12;width:400px;max-width:100vw;height:600px;padding:20px 22px 14px;display:flex;flex-direction:column;background:linear-gradient(150deg,#202737 0%,#171d2a 52%,#141a26 100%);color:var(--ink);overflow:hidden}
    .panel[data-floating=true]{max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);border:1px solid #ffffff18;border-radius:16px;box-shadow:0 16px 50px #05081170}
    .head{display:flex;align-items:center;gap:11px;flex-shrink:0;min-height:44px}.logo{display:block;flex-shrink:0}.logo .brand-mark{width:44px;height:44px;border-radius:11px}.brand{flex:1;min-width:0}.brand strong{font-size:19px;font-weight:650;line-height:1.25;letter-spacing:-.3px}.brand small{display:block;color:var(--muted);font-size:11px;letter-spacing:.6px;margin-top:2px}.brand small b{font-weight:550;color:var(--accent-light)}.version{font-size:10px;color:#8896ae;font-variant-numeric:tabular-nums;align-self:flex-start;margin-top:4px}.close{width:26px;height:26px;display:grid;place-items:center;padding:0;border:0;background:transparent;color:var(--muted);border-radius:6px}.close:hover{background:#ffffff0d;color:#fff}
    .row{display:flex;align-items:center;justify-content:space-between;gap:12px}.enable{margin:16px 0 6px;padding:9px 12px;border:1px solid var(--line);border-radius:8px;background:#ffffff03;flex-shrink:0}.enable label{display:flex;align-items:center;gap:9px;font-size:12px;font-weight:500}.enabled-state{font-size:10px;color:var(--accent-light);font-weight:400}.panel[data-enabled=false] .enabled-state{color:var(--muted)}.sub{display:block;font-size:11px;color:var(--muted);font-weight:400;line-height:1.6;margin-top:4px}
    .toggle{appearance:none;width:32px;height:18px;border:0;border-radius:20px;background:#485367;position:relative;cursor:pointer;margin:0;flex-shrink:0;transition:background .15s}.toggle:after{content:"";position:absolute;width:14px;height:14px;top:2px;left:2px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0002;transition:transform .15s}.toggle:checked{background:var(--accent)}.toggle:checked:after{transform:translateX(14px)}
    .tabs{display:flex;gap:26px;min-height:41px;border-bottom:1px solid var(--line);flex-shrink:0}.tab{position:relative;display:flex;gap:6px;align-items:center;justify-content:center;border:0;padding:9px 3px 11px;background:transparent;color:var(--muted);font-size:13px}.tab svg{width:14px;height:14px}.tab:hover{color:var(--accent-light)}.tab[aria-selected=true]{color:var(--accent-light);font-weight:600}.tab[aria-selected=true]:after{content:"";position:absolute;width:22px;height:3px;border-radius:3px;background:var(--accent);bottom:-1px;left:calc(50% - 11px)}
    .pages{flex:1;min-height:0;overflow:auto;margin:0 -5px;padding:13px 5px 7px;scrollbar-width:thin;scrollbar-color:#435169 transparent;overscroll-behavior:contain}.pages::-webkit-scrollbar{width:4px}.pages::-webkit-scrollbar-thumb{background:#435169;border-radius:8px}.section-title{font-size:13px;font-weight:550;line-height:1.5}.eyebrow{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px}.preset-name{font-size:10px;color:var(--muted)}
    .effect-preview{position:relative;height:110px;overflow:hidden;isolation:isolate;border:1px solid #ffffff08;border-radius:9px;background:#0c1220;margin-bottom:10px}.preview-tag{position:absolute;left:10px;top:8px;font-size:9px;line-height:1.5;letter-spacing:.5px;color:#bac6dc;text-shadow:0 1px 4px #0008}.preview-glow{position:absolute;left:50%;top:56%;width:144px;height:81px;transform:translate(-50%,-50%) scale(var(--preview-scale,1.4));opacity:var(--preview-opacity,.8);filter:blur(var(--preview-blur,12px)) saturate(var(--preview-saturation,1.3)) brightness(var(--preview-brightness,1));transition:transform var(--preview-transition,400ms),filter var(--preview-transition,400ms),opacity var(--preview-transition,400ms);pointer-events:none}.preview-screen{position:absolute;left:50%;top:56%;width:144px;height:81px;transform:translate(-50%,-50%);border-radius:5px;overflow:hidden;box-shadow:0 0 0 1px #ffffff0d}.preview-video{width:100%;height:100%;display:block}.effect-preview[data-enabled=false] .preview-glow{opacity:0!important;transition:none}
    .effect-preview[data-background=clear] .preview-glow{inset:0;width:100%;height:100%;object-fit:cover;transform:none}
    .presets{display:flex;gap:8px;margin:0 0 10px}.presets button{flex:1;display:flex;gap:7px;align-items:center;justify-content:center;padding:7px 0;border:1px solid #ffffff18;border-radius:7px;background:#ffffff04;color:#acb9ce;font-size:12px}.presets button svg{width:15px;height:15px}.presets button:hover{background:#ffffff0a;color:#e7edf8}.presets button[aria-pressed=true]{background:#00aeec16;color:var(--accent-light);border-color:#00aeec8c}
    .setting{margin-bottom:8px}.setting:last-child{margin-bottom:0}.setting label{font-size:12px;color:#c7d1e2}.setting output{font-size:11px;color:var(--accent-light);font-weight:550;font-variant-numeric:tabular-nums}.setting .sub{font-size:9px;margin-top:0;color:#8999b1}.range-wrap{display:flex;align-items:center;height:19px;margin-top:5px}input[type=range]{appearance:none;display:block;width:100%;height:3px;border:0;border-radius:4px;margin:0;background:linear-gradient(to right,var(--accent) 0 var(--fill,50%),#3a4559 var(--fill,50%) 100%);cursor:pointer}input[type=range]::-webkit-slider-thumb{appearance:none;width:12px;height:12px;background:#d0f1ff;border:2px solid var(--accent);border-radius:50%;box-shadow:0 1px 5px #00192666}input[type=range]::-moz-range-thumb{width:8px;height:8px;background:#d0f1ff;border:2px solid var(--accent);border-radius:50%}
    .option-list{border:1px solid var(--line);border-radius:9px;padding:0 13px;background:#ffffff02;margin-top:17px}.option{min-height:58px;padding:8px 0;border-bottom:1px solid var(--line)}.option:last-child{border-bottom:0}.option label{font-size:12px}.option .sub{font-size:10px;margin-top:3px}.note{margin-top:14px;color:#a2b4ce;font-size:11px;line-height:1.7;background:#00aeec09;border:1px solid #00aeec16;border-radius:7px;padding:10px 12px}.note:empty{display:none}select{max-width:180px;background:#222b3c;border:1px solid #ffffff20;color:var(--ink);border-radius:6px;padding:7px 9px;font-size:11px}.advanced-setting{border-bottom:1px solid var(--line);padding-bottom:15px;margin-bottom:18px}.advanced-setting .setting{margin-top:18px;margin-bottom:16px}.quality{margin:0 0 21px}.dark{padding-top:17px;border-top:1px solid var(--line)}.launcher-settings{margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}.launcher-settings .row{margin-top:11px}.launcher-settings label{font-size:12px}.launcher-settings .sub{font-size:10px;line-height:1.7}.more-intro{margin-bottom:3px}
    .frame-settings{padding-bottom:18px;margin-bottom:18px;border-bottom:1px solid var(--line)}.frame-settings .option{margin-bottom:12px;border:0}.frame-settings .sub{font-size:10px}.frame-settings .setting{margin-bottom:7px}
    .footer{flex-shrink:0;border-top:1px solid var(--line);padding-top:10px}.status{font-size:10px;color:#96a6c0;display:flex;align-items:flex-start;gap:6px;min-height:15px;word-break:break-word}.dot{width:5px;height:5px;border-radius:50%;background:var(--accent);flex-shrink:0;margin-top:5px}.status[data-error=true]{color:#efb196}.status[data-error=true] .dot{background:#efb196}.retry{margin-left:auto;padding:0 4px;background:none;border:0;color:#8bdcff;white-space:nowrap;text-decoration:underline}.foot{display:flex;justify-content:space-between;align-items:center;margin-top:5px;font-size:9px;color:#8393ad}.reset{display:flex;gap:4px;align-items:center;border:0;background:transparent;color:#96a6c0;padding:2px 0;font-size:9px}.reset svg{width:11px;height:11px}.reset:hover{color:var(--accent-light)}kbd{font:inherit;letter-spacing:.4px}
    .launcher{pointer-events:auto;display:grid;place-items:center;width:48px;height:48px;padding:0;border:1px solid #ffffff26;border-radius:50%;background:#1b2232ed;color:#cfdfef;box-shadow:0 4px 18px #0004;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.launcher .brand-mark{width:32px;height:32px;border-radius:50%;pointer-events:none;-webkit-user-drag:none}.launcher:hover,.launcher[aria-expanded=true]{background:#293449;border-color:#00aeec65}.launcher[data-dragging]{cursor:grabbing}.launcher:focus-visible{outline:2px solid #48c9f5;outline-offset:3px}
    @media(max-height:450px){.panel[data-floating=true]{padding:12px 14px}.panel[data-floating=true] .enable{margin:8px 0 3px;padding:6px 10px}.panel[data-floating=true] .head{min-height:34px}.panel[data-floating=true] .logo .brand-mark{width:32px;height:32px}.panel[data-floating=true] .brand strong{font-size:16px}.panel[data-floating=true] .brand small{font-size:9px;margin:0}.panel[data-floating=true] .tabs{min-height:35px}.panel[data-floating=true] .tab{padding:7px 3px}.panel[data-floating=true] .footer{padding-top:6px}.panel[data-floating=true] .foot{margin-top:2px}}
    a{color:var(--accent-light);text-underline-offset:3px}a:focus-visible{outline:2px solid #48c9f5;outline-offset:3px}
    .privacy-gate{flex:1;min-height:0;overflow:auto;margin:16px -5px 8px;padding:0 5px;scrollbar-width:thin}.privacy-gate h2{font-size:17px;margin:4px 0 12px}.privacy-gate p,.privacy-details p{font-size:12px;line-height:1.8;color:#b7c6dc;margin:10px 0}.privacy-gate strong{color:var(--ink);font-weight:550}.privacy-gate .privacy-choice{font-size:11px;color:var(--muted)}.privacy-accept{display:block;width:100%;margin:17px 0 10px;padding:11px 10px;border:1px solid #45c9f8;border-radius:8px;background:#087eaa;color:#fff;font-weight:550}.privacy-accept:hover{background:#0793c7}.privacy-accept:disabled{opacity:.5;cursor:wait}.privacy-details{margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}.privacy-revoke{margin-top:8px;padding:8px 11px;border:1px solid #ffffff30;border-radius:7px;background:transparent;color:#c7d6ea;font-size:11px}.privacy-revoke:hover{background:#ffffff0a}.panel[data-consent=false]>.enable,.panel[data-consent=false]>.tabs,.panel[data-consent=false]>.pages,.panel[data-consent=false] .reset{display:none}.panel[data-consent=true]>.privacy-gate{display:none}
    @media(prefers-reduced-motion:reduce){*{transition:none!important}}
  `;
  function mountPanel(root,{closable=false,onClose=()=>{}}={}) {
    const range=(key,label,unit='%')=>`<div class="setting"><div class="row"><label for="${key}">${label}</label><output for="${key}" data-output="${key}"></output></div><div class="range-wrap"><input id="${key}" type="range" min="${ranges[key][0]}" max="${ranges[key][1]}" data-setting="${key}" data-unit="${unit}" ${key==='spread'?'aria-describedby="spread-hint"':''}></div>${key==='spread'?'<span class="sub" id="spread-hint">400% 时，光铺满整个窗口</span>':''}</div>`;
    const toggle=(key,label,description)=>`<div class="row option"><label for="${key}">${label}${description?`<span class="sub">${description}</span>`:''}</label><input class="toggle" type="checkbox" role="switch" id="${key}" data-setting="${key}"></div>`;
    const tabs=[['light','光效',icons.light],['picture','画面',icons.frame],['more','更多',icons.sliders]];
    root.innerHTML=`<style>${css}</style><section class="panel" data-floating="${closable}" aria-label="Ambient light for Bilibili 设置">
      <header class="head"><div class="logo">${mark}</div><div class="brand"><strong>Ambient light</strong><small>for <b>Bilibili</b></small></div><span class="version">${version}</span>${closable?`<button class="close" aria-label="关闭设置">${icons.close}</button>`:''}</header>
      <section class="privacy-gate" aria-labelledby="privacy-title" tabindex="-1"><h2 id="privacy-title">开启前，了解本地处理</h2><p>扩展会检查当前页面路径，并在你同意后读取 Bilibili 视频或直播播放器的<strong>视频画面、尺寸与播放状态</strong>，用于生成实时氛围光；全屏黑边保护和开启自动去边时，还会分析低分辨率画面中的边框。清晰全屏背景的采样最长边不超过 1920px。</p><p>视频画面、页面路径和播放器信息<strong>仅在本机内存中使用，不持久保存或上传</strong>。光效设置与本说明的同意状态保存在当前浏览器本机。</p><p>不读取账号、Cookie 或表单内容，无统计、遥测或向第三方传送数据。</p><p><a href="${privacyURL}" target="_blank" rel="noopener noreferrer">阅读隐私政策</a></p><button class="privacy-accept" data-privacy-accept disabled>同意上述本地处理并开启</button><p class="privacy-choice">不同意可以直接关闭设置，扩展不会采样视频或改变页面背景。之后可在「更多」撤回同意；再次开启需要重新确认。</p></section>
      <div class="row enable"><label for="enabled">氛围光<span class="enabled-state" data-enabled-state>已开启</span></label><input class="toggle" type="checkbox" role="switch" id="enabled" aria-label="氛围光" data-setting="enabled"></div>
      <div class="tabs" role="tablist" aria-label="设置分类">${tabs.map(([id,label,icon],i)=>`<button class="tab" role="tab" id="tab-${id}" aria-controls="page-${id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-tab="${id}">${icon}${label}</button>`).join('')}</div>
      <div class="pages">
        <section id="page-light" role="tabpanel" aria-labelledby="tab-light" tabindex="0"><div class="effect-preview" role="img" aria-label="氛围光效果预览"><canvas class="preview-glow" width="256" height="144" aria-hidden="true"></canvas><div class="preview-screen"><canvas class="preview-video" width="256" height="144" aria-hidden="true"></canvas></div><span class="preview-tag">效果预览</span></div><div class="eyebrow"><h2 class="section-title">光效预设</h2><span class="preset-name" data-preset-name></span></div><div class="presets" aria-label="光效预设"><button data-preset="soft">${icons.leaf}柔和</button><button data-preset="cinema">${icons.cinema}影院</button><button data-preset="vivid">${icons.vivid}绚彩</button></div>${range('strength','光线强度')}${range('spread','扩散范围')}${toggle('clearBackground','清晰全屏背景','普通模式下铺满窗口、无模糊；关闭后恢复原有光效')}${range('smoothing','过渡平滑')}</section>
        <section id="page-picture" role="tabpanel" aria-labelledby="tab-picture" tabindex="0" hidden><section class="frame-settings" aria-labelledby="frame-settings-title"><h2 id="frame-settings-title" class="section-title">播放器外观</h2>${toggle('roundedCorners','YouTube 同款圆角','普通、宽屏及直播网页模式使用 12px 圆角；系统全屏恢复直角')}${range('frameShadow','边框阴影')}<p class="sub">视频与直播通用，支持直播网页模式。0% 关闭阴影，系统全屏时自动隐藏。</p>${toggle('glassControls','玻璃控制栏','仅点播：半透明底色与轻度模糊，保留按钮清晰度')}</section><h2 class="section-title">宽屏去边</h2><p class="sub">自动识别视频边框，让画面与光自然相连。</p><div class="option-list">${toggle('removeHorizontalBars','去除上下黑边','仅在宽屏模式下自动检测')}${toggle('removeVerticalBars','去除左右黑边','适合带有两侧留白的视频')}${toggle('detectColoredBars','识别纯色边框','配合上方开启的去边方向')}${toggle('fillRemovedBars','去边后放大填充','保持比例，完整呈现有效画面')}</div><p class="note" data-bar-status role="status">进入宽屏并开启去边后自动检测</p></section>
        <section id="page-more" role="tabpanel" aria-labelledby="tab-more" tabindex="0" hidden><div class="more-intro"><h2 class="section-title">精细调整</h2><p class="sub">为光效找到适合你的质感。</p></div><div class="advanced-setting">${range('blur','柔化程度','px')}${range('saturation','色彩饱和度')}</div><div class="row quality"><label for="fps">光效帧率</label><select id="fps" data-setting="fps"><option value="8">8 fps · 最省电</option><option value="15">15 fps · 省电</option><option value="24">24 fps · 均衡</option><option value="30">30 fps · 流畅</option></select></div><div class="row dark"><label for="dark">深色页面背景<span class="sub">压暗网页底色，让氛围光更鲜明</span></label><input class="toggle" type="checkbox" role="switch" id="dark" data-setting="dark"></div><section class="launcher-settings" aria-labelledby="launcher-settings-title"><h2 id="launcher-settings-title" class="section-title">页面图标</h2><div class="row"><label for="hideLauncher">隐藏悬浮图标</label><input class="toggle" type="checkbox" role="switch" id="hideLauncher" data-setting="hideLauncher" aria-describedby="hide-launcher-hint"></div><p id="hide-launcher-hint" class="sub">隐藏后，可从浏览器工具栏的扩展图标进入设置，再关闭此选项恢复显示。</p></section><section class="privacy-details" aria-labelledby="privacy-details-title"><h2 id="privacy-details-title" class="section-title">隐私与本地处理</h2><p>视频画面、页面路径和播放器信息仅用于本机氛围光与可选去边，不持久保存或上传。仅光效设置和同意状态保存在本机；不读取账号、Cookie 或表单内容，无遥测。</p><p><a href="${privacyURL}" target="_blank" rel="noopener noreferrer">阅读隐私政策</a></p><button class="privacy-revoke" data-privacy-revoke>撤回同意并停止</button><p class="sub">立即停止视频处理并恢复页面，保留你的光效参数。</p></section></section>
      </div>
      <footer class="footer"><div class="status" role="status"><i class="dot"></i><span data-status>等待播放器</span><button type="button" class="retry" data-retry hidden>重试</button></div><div class="foot"><span>本地处理 · <kbd>Alt ⇧ A</kbd></span><button class="reset">${icons.reset}恢复默认</button></div></footer>
    </section>`;
    const panel=root.querySelector('.panel'),accept=root.querySelector('[data-privacy-accept]');
    const lightTab=root.querySelector('[data-tab=light]'),enabledState=root.querySelector('[data-enabled-state]');
    const status=root.querySelector('.status'),statusText=root.querySelector('[data-status]');
    const presetName=root.querySelector('[data-preset-name]'),presetButtons=root.querySelectorAll('[data-preset]');
    const controls=Array.from(root.querySelectorAll('[data-setting]'),el=>({
      el,key:el.dataset.setting,output:el.type==='range'?root.querySelector(`[data-output="${el.dataset.setting}"]`):null
    }));
    const preview=globalThis.BiliGlowPreview?.create(root.querySelector('.effect-preview'));
    function selectTab(id,focus=false){
      root.querySelectorAll('[data-tab]').forEach(el=>{const active=el.dataset.tab===id;el.setAttribute('aria-selected',String(active));el.tabIndex=active?0:-1;if(active&&focus)el.focus();});
      root.querySelectorAll('[role=tabpanel]').forEach(el=>{el.hidden=el.id!==`page-${id}`;});
      root.querySelector('.pages').scrollTop=0;
      preview?.setVisible(current.privacyAccepted&&id==='light');
    }
    root.querySelectorAll('[data-tab]').forEach(el=>{
      el.addEventListener('click',()=>selectTab(el.dataset.tab));
      el.addEventListener('keydown',event=>{
        const ids=tabs.map(([id])=>id),index=ids.indexOf(el.dataset.tab);
        const next=event.key==='ArrowRight'?(index+1)%ids.length:event.key==='ArrowLeft'?(index+ids.length-1)%ids.length:event.key==='Home'?0:event.key==='End'?ids.length-1:-1;
        if(next>=0){event.preventDefault();selectTab(ids[next],true);}
      });
    });
    let current={...defaults},writeTimer,revision=0,ready=false;
    const retry=root.querySelector('[data-retry]'),gate=root.querySelector('.privacy-gate');
    let latestStatus={text:'等待播放器',error:false},saved=current,failed=null,readFailed=false,writeRevision=0;
    // Keep persistence errors separate from the regularly refreshed player status.
    async function commit(patch){
      clearTimeout(writeTimer);
      const merged={...pending,...patch},attempt=++writeRevision;
      Object.keys(pending).forEach(k=>delete pending[k]);
      failed=null;
      const writing=storage.set(merged);
      if(merged.privacyAccepted===false){render({...current,privacyAccepted:false});gate.focus();}
      else setStatus(latestStatus.text,latestStatus.error);
      try{
        await writing;
        if(attempt!==writeRevision)return;
        // There may be no onChanged event if a retry wrote an unchanged value.
        if(merged.privacyAccepted===false)receive({...saved,privacyAccepted:false});
      }catch{
        if(attempt!==writeRevision)return;
        failed=merged;
        render({...saved,...pending,...(storage.revokePending?{privacyAccepted:false}:{})});
      }
    }
    function render(settings){
      const previous=revision?current:{};
      const moveFocus=settings.privacyAccepted&&root.activeElement===gate;
      current=settings;revision++;
      panel.dataset.enabled=String(isActive(settings));
      panel.dataset.consent=String(settings.privacyAccepted);
      accept.disabled=!ready||storage.revokePending;
      accept.hidden=root.querySelector('.privacy-choice').hidden=storage.revokePending;
      if(moveFocus)root.querySelector('#enabled').focus();
      setStatus(latestStatus.text,latestStatus.error);
      preview?.setVisible(settings.privacyAccepted&&lightTab.getAttribute('aria-selected')==='true');
      if(previous.enabled!==settings.enabled)enabledState.textContent=settings.enabled?'已开启':'已关闭';
      preview?.update({...settings,enabled:isActive(settings)});
      for(const {el,key,output} of controls){
        const value=settings[key];
        if(value===previous[key])continue;
        if(el.type==='checkbox')el.checked=value;else el.value=value;
        if(output){
          const [min,max]=ranges[key];
          el.style.setProperty('--fill',`${(value-min)/(max-min)*100}%`);
          output.textContent=value+el.dataset.unit;
        }
      }
      let name='自定义';
      for(const el of presetButtons){
        const selected=Object.entries(presets[el.dataset.preset]).every(([k,v])=>settings[k]===v);
        el.setAttribute('aria-pressed',String(selected));
        if(selected)name='预设 · '+el.textContent.trim();
      }
      if(presetName.textContent!==name)presetName.textContent=name;
    }
    const pending={};
    for(const {el,key} of controls){
      el.addEventListener('input',()=>{
        const value=el.type==='checkbox'?el.checked:Number(el.value);
        pending[key]=value;render({...current,[key]:value});
        clearTimeout(writeTimer);if(el.type==='range')writeTimer=setTimeout(()=>commit({}),60);else commit({});
      });
      el.addEventListener('change',()=>{if(Object.keys(pending).length)commit({});});
    }
    presetButtons.forEach(el=>el.addEventListener('click',()=>commit(presets[el.dataset.preset])));
    root.querySelector('.reset').addEventListener('click',()=>commit(preferences));
    accept.addEventListener('click',()=>{if(!accept.disabled)commit({privacyAccepted:true,enabled:true});});
    root.querySelector('[data-privacy-revoke]').addEventListener('click',()=>{
      // Revoke independently of any slider edits, even if those cannot be saved.
      if(Object.keys(pending).length)commit({});
      commit({privacyAccepted:false});
    });
    // Only the disclosure's dedicated button can grant consent.
    retry.addEventListener('click',()=>{
      if(readFailed)load();
      else if(failed&&failed.privacyAccepted!==true)commit(failed);
    });
    root.querySelector('.close')?.addEventListener('click',onClose);
    function setStatus(text,error=false){
      latestStatus={text,error};
      retry.hidden=!readFailed&&(!failed||failed.privacyAccepted===true);
      let message=!current.privacyAccepted&&!error?'尚未开启 · 请先确认本地处理说明':text;
      if(storage.revokePending)message=failed?'撤回失败，其他页面可能仍在处理视频':'正在撤回同意…';
      else if(failed)message=failed.privacyAccepted?'同意状态保存失败，请重新确认':'设置保存失败，尚未生效';
      else if(readFailed)message='设置读取失败';
      if(failed||readFailed)error=true;
      if(statusText.textContent!==message)statusText.textContent=message;
      status.dataset.error=String(error);
    }
    function setBarStatus(text){root.querySelector('[data-bar-status]').textContent=text;}
    function receive(settings){
      ready=true;readFailed=false;saved=settings;
      if(failed&&(!settings.privacyAccepted||failed.privacyAccepted===true||
        Object.keys(failed).every(k=>settings[k]===failed[k])))failed=null;
      render({...settings,...pending});
    }
    async function load(){
      const initialRevision=revision;
      try{
        const settings=await storage.get();
        if(revision===initialRevision)receive(settings);
      }catch{
        if(revision===initialRevision){readFailed=true;render(current);}
      }
    }
    render(current);load();
    const unsubscribe=storage.subscribe(receive);
    return {setStatus,setBarStatus,focus(){root.querySelector(current.privacyAccepted?'#enabled':'.privacy-gate').focus();},flush(){if(Object.keys(pending).length)commit({});},destroy(){preview?.destroy();clearTimeout(writeTimer);if(Object.keys(pending).length)commit({});unsubscribe();}};
  }
  globalThis.BiliGlow=Object.freeze({version,defaults,ranges,presets,sanitize,isActive,contentRect,blendAlpha,glowGeometry,clearBackgroundPlan,storage,mark,css,mountPanel});
})();
