# Brief de lote — CTB-06

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** Conhecimentos Profissionais — Código de Trânsito Brasileiro.
**Aula:** CTB-06 — Manobras, conversões e preferência de passagem.
**Chave de tópico:** `CTB-06`.
**IDs reservados:** `AT-CTB-057` a `AT-CTB-068` (12 questões).
**Fonte primária:** Lei 9.503/1997, texto compilado da Câmara dos Deputados, atualizado até a Lei 15.428/2026.

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

Segurança e sinalização de manobras; deslocamento lateral; ingresso de lote lindeiro; conversão à esquerda e retorno em vias com acostamento; aproximação para conversão; retorno em vias urbanas.

## Texto legal vigente (fonte oficial conferida)

Art. 34. O condutor que queira executar uma manobra deverá certificar-se de que
pode executá-la sem perigo para os demais usuários da via que o seguem, precedem ou vão
cruzar com ele, considerando sua posição, sua direção e sua velocidade.

Art. 35. Antes de iniciar qualquer manobra que implique um deslocamento lateral, o
condutor deverá indicar seu propósito de forma clara e com a devida antecedência, por meio da
luz indicadora de direção de seu veículo, ou fazendo gesto convencional de braço.
Parágrafo único. Entende-se por deslocamento lateral a transposição de faixas,
movimentos de conversão à direita, à esquerda e retornos.

Art. 36. O condutor que for ingressar numa via, procedente de um lote lindeiro a essa
via, deverá dar preferência aos veículos e pedestres que por ela estejam transitando.

Art. 37. Nas vias providas de acostamento, a conversão à esquerda e a operação de
retomo deverão ser feitas nos locais apropriados e, onde estes não existirem, o condutor deverá
aguardar no acostamento, à direita, para cruzar a pista com segurança.

Art. 38. Antes de entrar à direita ou à esquerda, em outra via ou em lotes lindeiros, o
condutor deverá:
I - ao sair da via pela lado direito, aproximar-se o máximo possível do bordo direito
da pista e executar sua manobra no menor espaço possível;
II - ao sair da via pelo lado esquerdo, aproximar-se o máximo possível de seu eixo ou
da linha divisória da pista quando houver, caso se trate de uma pista com circulação nos dois
sentidos, ou do bordo esquerdo, tratando-se de uma pista de um só sentido.
Parágrafo único. Durante a manobra de mudança de direção, o condutor deverá ceder
passagem aos pedestres e ciclistas, aos veículos que transitem em sentido contrário pela pista da
via da qual vai sair, respeitadas as normas de preferência de passagem.

Art. 39. Nas vias urbanas, a operação de retorno deverá ser feita nos locais para isto
determinados, quer por meio de sinalização, quer pela existência de locais apropriados, ou, ainda,
em outros locais que ofereçam condições de segurança e fluidez, observadas as características da
via, do veículo, das condições meteorológicas e da movimentação de pedestres e ciclistas.

## Contrato de redação

1. Produza **12 questões** com IDs exatamente `AT-CTB-057` … `AT-CTB-068`.
2. Cada questão tem **5 alternativas** e **uma única correta**. A correta não pode ser
   sistematicamente a mais longa nem a mais detalhada.
3. Varie o comando: caso de fiscalização, regra direta, exceção, "assinale a
   incorreta", julgamento de assertivas, cálculo/prazo. Não repita o mesmo comando
   em mais de 40% do lote.
4. O comentário (`explanation`, 350–900 caracteres) resolve a questão, cita o
   dispositivo (artigo, parágrafo, inciso ou item) e explica **por que cada uma das
   quatro alternativas erradas está errada**. Não cite letras (A, B, C…) no
   comentário: refira-se ao conteúdo da alternativa.
5. Distratores devem explorar confusões plausíveis: troca de competência, de prazo,
   de medida administrativa, de categoria de infração, de condição de exceção.
   Proibido distrator absurdo ou piada.
6. Nada de pistas: não repita no enunciado uma palavra que só aparece na correta;
   não concentre "sempre/nunca/apenas/somente" nas erradas; não faça duas
   alternativas se implicarem.
7. Dificuldade: aproximadamente 30% FACIL, 45% MEDIO, 25% DIFICIL.
8. A aula (`content_markdown`) deve ter 700–1200 palavras, em Markdown, com:
   objetivo, regra, condições, exceções, 1–3 exemplos curtos de aplicação,
   erros comuns e a seção final `## Carrossel` listando os IDs das questões.
   Cada ponto importante da aula precisa de pelo menos uma questão; cada questão
   precisa cobrar conteúdo efetivamente ensinado.
9. Não invente dispositivo, prazo, valor ou competência. Se o texto legal não
   sustentar a questão, não a escreva: escolha outro ponto do mesmo lote.
10. Português do Brasil, linguagem de prova, sem marcas de IA, sem "Em resumo",
    sem "É importante destacar".

## Saída

Grave um JSON em `drafts/CTB-06.json` com esta forma:

```json
{
  "lote": "CTB-06",
  "topic_key": "CTB-06",
  "lesson": {
    "title": "CTB-06 — Manobras, conversões e preferência de passagem",
    "content_markdown": "# ...\n\n## Carrossel\n- AT-CTB-057\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  },
  "questions": [
    {
      "id": "AT-CTB-057",
      "statement": "...",
      "options": ["...", "...", "...", "...", "..."],
      "correct_index": 0,
      "explanation": "...",
      "difficulty": "MEDIO",
      "device": "art. 29, III",
      "subtopic": "preferência em rotatória"
    }
  ]
}
```
