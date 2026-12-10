/* Page entry: UI strings, i18n + theme, hero copy, loghead and the project log. Facts come from data/content.js
   (T, ERAS, MX, PIPE, KB) and data/snapshots/*.js; demos live in js/demos.js, the method simulators in js/method.js,
   the hero canvas in js/field.js and the footer pond in js/pond.js. */

/* ---------- UI strings for the layout only (no project facts live here) ---------- */
const U={
  zh:{skip:"跳到主要內容",brand:"開發日誌",lang:"EN",langA:"EN：switch to English",theme:{dark:"深色",light:"淺色"},themeA:{dark:"深色主題",light:"淺色主題"},
    bul:{obsS:["全部 15 筆紀錄，依時間排序：手寫年代 → AI 原生","每筆附互動示範或實際畫面"],
      pos:["任職 F&B 軟體公司商務分析師時開發","Python 互動儀表板","依品牌、店鋪看月銷售走勢","依地區拆解支付方式比例","demo 資料非實際營運數據"],
      cip:["整合氣候、聖嬰、肥料、能源、地緣風險","編製糧食衝擊指數","以實際 CPI 驗證預測力"],
      mr:["18 個美債壓力指標","抓取公開資料","依觸發線標示狀態"],
      mrNote:["觸發線＝研究判斷值，未經回測","用途：越線才看，不是預測"],
      cipSteps:[["以 FAO 產量標出 16 個主要產國","點國家：各作物產量與年變動","再連到價格與機會分數"],
        ["糧食衝擊指數與四個因子讀數","1990 年至今走勢","XGBoost 預警：180 天衝擊機率＋SHAP 歸因"],
        ["依因子加權，為農糧 ETF 與相關個股排出機會分數","曝險矩陣：每檔標的受哪些因子影響"],
        ["能源、肥料、穀物等商品的日線價格","穀物另附 FAO 供需基本面"],
        ["荷莫茲、黑海、蘇伊士等航運要道的風險分數","拆成結構性風險與新聞衝擊","列出新聞訊號"],
        ["套用聖嬰（2023 量級）情境","指數 64.6 → 71.8","投資標的分數與作物歷史條件報酬一起重算"]],
      pb:{crawling:["第一個 Python 爬蟲專案","依開演時段篩選電影場次","依滿意度排行（滿分五顆星）","demo 為示範資料"],
        "Big Data Group":["事件研究：股價漲跌對照當日新聞","標出上漲與下跌事件","找出有效均線交叉（週線、月線）","demo 為示範資料"],
        "KNN from scratch":["只用基本函式實作 KNN","以歌曲聲音特徵預測發行年份","k = 55 時誤差最低：10.06 年","未標準化特徵誤差高約 0.5 年"],
        "Linear regression":["預測社群貼文互動人數","比較 OLS、Ridge、Lasso","最佳：全部特徵標準化的 Ridge（α = 100）","y 去平均對結果沒有影響"],
        "L2 logistic":["手刻 L2 邏輯迴歸，預測收入等級","格點調參：連續特徵 λ₁ × 二元特徵 λ₂","調參集差異不到 0.3 個百分點","測試集上與 sklearn 結果相同"],
        "solana-token-analysis":["串接 Arkham Intelligence API","依部署錢包年齡計分","逐層追蹤上游錢包","風險分數分低、中、高"],
        "Taiwan housing bubble":["兩種方法、多項因子監測房市泡沫","TPSI 房市壓力指數：安全／警戒／泡沫","因子含房貸利率、租金回報率、M2、地緣風險","可切換 2025 現況與壓力測試"],
        TimePulse:["團隊工時與 OKR 洞察平台","以「專案 → 任務」計時，也能手動補登","OKR 送主管審核，達成率自動上捲","人力成本依工時攤分，對上 OKR 達成率"],
        Logos:["56 課、25 模組、5 個階段","對錯由確定性邏輯引擎裁定","AI 只負責解釋與出題","模組依先修關係連成學習路線"],
        "altcoin-monitor":["21 項特徵加權評分，選出觀察清單","8 組特徵，缺資料的組別自動重分配權重","盤中量價突破發出警報","幣安日 K 線建立暴漲事件資料集，驗證召回率"],
        "civic-lens":["選擇縣市與行政區","查看 2026 候選人與現任民代的問政紀錄","全國 22 縣市","每筆附官方出處"],
        Chainwise:["非營利教學網站","主題：鏈上詐騙鑑識","中英雙語"]},
      mS:["先想流程：定義框架與目標","規劃分工、檢核與知識回流","持續優化開發流程"],
      ha:["每個專案：派工模板＋卡關／完成檢核表","模型不得自行放寬權限"]},
    span:"開發期間",figT:"開發時間軸 · 每點一個專案",field:"除錯模式",
    cap:["點＝專案，依時代分段排列","A 線上／B 示範／C 導覽","點越大 commits 越多；空心＝無紀錄","AI 段的五個角色＝派工路由（示意）"],
    obsT:"專案紀錄",src:"來源",date:"日期取自 repo 建立日，技術棧取自本機 repo",
    fao:"產量資料：FAO",ds:{"solana-token-analysis":"資料：Arkham Intelligence API","altcoin-monitor":"資料：幣安日 K 線","civic-lens":"資料：官方出處"},pub:"公開資料：FRED、Treasury、SEC",demo:"互動示範",shots:"實際畫面",mrAll:"展開全部 18 個指標",
    routing:"派工路由（示意）",rain:"降水",rainA:"降水：雨量 {n}/5",rainOff:"已依「減少動態」設定停用降雨",pondL:"專案泡泡：每個泡泡一個專案。Tab 選取，Enter 前往；點水面加一滴雨",stack:"技術",shotN:"畫面"},
  en:{skip:"Skip to content",brand:"Dev log",lang:"中文",langA:"中文：切換為中文",theme:{dark:"Dark",light:"Light"},themeA:{dark:"Dark theme",light:"Light theme"},
    bul:{obsS:["All 15 entries, in date order: hand-written era → AI-native","Each with an interactive demo or real screens"],
      pos:["Built as a business analyst at an F&B software company","Interactive Python dashboard","Monthly sales by brand and store","Payment mix by region","Demo data, not real operating figures"],
      cip:["Combines climate, ENSO, fertilizer, energy and geopolitical risk","Builds a food shock index","Tests its predictive power against real CPI"],
      mr:["18 US Treasury stress indicators","Pulled from public data","Flagged against their trigger lines"],
      mrNote:["Trigger lines: research judgement, not backtested","Purpose: look only when a line is crossed — not a forecast"],
      cipSteps:[["16 major producers mapped from FAO output","Pick a country: crop output and year-on-year change","Then jump to prices and opportunity scores"],
        ["Food shock index and its four factor readings","History since 1990","XGBoost early warning: 180-day shock probability + SHAP attribution"],
        ["Factor-weighted opportunity scores for agri ETFs and related stocks","Exposure matrix: which factors drive each one"],
        ["Daily prices for energy, fertilizer and grain contracts","Grains add FAO supply-and-demand fundamentals"],
        ["Risk scores for chokepoints such as Hormuz, the Black Sea and Suez","Split into structural risk and news impulse","News signals listed"],
        ["Applies an El Niño (2023-scale) scenario","Index 64.6 → 71.8","Re-scores assets and crops' historical conditional returns"]],
      pb:{crawling:["First Python scraping project","Filter showtimes by start time","Rank films by audience rating (out of 5)","Demo uses demo data"],
        "Big Data Group":["Event study: stock moves vs same-day news","Flags up and down events","Finds valid MA crosses (5- and 20-day)","Demo uses demo data"],
        "KNN from scratch":["KNN built from plain functions","Predicts song release year from audio features","Lowest error at k = 55: 10.06 years","Unscaled features: about half a year worse"],
        "Linear regression":["Predicts social post engagement","Compares OLS, ridge and lasso","Best: ridge with every feature scaled (α = 100)","De-meaning y changed nothing"],
        "L2 logistic":["Hand-built L2 logistic regression for income level","Grid search: continuous λ₁ × binary λ₂","Tuning-set spread under 0.3 points","Same test score as sklearn"],
        "solana-token-analysis":["Uses the Arkham Intelligence API","Scores the deployer wallet's age","Traces funder wallets hop by hop","Risk score: low, medium or high"],
        "Taiwan housing bubble":["Two approaches, many factors, one bubble gauge","TPSI housing stress index: safe / warning / bubble","Factors include mortgage rate, rental yield, M2 and geopolitical risk","Switch between the 2025 baseline and a stress test"],
        TimePulse:["Team time and OKR insight","Time tracked by project → task, or added by hand","OKRs go to a manager for approval; progress rolls up","Labour cost allocated by hours, set against OKR progress"],
        Logos:["56 lessons, 25 modules, 5 stages","A deterministic engine grades answers","AI only explains and sets questions","Modules link into a path by prerequisite"],
        "altcoin-monitor":["21 weighted features rank a watchlist","8 feature groups; missing groups have their weight redistributed","Intraday volume-price breakouts trigger alerts","Explosion events from Binance daily candles, ground truth for recall"],
        "civic-lens":["Pick a county and district","2026 candidates and what sitting representatives did","22 counties","Every record sourced"],
        Chainwise:["Non-commercial teaching site","Topic: on-chain scam forensics","In English and Chinese"]},
      mS:["Process first: define the framework and goals","Plan roles, checks and knowledge flow-back","Keep refining the workflow"],
      ha:["Every repo: task templates + blocker/done-checks","Models cannot loosen their own permissions"]},
    span:"Active",figT:"Build timeline · one point per project",field:"Debug view",
    cap:["Point = project, grouped by era","A live / B demo / C tour","Bigger = more commits; hollow = none recorded","Five roles in the AI era = routing (illustrative)"],
    obsT:"Project log",src:"Source",date:"Date = repo creation; stack from the local repo",
    fao:"Output data: FAO",ds:{"solana-token-analysis":"Data: Arkham Intelligence API","altcoin-monitor":"Data: Binance daily candles","civic-lens":"Data: official sources"},pub:"Public data: FRED, Treasury, SEC",demo:"Interactive demo",shots:"Real screens",mrAll:"Show all 18 indicators",
    routing:"routing (illustrative)",rain:"Rain",rainA:"Rain: level {n} of 5",rainOff:"Rain is off (reduced motion)",pondL:"Project bubbles: one per project. Tab to pick, Enter to jump; click the water to add a drop",stack:"Stack",shotN:"Screen"}
};
let lang="zh",fieldOn=false;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const strip=s=>s.replace(/<[^>]+>/g,"");
const fmt=(s,o)=>s.replace(/\{(\w)\}/g,(_,k)=>o[k]);
const bul=a=>a.map(x=>`<li>${x}</li>`).join("");

/* ---------- facts derived from ERAS: chronological order gives LOG-01 … LOG-15 ---------- */
const commitsOf=p=>+((p.st.match(/([\d,]+) commits/)||[])[1]||"0").replace(/,/g,"");
const toMs=d=>{const [y,m,dd]=d.split("-").map(Number);return Date.UTC(y,(m||1)-1,dd||1)};
const ALL=ERAS.flatMap((e,ei)=>e.items.map(p=>({p,e,ei,ms:toMs(p.d),c:commitsOf(p)})))
  .sort((a,b)=>a.ms-b.ms).map((o,i)=>{const n=String(i+1).padStart(2,"0");return {...o,obs:"LOG-"+n,id:"log-"+n}});
const byK=k=>ALL.find(o=>o.p.k===k);
// canvas colours come from the CSS tokens so the field and pond follow the theme
const readC=()=>{const cs=getComputedStyle(document.documentElement);return Object.fromEntries(["t1","t2","t3","rule","rule2","acc","bg","bg2"].map(k=>[k,cs.getPropertyValue("--"+k).trim()]))};
let C=readC();
// stacked (sticky) cards report their stuck position, so aim at the marker just above them instead
function jumpTo(id){const el=document.getElementById(id);if(!el)return;
  const cs=getComputedStyle(el),mark=el.previousElementSibling;
  if(cs.position==="sticky"&&mark?.classList.contains("mark"))scrollTo({top:mark.getBoundingClientRect().top+scrollY-parseFloat(cs.top),behavior:RM.matches?"auto":"smooth"});
  else el.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});
  el.tabIndex=-1;el.focus({preventScroll:true})}

/* ---------- hero copy + log header ---------- */
function renderHero(){
  const t=T[lang],R=t.rc,first=ALL[0].p.d,last=ALL[ALL.length-1].p.d.slice(0,7);
  $("#span").textContent=`${U[lang].span} ${first} → ${last}`;
  $("#stmt").innerHTML=t.h1.replace(/<br[^>]*>/g," ");
  // viewBox 0..100 stretched to the word box (preserveAspectRatio none + non-scaling stroke): fits zh and en without JS sizing
  $("#stmt u")?.insertAdjacentHTML("beforeend",`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="trace" d="M0 0H100V100H0Z"/><path class="pulse" pathLength="100" d="M0 0H100V100H0Z"/></svg>`);
  $("#lede").textContent=t.sub;
  const tiers=["A","B","C"].map(k=>[R[k],ALL.filter(o=>o.p.t===k).length]).filter(([,n])=>n);
  const cs=ALL.map(o=>o.c).filter(Boolean);
  const cells=[[R.p,ALL.length],[R.e,ERAS.length],...tiers,[`${R.c} · ${cs.length} ${R.cs}`,cs.reduce((a,b)=>a+b,0).toLocaleString(lang==="zh"?"zh-TW":"en-US")]];
  $("#loghead").innerHTML=cells.map(([k,v])=>`<div><b>${v}</b><span class="lbl">${k}</span></div>`).join("");
}

/* ---------- project log ---------- */
const DEMOS={pos:renderPOS,crw:renderCRW,bdg:renderBDG,knn:renderKNN,lin:renderLIN,l2:renderL2};  // era-1 demos (js/demos.js)
const shotIx={};
function head(o){return `<header class="obs-h"><span class="lbl">${[o.obs,o.p.d,o.p.code,o.p.st].join(" · ")}</span><span class="lbl">${o.e.sh[lang]} · ${T[lang].tierShort[o.p.t]}</span></header>`}
function prov(srcs){return `<footer class="prov">${srcs.map(s=>`<span class="src"><span>${U[lang].src}</span><span>${s}</span></span>`).join("")}</footer>`}
function entry(o,left,evidence,srcs){
  return `<article class="obs" id="${o.id}" aria-labelledby="${o.id}-t">${head(o)}
    <div class="obs-b"><div class="obs-t"><h3 id="${o.id}-t">${o.p[lang][0]}</h3>${left}</div><div>${evidence}</div></div>${prov(srcs)}</article>`;
}
const stk=p=>`<ol class="stk">${p.st.split(" · ").map((x,i)=>`<li><span class="lbl">${U[lang].stack} ${String(i+1).padStart(2,"0")}</span><span>${x}</span></li>`).join("")}</ol>`;
const link=p=>p.url?`<a class="go" href="${p.url}" target="_blank" rel="noopener">${p.t==="A"&&!p.url.includes("github.com")?T[lang].visit:"GitHub"} ↗</a>`:"";
const demoBox=id=>`<div class="shell"><div class="demo" id="${id}"></div></div>`;
// screenshot viewer: main figure + thumbnails; caps[i] = caption html (or "")
function shots(key,files,alts,caps){
  const i=shotIx[key]||0;
  return `<div class="shots" data-shots="${key}"><figure><a href="${files[i]}" target="_blank" rel="noopener"><img src="${files[i]}" alt="${alts[i]}" width="1600" height="1000" loading="lazy"></a>
      ${caps[i]?`<figcaption>${caps[i]}</figcaption>`:""}</figure>
    <div class="thumbs" role="group" aria-label="${U[lang].shots}">${files.map((f,j)=>`<button type="button" data-j="${j}" aria-pressed="${j===i}" aria-label="${U[lang].shotN} ${j+1}: ${alts[j]}"><img src="${f}" alt="" width="1600" height="1000" loading="lazy"></button>`).join("")}</div></div>`;
}
function renderObs(){
  const u=U[lang],t=T[lang];
  // macro-radar: four indicators straight from the daily snapshot; the full 18-indicator panel folds out below
  const ids=["interest_to_receipts","slope_10y3m","ig_oas","ig15y_yield"];
  const rows=ids.map(id=>MACRO_SNAP.rows.find(r=>r.id===id)).filter(Boolean);
  const spark=sp=>{const mn=Math.min(...sp),mx=Math.max(...sp);return `<svg viewBox="0 0 70 20" aria-hidden="true"><polyline points="${sp.map((v,i)=>`${(i/(sp.length-1)*70).toFixed(1)},${(18-(v-mn)/(mx-mn||1)*16).toFixed(1)}`).join(" ")}"/></svg>`};
  const mrList=`<ul class="mr">${rows.map(r=>`<li><span class="nm">${r[lang]}</span><span class="v">${r.v.toFixed(r.dec)}${r.unit}</span>
      <span class="tr">${t.macro.line} ${lang==="zh"?r.tzh:r.ten}</span>${spark(r.sp)}<span class="ms" data-s="${r.st}">${t.macro.st[r.st]} <span class="d">· ${r.asof}</span></span></li>`).join("")}</ul>
    <ul class="bul note">${bul(u.bul.mrNote)}</ul>
    <details class="more"><summary>${u.mrAll}</summary><div class="shell" role="region" tabindex="0" aria-label="${u.mrAll}"><div class="demo" id="w-macro"></div></div></details>`;
  const html=ALL.map(o=>{const p=o.p;
    if(p.k==="POS dashboard") return entry(o,`<ul class="bul">${bul(u.bul.pos)}</ul>${link(p)}`,
      `<blockquote class="era-q"><span class="lbl">${o.e[lang][0]} · ${o.e.yr}</span><p>${o.e[lang][1]}</p></blockquote>${stk(p)}${demoBox("demo-pos")}`,[u.date]);
    if(p.k==="CIP") return entry(o,`<ul class="bul">${bul(u.bul.cip)}</ul>${link(p)}`,demoBox("w-cip"),[u.fao,u.date]);
    if(p.k==="macro-radar") return entry(o,`<ul class="bul">${bul(u.bul.mr)}</ul>${link(p)}`,mrList,[`${t.macro.tag} · ${t.macro.date} ${MACRO_SNAP.generated_at.slice(0,10)}`,u.pub]);
    const ev=p.demo?demoBox("demo-"+p.demo):p.widget?demoBox("w-"+p.widget)
      :p.img?`<div id="sh-${o.id}">${shots(o.id,p.img,p.img.map((_,j)=>`${p[lang][0]} ${j+1}`),p.img.map(()=>""))}</div>`:"";
    // condensed bullets (U.bul.pb, condensed from content.js); notebook re-runs and named data sources go in the footer
    const left=u.bul.pb[p.k]?`<ul class="bul">${bul(u.bul.pb[p.k])}</ul>`:`<p>${p[lang][1]}</p>`;
    return entry(o,`${left}${stk(p)}${link(p)}`,ev,[p.demo&&NB[p.demo]?NBT[lang].tag:"",u.ds[p.k]||"",u.date].filter(Boolean));
  });
  // AI-native era (e3) entries become a sticky card stack: marker before each card drives the previous card's recede
  const ai=ALL.map((o,i)=>o.e.id==="e3"?i:-1).filter(i=>i>=0),[a0,a1]=[ai[0],ai[ai.length-1]];
  const stack=html.slice(a0,a1+1).map((h,n)=>`<i class="mark" aria-hidden="true" style="view-timeline-name:--card-${n}"></i>`
    +h.replace('class="obs"',`class="obs" style="--index:${n}${n<a1-a0?`;--next:--card-${n+1}`:""}"`));
  $("#obsList").innerHTML=[...html.slice(0,a0),`<div class="stack">${stack.join("")}</div>`,...html.slice(a1+1)].join("");
  // thumbnails swap the main screen (re-render just that viewer, keep focus on the pressed thumb)
  $("#obsList").onclick=e=>{const b=e.target.closest(".thumbs button");if(!b)return;
    const box=b.closest("[data-shots]"),key=box.dataset.shots,j=+b.dataset.j;shotIx[key]=j;
    const host=box.parentElement;
    const o=ALL.find(x=>x.id===key);host.innerHTML=shots(key,o.p.img,o.p.img.map((_,k)=>`${o.p[lang][0]} ${k+1}`),o.p.img.map(()=>""));
    host.querySelector(`.thumbs [data-j="${j}"]`).focus()};
  // mount every demo (renderers unchanged; each one finds its own container)
  ALL.forEach(o=>{if(o.p.demo)DEMOS[o.p.demo]($("#demo-"+o.p.demo))});
  renderTPSI();renderSOL();renderALT();renderMACRO();renderTour("cip",u.bul.cipSteps.map(b=>`<ul class="bul">${bul(b)}</ul>`));renderTour("logos");renderTour("tp");
}

/* ---------- render + controls ---------- */
let Field,Pond;
function render(){
  document.documentElement.lang=lang==="zh"?"zh-Hant":"en";
  $$("[data-u]").forEach(el=>el.textContent=U[lang][el.dataset.u]);
  $("#langBtn").textContent=U[lang].lang;$("#langBtn").setAttribute("aria-label",U[lang].langA);themeUi();
  $("#pts").setAttribute("aria-label",U[lang].figT);
  $("#obsS").innerHTML=bul(U[lang].bul.obsS);
  $("#cap").innerHTML=bul(U[lang].cap);
  $("#mT").textContent=T[lang].mT;$("#mS").innerHTML=bul(U[lang].bul.mS);
  $("#fT").textContent=T[lang].fT;$("#fN").textContent=T[lang].fN;
  renderHero();renderObs();renderMethod();
  if(Field){Field.hideTip();Field.layout()}
  Pond?.label();
}
let theme=document.documentElement.dataset.theme==="light"?"light":"dark";
function themeUi(){const next=theme==="dark"?"light":"dark",b=$("#themeBtn");b.textContent=U[lang].theme[next];b.setAttribute("aria-label",U[lang].themeA[next])}
function applyTheme(){document.documentElement.dataset.theme=theme;C=readC();$('meta[name="theme-color"]').content=C.bg;themeUi();Field?.draw();Pond?.draw()}
$("#themeBtn").onclick=()=>{theme=theme==="dark"?"light":"dark";try{localStorage.setItem("theme",theme)}catch(e){}applyTheme()};
$("#langBtn").onclick=()=>{lang=lang==="zh"?"en":"zh";render()};
$("#fieldSw").onclick=e=>{fieldOn=!fieldOn;e.currentTarget.setAttribute("aria-checked",fieldOn);Field.draw()};
// email is stored reversed in data-m and only assembled on click (Enter on a focused <a> fires click too)
$("[data-m]").onclick=e=>{e.preventDefault();const [u,d]=e.currentTarget.dataset.m.split("|").map(x=>[...x].reverse().join(""));location.href="mailto:"+u+"@"+d};

applyTheme();
render();
Field=initField();Pond=initPond();Pond.label();
document.documentElement.classList.remove("js-pending");  // first render done: show the shell (see index.html)
