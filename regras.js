(function(root){
  const M = root.Mapa || require('./mapa.js');
  function nivelDoTrecho(t){return M.niveis[t.nivel] || M.niveis.sem;}
  function calcularCustoTrecho(t){return t.tempo + nivelDoTrecho(t).penalidade;}
  function validarPontos(origem,destino,mapa=M){
    if(!mapa.pontos.some(p=>p.id===origem)) return 'O ponto de origem não está cadastrado. Escolha outro ponto.';
    if(!mapa.pontos.some(p=>p.id===destino)) return 'O ponto de destino não está cadastrado. Escolha outro ponto.';
    if(origem===destino) return 'Origem e destino precisam ser diferentes. Escolha outro ponto.';
    return '';
  }
  function listarCaminhos(origem,destino,trechos){
    const caminhos=[];
    function visitar(atual,pontos,usados){
      if(atual===destino){caminhos.push({pontos,trechos:usados});return;}
      trechos.forEach(t=>{
        const proximo=t.de===atual?t.para:t.para===atual?t.de:null;
        if(proximo && !pontos.includes(proximo)) visitar(proximo,[...pontos,proximo],[...usados,t]);
      });
    }
    visitar(origem,[origem],[]);
    return caminhos;
  }
  function avaliarCaminho(c){
    const tempo=c.trechos.reduce((a,t)=>a+t.tempo,0);
    const custo=c.trechos.reduce((a,t)=>a+calcularCustoTrecho(t),0);
    return {...c,tempo,custo,penalidade:custo-tempo};
  }
  const problematico=t=>t.nivel==='alto'||t.nivel==='moderado';
  function calcularRotas(origem,destino,bloqueados=[],evitar=false,mapa=M){
    const erro=validarPontos(origem,destino,mapa);
    if(erro)return {erro,rotas:[],recomendada:null};
    const disponiveis=mapa.trechos.filter(t=>!bloqueados.includes(t.id));
    const rotas=listarCaminhos(origem,destino,disponiveis).map(avaliarCaminho)
      .sort((a,b)=>a.custo-b.custo||a.tempo-b.tempo||a.pontos.join().localeCompare(b.pontos.join()));
    const permitidas=rotas.filter(r=>!r.trechos.some(problematico));
    const fallback=evitar&&rotas.length>0&&!permitidas.length;
    const recomendada=(evitar&&!fallback?permitidas:rotas)[0]||null;
    const maisRapida=[...rotas].sort((a,b)=>a.tempo-b.tempo||a.custo-b.custo)[0]||null;
    return {rotas,recomendada,maisRapida,fallback,evitados:evitar?disponiveis.filter(problematico).map(t=>t.id):[],alternativas:rotas.filter(r=>r!==recomendada)};
  }
  const regras={nivelDoTrecho,calcularCustoTrecho,validarPontos,listarCaminhos,avaliarCaminho,calcularRotas};
  root.Regras=regras;
  if(typeof module!=='undefined')module.exports=regras;
})(globalThis);
