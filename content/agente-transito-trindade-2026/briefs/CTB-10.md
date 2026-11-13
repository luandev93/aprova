# Brief de lote — CTB-10

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** Conhecimentos Profissionais — Código de Trânsito Brasileiro.
**Aula:** CTB-10 — Bicicletas e classificação das vias.
**Chave de tópico:** `CTB-10`.
**IDs reservados:** `AT-CTB-101` a `AT-CTB-110` (10 questões).
**Fonte primária:** Lei 9.503/1997, texto compilado da Câmara dos Deputados, atualizado até a Lei 15.428/2026.

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

Circulação de bicicletas (art. 58), autorização para pelotões e provas (art. 59); classificação das vias urbanas e rurais (art. 60) e critérios de velocidade.

## Texto legal vigente (fonte oficial conferida)

Art. 58. Nas vias urbanas e nas rurais de pista dupla, a circulação de bicicletas deverá
ocorrer, quando não houver ciclovia, ciclofaixa, ou acostamento, ou quando não for possível a
utilização destes, nos bordos da pista de rolamento, no mesmo sentido de circulação
regulamentado para a via, com preferência sobre os veículos automotores.
Parágrafo único. A autoridade de trânsito com circunscrição sobre a via poderá
autorizar a circulação de bicicletas no sentido contrário ao fluxo dos veículos automotores, desde
que dotado o trecho com ciclofaixa.

Art. 59. Desde que autorizado e devidamente sinalizado pelo órgão ou entidade com
circunscrição sobre a via, será permitida a circulação de bicicletas nos passeios.

Art. 60. As vias abertas à circulação, de acordo com sua utilização, classificam-se em:
I - vias urbanas:
a) via de trânsito rápido;
b) via arterial;
c) via coletora;
d) via local;
II - vias rurais:
a) rodovias;
b) estradas.

## Contrato de redação

1. Produza **10 questões** com IDs exatamente `AT-CTB-101` … `AT-CTB-110`.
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

Grave um JSON em `drafts/CTB-10.json` com esta forma:

```json
{
  "lote": "CTB-10",
  "topic_key": "CTB-10",
  "lesson": {
    "title": "CTB-10 — Bicicletas e classificação das vias",
    "content_markdown": "# ...\n\n## Carrossel\n- AT-CTB-101\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  },
  "questions": [
    {
      "id": "AT-CTB-101",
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
