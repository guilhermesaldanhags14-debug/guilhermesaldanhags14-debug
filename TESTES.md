# Registro de testes — v0.2

Execução automatizada realizada em 01/12/2026, com Node.js 24.22.3: 20 de 20 testes aprovados. Os mesmos testes podem ser executados abrindo tests.html no navegador ou, opcionalmente, com node testes.js. O teste sintático de script.js também foi aprovado. Os testes de avisos verificam os textos fornecidos à interface; uma inspeção visual manual não foi registrada.

| Critério | Resultado verificado automaticamente |
|---|---|
| CA01 | E1, E2, E3, E4 |
| CA02 | E1–E3–E4, custo 25 |
| CA03 | E1–E2–E4, T1 alto, T2 moderado, 22 min, custo 62 |
| CA04 | 25 min, T3 baixo, T4 sem registro |
| CA05 | Bloquear T3: E1–E2–E4, custo 62 |
| CA06 | E9 rejeitado |
| CA07 | E1–E1 rejeitado |
| CA08 | T1 e T3 bloqueados: sem rota; T1 e T5: caminho único |
| CA09 | Texto de histórico e ausência de previsão/alerta oficial |
| CA10 | T4 sem registro, sem garantia de segurança |
| CA11 | Preferência ligada: E1–E3–E4, custo 25; T1, T2 e T5 evitados |
| CA12 | Preferência ligada: E2–E4, fallback, 12 min, custo 22 |
| CA13 | Preferência desligada: resultados padrão em todos os pares e combinações de bloqueios |
| CA14 | T3 bloqueado e preferência ligada: fallback E1–E2–E4, custo 62 |

Extras: custos exatos, desempate por menor tempo, alteração de rota num mapa de teste, fallback inexistente e trechos bidirecionais.

## Roteiro de demonstração visual (a conferir no navegador)
1. Abra index.html e veja E1 a E4 e T1 a T5.
2. Confira a rota inicial E1 → E3 → E4, custo 25, e a mais rápida E1 → E2 → E4, custo 62.
3. Marque T3, confira o mapa e a nova rota recomendada.
4. Marque também T1: confira a mensagem de ausência de rota.
5. Limpe a simulação, marque a preferência v0.2: T1, T2 e T5 evitados.
6. Troque a origem para E2: confira o aviso de fallback e custo 22.
7. Limpe, bloqueie T3 e ligue a preferência: confira o fallback e custo 62.
8. Escolha a mesma origem e destino e depois a opção vazia: confira os erros.
9. Confira T4, o aviso de dados históricos e o layout em janela estreita.
10. Abra tests.html e confira a lista de testes.

Não registrar a execução manual como aprovada antes de realizá-la.
