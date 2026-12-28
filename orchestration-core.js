/* Seeded discrete-time model. Work units, tick durations and messages are synthetic. */
(function(root,factory){const api=factory(typeof module!=="undefined"&&module.exports?require("./topology-core.js"):root.SwarmCore);if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.Orchestration=api})(globalThis,function(G){
"use strict";
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const defaults={topology:"star",n:6,seed:17,jobs:8,arrival:3,work:5,quantum:2,switchCost:1,bandwidth:2,latency:1,policy:"unsafe",placement:"central",workflow:"parallel",scheduler:"rr",admission:0,fault:"none",faultAt:15,faultLength:20,horizon:160};
const policies={unsafe:"Snapshot overwrite",cas:"Compare-and-swap + retry",merge:"Idempotent set union",serial:"Serialized lease"};
const kinds=["star","mesh","ring","tree","cluster","smallworld"];
const stages=["Fetch evidence","Test hypothesis","Independent review","Cross-check"];
function setup(o){const c={...defaults,...o};for(const[k,a,b]of [["n",3,16],["jobs",1,24],["arrival",1,20],["work",1,16],["quantum",1,16],["switchCost",0,8],["bandwidth",1,12],["latency",1,5],["admission",0,24],["horizon",20,400],["faultAt",0,400],["faultLength",0,160]])c[k]=Math.max(a,Math.min(b,Math.round(Number(c[k])||0)));if(!kinds.includes(c.topology)||!policies[c.policy]||!["parallel","two-wave","serial"].includes(c.workflow)||!["rr","fifo","sjf","verify"].includes(c.scheduler))throw Error("Invalid topology or policy");let g=G.build(c.topology,["star","cluster"].includes(c.topology)?c.n-1:c.n,c.graphSeed??c.seed,.25);return {c,g}}
function simulate(opts={},trace=true){
 const {c,g}=setup(opts),n=g.nodes.length,random=G.rng(c.seed),adj=G.adjacency(g),degrees=G.metrics(g,false).degree,hub=degrees.indexOf(Math.max(...degrees)),root=g.nodes.find(x=>x.kind==="lead")?.id??hub,workers=g.nodes.filter(x=>x.agent&&x.id!==root).map(x=>x.id);if(!workers.length)workers.push(root);
 const jobs=Array.from({length:c.jobs},(_,j)=>({id:j,home:c.placement==="sharded"?j%n:root,ver:0,bits:0,done:0,started:0,owner:null,wait:[],released:false,verified:false,published:false,finish:null,admitted:null}));
 const tasks=jobs.flatMap(j=>Array.from({length:4},(_,b)=>({id:j.id*5+b,job:j.id,branch:b,agent:workers[(j.id*3+b)%workers.length],duration:c.work+Math.floor(random()*3),remaining:0,state:"future",attempt:0,snap:null})).concat([{id:j.id*5+4,job:j.id,branch:4,agent:workers[(j.id+4)%workers.length],duration:2,remaining:0,state:"future",attempt:0,snap:null}]));
 const cpus=Array.from({length:n},()=>({q:[],active:null,slice:0,over:0,last:null})),packets=[],history=[],events=[],flow=Object.fromEntries(g.arcs.map(([a,b])=>[a+":"+b,0])),counts={reads:0,writes:0,stale:0,lost:0,retries:0,updates:0,switches:0,overhead:0,cpu:0,waste:0,hops:0,messages:0,published:0,invalid:0,verified:0,waitTicks:0,leaseBlocks:0},pulseList=opts.pulses||[];
 let t=0,mid=0,down=new Set(),distance=null,activity=[],switchBy=Array(n).fill(0);
 const log=(type,task,detail,from=null,to=null)=>{if(trace)events.push({t,type,task:task?.id??null,job:task?.job??null,detail,from,to})};
 function send(type,task,from,to,snap=null){packets.push({id:mid++,type,task,at:from,dest:to,ready:t+1,snap});counts.messages++;log(type,task,"Queued "+type,from,to)}
 function route(a,b){if(down.has(a)||down.has(b))return -1;if(a===b)return a;return distance[a][b]}
 function routes(){let out=Array.from({length:n},()=>Array(n).fill(-1));for(let a=0;a<n;a++)if(!down.has(a)){let queue=[a];out[a][a]=a;for(let k=0;k<queue.length;k++)for(let b of adj[queue[k]])if(!down.has(b)&&out[a][b]===-1){out[a][b]=queue[k]===a?b:out[a][queue[k]];queue.push(b)}}return out}
 function read(task){task.state="reading";send("read",task,task.agent,jobs[task.job].home)}
 function advance(j){let eligible=c.workflow==="parallel"?15:c.workflow==="two-wave"?((j.done&3)===3?15:3):((1<<(Math.min(4,pop(j.done)+1)))-1);for(let b=0;b<4;b++)if((eligible&(1<<b))&&!(j.started&(1<<b))){j.started|=1<<b;read(tasks[j.id*5+b])}}
 function giveSnapshot(task,j){counts.reads++;send("snapshot",task,j.home,task.agent,{ver:j.ver,bits:j.bits})}
 function releaseLease(j){j.owner=null;if(j.wait.length){let task=j.wait.shift();j.owner=task.id;giveSnapshot(task,j)}}
 function deliver(p){const task=p.task,j=jobs[task.job],a=task.agent;
  if(p.type==="read"){
   if(c.policy==="serial"&&task.branch<4){if(j.owner!==null){j.wait.push(task);counts.leaseBlocks++;task.state="lease wait";log("lease wait",task,"Another branch owns the artifact lease");return}j.owner=task.id}giveSnapshot(task,j);
  }else if(p.type==="snapshot"){task.snap=p.snap;task.remaining=task.duration;task.attempt++;task.state="ready";cpus[a].q.push(task);log("ready",task,"Read v"+p.snap.ver+"; execute "+task.duration+" work ticks")}
  else if(p.type==="commit"){
   const stale=p.snap.ver!==j.ver;counts.writes++;if(stale){counts.stale++;log("stale",task,"Read v"+p.snap.ver+", current v"+j.ver,a,j.home)}
   if(stale&&c.policy==="cas"){counts.retries++;counts.waste+=task.duration;send("retry",task,j.home,a);return}
   let before=j.bits,bit=1<<task.branch;j.bits=c.policy==="unsafe"?p.snap.bits|bit:j.bits|bit;const lost=before&~j.bits;if(lost){counts.lost+=pop(lost);log("lost",task,"Overwrote "+bits(lost)+" from prior commits",a,j.home)}
   j.ver++;j.done|=bit;counts.updates++;send("ack",task,j.home,a);
   if(c.policy==="serial")releaseLease(j);
   advance(j);if(j.done===15&&!j.released){j.released=true;read(tasks[j.id*5+4])}
  }else if(p.type==="retry"){read(task)}
  else if(p.type==="ack"){task.state="done"}
  else if(p.type==="publish"){j.published=true;j.finish=t;j.verified=p.snap.bits===15;counts.published++;if(j.verified){counts.verified++;log("published",task,"All four evidence records present",a,j.home)}else{counts.invalid++;log("invalid",task,"Missing "+bits(15&~p.snap.bits),a,j.home)}send("ack",task,j.home,a)}
 }
 for(t=0;t<=c.horizon;t++){
  activity=[];let cpuTick=Array(n).fill("idle"),prior=down;down=new Set();if(c.fault!=="none"&&t>=c.faultAt&&t<c.faultAt+c.faultLength)down.add(c.fault==="hub"?hub:workers[0]);for(const p of pulseList)if(t>=p.start&&t<p.start+p.length)down.add(p.node??hub);if([...down].join()!==[...prior].join()||!distance){distance=routes();if(t)log("fault",null,down.size?"Unavailable: "+[...down].map(i=>g.nodes[i].label).join(", "):"Connectivity restored")}
  let activeJobs=jobs.filter(j=>j.admitted!==null&&!j.published).length;
  for(let j of jobs)if(j.id*c.arrival<=t&&j.admitted===null&&(!c.admission||activeJobs<c.admission)){j.admitted=t;activeJobs++;log("admit",null,"Admitted job "+(j.id+1));advance(j)}
  // Packets can traverse one hop per link latency, with finite per-node outgoing service budget.
  const quota=Array(n).fill(c.bandwidth);
  for(let k=0;k<packets.length;){let p=packets[k];if(p.ready>t){k++;continue}let next=route(p.at,p.dest);if(next<0){counts.waitTicks++;k++;continue}if(p.at===p.dest){packets.splice(k,1);deliver(p);continue}if(quota[p.at]<=0){counts.waitTicks++;k++;continue}quota[p.at]--;flow[p.at+":"+next]++;counts.hops++;activity.push([p.at,next,p.type,p.task.id]);p.at=next;p.ready=t+c.latency;k++}
  for(let a=0;a<n;a++){let cpu=cpus[a];if(down.has(a)){cpuTick[a]="down";continue}if(!cpu.active&&cpu.q.length){let ix=0;if(c.scheduler==="sjf")for(let i=1;i<cpu.q.length;i++){if(cpu.q[i].remaining<cpu.q[ix].remaining)ix=i}
   if(c.scheduler==="verify"){let v=cpu.q.findIndex(x=>x.branch===4);if(v>=0)ix=v}
   let next=cpu.q.splice(ix,1)[0];cpu.active=next;cpu.slice=0;next.state="running";if(cpu.last!==null&&cpu.last!==next.id){counts.switches++;switchBy[a]++;cpu.over=c.switchCost;log("switch",next,"Context switch; "+c.switchCost+" overhead ticks",a,a)}cpu.last=next.id}
   if(!cpu.active)continue;
   if(cpu.over>0){cpuTick[a]="switch";cpu.over--;counts.overhead++;continue}
   let task=cpu.active;cpuTick[a]=task.branch===4?"verify":"work";task.remaining--;cpu.slice++;counts.cpu++;
   if(task.remaining===0){task.state="sending";send(task.branch===4?"publish":"commit",task,a,jobs[task.job].home,task.snap);cpu.active=null}
   else if(c.scheduler==="rr"&&cpu.slice>=c.quantum&&cpu.q.length){task.state="ready";cpu.q.push(task);cpu.active=null}
  }
  if(trace)history.push({t,admissionBacklog:jobs.filter(j=>j.id*c.arrival<=t&&j.admitted===null).length,activeJobs:jobs.filter(j=>j.admitted!==null&&!j.published).length,cpuTick,down:[...down],activity,packets:packets.length,queues:cpus.map(x=>x.q.length+(x.active?1:0)),running:cpus.map(x=>x.active?{id:x.active.id,remaining:x.active.remaining,over:x.over}:null),jobs:jobs.map(x=>({bits:x.bits,admitted:x.admitted,done:x.done,published:x.published,verified:x.verified,ver:x.ver,lease:x.owner})),counts:{...counts}});
 }
 const finish=jobs.filter(j=>j.verified).map(j=>j.finish-j.id*c.arrival),ordered=finish.slice().sort((a,b)=>a-b),offered=jobs.filter(j=>j.id*c.arrival<=c.horizon),admitted=offered.filter(j=>j.admitted!==null),deadlinePenalty=avg(offered.map(j=>j.verified?j.finish-j.id*c.arrival:c.horizon-j.id*c.arrival+1)),summary={...counts,offered:offered.length,admitted:admitted.length,admissionBacklog:offered.length-admitted.length,deadlinePenalty,p90Latency:ordered.length?ordered[Math.ceil(.9*ordered.length)-1]:null,cpuPerVerified:counts.verified?(counts.cpu+counts.overhead)/counts.verified:null,completion:counts.verified/c.jobs,invalidRate:counts.invalid/c.jobs,latency:finish.length?avg(finish):null,thrash:counts.cpu+counts.overhead?(counts.overhead+counts.waste)/(counts.cpu+counts.overhead):0,unfinished:c.jobs-counts.published,wire:counts.hops,finalBits:jobs.map(j=>j.bits),peakQueue:trace?Math.max(...history.map(h=>h.queues.reduce((a,b)=>a+b,0)+h.packets)):null};
 return {c,g,root,hub,workers,jobs,tasks,history,events,flow,switchBy,summary}
}
function pop(x){let n=0;while(x){n+=x&1;x>>>=1}return n}
function bits(x){return stages.filter((_,i)=>x&(1<<i)).join(" + ")||"∅"}
function moments(x){let m=avg(x),z=x.map(v=>v-m),v=avg(z.map(a=>a*a));return {mean:m,variance:v,k3:avg(z.map(a=>a**3)),k4:avg(z.map(a=>a**4))-3*v*v}}
function compare(o,trials=16){let rows=[];for(const topology of kinds)for(const policy of Object.keys(policies)){const r=Array.from({length:trials},(_,i)=>simulate({...o,topology,policy,seed:(+o.seed||17)+i*7919},false).summary);rows.push({topology,policy,completion:avg(r.map(x=>x.completion)),invalid:avg(r.map(x=>x.invalidRate)),wire:avg(r.map(x=>x.wire)),thrash:avg(r.map(x=>x.thrash)),retries:avg(r.map(x=>x.retries)),moments:moments(r.map(x=>x.completion)),range:[Math.min(...r.map(x=>x.completion)),Math.max(...r.map(x=>x.completion))]})}return rows}
function stress(o,trials=12){let rows=[];for(let i=0;i<trials;i++){let seed=(+o.seed||17)+i*7919,a=simulate({...o,seed,fault:"none"},false).summary,b=simulate({...o,seed,fault:"hub"},false).summary,c=simulate({...o,seed,fault:"worker"},false).summary;rows.push([a.completion,b.completion,c.completion])}return {rows,mean:[0,1,2].map(k=>avg(rows.map(r=>r[k]))),delta:rows.map(r=>r[1]-r[0])}}
function response(o){const {g,c}=setup(o),hub=G.metrics(g,false).degree.indexOf(Math.max(...G.metrics(g,false).degree)),a={start:c.faultAt,length:c.faultLength,node:hub},b={start:c.faultAt+c.faultLength+2,length:c.faultLength,node:hub};const r=[[],[a],[b],[a,b]].map(pulses=>simulate({...o,fault:"none",pulses},false).summary);let y=r.map(s=>s.completion);return {y,first:y[1]-y[0],second:y[2]-y[0],interaction:y[3]-y[2]-y[1]+y[0],pulses:[a,b]}}
function deadlock(ordered=false){let own={},waiting={},log=[];let requests=ordered?[[0,"X"],[1,"X"],[0,"Y"],[0,"release"],[1,"X"],[1,"Y"],[1,"release"]]:[[0,"X"],[1,"Y"],[0,"Y"],[1,"X"]];for(let [a,r]of requests){let event;if(r==="release"){for(let k in own)if(own[k]===a)delete own[k];delete waiting[a];event="release both"}else if(own[r]===undefined||own[r]===a){own[r]=a;delete waiting[a];event="acquire "+r}else{waiting[a]=own[r];event="wait for A"+(own[r]+1)+" on "+r}log.push({agent:a,event,own:{...own},waiting:{...waiting},cycle:waiting[0]===1&&waiting[1]===0})}return log}
function mul(a,b){return a.map(row=>b[0].map((_,j)=>row.reduce((s,v,k)=>s+v*b[k][j],0)))}
const transpose=a=>a[0].map((_,j)=>a.map(r=>r[j]));
const eye=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
function operators(g,decay=.65,coupling=.7){const n=g.nodes.length,A=eye(n).map(r=>r.map(x=>x*decay)),adj=G.adjacency(g);for(let i=0;i<n;i++)for(let j of adj[i])A[j][i]+=coupling/Math.max(1,adj[i].length);const norm2=M=>{let scale=Math.max(...M.flat().map(Math.abs));if(!scale)return 0;let Q=M.map(r=>r.map(x=>x/scale));return scale*Math.sqrt(Math.max(0,G.eigensystem(mul(transpose(Q),Q)).values.at(-1)))};let P=eye(n),gain=[],gram=eye(n).map(r=>r.map(()=>0)),source=Array.from({length:n},(_,i)=>+(i===0)),impulse=[];for(let k=0;k<=20;k++){gain.push(norm2(P));let v=P.map(row=>row.reduce((s,x,i)=>s+x*source[i],0));impulse.push(v);for(let i=0;i<n;i++)for(let j=0;j<n;j++)gram[i][j]+=v[i]*v[j];P=mul(A,P)}let comm=mul(transpose(A),A),other=mul(A,transpose(A)),nonNormal=Math.sqrt(comm.reduce((s,r,i)=>s+r.reduce((z,x,j)=>z+(x-other[i][j])**2,0),0));return {A,gain,impulse,gram,gramSpectrum:G.eigensystem(gram).values,nonNormal,bound:decay+coupling}}
function hodgeTrace(run,fill=false){let g=run.g,f=g.edges.map(([a,b])=>(run.flow[a+":"+b]||0)-(run.flow[b+":"+a]||0));return G.hodge(g,f,fill?G.triangles(g):[])}

// EDMD-style lifted one-step regression of observed queue dynamics. Whole-run seed splits.
function fitKoopman(o,trainN=8,testN=4){
 const seed=+o.seed||17,obs=r=>r.history.map(h=>[h.packets/(4*r.c.jobs),h.queues.reduce((a,b)=>a+b,0)/(4*r.c.jobs),h.counts.verified/r.c.jobs,h.counts.invalid/r.c.jobs,h.down.length/r.g.nodes.length,h.t/r.c.horizon]);
 const states=Array.from({length:trainN+testN},(_,i)=>obs(simulate({...o,seed:seed+i*7919}))); 
 const basis=(x,prev,kind)=>{let z=[1,...x];if(kind==="lift"){z.push(...prev);for(let i=0;i<x.length;i++)for(let j=i;j<x.length;j++)z.push(x[i]*x[j])}return z};
 function solve(M,v){let A=M.map((r,i)=>[...r,v[i]]),n=M.length;for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(A[i][k])>Math.abs(A[p][k]))p=i;[A[k],A[p]]=[A[p],A[k]];let d=A[k][k];if(Math.abs(d)<1e-14)throw Error("Singular regression");for(let j=k;j<=n;j++)A[k][j]/=d;for(let i=0;i<n;i++)if(i!==k){let r=A[i][k];for(let j=k;j<=n;j++)A[i][j]-=r*A[k][j]}}return A.map(r=>r[n])}
 function fit(kind){let D=basis(states[0][1],states[0][0],kind).length,M=Array.from({length:D},()=>Array(D).fill(0)),v=Array.from({length:4},()=>Array(D).fill(0)),N=0;for(let seq of states.slice(0,trainN))for(let t=1;t<seq.length-1;t++){let b=basis(seq[t],seq[t-1],kind);N++;for(let i=0;i<D;i++){for(let j=0;j<D;j++)M[i][j]+=b[i]*b[j];for(let k=0;k<4;k++)v[k][i]+=b[i]*seq[t+1][k]}}for(let i=1;i<D;i++)M[i][i]+=.01;let weights=v.map(q=>solve(M,q)),predict=(x,prev)=>{let b=basis(x,prev,kind);return weights.map(w=>w.reduce((s,z,i)=>s+z*b[i],0))};return {D,N,predict}}
 let models=[fit("linear"),fit("lift")],sums=Array.from({length:3},()=>Array(4).fill(0)),N=0,example=[];for(let [i,seq]of states.slice(trainN).entries())for(let t=1;t<seq.length-1;t++){let target=seq[t+1].slice(0,4),p=[seq[t].slice(0,4),...models.map(m=>m.predict(seq[t],seq[t-1]))];p.forEach((a,j)=>a.forEach((x,k)=>sums[j][k]+=(x-target[k])**2));N++;if(i===0)example.push({tick:t+1,actual:target,pred:p})}return {trainN,testN,trainSamples:models[0].N,testSamples:N,dimensions:models.map(m=>m.D),rmse:sums.map(a=>a.map(x=>Math.sqrt(x/N))),example}
}

return {fitKoopman,defaults,policies,kinds,stages,simulate,bits,pop,moments,compare,stress,response,deadlock,operators,hodgeTrace};
});
