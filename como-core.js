// Exact arithmetic for Wang & Yue, Algorithm 1; toy policy-gradient examples
// are independently authored teaching models, not trained language models.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CoMOCore=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
 const sd=a=>Math.sqrt(mean(a.map(v=>(v-mean(a))**2)));
 const sigmoid=z=>1/(1+Math.exp(-z));
 const validate=(r)=>{if(!Array.isArray(r)||r.length<2||!Array.isArray(r[0])||r[0].length<2||r.some(row=>row.length!==r[0].length||row.some(v=>!Number.isFinite(v)||v<0||v>1)))throw Error('Need at least 2 independent rollout rows and 2 agents; rewards in [0,1]');return [r.length,r[0].length]};
 function advantages(r,boardFree=null,omega=1,delta=1,eps=1e-8){
  const [N,G]=validate(r);if(!Number.isFinite(omega)||!Number.isFinite(delta)||omega<0||delta<0||!(eps>0))throw Error('Invalid weights');
  if(delta>0){const [n,g]=validate(boardFree);if(n!==N||g!==G)throw Error('Board-free reward shape must match')}
  const own=Array.from({length:G},(_,k)=>r.map(a=>a[k])),peer=r.map(a=>a.map((v,k)=>(a.reduce((s,x)=>s+x,0)-v)/(G-1))),peerCols=Array.from({length:G},(_,k)=>peer.map(a=>a[k])),ownMean=own.map(mean),peerMean=peerCols.map(mean),ownSd=own.map(sd),peerSd=peerCols.map(sd),bfMean=delta>0?Array.from({length:G},(_,k)=>mean(boardFree.map(a=>a[k]))):null,team=r.map(mean),teamMean=mean(team),teamSd=sd(team);
  const rows=r.map((row,i)=>row.map((v,k)=>{const task=(v-ownMean[k])/(ownSd[k]+eps),baseline=(N*peerMean[k]-peer[i][k])/(N-1),cmr=peer[i][k]-baseline,cmrAdv=cmr/(peerSd[k]+eps),boardGain=delta>0?(v-ownMean[k])-(boardFree[i][k]-bfMean[k]):0,answer=task+delta*boardGain,message=answer+omega*cmrAdv,shared=(team[i]-teamMean)/(teamSd+eps);return {rollout:i,agent:k,reward:v,peer:peer[i][k],baseline,cmr,cmrAdv,task,boardGain,answer,message,shared}}));
  return {N,G,rows,ownMean,ownSd,peerMean,peerSd,team,omega,delta};
 }
 function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=t+Math.imul(t^(t>>>7),61|t)^t;return ((t^(t>>>14))>>>0)/4294967296}}
 function reward(messages,base,cost){const G=messages.length,sum=messages.reduce((a,b)=>a+b,0);return messages.map(m=>base+(1-base)*(sum-m)/(G-1)-cost*m)}
 function toyExact(p,base,cost,G){if(G<2||p<0||p>1||base<0||base>1||cost<0||cost>base)throw Error('Invalid game');const s=p*(1-p);return {own:-cost*s,peer:(1-base)/(G-1)*s,teamSum:(1-base-cost)*s,meanReward:base+(1-base-cost)*p,privateReward:base+(1-base)*p-cost*p}}
 // All agents share the same scalar Bernoulli policy logit. Messages are
 // independently sampled within a round. Fixed decoded answers (not optimized).
 // Rewards are deterministic and deliberately stylized to show externalities.
 function trainToy({G=4,N=4,steps=180,base=.3,cost=.12,initial=.25,lr=.14,omega=1,delta=0,seed=17}={}){
  if(!Number.isInteger(G)||G<2||G>32||!Number.isInteger(N)||N<2||N>32||!Number.isInteger(steps)||steps<1||steps>400||initial<=0||initial>=1||cost<0||cost>base||base>1||!Number.isFinite(lr)||lr<0)throw Error('Invalid teaching game settings');
  const modes=['vanilla','shared','como','zero'];let histories={};
  for(const mode of modes){const rand=rng(seed);let z=Math.log(initial/(1-initial)),trace=[];
   for(let t=0;t<=steps;t++){
    const p=sigmoid(z);trace.push({t,p,reward:toyExact(p,base,cost,G).meanReward});
    if(t===steps)break;const m=Array.from({length:N},()=>Array.from({length:G},()=>rand()<p?1:0));const r=m.map(a=>reward(a,base,cost)),bf=m.map(a=>a.map(()=>base)),A=advantages(r,bf,mode==='zero'?omega:mode==='como'?omega:0,mode==='como'?delta:0);let grad=0;
    for(let i=0;i<N;i++)for(let k=0;k<G;k++){let row=A.rows[i][k],a=mode==='shared'?row.shared:mode==='vanilla'?row.task:row.message;grad+=(m[i][k]-p)*a/(N*G)}
    z=Math.max(-8,Math.min(8,z+lr*grad));trace[trace.length-1].sampleGradient=grad;
   }histories[mode]=trace;
  }return histories
 }
 // Exact expectation for one sender under independent Bernoulli messages,
 // no reward standardization/clipping: action-independent baselines vanish.
 function enumerate(p,base,cost,G=4,k=0){if(!Number.isInteger(G)||G<2||G>12||k<0||k>=G)throw Error('Enumeration cap 12');let out={own:0,peer:0,withheld:0,replaced:0,baselineOnly:0,team:0};
  for(let mask=0;mask<2**G;mask++){let m=Array.from({length:G},(_,j)=>(mask>>j)&1),prob=m.reduce((w,a)=>w*(a?p:1-p),1),s=m[k]-p,r=reward(m,base,cost),peer=mean(r.filter((_,j)=>j!==k));let no=m.slice();no[k]=0;let yes=m.slice();yes[k]=1;let b0=mean(reward(no,base,cost).filter((_,j)=>j!==k)),b1=mean(reward(yes,base,cost).filter((_,j)=>j!==k)),br=(1-p)*b0+p*b1;out.own+=prob*s*r[k];out.peer+=prob*s*peer;out.withheld+=prob*s*(peer-b0);out.replaced+=prob*s*(peer-br);out.baselineOnly+=prob*s*br;out.team+=prob*s*r.reduce((a,b)=>a+b,0)}
  return out
 }
 const paper={tasks:['Word counting','LongMemEval','GraphWalks','BABILong 512k'],ablation:[{id:'como',label:'CoMO (ω=1, δ=1)',v:[.806,.653,.778,.787]},{id:'zero',label:'Zero-decode CoMO (1,0)',v:[.743,.617,.769,.760]},{id:'vanilla',label:'Vanilla swarm (0,0)',v:[.514,.560,.746,.691]},{id:'board',label:'Board-only residual (0,1)',v:[.605,.561,.724,.719]},{id:'shared',label:'Shared swarm reward',v:[.671,.562,.729,.746]}],baseline:[{label:'Untrained',v:[.450,.483,.668]},{label:'Single-agent RL',v:[.607,.607,.724]},{label:'Vanilla swarm RL',v:[.514,.560,.746]},{label:'CoMO',v:[.806,.653,.778]}],coverage:[{label:'Untrained',v:.758},{label:'Single-agent RL',v:.745},{label:'Vanilla swarm',v:.739},{label:'Board residual',v:.706},{label:'Zero-decode CoMO',v:.831},{label:'CoMO',v:.828}]};
 return {mean,sd,advantages,reward,toyExact,trainToy,enumerate,paper,rng};
});
