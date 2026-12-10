/* Hero "build timeline" field: canvas 2D, hand-written. One point per project (ALL, built in main.js), grouped by era;
   debug view overlays telemetry; AI-era projects get an illustrative routing network of the five PIPE roles.
   initField() is called once by main.js; it returns {layout, draw, hideTip}. */
function initField(){
  const cv=$("#cv"),cx=cv.getContext("2d"),box=$("#field"),tip=$("#tip");
  const MONO='"JetBrains Mono","Noto Sans TC",monospace';
  const AI_ERAS=[2,3];            // e3 AI-native, e4 civic: where the five-role method applies
  let W=0,H=0,G=null,t0=performance.now(),raf=0,visible=true,tipI=-1;
  function layout(){
    W=box.clientWidth;H=box.clientHeight;if(!W)return;const dpr=Math.min(devicePixelRatio||1,2);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);
    const l=24,r=12,span=W-l-r;let x=l;
    // one equal segment per era; inside it, points are evenly spaced in date order (ALL is date-sorted)
    const bands=ERAS.map(()=>{const b={x0:x,x1:x+span/ERAS.length};x=b.x1;return b});
    const axis=H-22,lane={A:axis*.66,B:axis*.8,C:axis*.92};
    const raw=ALL.map(o=>{const b=bands[o.ei],same=ALL.filter(q=>q.ei===o.ei),n=same.length,f=n>1?same.indexOf(o)/(n-1):.5;
      return {...o,x:b.x0+(b.x1-b.x0)*(.1+.8*f),y:lane[o.p.t],r:o.c?3+Math.sqrt(o.c)/3:3.5}});
    // nudge points that share a date and row so none hides another
    const off=[0,-14,14,-28,28];
    const placed=raw.reduce((acc,p)=>{const k=acc.filter(q=>q.p.t===p.p.t&&Math.abs(q.x-p.x)<14).length;return [...acc,{...p,y:p.y+off[k%off.length]}]},[]);
    const nx0=bands[2].x0+16,nx1=W-r-16;
    const nodes=PIPE.en.map((_,i)=>({x:nx0+(nx1-nx0)*i/4,y:H*(.34-.12*Math.sin(Math.PI*i/4))}));
    // debug-view code labels: greedy placement, first of right/above/below/left that hits no point and no earlier label;
    // if "CODE commits" fits nowhere, try the bare code, else drop the label (narrow fields)
    cx.font=`500 9px ${MONO}`;
    // obstacles: points, the row letters (x=6) and debug tier labels (x=16) at the left edge, and the axis band with its era names
    const rowLabs=Object.entries(lane).flatMap(([k,y])=>[[4,y-5,14,y+5],[14,y-17,18+cx.measureText(T[lang].tierShort[k]).width,y-6]]);
    const boxes=[...placed.map(p=>[p.x-p.r-1,p.y-p.r-1,p.x+p.r+1,p.y+p.r+1]),...rowLabs,[0,axis-2,W,H]],hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
    const pts=placed.map(p=>{
      for(const s of p.c?[`${p.p.code} ${p.c}`,p.p.code]:[p.p.code]){const w=cx.measureText(s).width,cxm=Math.min(Math.max(p.x,w/2+2),W-w/2-2);
        const cand=[[p.x+p.r+4,p.y+3.5,"left"],[cxm,p.y-p.r-5,"center"],[cxm,p.y+p.r+11,"center"],[p.x-p.r-4,p.y+3.5,"right"]];
        const bx=([x,y,a])=>{const x0=a==="left"?x:a==="center"?x-w/2:x-w;return [x0-2,y-8,x0+w+2,y+1]};
        const pick=cand.find(c=>{const b=bx(c);return b[0]>=0&&b[2]<=W&&!boxes.some(o=>hit(b,o))});
        if(pick){boxes.push(bx(pick));return {...p,lab:[s,...pick]}}}
      return {...p,lab:null}});
    G={l,r,bands,lane,pts,nodes,axis};
    $("#pts").innerHTML=pts.map((p,i)=>`<button class="pt" type="button" data-i="${i}" style="left:${p.x}px;top:${p.y}px" aria-label="${p.obs} · ${p.p.code} · ${strip(p.p[lang][0])}"></button>`).join("");
    $$("#pts .pt").forEach(b=>{const show=()=>showTip(+b.dataset.i);b.onmouseenter=show;b.onfocus=show;b.onmouseleave=hideTip;b.onblur=hideTip;
      b.onclick=()=>{show();jumpTo(G.pts[+b.dataset.i].id)}});
    draw(performance.now());
  }
  function showTip(i){tipI=i;const p=G.pts[i];$("b",tip).textContent=`${p.obs} · ${p.p.code}`;$("span",tip).textContent=strip(p.p[lang][0]);
    tip.classList.add("on");const w=tip.offsetWidth;tip.style.left=Math.min(Math.max(p.x,w/2+4),W-w/2-4)+"px";tip.style.top=p.y+"px";if(RM.matches||!visible)draw(performance.now())}
  function hideTip(){tipI=-1;tip.classList.remove("on");if(RM.matches)draw(performance.now())}
  const lerp=(a,b,u)=>a+(b-a)*u, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  function txt(s,x,y,col,size=10,align="left"){cx.font=`500 ${size}px ${MONO}`;cx.fillStyle=col;cx.textAlign=align;cx.fillText(s,x,y)}
  function draw(now){
    if(!G)return;
    const {l,bands,pts,nodes,axis,lane}=G,still=RM.matches;
    const t=now-t0,rv=still?1:clamp(t/2400),cur=l+rv*(W-l-G.r+40),net=still?1:clamp((t-2400)/700);
    cx.clearRect(0,0,W,H);
    // axis, era ticks; each segment is labelled with its era name (short name when the full one does not fit)
    cx.strokeStyle=C.rule;cx.lineWidth=1;cx.beginPath();cx.moveTo(l,axis+.5);cx.lineTo(W-G.r,axis+.5);cx.stroke();
    bands.forEach((b,i)=>{const e=ERAS[i],room=b.x1-b.x0-10;
      cx.beginPath();cx.moveTo(Math.round(b.x0)+.5,axis-4);cx.lineTo(Math.round(b.x0)+.5,axis+4);cx.stroke();
      cx.font=`500 10px ${MONO}`;const nm=cx.measureText(e[lang][0]).width<=room?e[lang][0]:e.sh[lang];
      txt(nm,b.x0+5,axis+15,C.t2,10);
    });
    Object.entries(lane).forEach(([k,y])=>txt(k,6,y+3.5,C.t3,10));
    // debug view: era boundaries, counts, commit totals, row rules
    if(fieldOn){
      cx.save();cx.setLineDash([2,4]);
      bands.forEach(b=>{cx.beginPath();cx.moveTo(Math.round(b.x0)+.5,6);cx.lineTo(Math.round(b.x0)+.5,axis);cx.stroke()});
      Object.values(lane).forEach(y=>{cx.beginPath();cx.moveTo(l,y+.5);cx.lineTo(W-G.r,y+.5);cx.stroke()});
      cx.restore();
      bands.forEach((b,i)=>{const e=ERAS[i],sum=e.items.reduce((a,p)=>a+commitsOf(p),0);
        txt(W<560?`E${i+1}`:`E${i+1} ${e.sh[lang]}`,b.x0+5,16,C.acc,10);txt(W<560?`${e.items.length}·Σ${sum||"—"}`:`${e.items.length} LOG · Σ${sum||"—"}`,b.x0+5,29,C.t3,9.5)});
      Object.entries(lane).forEach(([k,y])=>txt(T[lang].tierShort[k],16,y-8,C.t3,9));
    }
    // routing network (AI-native eras): pipeline chain, return loop, dispatch links to projects
    if(net>0){
      cx.globalAlpha=net;
      const targets=pts.filter(p=>AI_ERAS.includes(p.ei)),ex=nodes[2];
      cx.strokeStyle=C.acc;cx.globalAlpha=net*.2;cx.beginPath();targets.forEach(p=>{cx.moveTo(ex.x,ex.y);cx.lineTo(p.x,p.y)});cx.stroke();cx.globalAlpha=net;
      cx.strokeStyle=C.t3;cx.beginPath();nodes.forEach((n,i)=>i?cx.lineTo(n.x,n.y):cx.moveTo(n.x,n.y));cx.stroke();
      const k=nodes[4],o=nodes[0],cyR=H*.47;
      cx.save();cx.setLineDash([3,4]);cx.beginPath();cx.moveTo(k.x,k.y);cx.quadraticCurveTo((k.x+o.x)/2,cyR,o.x,o.y);cx.stroke();cx.restore();
      nodes.forEach((n,i)=>{cx.fillStyle=C.bg;cx.strokeStyle=C.t1;cx.fillRect(n.x-4,n.y-4,8,8);cx.strokeRect(n.x-3.5,n.y-3.5,7,7);
        txt(["ORC","SCT","EXE","VER","KB"][i],n.x,n.y-10,C.t2,9.5,"center");
        if(fieldOn&&W>=560)txt(PIPE[lang][i][1],n.x,n.y+19,C.acc,10,"center")});
      if(fieldOn&&W>=560)txt(U[lang].routing,nodes[0].x-6,cyR+14,C.t3,9.5);
      // packets: chain O→S→E→V→K→(return)O every 4s; Executor dispatches one packet to an AI-era project per cycle
      if(!still){
        const tt=t-3100;if(tt>0){
          const m=tt%4000,cyc=Math.floor(tt/4000),s=Math.floor(m/800),u=(m%800)/800;
          let px,py;
          if(s<4){px=lerp(nodes[s].x,nodes[s+1].x,u);py=lerp(nodes[s].y,nodes[s+1].y,u)}
          else{const qx=(k.x+o.x)/2;px=(1-u)**2*k.x+2*(1-u)*u*qx+u*u*o.x;py=(1-u)**2*k.y+2*(1-u)*u*cyR+u*u*o.y}
          cx.fillStyle=C.acc;cx.fillRect(px-2.5,py-2.5,5,5);
          const tg=targets[cyc%targets.length],dm=m-1600;
          if(dm>0&&dm<1000){const v=dm/1000;cx.fillRect(lerp(ex.x,tg.x,v)-2,lerp(ex.y,tg.y,v)-2,4,4)}
          if(dm>=1000&&dm<1800){const v=(dm-1000)/800;cx.strokeStyle=C.acc;cx.globalAlpha=net*(1-v);cx.beginPath();cx.arc(tg.x,tg.y,tg.r+3+v*12,0,Math.PI*2);cx.stroke();cx.globalAlpha=net}
        }
      }
      cx.globalAlpha=1;
    }
    // project points, revealed by the timeline cursor
    pts.forEach((p,i)=>{
      const a=still?1:clamp((cur-p.x)/40);if(!a)return;
      cx.globalAlpha=a;cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);
      const hot=i===tipI;
      if(p.c){cx.fillStyle=hot?C.acc:C.t1;cx.fill()}else{cx.strokeStyle=hot?C.acc:C.t1;cx.lineWidth=1.2;cx.stroke();cx.lineWidth=1}
      if(fieldOn&&p.lab){const [s,x,y,al]=p.lab;txt(s,x,y,C.t2,9,al)}
      cx.globalAlpha=1;
    });
    if(rv<1){cx.strokeStyle=C.acc;cx.globalAlpha=.7;cx.beginPath();cx.moveTo(Math.round(cur)+.5,6);cx.lineTo(Math.round(cur)+.5,axis);cx.stroke();cx.globalAlpha=1}
  }
  function loop(now){raf=0;draw(now);schedule()}
  function schedule(){if(!raf&&!RM.matches&&visible&&!document.hidden)raf=requestAnimationFrame(loop)}
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;schedule()}).observe(box);
  document.addEventListener("visibilitychange",schedule);
  RM.addEventListener("change",()=>{draw(performance.now());schedule()});
  new ResizeObserver(()=>{hideTip();tip.style.left="";layout()}).observe(box);  // a tip left at the old width would overflow a narrower page
  document.fonts.ready.then(()=>draw(performance.now()));
  schedule();
  return {layout,draw:()=>draw(performance.now()),hideTip};
}
