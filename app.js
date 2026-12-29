(function(){
const $=id=>document.getElementById(id), NS="http://www.w3.org/2000/svg";
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const PAL=["#b4451f","#1f6f8b","#7a5cc0","#2f7d4f","#c08a1a","#c0457f","#3d6fd6","#5b8c1f","#8a5a2b","#0f8f8f"];
const W=600,H=492,CX=300,CY=246;
const initialGroup=new URLSearchParams(location.search).get("group");
let state={topo:"blackboard",n:16,seeded:false,group:Object.hasOwn(GROUPS,initialGroup)?initialGroup:"lamm",systemQuery:"",validation:""};
const researchSystems=SYSTEMS.filter(s=>s.workflow&&s.validation);

// ---------- draw ----------
let raf=0,pulses=[];
function draw(){
  const T=TOPOLOGIES.find(t=>t.id===state.topo),n=state.n,svg=$("canvas");svg.innerHTML="";cancelAnimationFrame(raf);
  const L=SwarmCore.build(T.id,n,1);$("n").disabled=T.id==="triad";$("nval").textContent=L.n;const agents=L.nodes.filter(q=>q.agent).length;
  const rad=Math.max(2.2,Math.min(13,95/Math.sqrt(L.nodes.length)));
  const cap=1800;let edges=L.edges;const total=edges.length;
  if(total>cap){const r=rng(99);edges=edges.filter(()=>r()<cap/total);}
  const defs=el("defs",{},svg),mark=el("marker",{id:"legacyArrow",viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:4,markerHeight:4,orient:"auto-start-reverse"},defs);el("path",{d:"M0 0L10 5 0 10Z",fill:"var(--mute)"},mark);
  const directed=new Set(L.arcs.map(e=>e.join(":")));
  const ge=el("g",{stroke:"var(--mute)","stroke-width":total>400?0.35:total>120?0.6:1,opacity:total>400?0.45:0.6,fill:"none"},svg);
  edges.forEach(([a,b])=>{const f=directed.has(a+":"+b),r=directed.has(b+":"+a),u=f?a:b,v=f?b:a,x=L.nodes[u],y=L.nodes[v],dx=y.x-x.x,dy=y.y-x.y,d=Math.hypot(dx,dy)||1,rr=rad+2;el("line",{x1:x.x+dx/d*rr,y1:x.y+dy/d*rr,x2:y.x-dx/d*rr,y2:y.y-dy/d*rr,...(f&&r?{}:{"marker-end":"url(#legacyArrow)"})},ge)});
  (L.strong||[]).forEach(([a,b])=>el("line",{x1:L.nodes[a].x,y1:L.nodes[a].y,x2:L.nodes[b].x,y2:L.nodes[b].y,stroke:"var(--acc)","stroke-width":2.5},svg));
  const gp=el("g",{},svg);
  const gn=el("g",{},svg);
  L.nodes.forEach((q,i)=>{
    let fill="var(--ink)";
    if(state.seeded&&q.kind==="agent")fill=PAL[i%PAL.length]; else if(q.grp!==undefined)fill=PAL[q.grp%PAL.length];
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
    for(let i=0;i<k;i++){const c=el("circle",{r:Math.max(1.8,rad*0.38),fill:"var(--acc2)"},gp);pulses.push({c,e:L.arcs[Math.floor(r()*L.arcs.length)],t:r(),v:0.004+0.004*r(),rev:false});}
    const step=()=>{for(const p of pulses){p.t+=p.v;if(p.t>1){p.t=0;p.e=L.arcs[Math.floor(Math.random()*L.arcs.length)];p.rev=false;}
      const a=L.nodes[p.e[p.rev?1:0]],b=L.nodes[p.e[p.rev?0:1]];p.c.setAttribute("cx",a.x+(b.x-a.x)*p.t);p.c.setAttribute("cy",a.y+(b.y-a.y)*p.t);}
      raf=requestAnimationFrame(step);};step();
  }
  $("legend").innerHTML=state.seeded
    ?'<span>Colors cycle across illustrative rare-context channels; they are not measured diversity (see the generator below).</span>'
    :'<span>Neutral coloring. Tick "Seed rare context" to give each a balanced rare-context channel assignment.</span>';
  drawSide(T,n,L);drawScale();
}
const fmt=x=>x>=1000?Math.round(x).toLocaleString():(Math.round(x*10)/10).toString();
function drawSide(T,n,L){
  const users=SYSTEMS.filter(s=>s.topo===T.id),m=SwarmCore.metrics(L);
  $("side").innerHTML=`<h3>${esc(T.name)}</h3><p class="small">${esc(SwarmCore.descriptions[T.id])}</p><div class="stats">
  <div class="stat"><b>${m.links}</b><span>distinct physical links</span></div><div class="stat"><b>${m.arcs}</b><span>allowed directed message arcs</span></div>
  <div class="stat"><b>${m.reach===null?"—":fmt(m.reach*100)+"%"}</b><span>ordered agent pairs reachable</span></div><div class="stat"><b>${m.peakIn}</b><span>maximum incoming channels</span></div>
  <div class="stat"><b>${m.agents}</b><span>agents incl. additional managers</span></div><div class="stat"><b>${m.maxReach??"—"}</b><span>max finite directed hops</span></div></div>
  <p class="small">${esc(T.cost)} This is an idealized graph, not measured message traffic.</p><p><a href="lab.html?topo=${T.id}&n=${n}">Analyze this graph in the interactive lab →</a></p>
  <h3 style="margin-top:12px">Used by</h3>${users.length?`<ul class="users">${users.map(s=>`<li>${s.url?`<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>`:esc(s.name)} <span class="mute">${esc(s.people)}</span></li>`).join("")}</ul>`:'<p class="small mute">Teaching graph; no fixed system assignment.</p>'}`;
}
const countCache=new Map();
function drawScale(){
  const svg=$("scale");svg.innerHTML="";const X0=56,X1=985,Y0=20,Y1=318;const xs=v=>X0+(X1-X0)*Math.log2(v)/8,ys=v=>Y1-(Y1-Y0)*Math.log10(Math.max(1,v))/4.6;
  for(let p=0;p<=8;p++){const x=xs(2**p);el("line",{x1:x,y1:Y0,x2:x,y2:Y1,stroke:"var(--line)"},svg);const t=el("text",{x,y:Y1+16,"text-anchor":"middle","font-size":11,fill:"var(--mute)"},svg);t.textContent=2**p;}
  for(let p=0;p<=4;p++){const y=ys(10**p);el("line",{x1:X0,y1:y,x2:X1,y2:y,stroke:"var(--line)"},svg);const t=el("text",{x:X0-6,y:y+4,"text-anchor":"end","font-size":11,fill:"var(--mute)"},svg);t.textContent=(10**p).toLocaleString();}
  let t=el("text",{x:(X0+X1)/2,y:352,"text-anchor":"middle","font-size":12,fill:"var(--mute)"},svg);t.textContent="Agents (N)";
  t=el("text",{x:14,y:(Y0+Y1)/2,"text-anchor":"middle","font-size":12,fill:"var(--mute)",transform:`rotate(-90 14 ${(Y0+Y1)/2})`},svg);t.textContent="Links";
  const classes=[["mesh","Mesh"],["layered","Layered ensemble"],["cluster","Hierarchy of clusters"],["spatial","Spatial artifact network"],["guilds","Guilds on a board"],["blackboard","Blackboard"],["smallworld","Small-world"]];
  const curId=state.topo;
  const exact=(id,n)=>{const k=id+":"+n;if(!countCache.has(k))countCache.set(k,SwarmCore.build(id,n,1).edges.length);return countCache.get(k)};
  const draw1=(id,col,wd)=>{let d="";for(let p=0;p<=8;p++){const n=2**p,m=exact(id,n);if(!m)continue;d+=(d?"L":"M")+xs(n)+" "+ys(m);}el("path",{d,fill:"none",stroke:col,"stroke-width":wd},svg);};
  classes.forEach(([id],i)=>draw1(id,id===curId?"var(--acc)":PAL[(i+1)%PAL.length],id===curId?3.5:1.6));
  if(curId!=="triad"&&!classes.some(([id])=>id===curId))draw1(curId,"var(--acc)",3.5);
  const T=TOPOLOGIES.find(q=>q.id===state.topo),m=exact(T.id,state.n);if(m)el("circle",{cx:xs(T.id==="triad"?3:state.n),cy:ys(m),r:6,fill:"var(--acc)",stroke:"var(--panel)","stroke-width":2},svg);
  $("scalelegend").innerHTML=classes.map(([id,l],i)=>`<span><span class="dot" style="background:${id===curId?"var(--acc)":PAL[(i+1)%PAL.length]}"></span>${esc(l)}</span>`).join("")+'<span>Highlighted: '+esc(T.name)+' · exact generated link counts; zero not on log axis</span>';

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
function researchRoute(s){
  if(!s.workflow)return "";
  return `<div class="research-route" aria-label="Illustrative role route">${s.workflow.map((role,i)=>`${i?'<span class="route-arrow" aria-hidden="true">→</span>':''}<span class="route-node">${esc(role)}</span>`).join("")}</div><p class="small mute"><b>Verification:</b> ${esc(s.validation)} · schematic role route</p>`;
}
function drawSystems(){
  $("gtabs").innerHTML=Object.entries(GROUPS).map(([k,v])=>`<button data-g="${k}" aria-pressed="${k===state.group}">${esc(v)} (${SYSTEMS.filter(s=>s.g===k).length})</button>`).join("");
  const q=state.systemQuery.trim().toLowerCase(),matches=SYSTEMS.filter(s=>s.g===state.group&&(!q||[s.name,s.people,s.how,s.finding,s.note,s.validation,s.scale,...(s.workflow||[])].join(" ").toLowerCase().includes(q))&&(!state.validation||s.validation===state.validation));
  $("catalogCount").textContent=matches.length+" of "+SYSTEMS.filter(s=>s.g===state.group).length+" entries";
  $("systems").innerHTML=matches.map(s=>{const T=TOPOLOGIES.find(t=>t.id===s.topo);
    return `<div class="card"><div><h3>${s.url?`<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>`:esc(s.name)}</h3>
    <div class="small mute">${esc(s.people)}${s.year?", "+s.year:""}</div>
    <button class="tag" data-topo="${T.id}" title="Show analogous wiring">${esc(T.name)}</button>${s.checked?"":'<span class="tag un" style="cursor:default">not re-checked</span>'}
    <div class="small" style="margin-top:6px"><b>Scale:</b> ${esc(s.scale)}</div></div>
    <div class="small"><p>${esc(s.how)}</p>${researchRoute(s)}${s.finding?`<p><b>Reported:</b> ${esc(s.finding)}</p>`:""}${s.note?`<p class="mute"><b>Scope:</b> ${esc(s.note)}</p>`:""}</div></div>`;}).join("")||'<p class="mute">No matching entries. Clear the filters or select another group.</p>';
}
function chooseGroup(k){if(!Object.hasOwn(GROUPS,k))return;state.group=k;state.systemQuery="";state.validation="";$("systemQuery").value="";$("validationFilter").value="";const u=new URL(location.href);u.searchParams.set("group",k);history.replaceState(null,"",u);drawSystems();}
$("gtabs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)chooseGroup(b.dataset.g);});
$("systems").addEventListener("click",e=>{const b=e.target.closest("[data-topo]");if(b)setTopo(b.dataset.topo,true);});
$("systemQuery").addEventListener("input",e=>{state.systemQuery=e.target.value;drawSystems()});
$("validationFilter").innerHTML='<option value="">All verification types</option>'+[...new Set(researchSystems.map(s=>s.validation))].sort().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");
$("validationFilter").addEventListener("change",e=>{state.validation=e.target.value;drawSystems()});
$("clearSystems").onclick=()=>{state.systemQuery="";state.validation="";$("systemQuery").value="";$("validationFilter").value="";drawSystems()};
const options=researchSystems.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
for(const id of ["compareA","compareB"])$(id).innerHTML=options;
$("compareA").value=researchSystems[0].id;$("compareB").value=researchSystems.find(s=>s.name==="Co-Scientist").id;
function compareResearch(){
 const chosen=["compareA","compareB"].map(id=>researchSystems.find(s=>s.id===$(id).value)||researchSystems[0]);
 $("researchComparison").innerHTML=chosen.map(s=>`<article class="panel"><h3><a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a></h3><p class="small mute">${esc(GROUPS[s.g])} · ${esc(s.scale)}</p>${researchRoute(s)}<p class="small"><b>Reported:</b> ${esc(s.finding)}</p><p class="small mute"><b>Scope:</b> ${esc(s.note)}</p><button class="btn" data-topo="${esc(s.topo)}">Inspect analogous topology →</button></article>`).join("");
}
for(const id of ["compareA","compareB"])$(id).addEventListener("change",compareResearch);
$("researchComparison").addEventListener("click",e=>{const b=e.target.closest("[data-topo]");if(b)setTopo(b.dataset.topo,true);});
compareResearch();

// ---------- seed packs ----------
$("chtable").insertAdjacentHTML("beforeend",CHANNELS.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.how)}</td><td class="mute">${esc(c.basis)}</td></tr>`).join(""));
function pack(){
  const topic=$("topic").value.trim()||"the topic",k=Math.max(1,Math.min(64,+$("k").value||1)),r=rng((+$("rs").value||1)*2654435761);
  const order=CHANNELS.map((c,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  const fields=BRIDGE_FIELDS.map(f=>[r(),f]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  const eras=["before 1980","1980–1995","1995–2005","2005–2015"];
  let out=`SWARM BRIEF: ${topic}\n${k} subagents. Channel assignments are balanced; channels repeat with constraints when N exceeds the number of channels. Shared rules:\n`+
  `1. Work only through your assigned channel for the first half of your budget.\n`+
  `2. Post your first finding to the shared board BEFORE reading the board.\n`+
  `3. Each finding needs a source (URL or file), how you found it, and one sentence on what it says that a top-10 search result would not.\n`+
  `4. Prioritize new evidence over repetition. Familiar sources still count when they directly establish or refute the claim; rarity is not evidence quality.\n`+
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
