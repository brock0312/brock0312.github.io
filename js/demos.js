/* Interactive demo widgets. Data they show is either synthetic (labelled demo data) or copied from the original project. */
/* ---------- POS demo: synthetic data, same views as the 2020 Dash app ---------- */
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const MONTHS=["2019.08","2019.09","2019.10","2019.11","2019.12","2020.01","2020.02","2020.03","2020.04","2020.05"];
const demoState={b:0,s:0,m:0};
function salesSeries(b,s,meal){
  const r=rng(b*100+s*10+meal+1), base=[380,160,90][meal]*(1+b*.25+s*.1);
  return MONTHS.map((_,i)=>{const covid=i>=6?(meal===2?1.35:.62):1;return Math.round(base*(0.85+r()*.3)*covid)*1000});
}
function payMix(month){
  return [0,1,2,3].map(reg=>{const r=rng(month*7+reg+11);const w=[3+r()*2,2.5+r()*1.5,.6+month*.18+r(),1+month*.12+r(),.3+r()*.4];const t=w.reduce((a,b)=>a+b);return w.map(x=>x/t)});
}
let demoTab="pos";
function renderDemo(){
  const el=$("#demo"); if(!el) return;
  document.querySelectorAll(".tabs button").forEach(b=>{const on=b.dataset.demo===demoTab;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
  el.setAttribute("aria-labelledby","tab-"+demoTab);
  ({pos:renderPOS,crw:renderCRW,bdg:renderBDG,knn:renderKNN,lin:renderLIN,l2:renderL2})[demoTab](el);
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-demo]"); if(!b) return;
  demoTab=b.dataset.demo; renderDemo();
  if(b.classList.contains("try")) $("#stage").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
});

// tablist keyboard: arrows / Home / End move and activate (roving tabindex)
document.addEventListener("keydown",e=>{
  const b=e.target.closest?.('[role="tab"]'); if(!b) return;
  const tabs=[...b.parentElement.children].filter(t=>!t.classList.contains("hide")), i=tabs.indexOf(b);
  const j={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key]; if(j==null) return;
  e.preventDefault(); const t=tabs[(j+tabs.length)%tabs.length]; t.click(); t.focus();
});

/* CRW: 2019 Tkinter + BeautifulSoup showtime scraper. Same flow: pick a time window, list showtimes per cinema, rank by rating. */
const CRW_DATA=(()=>{const r=rng(2019);return [0,1,2].map(c=>[0,1,2,3,4,5].filter(()=>r()>.35).map(m=>({m,times:Array.from({length:3+Math.floor(r()*4)},()=>{const t=600+Math.floor(r()*168)*5;return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")}).sort()})))})();
const CRW_STARS=[4.5,3.9,4.2,3.6,4.4,4.0];
const crwState={from:"12:00",to:"16:00"};
function renderCRW(el){
  const D=T[lang].crw;
  el.innerHTML=`<div class="demo-ctl"><label>${D.from} <input type="time" id="cF" step="300" value="${crwState.from}"></label><label>${D.to} <input type="time" id="cT" step="300" value="${crwState.to}"></label><span class="tag">${D.tag}</span></div>
    <div class="crw"><div id="cOut"></div><div><h4>${D.rank}</h4><div class="rank" id="cRank"></div></div></div>`;
  const draw=()=>{
    const {from,to}=crwState, showing=new Set();
    // ponytail: string compare on zero-padded HH:MM, exactly what the 2019 code did
    $("#cOut").innerHTML=CRW_DATA.map((list,c)=>{
      const rows=list.map(x=>({...x,ok:x.times.filter(t=>t>=from&&t<=to)})).filter(x=>x.ok.length);
      rows.forEach(x=>showing.add(x.m));
      return `<div class="cin"><h4>${D.cinemas[c]}</h4>${rows.length?rows.map(x=>`<div class="mv"><span>${D.movies[x.m]}</span><span class="chips">${x.ok.map(t=>`<span>${t}</span>`).join("")}</span></div>`).join(""):`<div class="no">${D.none}</div>`}</div>`;
    }).join("");
    $("#cRank").innerHTML=CRW_STARS.map((s,m)=>[s,m]).sort((a,b)=>b[0]-a[0]).map(([s,m])=>`<div class="${showing.has(m)?"":"off"}"><b>${s.toFixed(1)}</b><span>${D.movies[m]}</span></div>`).join("");
  };
  draw();
  $("#cF").oninput=e=>{crwState.from=e.target.value||"00:00";draw()};
  $("#cT").oninput=e=>{crwState.to=e.target.value||"23:59";draw()};
}

/* BDG: 2019 stock event study. n-day moves beyond r%, 5/20-day MA crosses, event days matched to news. */
const BDG_PRICES=[2016,2017].map(y=>{const r=rng(y);let v=y===2016?182:236;return Array.from({length:244},()=>{const shock=r()<.04?(r()-.45)*.12:0;v=Math.max(40,v*(1+(r()-.5)*.035+shock));return v})});
const bdgState={y:0,n:3,r:3,ma:true};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function bdgEvents(v,n,r){
  const up=[],down=[];
  for(let i=0;i<v.length-n;i++){const d=v[i+n]-v[i];if(Math.abs(d)/v[i]>=r){(d>0?up:down).push(i)}}
  // ponytail: collapse runs of overlapping windows into one event so the chart stays readable
  const thin=a=>a.filter((x,k)=>k===0||x-a[k-1]>n);
  return {up:thin(up),down:thin(down)};
}
function bdgCross(v,n){
  const out=[];let pm=mean(v.slice(0,20)),pw=mean(v.slice(15,20));
  for(let i=21;i<v.length;i++){const m=mean(v.slice(i-20,i)),w=mean(v.slice(i-5,i));
    if(((pm>pw&&m<=w)||(pm<pw&&m>=w))&&Math.abs(v[i-n]-v[i])/v[i-n]>.01) out.push(i);pm=m;pw=w}
  return out;
}
function renderBDG(el){
  const D=T[lang].bdg;
  el.innerHTML=`<div class="demo-ctl">
      <select id="bY" aria-label="${D.year}"><option value="0">2016</option><option value="1">2017</option></select>
      <label>${D.n} <input type="range" id="bN" min="1" max="10" value="${bdgState.n}" style="width:90px"><span class="mono" id="bNv"></span></label>
      <label>${D.r} <input type="range" id="bR" min="1" max="10" value="${bdgState.r}" style="width:90px"><span class="mono" id="bRv"></span></label>
      <label><input type="checkbox" id="bM" ${bdgState.ma?"checked":""}> ${D.ma}</label><span class="tag">${D.tag}</span></div>
    <div class="dgrid"><div><h4>${D.price}</h4><svg id="bC" viewBox="0 0 560 210"></svg></div>
      <div class="dside"><div class="stats" id="bS"></div><div><h4>${D.news}</h4><div class="news" id="bNews"></div></div></div></div>`;
  $("#bY").value=bdgState.y;
  const draw=()=>{
    const v=BDG_PRICES[bdgState.y], {up,down}=bdgEvents(v,bdgState.n,bdgState.r/100), cross=bdgCross(v,bdgState.n);
    $("#bNv").textContent=bdgState.n; $("#bRv").textContent=bdgState.r+"%";
    $("#bS").innerHTML=`<span><b>${up.length}</b>${D.up}</span><span><b>${down.length}</b>${D.down}</span><span><b>${cross.length}</b>${D.cross}</span>`;
    const lo=Math.min(...v)*.95, hi=Math.max(...v)*1.03, X=i=>40+i*(515/(v.length-1)), Y=p=>195-(p-lo)/(hi-lo)*185;
    const path=a=>a.map((p,i)=>p==null?"":`${i&&a[i-1]!=null?"L":"M"}${X(i).toFixed(1)},${Y(p).toFixed(1)}`).join("");
    const ma=k=>v.map((_,i)=>i<k?null:mean(v.slice(i-k,i)));
    let g=[lo,(lo+hi)/2,hi].map(p=>`<line class="grid" x1="40" x2="555" y1="${Y(p)}" y2="${Y(p)}"/><text class="ax" x="0" y="${Y(p)+3}">${Math.round(p)}</text>`).join("");
    g+=`<path class="ln" stroke="var(--fg)" stroke-width="1.5" d="${path(v)}"/>`;
    if(bdgState.ma) g+=`<path class="ln" stroke="var(--acc)" stroke-width="1.2" d="${path(ma(5))}"/><path class="ln" stroke="var(--mute)" stroke-width="1.2" stroke-dasharray="4 3" d="${path(ma(20))}"/>`;
    g+=cross.map(i=>`<circle cx="${X(i)}" cy="${Y(v[i])}" r="3.5" fill="none" stroke="var(--mute)"/>`).join("");
    g+=up.map(i=>`<path d="M${X(i)-5},${Y(v[i])+13}h10l-5,-8z" fill="var(--acc)"><title>+</title></path>`).join("");
    g+=down.map(i=>`<path d="M${X(i)-5},${Y(v[i])-13}h10l-5,8z" fill="var(--fg)"><title>-</title></path>`).join("");
    $("#bC").innerHTML=g;
    const day=i=>{const d=new Date(2016+bdgState.y,0,4+Math.round(i*365/244));return `${d.getMonth()+1}/${d.getDate()}`};
    const ev=[...up.map(i=>[i,1]),...down.map(i=>[i,0])].sort((a,b)=>a[0]-b[0]).slice(0,6);
    $("#bNews").innerHTML=ev.map(([i,u],k)=>`<div><span class="d">${day(i)}</span><span style="color:${u?"var(--acc-tx)":"var(--fg)"}">${u?"▲":"▼"}</span><span>${(u?D.upNews:D.downNews)[(i+k)%4]}</span></div>`).join("");
  };
  draw();
  $("#bY").onchange=e=>{bdgState.y=+e.target.value;draw()};
  $("#bN").oninput=e=>{bdgState.n=+e.target.value;draw()};
  $("#bR").oninput=e=>{bdgState.r=+e.target.value;draw()};
  $("#bM").onchange=e=>{bdgState.ma=e.target.checked;draw()};
}

/* TPSI v2.0: formula copied from TaiwanPropertyAnalyzer.html (calcR1, calcR2, tpsiScore) */
const TPSI_NOW={cci:3.5,income:3.0,household:1.2,m2:5.2,rate:2.35,yield:1.8,policyLock:7,geoRisk:2};
const TPSI_STRESS={cci:3.5,income:2.0,household:1.0,m2:3.0,rate:3.0,yield:1.8,policyLock:5,geoRisk:4};
let tpsiP={...TPSI_NOW};
function tpsi(p){
  const r1=.4*p.cci+.2*p.income+.2*p.household-p.geoRisk*.1;
  const r2=(.6*p.m2+.2*p.policyLock*1.5-Math.max(0,(p.rate-1.5)*2.5))*(1-p.geoRisk*.06)+p.cci*.25;
  const spread=p.yield-p.rate, div=r2-r1;
  const parts=[spread<0?-spread*6:0, div>0?div*.8:0, p.rate>2?(p.rate-2)*5:0, p.geoRisk*.2];
  return {score:Math.min(Math.max(parts.reduce((a,b)=>a+b),0),10), parts};
}
function renderTPSI(){
  const el=$("#w-tpsi"); if(!el) return; const D=T[lang].tpsi;
  const sl=(k,min,max,step,u)=>`<label class="sl"><span>${D[{rate:"rate",yield:"yield",m2:"m2",geoRisk:"geo"}[k]]}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${tpsiP[k]}"><b data-v="${k}"></b>${u}</label>`;
  el.innerHTML=`<div class="demo-ctl"><button class="pill" data-p="now">${D.now}</button><button class="pill" data-p="stress">${D.stress}</button><span class="tag">${D.tag}</span></div>
    <div class="gauge"><div><h4>${D.score}</h4><div class="big-n" id="tN"></div><div class="mono" id="tS"></div></div>
      <div class="track10"><span style="width:40%"></span><span style="width:30%"></span><span style="width:30%"></span><i id="tM"></i></div>
      <div class="parts" id="tP"></div></div>
    <div class="sls">${sl("rate",1.5,5,.05,"%")}${sl("yield",.5,4,.1,"%")}${sl("m2",0,15,.1,"%")}${sl("geoRisk",0,10,1,"")}</div>`;
  const draw=()=>{
    const {score,parts}=tpsi(tpsiP), st=score<4?0:score<7?1:2;
    $("#tN").textContent=score.toFixed(1); $("#tN").dataset.st=st; $("#tS").textContent=D.st[st];
    $("#tM").style.left=score*10+"%";
    $("#tP").innerHTML=parts.map((v,i)=>`<span>${D.parts[i]} <b>+${v.toFixed(1)}</b></span>`).join("");
    el.querySelectorAll("[data-v]").forEach(b=>b.textContent=tpsiP[b.dataset.v]);
    el.querySelectorAll("input[data-k]").forEach(i=>i.value=tpsiP[i.dataset.k]);
  };
  el.oninput=e=>{const k=e.target.dataset.k;if(k){tpsiP={...tpsiP,[k]:+e.target.value};draw()}};
  el.onclick=e=>{const b=e.target.closest("[data-p]");if(b){tpsiP={...(b.dataset.p==="now"?TPSI_NOW:TPSI_STRESS)};draw()}};
  draw();
}

/* Solana: scoring copied from Scanner.py trace_funding_source(). Base 20; deployer age +30/+20/+10;
   funder age +20/+10; distributor +50; known exchange -10 and the trace stops; clamp 0-100. */
const SOL_PRESETS=[{dep:0,hops:[1,4,1]},{dep:1,hops:[1,0,5]}];
let solS={dep:0,hops:[1,4,1]};
function solScore(s){
  const rows=[[ "dep",[30,20,10,0][s.dep] ]];
  for(const h of s.hops){
    if(h===5){rows.push(["none",0]);break}
    if(h===0){rows.push(["cex",-10]);break}
    rows.push([h,[0,20,10,0,50][h]]);
  }
  const total=Math.max(0,Math.min(100,20+rows.reduce((a,r)=>a+r[1],0)));
  return {rows,total};
}
function renderSOL(){
  const el=$("#w-sol"); if(!el) return; const D=T[lang].sol;
  el.innerHTML=`<div class="demo-ctl">${D.presets.map((n,i)=>`<button class="pill" data-ps="${i}">${n}</button>`).join("")}<span class="tag">${D.tag}</span></div>
    <div class="sol-in"><label>${D.dep}<select data-dep>${D.ages.map((a,i)=>`<option value="${i}">${a}</option>`).join("")}</select></label>
      ${[0,1,2].map(i=>`<label>${D.hop}${i+1}${D.hopS}<select data-hop="${i}">${D.kinds.map((k,j)=>`<option value="${j}">${k}</option>`).join("")}</select></label>`).join("")}</div>
    <div class="chain" id="sC"></div>
    <div class="gauge"><div><h4>${D.risk}</h4><div class="big-n" id="sN"></div><div class="mono" id="sL"></div></div><div class="track10"><span style="width:30%"></span><span style="width:40%"></span><span style="width:30%"></span><i id="sM"></i></div></div>`;
  const draw=()=>{
    const {rows,total}=solScore(solS), lv=total>=70?2:total>=30?1:0;
    el.querySelector("[data-dep]").value=solS.dep;
    el.querySelectorAll("[data-hop]").forEach(x=>{const i=+x.dataset.hop;x.value=solS.hops[i];x.disabled=i>=rows.length-1&&i>0});
    $("#sC").innerHTML=`<span class="nd">${D.base}<b>+20</b></span>`+rows.map(([k,v],i)=>`<span class="ar">→</span><span class="nd${k==="cex"||k==="none"?" end":""}${v>=30?" hot":""}">${i===0?D.dep:k==="cex"?D.kinds[0]:k==="none"?D.kinds[5]:D.kinds[k]}<b>${v>0?"+":""}${v}</b>${k==="cex"||k==="none"?`<em>${D.stop}</em>`:""}</span>`).join("");
    $("#sN").textContent=total; $("#sN").dataset.st=lv; $("#sL").textContent=D.lv[lv]; $("#sM").style.left=total+"%";
  };
  el.onchange=e=>{const t=e.target;
    if(t.matches("[data-dep]")) solS={...solS,dep:+t.value};
    if(t.matches("[data-hop]")){const hops=[...solS.hops];hops[+t.dataset.hop]=+t.value;solS={...solS,hops}}
    draw()};
  el.onclick=e=>{const b=e.target.closest("[data-ps]");if(b){const p=SOL_PRESETS[+b.dataset.ps];solS={dep:p.dep,hops:[...p.hops]};draw()}};
  draw();
}


const SER=["var(--dim)","var(--fg)","var(--acc)","var(--e4, #C98F1E)"];
function lineChart({xs,series,xlab,w=560,h=220,sel=-1}){
  const all=series.flatMap(s=>s.v), lo=Math.min(...all), hi=Math.max(...all), pad=(hi-lo)*.08;
  const X=i=>44+i*((w-56)/(xs.length-1)), Y=v=>h-28-((v-lo+pad)/(hi-lo+2*pad))*(h-44);
  let g=[0,.5,1].map(f=>{const v=lo-pad+f*(hi-lo+2*pad);return `<line class="grid" x1="44" x2="${w-12}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="0" y="${Y(v)+4}">${v.toFixed(hi>100?0:1)}</text>`}).join("");
  g+=xs.map((x,i)=>i%Math.ceil(xs.length/8)===0||i===xs.length-1?`<text class="ax" x="${X(i)-6}" y="${h-8}">${x}</text>`:"").join("");
  if(sel>=0) g+=`<line x1="${X(sel)}" x2="${X(sel)}" y1="10" y2="${h-28}" stroke="var(--acc)" stroke-dasharray="3 3"/>`;
  g+=series.map((s,k)=>`<path class="ln" stroke="${SER[k]}" d="M${s.v.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("L")}"/>`+s.v.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="${i===sel?4:2}" fill="${SER[k]}"><title>${s.n} ${xlab} ${xs[i]}: ${v}</title></circle>`).join("")).join("");
  return `<svg viewBox="0 0 ${w} ${h}">${g}</svg><div class="lg">${series.map((s,k)=>`<span><i style="background:${SER[k]}"></i>${s.n}</span>`).join("")}</div>`;
}
let knnSel=7;
function renderKNN(el){
  const D=NBT[lang].knn, R=NB.knn, keys=["standardized_sklearn","raw_sklearn","myknn_remove_outliers"];
  el.innerHTML=`<div class="demo-ctl"><h4 style="margin:0">${D.t}</h4><span class="tag">${NBT[lang].tag}</span></div>
    <div class="dgrid"><div id="kC"></div>
      <div class="dside"><label>${D.k} <input type="range" id="kS" min="0" max="${R.k.length-1}" value="${knnSel}"><b id="kV"></b></label><div class="stats" id="kR"></div>
        <div><h4>${D.pred}</h4><div class="yrs">${KNN_EQ.map((y,i)=>`<span class="${y!==KNN_RO[i]?"chg":""}">${y!==KNN_RO[i]?`${y}<i>→${KNN_RO[i]}</i>`:y}</span>`).join("")}</div></div></div></div>
    <p class="mono">${D.note}</p>`;
  const draw=()=>{
    $("#kC").innerHTML=lineChart({xs:R.k,series:keys.map((k,i)=>({n:D.s[i],v:R[k]})),xlab:"k",sel:knnSel});
    $("#kV").textContent=R.k[knnSel];
    $("#kR").innerHTML=keys.map((k,i)=>`<span><b>${R[k][knnSel].toFixed(2)}</b>${D.s[i]}</span>`).join("");
  };
  draw(); $("#kS").oninput=e=>{knnSel=+e.target.value;draw()};
}
function renderLIN(el){
  const D=NBT[lang].lin, R=NB.linear, max=950, best=Math.min(...D.cases.map(c=>c[1]));
  const keys=["ridge_raw","ridge_cont_scaled_demeaned","ridge_all_scaled_demeaned","lasso_cont_scaled_demeaned"];
  el.innerHTML=`<div class="demo-ctl"><h4 style="margin:0">${D.t}</h4><span class="tag">${NBT[lang].tag}</span></div>
    <div class="dgrid"><div><h4>${D.bars}</h4><div class="hbars">${D.cases.map(([l,v])=>`<div class="hb${v===best?" best":""}"><span>${l}</span><span class="bar"><i style="width:${v/max*100}%"></i></span><b>${v.toFixed(1)}${v===best?` <em>${D.best}</em>`:""}</b></div>`).join("")}</div></div>
      <div><h4>${D.curve}</h4>${lineChart({xs:R.alpha,series:keys.map(k=>({n:D.s[k],v:R[k]})),xlab:"α"})}</div></div>
    <p class="mono">${D.note}</p>`;
}
function renderL2(el){
  const D=NBT[lang].l2, R=NB.l2, H=R.tuning_accuracy, flat=H.flat(), lo=Math.min(...flat), hi=Math.max(...flat);
  const ta=R.test_accuracy, vals=[ta.mine_default_lambda,ta.mine_tuned,ta.sklearn_tuned];
  const lab=v=>v<1?v.toFixed(2):v.toFixed(1);
  const xlo=.846,xhi=.85,X=v=>(v-xlo)/(xhi-xlo)*100;
  // ponytail: dot plot on a zoomed axis; bars would exaggerate gaps of a few hundredths of a point
  el.innerHTML=`<div class="demo-ctl"><h4 style="margin:0">${D.t}</h4><span class="tag">${NBT[lang].tag}</span></div>
    <div class="dgrid"><div><h4>${D.heat}</h4>
      <div class="heat" style="grid-template-columns:3.2em repeat(10,1fr)"><span></span>${R.grid.map(g=>`<em>${lab(g)}</em>`).join("")}
      ${H.map((row,i)=>`<em>${lab(R.grid[i])}</em>`+row.map((v,j)=>`<i style="--o:${((v-lo)/(hi-lo)).toFixed(2)}" class="${R.grid[i]===R.best_a1_a2[0]&&R.grid[j]===R.best_a1_a2[1]?"pk":""}" title="λ₁ ${lab(R.grid[i])}, λ₂ ${lab(R.grid[j])}: ${(v*100).toFixed(2)}%"></i>`).join("")).join("")}</div>
      <div class="lg" style="margin-top:8px"><span>${D.a1} ↓ ${D.a2} →</span><span>${(lo*100).toFixed(2)}% - ${(hi*100).toFixed(2)}%</span></div></div>
      <div><h4>${D.test}</h4><div class="dots">${D.rows.map(([l,i])=>`<div class="dr${i===1?" best":""}"><span>${l}</span><span class="axis"><i style="left:${X(vals[i])}%"></i></span><b>${(vals[i]*100).toFixed(2)}%</b></div>`).join("")}
        <div class="dr ticks"><span></span><span class="axis">${[.846,.848,.85].map(t=>`<em style="left:${X(t)}%">${(t*100).toFixed(1)}%</em>`).join("")}</span><b></b></div></div></div></div>
    <p class="mono">${D.note}</p>`;
}

function renderPOS(el){
  const D=T[lang].dm, B=D.brands;
  el.innerHTML=`<div class="demo-ctl">
      <select id="dB" aria-label="${D.brand}">${B.map((b,i)=>`<option value="${i}">${b[0]}</option>`).join("")}</select>
      <select id="dS" aria-label="${D.store}"></select><span class="tag">${D.tag}</span></div>
    <div class="dgrid"><div><h4>${D.line}</h4><svg id="dL" viewBox="0 0 560 190"></svg><div class="lg" id="dLg"></div></div>
    <div><h4>${D.pay} <span class="mono" id="dM"></span></h4><svg id="dP" viewBox="0 0 560 128"></svg>
      <input type="range" id="dR" min="0" max="${MONTHS.length-1}" step="1" aria-label="month"><div class="lg" id="dPg"></div></div></div>`;
  const shades=[1,.7,.45,.28,.14];
  $("#dLg").innerHTML=D.meal.map((m,i)=>`<span><i style="background:${["var(--acc)","var(--fg)","var(--mute)"][i]}"></i>${m}</span>`).join("");
  $("#dPg").innerHTML=D.paym.map((m,i)=>`<span><i style="background:var(--acc);opacity:${shades[i]}"></i>${m}</span>`).join("");
  const fillStores=()=>{$("#dS").innerHTML=B[demoState.b][1].map((s,i)=>`<option value="${i}">${s}</option>`).join("");$("#dS").value=demoState.s};
  const drawLine=()=>{
    const ser=[0,1,2].map(m=>salesSeries(demoState.b,demoState.s,m)), max=Math.max(...ser.flat())*1.1;
    const X=i=>48+i*(500/(MONTHS.length-1)), Y=v=>170-v/max*155;
    let g=[0,.5,1].map(f=>`<line class="grid" x1="48" x2="548" y1="${Y(max*f)}" y2="${Y(max*f)}"/><text class="ax" x="0" y="${Y(max*f)+3}">${Math.round(max*f/1000)}k</text>`).join("");
    g+=MONTHS.map((m,i)=>i%3===0?`<text class="ax" x="${X(i)-18}" y="186">${m}</text>`:"").join("");
    g+=ser.map((s,k)=>`<path class="ln" stroke="${["var(--acc)","var(--fg)","var(--mute)"][k]}" d="M${s.map((v,i)=>`${X(i)},${Y(v)}`).join("L")}"/>`).join("");
    $("#dL").innerHTML=g;
  };
  const drawPay=()=>{
    const mix=payMix(demoState.m); $("#dM").textContent=MONTHS[demoState.m];
    $("#dP").innerHTML=mix.map((row,r)=>{let x=56;return `<text class="ax" x="0" y="${r*30+18}">${D.region[r]}</text>`+row.map((v,i)=>{const w=v*492;const out=`<rect class="seg" x="${x}" y="${r*30+6}" width="${w}" height="18" fill="var(--acc)" opacity="${shades[i]}"><title>${D.paym[i]} ${(v*100).toFixed(1)}%</title></rect>`;x+=w;return out}).join("")}).join("");
  };
  fillStores(); $("#dB").value=demoState.b; $("#dR").value=demoState.m; drawLine(); drawPay();
  $("#dB").onchange=e=>{demoState.b=+e.target.value;demoState.s=0;fillStores();drawLine()};
  $("#dS").onchange=e=>{demoState.s=+e.target.value;drawLine()};
  $("#dR").oninput=e=>{demoState.m=+e.target.value;drawPay()};
}


// widgets that re-render their own controls: put keyboard focus back on the same control (or a fallback) so it is not lost to <body>
function refocus(root,...sels){
  for(const sel of sels){const n=root.querySelector(sel); if(n&&!n.disabled){n.focus({preventScroll:true});return}}
}
let altTab=0, boSeed=11;
function renderALT(){
  const el=$("#w-alt"); if(!el||typeof ALT_SNAP==="undefined") return;
  const D=T[lang].alt;
  el.innerHTML=`<div class="demo-ctl"><div class="subtabs">${D.tabs.map((t,i)=>`<button data-at="${i}" aria-pressed="${i===altTab}">${t}</button>`).join("")}</div><span class="tag">${D.tag}</span></div><div id="altBody"></div>`;
  el.onclick=e=>{const b=e.target.closest("[data-at]");if(b){altTab=+b.dataset.at;renderALT();refocus(el,`[data-at="${altTab}"]`)}};
  [altScore,altBreakout,altEvents][altTab]($("#altBody"),D);
}

/* Rule V1: base = sum(w_g * score_g) / sum(w_g over groups with data) — src/scoring/rule_engine.py */
const ALT_GROUPS=["exchange_flow","derivatives","volume","market_structure","social","technical","supply_float","unlock"];
let altProfile="infra", altScores={exchange_flow:62,derivatives:48,volume:81,market_structure:55,social:40,technical:66,supply_float:58,unlock:70}, altMiss={social:true};
function altScore(box,D){
  const S=D.score;
  const draw=()=>{
    const W=ALT_SNAP.weights[altProfile];
    const avail=ALT_GROUPS.filter(g=>!altMiss[g]), wsum=avail.reduce((a,g)=>a+W[g],0);
    const total=wsum?avail.reduce((a,g)=>a+W[g]*altScores[g],0)/wsum:0;
    box.innerHTML=`<h4>${S.t}</h4>
      <label>${S.profile} <select id="altP">${Object.entries(S.profiles).map(([k,v])=>`<option value="${k}" ${k===altProfile?"selected":""}>${v}</option>`).join("")}</select></label>
      <div class="ascore">${ALT_GROUPS.map(g=>`<div class="ag${altMiss[g]?" off":""}"><span>${S.groups[g]}</span>
        <input type="range" min="0" max="100" value="${altScores[g]}" data-g="${g}" ${altMiss[g]?"disabled":""} aria-label="${S.groups[g]}">
        <b>${altMiss[g]?"-":altScores[g]}</b><em>${S.w} ${(altMiss[g]?0:W[g]/wsum*100).toFixed(1)}%</em>
        <label class="mx"><input type="checkbox" data-m="${g}" ${altMiss[g]?"checked":""} aria-label="${S.miss}: ${S.groups[g]}"> ${S.miss}</label></div>`).join("")}</div>
      <div class="stats"><span><b>${total.toFixed(1)}</b>${S.total}</span></div><p class="mono">${S.note}</p>`;
    $("#altP").onchange=e=>{altProfile=e.target.value;draw()};
    box.querySelectorAll("[data-g]").forEach(i=>i.oninput=e=>{altScores={...altScores,[e.target.dataset.g]:+e.target.value};draw();box.querySelector(`[data-g="${e.target.dataset.g}"]`).focus()});
    box.querySelectorAll("[data-m]").forEach(i=>i.onchange=e=>{const g=e.target.dataset.m;altMiss={...altMiss,[g]:e.target.checked};draw();refocus(box,`[data-m="${g}"]`)});
  };
  draw();
}

/* Module D on synthetic candles; detection mirrors src/features/vwap.py (is_high_volume, compute_series, detect_breakouts, is_strong_breakout). */
function boSeries(seed){
  for(let s=seed;;s++){
    const r=rng(s), bars=[]; let p=100;
    for(let i=0;i<72;i++){
      const shock=(i>40&&r()<.12)?(r()*.06+.02):0;
      const o=p, c=Math.max(5,o*(1+(r()-.5)*.03+shock)), h=Math.max(o,c)*(1+r()*.01), l=Math.min(o,c)*(1-r()*.01);
      const v=(shock?3.5+r()*2:1)*(800+r()*400);
      bars.push({o,h,l,c,v}); p=c;
    }
    const lv=boLevels(bars), ev=boEvents(bars,lv);
    if(ev.some(e=>e.strong)) return {bars,lv,ev,seed:s};
  }
}
function boHigh(vs,i){if(i<5)return false;const v=vs[i],pr=vs.slice(i-5,i),avg=pr.reduce((a,b)=>a+b)/5;return v>2.3*avg&&v>pr[4]&&v>2*pr[3]&&v>2*pr[2]}
function boLevels(bars){
  // two anchored periods (bars 0-35, 36-71) stand in for the monthly anchor; rolling window 24 bars
  let vs=0,vv=0,v2=0,pp=null,pd=null; const out=[];
  bars.forEach((b,i)=>{
    const m=(b.h+b.l+b.c)/3;
    if(i===36){pp=vs/vv;pd=Math.sqrt(Math.max(v2/vv-pp*pp,0));vs=vv=v2=0}
    vs+=m*b.v;vv+=b.v;v2+=b.v*m*m;
    const poc=vs/vv, dev=Math.sqrt(Math.max(v2/vv-poc*poc,0));
    const w=bars.slice(Math.max(0,i-23),i+1), roll=w.reduce((a,x)=>a+(x.h+x.l+x.c)/3*x.v,0)/w.reduce((a,x)=>a+x.v,0);
    out.push({vah:poc+dev,val:poc-dev,p_vah:pp==null?null:pp+pd,p_val:pp==null?null:pp-pd,rolling:roll});
  });
  return out;
}
function boEvents(bars,lv){
  const vs=bars.map(b=>b.v), ev=[];
  for(let i=1;i<bars.length;i++){
    if(!boHigh(vs,i)) continue;
    const pc=bars[i-1].c, c=bars[i].c, crossed=Object.entries(lv[i]).filter(([k,L])=>L!=null&&pc<L&&L<=c).map(([k])=>k);
    if(crossed.length) ev.push({i,crossed,strong:i+1<bars.length&&boHigh(vs,i+1)&&bars[i+1].c>c});
  }
  return ev;
}
function altBreakout(box,D,w=560){
  const B=D.bo, {bars,lv,ev}=boSeries(boSeed), vs=bars.map(b=>b.v), hv=new Set(vs.map((_,i)=>i).filter(i=>boHigh(vs,i)));
  const h=230,ph=160, lo=Math.min(...bars.map(b=>b.l))*.98, hi=Math.max(...bars.map(b=>b.h))*1.02, vmax=Math.max(...vs);
  const X=i=>30+i*((w-40)/bars.length), Y=p=>ph-((p-lo)/(hi-lo))*(ph-10), bw=(w-40)/bars.length*.7;
  const line=k=>{let d="";lv.forEach((l,i)=>{if(l[k]!=null)d+=`${d&&lv[i-1]&&lv[i-1][k]!=null?"L":"M"}${(X(i)+bw/2).toFixed(1)},${Y(l[k]).toFixed(1)}`});return d};
  const brk=new Map(ev.map(e=>[e.i,e]));
  box.innerHTML=`<h4>${B.t}</h4><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${B.t}">
    ${["vah","val"].map(k=>`<path d="${line(k)}" fill="none" stroke="var(--mute)" stroke-dasharray="3 3"/>`).join("")}
    ${["p_vah","p_val"].map(k=>`<path d="${line(k)}" fill="none" stroke="var(--dim)" stroke-dasharray="1 3"/>`).join("")}
    <path d="${line("rolling")}" fill="none" stroke="var(--acc)" opacity=".5"/>
    ${bars.map((b,i)=>`<line x1="${X(i)+bw/2}" x2="${X(i)+bw/2}" y1="${Y(b.h)}" y2="${Y(b.l)}" stroke="var(--fg)" opacity=".5"/>
      <rect x="${X(i)}" y="${Y(Math.max(b.o,b.c))}" width="${bw}" height="${Math.max(1,Math.abs(Y(b.o)-Y(b.c)))}" fill="${b.c>=b.o?"var(--bg)":"var(--fg)"}" stroke="var(--fg)" stroke-width=".7"/>
      <rect x="${X(i)}" y="${h-4-(b.v/vmax)*56}" width="${bw}" height="${(b.v/vmax)*56}" fill="${hv.has(i)?"var(--acc)":"var(--dim)"}" opacity="${hv.has(i)?1:.4}"/>`).join("")}
    ${ev.map(e=>`<text x="${X(e.i)+bw/2}" y="${Y(bars[e.i].h)-6}" text-anchor="middle" class="ax" style="fill:var(--acc-tx);font-weight:600;font-size:14px">${e.strong?"▲▲":"▲"}</text>`).join("")}
  </svg>
  <div class="lg"><span><i style="background:var(--acc)"></i>${B.hv}</span><span>▲ ${B.br}</span><span>▲▲ ${B.st}</span><span>${B.lines}</span></div>
  <div class="stats"><span><b>${hv.size}</b>${B.hv}</span><span><b>${ev.length}</b>${B.br}</span><span><b>${ev.filter(e=>e.strong).length}</b>${B.st}</span><button class="pill" id="boR">${B.reseed}</button></div>
  <p class="mono">${B.note}</p>`;
  $("#boR").onclick=()=>{boSeed=boSeries(boSeed).seed+1;altBreakout(box,D);refocus(box,"#boR")};
  // desktop sticky card: the chart gets whatever height the card has left after its real (measured) other content
  const svg=box.querySelector("svg"), card=box.closest(".bento .card"), cs=card&&getComputedStyle(card);
  if(cs&&cs.position==="sticky"){
    const budget=card.classList.contains("is-last")?parseFloat(cs.minHeight):parseFloat(cs.height), sh=card.querySelector(".shell"), ss=getComputedStyle(sh);
    const other=card.querySelector(".ix").offsetHeight+card.querySelector(":scope>p").offsetHeight+parseFloat(ss.marginTop)+parseFloat(ss.marginBottom)
      +box.closest(".demo").offsetHeight-svg.getBoundingClientRect().height+2;
    svg.style.maxHeight=Math.max(160,Math.floor(budget-other))+"px";
  }
  // widen the viewBox to the box's aspect once max-height caps the chart, so it fills the card instead of letterboxing
  const r=svg.getBoundingClientRect(), fit=r.height?Math.max(560,Math.round(r.width*h/r.height)):560;
  if(Math.abs(fit-w)>8) altBreakout(box,D,fit);
}
{let bw=innerWidth,bh=innerHeight,t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>{if((innerWidth!==bw||innerHeight!==bh)&&altTab===1){bw=innerWidth;bh=innerHeight;renderALT()}},150)})}
function altEvents(box,D){
  const E=D.ev, S=ALT_SNAP.events, bmax=Math.max(...S.bins.map(b=>b[2])), tmax=Math.max(...S.types.map(t=>t[1])), ymax=Math.max(...S.years.map(y=>y[1]));
  const bar=(lab,v,max)=>`<div class="hb"><span>${lab}</span><span class="bar"><i style="width:${v/max*100}%"></i></span><b>${v}</b></div>`;
  box.innerHTML=`<h4>${E.t}</h4>
    <div class="stats"><span><b>${S.n}</b>${E.n}</span><span><b>${S.median}×</b>${E.med}</span></div>
    <div class="evgrid"><div><h4>${E.dist}</h4><div class="hbars">${S.bins.map(([lo,hi,n])=>bar(hi?`${lo}-${hi}×`:`${lo}× +`,n,bmax)).join("")}</div></div>
      <div><h4>${E.year}</h4><div class="hbars">${S.years.map(([y,n])=>bar(y,n,ymax)).join("")}</div></div>
      <div><h4>${E.type}</h4><div class="hbars">${S.types.slice(0,6).map(([t,n])=>bar(t,n,tmax)).join("")}</div></div>
      <div><h4>${E.top}</h4><div class="news">${S.top.map(([s,m,d,days])=>`<div><span class="d">${d}</span><span></span><span>${s} <b>${m}×</b> (${days} ${E.days})</span></div>`).join("")}</div></div></div>
    <p class="mono">${E.note}</p>`;
}
/* Screenshot tours (TimePulse, CIP): T[lang][key] = {tag, prev, next, steps:[[src, title, caption]]}. */
const tourStep={};
function renderTour(key){
  const el=$("#w-"+key); if(!el) return;
  const D=T[lang][key], S=D.steps, i=tourStep[key]||0, [src,title,cap]=S[i];
  el.innerHTML=`<div class="demo-ctl"><div class="subtabs">${S.map((s,j)=>`<button data-tp="${j}" aria-pressed="${j===i}">${s[1]}</button>`).join("")}</div><span class="tag">${D.tag}</span></div>
    <figure class="tpfig"><a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${D.name} ${title}" width="2400" height="1500" loading="lazy"></a><figcaption><b>${title}</b> ${cap}</figcaption></figure>
    <div class="tpnav"><button class="pill" data-tpd="-1" ${i===0?"disabled":""}>${D.prev}</button><span>${i+1} / ${S.length}</span><button class="pill" data-tpd="1" ${i===S.length-1?"disabled":""}>${D.next}</button></div>`;
  el.onclick=e=>{const b=e.target.closest("[data-tp],[data-tpd]"); if(!b) return;
    tourStep[key]=b.dataset.tp!=null?+b.dataset.tp:Math.min(S.length-1,Math.max(0,i+ +b.dataset.tpd)); renderTour(key);
    refocus(el,b.dataset.tp!=null?`[data-tp="${b.dataset.tp}"]`:`[data-tpd="${b.dataset.tpd}"]`,`[data-tpd="${-b.dataset.tpd}"]`)};
}

/* macro-radar: 18 indicators from the project's own daily build (data/snapshots/macro-radar.js). */
function sparkline(v){
  if(!v||v.length<2) return "";
  const lo=Math.min(...v), hi=Math.max(...v), w=120, h=28, X=i=>i*(w/(v.length-1)), Y=x=>h-2-((x-lo)/((hi-lo)||1))*(h-4);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="spark" aria-hidden="true"><path d="M${v.map((x,i)=>`${X(i).toFixed(1)},${Y(x).toFixed(1)}`).join("L")}"/></svg>`;
}
function renderMACRO(){
  const el=$("#w-macro"); if(!el||typeof MACRO_SNAP==="undefined") return;
  const D=T[lang].macro, S=MACRO_SNAP, counts={};
  S.rows.forEach(r=>counts[r.st]=(counts[r.st]||0)+1);
  const fmt=r=>{
    if(r.v==null) return "-";
    const en=lang==="en"&&r.uen, v=en?r.v*r.k:r.v, dec=en&&r.k<1?r.dec+1:r.dec;
    return `${(+v).toLocaleString(lang==="zh"?"zh-TW":"en-US",{maximumFractionDigits:dec,minimumFractionDigits:dec})} ${en?r.uen:r.unit}`;
  };
  el.innerHTML=`<div class="demo-ctl"><h4 style="margin:0">${D.t}</h4><span class="tag">${D.tag}${lang==="zh"?"：":": "}<span>${D.date} ${S.generated_at.slice(0,10)}</span></span><span class="mt-key" aria-hidden="true">› ${D.line}</span></div>
    <div class="stats">${["ok","warn","triggered","stale","unavailable"].filter(k=>counts[k]).map(k=>`<span><b>${counts[k]}</b>${D.st[k]}</span>`).join("")}</div>
    <div class="mgroups">${S.groups.map(g=>`<div class="mg"><h4>${g[lang]}</h4><div class="mtiles">${S.rows.filter(r=>r.g===g.id).map(r=>`
      <div class="mt" data-st="${r.st}"><span class="mt-h">${r[lang]}</span><em class="mt-s">${D.st[r.st]}</em>
        <b class="mt-v">${fmt(r)}</b>${sparkline(r.sp)}
        <span class="mt-l"><i>${D.line}</i> ${lang==="zh"?r.tzh:r.ten}${r.asof?` <span>${r.asof}</span>`:""}</span>
        ${r.nzh?`<div class="mt-n">${lang==="zh"?r.nzh:r.nen}</div>`:""}</div>`).join("")}</div></div>`).join("")}</div>
    <p class="mono">${D.note}</p>`;
}
