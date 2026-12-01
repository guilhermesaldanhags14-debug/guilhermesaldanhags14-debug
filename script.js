// script.js
// Interface da v0.1: lê o formulário, chama as regras (regras.js) e mostra o resultado.
// Nada é salvo; recarregar a página apaga as escolhas.

(function () {
  "use strict";

  const el = {
    origem: document.getElementById("origem"),
    destino: document.getElementById("destino"),
    formulario: document.getElementById("formulario"),
    listaBloqueios: document.getElementById("lista-bloqueios"),
    evitar: document.getElementById("evitar-atencao"),
    erro: document.getElementById("erro"),
    resultado: document.getElementById("resultado"),
    avisoTopo: document.getElementById("aviso-topo"),
    tabelaPontos: document.getElementById("tabela-pontos"),
    tabelaTrechos: document.getElementById("tabela-trechos"),
    legenda: document.getElementById("legenda"),
    mapaVisual: document.getElementById("mapa-visual")
  };

  // Todo texto vindo dos dados passa por aqui antes de ir para a página.
  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function classeNivel(nivel) {
    return "nivel-" + nivel.replace(/\s+/g, "-");
  }

  function selo(nivel) {
    const n = MAPA.niveis[nivel] || MAPA.niveis["sem registro"];
    return '<span class="selo ' + classeNivel(nivel) + '">' + n.simbolo + " " + esc(n.rotulo) + "</span>";
  }

  function rotuloPonto(id) {
    const p = MAPA.pontos[id];
    return id + " — " + p.nome + " (" + p.bairro + ")";
  }

  function preencherListas() {
    const opcoes = Object.keys(MAPA.pontos).map(function (id) {
      return '<option value="' + esc(id) + '">' + esc(rotuloPonto(id)) + "</option>";
    });
    el.origem.innerHTML = '<option value="">Escolha a origem</option>' + opcoes.join("");
    el.destino.innerHTML = '<option value="">Escolha o destino</option>' + opcoes.join("");

    el.listaBloqueios.innerHTML = Object.keys(MAPA.trechos).map(function (id) {
      const t = MAPA.trechos[id];
      return (
        '<label><input type="checkbox" name="bloqueio" value="' + esc(id) + '"> ' +
        esc(id) + " (" + esc(t.de) + " ↔ " + esc(t.para) + ")</label>"
      );
    }).join("");
  }

  function preencherMapa() {
    el.tabelaPontos.innerHTML =
      "<thead><tr><th>Ponto</th><th>Descrição</th><th>Bairro</th><th>Histórico</th></tr></thead><tbody>" +
      Object.keys(MAPA.pontos).map(function (id) {
        const p = MAPA.pontos[id];
        return "<tr><td>" + esc(id) + "</td><td>" + esc(p.nome) + "</td><td>" + esc(p.bairro) +
               "</td><td>" + selo(p.historico) + "</td></tr>";
      }).join("") + "</tbody>";

    el.tabelaTrechos.innerHTML =
      "<thead><tr><th>Trecho</th><th>Liga</th><th>Tempo de referência</th><th>Histórico</th></tr></thead><tbody>" +
      Object.keys(MAPA.trechos).map(function (id) {
        const t = MAPA.trechos[id];
        const nivel = Regras.nivelDoTrecho(t, MAPA);
        return "<tr><td>" + esc(id) + "</td><td>" + esc(t.de) + " ↔ " + esc(t.para) + "</td><td>" +
               esc(Regras.formatarMinutos(t.tempo)) + "</td><td>" + selo(nivel) + "</td></tr>";
      }).join("") + "</tbody>";

    el.legenda.innerHTML = Object.keys(MAPA.niveis).map(function (nivel) {
      return "<li>" + selo(nivel) + " " + esc(MAPA.niveis[nivel].descricao) + "</li>";
    }).join("");
  }

  // Desenho do mapa em SVG, gerado a partir dos dados (mapa.js).
  // O nível aparece na cor e no traço da linha (RNF03); as tabelas abaixo continuam como texto.
  function desenharMapa(rota, bloqueados) {
    const naRota = {};
    const bloqueio = {};
    if (rota) rota.trechos.forEach(function (t) { naRota[t.id] = true; });
    (bloqueados || []).forEach(function (id) { bloqueio[id] = true; });

    const linhas = Object.keys(MAPA.trechos).map(function (id) {
      const t = MAPA.trechos[id];
      const a = MAPA.pontos[t.de];
      const b = MAPA.pontos[t.para];
      const nivel = Regras.nivelDoTrecho(t, MAPA);
      const classes = "trecho " + classeNivel(nivel) + (naRota[id] ? " na-rota" : "") + (bloqueio[id] ? " bloqueado" : "");
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const rotulo = id + " · " + Regras.formatarMinutos(t.tempo) + (bloqueio[id] ? " · bloqueado" : "");
      return (
        '<g class="' + classes + '">' +
        '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"></line>' +
        '<text x="' + mx + '" y="' + (my - 8) + '" text-anchor="middle" class="rotulo-trecho">' + esc(rotulo) + "</text>" +
        "</g>"
      );
    }).join("");

    const nos = Object.keys(MAPA.pontos).map(function (id) {
      const p = MAPA.pontos[id];
      return (
        '<g class="no ' + classeNivel(p.historico) + '">' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="22"></circle>' +
        '<text x="' + p.x + '" y="' + (p.y + 5) + '" text-anchor="middle" class="id-no">' + esc(id) + "</text>" +
        '<text x="' + p.x + '" y="' + (p.y + 40) + '" text-anchor="middle" class="bairro-no">' + esc(p.bairro) + "</text>" +
        "</g>"
      );
    }).join("");

    el.mapaVisual.innerHTML =
      '<svg viewBox="0 0 600 320" role="img" aria-label="Mapa esquemático com os pontos E1 a E4 e os trechos T1 a T5. As mesmas informações estão nas tabelas abaixo.">' +
      linhas + nos + "</svg>";
  }

  function listaDeTrechos(rota) {
    return '<ul class="lista-trechos">' + rota.trechos.map(function (t) {
      const info = MAPA.niveis[t.nivel];
      return (
        "<li><strong>" + esc(t.id) + "</strong> (" + esc(t.de) + " → " + esc(t.para) + "), " +
        esc(Regras.formatarMinutos(t.tempo)) + " " + selo(t.nivel) +
        '<p class="nota">' + esc(info.descricao) + "</p></li>"
      );
    }).join("") + "</ul>";
  }

  function pontosDeAtencao(rota) {
    if (rota.atencao.length === 0) {
      return '<p class="nota">Nenhum trecho desta rota tem histórico de alagamento cadastrado. Isso não garante que esteja livre de alagamentos.</p>';
    }
    const itens = rota.atencao.map(function (t) {
      return "<li>" + esc(t.id) + ": " + selo(t.nivel) + "</li>";
    }).join("");
    return "<p><strong>Pontos historicamente problemáticos neste caminho:</strong></p>" +
           '<ul class="lista-trechos">' + itens + "</ul>";
  }

  function resumoDaRota(rota) {
    return (
      '<p class="resumo">Tempo de referência: <strong>' + esc(Regras.formatarMinutos(rota.tempo)) +
      "</strong> · Pontuação de risco histórico: <strong>" + rota.penalidade +
      "</strong> · Custo total: <strong>" + rota.custo + "</strong></p>"
    );
  }

  function mostrarResultado(res, origem, destino) {
    el.erro.hidden = true;
    let html = "<h2>Resultado: " + esc(origem) + " → " + esc(destino) + "</h2>";

    if (!res.ok) {
      html += '<div class="sem-rota"><strong>Sem rota.</strong> ' + esc(res.mensagem) + "</div>";
    } else {
      if (res.bloqueados.length) {
        html += '<p class="nota">Simulação ativa: trechos bloqueados: ' +
                esc(res.bloqueados.join(", ")) + ".</p>";
      }

      if (res.evitando) {
        html += '<p class="nota">Opção ativa: evitar trechos com histórico moderado ou alto (' +
                esc(res.trechosEvitados.join(", ")) + ").</p>";
      }
      if (res.opcaoSemRota) {
        html += '<div class="aviso"><strong>Atenção:</strong> ' + esc(res.mensagemOpcao) + "</div>";
      }

      const r = res.recomendada;
      html += '<div class="rota-recomendada"><h3>' +
              (res.opcaoSemRota ? "Rota recomendada (sem a opção)" : "Rota recomendada") + "</h3>" +
              '<p class="caminho">' + esc(Regras.formatarRota(r)) + "</p>" +
              resumoDaRota(r) + listaDeTrechos(r) + pontosDeAtencao(r) + "</div>";

      if (res.semOpcao) {
        const s = res.semOpcao;
        html += '<div class="rota-evitada"><h3>Rota recomendada sem a opção</h3>' +
                '<p class="caminho">' + esc(Regras.formatarRota(s)) + "</p>" +
                resumoDaRota(s) +
                '<p class="nota">Esta seria a rota recomendada sem a opção, mas passa por trechos com histórico moderado ou alto.</p>' +
                pontosDeAtencao(s) + "</div>";
      }

      if (res.evitada) {
        const e = res.evitada;
        html += '<div class="rota-evitada"><h3>Rota mais rápida, não recomendada</h3>' +
                '<p class="caminho">' + esc(Regras.formatarRota(e)) + "</p>" +
                resumoDaRota(e) +
                '<p class="nota">Esta rota leva menos tempo, mas passa por mais pontos com histórico de alagamento, por isso tem custo maior.</p>' +
                pontosDeAtencao(e) + "</div>";
      } else if (!res.temAlternativa && !res.evitando) {
        html += '<p class="nota">Não existe rota alternativa cadastrada para este percurso. A rota acima é a única disponível no mapa.</p>';
      }

      html += "<h3>Orientações para o deslocamento</h3>" +
              '<ul class="orientacoes">' +
              MAPA.textos.orientacoes.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") +
              "</ul>";
    }

    html += '<div class="aviso"><strong>Lembrete:</strong> ' + esc(MAPA.textos.aviso) + "</div>";
    desenharMapa(res.ok ? res.recomendada : null, res.ok ? res.bloqueados : bloqueadosMarcados());
    el.resultado.innerHTML = html;
    el.resultado.hidden = false;
    el.resultado.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bloqueadosMarcados() {
    return Array.prototype.slice
      .call(el.listaBloqueios.querySelectorAll('input[name="bloqueio"]:checked'))
      .map(function (c) { return c.value; });
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    const origem = el.origem.value;
    const destino = el.destino.value;

    const validacao = Regras.validarPontos(origem, destino, MAPA);
    if (!validacao.ok) {
      el.erro.textContent = validacao.mensagem;
      el.erro.hidden = false;
      el.resultado.hidden = true;
      return;
    }

    // As regras trabalham com uma lista de bloqueios e não alteram o mapa original.
    const opcoes = { evitarAtencao: el.evitar.checked };
    mostrarResultado(Regras.calcularRotas(origem, destino, MAPA, bloqueadosMarcados(), opcoes), origem, destino);
  }

  el.avisoTopo.textContent = MAPA.textos.aviso;
  preencherListas();
  preencherMapa();
  desenharMapa(null, []);
  el.formulario.addEventListener("submit", aoEnviar);
})();
