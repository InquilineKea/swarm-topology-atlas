importScripts('topology-core.js','orchestration-core.js','fault-core.js');
onmessage=e=>{try{const result=SwarmFaults.evaluate(e.data.opts,e.data.trials,(completed,total)=>postMessage({progress:[completed,total]}));postMessage({ok:true,result})}catch(error){postMessage({ok:false,error:error.message})}};
