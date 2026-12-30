/* Covariance branches of one 2x2x2 response cube, and what survives a human rebuild.
   Corner order: index = 4c + 2a + b, so each panel (C = 0, C = 1) reads A0B0, A0B1, A1B0, A1B1. */
(function(root,factory){const common=typeof module!=="undefined"&&module.exports;const api=factory();if(common)module.exports=api;else root.Rebuild=api})(globalThis,function(){
"use strict";
const LEVELS=[0,.5,1];
const TERMS={mean:[],A:["a"],B:["b"],C:["c"],AB:["a","b"],AC:["a","c"],BC:["b","c"],ABC:["a","b","c"]};
const MAIN=["A","B","C"],FLIP=["AB","ABC"],OTHER=["AC","BC"];
const GROUPS=[{id:"A",label:"A",terms:["A"]},{id:"B",label:"B",terms:["B"]},{id:"C",label:"C",terms:["C"]},{id:"other",label:"Other pairs",terms:OTHER},{id:"flip",label:"The flip",terms:FLIP}];
const corner=i=>({c:i>>2&1,a:i>>1&1,b:i&1});
const sign=(term,i)=>{const x=corner(i);return TERMS[term].reduce((s,k)=>s*(x[k]?1:-1),1)};
const walsh=y=>Object.fromEntries(Object.keys(TERMS).map(t=>[t,y.reduce((s,v,i)=>s+v*sign(t,i),0)/8]));
const compose=k=>Array.from({length:8},(_,i)=>Object.keys(TERMS).reduce((s,t)=>s+(k[t]||0)*sign(t,i),0));
/* J_AB in each background. J(0) = 4(AB - ABC), J(1) = 4(AB + ABC). */
const interactions=y=>[0,4].map(o=>y[o+3]-y[o+2]-y[o+1]+y[o]);
const flips=y=>{const [p,q]=interactions(y);return p*q<0};
/* Set aside a fraction of the three main effects. Mean and every interaction stay untouched. */
function view(y,fraction){const k=walsh(y);for(const t of MAIN)k[t]*=1-fraction;return compose(k)}
function flipShare(y){const k=walsh(y),e=ts=>ts.reduce((s,t)=>s+k[t]**2,0),all=e(MAIN)+e(OTHER)+e(FLIP);return all?e(FLIP)/all:null}
function shuffle(a,rng){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* Synthetic cubes on a 0-5 scale. Interactions are big enough to place with a finger. */
function makeCube(rng=Math.random){
  const between=(lo,hi)=>lo+rng()*(hi-lo),pm=()=>rng()<.5?-1:1;
  const s=pm(),flip=rng()<.5,j0=s*between(.8,1.5),j1=(flip?-s:s)*between(.8,1.5);
  return compose({mean:2.5,A:pm()*between(.5,.78),B:pm()*between(.35,.6),C:pm()*between(.25,.45),AC:pm()*between(.08,.14),BC:pm()*between(.08,.14),AB:(j0+j1)/8,ABC:(j1-j0)/8});
}
/* Survival r: slope through the origin of rebuilt on shown components. 1 = intact, 0 = gone. */
function survival(trials,terms){let num=0,den=0;for(const t of trials){const s=walsh(t.shown),r=walsh(t.rebuilt);for(const k of terms){num+=s[k]*r[k];den+=s[k]**2}}return den>1e-9?num/den:null}
const directionsKept=t=>{const s=interactions(t.shown),r=interactions(t.rebuilt);return s.every((v,i)=>v*r[i]>0)};
function summarize(trials){
  return LEVELS.map(level=>{const own=trials.filter(t=>t.level===level),n=own.length,mean=f=>n?own.reduce((s,t)=>s+f(t),0)/n:null;
    return {level,n,kept:own.filter(directionsKept).length,miss:mean(t=>t.shown.reduce((s,v,i)=>s+Math.abs(v-t.rebuilt[i]),0)/8),effort:mean(t=>t.effort),share:mean(t=>flipShare(t.shown)),
      spectrum:GROUPS.map(g=>({id:g.id,label:g.label,r:level===1&&MAIN.includes(g.id)?null:survival(own,g.terms)}))}});
}
return {LEVELS,GROUPS,corner,walsh,compose,interactions,flips,view,flipShare,shuffle,makeCube,survival,directionsKept,summarize};
});
