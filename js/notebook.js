/* Dev-logbook layer: receipt card (numbers computed from the project data) and the throwable-letters footer. */

function renderReceipt(){
  const R=T[lang].rc, all=ERAS.flatMap(e=>e.items);
  const tiers=["A","B","C"].map(k=>[R[k],all.filter(p=>p.t===k).length]).filter(([,n])=>n);
  const commits=all.map(p=>+((p.st.match(/([\d,]+) commits/)||[])[1]||"0").replace(/,/g,"")).filter(Boolean);
  const rows=[[R.p,all.length],[R.e,ERAS.length],...tiers,
    [`${R.c} · ${commits.length} ${R.cs}`,commits.reduce((a,b)=>a+b,0).toLocaleString(lang==="zh"?"zh-TW":"en-US")]];
  $("#receipt").innerHTML=`<div class="rc-h"><span>${R.t}</span><span>${new Date().toISOString().slice(0,10)}</span></div>
    ${rows.map(([k,v],i)=>`<div class="rc-r" style="--i:${i}"><span>${k}</span><b>${v}</b></div>`).join("")}
    <div class="rc-f" style="--i:${rows.length}">${R.ok}</div>`;
}

/* Footer toy: one DOM tile per project (its short code); Matter.js (self-hosted, loaded only when the footer is near) moves them.
   Double-click / double-tap or Enter/Space on a tile jumps to that project's card. */
let toyRun=null;
function nameToy(){
  const toy=$("#toy"); toy.setAttribute("aria-label",T[lang].toyL);
  toy.querySelectorAll(".tl").forEach(el=>{const p=ERAS.flatMap(e=>e.items).find(x=>"p-"+slug(x.k)===el.dataset.p);
    el.title=p[lang][0]; el.setAttribute("aria-label",`${p.code}: ${p[lang][0]}`)});
}
function buildToyTiles(){
  const toy=$("#toy");
  toy.querySelectorAll(".tl").forEach(n=>n.remove());
  // CIP / TimePulse / Logos wear their own sites' colours; the rest get orange or ink from a fixed hash of the code
  const own={CIP:"cip",TP:"tp",Logos:"logos"}, hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
  ERAS.flatMap(e=>e.items).forEach(p=>toy.insertAdjacentHTML("beforeend",
    `<button type="button" class="tl" data-c="${own[p.code]||(hash(p.code)%2?"acc":"ink")}" data-p="p-${slug(p.k)}">${p.code}</button>`));
  nameToy();
}
function jumpToProject(id){
  const card=document.getElementById(id); if(!card) return;
  if(card.classList.contains("hide")){  // a tier filter hides it: clear the filter first
    ["A","B","C","D"].forEach(k=>filter.add(k));
    document.querySelectorAll(".legend button").forEach(b=>b.setAttribute("aria-pressed",filter.has(b.dataset.k)));
    applyFilter();
  }
  const smooth=!matchMedia("(prefers-reduced-motion: reduce)").matches;
  // measure without the .reveal slide-in offset, and use a sticky card's natural slot (its marker), so the card lands below the header
  const strip=card.closest(".strip"); if(strip&&strip.scrollWidth>strip.clientWidth) strip.scrollTo({left:card.offsetLeft-strip.firstElementChild.offsetLeft});
  const cs=getComputedStyle(card), mark=card.previousElementSibling?.classList.contains("mark")?card.previousElementSibling:card.parentElement;
  const top=cs.position==="sticky"?mark.getBoundingClientRect().top+scrollY-parseFloat(cs.top)
    :card.getBoundingClientRect().top+scrollY-new DOMMatrix(cs.transform).m42-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0);
  scrollTo({top,behavior:smooth?"smooth":"auto"});
  card.tabIndex=-1; card.focus({preventScroll:true});
}
// keyboard focus inside a stacked (sticky) card can land under the card stacked on top of it: bring that card to its own slot first
document.addEventListener("focusin",e=>{
  const el=e.target, card=el.closest?.(".bento .card");
  if(!card||!el.matches(":focus-visible")||getComputedStyle(card).position!=="sticky") return;
  const mark=card.previousElementSibling?.classList.contains("mark")?card.previousElementSibling:card.parentElement;
  const top=mark.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(card).top);
  if(Math.abs(top-scrollY)>1) scrollTo({top,behavior:"instant"});
});
function startToy(){
  const toy=$("#toy"), {Engine,Bodies,Composite,Mouse,MouseConstraint,Body}=Matter;
  toyRun?.stop();
  const W=toy.clientWidth, H=toy.clientHeight, engine=Engine.create();
  const tiles=[...toy.querySelectorAll(".tl")], half=tiles.map(el=>[el.offsetWidth/2,el.offsetHeight/2]);
  let x=8, y=8, rowH=0;
  const bodies=tiles.map((el,i)=>{  // start packed in rows inside the box, then fall
    const [hw,hh]=half[i];
    if(x+hw*2>W-8){x=8;y+=rowH+6;rowH=0}
    const b=Bodies.rectangle(x+hw, Math.min(y+hh,H-hh), hw*2, hh*2, {restitution:.35, friction:.4, frictionAir:.012});
    x+=hw*2+8+Math.random()*16; rowH=Math.max(rowH,hh*2);
    Body.setAngle(b,(Math.random()-.5)*.3);
    return b;
  });
  const wall={isStatic:true}, TH=400;  // thick invisible walls on all four sides so throws can't tunnel out
  Composite.add(engine.world,[...bodies,
    Bodies.rectangle(W/2,H+TH/2,W+2*TH,TH,wall), Bodies.rectangle(W/2,-TH/2,W+2*TH,TH,wall),
    Bodies.rectangle(-TH/2,H/2,TH,H+2*TH,wall), Bodies.rectangle(W+TH/2,H/2,TH,H+2*TH,wall)]);
  const mouse=Mouse.create(toy);
  // let the page keep scrolling over the toy
  ["mousewheel","DOMMouseScroll","wheel"].forEach(n=>mouse.element.removeEventListener(n,mouse.mousewheel));
  Composite.add(engine.world,MouseConstraint.create(engine,{mouse,constraint:{stiffness:.2,render:{visible:false}}}));
  toy.classList.add("live");
  let raf=0, on=true;
  const tick=()=>{
    Engine.update(engine,1000/60);
    bodies.forEach((b,i)=>{const el=tiles[i], [hw,hh]=half[i], {x,y}=b.position;
      // ponytail: last-resort clamp if a very hard throw still slips past a wall in one step
      if(x<0||x>W||y<0||y>H){Body.setPosition(b,{x:Math.min(W-hw,Math.max(hw,x)),y:Math.min(H-hh,Math.max(hh,y))});Body.setVelocity(b,{x:0,y:0})}
      el.style.transform=`translate(${b.position.x-hw}px,${b.position.y-hh}px) rotate(${b.angle}rad)`});
    if(on) raf=requestAnimationFrame(tick);
  };
  tick();
  const vis=new IntersectionObserver(([e])=>{ if(e.isIntersecting&&!on){on=true;tick()} else if(!e.isIntersecting){on=false;cancelAnimationFrame(raf)} });
  vis.observe(toy);
  toyRun={engine,bodies,W,H,stop(){on=false;cancelAnimationFrame(raf);vis.disconnect();Engine.clear(engine);Mouse.clearSourceEvents?.(mouse)}};
}
function initToy(){
  const toy=$("#toy"), cap=$("#toyCap");
  buildToyTiles();
  // keyboard: Enter/Space fire a click with detail 0; mouse clicks (detail >= 1) are left to drag/throw
  toy.addEventListener("click",e=>{const el=e.target.closest(".tl"); if(el&&e.detail===0) jumpToProject(el.dataset.p)});
  // double-click / double-tap from pointer events, because Matter cancels touchstart (no native dblclick on touch).
  // A press that moved (a drag or throw) never counts.
  let down=null, last=null;
  toy.addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY}});
  toy.addEventListener("pointerup",e=>{
    const el=e.target.closest(".tl"), still=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8;
    if(!el||!still){last=null;return}
    if(last&&last.el===el&&e.timeStamp-last.t<450){last=null;jumpToProject(el.dataset.p)} else last={el,t:e.timeStamp};
  });
  const show=e=>{const el=e.target.closest?.(".tl"); cap.textContent=el?el.title:""};
  toy.addEventListener("pointerover",show); toy.addEventListener("focusin",show);
  toy.addEventListener("pointerleave",()=>cap.textContent=""); toy.addEventListener("focusout",()=>cap.textContent="");
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;  // tiles stay as a static wrapped row
  const load=new IntersectionObserver(([e])=>{
    if(!e.isIntersecting) return;
    load.disconnect();
    const s=document.createElement("script"); s.src="js/vendor/matter.min.js"; s.onload=startToy; document.head.appendChild(s);
  },{rootMargin:"300px 0px"});
  load.observe(toy);
  let t, w=innerWidth;  // width only: mobile URL-bar show/hide fires resize while scrolling
  addEventListener("resize",()=>{ if(innerWidth===w) return; w=innerWidth; clearTimeout(t);t=setTimeout(()=>{ if(window.Matter){buildToyTiles();startToy()} },300)});
}

const baseRenderNB=render;
render=function(){ baseRenderNB(); renderReceipt(); nameToy(); };
renderReceipt();
initToy();
document.documentElement.classList.remove("js-pending");  // first render done: show the shell (see index.html)
