/* Method section: the two KB cards, each with a small simulator.
   Harness card = dispatch flow simulator; its five stations ARE the PIPE roles (the old role row is folded into it).
   Knowledge-base card = look-up-first loop. main.js render() calls renderMethod() (U / bul come from main.js); strings live in MX (data/content.js). */

const mxRM=matchMedia("(prefers-reduced-motion: reduce)");
// ponytail: reduced motion = same steps, no tweening (CSS drops transitions), short pauses
const mxSleep=ms=>new Promise(r=>setTimeout(r,mxRM.matches?Math.min(ms,350):ms));
const mxF=(s,o)=>s.replace(/\{(\w)\}/g,(_,k)=>o[k]);
const mxAll=(s,r=document)=>[...r.querySelectorAll(s)];
function mxLog(ol,txt,cls=""){const li=document.createElement("li");li.textContent=txt;if(cls)li.className=cls;ol.append(li);ol.scrollTop=ol.scrollHeight}

function renderMethod(){
  const [h,k]=KB[lang];
  $("#kb").innerHTML=`<article class="ha" aria-labelledby="mxHT"><header class="ha-h"><h3 id="mxHT">${h[0]}</h3><ul class="bul">${bul(U[lang].bul.ha)}</ul></header><div class="mx-box" id="haBox"></div></article>
    <article class="ha" aria-labelledby="mxKT"><header class="ha-h"><h3 id="mxKT">${k[0]}</h3><p>${k[1]}</p></header><div class="mx-box" id="kaBox"></div></article>`;
  haRender(); kaRender();
}

/* ---------- harness: dispatch flow simulator ---------- */
let haId=0,haBusy=false,haFail=false,haChecks=[false,false,false],haWait=null;
const haLockSvg='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
function haRender(){
  haId++;haBusy=false;haWait=null;
  const d=MX[lang].ha,P=PIPE[lang];
  $("#haBox").innerHTML=`<div class="mx-ctl"><button class="mx-btn pri" id="haGo" type="button">${d.go}</button>
    <button class="mx-btn" id="haFail" type="button" aria-pressed="${haFail}">${d.fail}</button>
    <button class="mx-btn lock" id="haLock" type="button" aria-disabled="true" aria-describedby="haMsg">${haLockSvg}${d.lock}</button></div>
    <p class="mx-msg" id="haMsg" role="status"></p>
    <div class="mx-rail" id="haRail"><div class="mx-ruler" aria-hidden="true"></div><div class="mx-prog" aria-hidden="true"></div><div class="mx-gbar" aria-hidden="true"></div>
      <div class="mx-ph" aria-hidden="true"><span></span><i></i></div>
      <ol aria-label="${d.rail}">${P.map(([r,n,p])=>`<li class="mx-st"><i aria-hidden="true"></i><span class="mx-role">${r}</span><h4>${n}</h4><p>${p}</p><em class="mx-badge"></em></li>`).join("")}</ol></div>
    <div class="mx-low"><fieldset id="haGate"><legend>${d.gateT}</legend>
      ${d.checks.map((c,i)=>`<label class="mx-ck"><input type="checkbox" data-c="${i}" ${haChecks[i]?"checked":""}>${c}</label>`).join("")}
      <p class="mx-gs" id="haGs" aria-live="polite"></p></fieldset>
      <div><p class="mx-lbl" id="haLogL">${d.log}</p><ol class="mx-log" id="haLog" tabindex="0" aria-labelledby="haLogL" aria-live="polite" data-empty="${d.empty}"></ol></div></div>`;
  $("#haGo").onclick=haRun;
  $("#haFail").onclick=e=>{haFail=!haFail;e.currentTarget.setAttribute("aria-pressed",haFail)};
  $("#haLock").onclick=e=>{const b=e.currentTarget;$("#haMsg").textContent=d.lockMsg;b.classList.remove("no");void b.offsetWidth;b.classList.add("no")};
  mxAll("#haGate input").forEach(c=>c.onchange=()=>{haChecks[+c.dataset.c]=c.checked;haGateUi();if(haChecks.every(Boolean)&&haWait){haWait();haWait=null}});
  haGateUi();
}
function haGateUi(){const n=haChecks.filter(Boolean).length,d=MX[lang].ha;$("#haGs").textContent=n===3?d.open:mxF(d.closed,{n});$("#haRail").classList.toggle("open",n===3)}
// at = station index (2.5 = the gate between Executor and Verifier). Desktop rail: CSS maps --at to 20% columns.
// Phone rail (vertical, rows sized by their text): --y = that station's middle (or the Executor/Verifier border) in px.
function haMove(at,label){
  const rail=$("#haRail"),s=rail.querySelector(".mx-ph span"),st=rail.querySelectorAll(".mx-st"),r=st[Math.floor(at)];
  const y=at%1?st[Math.ceil(at)].offsetTop:r.offsetTop+r.offsetHeight/2;
  rail.classList.add("live");rail.style.setProperty("--at",at);rail.style.setProperty("--y",y+"px");s.textContent=label;
  s.style.transform=`translateX(${at<.5?-8:at>3.5?-92:-50}%)`; // keep the label inside the rail at both ends
}
// phone rail: --y is in px, so re-place the playhead when the rows reflow (resize / rotation)
addEventListener("resize",()=>{const r=document.querySelector("#haRail.live");if(r)haMove(+r.style.getPropertyValue("--at"),r.querySelector(".mx-ph span").textContent)});
async function haRun(){
  if(haBusy)return;haBusy=true;
  const id=++haId,d=MX[lang].ha,c=MX[lang].c,P=PIPE[lang],log=$("#haLog"),st=mxAll("#haRail .mx-st"),go=$("#haGo");
  const live=()=>{if(id!==haId)throw 0};
  log.innerHTML="";go.textContent=d.running;st.forEach(s=>{s.className="mx-st";s.querySelector("em").textContent=""});$("#haGate").classList.remove("stuck");
  const at=async(i,txt,cls)=>{st.forEach((s,j)=>{s.classList.toggle("on",j===i);s.classList.toggle("done",j<i)});haMove(i,P[i][1]);mxLog(log,txt,cls);await mxSleep(950);live()};
  try{
    await at(0,`${d.dispatch}${c}${d.task} → ${P[0][0]}${c}${P[0][2]}`);
    await at(1,`${P[1][0]}${c}${P[1][2]}`);
    if(haFail){
      for(const n of [1,2]){st[2].querySelector("em").textContent=mxF(d.failB,{n});await at(2,mxF(d.failN,{n}),"bad")}
      st[2].querySelector("em").textContent=d.escB;await at(2,d.esc,"bad");await at(2,d.escOk);
    }else await at(2,`${P[2][0]}${c}${P[2][2]}`);
    haMove(2.5,d.gate);await mxSleep(700);live();
    if(!haChecks.every(Boolean)){mxLog(log,d.stuck,"bad");$("#haGate").classList.add("stuck");await new Promise(r=>haWait=r);live();$("#haGate").classList.remove("stuck")}
    mxLog(log,d.pass,"ok");await mxSleep(600);live();
    await at(3,`${P[3][0]}${c}${P[3][2]}`);
    await at(4,`${P[4][0]}${c}${P[4][2]}`);
    mxLog(log,d.done,"ok");st[4].classList.replace("on","done");
    go.textContent=d.again;haBusy=false;
  }catch(e){if(e!==0)throw e}
}

/* ---------- knowledge base: look-up-first loop (總經 / macro starts stored) ----------
   Orthogonal circuit: hairline loop of square ports, right-angle routing, the hit bypass straight across.
   Drawn at real pixel size (ResizeObserver); under 560px of its own width the circuit turns vertical. */
let kaHas=new Set(["macro"]),kaId=0,kaBusy=false,kaLit=new Set(),kaDone=new Set(),kaActive=null;
const KA_ORDER=["q","d","r","i","w"], kaRO=new ResizeObserver(()=>kaDraw());
const kaCx=document.createElement("canvas").getContext("2d");
const kaTw=(s,f,ls=0)=>{kaCx.font=f;kaCx.letterSpacing=ls+"px";return kaCx.measureText(s).width};
const KA_MONO='500 11px "JetBrains Mono","Noto Sans TC"';
function kaMeas(v){  // real label widths, so both languages get the room they need
  const d=MX[lang].ka,nf=`400 ${v?14:15}px Geist,"Noto Sans TC"`,o={};
  KA_ORDER.forEach((k,i)=>{o[k]=kaTw("0"+(i+1),KA_MONO,.88)+8+kaTw(d.n[k],nf)});
  o.hit=kaTw(d.hit.toUpperCase(),KA_MONO,.88);o.miss=kaTw(d.miss.toUpperCase(),KA_MONO,.88);
  return o;
}
// nodes: [x,y,labelX,labelY,anchor]; edges: orthogonal polylines; hit/miss: edge-label anchors
function kaGeo(W,m,v){
  if(!v){
    const cw=Math.min(W,860),ox=(W-cw)/2,pad=8;
    const x1=ox+pad+4,x4=ox+cw-pad-16-m.i,x2=x1+Math.max(m.q+28,m.miss+40,(x4-x1)*.3),x3=(x2+x4)/2,yt=50,ym=150,yb=250;
    return{H:yb+42,
      nodes:{q:[x1,ym,x1-4,ym-16,"start"],d:[x2,ym,x2-4,ym+30,"start"],r:[x3,yt,x3-4,yt-16,"start"],i:[x4,ym,x4+16,ym+5,"start"],w:[x3,yb,x3-4,yb+30,"start"]},
      edges:{qd:[[x1,ym],[x2,ym]],di:[[x2,ym],[x4,ym]],dr:[[x2,ym],[x2,yt],[x3,yt]],ri:[[x3,yt],[x4,yt],[x4,ym]],iw:[[x4,ym],[x4,yb],[x3,yb]],wq:[[x3,yb],[x1,yb],[x1,ym]]},
      hit:[x3,ym-9,"middle"],miss:[x2-9,(yt+ym)/2+4,"end"]};
  }
  // narrow: 03 / 05 labels sit just above their ports, inside the loop, and the hit label left of the bypass, so 320px phones fit
  const pad=8,g1=Math.max(m.w+22,m.d+32,m.hit+28),g2=Math.max(m.r+22,m.miss+30,72);
  const xl=Math.max(12,(W-(12+g1+g2+pad))/2+12),xm=xl+g1,xr=xm+g2,y1=26,y2=90,y3=160,y4=230;
  return{H:y4+48,
    nodes:{q:[xm,y1,xm+16,y1+5,"start"],d:[xm,y2,xm-16,y2+5,"end"],r:[xr,y3,xr-12,y3-12,"end"],i:[xm,y4,xm,y4+30,"middle"],w:[xl,y3,xl+12,y3-12,"start"]},
    edges:{qd:[[xm,y1],[xm,y2]],di:[[xm,y2],[xm,y4]],dr:[[xm,y2],[xr,y2],[xr,y3]],ri:[[xr,y3],[xr,y4],[xm,y4]],iw:[[xm,y4],[xl,y4],[xl,y3]],wq:[[xl,y3],[xl,y1],[xm,y1]]},
    hit:[xm-9,(y3+y4)/2+4,"end"],miss:[(xm+xr)/2,y2-9,"middle"]};
}
const kaPx=v=>Math.round(v)+.5;  // 1px lines on the pixel grid
const kaPath=a=>"M"+a.map(p=>kaPx(p[0])+" "+kaPx(p[1])).join("L");
function kaArrow(a){  // open chevron just before the target port, same stroke as its line
  const [p,q]=a.slice(-2),dx=Math.sign(q[0]-p[0]),dy=Math.sign(q[1]-p[1]),tx=kaPx(q[0])-dx*9,ty=kaPx(q[1])-dy*9;
  return `M${tx-dx*4-dy*3} ${ty-dy*4-dx*3}L${tx} ${ty}L${tx-dx*4+dy*3} ${ty-dy*4+dx*3}`;
}
function kaRender(){
  kaId++;kaBusy=false;kaLit=new Set();kaDone=new Set();kaActive=null;const d=MX[lang].ka;
  $("#kaBox").innerHTML=`<div class="mx-ka"><div class="mx-kdg" id="kaDg"></div>
    <div><p class="mx-lbl" id="kaPickL">${d.pick}</p><div class="mx-ktopics" role="group" aria-labelledby="kaPickL">${Object.entries(d.topics).map(([k,v])=>`<button class="mx-ktb" type="button" data-t="${k}"><span>${v}</span><small></small></button>`).join("")}</div>
      <p class="mx-kcap">${d.shelf}</p>
      <div class="mx-lbl mx-row"><span id="kaLogL">${d.log}</span><button class="mx-btn" type="button" id="kaReset">${d.reset}</button></div>
      <ol class="mx-log" id="kaLog" tabindex="0" aria-labelledby="kaLogL" aria-live="polite" data-empty="${d.empty}"></ol></div></div>`;
  mxAll("#kaBox [data-t]").forEach(b=>b.onclick=()=>kaRun(b.dataset.t));
  $("#kaReset").onclick=()=>{kaHas=new Set(["macro"]);kaRender();refocus($("#kaBox"),"#kaReset")};
  kaShelf();kaRO.disconnect();kaRO.observe($("#kaDg"));kaDraw();
}
function kaShelf(){const d=MX[lang].ka;mxAll("#kaBox .mx-ktb").forEach(b=>{const on=kaHas.has(b.dataset.t);b.classList.toggle("in",on);b.querySelector("small").textContent=on?d.in:d.out})}
function kaDraw(){
  const dg=$("#kaDg"),W=dg&&Math.floor(dg.clientWidth);if(!W)return;
  const v=W<560,g=kaGeo(W,kaMeas(v),v),d=MX[lang].ka,H=Math.ceil(g.H);
  const lab=(k,i,[,,lx,ly,a])=>`<text x="${lx}" y="${ly}" text-anchor="${a}"><tspan class="mx-knum">0${i+1}</tspan><tspan class="mx-knm" dx="8">${d.n[k]}</tspan></text>`;
  const port=(k,[x,y])=>{const X=Math.round(x),Y=Math.round(y);return `<rect class="mx-kport" x="${X-4.5}" y="${Y-4.5}" width="10" height="10"/>`+(k==="d"?`<rect class="mx-kpin" x="${X-1}" y="${Y-1}" width="3" height="3"/>`:"")};
  const el=(t,e,[x,y,a])=>`<text class="mx-kel" data-for="${e}" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
  dg.innerHTML=`<svg class="${v?"v":""}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    ${Object.entries(g.edges).map(([e,a])=>`<g class="mx-ke" data-e="${e}"><path class="mx-kw" d="${kaPath(a)}"/><path class="mx-kar" d="${kaArrow(a)}"/></g>`).join("")}
    <path class="mx-krun" d="M0 0"/>${el(d.hit,"di",g.hit)}${el(d.miss,"dr",g.miss)}
    ${KA_ORDER.map((k,i)=>`<g class="mx-kn" data-n="${k}">${port(k,g.nodes[k])}${lab(k,i,g.nodes[k])}</g>`).join("")}
    <rect class="mx-kpk" x="-3.5" y="-3.5" width="7" height="7"/></svg>`;
  kaPaint();
}
// only the current step is filled; passed steps get an accent outline; lit edges turn accent
function kaPaint(){
  const s=$("#kaDg svg");if(!s)return;
  mxAll(".mx-ke",s).forEach(g=>g.classList.toggle("on",kaLit.has(g.dataset.e)));
  mxAll(".mx-kel",s).forEach(t=>t.classList.toggle("on",kaLit.has(t.dataset.for)));
  mxAll(".mx-kn",s).forEach(g=>{const n=g.dataset.n;g.classList.toggle("on",n===kaActive);g.classList.toggle("done",n!==kaActive&&kaDone.has(n))});
}
// the one motion: a 7px square runs the edge and the accent line draws in behind it (skipped under reduced motion)
function kaTravel(e,id){
  if(mxRM.matches)return Promise.resolve();
  return new Promise(res=>{const t0=performance.now(),D=650;
    const f=now=>{const s=$("#kaDg svg"),b=s&&s.querySelector(`[data-e="${e}"] .mx-kw`);if(!b)return res();
      const run=s.querySelector(".mx-krun"),pk=s.querySelector(".mx-kpk"),k=Math.min(1,(now-t0)/D),t=1-Math.pow(1-k,3),len=b.getTotalLength(),pt=b.getPointAtLength(len*t),over=id!==kaId||k===1;
      run.setAttribute("d",b.getAttribute("d"));run.style.strokeDasharray=len;run.style.strokeDashoffset=over?len:len*(1-t);
      pk.style.opacity=over?0:1;pk.setAttribute("transform",`translate(${pt.x} ${pt.y})`);
      over?res():requestAnimationFrame(f)};
    requestAnimationFrame(f)});
}
async function kaRun(topic){
  if(kaBusy)return;kaBusy=true;
  const id=++kaId,d=MX[lang].ka,t=d.topics[topic],log=$("#kaLog"),btn=$(`#kaBox [data-t="${topic}"]`);
  const live=()=>{if(id!==kaId)throw 0};
  const at=async(n,edge,txt,cls)=>{
    if(edge){await kaTravel(edge,id);live();kaLit.add(edge)}
    if(kaActive&&kaActive!==n)kaDone.add(kaActive);
    kaActive=n;kaPaint();if(txt)mxLog(log,txt,cls);await mxSleep(edge?450:700);live()};
  kaLit=new Set();kaDone=new Set();kaActive=null;kaPaint();log.innerHTML="";btn.classList.add("go");
  try{
    await at("q",null,mxF(d.q,{t}));
    await at("d","qd",null);
    if(kaHas.has(topic)){await at("d",null,d.h,"ok");await at("i","di",d.i);mxLog(log,d.dh,"ok")}
    else{await at("d",null,d.m,"bad");await at("r","dr",mxF(d.r,{t}));await at("i","ri",d.i);await at("w","iw",mxF(d.w,{t}),"ok");kaHas.add(topic);kaShelf();await at("q","wq",null);mxLog(log,d.dm,"ok")}
    kaBusy=false;btn.classList.remove("go");
  }catch(e){if(e!==0)throw e}
}
addEventListener("DOMContentLoaded",()=>document.fonts.ready.then(()=>kaDraw()));  // re-measure labels once the real fonts are in (after main.js has defined $)
