// testes.js
// Testes automáticos da v0.1. Funcionam no navegador (tests.html) e no Node (node testes.js).
// Cada teste cita o critério de aceitação (CA) ou a regra (RN) da documentação.

function executarTestes(Regras, MAPA) {
  const resultados = [];

  function teste(nome, funcao) {
    try {
      funcao();
      resultados.push({ nome: nome, ok: true, detalhe: "" });
    } catch (erro) {
      resultados.push({ nome: nome, ok: false, detalhe: erro.message });
    }
  }

  function igual(recebido, esperado, descricao) {
    const a = JSON.stringify(recebido);
    const b = JSON.stringify(esperado);
    if (a !== b) {
      throw new Error((descricao || "Valores diferentes") + ": esperado " + b + ", recebido " + a);
    }
  }

  function verdadeiro(condicao, descricao) {
    if (!condicao) throw new Error(descricao || "Condição falsa");
  }

  function ids(trechos) {
    return trechos.map(function (t) { return t.id; });
  }

  teste("CA01: o mapa tem os quatro pontos E1, E2, E3 e E4", function () {
    igual(Object.keys(MAPA.pontos), ["E1", "E2", "E3", "E4"]);
  });

  teste("CA02: de E1 para E4 recomenda E1 → E3 → E4 com custo 25", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, []);
    verdadeiro(r.ok, "esperava rota");
    igual(r.recomendada.pontos, ["E1", "E3", "E4"]);
    igual(r.recomendada.custo, 25, "custo");
    igual(r.rotas.length, 4, "quantidade de rotas disponíveis");
  });

  teste("CA03: a rota evitada E1 → E2 → E4 mostra T1 alto e T2 moderado (custo 62)", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, []);
    verdadeiro(r.evitada !== null, "esperava rota evitada");
    igual(r.evitada.pontos, ["E1", "E2", "E4"]);
    igual(r.evitada.tempo, 22, "tempo");
    igual(r.evitada.custo, 62, "custo");
    igual(r.evitada.atencao.map(function (t) { return [t.id, t.nivel]; }), [["T1", "alto"], ["T2", "moderado"]]);
  });

  teste("CA04: a rota E1 → E3 → E4 tem 25 minutos e mostra o nível de cada trecho", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, []);
    igual(r.recomendada.tempo, 25, "tempo");
    igual(r.recomendada.trechos.map(function (t) { return [t.id, t.nivel]; }), [["T3", "baixo"], ["T4", "sem registro"]]);
  });

  teste("CA05: bloqueando T3, recomenda E1 → E2 → E4 e mostra seus pontos de atenção", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, ["T3"]);
    verdadeiro(r.ok, "esperava rota");
    igual(r.recomendada.pontos, ["E1", "E2", "E4"]);
    igual(r.recomendada.custo, 62, "custo");
    igual(ids(r.recomendada.atencao), ["T1", "T2"]);
    verdadeiro(r.rotas.every(function (rota) { return ids(rota.trechos).indexOf("T3") === -1; }), "nenhuma rota pode usar T3");
  });

  teste("CA06: origem inexistente informa que o ponto não está cadastrado", function () {
    const v = Regras.validarPontos("E9", "E4", MAPA);
    verdadeiro(!v.ok, "esperava entrada inválida");
    verdadeiro(v.mensagem.indexOf("não está cadastrado") !== -1, "mensagem: " + v.mensagem);
    const nomeDeObjeto = Regras.validarPontos("constructor", "E4", MAPA);
    verdadeiro(!nomeDeObjeto.ok, "nomes internos do JavaScript não podem valer como ponto");
  });

  teste("CA07: mesma origem e destino pede pontos diferentes", function () {
    const v = Regras.validarPontos("E2", "E2", MAPA);
    verdadeiro(!v.ok, "esperava entrada inválida");
    verdadeiro(v.mensagem.indexOf("diferentes") !== -1, "mensagem: " + v.mensagem);
  });

  teste("CA08: sem caminho cadastrado informa a condição e não mostra rota (RN09)", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, ["T1", "T3"]);
    verdadeiro(!r.ok, "esperava ausência de rota");
    igual(r.tipo, "sem-rota");
    igual(r.rotas.length, 0, "não pode inventar rota");
    verdadeiro(r.mensagem.indexOf("Não existe rota cadastrada") !== -1, "mensagem: " + r.mensagem);
  });

  teste("CA09: o aviso diz que os dados são históricos e não são previsão nem alerta oficial", function () {
    const aviso = MAPA.textos.aviso;
    verdadeiro(aviso.indexOf("não realiza previsão do tempo") !== -1, "falta: previsão do tempo");
    verdadeiro(aviso.indexOf("alertas oficiais") !== -1, "falta: alertas oficiais");
    verdadeiro(aviso.indexOf("registros históricos") !== -1, "falta: registros históricos");
    verdadeiro(aviso.indexOf("agora") !== -1, "falta: condição atual");
  });

  teste("CA10: trecho sem registro não é tratado como seguro (RN12)", function () {
    const r = Regras.calcularRotas("E3", "E4", MAPA, []);
    const t4 = r.recomendada.trechos[0];
    igual(t4.id, "T4");
    igual(t4.nivel, "sem registro");
    verdadeiro(MAPA.niveis["sem registro"].descricao.indexOf("não garante") !== -1, "descrição precisa avisar que não é garantia");
  });

  teste("RN04: custo de cada trecho = tempo + penalidade", function () {
    const esperado = { T1: 40, T2: 22, T3: 15, T4: 10, T5: 18 };
    Object.keys(esperado).forEach(function (id) {
      igual(Regras.calcularCustoTrecho(MAPA.trechos[id], MAPA).custo, esperado[id], "custo de " + id);
    });
  });

  teste("RN07: as rotas saem em ordem de custo (25, 55, 62, 68)", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, []);
    igual(r.rotas.map(function (x) { return x.custo; }), [25, 55, 62, 68]);
  });

  teste("RN07: em empate de custo vale a rota de menor tempo", function () {
    const mapaDeTeste = {
      pontos: { A: {}, B: {}, C: {}, D: {} },
      trechos: {
        X1: { de: "A", para: "B", tempo: 10, historico: "moderado" },
        X2: { de: "B", para: "D", tempo: 10, historico: "sem registro" },
        X3: { de: "A", para: "C", tempo: 15, historico: "baixo" },
        X4: { de: "C", para: "D", tempo: 15, historico: "sem registro" }
      },
      penalidades: MAPA.penalidades
    };
    const r = Regras.calcularRotas("A", "D", mapaDeTeste, []);
    igual(r.rotas.map(function (x) { return x.custo; }), [30, 30], "as duas rotas devem empatar em 30");
    igual(r.recomendada.pontos, ["A", "B", "D"]);
    igual(r.recomendada.tempo, 20, "tempo da rota escolhida");
  });

  teste("Os trechos valem nos dois sentidos (E4 → E1)", function () {
    const r = Regras.calcularRotas("E4", "E1", MAPA, []);
    igual(r.recomendada.pontos, ["E4", "E3", "E1"]);
    igual(r.recomendada.custo, 25, "custo");
  });

  teste("Quando só existe uma rota, informa que não há alternativa (RF08)", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, ["T3", "T2"]);
    verdadeiro(r.ok, "esperava uma rota");
    igual(r.rotas.length, 1, "quantidade de rotas");
    igual(r.temAlternativa, false, "temAlternativa");
    igual(r.recomendada.pontos, ["E1", "E2", "E3", "E4"]);
  });

  teste("A simulação de bloqueio não altera o mapa original (RN06)", function () {
    const antes = JSON.stringify(MAPA);
    Regras.calcularRotas("E1", "E4", MAPA, ["T1", "T3"]);
    Regras.calcularRotas("E1", "E4", MAPA, ["T3"]);
    igual(JSON.stringify(MAPA), antes, "o mapa mudou");
  });

  teste("Bloqueios que não existem no mapa são ignorados", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, ["T99", "constructor"]);
    verdadeiro(r.ok, "esperava rota");
    igual(r.bloqueados, [], "bloqueados válidos");
    igual(r.recomendada.custo, 25, "custo");
  });

  teste("RN12: trecho sem classificação válida vira \"sem registro\", com penalidade 0", function () {
    const c = Regras.calcularCustoTrecho({ de: "A", para: "B", tempo: 7 }, MAPA);
    igual(c.nivel, "sem registro");
    igual(c.custo, 7, "custo");
    const d = Regras.calcularCustoTrecho({ de: "A", para: "B", tempo: 7, historico: "extremo" }, MAPA);
    igual(d.nivel, "sem registro", "nível desconhecido");
  });

  // ---- v0.2: opção "evitar trechos com histórico moderado ou alto" (RF15, RN17 a RN19) ----
  const OPCAO = { evitarAtencao: true };

  teste("CA11: com a opção, E1 → E4 segue E1 → E3 → E4 (custo 25) e lista os trechos evitados", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, [], OPCAO);
    verdadeiro(r.ok && r.evitando, "esperava rota com a opção ativa");
    igual(r.recomendada.pontos, ["E1", "E3", "E4"]);
    igual(r.recomendada.custo, 25, "custo");
    igual(r.trechosEvitados, ["T1", "T2", "T5"]);
    verdadeiro(!r.opcaoSemRota, "não deveria cair no aviso");
    verdadeiro(r.recomendada.atencao.every(function (t) { return t.nivel === "baixo"; }), "só trecho de nível baixo");
  });

  teste("CA12: com a opção, E2 → E4 não tem rota sem moderado/alto: avisa e mostra a rota da v0.1 (RN18)", function () {
    const r = Regras.calcularRotas("E2", "E4", MAPA, [], OPCAO);
    verdadeiro(r.ok, "esperava a rota da v0.1");
    igual(r.opcaoSemRota, true, "opcaoSemRota");
    verdadeiro(r.mensagemOpcao.indexOf("Não existe rota que evite") !== -1, "mensagem: " + r.mensagemOpcao);
    igual(r.recomendada.pontos, ["E2", "E4"]);
    igual(r.recomendada.tempo, 12, "tempo");
    igual(r.recomendada.custo, 22, "custo");
  });

  teste("CA13: com a opção desmarcada o resultado é exatamente o da v0.1 (RN19)", function () {
    const pares = [["E1", "E4"], ["E2", "E4"], ["E3", "E1"], ["E4", "E2"]];
    [[], ["T3"], ["T1", "T3"]].forEach(function (bloqueios) {
      pares.forEach(function (p) {
        const v01 = Regras.calcularRotas(p[0], p[1], MAPA, bloqueios);
        const desmarcada = Regras.calcularRotas(p[0], p[1], MAPA, bloqueios, { evitarAtencao: false });
        igual(desmarcada, v01, p.join("→") + " com bloqueios " + bloqueios.join(","));
        verdadeiro(!desmarcada.evitando, "não pode marcar a opção como ativa");
      });
    });
  });

  teste("CA14: com T3 bloqueado e a opção, E1 → E4 avisa e mostra E1 → E2 → E4 (custo 62)", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, ["T3"], OPCAO);
    verdadeiro(r.ok && r.opcaoSemRota, "esperava o aviso de que não há rota sem moderado/alto");
    igual(r.recomendada.pontos, ["E1", "E2", "E4"]);
    igual(r.recomendada.custo, 62, "custo");
    igual(r.bloqueados, ["T3"], "bloqueios da simulação");
  });

  teste("RN17: a opção troca a rota quando existe alternativa sem moderado/alto (mapa de teste)", function () {
    const mapaDeTeste = {
      pontos: { A: {}, B: {}, C: {}, D: {} },
      trechos: {
        X1: { de: "A", para: "B", tempo: 10, historico: "moderado" },
        X2: { de: "B", para: "D", tempo: 10, historico: "sem registro" },
        X3: { de: "A", para: "C", tempo: 30, historico: "baixo" },
        X4: { de: "C", para: "D", tempo: 30, historico: "sem registro" }
      },
      penalidades: MAPA.penalidades
    };
    const sem = Regras.calcularRotas("A", "D", mapaDeTeste, []);
    igual(sem.recomendada.pontos, ["A", "B", "D"], "sem a opção");
    igual(sem.recomendada.custo, 30, "custo sem a opção");
    const com = Regras.calcularRotas("A", "D", mapaDeTeste, [], OPCAO);
    igual(com.recomendada.pontos, ["A", "C", "D"], "com a opção");
    igual(com.recomendada.custo, 60, "custo com a opção");
    igual(com.trechosEvitados, ["X1"]);
    verdadeiro(com.semOpcao !== null, "deve mostrar a rota sem a opção");
    igual(com.semOpcao.pontos, ["A", "B", "D"], "rota sem a opção");
  });

  teste("RN17: trechos baixo e sem registro não são evitados; trecho sem classificação válida também não", function () {
    igual(Regras.trechosParaEvitar(MAPA), ["T1", "T2", "T5"]);
    const m = {
      pontos: {},
      trechos: {
        Z1: { de: "A", para: "B", tempo: 5 },
        Z2: { de: "A", para: "B", tempo: 5, historico: "extremo" }
      },
      penalidades: MAPA.penalidades
    };
    igual(Regras.trechosParaEvitar(m), [], "trecho sem classificação não é evitado");
  });

  teste("A opção não altera o mapa original", function () {
    const antes = JSON.stringify(MAPA);
    Regras.calcularRotas("E1", "E4", MAPA, ["T3"], OPCAO);
    Regras.calcularRotas("E2", "E4", MAPA, [], OPCAO);
    igual(JSON.stringify(MAPA), antes, "o mapa mudou");
  });

  teste("Com a opção, entrada inválida continua sendo recusada (RN01, RN02)", function () {
    const r = Regras.calcularRotas("E2", "E2", MAPA, [], OPCAO);
    verdadeiro(!r.ok && r.tipo === "entrada-invalida", "esperava entrada inválida");
  });

  teste("Com a opção, sem caminho cadastrado continua informando que não há rota (RN09)", function () {
    const r = Regras.calcularRotas("E1", "E4", MAPA, ["T1", "T3"], OPCAO);
    verdadeiro(!r.ok && r.tipo === "sem-rota", "esperava sem rota");
    igual(r.rotas.length, 0, "não pode inventar rota");
  });

  teste("Todos os pontos têm posição para o desenho do mapa visual", function () {
    Object.keys(MAPA.pontos).forEach(function (id) {
      const p = MAPA.pontos[id];
      verdadeiro(typeof p.x === "number" && typeof p.y === "number" && p.x >= 0 && p.x <= 600 && p.y >= 0 && p.y <= 320,
        "o ponto " + id + " precisa de x e y dentro de 600 x 320");
    });
  });

  return resultados;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = executarTestes;

  if (require.main === module) {
    const mapa = require("./mapa.js");
    const regras = require("./regras.js");
    const resultados = executarTestes(regras, mapa);
    let falhas = 0;
    resultados.forEach(function (r) {
      if (!r.ok) falhas += 1;
      console.log((r.ok ? "OK    " : "FALHOU") + "  " + r.nome + (r.ok ? "" : "\n        " + r.detalhe));
    });
    console.log("\n" + (resultados.length - falhas) + " de " + resultados.length + " testes aprovados.");
    process.exit(falhas ? 1 : 0);
  }
}
