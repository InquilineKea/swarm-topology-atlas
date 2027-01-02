/* Read a telling, lose it, answer fresh cases, and let the page search for the telling that works. State lives in this tab only. */
(function(){
"use strict";
const C=globalThis.Click,$=id=>document.getElementById(id);
const NAMES={list:"Full list",parts:"Score formula",splits:"If/then",gist:"Short rule",story:"Story",map:"Map"};
const SAY=["Sure it hurts","Probably hurts","No idea","Probably helps","Sure it helps"];
let trials=[],earlier=[],queue=[],stage="first",size=3,winner=null,now=null,phase="idle",timer=0,frame=0,note="";
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function show(t){
  if(t.lines)return t.lines.map(l=>`<p>${esc(l)}</p>`).join("");
  const {rows,cols,cells}=t.map,head=a=>a.map(esc).join("<br>");
  return `<table class="grid"><thead><tr><td style="background:none"></td>${cols.map(c=>`<th scope="col">${head(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r,i)=>`<tr><th scope="row">${head(r)}</th>${cells[i].map(v=>`<td${v?' class="yes"':""}>${v?"helps":"hurts"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
const setBody=(html)=>{$("body").innerHTML=html};
const PLANNED=C.VIEWS.length+3*2+2*C.PAIRS;

function advance(){
  if(queue.length)return true;
  if(stage==="first"&&!trials.length){queue=C.firstRound(size);return true}
  if(stage==="first"){
    if(C.tooEasy(trials)&&size<4){earlier.push(...trials);trials=[];size++;$("size").value=String(size);note=`Those were easy for you, so now there are ${size} switches.`;queue=C.firstRound(size);return true}
    stage="second";queue=C.secondRound(size,trials);return true}
  if(stage==="second"){winner=C.rank(trials)[0];if(winner===C.BASELINE){stage="end";return false}stage="check";queue=C.checkRound(size,winner);return true}
  stage="end";return false;
}
function start(){
  if(stage==="end"){trials=[];earlier=[];queue=[];winner=null;stage="first";size=+$("size").value;results()}
  if(!trials.length&&!earlier.length&&stage==="first")size=+$("size").value;
  note="";if(!advance()){finish();return}
  const next=queue.shift();now={...next,tell:C.tell(next.rule,next.view),asks:C.questions(next.rule),answers:[],look:+$("look").value};
  phase="read";$("size").disabled=true;$("look").disabled=true;
  $("where").textContent=`Reading ${trials.length+1} of ${PLANNED} · ${now.phase==="check"?"Check":"Search"}`;
  $("task").textContent=`${note?note+" ":""}Does adding X help or hurt? Take in the whole rule.`;setBody(`<div class="telling">${show(now.tell)}</div>`);
  $("go").hidden=false;$("go").textContent="I've got it";
  const t0=performance.now(),span=now.look*1000,tick=()=>{const p=Math.min(1,(performance.now()-t0)/span);$("clock").firstChild.style.width=100*(1-p)+"%";if(p<1&&phase==="read")frame=requestAnimationFrame(tick)};tick();
  now.t0=t0;clearTimeout(timer);timer=setTimeout(ask,span);
}
function ask(){
  if(phase==="read"){clearTimeout(timer);cancelAnimationFrame(frame);now.read=Math.round((performance.now()-now.t0)/100)/10;$("clock").firstChild.style.width="0";phase="ask";$("go").hidden=true}
  const i=now.answers.length;if(i===now.asks.length){score();return}
  $("task").textContent=`Question ${i+1} of ${now.asks.length}. What does adding X do?`;
  setBody(`<p class="case">${C.caseText(now.asks[i])}</p><div id="sure" role="group" aria-label="How sure are you?">${SAY.map((s,n)=>`<button type="button" data-n="${n}">${s}</button>`).join("")}</div>`);
}
function answer(n){if(phase!=="ask")return;now.answers.push(n);ask()}
function score(){
  phase="done";const values=now.asks.map(c=>C.truth(now.rule,c)),each=values.map((v,i)=>C.missing(v,now.answers[i])),bits=C.mean(each);
  trials.push({phase:now.phase,pair:now.pair,k:now.k,view:now.view,kind:now.rule.kind,bits,look:now.look,read:now.read,cases:now.asks.map(C.caseText),truth:values,said:now.answers.map(n=>C.SURE[n])});
  $("task").textContent=`Your mean log loss was ${bits.toFixed(2)} bits per question.${bits>1.05?" That telling misled you.":bits<=.3?" That one got through.":""}`;
  setBody(`<ul class="seen">${now.asks.map((c,i)=>`<li>${C.caseText(c)}: it <strong>${values[i]?"helps":"hurts"}</strong>. <span class="small">You said "${SAY[now.answers[i]].toLowerCase()}".</span></li>`).join("")}</ul><div class="telling">${show(now.tell)}</div>`);
  const more=advance();$("go").hidden=false;$("go").textContent=more?"Next reading":"Start over";if(!more)finish();results();$("go").focus({preventScroll:true});
}
function finish(){stage="end";$("where").textContent="Finished";$("size").disabled=false;$("look").disabled=false}
const track=(name,bits,n,best)=>`<div class="score${best?" best":""}"><span>${name}</span><span class="track"><b style="width:${Math.min(100,bits/2*100).toFixed(1)}%"></b></span><span>${bits.toFixed(2)} bits${n?` <span class="small">×${n}</span>`:""}</span></div>`;
function results(){
  const search=trials.filter(t=>t.phase==="search"),check=trials.filter(t=>t.phase==="check");
  $("logbox").hidden=!trials.length&&!earlier.length;$("copied").textContent="";$("log").hidden=true;
  if(!search.length){$("results").innerHTML="";$("verdict").textContent=earlier.length?`The first round was easy for you, so the search starts again with ${size} switches.`:"Your results show up here after the first reading.";return}
  const order=C.rank(search),count=v=>search.filter(t=>t.view===v).length,best=winner||null;
  let html=`<h3>While searching</h3><p class="small">Shorter is better. The white line is 1 bit, the same as never having read it. ×3 means three readings.</p>${order.map(v=>track(NAMES[v],C.average(search,v),count(v),v===best)).join("")}`;
  if(check.length)html+=`<h3 style="margin-top:20px">In the fresh check</h3>${[winner,C.BASELINE].filter(v=>C.average(check,v)!==null).map(v=>track(NAMES[v],C.average(check,v),check.filter(t=>t.view===v).length,v===winner)).join("")}`;
  $("results").innerHTML=html;
  let text;
  if(stage==="end"&&winner===C.BASELINE)text="Nothing beat the plain list for you, so there's nothing to check. Try again with more switches or less reading time.";
  else if(winner&&winner!==C.BASELINE){
    const v=C.verdict(trials,winner),w=NAMES[winner].toLowerCase();
    text=v.status==="more"?`Your best telling so far is "${w}". That could be luck, so now it has to win again on fresh rules. ${v.need} ${v.need===1?"reading":"readings"} to go.`
      :v.status==="clicked"?`It clicked. On fresh rules your log loss was ${v.won.toFixed(2)} bits with "${w}" and ${v.base.toFixed(2)} with the full list. Shuffled labels would give a gap that big ${Math.max(1,Math.round(100*v.p))}% of the time.`
      :v.status==="better"?`"${w[0].toUpperCase()+w.slice(1)}" beat the full list on fresh rules, ${v.won.toFixed(2)} bits of log loss against ${v.base.toFixed(2)}, but prediction confidence is still low. It helps; transfer needs further testing.`
      :`No clear difference on fresh rules: ${v.won.toFixed(2)} bits of log loss with "${w}", ${v.base.toFixed(2)} with the full list. Its lead in the search may have been luck.`;
  }else text="Still searching. Don't read much into the order yet.";
  $("verdict").textContent=text;
}
async function put(text,says,box){try{await navigator.clipboard.writeText(text);$(says).textContent="Copied."}catch(e){if(box){$(box).value=text;$(box).hidden=false;$(box).select();$(says).textContent="Copy it from the box below."}else $(says).textContent="Couldn't copy. Open \"Read the prompt first\" and select it there."}}
const logText=()=>JSON.stringify({page:"until-it-clicks",confidence:C.SURE,winner,easierRound:earlier,readings:trials.map((t,i)=>({reading:i+1,...t,bits:+t.bits.toFixed(3)}))},null,1);

/* ---------- static parts drawn from the same code as the test */
const EX={k:3,kind:"count",order:[0,1,2],sign:0};
$("ex-list").innerHTML=show(C.tell(EX,"list"));$("ex-story").innerHTML=show(C.tell(EX,"story"));
$("bits").innerHTML=[["Sure, and right",4],["Probably, and right",3],["No idea",2],["Probably, and wrong",1],["Sure, and wrong",0]].map(([s,n])=>`<tr><td>${s}</td><td>${C.missing(1,n).toFixed(2)}</td></tr>`).join("");
const refresh=()=>{$("ptext").textContent=C.prompt($("topic").value);$("grabbed").textContent=""};refresh();
$("topic").addEventListener("input",refresh);$("grab").addEventListener("click",()=>put(C.prompt($("topic").value),"grabbed"));
$("go").addEventListener("click",()=>phase==="read"?ask():start());
$("body").addEventListener("click",e=>{const b=e.target.closest("#sure button");if(b)answer(+b.dataset.n)});
document.addEventListener("keydown",e=>{if(phase==="ask"&&/^[1-5]$/.test(e.key)&&!e.target.closest("input,textarea,select")&&!e.metaKey&&!e.ctrlKey&&!e.altKey)answer(+e.key-1)});
$("copy").addEventListener("click",()=>put(logText(),"copied","log"));
})();
