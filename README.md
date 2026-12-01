# Alerta de Enchentes por Bairro

Protótipo v0.1 de apoio ao planejamento de deslocamentos em períodos de chuva. O usuário escolhe origem e destino em um mapa simplificado, vê os pontos com histórico de alagamento cadastrado e recebe uma rota recomendada e a rota mais rápida que não foi recomendada.

**O sistema não faz previsão do tempo, não monitora o nível da água e não emite alertas oficiais.** Os dados são registros históricos de referência e não confirmam a situação atual das ruas. Em risco, siga a Defesa Civil (199) e os Bombeiros (193).

**Equipe:** Guilherme Saldanha, João Pedro Bandeira e Matheus Amazonas.

## Como usar

Abra o arquivo `index.html` no navegador. Não precisa instalar nada.

- **Mapa visual:** desenho dos quatro bairros e cinco trechos. A cor e o traço da linha mostram o histórico, e a rota recomendada aparece em destaque depois do cálculo.
- **v0.1:** escolha origem e destino. Se quiser, simule um trecho bloqueado.
- **v0.2:** marque "Evitar trechos com histórico moderado ou alto". Se existir rota sem esses trechos, ela é usada. Se não existir, o sistema avisa e mostra a rota recomendada sem a opção.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `index.html`, `style.css`, `script.js` | Página e interface |
| `mapa.js` | Dados do mapa (pontos, trechos, níveis, penalidades e textos) |
| `regras.js` | Lógica de cálculo, sem dados |
| `tests.html`, `testes.js` | Testes automáticos (abra `tests.html` ou rode `node testes.js`) |
| `TESTES.md` | Registro dos testes |
| `docs/` | Documentação do projeto |

## Observação

O mapa usa dados ilustrativos (Bairros A a D). Antes de qualquer uso real, é preciso trocar por dados com fonte oficial.
