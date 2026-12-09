/* ---------- timeline geometry: one equal segment per era, keyframes in page order (left to right as you scroll) ---------- */
const SEG=25, PAD=1.2;
function pos(p){
  const ei=ERAS.findIndex(e=>e.items.includes(p));
  const items=ERAS[ei].items;
  const n=items.length, i=items.indexOf(p);
  return ei*SEG + PAD + (SEG-2*PAD)*(i+1)/(n+1);
}

let lang="zh", filter=new Set(["A","B","C","D"]);
(function springEasing(){
  const k=400, c=20, w0=Math.sqrt(k), z=c/(2*w0), wd=w0*Math.sqrt(1-z*z), dur=.7, n=48;
  const x=t=>1-Math.exp(-z*w0*t)*(Math.cos(wd*t)+(z*w0/wd)*Math.sin(wd*t));
  const curve=`linear(${Array.from({length:n+1},(_,i)=>i===n?"1":x(dur*i/n).toFixed(4)).join(",")})`;
  if(CSS.supports("transition-timing-function",curve)){
    document.documentElement.style.setProperty("--spring",curve);
    document.documentElement.style.setProperty("--spring-d",dur+"s");
  }
})();
const $=s=>document.querySelector(s);

function card(p,i){
  const [title,desc]=p[lang];
  // real screenshots when we have them: main image in front, second peeks behind and swaps forward on hover
  const shot = p.widget ? `<div class="shell"><div class="demo" id="w-${p.widget}"></div></div>` : p.img
    ? `<div class="shell"><div class="frame shots">${p.img.map((src,i)=>`<img src="${src}" alt="${p[lang][0]}" width="1280" height="800" loading="lazy" class="${i?"back":"front"}">`).join("")}</div></div>`
    : `<div class="shell"><div class="frame"><span class="code">${p.code}</span></div></div>`;
  const link = p.url?`<a class="go" href="${p.url}" target="_blank" rel="noopener">${p.t==="A"&&!p.url.includes("github.com")?T[lang].visit:"GitHub"} ↗</a>`:"";
  const body = `<div class="meta"><span class="tier" data-t="${p.t}">${T[lang].tierShort[p.t]}</span></div>
    <h3>${title}</h3><p>${desc}</p><div class="stack">${p.st}</div>
    ${link}`;
  return {shot,body,link};
}

function render(){
  document.documentElement.lang = lang==="zh"?"zh-Hant":"en";
  document.querySelectorAll("[data-i]").forEach(el=>el.innerHTML=T[lang][el.dataset.i]);
  $("#lang").textContent = lang==="zh"?"EN":"中文";
  $("#lang").setAttribute("aria-label", lang==="zh"?"EN: switch to English":"中文：切換為中文");
  $(".skip").textContent = lang==="zh"?"跳到主要內容":"Skip to content";

  $("#legend").innerHTML = Object.entries(T[lang].tiers).map(([k,v])=>{
    const n=ERAS.flatMap(e=>e.items).filter(p=>p.t===k).length;
    if(!n) return "";
    return `<button aria-pressed="${filter.has(k)}" data-k="${k}"><span class="tier" data-t="${k}">${T[lang].tierShort[k]}</span><span>${v}</span><span class="n">${n}</span></button>`;
  }).join("");

  $("#eras").innerHTML = ERAS.map(e=>{
    const [h,s]=e[lang];
    let inner="";
    const vis=e.items;
    if(e.layout==="strip"){
      const ds=vis.filter(p=>p.demo);
      inner=`<div class="strip">${vis.map(p=>{const c=card(p);return `<article class="card reveal" id="p-${slug(p.k)}" data-t="${p.t}"><div class="big">${p.code}</div>${c.body}${p.demo?`<button class="try" data-demo="${p.demo}">${T[lang].try} ↓</button>`:""}</article>`}).join("")}</div>`
        + (ds.length?`<div class="stage reveal" id="stage"><div class="tabs" role="tablist" aria-label="Demo">${ds.map(p=>`<button role="tab" id="tab-${p.demo}" aria-controls="demo" data-demo="${p.demo}" aria-selected="${p.demo===demoTab}" tabindex="${p.demo===demoTab?0:-1}">${T[lang].dmTab[p.demo]}</button>`).join("")}</div><div class="shell"><div class="demo" id="demo" role="tabpanel" aria-labelledby="tab-${demoTab}"></div></div></div>`:"");
    }else if(e.layout==="duo"){
      inner=`<div class="duo">${vis.map(p=>{const c=card(p);return `<article class="card reveal" id="p-${slug(p.k)}" data-t="${p.t}"><div class="cb">${c.body}</div>${c.shot}</article>`}).join("")}</div>`;
    }else if(e.layout==="bento"){
      const n=vis.length, names=vis.map((_,i)=>`--card-${i}`).join(",");
      inner=`<div class="bento" style="timeline-scope:${names}">${vis.map((p,i)=>{const c=card(p),[title,desc]=p[lang];
        return `${i?`<i class="mark" style="view-timeline-name:--card-${i}"></i>`:""}<article class="card" id="p-${slug(p.k)}" data-t="${p.t}" style="--index:${i}${i<n-1?`;--next:--card-${i+1}`:""}">
          <header class="ix"><span class="no">${String(i+1).padStart(2,"0")}</span><span class="tier" data-t="${p.t}">${T[lang].tierShort[p.t]}</span><h3>${title}</h3><span class="stack">${p.st}</span>${c.link}</header>
          <p>${desc}</p>${c.shot}</article>`}).join("")}</div>`;
    }else{
      const f=vis.filter(p=>p.feat), r=vis.filter(p=>!p.feat);
      inner=f.map((p,i)=>{const c=card(p);return `<article class="feature card reveal ${i%2?"flip":""}" id="p-${slug(p.k)}" data-t="${p.t}">${c.shot}<div>${c.body}</div></article>`}).join("")
           +`<div class="rows">${r.map(p=>{const c=card(p);return `<article class="card reveal ${p.w||""}" id="p-${slug(p.k)}" data-t="${p.t}">${c.body}${p.widget?c.shot:""}</article>`}).join("")}</div>`;
    }
    return `<section class="era" id="${e.id}"><div class="era-head reveal"><h2>${h}</h2><p>${s}</p></div>${inner}</section>`;
  }).join("");

  $("#pipe").innerHTML = `<div class="pulse"></div>`+PIPE[lang].map(([r,h,p])=>`<div class="node"><div class="role">${r}</div><h3>${h}</h3><p>${p}</p></div>`).join("");
  $("#kb").innerHTML = KB[lang].map(([h,p])=>`<div class="card reveal"><h3>${h}</h3><p>${p}</p></div>`).join("");

  renderH1(); buildTrack(); applyFilter(); observe(); renderDemo(); renderTPSI(); renderSOL(); renderALT(); renderMACRO(); renderTour("logos"); renderTour("tp"); renderTour("cip");
}
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-");

function renderH1(){
  const lines=T[lang].h1.split(/<br[^>]*>/).map(s=>s.trim()), byWord=lang==="en";
  let i=0;
  // <em> = highlighter, <u> = hand-drawn circle
  const circle=`<svg class="circ-svg" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M18 44c4-22 52-34 98-32s80 14 76 34-46 30-96 28S10 66 16 40c4-16 36-28 72-30"/></svg>`;
  $("#h1").innerHTML=lines.map(line=>`<span class="ln">${line.split(/(<em>.*?<\/em>|<u>.*?<\/u>)/).filter(Boolean).map(part=>{
    const em=part.startsWith("<em>"), u=part.startsWith("<u>"), text=part.replace(/<\/?(em|u)>/g,"");
    const units=(byWord?text.split(/(\s+)/):[...text]).filter(Boolean)
      .map(u=>/^\s+$/.test(u)?" ":`<span class="w" aria-hidden="true"><span style="--i:${i++}">${u}</span></span>`).join("");
    return em?`<em>${units}</em>`:u?`<span class="circ">${units}${circle}</span>`:units;
  }).join("")}</span>`).join("");
  $("#h1").setAttribute("aria-label",lines.join(byWord?" ":"").replace(/<[^>]+>/g,""));
}

function buildTrack(){
  const tr=$("#track");
  tr.querySelectorAll(".seg,.kf,.era-band").forEach(n=>n.remove());
  if(!tr.querySelector(".prog")) tr.insertAdjacentHTML("afterbegin",'<span class="prog" aria-hidden="true"></span>');
  ERAS.forEach((e,i)=>{
    const a=i*SEG+PAD;
    tr.insertAdjacentHTML("beforeend",`<a class="seg" data-e="${e.id}" data-n="${String(i+1).padStart(2,"0")}" href="#${e.id}" style="left:${a}%"><span class="full">${e[lang][0]}</span><span class="short">${e.sh[lang]}</span></a><span class="era-band" data-e="${e.id}" style="left:${a}%;width:${SEG-2*PAD}%"></span>`);
  });
  ERAS.forEach(e=>e.items.forEach(p=>{
    tr.insertAdjacentHTML("beforeend",`<a class="kf" href="#p-${slug(p.k)}" aria-label="${p[lang][0]}" data-p="p-${slug(p.k)}" data-t="${p.t}" style="left:${pos(p)}%"><span class="tip">${p[lang][0]}</span></a>`);
  }));
}


function applyFilter(){
  document.querySelectorAll("article[data-t], .kf[data-t]").forEach(el=>el.classList.toggle("hide",!filter.has(el.dataset.t)));
  // a demo tab follows its project card; the stage goes when none of its cards are shown
  document.querySelectorAll(".stage").forEach(st=>{
    const tabs=[...st.querySelectorAll('[role="tab"]')];
    tabs.forEach(t=>t.classList.toggle("hide",!!document.querySelector(`.try[data-demo="${t.dataset.demo}"]`)?.closest("article").classList.contains("hide")));
    const vis=tabs.filter(t=>!t.classList.contains("hide"));
    st.classList.toggle("hide",!vis.length);
    if(vis.length&&!vis.some(t=>t.dataset.demo===demoTab)) vis[0].click();
  });
  document.querySelectorAll(".bento").forEach(b=>{
    const vis=[...b.querySelectorAll(".card")].filter(c=>!c.classList.contains("hide"));
    b.style.setProperty("--n",vis.length);
    vis.forEach((c,i)=>{
      const next=vis[i+1]?.previousElementSibling;
      c.style.setProperty("--index",i);
      next?c.style.setProperty("--next",next.style.viewTimelineName):c.style.removeProperty("--next");
      c.classList.toggle("is-last",!next);
    });
  });
}

let io, io2;
function observe(){
  io?.disconnect(); io2?.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);} }),{threshold:.15});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
  // playhead follows the project currently in view (motion = "where in time am I")
  const inBand=new Set();
  io2=new IntersectionObserver(es=>{
    es.forEach(e=>e.isIntersecting?inBand.add(e.target):inBand.delete(e.target));
    const top=[...document.querySelectorAll("article[id^='p-']")].filter(a=>inBand.has(a)).at(-1);
    if(hoverMQ.matches&&document.querySelector(".strip .card:hover,.strip .card:focus-within")) return;  // a hovered / focused era-I card owns the playhead
    if(top) setActive(top);
    else if(inBand.has($(".hero"))) setActive(null);  // back on the hero: clear the playhead
  },{rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("article[id^='p-'], .hero").forEach(el=>io2.observe(el));
}
/* desktop floating timeline (CSS hides it >=1024px): peek near the top edge, flash 1.5s when the marker moves */
const deskMQ=matchMedia("(min-width:1024px)"), hoverMQ=matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
let lastActive=null, flashT;
function flashTrack(){
  if(!deskMQ.matches) return;
  $("#track").classList.add("flash"); clearTimeout(flashT);
  flashT=setTimeout(()=>$("#track").classList.remove("flash"),1500);
}
addEventListener("mousemove",e=>$("#track").classList.toggle("peek",e.clientY<72),{passive:true});
document.documentElement.addEventListener("mouseleave",()=>$("#track").classList.remove("peek"));
// era I cards sit side by side on desktop, so hover / keyboard focus (not scroll) picks the playhead target
["mouseover","focusin"].forEach(t=>document.addEventListener(t,e=>{
  const c=e.target.closest?.(".strip .card"); if(c&&hoverMQ.matches&&c.id!==lastActive) setActive(c);
}));
function setActive(el){
    if(!el){
      lastActive=null;
      $("#phl").textContent=""; $("#track .prog").style.transform="scaleX(0)";
      document.querySelectorAll(".kf.on,.era-band.on,.seg.on").forEach(n=>n.classList.remove("on"));
      return;
    }
    const id=el.id, p=ERAS.flatMap(x=>x.items).find(x=>"p-"+slug(x.k)===id);
    if(!p) return;
    $("#ph").style.left=pos(p)+"%";
    $("#track .prog").style.transform=`scaleX(${pos(p)/100})`;
    // keep the label inside the bar at both ends
    $("#phl").style.transform=`translateX(${pos(p)<15?-8:pos(p)>85?-92:-50}%)`;
    $("#phl").textContent=p[lang][0];
    if(id!==lastActive){ lastActive=id; flashTrack(); }
    document.querySelectorAll(".kf").forEach(k=>k.classList.toggle("on",k.dataset.p===id));
    const era=el.closest(".era")?.id;
    document.querySelectorAll(".era-band,.seg").forEach(b=>b.classList.toggle("on",b.dataset.e===era));
}

document.addEventListener("click",e=>{
  const b=e.target.closest(".legend button"); if(!b) return;
  const k=b.dataset.k; filter.has(k)&&filter.size>1?filter.delete(k):filter.add(k);
  b.setAttribute("aria-pressed",filter.has(k)); applyFilter();
});
// email is stored reversed in data-m and only assembled on click (Enter on a focused <a> fires click too)
$("[data-m]").onclick=e=>{
  e.preventDefault();
  const [u,d]=e.currentTarget.dataset.m.split("|").map(x=>[...x].reverse().join(""));
  location.href="mailto:"+u+"@"+d;
};
$("#lang").onclick=()=>{lang=lang==="zh"?"en":"zh";render()};
$("#theme").onclick=()=>{
  const r=document.documentElement, d=r.dataset.theme==="dark";
  r.dataset.theme=d?"light":"dark"; $("#theme").textContent=d?"Dark":"Light";
  $("#theme").setAttribute("aria-label",(d?"Dark":"Light")+" theme");
  $('meta[name="theme-color"]').content=d?"#F4F1EA":"#141413";
};
new IntersectionObserver(([e])=>e.target.classList.toggle("run",e.isIntersecting)).observe($("#pipe"));
render();
// re-observe pipe after re-render
new IntersectionObserver(([e])=>$("#pipe").classList.toggle("run",e.isIntersecting)).observe($("#method"));
