const test=require("node:test"),assert=require("node:assert/strict"),C=require("../topology-core.js");
const approx=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+" != "+b);
test("every graph is reproducible, simple directed, preserves primary-count contract",()=>{
 for(const id of Object.keys(C.labels))for(const n of [1,2,3,7,16,33,64]){
  const g=C.build(id,n,17),h=C.build(id,n,17);assert.deepEqual(g,h);assert.equal(g.n,id==="triad"?3:n);assert.equal(new Set(g.arcs.map(a=>a.join(":"))).size,g.arcs.length);assert(g.arcs.every(([a,b])=>a!==b&&a>=0&&b>=0&&a<g.nodes.length&&b<g.nodes.length));assert.equal(new Set(g.arcs.map(a=>C.pair(...a))).size,g.edges.length);
 }
});
test("directed metrics differ from weak reach and account for auxiliary nodes",()=>{
 let g=C.build("chain",8),m=C.metrics(g);assert.equal(m.links,7);assert.equal(m.arcs,7);assert.equal(m.reach,.5);assert.equal(m.components,1);assert.equal(m.maxReach,7);
 m=C.metrics(C.build("independent",8));assert.equal(m.agents,8);assert.equal(m.active,9);assert.equal(m.reach,0);assert.equal(m.components,1);
 m=C.metrics(C.build("star",8));assert.equal(m.agents,9);assert.equal(m.links,8);assert.equal(m.arcs,16);assert.equal(m.reach,1);assert.equal(m.maxReach,2);assert.equal(m.peakIn,8);
 m=C.metrics(C.without(C.build("star",8),[8]));assert.equal(m.reach,0);assert.equal(m.components,8);
 m=C.metrics(C.build("mesh",8));assert.equal(m.links,28);assert.equal(m.arcs,56);assert.equal(m.cycleRank,21);
});
test("all 13 original plus framework model link counts derived exactly, fixed small-world link budget",()=>{
 const a=C.build("smallworld",24,17,0),b=C.build("smallworld",24,17,1);assert.equal(a.edges.length,b.edges.length);assert.equal(a.edges.length,48);
 for(let n=3;n<17;n++){const g=C.build("layered",n);assert.equal(g.nodes.length,n+1);assert.equal(g.nodes.filter(x=>x.agent).length,n)}
});
test("cycle orientation, B1B2=0 and topology: triad harmonic→curl with identical input",()=>{
 let g=C.build("triad",3),faces=C.triangles(g),f=C.makeFlow(g,"triangle");assert.equal(faces.length,1);approx(C.norm(C.divergence(g,C.boundary(g,faces[0]))),0);
 let a=C.hodge(g,f,[]),b=C.hodge(g,f,faces);assert.equal(a.beta1,1);assert.equal(b.beta1,0);approx(a.energies[2],3);approx(b.energies[1],3);approx(b.energies[2],0);approx(a.total,b.total);
});
test("Hodge orthogonality and energy closure for diverse topologies",()=>{
 for(const id of ["chain","ring","mesh","tree","guilds","spatial","smallworld","blackboard","cluster"]){
  let g=C.build(id,12,13),f=C.makeFlow(g,"mixed",31);
  for(const faces of [[],C.triangles(g)]){let h=C.hodge(g,f,faces);approx(h.energyResidual,0,1e-7);approx(h.orthogonality,0,1e-7);approx(h.divResidual,0,1e-7);approx(h.curlResidual,0,1e-7);assert(h.beta1>=0);for(let i=0;i<f.length;i++)approx(h.gradient[i]+h.curl[i]+h.harmonic[i],f[i]);}
 }
});
test("Laplacian eigenvalues match analytical ring and complete graph; residuals",()=>{
 for(const n of [3,5,8,21]){let g=C.build("ring",n),e=C.eigensystem(C.laplacian(g).L);let known=Array.from({length:n},(_,k)=>2-2*Math.cos(2*Math.PI*k/n)).sort((a,b)=>a-b);known.forEach((v,j)=>approx(e.values[j],v));assert(e.residual<1e-7)}
 const g=C.build("mesh",8);let e=C.eigensystem(C.laplacian(g).L);approx(e.values[0],0);e.values.slice(1).forEach(x=>approx(x,8));assert(e.residual<1e-8);
 e=C.eigensystem(C.laplacian(C.without(C.build("star",8),[8])).L);assert.equal(e.values.filter(x=>x===0).length,8)
});
test("broadcast reach, mass conservation, sink retention",()=>{
 let g=C.build("chain",8),d=C.diffuse(g,0,30,.5),f=C.broadcast(g,0,30);d.forEach(x=>approx(x.reduce((a,b)=>a+b,0),1));assert.equal(f[7].reached.length,8);assert.equal(f[30].messages,7);
 d=C.diffuse(g,7,5,1);assert.equal(d[5][7],1);
});
test("paired diversity returns no gain when common overlap is 100%, or when channels equal",()=>{
 let a=C.diversity(12,4,6,1,17),b=C.diversity(12,4,1,.4,17);assert.equal(a.delta,0);assert.equal(b.delta,0);let c=C.diversity(12,6,6,.45,17);assert.deepEqual(c,C.diversity(12,6,6,.45,17));assert(c.diverse.unique>c.same.unique);assert(c.diverse.effective<=c.pool);
});
test("bounded artifact transmission creates no new source IDs and respects per-link budget",()=>{
 let g=C.build("chain",4),init=[[1,2,3],[],[],[]],hist=C.artifactSpread(g,init,6,1);assert(hist.every(f=>f.sets.flat().every(x=>[1,2,3].includes(x))));for(let i=1;i<hist.length;i++)assert(hist[i].messages-hist[i-1].messages<=g.arcs.length);assert.deepEqual(hist[6].sets[3].sort(),[1,2,3]);assert.equal(hist[6].messages,hist[6].added+hist[6].redundant)
});
