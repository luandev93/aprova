# Brief de lote — CTB-08

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** Conhecimentos Profissionais — Código de Trânsito Brasileiro.
**Aula:** CTB-08 — Parada, estacionamento e operações de carga.
**Chave de tópico:** `CTB-08`.
**IDs reservados:** `AT-CTB-080` a `AT-CTB-090` (11 questões).
**Fonte primária:** Lei 9.503/1997, texto compilado da Câmara dos Deputados, atualizado até a Lei 15.428/2026.

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

Imobilização temporária e sinalização; parada mínima; posicionamento no sentido do fluxo; abertura de portas; uso de faixas laterais de domínio; distinção entre parada, estacionamento e operação de carga/descarga.

## Texto legal vigente (fonte oficial conferida)

Art. 46. Sempre que for necessária a imobilização temporária de um veículo no leito
viário, em situação de emergência, deverá ser providenciada a imediata sinalização de
advertência, na forma estabelecida pelo CONTRAN.

Art. 47. Quando proibido o estacionamento na via, a parada deverá restringir-se ao
tempo indispensável para embarque ou desembarque de passageiros, desde que não interrompa
ou perturbe o fluxo de veículos ou a locomoção de pedestres.
Parágrafo único. A operação de carga ou descarga será regulamentada pelo órgão ou
entidade com circunscrição sobre a via e é considerada estacionamento.

Art. 48. Nas paradas, operações de carga ou descarga e nos estacionamentos, o
veículo deverá ser posicionado no sentido do fluxo, paralelo ao bordo da pista de rolamento e
junto à guia da calçada (meio-fio), admitidas as exceções devidamente sinalizadas.
§ 1º Nas vias providas de acostamento, os veículos parados, estacionados ou em
operação de carga ou descarga deverão estar situados fora da pista de rolamento.
§ 2º O estacionamento dos veículos motorizados de duas rodas será feito em posição
perpendicular à guia da calçada (meio-fio) e junto a ela, salvo quando houver sinalização que
determine outra condição.
§ 3º O estacionamento dos veículos sem abandono do condutor poderá ser feito
somente nos locais previstos neste Código ou naqueles regulamentados por sinalização
específica.

Art. 49. O condutor e os passageiros não deverão abrir a porta do veículo, deixá-la
aberta ou descer do veículo sem antes se certificarem de que isso não constitui perigo para eles e
para outros usuários da via.
Parágrafo único. O embarque e o desembarque devem ocorrer sempre do lado da
calçada, exceto para o condutor.

Art. 50. O uso de faixas laterais de domínio e das áreas adjacentes às estradas e
rodovias obedecerá às condições de segurança do trânsito estabelecidas pelo órgão ou entidade
com circunscrição sobre a via.

## Contrato de redação

1. Produza **11 questões** com IDs exatamente `AT-CTB-080` … `AT-CTB-090`.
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

Grave um JSON em `drafts/CTB-08.json` com esta forma:

```json
{
  "lote": "CTB-08",
  "topic_key": "CTB-08",
  "lesson": {
    "title": "CTB-08 — Parada, estacionamento e operações de carga",
    "content_markdown": "# ...\n\n## Carrossel\n- AT-CTB-080\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  },
  "questions": [
    {
      "id": "AT-CTB-080",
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
