# ACS no método APROVADO

Método (padrão definido pelo LUAN em 21/12): **matéria → submatéria → banco
de questões**. Não há texto de aula antes das questões. O aluno escolhe a
alternativa, clica em **Responder**, e embaixo aparecem o resultado e o
**comentário em formato de aula**: gabarito, **Regra** (o porquê da
resposta), análise das alternativas (quando o comentário de origem a traz) e
**Macete e dicas** (quando houver). O progresso de cada submatéria
(respondidas e acertos) aparece na lista. Visual, paleta e componentes do APROVA não mudaram; o curso
usa `teaching_method: QUESTOES_PRIMEIRO`, e as submatérias são os tópicos do
edital (as antigas "Aula 01 — ..." sem o prefixo).

O formato é aplicado pelo script, sem acrescentar conteúdo. Dos 3.259
comentários, 306 não trazem regra (só analisam as alternativas), 1.672 têm
menos de 200 caracteres de explicação e 21 trazem macete ou dica explícitos: para virarem uma aula de verdade precisam ser
ampliados por um autor (com revisão do RT), o que ainda não foi feito.

## Números (manifesto `content/acs-trindade-pe-2026-v3.json`)

| Matéria | Provas anteriores | Inéditas APROVA | Total |
|---|---:|---:|---:|
| Língua Portuguesa | 623 | 183 | 806 |
| Informática | 1.597 | 196 | 1.793 |
| Conhecimentos Profissionais de ACS | 0 | 259 | 259 |
| Saúde Pública | 0 | 401 | 401 |
| **Total** | **2.220** | **1.039** | **3.259** |

Das 2.220, 2.209 entram como `OFICIAL_OUTRA_BANCA` (selo "Já caiu em prova"
com banca/órgão/ano) e 11 como `LEGADO_NAO_OFICIAL` (fonte marcada como
adaptada ou sem fonte). Detalhe por aula em
`content/acs-trindade-pe-2026-metodo-aprovado-report.json`.

## Suposições registradas

1. Base: ramo `fix/harrison-frontend-polish-2026-11-14` (o mais novo; contém a
   integração de produção de 10/11 e o conteúdo de ACS).
2. Só entram questões do APROVADO de múltipla escolha com 5 alternativas (A–E),
   pontuáveis, com gabarito e comentário: é o formato da prova IGEDUC. Ficaram
   fora 1.296 certo/errado, 840 de 4 alternativas, 16 discursivas, 8 que
   dependem de imagem e as sem gabarito/comentário.
3. Usados os dados do APROVADO **já corrigidos pelo QA** (patch de 21/12).
4. Cada questão foi colocada na aula do tópico do edital por aula de origem e
   palavras-chave (ex.: "crase" → Aula 07). É uma classificação automática:
   alguns casos de fronteira podem cair na aula vizinha; o `-sync` permite
   mover sem perder progresso.
5. Conteúdos do APROVADO fora do edital de ACS não entraram (classes de
   palavras, verbos, sintaxe, formação de palavras, variação linguística,
   figuras e funções da linguagem): 387 questões de Português.
6. Raciocínio Lógico **não está no edital de ACS** de Trindade; fica para os
   cursos que o pedirem.
7. Banca/órgão/ano vêm da linha de fonte do APROVADO, separada por regra
   simples; em alguns casos o "órgão" aparece no lugar da banca. O texto
   original fica em `exam_title`.
8. `difficulty` = `MEDIO` para todas as questões importadas (o APROVADO não
   classifica dificuldade).

## O que não tem fonte (não foi inventado)

- **Conhecimentos Profissionais de ACS e Saúde Pública**: nenhuma questão de
  prova anterior em nenhum dos dois repositórios. Seguem as 660 inéditas
  APROVA, sinalizadas como "Questão inédita APROVA". Para completar o método é
  preciso um banco de provas de ACS/Saúde Pública com gabarito definitivo
  (ex.: IGEDUC Salgueiro 2026, já mapeada em
  `content/acs-trindade-pe-2026-official-question-map.json`, mas só com
  gabarito, sem enunciados).
- As 10 questões IGEDUC de Salgueiro mapeadas não têm enunciado no repositório.
