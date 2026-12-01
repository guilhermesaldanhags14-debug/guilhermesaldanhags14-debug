# Testes — Alerta de Enchentes por Bairro (v0.1 e v0.2)

Este arquivo registra os testes da v0.1 e da v0.2. Os critérios (CA) e as regras (RN) estão na documentação, em `docs/Alerta de enchentes por bairro.md` (v0.1: seções 6 e 10; v0.2: seção 11).

**Regra deste arquivo:** só registrar como aprovado o que foi executado de verdade. Se a tela mostrar outra coisa, escreva o que apareceu e avise o grupo.

## Como repetir

1. Abra o `index.html` no navegador (Chrome, Firefox ou Edge). Não precisa instalar nada.
2. Para os testes automáticos da lógica, abra `tests.html` na mesma pasta. O placar no topo mostra quantos foram aprovados.
3. Para rodar os testes da lógica no terminal: `node testes.js` (precisa do Node).

## Execução automatizada

- **Data:** 30/11/2026.
- **Quem executou:** Claude, por script automatizado no navegador (Chromium), que escolheu os campos, clicou em "Calcular rota" e leu o texto da tela.
- **Testes da lógica (`tests.html` e `node testes.js`):** 28 de 28 aprovados (18 da v0.1, 9 da v0.2 e 1 do mapa visual, que confere se todo ponto tem posição no desenho).
- **Conferências da interface da v0.1 (script no Chromium):** 18 de 18 aprovadas, sem erros no console e sem rolagem lateral em tela de celular (375 px). Foram repetidas depois de incluir a v0.2, e continuam aprovadas.
- **Conferências da interface da v0.2 (script no Chromium):** 13 de 13 aprovadas, também sem erros no console e sem rolagem lateral no celular.
- **Mapa visual (desenho SVG dos pontos e trechos):** conferido a olho em um print (E1 → E4 com T2 bloqueado). As conferências de interface acima foram repetidas depois dele e continuam aprovadas.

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

## Testes manuais da v0.2

Nestes testes, a caixa "Evitar trechos com histórico moderado ou alto" fica **marcada**, exceto no M12. Nos testes da v0.1 acima, deixe a caixa **desmarcada**.

| Teste | Entrada ou ação | Resultado esperado | Resultado observado (execução automatizada) | Situação | Responsável e evidência (execução manual) |
| --- | --- | --- | --- | --- | --- |
| M10 (CA11) | Marcar a opção. Origem E1, destino E4. Calcular. | Recomendar E1 → E3 → E4, com custo 25, e informar os trechos evitados T1, T2 e T5. | "Opção ativa: evitar trechos com histórico moderado ou alto (T1, T2, T5).", rota E1 → E3 → E4, custo total 25, sem aviso de falta de rota. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M10.png`. |
| M11 (CA12) | Marcar a opção. Origem E2, destino E4. Calcular. | Avisar que não existe rota sem moderado ou alto e mostrar E2 → E4, 12 min, custo 22. | Aviso "Não existe rota que evite todos os trechos com histórico moderado ou alto entre E2 e E4. Esta é a rota recomendada sem a opção, e ela passa por pontos de atenção." e bloco "Rota recomendada (sem a opção)": E2 → E4, 12 min, custo total 22, T2 Moderado. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M11.png`. |
| M12 (CA13) | Opção desmarcada. Origem E1, destino E4. Calcular. Depois marcar T3 e calcular de novo. | Mesmo resultado da v0.1: E1 → E3 → E4 (custo 25) com a rota mais rápida E1 → E2 → E4 (custo 62); com T3 bloqueado, E1 → E2 → E4. | Sem "Opção ativa". Primeiro cálculo igual ao M02 e M03. Com T3 bloqueado: E1 → E2 → E4, custo total 62. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M12.png`. |
| M13 (CA14) | Marcar T3 em "Simular trecho bloqueado" e marcar a opção. Origem E1, destino E4. Calcular. | Avisar que não existe rota sem moderado ou alto e mostrar E1 → E2 → E4, custo 62, mantendo a simulação de T3. | "Simulação ativa: trechos bloqueados: T3", aviso de falta de rota sem moderado ou alto e E1 → E2 → E4, custo total 62. | Aprovado (automatizado) | [Nome]. Executado em [DD/MM/2026]. Print: `evidencias/M13.png`. |

Também conferido por script: com a opção, sem caminho cadastrado continua aparecendo "Sem rota"; mesma origem e destino continua pedindo pontos diferentes; o aviso de que não é previsão nem alerta oficial continua no resultado; recarregar a página desmarca a opção.

## O que o `tests.html` verifica além dos critérios

Custo de cada trecho (RN04), ordem das rotas por custo, desempate pelo menor tempo (RN07), trechos nos dois sentidos, rota única sem alternativa (RF08), simulação de bloqueio sem alterar o mapa original (RN06), bloqueios inexistentes ignorados e trecho sem classificação tratado como "sem registro" (RN12).

Da v0.2: com a opção desmarcada o resultado é igual ao da v0.1 em vários pares e bloqueios (RN19); a opção **troca** a rota quando existe alternativa, verificado com um mapa de teste (RN17); baixo, sem registro e sem classificação não são evitados (RN17); a opção não altera o mapa original; entrada inválida e ausência de caminho continuam tratadas (RN01, RN02, RN09).

## Limites conhecidos

- Os dados do mapa são ilustrativos (Bairros A a D). Não são medições reais nem dados oficiais.
- No mapa ilustrativo, a opção da v0.2 só muda o resultado na tela quando cai no aviso (M11 e M13), porque o único caminho sem trechos moderados ou altos já é o recomendado na v0.1. A troca de rota é verificada no `tests.html`, com um mapa de teste.
- Não foram testados leitores de tela nem navegadores além do Chromium.
