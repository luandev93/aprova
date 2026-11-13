# Brief de lote — CTB-09

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** Conhecimentos Profissionais — Código de Trânsito Brasileiro.
**Aula:** CTB-09 — Vias internas, tração animal, animais e motocicletas.
**Chave de tópico:** `CTB-09`.
**IDs reservados:** `AT-CTB-091` a `AT-CTB-100` (10 questões).
**Fonte primária:** Lei 9.503/1997, texto compilado da Câmara dos Deputados, atualizado até a Lei 15.428/2026.

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

Sinalização em condomínios; veículos de tração animal; condução de animais; regras de circulação de motocicletas, motonetas e ciclomotores; transporte de passageiro e exigências do art. 54; circulação de ciclomotores.

## Texto legal vigente (fonte oficial conferida)

Art. 51. Nas vias internas pertencentes a condomínios constituídos por unidades
autônomas, a sinalização de regulamentação da via será implantada e mantida às expensas do
condomínio, após aprovação dos projetos pelo órgão ou entidade com circunscrição sobre a via.

Art. 52. Os veículos de tração animal serão conduzidos pela direita da pista, junto à
guia da calçada (meio-fio) ou acostamento, sempre que não houver faixa especial a eles
destinada, devendo seus condutores obedecer, no que couber, às normas de circulação previstas
neste Código e às que vierem a ser fixadas pelo órgão ou entidade com circunscrição sobre a via.

Art. 53. Os animais isolados ou em grupos só podem circular nas vias quando
conduzidos por um guia, observado o seguinte:
I - para facilitar os deslocamentos, os rebanhos deverão ser divididos em grupos de
tamanho moderado e separados uns dos outros por espaços suficientes para não obstruir o
trânsito;
II - os animais que circularem pela pista de rolamento deverão ser mantidos junto ao
bordo da pista.

Art. 54. Os condutores de motocicletas, motonetas e ciclomotores só poderão circular
nas vias:
I - utilizando capacete de segurança, com viseira ou óculos protetores;
II - segurando o guidom com as duas mãos;
III - usando vestuário de proteção, de acordo com as especificações do CONTRAN.

Art. 55. Os passageiros de motocicletas, motonetas e ciclomotores só poderão ser
transportados:
I - utilizando capacete de segurança;
II - em carro lateral acoplado aos veículos ou em assento suplementar atrás do
condutor;
III - usando vestuário de proteção, de acordo com as especificações do CONTRAN.

Art. 56. (VETADO)

Art. 57. Os ciclomotores devem ser conduzidos pela direita da pista de rolamento,
preferencialmente no centro da faixa mais à direita ou no bordo direito da pista sempre que não
houver acostamento ou faixa própria a eles destinada, proibida a sua circulação nas vias de
trânsito rápido e sobre as calçadas das vias urbanas.
Parágrafo único. Quando uma via comportar duas ou mais faixas de trânsito e a da
direita for destinada ao uso exclusivo de outro tipo de veículo, os ciclomotores deverão circular
pela faixa adjacente à da direita.

## Contrato de redação

1. Produza **10 questões** com IDs exatamente `AT-CTB-091` … `AT-CTB-100`.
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

Grave um JSON em `drafts/CTB-09.json` com esta forma:

```json
{
  "lote": "CTB-09",
  "topic_key": "CTB-09",
  "lesson": {
    "title": "CTB-09 — Vias internas, tração animal, animais e motocicletas",
    "content_markdown": "# ...\n\n## Carrossel\n- AT-CTB-091\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  },
  "questions": [
    {
      "id": "AT-CTB-091",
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
