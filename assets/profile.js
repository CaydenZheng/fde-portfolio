(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
 const svg=document.querySelector('.monogram svg'),paths=[],ns='http://www.w3.org/2000/svg';
 const world=document.querySelector('.world-sheet'),fde=document.querySelector('.personal-experience');
 let raf=0,last=0,current=0,turn=.15,turnTarget=.15,tilt=.15,tiltTarget=.15,spin=0,angle=0,ribbonDirty=true;
 for(let i=0;i<62;i++){const el=document.createElementNS(ns,'path');el.setAttribute('stroke',i%9===0?'#333a2d':'#3458d8');el.setAttribute('opacity',i%9===0?'.7':'.63');svg.append(el);paths.push(el)}
 function ribbon(){
  const ax=.62+tilt,ay=-.35+turn,az=-.28,ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),cc=Math.cos(az),sc=Math.sin(az);
  paths.forEach((el,j)=>{const v=(j/(paths.length-1)-.5)*114;let d='';
   for(let i=0;i<=106;i++){const u=.40+i/106*5.46,r=164+v*Math.cos(u/2),x=r*Math.cos(u),y=r*Math.sin(u),z=v*Math.sin(u/2)*1.9;
    const y1=y*ca-z*sa,z1=y*sa+z*ca,x2=x*cb+z1*sb,z2=-x*sb+z1*cb,x3=x2*cc-y1*sc,y3=x2*sc+y1*cc,p=760/(760-z2);
    d+=`${i?'L':'M'}${(300+x3*p).toFixed(2)},${(300+y3*p).toFixed(2)}`}
   el.setAttribute('d',d)});
 }

 function paint(){
  world.style.setProperty('--world',(reduced.matches?1:ease(clamp((current-1.22)/.78))).toFixed(4));
 }
 function tick(time){
  raf=0;if(document.hidden)return;const dt=clamp(time-last,1,40)/16.667;last=time;
  const moving=Math.abs(turnTarget-turn)+Math.abs(tiltTarget-tilt)>.0005;
  if(reduced.matches){turn=turnTarget;tilt=tiltTarget}else{turn+=(turnTarget-turn)*.12*dt;tilt+=(tiltTarget-tilt)*.12*dt}
  if(moving||ribbonDirty){ribbon();ribbonDirty=false}
  if(moving&&!reduced.matches)raf=requestAnimationFrame(tick);
 }
 function requestPaint(){if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}}
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-visible',e.isIntersecting&&e.intersectionRatio>.35)),{threshold:[0,.35,.65]});
 observer.observe(world);
 document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-hidden',document.hidden);if(document.hidden){cancelAnimationFrame(raf);raf=0}else requestPaint()});
 document.querySelector('.angle-button').addEventListener('click',()=>{spin+=.9;turnTarget=.15+spin+Math.min(current,1)*.5;angle++;document.querySelector('.angle-readout').textContent=`C / ${String(angle+1).padStart(3,'0')}`;requestPaint()});
 const monogram=document.querySelector('.monogram');
 monogram.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reduced.matches)return;const r=monogram.getBoundingClientRect();turnTarget=spin+(e.clientX-r.left)/r.width*1.2-.45;tiltTarget=(e.clientY-r.top)/r.height*.9-.3;requestPaint()});
 monogram.addEventListener('pointerleave',()=>{turnTarget=.15+spin+Math.min(current,1)*.5;tiltTarget=.15;requestPaint()});
 reduced.addEventListener('change',()=>{ribbonDirty=true;paint();requestPaint()});
 paint();requestPaint();
 window.PORTFOLIO_OPENING={
  enter({animate,panels}){
   if(!reduced.matches){animate(panels[0],{scale:[0,1]},{type:'spring',stiffness:320,damping:60,mass:.2,restSpeed:.0001,restDelta:.0001});document.querySelectorAll('[data-personal-reveal]').forEach((el,i)=>animate(el,{y:[35,0],opacity:[0,1]},{type:'spring',stiffness:240,damping:32,mass:.1,delay:.2+i*.08}))}
   requestPaint();
  },
  onScroll({position,scale,coarse,initial,count}){
   current=position/(1240*(coarse?initial:scale));turnTarget=.15+spin+(reduced.matches?0:Math.min(current,1)*.5);
   document.querySelector('.personal-counter').textContent=`${String(clamp(Math.round(current)+1,1,count)).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
   const p=reduced.matches?1:ease(clamp((current-.32)/.68));fde.style.setProperty('--fde-progress',p.toFixed(4));fde.style.setProperty('--fde-tip',clamp((p-.7)/.3).toFixed(4));
   paint();requestPaint();
   window.PORTFOLIO_SCROLL_INK?.(current);
  }
 };
})();

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);

  // The contact action requested for the first panel.
  const dialog = document.createElement('dialog');
  dialog.className = 'contact-v8';
  dialog.id = 'contact';
  dialog.setAttribute('aria-label', '联系 Cayden');
  dialog.innerHTML = "<div class=\"contact-v8-head\"><span>联系我</span><button type=\"button\" aria-label=\"关闭联系信息\">×</button></div><p class=\"contact-v8-email\"><span>请邮件联系</span><strong>3442988233@qq.com</strong></p>";
  document.body.append(dialog);
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll('.personal-identity .personal-head a, .stage .contact-link').forEach(link => {
    link.href = '#contact';
    link.addEventListener('click', event => { event.preventDefault(); dialog.showModal(); });
  });
  const style = document.createElement('style');
  style.textContent = `
    .personal-identity .angle-button,.personal-identity .angle-readout{display:none!important}
    .contact-v8{border:1px solid #d9d6ce;background:#f8f6f0;color:#292b2a;width:min(460px,calc(100vw - 28px));max-height:calc(100vh - 28px);padding:28px 30px 32px;box-shadow:0 25px 90px #151c2760;font-family:inherit}
    .contact-v8::backdrop{background:#17202ac7;backdrop-filter:blur(8px)}
    .contact-v8-head{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:.12em}
    .contact-v8-head button{border:0;background:none;font:28px/1 inherit;cursor:pointer;color:inherit}
    .contact-v8-email{display:grid;gap:8px;margin:28px 0 0;padding-top:17px;border-top:1px solid #c7c7c2;font-size:.875rem;line-height:1.55}
    .contact-v8-email span{color:#565b54}
    .contact-v8-email strong{font-size:1rem;font-weight:600;overflow-wrap:anywhere;user-select:all;cursor:text}
  `;
  document.head.append(style);

})();

(() => {
 'use strict';
 history.scrollRestoration='manual';
 const resume=document.querySelector('#resume');
 const $=(s,r=resume)=>r.querySelector(s), $$=(s,r=resume)=>[...r.querySelectorAll(s)];
 const modalIsOpen=()=>Boolean(document.querySelector('dialog[open]'));
 const scrollPage=top=>window.scrollTo({top,left:0,behavior:'instant'});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const coarse=matchMedia('(pointer: coarse)').matches;
 const narrowPortrait = matchMedia('(max-width: 600px) and (orientation: portrait)');
 const clamp=(v,min,max)=>Math.min(Math.max(v,min),max);
 const {animate,springValue}=Motion;
 const stage=$('.stage'),frames=$('.frames'),panels=$$('.frame'),touch=$('.touch-scroll');
 const passageContinue=$('.passage-continue');
 let initial=1,trackScale=1,frameStep=0,length=0,position=0,jumpAnimation;
 const scale=springValue(1,{stiffness:500,damping:50});
 const slides=$$('.slide-type').map(el=>({el,index:panels.indexOf(el.closest('.frame')),max:+el.dataset.max,value:springValue(0,{stiffness:500,damping:40})}));
 panels.forEach((p,i)=>p.style.left=`${1240*i}px`);
 frames.style.setProperty('--thought-frame-left',$('.frame.thoughts').style.left);
 $$('.ticks').forEach(el=>{el.innerHTML='<i></i>'.repeat(20)});
 function scrollScale(){
  return initial+(trackScale-initial)*clamp(position/600,0,1);
 }
 function draw(){
  const s=scale.get();
  const offset=coarse?0:-position;
  frames.style.transform='translateX('+offset+'px) scale('+s+')';
  const remaining=length-position;
  stage.style.setProperty('--passage-progress',clamp(1-remaining/frameStep,0,1).toFixed(4));
  passageContinue.inert=remaining>=2;
  $$('.frame-label').forEach(el=>{el.style.top=(-28/s)+'px';el.style.transform='scale('+(1/s)+')'});
  window.PORTFOLIO_OPENING?.onScroll?.({position,scale:s,coarse,initial,count:panels.length});
 }
 scale.on('change',draw);
 slides.forEach(({el,value})=>value.on('change',v=>el.style.transform=`translateX(${v}px)`));
 function layout(){
  const activeFrame = frameStep ? position / frameStep : 0;
  const heightScale = innerHeight / 1020;
  // Reserve the top and bottom rails before fitting the touch track.
  const availableTrackHeight = stage.clientHeight - 88;
  const fit = coarse || narrowPortrait.matches
    ? Math.min(heightScale, availableTrackHeight / frames.offsetHeight)
    : heightScale;
  initial = clamp(Math.min(innerWidth / 1300, fit), coarse ? .1 : .2, 1);
  stage.style.setProperty('--initial-scale',initial);
  trackScale=coarse?initial:Math.min(initial,.68);
  frameStep=1240*trackScale;
  length=frameStep*(panels.length-1);
  resume.style.height=`${innerHeight+length}px`;
  stage.style.setProperty('--touch-width',`${(1240*(panels.length-1)+1200)*initial+Math.max(0,innerWidth-1200*initial)}px`);
  stage.style.setProperty('--touch-left',`${(innerWidth-1200*initial)/2}px`);
  if (coarse) touch.scrollLeft = activeFrame * frameStep;
  position=clamp(coarse?touch.scrollLeft:scrollY,0,length);
  scale.jump(scrollScale());
  draw();
 }
 function updateScroll(){
  if(modalIsOpen())return;
  position=clamp(coarse?touch.scrollLeft:scrollY,0,length);
  if(position>0)stage.dataset.cancelAnimation='true';
  const target=scrollScale();
  if(reduced)scale.jump(target);
  else scale.set(target);
  slides.forEach(({index,max,value})=>{
   const threshold=1240/(coarse?5:3)*index;
   if(position===0)value.set(0);else if(position>threshold)value.set(-clamp(position-threshold,0,max));
  });
  const x=clamp(position/length*160,0,160);$('.tracker').style.transform=`translateX(${x}px)`;
  $$('.stage .ticks i').forEach((el,i)=>{const d=x-(i*10-30)+2;el.style.opacity=d>=0&&d<34?'0':'1'});
  draw();
 }
 function jumpFrame(index){
  jumpAnimation?.stop();
  const end=frameStep*index;
  if(reduced){coarse?touch.scrollTo(end,0):scrollPage(end);return}
  jumpAnimation=animate(coarse?touch.scrollLeft:scrollY,end,{type:'spring',stiffness:600,damping:80,onUpdate:v=>coarse?touch.scrollTo(v,0):scrollPage(v)});
 }
 window.addEventListener('scroll',updateScroll,{passive:true});touch.addEventListener('scroll',updateScroll,{passive:true});
 window.addEventListener('wheel',e=>{
  jumpAnimation?.stop();
  if(!modalIsOpen()&&!coarse&&scrollY<=length&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){
   e.preventDefault();window.scrollBy({top:e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?innerWidth:1),behavior:'instant'});
  }
 },{passive:false});
 window.addEventListener('resize',()=>{layout()});
 $('.cross').onclick=()=>stage.classList.toggle('debug');
 panels.forEach((panel,i)=>panel.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))jumpFrame(i)}));
 document.addEventListener('keydown',e=>{
  if(modalIsOpen())return;
  if(scrollY<=length+1&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();jumpFrame(clamp(Math.round(position/frameStep)+(e.key==='ArrowRight'?1:-1),0,panels.length-1));
  }
 });
 // The same spring family and explicit parameters as the reference homepage.
 function enter(){
  if(window.PORTFOLIO_OPENING?.enter){window.PORTFOLIO_OPENING.enter({animate,reduced,panels});return}
  if(reduced){$('.intro-circle').style.transform='scale(1)';$$('.clip>span').forEach(el=>el.style.transform='none');return}
  animate(panels[0],{scale:[0,1]},{type:'spring',stiffness:320,damping:60,mass:.2,restSpeed:.0001,restDelta:.0001});
  animate($('.intro-circle'),{scale:[0,1]},{type:'spring',stiffness:600,damping:80,mass:.2,delay:.4,restSpeed:.0001,restDelta:.0001});
  $$('.clip>span').forEach((el,i)=>animate(el,{y:[100,0]},{type:'spring',stiffness:240,damping:32,mass:.1,delay:.2+i*.1,restSpeed:.0001,restDelta:.0001}));
 }

 const work=document.querySelector('#work');
 function goToChapter(hash,behavior='instant'){
  jumpAnimation?.stop();
  if(hash==='#resume'){
   if(coarse)touch.scrollTo(0,0);
   scrollPage(0);
   return resume;
  }
  const heading=document.getElementById(hash.slice(1));
  if(!heading || !work.contains(heading))return;
  (heading.closest('.project-card') || heading).scrollIntoView({block:'start',behavior});
  return heading;
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href="#work"],a[href="#resume"],#resume .directory a[href^="#"]');
  if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const hash=link.getAttribute('href');
  if(location.hash!==hash)history.pushState(null,'',hash);
  const behavior=!reduced&&link.matches('.passage-continue')?'smooth':'instant';
  const heading=goToChapter(hash,behavior);
  if(heading && link.matches('.work-shortcut, #resume .directory a')){
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
  }
 });
 window.addEventListener('popstate',()=>goToChapter(location.hash||'#resume'));
 layout();
 enter();
 stage.dataset.layoutReady='true';
 updateScroll();
 if(location.hash && location.hash!=='#resume')requestAnimationFrame(()=>goToChapter(location.hash));
})();
