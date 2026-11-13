# Brief de lote — CON-13

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** Resoluções do CONTRAN.
**Aula:** CON-13 — Resolução 940/2022 — exigências, sanções e vigência.
**Chave de tópico:** `CON-13`.
**IDs reservados:** `AT-CON-109` a `AT-CON-119` (11 questões).
**Fonte primária:** Resolução CONTRAN 940/2022, texto publicado no DOU (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/)..

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

Descumprimento e sanções; especificações do Anexo; disponibilidade do Anexo; revogações; entrada em vigor; responsabilidades.

## Texto legal vigente (fonte oficial conferida)

Art. 5º O descumprimento do disposto nesta Resolução implicará, conforme o caso, na
 aplicação ao infrator das penalidades e medidas administrativas previstas no Código de Trânsito Brasileiro
 - CTB:
 I - art. 169: quando dirigir ou conduzir passageiro sem o capacete estar devidamente fixado à
 cabeça pelo conjunto formado pela cinta jugular e engate, por debaixo do maxilar inferior; de tamanho
 inadequado ou no caso de queixeira não abaixada ou travada.
 II - art. 230, inciso X: quando dirigir ou conduzir passageiro com o capacete fora das
 especificações contidas no art. 2º, exceto inciso II, combinado com o Anexo;
 III - art. 244, inciso I ou II: quando dirigir ou conduzir passageiro sem o uso de capacete
 motociclístico, capacete não encaixado na cabeça ou uso de capacete indevido, conforme Anexo; e
 IV - art. 244, inciso X ou XI: quando dirigir ou conduzir passageiro utilizando capacete de
 segurança sem viseira ou óculos de proteção ou com viseira ou óculos de proteção em desacordo com
 Anexo.
 Parágrafo único. Os tipos infracionais e as situações descritas nos incisos e alíneas deste artigo
 não afastam a possibilidade de aplicação de outras infrações, penalidades e medidas administrativas
 previstas no CTB.

Art. 6º As especificações dos capacetes motociclísticos, viseiras, óculos de proteção e
 acessórios estão contidas no Anexo desta Resolução.

Art. 7º O Anexo desta Resolução encontra-se disponível no sitio eletrônico do órgão máximo
 executivo de trânsito da União.

Art. 8º Ficam revogadas as Resoluções CONTRAN:
 I - nº 453, de 26 de setembro de 2013;
 II - nº 680, de 25 de julho de 2017; e
 III - nº 846, de 8 de abril de 2021.

Art. 9º Esta Resolução entra em vigor em 1º de abril de 2022.
 MARCELO SAMPAIO CUNHA FILHO
 Presidente do Conselho Em exercício
 PAULO CÉSAR REZENDE DE CARVALHO ALVIM
 Pelo Ministério da Ciência, Tecnologia e Inovações
 ARNALDO CORREIA DE MEDEIROS
 Pelo Ministério da Saúde
 SILVINEI VASQUES
 2/3
01/04/2022 07:04 RESOLUÇÃO CONTRAN Nº 940, DE 28 DE MARÇO DE 2022 - RESOLUÇÃO CONTRAN Nº 940, DE 28 DE MARÇO DE 2022 - DOU - Imprensa Nacional
 Pelo Ministério da Justiça e Segurança Pública
 PAULINO FRANCO DE CARVALHO NETO
 Pelo Ministério das Relações Exteriores
 FERNANDO SILVEIRA CAMARGO
 Pelo Ministério da Agricultura, Pecuária e Abastecimento
 Este conteúdo não substitui o publicado na versão certificada.
 3/3

## Contrato de redação

1. Produza **11 questões** com IDs exatamente `AT-CON-109` … `AT-CON-119`.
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

Grave um JSON em `drafts/CON-13.json` com esta forma:

```json
{
  "lote": "CON-13",
  "topic_key": "CON-13",
  "lesson": {
    "title": "CON-13 — Resolução 940/2022 — exigências, sanções e vigência",
    "content_markdown": "# ...\n\n## Carrossel\n- AT-CON-109\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  },
  "questions": [
    {
      "id": "AT-CON-109",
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
