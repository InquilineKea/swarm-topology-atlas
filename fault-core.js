/* Matched factorial interventions on the existing discrete-event orchestration model. */
(function(root,factory){const common=typeof module!=="undefined"&&module.exports;const api=factory(common?require("./orchestration-core.js"):root.Orchestration,common?require("./topology-core.js"):root.SwarmCore);if(common)module.exports=api;else root.SwarmFaults=api})(globalThis,function(O,G){
"use strict";
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const metrics={completion:{label:"Verified work lost",factor:100,sign:-1,field:"completion",unit:"pp"},invalid:{label:"Invalid publications",factor:100,sign:1,field:"invalidRate",unit:"pp"},delay:{label:"Deadline penalty",factor:1,sign:1,field:"deadlinePenalty",unit:"ticks"},thrash:{label:"Wasted / switch CPU",factor:100,sign:1,field:"thrash",unit:"pp"}};
const value=(r,key)=>r[metrics[key].field]*metrics[key].factor;
function reach(g,removed=[]){const dead=new Set(removed),adj=G.adjacency(g),live=g.nodes.map(x=>x.id).filter(x=>!dead.has(x));let pairs=0,connected=0;for(let a of live){let q=[a],seen=new Set(q);for(let i=0;i<q.length;i++)for(let b of adj[q[i]])if(!dead.has(b)&&!seen.has(b)){seen.add(b);q.push(b)}connected+=seen.size-1;pairs+=live.length-1;}return {connected,pairs,fraction:pairs?connected/pairs:null,disconnected:pairs-connected};}
function summarize(a){return {mean:avg(a),min:Math.min(...a),max:Math.max(...a),positive:a.filter(x=>x>1e-9).length,negative:a.filter(x=>x<-1e-9).length,zero:a.filter(x=>Math.abs(x)<=1e-9).length};}
function evaluate(o={},trials=8,onProgress=null){trials=Math.max(1,Math.min(16,Math.round(trials)));const seed=+o.seed||17,opts={...o,n:Math.max(3,Math.min(12,+o.n||6)),fault:"none",graphSeed:seed},base=O.simulate({...opts,seed,pulses:[]},false),g=base.g,c=base.c,n=g.nodes.length,seeds=Array.from({length:trials},(_,i)=>seed+i*7919),cases=[[],...Array.from({length:n},(_,i)=>[i])];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)cases.push([i,j]);const key=nodes=>nodes.join(","),byCase={};
for(let nodes of cases){let pulses=nodes.map(node=>({node,start:c.faultAt,length:c.faultLength})),summaries=seeds.map(seed=>O.simulate({...opts,seed,pulses},false).summary);byCase[key(nodes)]={nodes,summaries,reach:reach(g,nodes)};if(onProgress)onProgress(Object.keys(byCase).length*trials,cases.length*trials);}
return {c,g,seeds,byCase,n,trials,runs:cases.length*trials};}
function cornerStats(data,key){let m=metrics[key];if(!m)throw Error("Unknown metric");const base=data.byCase[""],means=Object.fromEntries(Object.entries(data.byCase).map(([k,v])=>[k,avg(v.summaries.map(r=>value(r,key)))])),cells=[];
for(let i=0;i<data.n;i++)for(let j=i;j<data.n;j++){
let A=data.byCase[String(i)],B=data.byCase[String(j)],AB=data.byCase[i===j?String(i):i+","+j],b=base.summaries.map(r=>value(r,key)),a=A.summaries.map(r=>value(r,key)),bb=B.summaries.map(r=>value(r,key)),both=AB.summaries.map(r=>value(r,key));
let lossA=a.map((x,k)=>m.sign*(x-b[k])),lossB=bb.map((x,k)=>m.sign*(x-b[k])),lossAB=both.map((x,k)=>m.sign*(x-b[k]));
let residual=i===j?lossA:lossAB.map((x,k)=>x-lossA[k]-lossB[k]);
cells.push({i,j,base:means[""],a:means[String(i)],b:means[String(j)],ab:means[i===j?String(i):i+","+j],lossA:summarize(lossA),lossB:summarize(lossB),lossAB:summarize(lossAB),J:summarize(residual),seeds:residual.map((J,k)=>({seed:data.seeds[k],baseline:b[k],a:a[k],b:bb[k],ab:both[k],lossA:lossA[k],lossB:lossB[k],lossAB:lossAB[k],J})),reach:AB.reach});}
return {metric:m,cells,means};}
function tracePair(data,i,j,seed){const c=data.c,options={...c,seed,fault:"none"},nodes=i===j?[i]:[i,j];return [[],[i],[j],nodes].map(removed=>{let r=O.simulate({...options,pulses:removed.map(node=>({node,start:c.faultAt,length:c.faultLength}))});return {nodes:removed,summary:r.summary,series:r.history.map(x=>({t:x.t,v:x.counts.verified,invalid:x.counts.invalid,queued:x.queues.reduce((a,b)=>a+b,0)+x.packets,down:x.down.length}))};});}
return {evaluate,metrics,reach,cornerStats,tracePair};
});
