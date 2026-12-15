const S=require('./src/sim.js');const ids=(process.argv[2]||'walk').split(',');const G=+process.argv[3]||40;
for(const id of ids){for(let run=0;run<(+process.argv[4]||2);run++){const L=new S.Learner(id);const t=performance.now();const E=L.E;const out=[S.Learner.eval(E,L.m).toFixed(1)];
for(let g=1;g<=G;g++){while(!L.work(1000,global.CAR));if(g%Math.ceil(G/10)==0)out.push(S.Learner.eval(E,L.m,global.CAR,[1,2,3,4,5,6]).toFixed(1));}
console.log(id,'ms/gen',((performance.now()-t)/G|0),out.join(' '),'s',L.s.toFixed(2),id=='car'?L.m.map(v=>v.toFixed(2)).join():'');if(id=='car')global.CAR=L.m}}
