(() => {
  'use strict';
  const empty=()=>({top:0,bottom:0,left:0,right:0});
  const hasBars=c=>c.top+c.bottom+c.left+c.right>0;
  // Contain the remaining picture without stretching or cutting off content.
  function geometry(box,sourceWidth,sourceHeight,crop,fill){
    const fit=Math.min(box.width/sourceWidth,box.height/sourceHeight);
    const iw=sourceWidth*fit,ih=sourceHeight*fit;
    const x=(box.width-iw)/2+iw*crop.left,y=(box.height-ih)/2+ih*crop.top;
    const width=iw*(1-crop.left-crop.right),height=ih*(1-crop.top-crop.bottom);
    const scale=fill?Math.min(box.width/width,box.height/height):1;
    const dx=fill?(box.width-width*scale)/2-x*scale:0;
    const dy=fill?(box.height-height*scale)/2-y*scale:0;
    return {scale,dx,dy,inset:{top:y,right:box.width-x-width,bottom:box.height-y-height,left:x},
      rect:{left:box.left+dx+x*scale,top:box.top+dy+y*scale,width:width*scale,height:height*scale}};
  }
  function create(video,{onChange=()=>{},onStatus=()=>{}}={}){
    const sampleCanvas=document.createElement('canvas');sampleCanvas.width=320;sampleCanvas.height=180;
    const ctx=sampleCanvas.getContext('2d',{willReadFrequently:true});
    let crop=empty(),config={},key='',active=false,observeFullscreen=false,fullscreenBars=false,unreadable=false,lastSample=-Infinity,lastTime=-1;
    let scale=1,dx=0,dy=0,patched=false,unsupported=false,tracker=globalThis.BiliGlowBars.createTracker();
    let status='宽屏去边已关闭';
    const setStatus=text=>{if(text!==status){status=text;onStatus(text);}};
    const restore=()=>{
      video.removeAttribute('data-biliglow-bar-crop');
      video.style.removeProperty('--biliglow-video-clip');
      video.style.removeProperty('--biliglow-video-transform');
      scale=1;dx=dy=0;patched=false;
    };
    const reset=()=>{
      crop=empty();fullscreenBars=false;tracker.reset();lastSample=-Infinity;lastTime=-1;unreadable=false;unsupported=false;
      sampleCanvas.width=320;restore();onChange();
    };
    function configure(settings,mode){
      const enabled=settings.enabled&&(settings.removeHorizontalBars||settings.removeVerticalBars);
      const nextActive=Boolean(enabled&&mode==='theater');
      const nextObserve=Boolean(settings.enabled&&mode==='fullscreen');
      const nextKey=nextObserve?'fullscreen-black':[nextActive,settings.removeHorizontalBars,settings.removeVerticalBars,settings.detectColoredBars].join(':');
      config=settings;
      const changed=nextKey!==key;
      if(changed){key=nextKey;active=nextActive;observeFullscreen=nextObserve;reset();}
      if(!enabled)setStatus('宽屏去边已关闭');
      else if(!active)setStatus('进入宽屏模式后自动识别');
      else if(changed&&!unreadable)setStatus(video.paused?'播放后检测边框':'正在检测 · 连续多帧确认');
    }
    function sample(now,fullscreenEligible=false){
      const observing=observeFullscreen&&fullscreenEligible;
      if((!active&&!observing)||unsupported||unreadable||now-lastSample<400||video.readyState<2||!video.videoWidth
        ||(lastTime===video.currentTime&&!(observing&&video.paused)))return;
      lastSample=now;lastTime=video.currentTime;
      try{
        const height=Math.max(90,Math.min(320,Math.round(320*video.videoHeight/video.videoWidth)));
        if(sampleCanvas.height!==height)sampleCanvas.height=height;
        // Transparent video pixels must replace the previous sample as well.
        ctx.globalCompositeOperation='copy';
        ctx.drawImage(video,0,0,sampleCanvas.width,sampleCanvas.height);
        const image=ctx.getImageData(0,0,sampleCanvas.width,sampleCanvas.height);
        const detected=observing?globalThis.BiliGlowBars.detectFullscreenBars(image):globalThis.BiliGlowBars.detect(image,{
          horizontal:config.removeHorizontalBars,vertical:config.removeVerticalBars,colored:config.detectColoredBars
        });
        const next=tracker.update(detected);
        // Observation never enters crop/geometry. The unchanged source frame
        // retains subtitles and its encoded black bars in fullscreen.
        if(observing){
          const nextBars=next.top>0&&next.bottom>0;
          if(nextBars!==fullscreenBars){fullscreenBars=nextBars;onChange();}
          return;
        }
        if(next.top!==crop.top||next.bottom!==crop.bottom||next.left!==crop.left||next.right!==crop.right){crop=next;onChange();}
        setStatus(hasBars(crop)?`已去边 · 上下 ${Math.round((crop.top+crop.bottom)*100)}% / 左右 ${Math.round((crop.left+crop.right)*100)}%`:'未确认稳定边框 · 保留原画');
      }catch(error){
        unreadable=true;crop=empty();fullscreenBars=false;restore();onChange();
        setStatus(error.name==='SecurityError'?'视频限制像素读取 · 自动去边不可用':'此视频暂时无法检测边框');
      }
    }
    function layout(){
      let css;
      if(active||observeFullscreen){
        css=getComputedStyle(video);
        const originalTransform=video.style.transform;
        if((!patched&&css.transform!=='none')||(originalTransform&&originalTransform!=='none')||css.objectFit!=='contain'||css.objectPosition!=='50% 50%'||(!patched&&css.clipPath!=='none')){
          const changed=hasBars(crop)||fullscreenBars;crop=empty();fullscreenBars=false;tracker.reset();unsupported=true;restore();
          setStatus('播放器已有画面变换 · 保留原画');if(changed)onChange();return null;
        }
        unsupported=false;
      }
      if(!active||!hasBars(crop)||!video.videoWidth||!video.videoHeight){
        if(patched)restore();
        return null;
      }
      // object-fit uses the untransformed content box. CSS clip/translate uses
      // local border-box pixels; the light and danmaku consume viewport pixels.
      const r=video.getBoundingClientRect();
      const edge=side=>(parseFloat(css['border'+side+'Width'])||0)+(parseFloat(css['padding'+side])||0);
      const left=edge('Left'),right=edge('Right'),top=edge('Top'),bottom=edge('Bottom');
      function borderSize(dimension,edges,fallback){
        const size=parseFloat(css[dimension]);
        return Number.isFinite(size)?size+(css.boxSizing==='border-box'?0:edges):fallback;
      }
      const width=borderSize('width',left+right,video.offsetWidth||r.width/scale);
      const height=borderSize('height',top+bottom,video.offsetHeight||r.height/scale);
      const content={left:0,top:0,width:width-left-right,height:height-top-bottom};
      if(content.width<=0||content.height<=0||r.width<=0||r.height<=0){restore();return null;}
      const sx=r.width/(width*scale),sy=r.height/(height*scale);
      // Undo our last translation in viewport pixels even after a host resize.
      const originX=r.left-dx*sx,originY=r.top-dy*sy;
      const g=geometry(content,video.videoWidth,video.videoHeight,crop,config.fillRemovedBars);
      const i=g.inset;
      dx=g.dx+left*(1-g.scale);dy=g.dy+top*(1-g.scale);scale=g.scale;
      const clip=`inset(${top+i.top}px ${right+i.right}px ${bottom+i.bottom}px ${left+i.left}px)`;
      const transform=`translate(${dx}px,${dy}px) scale(${scale})`;
      if(video.style.getPropertyValue('--biliglow-video-clip')!==clip)video.style.setProperty('--biliglow-video-clip',clip);
      if(video.style.getPropertyValue('--biliglow-video-transform')!==transform)video.style.setProperty('--biliglow-video-transform',transform);
      if(!video.hasAttribute('data-biliglow-bar-crop'))video.setAttribute('data-biliglow-bar-crop','');
      patched=true;
      return {left:originX+(left+g.rect.left)*sx,top:originY+(top+g.rect.top)*sy,
        width:g.rect.width*sx,height:g.rect.height*sy};
    }
    restore(); // Remove only our inherited effects if the host cloned an old video.
    return {configure,sample,layout,reset,dispose:restore,get crop(){return crop;},get fullscreenBars(){return fullscreenBars;},get status(){return status;}};
  }
  const api={geometry,create};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  globalThis.BiliGlowVideoBars=api;
})();
