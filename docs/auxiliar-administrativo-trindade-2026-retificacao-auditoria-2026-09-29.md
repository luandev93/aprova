# Retificação editorial e técnica — 29/09/2026

Branch: `content/auxiliar-administrativo-trindade-2026`. Escopo: leitura dos 59 arquivos tópicos (1.200 questões) e dos oito manifestos v3 mais seis arquivos de desafio-simulado (8.869 questões versionadas). Nenhuma consulta ao PostgreSQL de produção; as 50 questões de calibração não entram nas estatísticas abaixo.

## Correção do comparador

O bloqueio de alternativas/enunciados repetidos agora preserva NFC, maiúsculas, acentos e pontuação, condensando somente espaços. Acentuação, crase, pontuação e caixa podem constituir a própria resposta. A normalização ampla permanece somente na triagem lexical do acervo versionado. Inspeção dos 1.200 tópicos com a igualdade estrita: zero pares de alternativas literalmente repetidas. Um par de enunciados idênticos (CN-015/CR-004) foi diferenciado com contexto. A caixa diferente em ORT-025 constitui distinção válida, não duplicata.

## Acervo versionado

A comparação de enunciados normalizados encontrou inicialmente quatro itens com colisão exata no texto do comando: INF-KEY-006, POR-CN-025, POR-CR-013 e POR-ORT-004. Os quatro comandos eram genéricos e foram especificados, sem trocar gabaritos. Em POR-CR-013, a instrução original pedia uma crase correta enquanto a opção defensável era `frente a frente`, sem crase; a pergunta foi corrigida para avaliar a grafia da expressão. Isso exige revisão humana da unicidade da resposta.

O comparador lexical (Jaccard de tokens >= 0,55) sinalizou **147 pares envolvendo 43 itens** antes dessas retificações. Cada par precisa de decisão editorial sobre operação cognitiva, alternativas e fundamento. Muitos comandos genéricos elevam a similaridade sem que o objeto da pergunta coincida, mas a triagem não pode ser aprovada automaticamente. Reexecutar o script após estas edições e conservar o relatório integral.

## Viés de comprimento da alternativa correta

Métrica exploratória por questão: comprimento em caracteres da correta dividido pela média do comprimento das quatro erradas. Não é, por si só, prova de que o gabarito pode ser inferido em cada item; mostra o padrão agregado. Uma correta mais de 25% maior que a média dos distratores ocorre em:

| Disciplina | Itens | Razão média | >1,25 | >1,50 |
|---|---:|---:|---:|---:|
| Conhecimentos Profissionais | 480 | 2,655 | 452 | 434 |
| Direito Administrativo | 300 | 2,627 | 264 | 252 |
| Informática | 180 | 1,493 | 107 | 70 |
| Língua Portuguesa | 240 | 1,169 | 52 | 36 |

Na amostra lida de 18 questões (três primeiras de cada um dos três primeiros tópicos de CP e DA), o padrão é visível: a correta costuma reunir regra e ressalva, enquanto os erros são absolutos ou caricaturais. Exemplos: ATD-001, ATD-006, PROT-001, AG-001, ATO-003. A revisão deverá reescrever distratores como alternativas plausíveis e comparáveis em informação, preservando uma única correta. Não aplicar alongamento automático, pois isso criaria outro sinal e poderia introduzir ambiguidades.

## Gate e continuidade

- Questões produzidas: 1.200 tópicas + 50 de calibração, todas `PENDENTE`.
- Questões aprovadas globalmente: **0/1.000**.
- Bloqueios: revisão dos 43 itens lexicais, viés sistemático sobretudo nos 780 itens CP/DA, auditoria semântica e normativa, baseline real de produção sem PII, teste isolado e relatório de execução do script após as correções.
- Migration: copiar a 000026 de Médico Plantonista aplicada na linha de produção e reservar 000027 para Auxiliar; conferir `schema_migrations` em leitura antes de qualquer aplicação. **Nenhuma migration executada.**
- Sem manifesto final, importação, publicação ou deploy.
