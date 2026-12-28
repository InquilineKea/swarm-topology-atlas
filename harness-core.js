/* A deterministic, local-only discrete-event model of a persistent coordinator
 * and short-lived worker processes. No model API, credentials, or external tools. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HarnessCore=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const groups=[
{id:'components',label:'Components',color:'#f4cf66',shape:'gear',detail:'Shared UI and type definitions',deps:[]},
{id:'checkout',label:'Checkout',color:'#7297ff',shape:'square',detail:'Transaction and form modules',deps:['components','accounts']},
{id:'orders',label:'Orders',color:'#62e2c1',shape:'pill',detail:'Order services and state',deps:['components']},
{id:'search',label:'Search',color:'#ef9cce',shape:'cross',detail:'Query and results UI',deps:['components']},
{id:'accounts',label:'Accounts',color:'#ff946f',shape:'triangle',detail:'Authentication and user models',deps:[]}
];
const limit=(x,lo,hi,d)=>Number.isFinite(+x)?Math.max(lo,Math.min(hi,Math.round(+x))):d;
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function run(o={}){
 const c={seed:limit(o.seed,1,999999,17),parallel:limit(o.parallel,1,40,16),bundles:limit(o.bundles,1,8,8),files:limit(o.files,1,12,6),startup:limit(o.startup,0,12,2),review:limit(o.review,1,12,4),failure:limit(o.failure,0,100,15),retry:limit(o.retry,0,4,2),policy:o.policy==='pool'?'pool':'ephemeral',dependencies:o.dependencies!==false,gate:o.gate!==false,deadline:limit(o.deadline,20,800,400)};
 const random=rng(c.seed),tasks=[];for(const g of groups)for(let i=0;i<c.bundles;i++){let draws=[];for(let a=0;a<=4;a++)draws.push({work:3+Math.floor(random()*6)+Math.ceil(c.files/3),fail:random()*100});tasks.push({id:g.id+'-'+(i+1),group:g.id,index:i,files:c.files,draws,state:'queued',attempt:0,agent:null,first:null,last:null});}
 let workers=[],events=[],frames=[],reviewQueue=[],seq=0,approved=false,done=false,activeTicks=0,bootTicks=0,idleTicks=0,rejected=0;
 const event=(t,type,task,worker,note)=>events.push({t,type,task:task?.id||null,group:task?.group||null,worker:worker?.id||null,note});
 const ready=t=>t.state==='queued'&&(!c.dependencies||groups.find(g=>g.id===t.group).deps.every(d=>tasks.filter(x=>x.group===d).every(x=>x.state==='verified')));
 const free=w=>['boot','work','review','idle'].includes(w.state);
 function snapshot(t){const counts={queued:0,boot:0,work:0,review:0,verified:0,failed:0};for(const a of tasks)counts[a.state]++;frames.push({t,counts,agents:workers.filter(w=>w.state!=='retired').map(w=>({...w})),tasks:tasks.map(a=>({id:a.id,group:a.group,index:a.index,state:a.state,attempt:a.attempt,agent:a.agent})),reviewQueue:reviewQueue.length,approved,done,activeTicks,bootTicks,idleTicks,rejected,eventCount:events.length});}
 event(0,'mission',null,null,'Persistent coordinator receives TypeScript migration brief.');
 snapshot(0);
 for(let t=1;t<=c.deadline;t++){
   // Review the previous tick's submitted contributions, at bounded coordinator capacity.
   for(let k=0;k<c.review&&reviewQueue.length;k++){
     const item=reviewQueue.shift(),task=tasks[item.task],w=workers.find(x=>x.id===item.worker);
     if(task.draws[task.attempt-1].fail<c.failure){rejected++;task.state=task.attempt<=c.retry?'queued':'failed';event(t,'reject',task,w,task.state==='queued'?'Checks failed; requeue same bundle.':'Retry budget exhausted; keep artifact unverified.');}
     else {task.state='verified';task.last=t;event(t,'commit',task,w,'Accepted '+task.files+' file results into durable artifact ledger.');}
     task.agent=null;
     if(c.policy==='ephemeral'){w.state='retired';w.retired=t;event(t,'retire',task,w,'Worker exits; committed artifact and coordinator identity persist.');}
     else {w.state='idle';w.task=null;event(t,'release',task,w,'Reusable worker returns to pool.');}
   }
   for(const w of workers){
     if(w.state==='boot'){bootTicks++;w.remaining--;if(w.remaining<=0){w.state='work';w.remaining=tasks[w.task].draws[tasks[w.task].attempt-1].work;tasks[w.task].state='work';event(t,'start',tasks[w.task],w,'Context loaded; executing bundle.');}}
     else if(w.state==='work'){activeTicks++;w.remaining--;if(w.remaining<=0){w.state='review';tasks[w.task].state='review';reviewQueue.push({task:w.task,worker:w.id});event(t,'submit',tasks[w.task],w,'Result submitted to coordinator; waiting for verification.');}}
     else if(w.state==='idle')idleTicks++;
   }
   for(let i=0;i<tasks.length;i++){
     const a=tasks[i];if(!ready(a))continue;
     let w=c.policy==='pool'?workers.find(x=>x.state==='idle'):null;
     if(!w&&workers.filter(free).length>=c.parallel)break;
     if(!w){w={id:++seq,state:c.startup?'boot':'work',task:i,group:a.group,born:t,remaining:c.startup,retired:null};workers.push(w);event(t,'spawn',a,w,'Ephemeral execution identity allocated.');}
     else {w.state='work';w.task=i;w.group=a.group;event(t,'assign',a,w,'Existing executor assigned next independent bundle.');}
     a.attempt++;a.agent=w.id;if(a.first===null)a.first=t;
     if(w.state==='boot')a.state='boot';else{a.state='work';w.remaining=a.draws[a.attempt-1].work;event(t,'start',a,w,'Executing bundle.');}
   }
   const all=tasks.every(x=>x.state==='verified'),terminal=tasks.every(x=>['verified','failed'].includes(x.state)||(!ready(x)&&x.state==='queued'))&&!workers.some(w=>['boot','work','review'].includes(w.state));
   if(all&&reviewQueue.length===0){if(!approved){approved=true;event(t,'gate',null,null,c.gate?'All checks passed; one manual publication approval is required.':'All checks passed; automatic publication allowed in model.');} if(!c.gate){done=true;event(t,'publish',null,null,'Artifact published.');} }
   if(all||terminal||t===c.deadline){for(const w of workers.filter(w=>w.state==='idle')){w.state='retired';w.retired=t;event(t,'retire',null,w,'Pool shutdown: executor retires.');}snapshot(t);break;}
   snapshot(t);
 }
 const last=frames.at(-1),total=tasks.length*c.files,verified=last.counts.verified*c.files;
 return {schema:'swarm-harness/v1',config:c,groups,tasks:tasks.map(({draws,...t})=>t),events,frames,summary:{ticks:last.t,total,verified,spawned:seq,retired:workers.filter(w=>w.state==='retired').length,activeTicks,bootTicks,idleTicks,rejected,manualGate:!!(c.gate&&approved),published:done,unverified:total-verified,peak:Math.max(...frames.map(f=>f.agents.length)),maxReviewQueue:Math.max(...frames.map(f=>f.reviewQueue)),reviewWaitTicks:frames.slice(0,-1).reduce((a,f)=>a+f.reviewQueue,0)}};
}
function compare(o){return ['ephemeral','pool'].map(policy=>run({...o,policy}));}
return {groups,run,compare};
});
