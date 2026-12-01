# Alerta de Enchentes por Bairro — v0.2

Projeto acadêmico da disciplina Fundamentos de Programação.

Equipe: Guilherme Saldanha, João Pedro Bandeira e Matheus Amazonas.

Protótipo de consulta de rotas simuladas entre quatro pontos e cinco trechos. Os dados são ilustrativos e não representam condições atuais nem alertas oficiais.

## Como executar
Descompacte o ZIP e abra index.html em um navegador. Não há dependências, servidor ou instalação. A consulta começa demonstrando E1 → E4. Escolha os pontos, simule bloqueios e marque a preferência v0.2 para comparar os resultados.

## Publicar no GitHub Pages sem alterar o repositório original
1. Crie um novo repositório público no GitHub, por exemplo alerta-enchentes-site.
2. Envie os arquivos internos desta pasta diretamente para a raiz do novo repositório.
3. Na área Settings > Pages, escolha Deploy from a branch, branch main, pasta / (root) e salve.
4. Aguarde a publicação e abra o endereço disponibilizado pelo GitHub Pages.

## Arquivos
- index.html: interface.
- style.css: estilo adaptado para celular e computador.
- mapa.js: dados, classificação, penalidades e avisos.
- regras.js: validação, caminhos, custos, ordenação e fallback.
- script.js: interação, mapa SVG e resultados.
- tests.html e testes.js: testes automatizados.
- TESTES.md: resultados e roteiro manual.

## Regras
Os trechos são bidirecionais. O custo é tempo + penalidade (alto +30, moderado +10, baixo ou sem registro +0). Um caminho bloqueado é sempre excluído. Entre as rotas disponíveis, vence o menor custo e, se houver empate, o menor tempo. Na v0.2, evita-se histórico moderado ou alto; se impossível, é exibida a recomendação v0.1 com aviso, mantendo bloqueios. Os caminhos que não atendem à preferência aparecem apenas como comparação, não como recomendação.

Mapeamento: E1–E4 e T1–T5 seguem a seção 5.1; a visualização é um diagrama não geográfico. Não foram adicionados cadastro administrativo, dados reais, GPS, previsão ou monitoramento.

A implementação deste pacote foi produzida com apoio de IA a partir da documentação fornecida pela equipe; recomenda-se revisão e compreensão do código antes da apresentação acadêmica.
## Comunidade
A aba Comunidade contém o relato fornecido de um morador do Ibura, e permite escrever relatos, marcar como útil e comentar. As interações são locais (localStorage); não existe sincronização entre pessoas/dispositivos ou verificação dos relatos. A aba não altera os dados e cálculos das rotas.
## Busca e filtros na v0.2
A tabela de trechos pode ser pesquisada por código, bairro ou nível e filtrada pela classificação histórica. Na Comunidade, a busca encontra bairro, rua ou termos do relato, com filtros por bairro e relatos marcados como úteis. As buscas ignoram acentos e diferenças de maiúsculas. Os filtros não bloqueiam trechos nem mudam o algoritmo de rotas.
