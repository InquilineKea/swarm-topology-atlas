/* One pattern of four items, seen through a turned pair of axes, and how well a person rebuilds it.
   Each item has a big part z1 and a small part z2, independent Gaussians. A view turns them by an angle and
   shows the two results as a left and a right bar. Turning is exact: it keeps every distance, so a miss of
   0.3 means the same thing at every angle. Bars are read left, right for items P, Q, R, S in turn. */
(function(root,factory){const common=typeof module!=="undefined"&&module.exports;const api=factory();if(common)module.exports=api;else root.Turn=api})(globalThis,function(){
"use strict";
const SD=[.84,.28],MID=2.5,LIMIT=2.4,ITEMS=["P","Q","R","S"];
const BRANCHES=[{id:"unturned",angle:0},{id:"together",angle:45},{id:"opposite",angle:-45}];
const angleOf=id=>BRANCHES.find(b=>b.id===id).angle;
const rad=d=>d*Math.PI/180;
const turnItem=([p,q],angle)=>{const c=Math.cos(rad(angle)),s=Math.sin(rad(angle));return [c*p-s*q,s*p+c*q]};
/* Eight bar heights from four [big, small] items, and back again. */
const view=(z,angle)=>z.flatMap(item=>turnItem(item,angle).map(v=>v+MID));
const parts=(bars,angle)=>ITEMS.map((_,i)=>turnItem([bars[2*i]-MID,bars[2*i+1]-MID],-angle));
/* Spread of each bar and what the two bars share, for components with standard deviations sd. */
function barSpread(angle,sd=SD){const c=Math.cos(rad(angle))**2,s=1-c,[a,b]=sd.map(x=>x*x);return [Math.sqrt(a*c+b*s),Math.sqrt(a*s+b*c)]}
function sharedBits(angle,sd=SD){const [a,b]=sd.map(x=>x*x);return .5*Math.log2(1+(a-b)**2*Math.sin(rad(2*angle))**2/(4*a*b))}
function gaussian(rng){let u;do u=rng();while(u<=0);return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*rng())}
/* Redraw the rare pattern that would run off the 0-5 scale at any of the three angles. */
function makePattern(rng=Math.random){for(;;){const z=ITEMS.map(()=>SD.map(sd=>sd*gaussian(rng)));if(BRANCHES.every(b=>view(z,b.angle).every(v=>Math.abs(v-MID)<=LIMIT)))return z}}
function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* Same difficulty, new look: reorder the items and mirror either part across the whole pattern. */
function disguise(z,rng=Math.random){const m=[0,1].map(()=>rng()<.5?-1:1);return shuffle(z,rng).map(item=>item.map((v,k)=>v*m[k]))}
/* A block is one pattern, disguised afresh for each branch, in random order. */
function makeBlock(rng=Math.random){const z=makePattern(rng);return shuffle(BRANCHES,rng).map(b=>{const own=disguise(z,rng);return {branch:b.id,shown:view(own,b.angle)}})}
const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
const miss=t=>rms(t.shown.map((v,i)=>v-t.rebuilt[i]));
/* What leaving every bar in the middle would have missed by. Equal across a block, whatever the angle. */
const blank=t=>rms(t.shown.map(v=>v-MID));
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const error=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1)/a.length)};
/* How much of a part came back: slope through the origin of rebuilt on shown, with its standard error. */
function survival(trials,k){
  const pairs=trials.flatMap(t=>{const a=angleOf(t.branch),s=parts(t.shown,a),r=parts(t.rebuilt,a);return s.map((item,i)=>[item[k],r[i][k]])});
  const den=pairs.reduce((s,[x])=>s+x*x,0);if(!(den>1e-9))return {r:null,se:null};
  const r=pairs.reduce((s,[x,y])=>s+x*y,0)/den;return {r,se:Math.sqrt(pairs.reduce((s,[x,y])=>s+(y-r*x)**2,0)/(pairs.length-1)/den)};
}
function summarize(trials){return BRANCHES.map(b=>{const own=trials.filter(t=>t.branch===b.id),n=own.length;return {...b,n,bits:sharedBits(b.angle),miss:n?mean(own.map(miss)):null,blank:n?mean(own.map(blank)):null,effort:n?mean(own.map(t=>t.effort)):null,big:survival(own,0),small:survival(own,1)}})}
/* Only whole blocks are compared, so every branch faced the same patterns. */
function blocks(trials){const by=new Map();for(const t of trials){if(!by.has(t.block))by.set(t.block,{});by.get(t.block)[t.branch]=t}return [...by.values()].filter(b=>BRANCHES.every(x=>b[x.id]))}
/* Extra miss per bar in branch a over branch b, block by block. */
function gap(whole,a,b){const d=whole.map(x=>miss(x[a])-miss(x[b]));return {gap:mean(d),se:d.length>1?error(d):null}}
/* The two questions, each from paired blocks. shared: both turned views against the unturned one.
   alike: pairs that move opposite against pairs that move together. Positive means the first missed by more.
   clear needs 3.5 standard errors, because people look after every set and each look is another chance to be fooled. */
function contrasts(whole,strict=3.5){
  const d={shared:whole.map(x=>(miss(x.together)+miss(x.opposite))/2-miss(x.unturned)),alike:whole.map(x=>miss(x.opposite)-miss(x.together))};
  return Object.fromEntries(Object.entries(d).map(([k,v])=>{const gap=mean(v),se=v.length>1?error(v):null;return [k,{gap,se,clear:se!==null&&Math.abs(gap)>=.03&&Math.abs(gap)>strict*se}]}));
}
/* more: too few whole blocks. lost: no better than leaving the bars in the middle. close: gaps within the noise. */
function verdict(trials,minBlocks=6,strict=2.5){
  const whole=blocks(trials);if(whole.length<minBlocks)return {status:"more",need:3*minBlocks-trials.length};
  const ids=BRANCHES.map(b=>b.id),score=id=>mean(whole.map(x=>miss(x[id]))),best=ids.reduce((a,b)=>score(b)<score(a)?b:a);
  const gain=whole.map(x=>blank(x[best])-miss(x[best]));if(!(mean(gain)>2*error(gain)))return {status:"lost"};
  return ids.every(id=>{if(id===best)return true;const g=gap(whole,id,best);return g.gap>=.03&&g.gap>strict*g.se})?{status:"best",branch:best}:{status:"close"};
}
return {SD,MID,ITEMS,BRANCHES,view,parts,barSpread,sharedBits,gaussian,makePattern,disguise,makeBlock,shuffle,miss,blank,survival,summarize,blocks,gap,contrasts,verdict};
});
