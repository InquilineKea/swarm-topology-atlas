const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),C=require('../click-core.js');
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const rng=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647},num={one:1,two:2,three:3};
/* Readers that know nothing but the words on the page. Each answers 1 for helps, 0 for hurts. */
const says=s=>/help/.test(s)?1:0,on=c=>Object.fromEntries(c.map((v,i)=>[C.LETTERS[i],v]));
const READ={
  list:(t,c)=>says(t.lines.find(l=>l.startsWith(C.caseText(c)+':')).split(':')[1]),
  parts:(t,c)=>{const v=on(c),expr=t.lines[1].replace('Score = ','').replaceAll('−','-').replaceAll('×','*').replace(/[A-D]/g,x=>v[x]?'(1)':'(-1)'),s=Function(`return ${expr}`)();assert.notEqual(s,0);return s>0?1:0},
  splits:(t,c)=>{const v=on(c);let depth=0,i=0;for(;i<t.lines.length;i++){const m=t.lines[i].match(/^( *)If ([A-D]) is (on|off):(.*)$/);if(m[1].length/2!==depth||(m[3]==='on')!==!!v[m[2]])continue;if(m[4])return says(m[4]);depth++}assert.fail('no branch')},
  gist:(t,c)=>{const v=on(c),n=c.reduce((a,b)=>a+b,0),x=t.lines.join(' ');let m;
    if(x.startsWith('Count'))return says(n%2?x.match(/odd number: X (\w+)/)[1]:x.match(/or none: X (\w+)/)[1]);
    if((m=x.match(/^X (\w+) only when all of them are on\. Otherwise it (\w+)/)))return says(n===c.length?m[1]:m[2]);
    if((m=x.match(/^X (\w+) when at least (\w+) of them (?:is|are) on\. Otherwise it (\w+)/)))return says(n>=num[m[2]]?m[1]:m[3]);
    if((m=x.match(/^([A-D]) decides/))){const l=t.lines[v[m[1]]?1:2],one=l.match(/look at ([A-D])\. If \1 is on, X (\w+)\. If not, it (\w+)/),two=l.match(/look at ([A-D]) and ([A-D])\. If they match, X (\w+)\. If not, it (\w+)/);return one?says(v[one[1]]?one[2]:one[3]):says(v[two[1]]===v[two[2]]?two[3]:two[4])}
    for(const l of t.lines[0].match(/^Check (.*), in that order/)[1].match(/[A-D]/g))if(v[l])return says(t.lines[1].match(new RegExp(`${l}: (\\w+)`))[1]);return says(t.lines[2])},
  story:(t,c)=>{const v=on(c),n=c.reduce((a,b)=>a+b,0),x=t.lines.join(' ');let m;
    if(/hallway lamp/.test(x))return says(n%2?x.match(/lit, X (\w+)/)[1]:x.match(/When it's dark, X (\w+)/)[1]);
    if(/are voting/.test(x)){const need=/everyone says yes/.test(x)?c.length:num[x.match(/It takes (\w+) yes/)[1]];return says(n>=need?x.match(/passes, X (\w+)/)[1]:x.match(/fails, X (\w+)/)[1])}
    if((m=x.match(/^([A-D]) is the receptionist.*?sent to ([A-D])\. When \1 is out, you get sent to ([A-D])(?: and ([A-D]))?/))){if(!m[4]){const who=v[m[1]]?m[2]:m[3];return says(x.match(v[who]?/is in, X (\w+)/:/they're out, X (\w+)/)[1])}
      if(v[m[1]])return says(x.match(v[m[2]]?/: in means X (\w+)/:/, out means X (\w+)/)[1]);return says(x.match(v[m[3]]===v[m[4]]?/ agreeing means X (\w+)/:/disagreeing means X (\w+)/)[1])}
    for(const l of t.lines[0].match(/^(.*) are on a ship/)[1].match(/[A-D]/g))if(v[l])return says(t.lines[2].match(new RegExp(`${l} always orders (\\w+)`))[1]);return says(x.match(/asleep, X (\w+)/)[1])},
  map:(t,c)=>{const is=h=>h.every(s=>{const [l,w]=s.split(' ');return on(c)[l]===(w==='on'?1:0)});return t.map.cells[t.map.rows.findIndex(is)][t.map.cols.findIndex(is)]}
};
test('every telling is complete: a perfect reader of the words alone gets every case of every kind of rule',()=>{const r=rng(3);let n=0;for(const k of [2,3,4])for(const kind of C.kindsFor(k))for(let i=0;i<40;i++){const rule=C.makeRule(k,r,kind);for(const v of C.VIEWS){const t=C.tell(rule,v);for(const c of C.casesOf(k)){assert.equal(READ[v](t,c),C.truth(rule,c),`${k} ${kind} ${v} ${C.caseText(c)}`);n++}}}assert.ok(n>20000)});
test('every rule needs every switch, and no rule is always the same answer',()=>{const r=rng(5);for(const k of [2,3,4])for(const kind of C.kindsFor(k))for(let i=0;i<40;i++){const rule=C.makeRule(k,r,kind);for(let j=0;j<k;j++)assert.ok(C.casesOf(k).some(c=>C.truth(rule,c)!==C.truth(rule,c.map((v,m)=>m===j?1-v:v))),`${k} ${kind} ignores ${j}`)}});
test('bits missing: nothing for a perfect match, one for no idea, more than one for confidently wrong',()=>{near(C.klBits(.3,.3),0);near(C.klBits(1,.5),1);near(C.missing(1,2),1);near(C.missing(0,2),1);assert.ok(C.missing(1,0)>3&&C.missing(1,4)<.2);for(const v of [0,1])for(let a=0;a<5;a++)near(C.missing(v,a),C.missing(1-v,4-a));
  near(C.klBits(.8,.6),.8*Math.log2(.8/.6)+.2*Math.log2(.2/.4))});
test('questions are different cases and never all have the same answer',()=>{const r=rng(7);for(let i=0;i<500;i++){const rule=C.makeRule(3,r),q=C.questions(rule,r);assert.equal(new Set(q.map(String)).size,4);assert.equal(new Set(q.map(c=>C.truth(rule,c))).size,2)}});
test('the check is balanced, uses fresh rules, and its test is exact',()=>{const r=rng(9),q=C.checkRound(3,'story',r);assert.equal(q.length,16);for(let p=0;p<8;p++){const pair=q.filter(x=>x.pair===p);assert.deepEqual(pair.map(x=>x.view).sort(),['list','story']);assert.equal(pair[0].rule.kind,pair[1].rule.kind);assert.notEqual(pair[0].rule,pair[1].rule)}
  near(C.signFlip([1,1,1,1]),1/16);near(C.signFlip([0,0,0,0]),1);near(C.signFlip([1,-1]),.75)});
const session=(got,r)=>{const t=[],reply=(v,ok)=>{const right=r()<(ok?.98:.55),x=r(),a=ok?(x<.8?4:3):x<.35?2:x<.8?3:4;return (right?v:1-v)?a:4-a},run=q=>{for(const x of q){const ok=r()<got[x.view];t.push({...x,bits:C.mean(C.questions(x.rule,r).map(c=>{const v=C.truth(x.rule,c);return C.missing(v,reply(v,ok))}))})}};run(C.firstRound(3,r));run(C.secondRound(3,t,r));const w=C.rank(t)[0];if(w===C.BASELINE)return {w};run(C.checkRound(3,w,r));return {w,t,v:C.verdict(t,w)}};
test('a lucky winner is not confirmed, and a real one often is',()=>{const r=rng(17),same=Object.fromEntries(C.VIEWS.map(v=>[v,.4]));let claims=0,lead=0,n=0;for(let i=0;i<600;i++){const s=session(same,r);if(!s.v)continue;n++;claims+=s.v.status!=='close';lead+=C.average(s.t,'list','search')-C.average(s.t,s.w,'search')}assert.ok(claims/600<.07,`${claims}`);assert.ok(lead/n>.4);
  let real=0;for(let i=0;i<300;i++){const s=session({...same,list:.2,story:.97},r);real+=!!s.v&&s.w==='story'&&s.v.status==='clicked'}assert.ok(real/300>.35,`${real}`)});
test('an easy first round raises the difficulty',()=>{const t=b=>C.VIEWS.map((view,i)=>({view,phase:'search',bits:b[i]}));assert.equal(C.tooEasy(t([.15,.15,.15,.24,1,2])),true);assert.equal(C.tooEasy(t([.15,.15,.15,.5,1,2])),false)});
test('quotations match the original page, the pages link to each other, and the prompt carries the topic',()=>{const page=read('until-it-clicks.html'),source=read('human-attention-topology.html');for(const [,q] of page.matchAll(/<p data-source="original">([\s\S]*?)<\/p>/g))assert.ok(source.includes(q));assert.ok(!/SEARCHGAP|CHECKGAP|FALSE|RIGHT of|POWER/.test(page));
  for(const f of ['human-attention-topology.html','rotation-memory-test.html','agents-scale-to-human-attention.html'])assert.ok(read(f).includes('href="until-it-clicks.html"'),f);assert.ok(read('sitemap.xml').includes('/until-it-clicks.html<'));assert.ok(C.prompt('spin glasses').includes('understand this: spin glasses\n'));assert.ok(C.prompt('  ').includes('[your topic]'))});
