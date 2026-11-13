# Brief de lote — CTB-16

**Curso:** Agente de Trânsito — Trindade/PE, Edital 001/2026 (Igeduc).
**Disciplina:** Conhecimentos Profissionais — Código de Trânsito Brasileiro.
**Aula:** CTB-16 — Engenharia de tráfego, operação e fiscalização.
**Chave de tópico:** `CTB-16`.
**IDs reservados:** `AT-CTB-163` a `AT-CTB-171` (9 questões).
**Fonte primária:** Lei 9.503/1997, texto compilado da Câmara dos Deputados, atualizado até a Lei 15.428/2026.

## Objetivo da aula

Ao terminar, o aluno deve resolver o carrossel aplicando a regra, suas condições e
suas exceções. A aula explica o suficiente para cada questão do carrossel e nada
além do que o edital cobra.

## Pontos que a aula deve ensinar

Normas do CONTRAN para soluções de engenharia; anuência prévia para polos atrativos; obstáculos na via; obras e eventos; operação e fiscalização.

## Texto legal vigente (fonte oficial conferida)

Art. 91. O CONTRAN estabelecerá as normas e regulamentos a serem adotados em
todo o território nacional quando da implementação das soluções adotadas pela Engenharia de
Tráfego, assim como padrões a serem praticados por todos os órgãos e entidades do Sistema
Nacional de Trânsito.

Art. 92. (VETADO)

Art. 93. Nenhum projeto de edificação que possa transformar-se em pólo atrativo de
trânsito poderá ser aprovado sem prévia anuência do órgão ou entidade com circunscrição sobre a
via e sem que do projeto conste área para estacionamento e indicação das vias de acesso
adequadas.

Art. 94. Qualquer obstáculo à livre circulação e à segurança de veículos e pedestres,
tanto na via quanto na calçada, caso não possa ser retirado, deve ser devida e imediatamente
sinalizado.
Parágrafo único. É proibida a utilização das ondulações transversais e de
sonorizadores como redutores de velocidade, salvo em casos especiais definidos pelo órgão ou
entidade competente, nos padrões e critérios estabelecidos pelo CONTRAN.

Art. 95. Nenhuma obra ou evento que possa perturbar ou interromper a livre
circulação de veículos e pedestres, ou colocar em risco sua segurança, será iniciada sem
permissão prévia do órgão ou entidade de trânsito com circunscrição sobre a via.
§ 1º A obrigação de sinalizar é do responsável pela execução ou manutenção da obra
ou do evento.
§ 2º Salvo em casos de emergência, a autoridade de trânsito com circunscrição sobre
a via avisará a comunidade, por intermédio dos meios de comunicação social, com quarenta e
oito horas de antecedência, de qualquer interdição da via, indicando-se os caminhos alternativos a
serem utilizados.
§ 3º O descumprimento do disposto neste artigo será punido com multa de R$ 81,35
(oitenta e um reais e trinta e cinco centavos) a R$ 488,10 (quatrocentos e oitenta e oito reais e dez
centavos), independentemente das cominações cíveis e penais cabíveis, além de multa diária no
mesmo valor até a regularização da situação, a partir do prazo final concedido pela autoridade de
trânsito, levando-se em consideração a dimensão da obra ou do evento e o prejuízo causado ao
trânsito. (Parágrafo com redação dada pela Lei nº 13.281, de 4/5/2016, publicada no DOU de
5/5/2016, em vigor 180 dias após a publicação)
§ 4º Ao servidor público responsável pela inobservância de qualquer das normas
previstas neste e nos arts. 93 e 94, a autoridade de trânsito aplicará multa diária na base de
cinqüenta por cento do dia de vencimento ou remuneração devida enquanto permanecer a
irregularidade.
CAPÍTULO IX
DOS VEÍCULOS
Seção I
Disposições Gerais

## Contrato de redação

1. Produza **9 questões** com IDs exatamente `AT-CTB-163` … `AT-CTB-171`.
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

Grave um JSON em `drafts/CTB-16.json` com esta forma:

```json
{
  "lote": "CTB-16",
  "topic_key": "CTB-16",
  "lesson": {
    "title": "CTB-16 — Engenharia de tráfego, operação e fiscalização",
    "content_markdown": "# ...\n\n## Carrossel\n- AT-CTB-163\n- ...",
    "taught_points": ["regra X", "exceção Y"]
  },
  "questions": [
    {
      "id": "AT-CTB-163",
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
