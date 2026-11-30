// regras.js
// Lógica de cálculo da v0.1. Não guarda dados: recebe o mapa (mapa.js) como parâmetro,
// para que um trecho possa ser alterado sem mexer nesta lógica (RNF06).

(function (raiz, fabrica) {
  const exportado = fabrica();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportado;
  } else {
    raiz.Regras = exportado;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function tem(objeto, chave) {
    return Object.prototype.hasOwnProperty.call(objeto, chave);
  }

  // RN01 e RN02: origem e destino existem no mapa e são diferentes.
  function validarPontos(origem, destino, mapa) {
    if (!origem) {
      return { ok: false, mensagem: "Escolha o ponto de origem." };
    }
    if (!destino) {
      return { ok: false, mensagem: "Escolha o ponto de destino." };
    }
    if (!tem(mapa.pontos, origem)) {
      return {
        ok: false,
        mensagem: 'O ponto de origem "' + origem + '" não está cadastrado. Escolha um ponto da lista.'
      };
    }
    if (!tem(mapa.pontos, destino)) {
      return {
        ok: false,
        mensagem: 'O ponto de destino "' + destino + '" não está cadastrado. Escolha um ponto da lista.'
      };
    }
    if (origem === destino) {
      return { ok: false, mensagem: "Origem e destino precisam ser diferentes. Escolha outro ponto." };
    }
    return { ok: true };
  }

  // RN12: trecho sem classificação válida é tratado como "sem registro", nunca como seguro.
  function nivelDoTrecho(trecho, mapa) {
    return trecho && tem(mapa.penalidades, trecho.historico) ? trecho.historico : "sem registro";
  }

  // RN04: custo do trecho = tempo de referência + penalidade do nível.
  function calcularCustoTrecho(trecho, mapa) {
    const nivel = nivelDoTrecho(trecho, mapa);
    const penalidade = mapa.penalidades[nivel];
    return { nivel: nivel, tempo: trecho.tempo, penalidade: penalidade, custo: trecho.tempo + penalidade };
  }

  function normalizarBloqueados(bloqueados, mapa) {
    const lista = Array.isArray(bloqueados) ? bloqueados : [];
    return lista.filter(function (id, i) {
      return tem(mapa.trechos, id) && lista.indexOf(id) === i;
    });
  }

  // Lista todos os caminhos sem repetir ponto, em qualquer sentido, sem usar trechos bloqueados (RN06).
  function listarCaminhos(origem, destino, mapa, bloqueados) {
    const ids = Object.keys(mapa.trechos).filter(function (id) {
      return bloqueados.indexOf(id) === -1;
    });
    const resultado = [];

    function visitar(atual, pontos, trechos) {
      if (atual === destino) {
        resultado.push({ pontos: pontos.slice(), trechos: trechos.slice() });
        return;
      }
      ids.forEach(function (id) {
        const t = mapa.trechos[id];
        let proximo = null;
        if (t.de === atual) proximo = t.para;
        else if (t.para === atual) proximo = t.de;
        if (proximo !== null && pontos.indexOf(proximo) === -1) {
          pontos.push(proximo);
          trechos.push(id);
          visitar(proximo, pontos, trechos);
          pontos.pop();
          trechos.pop();
        }
      });
    }

    visitar(origem, [origem], []);
    return resultado;
  }

  function avaliarCaminho(caminho, mapa) {
    let tempo = 0;
    let penalidade = 0;
    const trechos = caminho.trechos.map(function (id, i) {
      const c = calcularCustoTrecho(mapa.trechos[id], mapa);
      tempo += c.tempo;
      penalidade += c.penalidade;
      return {
        id: id,
        de: caminho.pontos[i],
        para: caminho.pontos[i + 1],
        tempo: c.tempo,
        nivel: c.nivel,
        penalidade: c.penalidade
      };
    });
    return {
      pontos: caminho.pontos,
      trechos: trechos,
      tempo: tempo,
      penalidade: penalidade,
      custo: tempo + penalidade,
      // RF04: trechos com histórico cadastrado (baixo, moderado ou alto).
      atencao: trechos.filter(function (t) { return t.nivel !== "sem registro"; }),
      semRegistro: trechos.filter(function (t) { return t.nivel === "sem registro"; })
    };
  }

  function chaveDaRota(rota) {
    return rota.trechos.map(function (t) { return t.id; }).join(">");
  }

  // RN07: a rota recomendada é a de menor custo total; no empate, a de menor tempo.
  // "evitada" é a rota de menor tempo, quando ela não é a recomendada (a alternativa simulada).
  function calcularBase(origem, destino, mapa, bloqueados) {
    const validacao = validarPontos(origem, destino, mapa);
    if (!validacao.ok) {
      return { ok: false, tipo: "entrada-invalida", mensagem: validacao.mensagem, rotas: [] };
    }

    const bloqueadosValidos = normalizarBloqueados(bloqueados, mapa);
    const rotas = listarCaminhos(origem, destino, mapa, bloqueadosValidos)
      .map(function (c) { return avaliarCaminho(c, mapa); })
      .sort(function (a, b) {
        return a.custo - b.custo || a.tempo - b.tempo || a.trechos.length - b.trechos.length;
      });

    // RN09: sem caminho cadastrado, informa a condição e não inventa rota.
    if (rotas.length === 0) {
      return {
        ok: false,
        tipo: "sem-rota",
        mensagem:
          "Não existe rota cadastrada entre " + origem + " e " + destino +
          (bloqueadosValidos.length ? " com os trechos bloqueados na simulação" : "") +
          ". O sistema não inventa caminhos que não estão no mapa.",
        rotas: [],
        bloqueados: bloqueadosValidos
      };
    }

    const recomendada = rotas[0];
    const maisRapida = rotas.slice().sort(function (a, b) {
      return a.tempo - b.tempo || a.custo - b.custo;
    })[0];
    const evitada = chaveDaRota(maisRapida) !== chaveDaRota(recomendada) ? maisRapida : null;

    return {
      ok: true,
      tipo: "rota",
      rotas: rotas,
      recomendada: recomendada,
      maisRapida: maisRapida,
      evitada: evitada,
      temAlternativa: rotas.length > 1,
      bloqueados: bloqueadosValidos
    };
  }

  // v0.2 (RF15, RN17): níveis de histórico que a opção "evitar" exclui.
  const NIVEIS_EVITADOS = ["moderado", "alto"];

  // Trechos com histórico moderado ou alto. Baixo, sem registro e trecho sem
  // classificação válida (tratado como "sem registro", RN12) não são evitados.
  function trechosParaEvitar(mapa) {
    return Object.keys(mapa.trechos).filter(function (id) {
      return NIVEIS_EVITADOS.indexOf(nivelDoTrecho(mapa.trechos[id], mapa)) !== -1;
    });
  }

  // Ponto de entrada das rotas. "opcoes.evitarAtencao" liga a opção da v0.2.
  function calcularRotas(origem, destino, mapa, bloqueados, opcoes) {
    const base = calcularBase(origem, destino, mapa, bloqueados);

    // RN19: com a opção desmarcada, o resultado é exatamente o da v0.1.
    if (!opcoes || !opcoes.evitarAtencao) return base;

    // Entrada inválida ou sem nenhum caminho cadastrado: não há o que evitar.
    if (!base.ok) return base;

    const evitados = trechosParaEvitar(mapa);
    const bloqueadosComEvitados = normalizarBloqueados(bloqueados, mapa).concat(evitados);
    const semAtencao = calcularBase(origem, destino, mapa, bloqueadosComEvitados);

    // RN17: existe rota sem trechos moderados ou altos; vale a de menor custo entre elas.
    if (semAtencao.ok) {
      const igualBase = chaveDaRota(semAtencao.recomendada) === chaveDaRota(base.recomendada);
      return Object.assign({}, semAtencao, {
        bloqueados: base.bloqueados,
        evitando: true,
        trechosEvitados: evitados,
        semOpcao: igualBase ? null : base.recomendada
      });
    }

    // RN18: não existe rota sem esses trechos; avisa e mostra a rota da v0.1.
    return Object.assign({}, base, {
      evitando: true,
      trechosEvitados: evitados,
      semOpcao: null,
      opcaoSemRota: true,
      mensagemOpcao:
        "Não existe rota que evite todos os trechos com histórico moderado ou alto entre " +
        origem + " e " + destino +
        ". Esta é a rota recomendada sem a opção, e ela passa por pontos de atenção."
    });
  }

  function formatarRota(rota) {
    return rota.pontos.join(" → ");
  }

  function formatarMinutos(minutos) {
    return minutos + " min";
  }

  return {
    validarPontos: validarPontos,
    nivelDoTrecho: nivelDoTrecho,
    calcularCustoTrecho: calcularCustoTrecho,
    listarCaminhos: listarCaminhos,
    avaliarCaminho: avaliarCaminho,
    trechosParaEvitar: trechosParaEvitar,
    calcularRotas: calcularRotas,
    formatarRota: formatarRota,
    formatarMinutos: formatarMinutos
  };
});
