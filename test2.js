const S=require('./src/sim.js');const ids=(process.argv[2]||'fish').split(',');const G=+process.argv[3]||40;
for(const id of ids){for(let run=0;run<(+process.argv[4]||2);run++){const L=new S.Learner(id);const t=performance.now(),E=L.E,out=[S.Learner.eval(E,L.m).toFixed(1)];
for(let g=1;g<=G;g++){while(!L.work(1000));if(g%Math.ceil(G/8)==0)out.push(S.Learner.eval(E,L.m,undefined,[1,2,3,4,5,6]).toFixed(1));}
console.log(id,'ms/gen',((performance.now()-t)/G|0),out.join(' '))}}
