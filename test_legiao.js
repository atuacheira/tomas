// node test_legiao.js
const assert=require('assert'), fs=require('fs');
const src=fs.readFileSync(__dirname+'/legiao.html','utf8').match(/<script id="logica">([\s\S]*?)<\/script>/)[1];
const G=new Function(src+';return {TIPOS,IDS,ALDEIAS,novoJogo,recrutar,terminarMes,batalha,atacar,salarios,soma}')();

let s=1; const rnd=()=>(s=s*16807%2147483647)/2147483647;
const so=(t,n)=>({arqueiro:0,lanceiro:0,espadachim:0,[t]:n});
const taxa=(a,b,n=2000)=>{let v=0; for(let i=0;i<n;i++) v+=G.batalha(a,b,rnd).vitoria; return v/n;};

// equilíbrio: exércitos do mesmo preço (~1600) não têm vencedor certo
const q=(t,ouro)=>Math.round(ouro/G.TIPOS[t].preco);
const exercitos={...Object.fromEntries(G.IDS.map(t=>[t,so(t,q(t,1600))])),
  misto:Object.fromEntries(G.IDS.map(t=>[t,q(t,1600/3)]))};
for(const [na,a] of Object.entries(exercitos)) for(const [nb,b] of Object.entries(exercitos)) if(na<nb){
  const p=taxa(a,b); console.log(na,'vs',nb,(p*100).toFixed(0)+'%');
  assert(p>0.3 && p<0.7, na+' vs '+nb+' desequilibrado');
}
// pequenos (o início do jogo)
console.log('inicio vs aldeia 1', taxa(G.novoJogo().exercito,{arqueiro:0,lanceiro:2,espadachim:0}));

// regras
const j=G.novoJogo();
assert(G.recrutar(j,'arqueiro')); assert.strictEqual(j.dinheiro,120-G.TIPOS.arqueiro.preco);
j.dinheiro=0; assert(!G.recrutar(j,'arqueiro'));
j.exercito=so('espadachim',10); const d=G.terminarMes(j);
assert(d.length>0 && j.dinheiro>=0 && j.mes===2);
const k=G.novoJogo(), antes=G.soma(k.exercito);
assert(G.atacar(k,0,so('arqueiro',5),rnd)===null, 'não envia mais do que tem');
const r=G.atacar(k,0,{...k.exercito},rnd);
assert(r && G.soma(k.exercito)<=antes && G.atacar(k,1,{...k.exercito},rnd)===null, 'um ataque por mês');
console.log('OK');
