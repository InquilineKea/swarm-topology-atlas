/* Look, rebuild, rate, compare. State lives in this tab only. */
(function(){
"use strict";
const R=globalThis.Rebuild,$=id=>document.getElementById(id),MAX=5,MIN_RUNS=5;
const NAMES={0:"Main effects left in",.5:"Half set aside",1:"All set aside"};
const trials=[];let queue=[],run=null,phase="idle",timer=0,frame=0;
const clamp=v=>Math.max(0,Math.min(MAX,v)),signed2=v=>(v<=-.005?"−":"")+Math.abs(v).toFixed(2),signed=v=>(Math.abs(v)<.05?"0.0":(v<0?"−":"+")+Math.abs(v).toFixed(1));
const cornerName=i=>{const c=R.corner(i);return `C = ${c.c}, A = ${c.a}, B = ${c.b}`};

function buildPanels(){
  $("panels").innerHTML=[0,1].map(c=>`<div class="panel"><h3>C = ${c}</h3><div class="cols">${[0,1,null,2,3].map(k=>k===null?'<div class="gap"></div>':`<div class="col b${k&1}" data-i="${4*c+k}"><i></i><u hidden></u></div>`).join("")}</div><div class="axis"><span>A = 0</span><span>A = 1</span></div></div>`).join("");
}
const cols=()=>[...document.querySelectorAll(".col")].sort((a,b)=>a.dataset.i-b.dataset.i);
function paint(values,truth){cols().forEach((el,i)=>{el.firstChild.style.height=values?100*clamp(values[i])/MAX+"%":"0";const u=el.lastChild;u.hidden=!truth;if(truth)u.style.bottom=`calc(${100*clamp(truth[i])/MAX}% - 2px)`})}
function describe(values){cols().forEach((el,i)=>{if(values){el.setAttribute("role","img");el.setAttribute("aria-label",`${cornerName(i)}: ${values[i].toFixed(1)}`)}else{el.removeAttribute("role");el.removeAttribute("aria-label")}for(const a of ["tabindex","aria-valuemin","aria-valuemax","aria-valuenow","aria-orientation"])el.removeAttribute(a)})}

function setValue(el,v){
  if(phase!=="rebuild")return;const i=+el.dataset.i;run.rebuilt[i]=clamp(v);run.touched.add(i);el.classList.remove("untouched");
  el.firstChild.style.height=100*run.rebuilt[i]/MAX+"%";el.setAttribute("aria-valuenow",run.rebuilt[i].toFixed(1));
  const left=8-run.touched.size;$("msg").className="";$("msg").textContent=left?`${left} ${left===1?"bar":"bars"} still to set.`:"";$("rate").hidden=left>0;
}
function fromPointer(el,e){const b=el.getBoundingClientRect();setValue(el,MAX*(b.bottom-e.clientY)/b.height)}
$("panels").addEventListener("pointerdown",e=>{const el=e.target.closest(".col");if(!el||phase!=="rebuild")return;e.preventDefault();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);fromPointer(el,e)});
$("panels").addEventListener("pointermove",e=>{const el=e.target.closest(".col");if(el&&phase==="rebuild"&&el.hasPointerCapture(e.pointerId))fromPointer(el,e)});
$("panels").addEventListener("keydown",e=>{const el=e.target.closest(".col");if(!el||phase!=="rebuild")return;const v=run.rebuilt[+el.dataset.i],to={ArrowUp:v+.1,ArrowRight:v+.1,ArrowDown:v-.1,ArrowLeft:v-.1,PageUp:v+.5,PageDown:v-.5,Home:0,End:MAX,Enter:v," ":v}[e.key];if(to===undefined)return;e.preventDefault();setValue(el,to)});

function asideText(cube,level){
  if(!level)return "Set aside: nothing. All of the main effects are in the bars.";
  const k=R.walsh(cube);return `Set aside, not in the bars: ${["A","B","C"].map(t=>`${t} ${signed(2*k[t]*level)}`).join(", ")}. You don't need to memorize these.`;
}
function start(){
  if(!queue.length)queue=R.shuffle(R.LEVELS,Math.random);
  const level=queue.pop(),cube=R.makeCube();run={level,cube,shown:R.view(cube,level),rebuilt:Array(8).fill(MAX/2),touched:new Set(),look:+$("look").value};
  phase="look";$("panels").classList.remove("set");$("ktruth").hidden=true;cols().forEach(el=>el.classList.remove("untouched"));
  $("where").textContent=`Run ${trials.length+1} · ${NAMES[level]}`;$("task").textContent="Look. How does B's step change from A = 0 to A = 1? Compare the panels.";
  $("aside").textContent=asideText(cube,level);$("msg").textContent="";$("go").hidden=true;$("look").disabled=true;paint(run.shown);describe(run.shown);
  const t0=performance.now(),total=run.look*1000,tick=()=>{const p=Math.min(1,(performance.now()-t0)/total);$("clock").firstChild.style.width=100*(1-p)+"%";if(p<1&&phase==="look")frame=requestAnimationFrame(tick)};tick();
  clearTimeout(timer);timer=setTimeout(()=>{cancelAnimationFrame(frame);$("clock").firstChild.style.width="0";phase="blank";paint(null);describe(null);$("task").textContent="Hold it…";timer=setTimeout(rebuild,900)},total);
}
function rebuild(){
  phase="rebuild";$("panels").classList.add("set");paint(run.rebuilt);$("task").textContent="Put it back. Drag or tap each bar to the height you remember.";$("msg").textContent="8 bars still to set.";
  cols().forEach((el,i)=>{el.classList.add("untouched");for(const [k,v] of Object.entries({role:"slider",tabindex:0,"aria-label":cornerName(i),"aria-orientation":"vertical","aria-valuemin":0,"aria-valuemax":MAX,"aria-valuenow":(MAX/2).toFixed(1)}))el.setAttribute(k,v)});
}
function finish(effort){
  if(phase!=="rebuild"||run.touched.size<8)return;phase="done";
  const t={level:run.level,shown:run.shown,rebuilt:[...run.rebuilt],effort,look:run.look};trials.push(t);
  $("panels").classList.remove("set");describe(t.rebuilt);paint(t.rebuilt,t.shown);$("ktruth").hidden=false;$("rate").hidden=true;$("go").hidden=false;$("go").textContent="Next run";$("look").disabled=false;
  const s=R.interactions(t.shown),r=R.interactions(t.rebuilt),flipped=R.flips(t.shown),kept=R.directionsKept(t);
  $("task").textContent=kept?(flipped?"The flip survived.":"Both directions survived. This one didn't flip."):(flipped?"The flip got lost on the way.":"The interaction's direction got lost. This one didn't flip.");
  $("msg").textContent=`A×B interaction, shown → rebuilt. C = 0: ${signed(s[0])} → ${signed(r[0])}. C = 1: ${signed(s[1])} → ${signed(r[1])}.`;
  results();$("go").focus({preventScroll:true});
}
function results(){
  const rows=R.summarize(trials),v=R.verdict(rows,MIN_RUNS);
  $("results").innerHTML=rows.map(b=>`<div class="branch"><h3>${NAMES[b.level]}</h3>${b.n?b.spectrum.map(x=>x.r===null?`<div class="bar"><span>${x.label}</span><span class="small">set aside</span><span></span></div>`:`<div class="bar ${x.id}"><span>${x.label}</span><span class="track"><b style="width:${Math.max(0,Math.min(100,x.r/1.5*100)).toFixed(1)}%"></b></span><span>${signed2(x.r)}</span></div>`).join("")+`<dl>${b.n>1?`<dt>Flip score, give or take</dt><dd>${signed2(b.flip)} ± ${(2*b.flipSe).toFixed(2)}</dd>`:""}<dt>Both directions kept (luck alone: 1 in 4)</dt><dd>${b.kept} of ${b.n}</dd><dt>Average miss per bar</dt><dd>${b.miss.toFixed(2)}</dd><dt>Effort, 1 to 5</dt><dd>${b.effort.toFixed(1)}</dd><dt>Flip's share of what you saw</dt><dd>${Math.round(100*b.share)}%</dd></dl>`:'<p class="small">No runs yet.</p>'}</div>`).join("");
  let text;
  if(v.status==="more")text=`${v.need} more ${v.need===1?"run":"runs"} before a comparison means anything (at least ${MIN_RUNS} per branch).`;
  else if(v.status==="lost")text="The flip isn't reliably coming back in any branch yet, so there's no winner to name.";
  else if(v.status==="close")text="No clear winner: the gaps between branches are within the noise in your runs.";
  else{const low=Math.min(...rows.map(b=>b.effort)),easy=rows.filter(b=>b.effort-low<1e-9);
    text=`So far the flip came back most faithfully with "${NAMES[v.level].toLowerCase()}", by more than the noise in your runs. ${easy.length>1?"There's a tie for which branch felt easiest.":easy[0].level===v.level?"That branch also felt easiest.":`"${NAMES[easy[0].level]}" felt easiest, which isn't the same thing.`}`}
  $("verdict").textContent=text;
  $("logbox").hidden=false;$("copied").textContent="";$("log").hidden=true;
}
async function copyLog(){
  const text=JSON.stringify({page:"agents-scale-to-human-attention",cornerOrder:R.LEVELS&&Array.from({length:8},(_,i)=>cornerName(i)),runs:trials.map((t,i)=>({run:i+1,mainEffectsSetAside:t.level,lookSeconds:t.look,effort:t.effort,shown:t.shown.map(v=>+v.toFixed(3)),rebuilt:t.rebuilt.map(v=>+v.toFixed(3))}))},null,1);
  try{await navigator.clipboard.writeText(text);$("copied").textContent="Copied."}catch(e){$("log").value=text;$("log").hidden=false;$("log").select();$("copied").textContent="Copy it from the box below."}
}
$("effort").innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join("");
$("effort").addEventListener("click",e=>{const b=e.target.closest("button");if(b)finish(+b.dataset.n)});
$("go").addEventListener("click",start);$("copy").addEventListener("click",copyLog);
buildPanels();paint([1.6,2.6,3,3.2,2,2.4,3.1,4.4]);$("aside").textContent="These bars are only an example of the layout.";
})();
