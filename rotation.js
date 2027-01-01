/* Turn a view, then look, rebuild, rate, compare. State lives in this tab only. */
(function(){
"use strict";
const T=globalThis.Turn,$=id=>document.getElementById(id),MAX=5,MIN_SETS=6;
const VIEWS={
  unturned:{name:"Unturned",hint:"Unturned. The left bars carry the big differences. The right bars only move a little."},
  together:{name:"Turned, moving together",hint:"Turned 45°. The two bars in a pair mostly rise and fall together."},
  opposite:{name:"Turned, moving opposite",hint:"Turned 45° the other way. When one bar in a pair is high, the other is mostly low."}
};
const trials=[];let queue=[],set=0,run=null,phase="idle",timer=0,frame=0;
const clamp=v=>Math.max(0,Math.min(MAX,v)),num=v=>(v<=-.005?"−":"")+Math.abs(v).toFixed(2);
const barName=i=>`Item ${T.ITEMS[i>>1]}, ${i&1?"right":"left"} bar`;
const pairs=tag=>`<div class="cols">${T.ITEMS.map((_,k)=>`${k?'<div class="gap"></div>':""}<div class="${tag}" data-i="${2*k}"><i></i><u hidden></u></div><div class="${tag} right" data-i="${2*k+1}"><i></i><u hidden></u></div>`).join("")}</div><div class="axis" aria-hidden="true">${T.ITEMS.map(x=>`<span>${x}</span>`).join("")}</div>`;

/* ---------- turn it yourself */
const SHOWN=[[1.25,.25],[-.75,.3],[.3,-.34],[-1.3,-.2]];
function drawCloud(){
  let seed=77;const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647},dots=Array.from({length:70},()=>T.SD.map(s=>s*T.gaussian(rng))).filter(([x,y])=>Math.hypot(x,y)<2.4);
  const line=(id,color)=>`<line id="${id}" stroke="${color}" stroke-width=".05"/><text id="${id}-t" fill="${color}" font-size=".27" text-anchor="middle" dominant-baseline="middle"></text>`;
  $("cloud").innerHTML=dots.map(([x,y])=>`<circle cx="${x.toFixed(3)}" cy="${(-y).toFixed(3)}" r=".05" fill="#7d99a7" opacity=".6"/>`).join("")+line("ax-l","#b2b9ff")+line("ax-r","#86e3ce")+SHOWN.map(([x,y],k)=>`<circle cx="${x}" cy="${-y}" r=".17" fill="#f7c47b"/><text x="${x}" y="${-y+.01}" font-size=".23" font-weight="700" fill="#0b1a20" text-anchor="middle" dominant-baseline="central">${T.ITEMS[k]}</text>`).join("");
  $("demo").innerHTML=pairs("col");
}
function turnDemo(){
  const a=+$("angle").value,t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
  for(const [id,x,y,name] of [["ax-l",c,-s,"left"],["ax-r",s,c,"right"]]){const l=$(id),w=$(id+"-t");l.setAttribute("x1",-1.7*x);l.setAttribute("y1",1.7*y);l.setAttribute("x2",1.7*x);l.setAttribute("y2",-1.7*y);w.textContent=name;w.setAttribute("x",2*x+(x>.9?.1:0));w.setAttribute("y",-1.95*y)}
  const bars=T.view(SHOWN,a);document.querySelectorAll("#demo .col").forEach((el,i)=>{el.firstChild.style.height=100*bars[i]/MAX+"%"});
  const [l,r]=T.barSpread(a);$("deg").textContent=`${a<0?"−":""}${Math.abs(a)}°`;$("d-bits").textContent=`${T.sharedBits(a).toFixed(2)} bits`;$("d-left").textContent=l.toFixed(2);$("d-right").textContent=r.toFixed(2);
}

/* ---------- the test */
const cols=()=>[...document.querySelectorAll("#panels .col")];
function paint(values,truth){cols().forEach((el,i)=>{el.firstChild.style.height=values?100*clamp(values[i])/MAX+"%":"0";const u=el.lastChild;u.hidden=!truth;if(truth)u.style.bottom=`calc(${100*clamp(truth[i])/MAX}% - 2px)`})}
function describe(values){cols().forEach((el,i)=>{for(const a of ["role","aria-label","tabindex","aria-valuemin","aria-valuemax","aria-valuenow","aria-orientation"])el.removeAttribute(a);if(values){el.setAttribute("role","img");el.setAttribute("aria-label",`${barName(i)}: ${values[i].toFixed(1)}`)}})}
function setValue(el,v){
  if(phase!=="rebuild")return;const i=+el.dataset.i;run.rebuilt[i]=clamp(v);run.touched.add(i);el.classList.remove("untouched");
  el.firstChild.style.height=100*run.rebuilt[i]/MAX+"%";el.setAttribute("aria-valuenow",run.rebuilt[i].toFixed(1));
  const left=8-run.touched.size;$("msg").textContent=left?`${left} ${left===1?"bar":"bars"} still to set.`:"";$("rate").hidden=left>0;
}
function fromPointer(el,e){const b=el.getBoundingClientRect();setValue(el,MAX*(b.bottom-e.clientY)/b.height)}
function start(){
  if(!queue.length){queue=T.makeBlock();set++}
  const next=queue.pop();run={...next,block:set,rebuilt:Array(8).fill(MAX/2),touched:new Set(),look:+$("look").value};
  phase="look";$("panels").classList.remove("set");$("ktruth").hidden=true;cols().forEach(el=>el.classList.remove("untouched"));
  $("where").textContent=`Run ${trials.length+1} · ${VIEWS[run.branch].name}`;$("task").textContent="Look at the four pairs.";$("aside").textContent=VIEWS[run.branch].hint;
  $("msg").textContent="";$("go").hidden=true;$("look").disabled=true;paint(run.shown);describe(run.shown);
  const t0=performance.now(),total=run.look*1000,tick=()=>{const p=Math.min(1,(performance.now()-t0)/total);$("clock").firstChild.style.width=100*(1-p)+"%";if(p<1&&phase==="look")frame=requestAnimationFrame(tick)};tick();
  clearTimeout(timer);timer=setTimeout(()=>{cancelAnimationFrame(frame);$("clock").firstChild.style.width="0";phase="blank";paint(null);describe(null);$("task").textContent="Hold it…";timer=setTimeout(rebuild,900)},total);
}
function rebuild(){
  phase="rebuild";$("panels").classList.add("set");paint(run.rebuilt);$("task").textContent="Put it back. Drag or tap each bar to the height you remember.";$("msg").textContent="8 bars still to set.";
  cols().forEach((el,i)=>{el.classList.add("untouched");for(const [k,v] of Object.entries({role:"slider",tabindex:0,"aria-label":barName(i),"aria-orientation":"vertical","aria-valuemin":0,"aria-valuemax":MAX,"aria-valuenow":(MAX/2).toFixed(1)}))el.setAttribute(k,v)});
}
function finish(effort){
  if(phase!=="rebuild"||run.touched.size<8)return;phase="done";
  const t={block:run.block,branch:run.branch,shown:run.shown,rebuilt:[...run.rebuilt],effort,look:run.look};trials.push(t);
  $("panels").classList.remove("set");describe(t.rebuilt);paint(t.rebuilt,t.shown);$("ktruth").hidden=false;$("rate").hidden=true;$("go").hidden=false;$("go").textContent="Next run";$("look").disabled=false;
  const m=T.miss(t),b=T.blank(t);$("task").textContent=m<b?`You missed by ${m.toFixed(2)} per bar.`:`You missed by ${m.toFixed(2)} per bar. That one didn't stick.`;
  $("msg").textContent=`Leaving every bar in the middle would have missed by ${b.toFixed(2)}.`;
  results();$("go").focus({preventScroll:true});
}
/* One sentence per question. The plus-or-minus is two standard errors. */
function gapLine(x,more,less,than){
  const size=Math.abs(x.gap),side=x.gap>=0?more:less;
  return `${side} missed by <b>${size.toFixed(2)} ± ${(2*x.se).toFixed(2)}</b> more per bar than ${x.gap>=0?than[0]:than[1]}. ${x.clear?"That's clearly more than the noise in your runs.":"That could still be noise."}`;
}
function results(){
  const rows=T.summarize(trials),v=T.verdict(trials,MIN_SETS),whole=T.blocks(trials);
  const part=(label,x)=>`<div class="bar"><span>${label}</span><span class="track"><b style="width:${Math.max(0,Math.min(100,x.r/1.5*100)).toFixed(1)}%"></b></span><span>${num(x.r)} ± ${(2*x.se).toFixed(2)}</span></div>`;
  $("results").innerHTML=rows.map(b=>`<div class="branch"><h3>${VIEWS[b.id].name}</h3>${b.n?`<dl><dt>Average miss per bar</dt><dd>${b.miss.toFixed(2)}</dd><dt>Leaving bars in the middle</dt><dd>${b.blank.toFixed(2)}</dd><dt>Effort, 1 to 5</dt><dd>${b.effort.toFixed(1)}</dd><dt>Shared per pair</dt><dd>${b.bits.toFixed(2)} bits</dd><dt>Runs</dt><dd>${b.n}</dd></dl>${part("Big part",b.big)}${part("Small part",b.small)}`:'<p class="small">No runs yet.</p>'}</div>`).join("");
  const best=v.status==="best"?VIEWS[v.branch].name.toLowerCase():"";
  $("verdict").textContent=v.status==="more"?`${v.need} more ${v.need===1?"run":"runs"} before a comparison means anything (at least ${MIN_SETS} full sets of three).`
    :v.status==="lost"?"No view is reliably beating a guess of \"all bars in the middle\" yet, so there's no winner to name."
    :v.status==="close"?"No clear winner: the gaps between views are within the noise in your runs."
    :`So far you kept the most with "${best}", by more than the noise in your runs.`;
  const show=v.status==="best"||v.status==="close";$("gaps").hidden=!show;
  if(show){const c=T.contrasts(whole);$("gaps").innerHTML=`<li><strong>Does sharing matter?</strong> ${gapLine(c.shared,"The turned views","The unturned view",["the unturned one","the turned ones"])}</li><li><strong>Does looking alike matter?</strong> ${gapLine(c.alike,"Pairs moving opposite","Pairs moving together",["pairs moving together","pairs moving opposite"])}</li>`}
  $("logbox").hidden=false;$("copied").textContent="";$("log").hidden=true;
}
async function copyLog(){
  const text=JSON.stringify({page:"rotation-memory-test",bars:Array.from({length:8},(_,i)=>barName(i)),partSpread:T.SD,runs:trials.map((t,i)=>({run:i+1,set:t.block,view:t.branch,angle:T.BRANCHES.find(b=>b.id===t.branch).angle,lookSeconds:t.look,effort:t.effort,shown:t.shown.map(v=>+v.toFixed(3)),rebuilt:t.rebuilt.map(v=>+v.toFixed(3))}))},null,1);
  try{await navigator.clipboard.writeText(text);$("copied").textContent="Copied."}catch(e){$("log").value=text;$("log").hidden=false;$("log").select();$("copied").textContent="Copy it from the box below."}
}
drawCloud();turnDemo();$("angle").addEventListener("input",turnDemo);
$("panels").innerHTML=pairs("col");
$("panels").addEventListener("pointerdown",e=>{const el=e.target.closest(".col");if(!el||phase!=="rebuild")return;e.preventDefault();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);fromPointer(el,e)});
$("panels").addEventListener("pointermove",e=>{const el=e.target.closest(".col");if(el&&phase==="rebuild"&&el.hasPointerCapture(e.pointerId))fromPointer(el,e)});
$("panels").addEventListener("keydown",e=>{const el=e.target.closest(".col");if(!el||phase!=="rebuild")return;const v=run.rebuilt[+el.dataset.i],to={ArrowUp:v+.1,ArrowRight:v+.1,ArrowDown:v-.1,ArrowLeft:v-.1,PageUp:v+.5,PageDown:v-.5,Home:0,End:MAX,Enter:v," ":v}[e.key];if(to===undefined)return;e.preventDefault();setValue(el,to)});
$("effort").innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join("");
$("effort").addEventListener("click",e=>{const b=e.target.closest("button");if(b)finish(+b.dataset.n)});
$("go").addEventListener("click",start);$("copy").addEventListener("click",copyLog);
paint(T.view(SHOWN,45));$("aside").textContent="These bars are only an example of the layout.";
})();
