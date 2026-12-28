(function(){
const $=id=>document.getElementById(id), NS="http://www.w3.org/2000/svg";
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const PAL=["#b4451f","#1f6f8b","#7a5cc0","#2f7d4f","#c08a1a","#c0457f","#3d6fd6","#5b8c1f","#8a5a2b","#0f8f8f"];
const W=600,H=492,CX=300,CY=246;
let state={topo:"blackboard",n:16,seeded:false,group:"lamm"};

// ---------- layouts: return {nodes:[{x,y,kind,grp}], edges:[[i,j]], total} ----------
function circle(n,r,cx=CX,cy=CY,ph=-Math.PI/2){return Array.from({length:n},(_,i)=>({x:cx+r*Math.cos(ph+2*Math.PI*i/n),y:cy+r*Math.sin(ph+2*Math.PI*i/n)}));}
function rings(n,cx=CX,cy=CY,rmax=205,rmin=70){ // concentric rings for large n
  const out=[];let left=n,ring=0;const per=n<=28?n:Math.ceil(n/Math.ceil(n/40));const cnt=Math.ceil(n/per);
  while(left>0){const m=Math.min(per,left);const r=cnt===1?rmax:rmax-(rmax-rmin)*ring/(cnt-1);out.push(...circle(m,r,cx,cy,-Math.PI/2+ring*0.15));left-=m;ring++;}
  return out;}
function gridPts(n,x0=50,y0=50,x1=550,y1=440){const c=Math.ceil(Math.sqrt(n*(x1-x0)/(y1-y0))),r=Math.ceil(n/c);
  return Array.from({length:n},(_,i)=>({x:c===1?(x0+x1)/2:x0+(x1-x0)*(i%c)/(c-1),y:r===1?(y0+y1)/2:y0+(y1-y0)*Math.floor(i/c)/(r-1),c:i%c,r:Math.floor(i/c),cols:c}));}
const LAY={
 chain(n){const p=gridPts(n);p.forEach(q=>{if(q.r%2)q.x=W-q.x;});const e=[];for(let i=0;i<n-1;i++)e.push([i,i+1]);return{nodes:p,edges:e};},
 independent(n){const p=gridPts(n,50,40,550,360);const s={x:CX,y:450,kind:"hub"};return{nodes:[...p,s],edges:p.map((_,i)=>[i,n])};},
 star(n){const p=rings(n);return{nodes:[...p,{x:CX,y:CY,kind:"lead"}],edges:p.map((_,i)=>[i,n])};},
 market(n){const p=rings(n);const r=rng(n*7+3);const win=Math.floor(r()*n);return{nodes:[...p,{x:CX,y:CY,kind:"hub"}],edges:p.map((_,i)=>[i,n]),strong:[[n,win]],dashed:true};},
 blackboard(n){const p=rings(n);return{nodes:[...p,{x:CX,y:CY,kind:"board"}],edges:p.map((_,i)=>[i,n])};},
 ring(n){const p=circle(n,205);const e=[];for(let i=0;i<n;i++)if(n>1&&(n>2||i<1))e.push([i,(i+1)%n]);return{nodes:p,edges:e};},
 mesh(n){const p=circle(n,205);const e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return{nodes:p,edges:e};},
 tree(n){const b=4,nodes=[],edges=[];const depth=i=>{let d=0;while(i>0){i=Math.floor((i-1)/b);d++;}return d;};
   const maxd=depth(n-1)||1;const byd={};for(let i=0;i<n;i++){const d=depth(i);(byd[d]=byd[d]||[]).push(i);}
   for(let i=0;i<n;i++){const d=depth(i),arr=byd[d],k=arr.indexOf(i);const full=Math.pow(b,d);
     nodes.push({x:50+500*(k+0.5)/Math.max(arr.length,Math.min(full,arr.length)),y:45+400*d/maxd,kind:i===0?"lead":undefined});
     if(i>0)edges.push([Math.floor((i-1)/b),i]);}
   return{nodes,edges};},
 layered(n){const w=Math.max(1,Math.round(n/3)),nodes=[],edges=[];const L=3;
   for(let l=0;l<L;l++)for(let i=0;i<w;i++)nodes.push({x:90+140*l,y:w===1?CY:40+410*i/(w-1)});
   nodes.push({x:530,y:CY,kind:"lead"});
   for(let l=0;l<L-1;l++)for(let i=0;i<w;i++)for(let j=0;j<w;j++)edges.push([l*w+i,(l+1)*w+j]);
   for(let i=0;i<w;i++)edges.push([(L-1)*w+i,L*w]);return{nodes,edges};},
 dag(n){const r=rng(n*31+7),L=Math.max(2,Math.ceil(Math.sqrt(n))),nodes=[],lay=[];
   for(let i=0;i<n;i++){const l=n===1?0:Math.min(L-1,Math.floor(i*L/n));lay.push(l);nodes.push({l});}
   for(let l=0;l<L;l++){const ids=nodes.map((q,i)=>q.l===l?i:-1).filter(i=>i>=0);ids.forEach((i,k)=>{nodes[i].x=60+480*l/(L-1)+(r()-.5)*24;nodes[i].y=ids.length===1?CY:45+400*k/(ids.length-1)+(r()-.5)*14;});}
   const edges=[],seen=new Set();const add=(a,b)=>{const k=a+"-"+b;if(a!==b&&!seen.has(k)){seen.add(k);edges.push([a,b]);}};
   for(let i=0;i<n;i++){if(lay[i]===0)continue;const prev=nodes.map((q,j)=>q.l<lay[i]?j:-1).filter(j=>j>=0);
     const near=prev.filter(j=>nodes[j].l===lay[i]-1);add(near[Math.floor(r()*near.length)],i);if(r()<0.6)add(prev[Math.floor(r()*prev.length)],i);}
   return{nodes,edges};},
 cluster(n){const k=Math.max(1,Math.round(Math.sqrt(n))),nodes=[],edges=[];const cs=circle(k,k===1?0:160);const per=Math.floor(n/k),extra=n-per*k;
   const leads=[];for(let c=0;c<k;c++){const m=per+(c<extra?1:0);const start=nodes.length;const rr=k===1?150:Math.min(60,150/Math.sqrt(k)+8);
     nodes.push(...circle(m,m===1?0:rr,cs[c].x,cs[c].y).map(q=>({...q,grp:c})));
     for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)edges.push([start+i,start+j]);leads.push(start);}
   const d=nodes.length;nodes.push({x:CX,y:CY,kind:"lead"});leads.forEach(l=>edges.push([d,l]));return{nodes,edges,strongFrom:edges.length-k};},
 guilds(n){const ratio=[1,3,3,1],names=["Experiment","Microscopy","Theory","Prediction"],nodes=[],edges=[];
   const cs=[{x:120,y:110},{x:480,y:110},{x:480,y:382},{x:120,y:382}];let cnt=ratio.map(r=>Math.floor(n*r/8));let rem=n-cnt.reduce((a,b)=>a+b,0);
   for(const i of [1,2,0,3]){if(rem<=0)break;cnt[i]++;rem--;}
   const b=n;const starts=[];let idx=0;
   for(let g=0;g<4;g++){const m=cnt[g];starts.push(idx);const rr=Math.min(85,18+6*Math.sqrt(m)*2.2);const ps=m<=22?circle(m,m===1?0:rr,cs[g].x,cs[g].y):rings(m,cs[g].x,cs[g].y,92,30);
     ps.forEach((q,i)=>{nodes.push({...q,grp:g});edges.push([idx+i,b]);if(m>1&&(m>2||i<1))edges.push([idx+i,idx+(i+1)%m]);});idx+=m;}
   nodes.push({x:CX,y:CY,kind:"board"});return{nodes,edges,labels:cs.map((c,g)=>({x:c.x,y:g<2?14:486,t:names[g]+" ("+cnt[g]+")"}))};},
 spatial(n){const r=rng(n*13+5),nodes=[],edges=[];const m=Math.max(1,Math.round(n/3));
   for(let i=0;i<n;i++)nodes.push({x:40+520*r(),y:35+420*r()});
   for(let j=0;j<m;j++)nodes.push({x:60+480*r(),y:55+380*r(),kind:"art"});
   for(let i=0;i<n;i++){const d=[];for(let j=0;j<m;j++){const a=nodes[n+j];d.push([Math.hypot(a.x-nodes[i].x,a.y-nodes[i].y),n+j]);}d.sort((a,b)=>a[0]-b[0]);
     d.slice(0,Math.min(2,m)).forEach(q=>edges.push([i,q[1]]));}
   for(let j=0;j<m-1;j++){ // artifact inheritance: nearest earlier artifact
     let best=-1,bd=1e9;for(let q=0;q<j;q++){const dd=Math.hypot(nodes[n+j].x-nodes[n+q].x,nodes[n+j].y-nodes[n+q].y);if(dd<bd){bd=dd;best=q;}}
     if(best>=0&&bd<170)edges.push([n+best,n+j]);}
   return{nodes,edges};},
};

// ---------- draw ----------
let raf=0,pulses=[];
function draw(){
  const T=TOPOLOGIES.find(t=>t.id===state.topo),n=state.n,svg=$("canvas");svg.innerHTML="";cancelAnimationFrame(raf);
  const L=LAY[T.id](n);const agents=L.nodes.filter(q=>!q.kind||q.kind==="lead").length;
  const rad=Math.max(2.2,Math.min(13,95/Math.sqrt(L.nodes.length)));
  const cap=1800;let edges=L.edges;const total=edges.length;
  if(total>cap){const r=rng(99);edges=edges.filter(()=>r()<cap/total);}
  const ge=el("g",{stroke:"var(--mute)","stroke-width":total>400?0.35:total>120?0.6:1,opacity:total>400?0.45:0.6,fill:"none"},svg);
  edges.forEach(([a,b])=>el("line",{x1:L.nodes[a].x,y1:L.nodes[a].y,x2:L.nodes[b].x,y2:L.nodes[b].y,...(L.dashed?{"stroke-dasharray":"3 3"}:{})},ge));
  (L.strong||[]).forEach(([a,b])=>el("line",{x1:L.nodes[a].x,y1:L.nodes[a].y,x2:L.nodes[b].x,y2:L.nodes[b].y,stroke:"var(--acc)","stroke-width":2.5},svg));
  const gp=el("g",{},svg);
  const gn=el("g",{},svg);
  L.nodes.forEach((q,i)=>{
    let fill="var(--ink)";
    if(state.seeded&&!q.kind)fill=PAL[i%PAL.length]; else if(q.grp!==undefined&&!q.kind)fill=state.seeded?PAL[i%PAL.length]:"var(--ink)";
    if(q.kind==="board"||q.kind==="hub"){const s=Math.max(16,rad*2.6);el("rect",{x:q.x-s,y:q.y-s*0.7,width:2*s,height:1.4*s,rx:4,fill:"var(--panel)",stroke:"var(--acc)","stroke-width":2},gn);
      const t=el("text",{x:q.x,y:q.y+4,"text-anchor":"middle","font-size":11,fill:"var(--acc)"},gn);t.textContent=q.kind==="board"?"board":(T.id==="market"?"auction":"select");}
    else if(q.kind==="art"){const s=Math.max(3,rad*0.9);el("rect",{x:q.x-s,y:q.y-s,width:2*s,height:2*s,fill:"var(--panel)",stroke:"var(--acc)","stroke-width":1.5},gn);}
    else if(q.kind==="lead"){el("circle",{cx:q.x,cy:q.y,r:Math.max(rad*1.5,7),fill:"var(--acc)"},gn);}
    else el("circle",{cx:q.x,cy:q.y,r:rad,fill},gn);
  });
  (L.labels||[]).forEach(l=>{const t=el("text",{x:l.x,y:l.y,"text-anchor":"middle","font-size":12,fill:"var(--mute)"},svg);t.textContent=l.t;});
  if(total>cap){const t=el("text",{x:8,y:H-6,"font-size":11,fill:"var(--mute)"},svg);t.textContent="Showing "+edges.length.toLocaleString()+" of "+total.toLocaleString()+" links";}
  // pulses
  pulses=[];
  if($("anim").checked&&edges.length&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    const k=Math.min(36,Math.max(4,Math.round(edges.length/3)));const r=rng(5);
    for(let i=0;i<k;i++){const c=el("circle",{r:Math.max(1.8,rad*0.38),fill:"var(--acc2)"},gp);pulses.push({c,e:edges[Math.floor(r()*edges.length)],t:r(),v:0.004+0.004*r(),rev:r()<0.5});}
    const step=()=>{for(const p of pulses){p.t+=p.v;if(p.t>1){p.t=0;p.e=edges[Math.floor(Math.random()*edges.length)];p.rev=Math.random()<0.5&&!["chain","dag","layered","tree"].includes(T.id);}
      const a=L.nodes[p.e[p.rev?1:0]],b=L.nodes[p.e[p.rev?0:1]];p.c.setAttribute("cx",a.x+(b.x-a.x)*p.t);p.c.setAttribute("cy",a.y+(b.y-a.y)*p.t);}
      raf=requestAnimationFrame(step);};step();
  }
  $("legend").innerHTML=state.seeded
    ?'<span>Each colour is a different rare-context channel assigned to that agent (see the generator below).</span>'
    :'<span>All agents carry the same brief. Tick "Seed rare context" to give each a different source channel.</span>';
  drawSide(T,n,total);drawScale();
}
const fmt=x=>x>=1000?Math.round(x).toLocaleString():(Math.round(x*10)/10).toString();
function drawSide(T,n){
  const users=SYSTEMS.filter(s=>s.topo===T.id);
  $("side").innerHTML=`<h3>${esc(T.name)}</h3><p class="small">${esc(T.who)}</p>
  <div class="stats">
   <div class="stat"><b>${fmt(T.links(n))}</b><span>links at N = ${n}</span></div>
   <div class="stat"><b>${fmt(T.links(256))}</b><span>links at N = 256</span></div>
   <div class="stat"><b>${fmt(T.hops(n))}</b><span>hops, farthest pair</span></div>
   <div class="stat"><b>${fmt(T.load(n))}</b><span>inputs to busiest node</span></div>
  </div>
  <p class="small">${esc(T.cost)}</p>
  <h3 style="margin-top:12px">Used by</h3>
  ${users.length?`<ul class="users">${users.map(s=>`<li>${s.url?`<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>`:esc(s.name)} <span class="mute">${esc(s.people)}</span></li>`).join("")}</ul>`:'<p class="small mute">No system in this catalog.</p>'}`;
}
function drawScale(){
  const svg=$("scale");svg.innerHTML="";const X0=56,X1=985,Y0=20,Y1=318;const xs=v=>X0+(X1-X0)*Math.log2(v)/8,ys=v=>Y1-(Y1-Y0)*Math.log10(Math.max(1,v))/4.6;
  for(let p=0;p<=8;p++){const x=xs(2**p);el("line",{x1:x,y1:Y0,x2:x,y2:Y1,stroke:"var(--line)"},svg);const t=el("text",{x,y:Y1+16,"text-anchor":"middle","font-size":11,fill:"var(--mute)"},svg);t.textContent=2**p;}
  for(let p=0;p<=4;p++){const y=ys(10**p);el("line",{x1:X0,y1:y,x2:X1,y2:y,stroke:"var(--line)"},svg);const t=el("text",{x:X0-6,y:y+4,"text-anchor":"end","font-size":11,fill:"var(--mute)"},svg);t.textContent=(10**p).toLocaleString();}
  let t=el("text",{x:(X0+X1)/2,y:352,"text-anchor":"middle","font-size":12,fill:"var(--mute)"},svg);t.textContent="Agents (N)";
  t=el("text",{x:14,y:(Y0+Y1)/2,"text-anchor":"middle","font-size":12,fill:"var(--mute)",transform:`rotate(-90 14 ${(Y0+Y1)/2})`},svg);t.textContent="Links";
  const classes=[["mesh","N²/2: mesh"],["layered","N²/4.5: layered ensemble"],["cluster","N^1.5: hierarchy of clusters"],["spatial","3N: spatial stigmergy"],["guilds","2N: guilds on a board"],["blackboard","N: board, star, ring, chain, tree, market, best-of-N"]];
  const curId=classes.find(c=>c[0]===state.topo)?state.topo:(["dag"].includes(state.topo)?null:"blackboard");
  const draw1=(id,col,wd,dash)=>{const T=TOPOLOGIES.find(q=>q.id===id);let d="";for(let p=0;p<=8;p+=0.25){const n=Math.max(1,Math.round(2**p));d+=(d?"L":"M")+xs(2**p)+" "+ys(T.links(n));}
    el("path",{d,fill:"none",stroke:col,"stroke-width":wd,...(dash?{"stroke-dasharray":dash}:{})},svg);};
  classes.forEach(([id],i)=>draw1(id,id===curId?"var(--acc)":PAL[(i+1)%PAL.length],id===curId?3.5:1.6));
  if(state.topo==="dag")draw1("dag","var(--acc)",3.5);
  const T=TOPOLOGIES.find(q=>q.id===state.topo);el("circle",{cx:xs(state.n),cy:ys(T.links(state.n)),r:6,fill:"var(--acc)",stroke:"var(--panel)","stroke-width":2},svg);
  $("scalelegend").innerHTML=classes.map(([id,l],i)=>`<span><span class="dot" style="background:${id===curId?"var(--acc)":PAL[(i+1)%PAL.length]}"></span>${esc(l)}</span>`).join("")+(state.topo==="dag"?'<span><span class="dot" style="background:var(--acc)"></span>1.6N: irregular DAG</span>':"")+'<span>Highlighted: '+esc(T.name)+'</span>';
}
function drawList(){
  $("tlist").innerHTML=TOPOLOGIES.map(t=>`<button data-id="${t.id}" aria-pressed="${t.id===state.topo}">${esc(t.name)}<span class="ct">${SYSTEMS.filter(s=>s.topo===t.id).length}</span></button>`).join("");
}
function setTopo(id,scroll){state.topo=id;drawList();draw();if(scroll)$("tlist").parentElement.scrollIntoView({behavior:"smooth",block:"start"});}
$("tlist").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setTopo(b.dataset.id);});
$("n").addEventListener("input",e=>{state.n=Math.round(2**(+e.target.value));$("nval").textContent=state.n;draw();});
$("seedtoggle").addEventListener("change",e=>{state.seeded=e.target.checked;draw();});
$("anim").addEventListener("change",draw);

// ---------- evidence ----------
$("evidence").innerHTML=EVIDENCE.map(E=>`<div class="panel"><h3>${esc(E.title)}</h3><div class="bars">${E.rows.map(([l,v])=>`<span>${esc(l)}</span><span><span class="bar" style="display:block;width:${Math.max(0.5,100*v/E.max)}%"></span></span><span>${v}${E.unit==="R²"?"":E.unit}</span>`).join("")}</div><p class="small mute">${esc(E.note)} <a href="${E.src}" target="_blank" rel="noopener">Source</a></p></div>`).join("");

// ---------- systems ----------
function drawSystems(){
  $("gtabs").innerHTML=Object.entries(GROUPS).map(([k,v])=>`<button data-g="${k}" aria-pressed="${k===state.group}">${esc(v)} (${SYSTEMS.filter(s=>s.g===k).length})</button>`).join("");
  $("systems").innerHTML=SYSTEMS.filter(s=>s.g===state.group).map(s=>{const T=TOPOLOGIES.find(t=>t.id===s.topo);
    return `<div class="card"><div><h3>${s.url?`<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>`:esc(s.name)}</h3>
    <div class="small mute">${esc(s.people)}${s.year?", "+s.year:""}</div>
    <button class="tag" data-topo="${T.id}" title="Show this wiring">${esc(T.name)}</button>${s.checked?"":'<span class="tag un" style="cursor:default">not re-checked</span>'}
    <div class="small" style="margin-top:6px"><b>Scale:</b> ${esc(s.scale)}</div></div>
    <div class="small"><p>${esc(s.how)}</p>${s.finding?`<p><b>Reported:</b> ${esc(s.finding)}</p>`:""}${s.note?`<p class="mute">${esc(s.note)}</p>`:""}</div></div>`;}).join("");
}
$("gtabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b){state.group=b.dataset.g;drawSystems();}});
$("systems").addEventListener("click",e=>{const b=e.target.closest("[data-topo]");if(b)setTopo(b.dataset.topo,true);});

// ---------- seed packs ----------
$("chtable").insertAdjacentHTML("beforeend",CHANNELS.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.how)}</td><td class="mute">${esc(c.basis)}</td></tr>`).join(""));
function pack(){
  const topic=$("topic").value.trim()||"the topic",k=Math.max(1,Math.min(64,+$("k").value||1)),r=rng((+$("rs").value||1)*2654435761);
  const order=CHANNELS.map((c,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  const fields=BRIDGE_FIELDS.map(f=>[r(),f]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  const eras=["before 1980","1980–1995","1995–2005","2005–2015"];
  let out=`SWARM BRIEF: ${topic}\n${k} subagents. Every agent gets a different channel. Shared rules:\n`+
  `1. Work only through your assigned channel for the first half of your budget.\n`+
  `2. Post your first finding to the shared board BEFORE reading the board.\n`+
  `3. Each finding needs a source (URL or file), how you found it, and one sentence on what it says that a top-10 search result would not.\n`+
  `4. A finding that restates a review article, Wikipedia or a first-page result does not count.\n`+
  `5. After posting, read the board and reply to one finding you can contradict, extend or connect to yours.\n`+
  `6. If your channel yields nothing, say so and report what you tried. Do not fall back to the obvious search.\n`;
  for(let i=0;i<k;i++){const c=CHANNELS[order[i%order.length]];const round=Math.floor(i/order.length);
    let extra="";if(c.id==="bridge")extra=` Field: ${fields[(i+round)%fields.length]}.`;
    else if(c.id==="lang")extra=` Constraint: ${["German","Russian","Japanese","French","Chinese","Spanish"][(i+round)%6]} sources, or anything ${eras[(i+round)%eras.length]}.`;
    else if(round>0)extra=` Variation ${round+1}: restrict to ${eras[(i+round)%eras.length]}.`;
    out+=`\nAGENT ${i+1} — ${c.name}\n${c.how}${extra}\n`;}
  $("pack").textContent=out;
}
["topic","k","rs"].forEach(id=>$(id).addEventListener("input",pack));
$("copy").addEventListener("click",()=>{navigator.clipboard&&navigator.clipboard.writeText($("pack").textContent).then(()=>{$("copy").textContent="Copied";setTimeout(()=>$("copy").textContent="Copy",1200);});});

// ---------- sources ----------
const srcs=[["gwern, Internet search tips","https://gwern.net/search"],["Clew, A secret web","https://blog.clew.se/posts/secret-web/"],["Vivian Rogers (jazzloafing)","https://jazzloafing.com/"],["Swarms structures catalog","https://docs.swarms.world/architectures/structures-catalog"],["LAMM publications","https://lamm.mit.edu/publications/"]];
$("srclist").innerHTML="Also used: "+srcs.map(s=>`<a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(" · ");

drawList();drawSystems();pack();draw();
})();
