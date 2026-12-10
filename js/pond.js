/* Footer toy: pond in the rain. Rain gets heavier, drops ripple, ripples gather into rings that lift off and become
   one floating bubble per project. Click the water for a drop; double-click / Enter / Space on a bubble jumps to its log entry.
   initPond() is called once by main.js; it returns {reset, draw, label}. */
function initPond(){
  const pond=$("#pond"),pc=$("#pc"),px=pc.getContext("2d"),bubs=$("#bubs");
  const MONO='"JetBrains Mono","Noto Sans TC",monospace';
  let pW=0,pH=0,pSurf=0,pT=0,pLast=0,pRaf=0,pVis=false,pStarted=false,drops=[],rips=[],B=[],pAcc=0,pHot=-1,pPtr=null,splash=[],lvl=0,lvlT=0,homed=false;
  const LVL=[1.5,10,22,40,64,95],MAXD=160,HOME_T=14500; // drops/s per level; ponytail: hard cap on live drops keeps level 5 cheap
  const seedR=(i,k)=>{const x=Math.sin((i+1)*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)}; // deterministic hash, same pond every replay
  function pondLayout(){
    pW=pond.clientWidth;pH=pond.clientHeight;pSurf=pH*.62;const dpr=Math.min(devicePixelRatio||1,2);
    pc.width=Math.round(pW*dpr);pc.height=Math.round(pH*dpr);px.setTransform(dpr,0,0,dpr,0,0);
    px.font=`500 10px ${MONO}`;
    const order=ALL.map((_,i)=>i).sort((a,b)=>seedR(a,1)-seedR(b,1));
    B=ALL.map((o,i)=>{const r=Math.max(20,px.measureText(o.p.code).width/2+8),slot=order.indexOf(i);
      return {i,r,sx:pW*(slot+.5)/ALL.length,sy:pSurf+12+seedR(i,2)*(pH-pSurf-24),ts:3200+i*300,x:0,y:0,vx:0,vy:0,ph:seedR(i,3)*6.28,st:"wait"}});
  }
  function reset(){
    drops=[];rips=[];splash=[];pT=0;pAcc=0;lvlT=0;homed=false;pondLayout();
    if(RM.matches){B=B.map(b=>({...b,st:"float",x:b.sx,y:b.sy-60}));for(let k=0;k<700;k++)physics(16.7,false);setHome()}
    bubs.innerHTML=B.map(b=>`<button class="bub" type="button" data-i="${b.i}" style="width:${b.r*2}px;height:${b.r*2}px"></button>`).join("");
    $$(".bub",bubs).forEach(el=>{const i=+el.dataset.i;
      el.onmouseenter=el.onfocus=el.onclick=()=>cap(i);el.onmouseleave=el.onblur=()=>cap(-1);
      el.ondblclick=()=>jumpTo(ALL[i].id);el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();jumpTo(ALL[i].id)}}});
    label();pondDraw();
  }
  function setHome(){B.forEach(b=>{b.hx=b.x;b.hy=b.y});homed=true}
  function rainUi(){const u=U[lang],b=$("#rainBtn");$("#rainL").textContent=u.rain;
    $$(".ticks i",b).forEach((t,i)=>t.classList.toggle("on",i<lvl));b.disabled=RM.matches;$("#rainNote").textContent=RM.matches?u.rainOff:"";
    b.setAttribute("aria-label",RM.matches?`${u.rain}${MX[lang].c}${u.rainOff}`:fmt(u.rainA,{n:lvl}))}
  function cap(i){pHot=i;
    $("#pondCap").innerHTML=i<0?"":`<b>${ALL[i].obs} · ${ALL[i].p.code}</b> ${strip(ALL[i].p[lang][0])}`;
    if(!pRaf)pondDraw()}
  // language change: names only, the pond keeps running
  function label(){pond.setAttribute("aria-label",U[lang].pondL);
    $$(".bub",bubs).forEach(el=>{const o=ALL[+el.dataset.i];el.setAttribute("aria-label",`${o.p.code}: ${strip(o.p[lang][0])}`)});cap(-1);rainUi()}
  function physics(dt,wobble=true){
    const k=dt/16.7;
    B.forEach(b=>{if(b.st!=="float")return;
      if(homed){b.vx+=(b.hx-b.x)*.018*k;b.vy+=(b.hy-b.y)*.018*k}else b.vy-=.06*k;
      if(wobble)b.vx+=Math.sin(pT*.0016+b.ph)*.012*k;
      if(pPtr){const dx=b.x-pPtr[0],dy=b.y-pPtr[1],d=Math.hypot(dx,dy)||1;if(d<b.r+46){b.vx+=dx/d*.35*k;b.vy+=dy/d*.35*k}}
      b.vx*=.93**k;b.vy*=.93**k;b.x+=b.vx*k;b.y+=b.vy*k});
    const F=B.filter(b=>b.st==="float");
    for(let pass=0;pass<4;pass++){   // ponytail: O(n²) circle separation, fine for 15 bubbles
      F.forEach((a,ai)=>F.slice(ai+1).forEach(c=>{const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy)||.01,m=a.r+c.r+4-d;
        if(m>0){const ux=dx/d*m/2,uy=dy/d*m/2;a.x-=ux;a.y-=uy;c.x+=ux;c.y+=uy}}));
      F.forEach(b=>{b.x=Math.min(pW-b.r-4,Math.max(b.r+4,b.x));b.y=Math.max(b.r+6,Math.min(pH-b.r-4,b.y))});
    }
  }
  function addDrop(x,yl){drops=[...drops,{x,y:-8,yl:yl??pSurf+6+seedR(x,pT)*(pH-pSurf-12)}]}
  function step(dt){
    pT+=dt;
    // rain: heavier until ~8s, then tapers off by ~11s
    const intro=pT<8000?3+32*(pT/8000)**2:Math.max(0,35*(1-(pT-8000)/3000));
    if(lvl>0&&pT-lvlT>6000){lvl--;lvlT=pT-2000;rainUi()}
    if(!homed&&pT>=HOME_T)setHome();
    const rate=Math.max(pT<11000?intro:0,LVL[lvl]);
    pAcc+=rate*dt/1000;
    while(pAcc>=1){pAcc--;if(drops.length<MAXD)addDrop(seedR(pT,drops.length)*pW,null)}
    drops=drops.map(d=>({...d,y:d.y+.9*dt}));
    const F=B.filter(b=>b.st==="float");
    drops=drops.filter(d=>{const b=F.find(b=>Math.hypot(d.x-b.x,d.y-b.y)<b.r);if(!b)return true;
      const nx=(d.x-b.x)/b.r;b.vx-=nx*.9;b.vy+=.9*(1-Math.abs(nx))+.25;
      splash=[...splash,{x:d.x,y:b.y-Math.sqrt(Math.max(0,b.r*b.r-(d.x-b.x)**2)),nx,t:pT}].slice(-60);return false});
    splash=splash.filter(q=>pT-q.t<320);
    rips=[...rips,...drops.filter(d=>d.y>=d.yl).map(d=>({x:d.x,y:d.yl,t:pT}))].filter(r=>pT-r.t<1100).slice(-140);
    drops=drops.filter(d=>d.y<d.yl);
    B.forEach(b=>{if(b.st==="wait"&&pT>=b.ts+1100){b.st="form";b.x=b.sx;b.y=b.sy}
      if(b.st==="form"&&pT>=b.ts+1800){b.st="float";b.y=b.sy-b.r;b.vy=-2}});
    physics(dt);
  }
  function pondDraw(){
    if(!pW)return;
    px.clearRect(0,0,pW,pH);
    px.fillStyle=C.bg2;px.fillRect(0,pSurf,pW,pH-pSurf);
    px.strokeStyle=C.rule2;px.lineWidth=1;px.beginPath();px.moveTo(0,Math.round(pSurf)+.5);px.lineTo(pW,Math.round(pSurf)+.5);px.stroke();
    const depth=y=>.55+.9*(y-pSurf)/(pH-pSurf);
    px.strokeStyle=C.t3;const dl=10+lvl*3;drops.forEach(d=>{px.beginPath();px.moveTo(d.x,d.y-dl);px.lineTo(d.x,d.y);px.stroke()});
    rips.forEach(r=>{const a=(pT-r.t)/1100,rx=(4+a*22)*depth(r.y);px.globalAlpha=1-a;px.strokeStyle=C.t2;px.beginPath();px.ellipse(r.x,r.y,rx,rx*.28,0,0,Math.PI*2);px.stroke()});
    px.globalAlpha=1;
    px.strokeStyle=C.t2;splash.forEach(q=>{const a=(pT-q.t)/320,l=3+a*7;px.globalAlpha=1-a;px.beginPath();
      px.moveTo(q.x,q.y);px.lineTo(q.x-l*(.9-q.nx*.6),q.y-l*.7);px.moveTo(q.x,q.y);px.lineTo(q.x+l*(.9+q.nx*.6),q.y-l*.7);px.stroke()});
    px.globalAlpha=1;
    B.forEach(b=>{
      if(b.st==="wait"&&pT>=b.ts){ // reverse ripples: three rings closing in on the seed
        const a=(pT-b.ts)/1100;px.strokeStyle=C.acc;
        [0,.25,.5].forEach(o=>{const q=Math.min(1,a+o),rx=b.r*(3-2*q)*depth(b.sy);px.globalAlpha=q*.8;px.beginPath();px.ellipse(b.sx,b.sy,rx,rx*.28,0,0,Math.PI*2);px.stroke()});
        px.globalAlpha=1}
      if(b.st==="form"){const a=Math.min(1,(pT-b.ts-1100)/700),ry=b.r*(.28+.72*a);px.strokeStyle=C.acc;px.beginPath();px.ellipse(b.x,b.y-a*b.r,b.r,ry,0,0,Math.PI*2);px.stroke()}
      if(b.st==="float"){const hot=b.i===pHot;px.strokeStyle=hot?C.acc:C.t1;px.lineWidth=hot?1.5:1;px.beginPath();px.arc(b.x,b.y,b.r,0,Math.PI*2);px.stroke();px.lineWidth=1;
        px.font=`500 10px ${MONO}`;px.fillStyle=hot?C.acc:C.t2;px.textAlign="center";px.fillText(ALL[b.i].p.code,b.x,b.y+3.5)}
    });
    $$(".bub",bubs).forEach(el=>{const b=B[+el.dataset.i],on=b.st==="float";el.classList.toggle("on",on);if(on)el.style.transform=`translate(${b.x-b.r}px,${b.y-b.r}px)`});
  }
  function loop(now){pRaf=0;const dt=Math.min(50,now-(pLast||now));pLast=now;step(dt);pondDraw();schedule()}
  function schedule(){if(pRaf||RM.matches||!pStarted||!pVis||document.hidden){if(!pRaf)pLast=0;return}pRaf=requestAnimationFrame(loop)}
  new IntersectionObserver(es=>{pVis=es[0].isIntersecting;if(pVis&&!pStarted){pStarted=true;reset()}schedule()},{threshold:.35}).observe(pond);
  document.addEventListener("visibilitychange",schedule);
  RM.addEventListener("change",()=>{lvl=0;if(pStarted)reset();schedule()});
  pc.addEventListener("pointerdown",e=>{const r=pc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    addDrop(x,y>pSurf?y:null);if(RM.matches){rips=[...rips,{x,y:Math.max(y,pSurf+6),t:pT}];pondDraw()}});
  pc.addEventListener("pointermove",e=>{const r=pc.getBoundingClientRect();pPtr=[e.clientX-r.left,e.clientY-r.top]});
  pc.addEventListener("pointerleave",()=>{pPtr=null});
  $("#rainBtn").onclick=()=>{if(RM.matches)return;lvl=Math.min(5,lvl+1);lvlT=pT;rainUi();$("#rainLive").textContent=fmt(U[lang].rainA,{n:lvl});schedule()};
  new ResizeObserver(()=>{if(pStarted&&Math.abs(pond.clientWidth-pW)>1)reset()}).observe(pond);
  return {draw:pondDraw,label};
}
