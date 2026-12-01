(function(root){
  const niveis = {
    alto: {nome:'Alto', penalidade:30, descricao:'Histórico significativo de alagamentos.'},
    moderado: {nome:'Moderado', penalidade:10, descricao:'Registros históricos recorrentes.'},
    baixo: {nome:'Baixo', penalidade:0, descricao:'Registros históricos menos recorrentes.'},
    sem: {nome:'Sem registro', penalidade:0, descricao:'Não há registro disponível; isso não garante que o trecho esteja livre de alagamentos.'}
  };
  const pontos = [
    {id:'E1',bairro:'Bairro A',nivel:'sem',x:100,y:180},
    {id:'E2',bairro:'Bairro B',nivel:'alto',x:320,y:65},
    {id:'E3',bairro:'Bairro C',nivel:'baixo',x:320,y:295},
    {id:'E4',bairro:'Bairro D',nivel:'sem',x:540,y:180}
  ];
  const trechos = [
    {id:'T1',de:'E1',para:'E2',tempo:10,nivel:'alto'},
    {id:'T2',de:'E2',para:'E4',tempo:12,nivel:'moderado'},
    {id:'T3',de:'E1',para:'E3',tempo:15,nivel:'baixo'},
    {id:'T4',de:'E3',para:'E4',tempo:10,nivel:'sem'},
    {id:'T5',de:'E2',para:'E3',tempo:8,nivel:'moderado'}
  ];
  const textos = {aviso:'Dados históricos ilustrativos, cadastrados pela equipe. Não representam as condições atuais das vias, não são previsão meteorológica nem alerta oficial.',orientacao:'Em situação de risco, não atravesse áreas alagadas e siga as orientações das autoridades. Defesa Civil: 199 · Bombeiros: 193.'};
  const mapa = {niveis,pontos,trechos,textos};
  root.Mapa = mapa;
  if(typeof module !== 'undefined') module.exports = mapa;
})(globalThis);
