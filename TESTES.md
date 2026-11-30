# Testes — Alerta de Enchentes por Bairro (v0.1)

Este arquivo registra os testes da v0.1. Os critérios (CA) e as regras (RN) estão na documentação, em `docs/Alerta de enchentes por bairro.md`.

**Regra deste arquivo:** só registrar como aprovado o que foi executado de verdade. Se a tela mostrar outra coisa, escreva o que apareceu e avise o grupo.

## Como repetir

1. Abra o `index.html` no navegador (Chrome, Firefox ou Edge). Não precisa instalar nada.
2. Para os testes automáticos da lógica, abra `tests.html` na mesma pasta. O placar no topo mostra quantos foram aprovados.
3. Para rodar os testes da lógica no terminal: `node testes.js` (precisa do Node).

## Execução automatizada

- **Data:** 30/11/2026.
- **Quem executou:** Claude, por script automatizado no navegador (Chromium), que escolheu os campos, clicou em "Calcular rota" e leu o texto da tela.
- **Testes da lógica (`tests.html` e `node testes.js`):** 18 de 18 aprovados.
- **Conferências da interface (script no Chromium):** 18 de 18 aprovadas, sem erros no console e sem rolagem lateral em tela de celular (375 px).

Essa execução automática **não substitui** a execução manual da equipe: cada responsável deve repetir os passos, salvar um print na pasta `evidencias/` (por exemplo `M02.png`) e preencher as duas últimas colunas.

## Registro da v0.1

| Teste | Entrada ou ação | Resultado esperado | Resultado observado (execução automatizada) | Situação | Responsável e evidência (execução manual) |
| --- | --- | --- | --- | --- | --- |
| M01 (CA01) | Abrir a página. | Exibir os quatro pontos E1, E2, E3 e E4. | Lista de origem com E1 a E4 e tabela do mapa com 4 pontos. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M01.png`. |
| M02 (CA02) | Origem E1, destino E4. Calcular. | Recomendar E1 → E3 → E4, com custo 25. | "E1 → E3 → E4", 25 min, pontuação de risco 0, custo total 25. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M02.png`. |
| M03 (CA03) | Origem E1, destino E4. Ver os pontos da rota E1 → E2 → E4. | Informar T1 com histórico alto e T2 com histórico moderado. | Bloco "Rota mais rápida, não recomendada": E1 → E2 → E4, 22 min, custo total 62, T1 Alto e T2 Moderado. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M03.png`. |
| M04 (CA05) | Marcar T3 em "Simular trecho bloqueado". Origem E1, destino E4. Calcular. | Recomendar E1 → E2 → E4. | "Simulação ativa: trechos bloqueados: T3", rota E1 → E2 → E4, custo total 62. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M04.png`. |
| M05 (CA06) | Calcular sem escolher a origem. Na função `validarPontos`: origem "E9". | Mensagem de que o ponto não está cadastrado ou de que falta escolher. | Tela: "Escolha o ponto de origem." Função: "O ponto de origem "E9" não está cadastrado. Escolha um ponto da lista." (teste CA06 do `tests.html`). | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M05.png`. |
| M06 (CA07) | Escolher o mesmo ponto (E2) como origem e destino. Calcular. | Pedir pontos diferentes. | "Origem e destino precisam ser diferentes. Escolha outro ponto." | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M06.png`. |
| M07 (CA08) | Marcar T1 e T3. Origem E1, destino E4. Calcular. | Informar que não existe rota cadastrada e não mostrar rota. | "Sem rota. Não existe rota cadastrada entre E1 e E4 com os trechos bloqueados na simulação." Nenhuma rota exibida. Com T2 e T3 bloqueados: "Não existe rota alternativa cadastrada para este percurso." | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M07.png`. |
| M08 (CA09) | Calcular qualquer rota (por exemplo E1 → E4). | Exibir o aviso sobre dados históricos e limitações. | Aviso no topo e "Lembrete" no fim do resultado: não é previsão do tempo nem alerta oficial, dados históricos, telefones 199 e 193. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M08.png`. |
| M09 (CA10) | Origem E1, destino E4. Olhar o trecho T4. | Informar "sem registro" sem afirmar que o local está livre de alagamentos. | T4 com o selo "Sem registro" e o texto "Não há registro cadastrado para este trecho. Isso não garante que ele esteja livre de alagamentos." | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M09.png`. |

## O que o `tests.html` verifica além dos critérios

Custo de cada trecho (RN04), ordem das rotas por custo, desempate pelo menor tempo (RN07), trechos nos dois sentidos, rota única sem alternativa (RF08), simulação de bloqueio sem alterar o mapa original (RN06), bloqueios inexistentes ignorados e trecho sem classificação tratado como "sem registro" (RN12).

## Limites conhecidos

- Os dados do mapa são ilustrativos (Bairros A a D). Não são medições reais nem dados oficiais.
- Não foram testados leitores de tela nem navegadores além do Chromium.
