/* Era 01 demo launch. Each compact card's demo button (main.js card()) plays a short rocket launch, and the demo flies
   out of it into a floating dev-log panel (<dialog>, top layer, so it sits above the floating timeline). A tablist in the
   title bar switches between the six demos. Demo renderers live in js/demos.js; strings in main.js U and content.js T.
   Loaded after main.js: uses its $, $$, RM, lang, U, PAGE, ERAS. */
const DEMOS={pos:renderPOS,crw:renderCRW,bdg:renderBDG,knn:renderKNN,lin:renderLIN,l2:renderL2};
const CARDS=PAGE.filter(o=>o.e===ERAS[0]);

/* ---------- launch: rocket on the button, then the panel flies out of it ---------- */
const dlg=$("#dlg"), EASE="cubic-bezier(.22,1,.36,1)";
const LIFT=200, FLY=380, LAND=320;  // ms: panel leaves once the arrow is airborne, flight out (total ≈ 580ms), flight back in
let opener=null, closing=false, downOnBackdrop=false;

// ignition squeeze + the arrow lifts off on a hairline exhaust trail with a few accent sparks
function rocket(btn){
  if(RM.matches) return;
  btn.animate([{transform:"scale(1)"},{transform:"scale(.93,.9)",offset:.45},{transform:"scale(1)"}],{duration:300,easing:"cubic-bezier(.3,0,.2,1)"});
  const rk=btn.querySelector(".rk"), b=btn.getBoundingClientRect(), g=rk.getBoundingClientRect();
  const x=g.left-b.left+g.width/2, y=g.bottom-b.top-3;
  // squat, accelerate up and burn out by ~360ms, then drop back into place from below
  rk.animate([{transform:"none",opacity:1,easing:"ease-out"},{transform:"translateY(2px)",opacity:1,offset:.18,easing:"cubic-bezier(.45,0,.8,.5)"},
    {transform:"translateY(-30px)",opacity:0,offset:.6},{transform:"translateY(9px)",opacity:0,offset:.61,easing:EASE},{transform:"none",opacity:1}],{duration:600});
  const add=(cls,kf,o)=>{const n=document.createElement("i");n.className=cls;n.style.left=x+"px";n.style.top=y+"px";btn.append(n);n.animate(kf,{fill:"both",...o}).finished.then(()=>n.remove(),()=>n.remove())};
  add("ex tr",[{transform:"translateY(0) scaleY(0)",opacity:1},{transform:"translateY(-26px) scaleY(1)",opacity:.9,offset:.65},{transform:"translateY(-38px) scaleY(.2)",opacity:0}],
    {duration:340,delay:100,easing:"cubic-bezier(.55,0,.75,.2)"});
  for(let i=0;i<5;i++){const dx=(i-2)*4+(Math.random()-.5)*4, dy=7+Math.random()*9;
    add("ex",[{transform:"translate(-50%,0) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${dx}px),${dy}px) scale(.4)`,opacity:0}],
      {duration:320+Math.random()*120,delay:90+i*18,easing:"cubic-bezier(.2,.7,.3,1)"})}
}
// FLIP: the panel sits at its final spot; out = grow from r (the arrow's apex), in = shrink into r (the button)
function fly(r,out){
  const parts=[...dlg.children];
  if(RM.matches){const o={duration:160,fill:"both",direction:out?"normal":"reverse"};
    return Promise.all([anim(dlg,[{opacity:0},{opacity:1}],o),anim(dlg,[{opacity:0},{opacity:1}],{...o,pseudoElement:"::backdrop"})].map(a=>a.finished)).catch(()=>{})}
  const d=dlg.getBoundingClientRect();
  const from=`translate(${r.left-d.left}px,${r.top-d.top}px) scale(${r.width/d.width},${r.height/d.height})`;
  const o={duration:out?FLY:LAND,delay:out?LIFT:0,easing:out?EASE:"cubic-bezier(.6,0,.8,.3)",fill:"both"};
  const fwd=out?k=>k:k=>[...k].reverse();
  return Promise.all([
    anim(dlg,fwd([{transform:from,opacity:.5},{transform:"none",opacity:1}]),o),
    anim(dlg,fwd([{opacity:0},{opacity:1}]),{...o,easing:"linear",pseudoElement:"::backdrop"}),
    ...parts.map(n=>anim(n,fwd([{opacity:0},{opacity:0,offset:out?.45:.4},{opacity:1}]),{...o,easing:"linear"}))  // content on linear time: hidden while the box is squashed
  ].map(a=>a.finished)).catch(()=>{});  // cancelled by a newer open / close
}
// panel animations are tracked so they can be dropped (fill:both) without touching the demos' own CSS animations
const mine=new Set(), anim=(n,kf,o)=>{const a=n.animate(kf,o);mine.add(a);return a};
const clearAnims=()=>{mine.forEach(a=>a.cancel());mine.clear()};
// project switcher in the title bar: tablist, one tab stop (roving tabindex), built per open so it follows the language
function buildTabs(){const tl=$("#dlgTabs");tl.setAttribute("aria-label",U[lang].tabs);
  tl.innerHTML=CARDS.map(o=>`<button type="button" role="tab" id="dt-${o.p.demo}" data-demo="${o.p.demo}" aria-controls="demo" aria-label="${o.p.code} ${T[lang].dmTab[o.p.demo]}" title="${T[lang].dmTab[o.p.demo]}">${o.p.code}</button>`).join("")}
function fill(o){const t=T[lang];
  $$("#dlgTabs [role=tab]").forEach(b=>{const on=b.dataset.demo===o.p.demo;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
  $("#demo").setAttribute("aria-labelledby","dt-"+o.p.demo);
  $("#dlgT").innerHTML=`<b>${o.obs} · ${o.p.code}</b> <span>${t.dmTab[o.p.demo]}</span>`;
  $("#dlgX").setAttribute("aria-label",U[lang].close);
  $("#dlgF").innerHTML=`<span class="src"><span>${U[lang].src}</span><span>${U[lang].date}</span></span>`;
  const el=$("#demo");el.innerHTML="";DEMOS[o.p.demo](el);$(".dlg-b").scrollTop=0;
}
const expand=(btn,on)=>btn?.setAttribute("aria-expanded",on);
function openDemo(btn){
  if(closing) return;
  const o=CARDS.find(x=>x.p.demo===btn.dataset.demo);
  if(dlg.open){if(btn!==opener){rocket(btn);swap(o)}return}
  opener=btn;expand(btn,true);buildTabs();fill(o);
  const g=btn.querySelector(".rk").getBoundingClientRect();  // measured before the lift starts
  dlg.showModal();$("#dt-"+o.p.demo).focus();  // land on the current tab: arrows switch demos straight away
  rocket(btn);
  fly(RM.matches?g:new DOMRect(g.left,g.top-14,g.width,g.height),true);  // ends at rest (fill:both), cleared by the next swap / close
}
// switch demo inside the open panel (title-bar tab, or another card's button via the backdrop): cross-fade + height ease.
// opener follows the demo showing, so close flies back into (and focuses) that project's card button.
let swapN=0;
async function swap(o){
  const btn=$$(".try").find(b=>b.dataset.demo===o.p.demo);
  expand(opener,false);opener=btn;expand(btn,true);
  const my=++swapN, parts=[$("#dlgT"),$(".dlg-b"),$("#dlgF")];  // the tab row and close button stay put
  if(!RM.matches) await Promise.all(parts.map(n=>anim(n,[{opacity:1},{opacity:0}],{duration:120,fill:"forwards"}).finished)).catch(()=>{});
  if(my!==swapN||!dlg.open) return;  // a newer switch (fast arrow keys) or a close took over
  const h0=dlg.offsetHeight;fill(o);const h1=dlg.offsetHeight;
  clearAnims();
  if(RM.matches) return;
  anim(dlg,[{height:h0+"px"},{height:h1+"px"}],{duration:300,easing:EASE});
  parts.forEach(n=>anim(n,[{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:260,delay:80,easing:EASE,fill:"backwards"}));
}
async function closeDemo(){
  if(!dlg.open||closing) return;
  closing=true;clearAnims();swapN++;
  opener.scrollIntoView({block:"nearest",inline:"nearest"});  // after a switch the button may sit off-screen (phone strip, row 2)
  await fly(opener.getBoundingClientRect(),false);
  dlg.close();done();
}
// reset + focus back on the button that launched the current demo; also runs on a native close (a repeated Esc can skip cancel)
function done(){clearAnims();closing=false;if(opener){expand(opener,false);opener.focus({preventScroll:true});opener=null}}
dlg.addEventListener("close",()=>{if(!dlg.open)done()});  // the close event is queued: skip it if a new open already happened
dlg.addEventListener("cancel",e=>{e.preventDefault();closeDemo()});  // Esc
$("#dlgX").onclick=closeDemo;
// click on the backdrop (target = the dialog itself, outside its box): a demo button under the pointer swaps, anything else closes.
// pointerdown must also start on the backdrop, so a slider drag released outside the panel does not close it.
dlg.addEventListener("pointerdown",e=>{downOnBackdrop=e.target===dlg&&!inBox(e)});
const inBox=e=>{const r=dlg.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
dlg.addEventListener("click",e=>{
  if(e.target!==dlg||inBox(e)||!downOnBackdrop) return;
  const hit=$$(".try").find(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
  hit?openDemo(hit):closeDemo();
});
$("#dlgTabs").addEventListener("click",e=>{const b=e.target.closest("[role=tab]");if(b&&!closing&&b.getAttribute("aria-selected")!=="true")swap(CARDS.find(x=>x.p.demo===b.dataset.demo))});
// arrows / Home / End move and activate (roving tabindex)
$("#dlgTabs").addEventListener("keydown",e=>{const b=e.target.closest("[role=tab]");if(!b)return;
  const tabs=$$("#dlgTabs [role=tab]"),i=tabs.indexOf(b),j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(j==null)return;
  e.preventDefault();const n=tabs[(j+tabs.length)%tabs.length];n.focus();n.click()});
$("#obsList").addEventListener("click",e=>{const b=e.target.closest(".try");if(b)openDemo(b)});
// language switch re-renders the cards (main.js render): if the panel is open, re-point it at the new button and redraw it
$("#langBtn").addEventListener("click",()=>{if(!dlg.open||!opener)return;const d=opener.dataset.demo;
  opener=$$(".try").find(b=>b.dataset.demo===d);expand(opener,true);buildTabs();fill(CARDS.find(x=>x.p.demo===d))});
