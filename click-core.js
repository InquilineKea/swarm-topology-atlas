/* One hidden rule, told six ways. Each way says everything, so a perfect reader of any of them matches the one
   who knows. Real readers don't, and the gap is measured in bits: KL(knower || you) on fresh cases.
   A rule says whether adding X helps or hurts, given which of the other switches are on.
   A case is an array of 0/1, one per switch, in letter order. */
(function(root,factory){const common=typeof module!=="undefined"&&module.exports;const api=factory();if(common)module.exports=api;else root.Click=api})(globalThis,function(){
"use strict";
const LETTERS=["A","B","C","D"],VIEWS=["list","parts","splits","gist","story","map"],BASELINE="list";
const pick=(a,rng)=>a[Math.floor(rng()*a.length)];
function shuffle(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const casesOf=k=>Array.from({length:1<<k},(_,i)=>Array.from({length:k},(_,j)=>i>>(k-1-j)&1));
const verb=v=>v?"helps":"hurts",word=v=>v?"on":"off";
const and=a=>a.length<2?a.join(""):`${a.slice(0,-1).join(", ")} and ${a[a.length-1]}`;

/* ---------- hidden rules. order permutes the letters' roles; sign flips help and hurt throughout. */
const KINDS={
  count:{sizes:[2,3,4],make:()=>({}),value:(c)=>c.reduce((s,v)=>s+v,0)%2},
  vote:{sizes:[2,3,4],make:(k,rng)=>({need:k===2?pick([1,2],rng):k===3?2:pick([2,3],rng)}),value:(c,r)=>+(c.reduce((s,v)=>s+v,0)>=r.need)},
  boss:{sizes:[3,4],make:()=>({}),value:(c,r)=>{const [a,b,d,e]=r.order.map(i=>c[i]);return a?b:r.k===3?d:+(d===e)}},
  ranks:{sizes:[2,3,4],make:(k,rng)=>{const first=pick([0,1],rng);return {calls:Array.from({length:k+1},(_,i)=>(first+i)%2)}},value:(c,r)=>{const i=r.order.findIndex(j=>c[j]);return r.calls[i<0?r.k:i]}}
};
const kindsFor=k=>Object.keys(KINDS).filter(n=>KINDS[n].sizes.includes(k));
function makeRule(k=3,rng=Math.random,kind=pick(kindsFor(k),rng)){return {k,kind,order:shuffle([...Array(k).keys()],rng),sign:pick([0,1],rng),...KINDS[kind].make(k,rng)}}
const truth=(rule,c)=>KINDS[rule.kind].value(c,rule)^rule.sign;
const table=rule=>casesOf(rule.k).map(c=>truth(rule,c));
const caseText=c=>c.map((v,i)=>`${LETTERS[i]} ${word(v)}`).join(", ");

/* ---------- the six tellings. Each returns {lines} of plain text, or {map} for the picture. */
const TELL={
  list:r=>({lines:casesOf(r.k).map(c=>`${caseText(c)}: ${verb(truth(r,c))}`)}),
  /* Signed components, the same ones the other pages call principal components. */
  parts(r){
    const all=casesOf(r.k),sets=all.map(c=>c.flatMap((v,i)=>v?[i]:[])).sort((a,b)=>a.length-b.length||a.join().localeCompare(b.join())),n=all.length;
    const terms=sets.map(s=>[s,all.reduce((t,c)=>t+(truth(r,c)?1:-1)*s.reduce((p,i)=>p*(c[i]?1:-1),1),0)]).filter(([,w])=>w);
    const g=terms.reduce((a,[,w])=>{let b=Math.abs(w);while(b)[a,b]=[b,a%b];return a},0);
    const text=terms.map(([s,w],i)=>{const m=Math.abs(w/g),name=s.map(j=>LETTERS[j]).join("×");return `${w<0?"− ":i?"+ ":""}${name?(m>1?`${m}×${name}`:name):m}`}).join(" ");
    return {lines:["Count each switch as +1 when it's on and −1 when it's off.",`Score = ${text}`,"Above zero: helps. Below zero: hurts."]};
  },
  /* The shortest if-then tree that settles every case. */
  splits(r){
    const grow=fixed=>{
      const left=casesOf(r.k).filter(c=>fixed.every(([i,v])=>c[i]===v)),vals=new Set(left.map(c=>truth(r,c)));
      if(vals.size===1)return {leaves:1,end:[...vals][0]};
      return [...Array(r.k).keys()].filter(i=>!fixed.some(([j])=>j===i)).map(at=>{const on=grow([...fixed,[at,1]]),off=grow([...fixed,[at,0]]);return {at,on,off,leaves:on.leaves+off.leaves}}).reduce((a,b)=>b.leaves<a.leaves?b:a);
    };
    const out=[],say=(t,depth)=>{for(const v of [1,0]){const s=v?t.on:t.off,head=`${"  ".repeat(depth)}If ${LETTERS[t.at]} is ${word(v)}:`;if(s.end!==undefined)out.push(`${head} ${verb(s.end)}`);else{out.push(head);say(s,depth+1)}}};
    say(grow([]),0);return {lines:out};
  },
  gist(r){
    const L=r.order.map(i=>LETTERS[i]),y=verb(1^r.sign),n=verb(r.sign);
    if(r.kind==="count")return {lines:["Count how many are on.",`An odd number: X ${y}. An even number, or none: X ${n}.`]};
    if(r.kind==="vote")return {lines:[r.need===r.k?`X ${y} only when all of them are on. Otherwise it ${n}.`:`X ${y} when at least ${["","one","two","three"][r.need]} of them ${r.need===1?"is":"are"} on. Otherwise it ${n}.`]};
    if(r.kind==="boss")return {lines:[`${L[0]} decides what matters.`,`${L[0]} on: look at ${L[1]}. If ${L[1]} is on, X ${y}. If not, it ${n}.`,r.k===3?`${L[0]} off: look at ${L[2]}. If ${L[2]} is on, X ${y}. If not, it ${n}.`:`${L[0]} off: look at ${L[2]} and ${L[3]}. If they match, X ${y}. If not, it ${n}.`]};
    return {lines:[`Check ${and(L)}, in that order. Stop at the first one that's on.`,`${L.map((x,i)=>`${x}: ${verb(r.calls[i]^r.sign)}`).join(". ")}.`,`None on: ${verb(r.calls[r.k]^r.sign)}.`]};
  },
  story(r){
    const L=r.order.map(i=>LETTERS[i]),all=LETTERS.slice(0,r.k),y=verb(1^r.sign),n=verb(r.sign);
    if(r.kind==="count")return {lines:[`${and(all)} are wall switches for one hallway lamp. Flip any of them and the lamp changes.`,"With all of them off, the lamp is dark.",`When the lamp is lit, X ${y}. When it's dark, X ${n}.`]};
    if(r.kind==="vote")return {lines:[`${and(all)} are voting. On is a yes, off is a no.`,r.need===r.k?"It only passes if everyone says yes.":`It takes ${["","one yes","two yeses","three yeses"][r.need]} to pass.`,`If it passes, X ${y}. If it fails, X ${n}.`]};
    if(r.kind==="boss")return {lines:[`${L[0]} is the receptionist. When ${L[0]} is in, you get sent to ${L[1]}. When ${L[0]} is out, you get sent to ${r.k===3?L[2]:`${L[2]} and ${L[3]}, who have to agree`}.`,r.k===3?"In means on, out means off.":`In means on, out means off. ${L[2]} and ${L[3]} agree when they're both in or both out.`,r.k===3?`If the person you're sent to is in, X ${y}. If they're out, X ${n}.`:`If you're sent to ${L[1]}: in means X ${y}, out means X ${n}. If you're sent to the pair: agreeing means X ${y}, disagreeing means X ${n}.`]};
    return {lines:[`${and(L)} are on a ship, highest rank first. On means awake.`,"The highest-ranked one who's awake gives the order.",`${L.map((x,i)=>`${x} always orders ${r.calls[i]^r.sign?"help":"hurt"}`).join(". ")}. If everyone's asleep, X ${verb(r.calls[r.k]^r.sign)}.`]};
  },
  /* A grid: rows are the first switches, columns the last ones. */
  map(r){const rows=r.k>>1,side=n=>casesOf(n).map(c=>c);const R=side(rows),C=side(r.k-rows);return {map:{rows:R.map(c=>c.map((v,i)=>`${LETTERS[i]} ${word(v)}`)),cols:C.map(c=>c.map((v,i)=>`${LETTERS[rows+i]} ${word(v)}`)),cells:R.map(a=>C.map(b=>truth(r,[...a,...b])))}}}
};
const tell=(rule,view)=>TELL[view](rule);

/* ---------- the score */
/* KL from the knower's yes/no beliefs p to yours q, in bits. */
function klBits(p,q){const t=(a,b)=>a?a*Math.log2(a/b):0;return t(p,q)+t(1-p,1-q)}
/* Sure is 90%, not 100%, so that one slip of the finger can't outweigh a whole session. */
const SURE=[.1,.3,.5,.7,.9];
/* answer is an index into SURE: how sure you are that X helps. */
const missing=(value,answer)=>klBits(value,SURE[answer]);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
/* Four different cases, never all the same answer. */
function questions(rule,rng=Math.random,n=4){for(;;){const q=shuffle(casesOf(rule.k),rng).slice(0,Math.min(n,1<<rule.k)),v=new Set(q.map(c=>truth(rule,c)));if(v.size===2||new Set(table(rule)).size===1)return q}}

/* ---------- the search: every view once, the best three twice more, then a fresh head-to-head */
const SHORTLIST=3,AGAIN=2,PAIRS=8;
const average=(trials,view,phase)=>{const own=trials.filter(t=>t.view===view&&(!phase||t.phase===phase));return own.length?mean(own.map(t=>t.bits)):null};
/* Each helper returns a shuffled queue of {phase, view, rule}. Views in one round face the same kind of rule. */
function firstRound(k,rng=Math.random,views=VIEWS){const kind=pick(kindsFor(k),rng);return shuffle(views,rng).map(view=>({phase:"search",k,view,rule:makeRule(k,rng,kind)}))}
function rank(trials,views=VIEWS){return [...views].filter(v=>average(trials,v)!==null).sort((a,b)=>average(trials,a)-average(trials,b))}
function secondRound(k,trials,rng=Math.random,again=AGAIN){const top=rank(trials).slice(0,SHORTLIST),kinds=shuffle(kindsFor(k),rng);return Array.from({length:again},(_,i)=>shuffle(top,rng).map(view=>({phase:"search",k,view,rule:makeRule(k,rng,kinds[i%kinds.length])}))).flat()}
/* The winner can be the plain list, and then there is nothing to check. */
function checkRound(k,winner,rng=Math.random,pairs=PAIRS){const kinds=shuffle(kindsFor(k),rng);return Array.from({length:pairs},(_,i)=>shuffle([winner,BASELINE],rng).map(view=>({phase:"check",pair:i,k,view,rule:makeRule(k,rng,kinds[i%kinds.length])}))).flat()}
/* Raise the difficulty when most views are already easy. */
const tooEasy=trials=>{const s=VIEWS.map(v=>average(trials,v)).sort((a,b)=>a-b);return s[3]<=.25};
/* Exact sign-flip test on the pairs: how often would random labels give a gap at least this big? */
function signFlip(d){const n=d.length,obs=d.reduce((s,v)=>s+v,0);let hits=0;for(let m=0;m<1<<n;m++){let s=0;for(let i=0;i<n;i++)s+=m>>i&1?-d[i]:d[i];if(s>=obs-1e-9)hits++}return hits/(1<<n)}
function verdict(trials,winner,wanted=PAIRS){
  const check=trials.filter(t=>t.phase==="check"),pairs=[];for(const t of check)(pairs[t.pair]??={})[t.view]=t.bits;
  const d=pairs.filter(p=>p&&p[winner]!==undefined&&p[BASELINE]!==undefined).map(p=>p[BASELINE]-p[winner]);if(d.length<wanted)return {status:"more",need:2*wanted-check.length};
  const gap=mean(d),p=signFlip(d),won=average(check,winner),base=average(check,BASELINE);
  const clear=gap>=.15&&p<=.05;return {status:clear?(won<=.5?"clicked":"better"):"close",gap,p,won,base};
}

/* ---------- the same loop for a real topic, as a prompt for any capable assistant or group of agents */
const prompt=topic=>`I want to understand this: ${topic.trim()||"[your topic]"}

Work as a panel of advisers who each explain in a different way: a concrete story, a step-by-step procedure, a picture in words, an extreme case, a split into cases, and a contrast with the nearest wrong idea.

Before you explain anything, privately write 20 yes/no predictions that someone who truly gets this would answer correctly and someone who only half gets it would miss. Double-check every answer. Keep them hidden.

Then loop:
1. Show me one explanation, 80 words at most, complete enough to answer your questions.
2. Ask me 4 of the predictions I haven't seen. I'll answer each with how likely I think it's true: 10, 30, 50, 70 or 90%.
3. Score me in bits missing: the average of -log2(the probability I gave to the right answer). 0.15 is the best possible, 1 is knowing nothing, above 1 means I was misled. Tell me the score, but not which ones I missed.
4. Work out what I'm probably picturing instead, and choose the adviser most likely to fix that. Change the representation, not just the wording.

Don't trust the first good score, because trying many explanations makes one look good by luck. When I score under 0.4, give me 4 more predictions I haven't seen, with no new explanation. Stop only if I'm still under 0.4.

Then tell me which explanation did it, what I was picturing before, and the answers. If six explanations don't work, tell me which smaller idea I'm missing and start there.`;
return {LETTERS,VIEWS,BASELINE,SURE,PAIRS,casesOf,caseText,kindsFor,makeRule,truth,table,tell,klBits,missing,mean,questions,shuffle,average,rank,firstRound,secondRound,checkRound,tooEasy,signFlip,verdict,prompt};
});
