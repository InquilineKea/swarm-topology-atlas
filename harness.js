'use strict';
const H=HarnessCore,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const center=[380,286],places=[[139,230],[380,101],[621,230],[526,451],[234,451]],icons={queued:'·',boot:'◒',work:'●',review:'◆',verified:'✓',failed:'×'};
let run,alt,tick=0,timer=null,selected=null,approved=false,lastTick=-1,workerSelected=1; 
function el(n,a={},s){let v=document.createElementNS(NS,n);Object.entries(a).forEach(([k,x])=>v.setAttribute(k,x));if(s!==undefined)v.textContent=s;return v}
function html(n,cls,s){const v=document.createElement(n);if(cls)v.className=cls;if(s!==undefined)v.textContent=s;return v}
function read(){return {seed:+$('seed').value,parallel:+$('parallel').value,review:+$('review').value,startup:+$('startup').value,failure:+$('failure').value,retry:+$('retry').value,policy:$('policy').value,dependencies:$('dependencies').checked,gate:$('manual').checked}}
function updateOutputs(){for(const k of ['parallel','review','startup','failure'])$(k+'Out').textContent=$(k).value+(k==='failure'?'%':'')}
function stop(){if(timer)clearInterval(timer);timer=null;$('play').textContent='▶ Play'}
function start(){if(tick>=run.frames.length-1){tick=0;approved=false;render()}stop();$('play').textContent='❚❚ Pause';timer=setInterval(()=>{if(tick>=run.frames.length-1){stop();return}tick++;render();if(tick>=run.frames.length-1)stop()},+$('speed').value)}
function apply(){stop();updateOutputs();const o=read();const pair=H.compare(o);run=pair.find(x=>x.config.policy===o.policy);alt=pair.find(x=>x!==run);tick=0;lastTick=-1;approved=false;selected=null;workerSelected=1;$('time').max=run.frames.length-1;$('time').value=0;renderCompare(pair);initLifetime();render()}
function node(g,t,x,y,prior,events){
 const active=['boot','work','review'].includes(t.state),verified=t.state==='verified',failed=t.state==='failed',grp=el('g',{transform:'translate('+x+' '+y+')',class:'task-icon',tabindex:0,role:'button','aria-label':g.label+' bundle '+(t.index+1)+': '+t.state+(t.agent?', worker '+t.agent:''),'data-task':t.id});
 if($('live-only').checked&&!active){grp.setAttribute('opacity',verified||failed?'.16':'.28')}const title=el('title',{},g.label+' '+(t.index+1)+' — '+t.state+(t.agent?' • W'+t.agent:''));grp.append(title);
 const col=failed?'#ff9898':g.color,fill=active||verified?col:'#232633',stroke=active||verified||failed?col:'#444959';
 if(selected===t.id)grp.append(el('circle',{r:19,class:'selected'}));
 if(t.state==='boot')grp.append(el('circle',{r:16,fill:'none',stroke:col,'stroke-dasharray':'4 4',class:'pulse'}));
 if(t.state==='review')grp.append(el('circle',{r:16,fill:'none',stroke:col,'stroke-dasharray':'2 3'}));
 if(g.shape==='triangle')grp.append(el('path',{d:'M0 -11 L13 10 Q13 12 10 12 H-10 Q-13 12 -13 10 Z',fill,stroke,class:'worker-glyph'}));
 else if(g.shape==='gear'){let pts=[];for(let k=0;k<24;k++){let a=k*Math.PI/12,r=k%4<2?12:9;pts.push([Math.cos(a)*r,Math.sin(a)*r].join(','))}grp.append(el('polygon',{points:pts.join(' '),fill,stroke,class:'worker-glyph'}))}
 else if(g.shape==='cross')grp.append(el('path',{d:'M-7 -12 H7 L8 -8 L12 -7 V7 L8 8 L7 12 H-7 L-8 8 L-12 7 V-7 L-8 -8 Z',fill,stroke,class:'worker-glyph'}));
 else grp.append(el('rect',{x:g.shape==='pill'?-14:-12,y:-10,width:g.shape==='pill'?28:24,height:20,rx:g.shape==='pill'?10:5,fill,stroke,class:'worker-glyph'}));
 if(active){const ink='#202331';grp.append(el('circle',{cx:-4,cy:0,r:2.1,fill:ink}),el('circle',{cx:4,cy:0,r:2.1,fill:ink}));if(t.state==='work')grp.append(el('path',{d:'M-2 4 Q0 6 2 4',fill:'none',stroke:ink,'stroke-width':1.1}));}
 else if(verified||failed)grp.append(el('text',{'text-anchor':'middle',y:4,'font-size':13,'font-weight':800,fill:verified?'#202331':col},verified?'✓':'×'));
 if(active)grp.append(el('text',{'text-anchor':'middle',y:24,'font-size':9,fill:'#ccd3e4','font-family':'monospace'},'W'+t.agent));
 if(tick===lastTick+1&&tick>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&active&&prior?.agent!==t.agent){grp.append(el('animateTransform',{attributeName:'transform',type:'translate',from:center.join(' '),to:x+' '+y,dur:'.4s',fill:'freeze'}))}
 const choose=()=>{selected=t.id;render()};grp.addEventListener('click',choose);grp.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});
 return grp;
}
function renderSwarm(f){
 const s=$('swarm');s.replaceChildren();const prior=run.frames[Math.max(0,tick-1)],events=run.events.slice(prior.eventCount,f.eventCount);
 s.append(el('circle',{cx:center[0],cy:center[1],r:190,class:'orbit'}),el('circle',{cx:center[0],cy:center[1],r:112,class:'orbit'}));
 H.groups.forEach((g,i)=>{
  const [gx,gy]=places[i],ts=f.tasks.filter(x=>x.group===g.id),v=ts.filter(t=>t.state==='verified').length,live=ts.filter(t=>['boot','work','review'].includes(t.state)).length;
  s.append(el('ellipse',{cx:gx,cy:gy,rx:88,ry:62,fill:g.color,opacity:'.045',stroke:g.color,'stroke-opacity':'.22'}));
  if(live){let d='M'+center.join(' ')+' Q'+(gx*.55+center[0]*.45+25)+' '+(gy*.55+center[1]*.45-20)+' '+gx+' '+gy;s.append(el('path',{d,stroke:g.color,class:'flow'}));}
  for(const t of ts){let x=gx+((t.index%4)-1.5)*35,y=gy+(Math.floor(t.index/4)-.5)*43;
   const ev=events.find(e=>e.task===t.id&&['submit','commit','reject'].includes(e.type));if(ev&&tick===lastTick+1){
      const dot=el('circle',{r:4,fill:ev.type==='reject'?'#ff9898':g.color});dot.append(el('animateMotion',{path:'M'+x+' '+y+' Q'+gx+' '+center[1]+' '+center.join(' '),dur:'.42s',fill:'freeze'}));s.append(dot);
   }
   s.append(node(g,t,x,y,prior.tasks.find(p=>p.id===t.id),events));
  }
  s.append(el('text',{x:gx,y:gy+68,class:'groupLabel',fill:g.color},g.label),el('text',{x:gx,y:gy+86,class:'groupCount'},(v*run.config.files)+' / '+(ts.length*run.config.files)+' files · '+live+' active'));
 });
 const [cx,cy]=center,c=el('g',{transform:'translate('+cx+' '+cy+')',class:'task-icon',role:'button',tabindex:0,'aria-label':'Persistent coordinator'});
 c.append(el('circle',{r:53,fill:'#dbe3ff',opacity:'.06'}),el('circle',{r:43,fill:'#f0f1f6',stroke:'#bac7ed','stroke-width':2}));
 if(f.counts.verified===run.tasks.length){c.append(el('path',{d:'M-19 1 Q-11 -9 -4 1 M4 1 Q11 -9 19 1',fill:'none',stroke:'#222635','stroke-width':3,'stroke-linecap':'round'}),el('path',{d:'M-6 10 Q0 16 6 10',fill:'none',stroke:'#222635','stroke-width':2}))}
 else c.append(el('circle',{cx:-12,cy:-3,r:4.5,fill:'#222635'}),el('circle',{cx:12,cy:-3,r:4.5,fill:'#222635'}),el('path',{d:f.reviewQueue?'M-3 11 H3':'M-5 8 Q0 12 5 8',fill:'none',stroke:'#222635','stroke-width':2}));
 c.append(el('text',{y:65,'text-anchor':'middle',class:'groupLabel'},'Coordinator'),el('text',{y:83,'text-anchor':'middle',class:'groupCount'},'Identity persists · '+f.reviewQueue+' in review'));
 const choose=()=>{selected=null;render()};c.addEventListener('click',choose);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});s.append(c);
}
function render(){
 const f=run.frames[tick],total=run.summary.total,verified=f.counts.verified*run.config.files,atEnd=tick===run.frames.length-1;
 renderSwarm(f);$('progress').textContent=verified+' / '+total+' files verified';$('bar').style.width=100*verified/total+'%';$('time').value=tick;$('clock').textContent='t '+f.t+' / '+run.summary.ticks;
 let state=approved&&atEnd?'PUBLISHED':f.done?'PUBLISHED':f.approved?'AWAITING APPROVAL':atEnd?'BLOCKED / DEADLINE':tick===0?'READY':'RUNNING';
 $('missionState').textContent=state;$('stage').textContent=f.approved?(approved?'Simulated artifact released':'All checks passed; release approval pending'):atEnd?'Unverified bundles remain':f.reviewQueue?'Review queue: '+f.reviewQueue+' waiting':tick?'Dispatch and execution in progress':'Ready to dispatch';
 $('gate').hidden=!(atEnd&&f.approved&&run.config.gate&&!approved);
 const m=[['Executor processes',f.agents.length],['Worker starts',run.events.slice(0,f.eventCount).filter(e=>e.type==='spawn').length],['Verified bundles',f.counts.verified+'/'+run.tasks.length],['Waiting review',f.reviewQueue],['Rejected attempts',f.rejected],['Startup ticks',f.bootTicks]];
 $('metrics').replaceChildren(...m.map(([k,v])=>{let d=html('div','metric');d.append(html('b','',v),html('span','',k));return d}));
 $('board').replaceChildren(...H.groups.map(g=>{let a=f.tasks.filter(t=>t.group===g.id),d=html('div','group-row'),l=html('div');l.append(html('b','',g.label),html('small','',a.filter(t=>t.state==='verified').length+'/'+a.length+' verified'));let tiles=html('div','tiles');for(let t of a){let b=html('button','tile',icons[t.state]);b.style.setProperty('--g',g.color);b.dataset.state=t.state;b.setAttribute('aria-pressed',String(selected===t.id));b.setAttribute('aria-label',g.label+' bundle '+(t.index+1)+' '+t.state);b.title=b.getAttribute('aria-label');b.onclick=()=>{selected=t.id;render()};tiles.append(b)}d.append(l,tiles);return d}));
 let shown=run.events.slice(0,f.eventCount).slice(-60).reverse();if(approved&&atEnd)shown.unshift({t:f.t,type:'publish',note:'Human approved simulated publication.'});
 $('journal').replaceChildren(...shown.map(e=>{let d=html('div','event '+e.type);let msg=html('div');if(e.task){let a=html('a','',e.task);a.tabIndex=0;a.onclick=()=>{selected=e.task;render()};a.onkeydown=k=>{if(k.key==='Enter')a.click()};msg.append(a,' · ')}msg.append((e.worker?'W'+e.worker+' · ':'')+e.note);d.append(html('span','','t'+e.t),html('b','',e.type),msg);return d}));
 if(!selected){$('detail').replaceChildren(html('h3','','Coordinator C-01'),html('p','','One logical identity for all '+run.tasks.length+' task bundles. Its ledger persists as worker processes retire.'),html('p','',f.counts.verified+' accepted bundles, '+f.reviewQueue+' waiting for verification. It holds the dependency graph and publication gate.'))}
 else{let t=f.tasks.find(x=>x.id===selected),g=H.groups.find(x=>x.id===t.group);$('detail').replaceChildren(html('h3','',g.label+' / bundle '+(t.index+1)),html('p','',g.detail+' · '+run.config.files+' file results'),html('p','', 'Status: '+t.state+' · attempts: '+t.attempt+(t.agent?' · executor W'+t.agent:'')),html('p','',g.deps.length?'Depends on '+g.deps.join(', ')+'.':'No predecessor groups.'));let list=html('ol');run.events.slice(0,f.eventCount).filter(e=>e.task===selected).forEach(e=>list.append(html('li','','t'+e.t+' '+e.type+': '+e.note)));$('detail').append(list);}
 drawLifetime(f);lastTick=tick;
}
function renderCompare(pair){
 $('comparison').replaceChildren(...pair.map(r=>{let d=html('div');d.append(html('h3','',r.config.policy==='pool'?'Reusable pool':'Ephemeral workers'),html('strong','',r.summary.verified+'/'+r.summary.total),html('p','','verified file results'));let l=html('dl');for(const [k,v] of [['Elapsed ticks',r.summary.ticks],['Executors created',r.summary.spawned],['Peak concurrent executors',r.summary.peak],['Boot CPU ticks',r.summary.bootTicks],['Work CPU ticks',r.summary.activeTicks],['Idle pool ticks',r.summary.idleTicks],['Rejected attempts',r.summary.rejected],['Peak review queue',r.summary.maxReviewQueue],['Total review wait ticks',r.summary.reviewWaitTicks]])l.append(html('dt','',k),html('dd','',v));d.append(l);return d}));
 const [a,b]=pair,delta=a.summary.ticks-b.summary.ticks;const verb=a.summary.verified===a.summary.total?'finish':'stop';const singular=verb==='finish'?'finishes':'stops';
 $('comparisonText').textContent='With these matched draws, '+(a.summary.verified!==b.summary.verified?'the policies did not reach the same verified output; elapsed time alone is not comparable.':delta>0?'the warm pool '+singular+' '+delta+' ticks earlier.':delta<0?'disposable workers '+verb+' '+(-delta)+' ticks earlier.':'both policies '+verb+' in the same number of ticks.')+' The pool saves '+(a.summary.bootTicks-b.summary.bootTicks)+' startup ticks and accumulates '+b.summary.idleTicks+' idle-executor ticks. These are toy scheduling costs, not real token counts.';
 drawTrace(pair);
}
function drawTrace(pair){
 let svg=$('trace');svg.replaceChildren();const max=Math.max(...pair.map(r=>r.summary.ticks)),metric=$('trace-metric').value,val=(f,r)=>metric==='workers'?f.agents.length:metric==='review'?f.reviewQueue:metric==='boot'?f.bootTicks:f.counts.verified*r.config.files,total=Math.max(1,...pair.flatMap(r=>r.frames.map(f=>val(f,r))));
 for(let f of [0,.25,.5,.75,1]){let y=175-f*150;svg.append(el('line',{x1:54,y1:y,x2:730,y2:y,stroke:'#343a4a'}),el('text',{x:45,y:y+4,'text-anchor':'end','font-size':12,fill:'#b3bed5'},Math.round(total*f)))}
 for(let f of [0,.25,.5,.75,1])svg.append(el('text',{x:54+f*676,y:197,'text-anchor':'middle','font-size':12,fill:'#b3bed5'},Math.round(max*f)));
 pair.forEach((r,i)=>{let points=r.frames.map(f=>(54+676*f.t/max)+','+(175-150*val(f,r)/total)).join(' ');svg.append(el('polyline',{points,fill:'none',stroke:i?'#92aaff':'#73e5bd','stroke-width':3,'stroke-linejoin':'round'}));});svg.append(el('text',{x:390,y:208,'text-anchor':'middle','font-size':10,fill:'#b3bed5'},'Simulation tick'));
}

const colors={boot:'#a5b7ff',work:'#64e0bd',review:'#efc46b',idle:'#8490a9'};
let lifetimeGrid=null;
function initLifetime(){
 const sel=$('worker-select');sel.replaceChildren();for(let i=1;i<=run.summary.spawned;i++){let opt=html('option','','W'+i);opt.value=i;sel.append(opt)}sel.value=workerSelected;sel.onchange=()=>{workerSelected=+sel.value;drawLifetime(run.frames[tick])};lifetimeGrid=null;
}
function drawLifetime(f){
 const canvas=$('lifetime-chart'),ctx=canvas.getContext('2d'),n=Math.max(1,run.summary.spawned),w=920,row=15,left=48,right=16,top=26,h=top+n*row+17,max=Math.max(1,run.summary.ticks);
 if(!lifetimeGrid){
  canvas.width=w;canvas.height=h;let bg=document.createElement('canvas');bg.width=w;bg.height=h;let c=bg.getContext('2d');c.fillStyle='#13151d';c.fillRect(0,0,w,h);c.font='10px monospace';c.fillStyle='#b7c2d6';for(let k=0;k<=5;k++){let x=left+k*(w-left-right)/5;c.fillText(Math.round(k*max/5),x-6,13);c.strokeStyle='#2b3040';c.beginPath();c.moveTo(x,20);c.lineTo(x,h);c.stroke()}
  for(let i=0;i<n;i++){c.fillStyle='#aeb7cc';c.fillText('W'+(i+1),6,top+i*row+10)}
  for(let frame of run.frames){let x=left+frame.t*(w-left-right)/(max+1),dx=Math.max(.8,(w-left-right)/(max+1));for(let worker of frame.agents){c.fillStyle=colors[worker.state]||'#787d88';c.fillRect(x,top+(worker.id-1)*row,dx,row-3)}}
  for(let e of run.events.filter(e=>e.type==='retire'&&e.worker)){let x=left+e.t*(w-left-right)/(max+1);c.fillStyle='#d9e0f0';c.fillRect(x,top+(e.worker-1)*row,1,row-3);}
  lifetimeGrid={bg,w,h,left,right,top,row,max};
 }
 const g=lifetimeGrid;ctx.clearRect(0,0,g.w,g.h);ctx.drawImage(g.bg,0,0);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(1,g.top+(workerSelected-1)*g.row-1,g.w-2,g.row-1);let x=g.left+f.t*(g.w-g.left-g.right)/(g.max+1);ctx.beginPath();ctx.moveTo(x,18);ctx.lineTo(x,g.h);ctx.stroke();
 canvas.onclick=e=>{const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*g.w/b.width,y=(e.clientY-b.top)*g.h/b.height;workerSelected=Math.max(1,Math.min(run.summary.spawned,1+Math.floor((y-g.top)/g.row)));$('worker-select').value=workerSelected;stop();tick=Math.max(0,Math.min(run.frames.length-1,Math.round((x-g.left)*(g.max+1)/(g.w-g.left-g.right))));render()};
 let rows=run.events.filter(e=>e.worker===workerSelected),active=f.agents.find(w=>w.id===workerSelected),birth=rows.find(e=>e.type==='spawn')?.t,death=rows.find(e=>e.type==='retire')?.t,assigned=new Set(rows.filter(e=>['spawn','assign'].includes(e.type)).map(e=>e.task)),status=active?active.state:f.t<(birth??Infinity)?'not yet spawned':'retired';
 $('worker-info').textContent='W'+workerSelected+' · '+status+' at t='+f.t+' · born t='+birth+' · retired '+(death===undefined?'not in observed run':'t='+death)+' · '+assigned.size+' distinct bundles assigned. '+rows.filter(e=>e.t<=f.t).slice(-3).map(e=>'t'+e.t+' '+e.type+(e.task?' '+e.task:'')).join(' → ');
 // Finite-horizon queue accounting: each submitted packet contributes waiting duration until processed or censored.
 const horizon=f.t,area=run.frames.slice(0,tick).reduce((a,z)=>a+z.reviewQueue,0),pending=new Map();let wait=0,accepted=0;
 for(let e of run.events.slice(0,f.eventCount)){let k=e.task+':'+e.worker;if(e.type==='submit')pending.set(k,e.t);if(['commit','reject'].includes(e.type)&&pending.has(k)){wait+=e.t-pending.get(k);pending.delete(k);accepted++}}
 let censored=[...pending.values()].reduce((a,t)=>a+horizon-t,0);
 $('queue-math').textContent='Verification queue accounting at t='+horizon+': '+area+' packet-ticks of backlog = '+wait+' completed wait ticks + '+censored+' right-censored wait ticks. '+(area===wait+censored?'Exact equality. ':'Accounting mismatch (check model). ')+(accepted?'Mean wait among '+accepted+' processed submissions: '+(wait/accepted).toFixed(2)+' ticks. ':'No processed submissions yet.')+' This is finite-run bookkeeping, not a steady-state claim.';
}
const presets={sprint:{policy:'ephemeral',parallel:40,review:12,startup:1,failure:0,retry:2,dependencies:false,manual:true},bottleneck:{policy:'ephemeral',parallel:40,review:1,startup:1,failure:0,retry:2,dependencies:false,manual:true},failure:{policy:'ephemeral',parallel:24,review:3,startup:2,failure:55,retry:2,dependencies:true,manual:true},pool:{policy:'pool',parallel:16,review:4,startup:4,failure:15,retry:2,dependencies:true,manual:true}};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{Object.entries(presets[b.dataset.preset]).forEach(([k,v])=>typeof v==='boolean'?$(k).checked=v:$(k).value=v);apply();start()});
for(const k of ['parallel','review','startup','failure'])$(k).oninput=updateOutputs;
$('run').onclick=()=>{apply();start()};$('play').onclick=()=>timer?stop():start();$('prev').onclick=()=>{stop();tick=Math.max(0,tick-1);render()};$('next').onclick=()=>{stop();tick=Math.min(run.frames.length-1,tick+1);render()};$('reset').onclick=()=>{stop();tick=0;approved=false;render()};$('time').oninput=()=>{stop();tick=+$('time').value;render()};$('speed').onchange=()=>{if(timer)start()};$('approve').onclick=()=>{if(tick===run.frames.length-1&&run.frames[tick].approved&&run.config.gate){approved=true;render()}};
$('download').onclick=()=>{let payload={...run,manualPublicationApproved:approved,comparison:alt.summary,notice:'Local simulation; no real agent tasks, external actions or publication.'};let u=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));let a=html('a');a.href=u;a.download='swarm-harness-seed-'+run.config.seed+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('live-only').onchange=()=>render();$('trace-metric').onchange=()=>drawTrace([run,alt].sort((a,b)=>a.config.policy==='ephemeral'?-1:1));
apply();
