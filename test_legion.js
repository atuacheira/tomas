// node test_legion.js
const assert=require('assert'), fs=require('fs');
const src=fs.readFileSync(__dirname+'/legion-2.0.html','utf8').match(/<script id="logica">([\s\S]*?)<\/script>/)[1];
const G=new Function(src+';return {TIPOS,IDS,ALDEIAS,MISSOES,EVENTOS,EDIFICIOS,TATICAS,novoJogo,recrutar,construir,terminarMes,batalha,atacar,resolver,alvoDe,cumprirMissoes,preco,custoObra,salarios,soma,perdeu,ganhou}')();
let s=1; const rnd=()=>(s=s*16807%2147483647)/2147483647;
const so=(t,n)=>({arqueiro:0,lanceiro:0,espadachim:0,[t]:n});

// equilíbrio: exércitos do mesmo preço não têm vencedor certo
const q=(t,ouro)=>Math.round(ouro/G.TIPOS[t].preco);
const E={...Object.fromEntries(G.IDS.map(t=>[t,so(t,q(t,1600))])), misto:Object.fromEntries(G.IDS.map(t=>[t,q(t,1600/3)]))};
for(const [na,a] of Object.entries(E)) for(const [nb,b] of Object.entries(E)) if(na<nb){
  let v=0; for(let i=0;i<1000;i++) v+=G.batalha(a,b,{rnd}).vitoria;
  assert(v>300 && v<700, na+' vs '+nb+' desequilibrado '+v);
}

// regras
const j=G.novoJogo();
assert(G.recrutar(j,'arqueiro')); j.dinheiro=0; assert(!G.recrutar(j,'arqueiro') && !G.construir(j,'forja'));
j.dinheiro=999; const p=G.preco(j,'lanceiro'); assert(G.construir(j,'quartel') && G.preco(j,'lanceiro')<p);
j.dinheiro=0; j.exercito=so('espadachim',10); assert(G.terminarMes(j,rnd).length>0 && j.dinheiro>=0);
const k=G.novoJogo();
assert(G.atacar(k,0,so('arqueiro',5),'linha',rnd)===null,'não envia mais do que tem');
assert(G.atacar(k,0,{...k.exercito},'linha',rnd) && G.atacar(k,1,{...k.exercito},'linha',rnd)===null,'um ataque por mês');
// todos os eventos e opções correm sem estragar o estado
for(const [id,ev] of Object.entries(G.EVENTOS)) ev.opcoes.forEach((_,n)=>{
  const e=G.novoJogo(); e.dinheiro=999; e.conquistadas=[0,1]; e.evento=id;
  assert(typeof G.resolver(e,n,rnd)==='string' && e.evento===null && e.dinheiro>=0 && G.IDS.every(t=>e.exercito[t]>=0));
});

// campanha: um jogador simples e cauteloso
function hipotese(j,i,env){
  const d=G.alvoDe(j,i).defesa, forca=(i==='b'?0.9:1+i*0.035)*(1+0.1*(j.campanha-1));
  let v=0; for(let k=0;k<30;k++) v+=G.batalha(env,{arqueiro:d[0],lanceiro:d[1],espadachim:d[2]},{jogo:j,forca}).vitoria;
  return v/30;
}
function jogar(campanha){
  const j=G.novoJogo(campanha); let n=0;
  while(j.mes<150 && !G.ganhou(j) && !G.perdeu(j)){
    if(j.evento) G.resolver(j,0)??G.resolver(j,1);
    for(const e of ['mercado','forja','armaria','quartel']) if(j.dinheiro>G.custoObra(j,e)+80) G.construir(j,e);
    while(G.soma(j.exercito)<60 && G.recrutar(j,G.IDS[n%3])) n++;
    const i=G.ALDEIAS.findIndex((_,i)=>!j.conquistadas.includes(i));
    if(G.soma(j.exercito)){
      if(hipotese(j,i,j.exercito)>=0.75) G.atacar(j,i,{...j.exercito});
      else if(hipotese(j,'b',j.exercito)>=0.85) G.atacar(j,'b',{...j.exercito});
    }
    G.cumprirMissoes(j); G.terminarMes(j);
  }
  return j;
}
for(const c of [1,2,3]){
  const m=Array.from({length:40},()=>jogar(c)), v=m.filter(G.ganhou);
  const meses=v.map(j=>j.mes).sort((a,b)=>a-b);
  console.log(`campanha ${c}: ganhou ${v.length}/40, mediana ${meses[meses.length>>1]} meses`);
  if(c===1) assert(v.length>30,'campanha 1 demasiado difícil');
}
console.log('OK');
