// node test_legion5.js
const assert=require('assert'), fs=require('fs');
const src=fs.readFileSync(__dirname+'/legion-5.0.html','utf8').match(/<script id="logica">([\s\S]*?)<\/script>/)[1];
const G=new Function(src+';return {ESTILOS,formacao,limitar,TIPOS,IDS,ALDEIAS,EVENTOS,RELIQUIAS,TATICAS,ORDENS,zero,novoJogo,recrutar,construir,terminarMes,batalha,criarBatalha,iniciarAtaque,fecharAtaque,escolherReliquia,resolver,alvoDe,forcaDe,cumprirMissoes,preco,custoObra,salarios,soma,perdeu,ganhou}')();
let s=1; const rnd=()=>(s=s*16807%2147483647)/2147483647;
const so=(t,n)=>({...G.zero(),[t]:n});
const taxa=(a,b,o={},n=600)=>{let v=0; for(let i=0;i<n;i++) v+=G.batalha(a,b,{rnd,...o}).vitoria; return v/n;};

// equilíbrio: exércitos do mesmo preço não têm vencedor certo
const q=(t,ouro)=>Math.round(ouro/G.TIPOS[t].preco);
const base=['arqueiro','lanceiro','espadachim','cavaleiro'];
const E={...Object.fromEntries(base.map(t=>[t,so(t,q(t,1600))])), misto:{...G.zero(),...Object.fromEntries(base.map(t=>[t,q(t,400)]))}};
const nomes=Object.keys(E);
for(let x=0;x<nomes.length;x++) for(let y=x+1;y<nomes.length;y++){
  const p=(taxa(E[nomes[x]],E[nomes[y]])+1-taxa(E[nomes[y]],E[nomes[x]]))/2;
  console.log(nomes[x].padEnd(10),'vs',nomes[y].padEnd(10),Math.round(p*100)+'%');
  assert(p>0.15 && p<0.85, nomes[x]+' vs '+nomes[y]+' desequilibrado');
}
// táticas: nenhuma é sempre a melhor
const media={};
for(const t of Object.keys(G.TATICAS)){
  media[t]=nomes.reduce((n,a)=>n+taxa(E.misto,E[a],{tatica:t},400),0)/nomes.length;
}
console.log('táticas (exército misto):',Object.entries(media).map(([k,v])=>k+' '+Math.round(v*100)+'%').join(', '));

// formação 7x7
{
  const ex={...G.zero(),arqueiro:20,lanceiro:20,espadachim:20,cavaleiro:6};
  assert(G.soma(G.limitar(ex))===49);
  const f=G.formacao(G.limitar(ex));
  assert(f.length===49 && new Set(f.map(p=>p.col+','+p.lin)).size===49);
  const meu=G.formacao(so('arqueiro',2),[{tipo:'arqueiro',col:0,lin:0},{tipo:'arqueiro',col:0,lin:0},{tipo:'arqueiro',col:9,lin:0}]);
  assert(meu.length===2 && meu[0].col===0 && meu[0].lin===0 && meu[1].col===6,'lugares inválidos são ignorados');
  const g=G.novoJogo(); g.exercito=ex;
  assert(G.iniciarAtaque(g,0,ex,'linha',rnd)===null,'máximo 49 em batalha');
  // organizar conta: atiradores atrás ganham mais do que atiradores à frente
  const meus={...G.zero(),arqueiro:10,lanceiro:10};
  const bloco=(cA,cL)=>[0,1,2,3,4].flatMap(l=>[0,1].flatMap(k=>[{tipo:'arqueiro',col:cA+k,lin:l},{tipo:'lanceiro',col:cL+k,lin:l}]));
  const ini={...G.zero(),espadachim:9,arqueiro:6};
  const bem=taxa(meus,ini,{posicoes:bloco(4,0)},1500), mal=taxa(meus,ini,{posicoes:bloco(0,4)},1500);
  console.log('atiradores atrás',Math.round(bem*100)+'%, à frente',Math.round(mal*100)+'%');
  assert(bem>mal+0.1,'a formação tem de contar');
}

// formações dos chefes: válidas, completas e diferentes entre si
{
  const ex={...G.zero(),arqueiro:12,lanceiro:12,espadachim:12,cavaleiro:6};
  const vistas=new Set();
  for(const e of Object.keys(G.ESTILOS)){
    const f=G.formacao(ex,[],e);
    assert(f.length===42 && new Set(f.map(p=>p.col+','+p.lin)).size===42,e);
    vistas.add(JSON.stringify(f.map(p=>p.tipo+p.col+p.lin).sort()));
  }
  assert(vistas.size===8,'formações repetidas');
  assert(G.ALDEIAS.every(a=>G.ESTILOS[a.estilo]));
}
// ordens por grupo: nenhuma resolve tudo, e nenhuma estraga a batalha
{
  const meus={...G.zero(),arqueiro:10,lanceiro:10,espadachim:10,cavaleiro:6};
  const com=(grupos,largar)=>{let v=0; for(let i=0;i<600;i++){ const B=G.criarBatalha(meus,meus,{rnd});
    for(const [g,x] of Object.entries(grupos)) B.ordenar(g,x);
    while(!B.acabou()){ if(B.r===largar) B.ordenar('cavalaria','avancar'); B.passo(); } v+=B.resultado().vitoria; } return Math.round(v/6);};
  const r={nada:com({}), segurar:com({infantaria:'segurar'}), esperar3:com({cavalaria:'esperar'},3), esperarSempre:com({cavalaria:'esperar'}), alvoArqueiros:com({atiradores:'atiradores'}), alvoFrente:com({atiradores:'frente'})};
  console.log('ordens (% de vitória):',JSON.stringify(r));
  for(const [k,v] of Object.entries(r)) assert(v<85,'ordem forte demais: '+k);
}

// foco, nomes e herói
{
  const ex={...G.zero(),arqueiro:15,lanceiro:15};
  const B=G.criarBatalha(ex,ex,{rnd});
  assert([...B.a,...B.b].every(u=>u.nome));
  B.foco=B.b[B.b.length-1].id;
  while(!B.acabou()) B.passo();
  const mortos=[...B.a,...B.b].filter(u=>u.vida<=0).length, abates=[...B.a,...B.b].reduce((n,u)=>n+u.abates,0);
  assert(abates===mortos,'cada morto conta um abate');
  const h=B.resultado().heroi; assert(h && h.abates===Math.max(...B.a.map(u=>u.abates)));
}

// regras
const comTropas=()=>{ const j=G.novoJogo(); Object.assign(j.exercito,{arqueiro:1,lanceiro:1,espadachim:1}); return j; };
assert(G.soma(G.novoJogo().exercito)===0 && G.novoJogo().dinheiro===220 && !G.perdeu(G.novoJogo()),'começa sem soldados');
const j=G.novoJogo();
assert(!G.recrutar(j,'cavaleiro') && !G.recrutar(j,'balista'),'unidades fechadas no início');
assert(G.recrutar(j,'arqueiro')); j.dinheiro=0; assert(!G.recrutar(j,'arqueiro') && !G.construir(j,'forja'));
j.exercito=so('espadachim',10); assert(G.terminarMes(j,rnd).length>0 && j.dinheiro>=0);
const k=comTropas();
assert(G.iniciarAtaque(k,0,so('arqueiro',5),'linha',rnd)===null,'não envia mais do que tem');
const B=G.iniciarAtaque(k,0,{...k.exercito},'linha',rnd);
assert(B && G.iniciarAtaque(k,1,{...k.exercito},'linha',rnd)===null,'um ataque por mês');
B.passo('corneta'); assert(B.cargas===0); B.passo('escudos'); assert(B.ativa.escudos===0,'sem cargas não há ordem');
while(!B.acabou()) B.passo(); G.fecharAtaque(k,B,rnd); assert(k.emBatalha===null);
if(k.conquistadas.length){ assert(k.escolha.length===3 && !G.escolherReliquia(k,'xx') && G.escolherReliquia(k,k.escolha[0]) && k.reliquias.length===1); }
const f=comTropas(), F=G.iniciarAtaque(f,7,{...f.exercito},'linha',rnd); F.passo(); F.retirar();
assert(F.acabou() && G.fecharAtaque(f,F,rnd).fuga && f.conquistadas.length===0);
assert(f.perdidos===3-G.soma(f.exercito),'conta os soldados perdidos');
for(const [id,ev] of Object.entries(G.EVENTOS)) ev.opcoes.forEach((_,n)=>{
  const e=G.novoJogo(); e.dinheiro=999; e.conquistadas=[0,1]; e.evento=id;
  assert(typeof G.resolver(e,n,rnd)==='string' && e.evento===null && e.dinheiro>=0 && G.IDS.every(t=>e.exercito[t]>=0),id);
});

// campanha: um jogador simples e cauteloso, sem usar ordens
function hipotese(j,i,env){
  const a=G.alvoDe(j,i); let v=0;
  for(let n=0;n<24;n++) v+=G.batalha(env,a.defesa,{rnd,jogo:j,forca:G.forcaDe(j,i),terreno:a.terreno}).vitoria;
  return v/24;
}
function jogar(campanha){
  const j=G.novoJogo(campanha); let n=0;
  while(j.mes<150 && !G.ganhou(j) && !G.perdeu(j)){
    if(j.evento) G.resolver(j,0,rnd)??G.resolver(j,1,rnd);
    for(const e of ['mercado','forja','armaria','quartel']) if(j.dinheiro>G.custoObra(j,e)+80) G.construir(j,e);
    let falhas=0; while(G.soma(j.exercito)<49 && falhas<G.IDS.length){ if(G.recrutar(j,G.IDS[n++%G.IDS.length])) falhas=0; else falhas++; }
    const i=G.ALDEIAS.findIndex((_,i)=>!j.conquistadas.includes(i));
    const alvo=G.soma(j.exercito) && (hipotese(j,i,j.exercito)>=0.75 ? i : hipotese(j,'b',j.exercito)>=0.85 ? 'b' : null);
    if(alvo!==null && alvo!==0 || alvo===0){
      const B=G.iniciarAtaque(j,alvo,{...j.exercito},'linha',rnd);
      if(B){ while(!B.acabou()) B.passo(); G.fecharAtaque(j,B,rnd); if(j.escolha) G.escolherReliquia(j,j.escolha[0]); }
    }
    G.cumprirMissoes(j); G.terminarMes(j,rnd);
  }
  return j;
}
for(const c of [1,2,3]){
  const m=Array.from({length:30},()=>jogar(c)), v=m.filter(G.ganhou);
  const meses=v.map(j=>j.mes).sort((a,b)=>a-b);
  console.log(`campanha ${c}: ganhou ${v.length}/30, mediana ${meses[meses.length>>1]} meses`);
  if(c===1) assert(v.length>22,'campanha 1 demasiado difícil');
}
new Function([...fs.readFileSync(__dirname+'/legion-5.0.html','utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n')); // os dois scripts compilam juntos
console.log('OK');
