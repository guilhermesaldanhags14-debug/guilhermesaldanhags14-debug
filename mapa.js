// mapa.js
// Dados do mapa de referência da v0.1 (RNF06: ficam separados da lógica de cálculo).
// ATENÇÃO: os nomes, tempos e níveis abaixo são ILUSTRATIVOS, definidos pela equipe
// para demonstrar o protótipo. Não são medições reais nem dados oficiais.

const MAPA = {
  fonte: "Referência da equipe (dados ilustrativos)",

  // "x" e "y" são só a posição do ponto no desenho do mapa (área de 600 x 320).
  // Pontos de referência. "historico" é o nível cadastrado para o ponto (seção 5.1).
  pontos: {
    E1: { nome: "Ponto de origem", bairro: "Bairro A", historico: "sem registro", x: 70, y: 160 },
    E2: { nome: "Ponto de referência", bairro: "Bairro B", historico: "alto", x: 260, y: 60 },
    E3: { nome: "Ponto de referência", bairro: "Bairro C", historico: "baixo", x: 260, y: 260 },
    E4: { nome: "Ponto de destino", bairro: "Bairro D", historico: "sem registro", x: 530, y: 160 }
  },

  // Trechos de ligação. Podem ser percorridos nos dois sentidos.
  // "tempo" em minutos (valor de referência); "historico" é a classificação do trecho.
  trechos: {
    T1: { de: "E1", para: "E2", tempo: 10, historico: "alto" },
    T2: { de: "E2", para: "E4", tempo: 12, historico: "moderado" },
    T3: { de: "E1", para: "E3", tempo: 15, historico: "baixo" },
    T4: { de: "E3", para: "E4", tempo: 10, historico: "sem registro" },
    T5: { de: "E2", para: "E3", tempo: 8, historico: "moderado" }
  },

  // Penalidades ilustrativas somadas ao tempo de cada trecho (seção 5.3).
  penalidades: {
    "sem registro": 0,
    baixo: 0,
    moderado: 10,
    alto: 30
  },

  // Como cada nível aparece para o usuário. O símbolo ajuda a diferenciar
  // os níveis sem depender só da cor (RNF03).
  niveis: {
    "sem registro": {
      rotulo: "Sem registro",
      simbolo: "○",
      descricao: "Não há registro cadastrado para este trecho. Isso não garante que ele esteja livre de alagamentos."
    },
    baixo: {
      rotulo: "Baixo",
      simbolo: "●",
      descricao: "Há registros históricos menos recorrentes de alagamento. Fique atento."
    },
    moderado: {
      rotulo: "Moderado",
      simbolo: "◆",
      descricao: "Há registros históricos recorrentes de alagamento. Redobre a atenção."
    },
    alto: {
      rotulo: "Alto",
      simbolo: "▲",
      descricao: "Há histórico significativo de alagamentos. Procure as alternativas cadastradas."
    }
  },

  // Textos fixos exibidos ao usuário (RN10, RN11, RNF04, RNF07).
  textos: {
    aviso:
      "Este sistema não realiza previsão do tempo, não monitora o nível da água e não emite alertas oficiais. " +
      "Os pontos mostrados são registros históricos cadastrados e não confirmam que uma rua está alagada ou livre agora. " +
      "Em situação de risco, siga as orientações da Defesa Civil (199) e dos Bombeiros (193).",
    orientacoes: [
      "Antes de sair, confirme as condições atuais com os órgãos oficiais e com fontes locais.",
      "Se encontrar água acumulada no caminho, não atravesse: espere em um local seguro e elevado ou escolha outro caminho.",
      "Dê atenção especial aos trechos com histórico moderado ou alto.",
      "Trechos sem registro não são garantia de segurança: observe as condições da via."
    ]
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = MAPA;
}
