(function(){
 const M=globalThis.Mapa||require('./mapa.js');
 const R=globalThis.Regras||require('./regras.js');
 const tests=[];
 const check=(nome,fn)=>{try{if(!fn())throw Error('Resultado diferente do esperado');tests.push({nome,ok:true});}catch(e){tests.push({nome,ok:false,erro:e.message});}};
 const calc=(a='E1',b='E4',bl=[],ev=false)=>R.calcularRotas(a,b,bl,ev);
 const path=(r,s)=>r&&r.pontos.join('-')===s;
 check('CA01 — quatro pontos E1 a E4',()=>M.pontos.map(p=>p.id).join(',')==='E1,E2,E3,E4');
 check('CA02 — E1 → E4 recomendado, custo 25',()=>path(calc().recomendada,'E1-E3-E4')&&calc().recomendada.custo===25);
 check('CA03 — rota mais rápida T1 alto e T2 moderado, custo 62',()=>{const r=calc().maisRapida;return path(r,'E1-E2-E4')&&r.tempo===22&&r.custo===62&&r.trechos.map(t=>t.nivel).join(',')==='alto,moderado';});
 check('CA04 — rota recomendada 25 min, T3 baixo e T4 sem registro',()=>{const r=calc().recomendada;return r.tempo===25&&r.trechos.map(t=>t.nivel).join(',')==='baixo,sem';});
 check('CA05 — T3 bloqueado: E1-E2-E4, custo 62',()=>{const r=calc('E1','E4',['T3']);return path(r.recomendada,'E1-E2-E4')&&r.recomendada.custo===62&&r.rotas.every(x=>!x.trechos.some(t=>t.id==='T3'));});
 check('CA06 — origem inexistente E9',()=>!!calc('E9').erro);
 check('CA07 — origem igual ao destino',()=>!!calc('E1','E1').erro);
 check('CA08 — T1 e T3 bloqueados, sem rota',()=>!calc('E1','E4',['T1','T3']).recomendada);
 check('CA08 — um único caminho, sem alternativa',()=>{const r=calc('E1','E4',['T1','T5']);return !!r.recomendada&&r.alternativas.length===0;});
 check('CA09 — aviso de condições atuais, previsão e alerta oficial',()=>['históricos','condições atuais','previsão','alerta oficial'].every(s=>M.textos.aviso.includes(s)));
 check('CA10 — T4 sem registro não garante ausência de alagamento',()=>{const n=R.nivelDoTrecho(M.trechos[3]);return n.nome==='Sem registro'&&n.descricao.includes('não garante');});
 check('CA11 — preferência E1-E3-E4, custo 25, evita T1 T2 T5',()=>{const r=calc('E1','E4',[],true);return path(r.recomendada,'E1-E3-E4')&&r.recomendada.custo===25&&r.evitados.join(',')==='T1,T2,T5'&&!r.fallback;});
 check('CA12 — preferência E2-E4: fallback, 12 min, custo 22',()=>{const r=calc('E2','E4',[],true);return r.fallback&&path(r.recomendada,'E2-E4')&&r.recomendada.tempo===12&&r.recomendada.custo===22;});
 check('CA13 — desmarcada, v0.1 para todos os pares e bloqueios',()=>M.pontos.every(a=>M.pontos.every(b=>a===b||Array.from({length:32},(_,i)=>M.trechos.filter((t,j)=>i&(1<<j)).map(t=>t.id)).every(bl=>JSON.stringify(calc(a.id,b.id,bl))===JSON.stringify(calc(a.id,b.id,bl,false))))));
 check('CA14 — preferência e T3 bloqueado: fallback, custo 62',()=>{const r=calc('E1','E4',['T3'],true);return r.fallback&&path(r.recomendada,'E1-E2-E4')&&r.recomendada.custo===62&&r.rotas.every(x=>!x.trechos.some(t=>t.id==='T3'));});
 check('RN04 — custos exatos T1 a T5',()=>M.trechos.map(R.calcularCustoTrecho).join(',')==='40,22,15,10,18');
 check('RN07 — empate no custo: menor tempo',()=>{const m={pontos:M.pontos,trechos:[{id:'a',de:'E1',para:'E4',tempo:20,nivel:'sem'},{id:'b',de:'E1',para:'E2',tempo:5,nivel:'moderado'},{id:'c',de:'E2',para:'E4',tempo:5,nivel:'sem'}]};return R.calcularRotas('E1','E4',[],false,m).recomendada.tempo===10;});
 check('RN17 — preferência troca a rota em mapa de teste',()=>{const m={pontos:M.pontos,trechos:[{id:'a',de:'E1',para:'E4',tempo:1,nivel:'moderado'},{id:'b',de:'E1',para:'E3',tempo:10,nivel:'baixo'},{id:'c',de:'E3',para:'E4',tempo:10,nivel:'desconhecido'}]};return path(R.calcularRotas('E1','E4',[],false,m).recomendada,'E1-E4')&&path(R.calcularRotas('E1','E4',[],true,m).recomendada,'E1-E3-E4');});
 check('RN18 — se nem fallback existir, não inventar rota',()=>!calc('E1','E4',['T1','T3'],true).recomendada);
 check('Trechos bidirecionais — E4 → E1, custo 25',()=>path(calc('E4','E1').recomendada,'E4-E3-E1')&&calc('E4','E1').recomendada.custo===25);
 if(typeof document!=='undefined'){
  const target=document.getElementById('test-list');target.innerHTML=tests.map(t=>'<li><strong class="'+(t.ok?'pass':'fail')+'">'+(t.ok?'PASSOU':'FALHOU')+'</strong> — '+t.nome+(t.erro?' · '+t.erro:'')+'</li>').join('');
  document.getElementById('summary').textContent=tests.filter(t=>t.ok).length+' de '+tests.length+' testes aprovados';
 }else{
  tests.forEach(t=>console.log((t.ok?'PASSOU':'FALHOU')+' — '+t.nome));
  console.log(tests.filter(t=>t.ok).length+'/'+tests.length);
  if(tests.some(t=>!t.ok))process.exitCode=1;
 }
})();
