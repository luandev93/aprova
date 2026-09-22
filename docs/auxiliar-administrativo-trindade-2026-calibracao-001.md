# Auxiliar Administrativo — auditoria da calibração 001

Atualizado: 2026-09-22.
Branch: `content/auxiliar-administrativo-trindade-2026`.
Lote: `AUX-CAL-001`.

## Objetivo

Validar um lote pequeno antes da produção em escala. A amostra foi construída para reproduzir o **perfil de cobrança** observado no corpus IGEDUC — extensão, linguagem, contexto de repartição, combinação de assertivas, julgamento lógico, situações-problema e distratores — sem copiar enunciados, alternativas ou raciocínios distintivos de questões oficiais.

Os arquivos são deliberadamente marcados com `importable: false` e todas as questões permanecem `PENDENTE`. Este lote não foi enviado ao PostgreSQL.

## Arquivos

- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-portugues.json`
- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-informatica.json`
- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-conhecimentos-profissionais.json`
- `content/auxiliar-administrativo-trindade-2026/calibracao-lote-001-direito-administrativo.json`

## Contagem e cobertura

| Disciplina | Questões | Tópicos oficiais tocados |
|---|---:|---:|
| Língua Portuguesa | 10 | 9/9 |
| Informática | 10 | 12/15 |
| Conhecimentos Profissionais | 10 | 14/20 |
| Direito Administrativo | 10 | 13/15 |
| **Total** | **40** | **48/59** |

Tópicos ainda não tocados nesta amostra, sem significar ausência no curso final:
- Informática: AUX-INF-08, AUX-INF-11, AUX-INF-14;
- Conhecimentos Profissionais: AUX-CP-08, AUX-CP-09, AUX-CP-10, AUX-CP-11, AUX-CP-15, AUX-CP-17;
- Direito Administrativo: AUX-DA-01, AUX-DA-03.

## Integridade estrutural

Resultado da auditoria automática:
- 40/40 questões com exatamente cinco alternativas;
- 40/40 com exatamente uma correta;
- posições A–E completas e sem duplicidade;
- 40/40 com `review_status=PENDENTE`;
- 40/40 com `source_type=INEDITA_APROVA_VALIDADA`;
- zero enunciados duplicados dentro do lote;
- zero alternativas duplicadas dentro da mesma questão.

## Distribuição de dificuldade

- Fácil: 12/40 = **30%**;
- Médio: 16/40 = **40%**;
- Difícil: 12/40 = **30%**.

A classificação continua editorialmente revisável. O objetivo desta amostra foi testar também a faixa cognitiva antes de produzir centenas de itens.

## Distribuição de gabarito

- A: 8;
- B: 8;
- C: 8;
- D: 8;
- E: 8.

Sequência do lote:
`CAEBDBADCEDCBEAADEBCEBDACDCAEBBEACDCDBAE`

Maior sequência da mesma letra: **2**.

O balanceamento exato foi usado apenas como trava de calibração. Na produção final, a meta permanece aproximadamente 18%–22% por letra, sem impor alternância artificial.

## Viés por tamanho da alternativa correta

Após retificação do lote:
- tamanho médio da correta: **77,5 caracteres**;
- tamanho médio dos distratores: **66,5 caracteres**;
- razão média correta/distrator: **1,16**;
- nenhum item ficou fora da faixa de alerta usada nesta auditoria (<0,60 ou >1,65).

Foram retificados itens em que a alternativa correta inicialmente se destacava pelo tamanho. Também foram removidas duas formulações potencialmente ambíguas em Português antes do fechamento da amostra. As correções não alteraram o fundamento pretendido.

## Unicidade contra o acervo versionado

Comparação realizada contra:
- **7.753** questões dos oito manifests schema v3 principais;
- **1.116** questões dos arquivos `desafio-simulado`.

Resultados:
- duplicatas exatas normalizadas contra os oito manifests principais: **0**;
- duplicatas exatas normalizadas contra desafio-simulado: **0**;
- similaridade lexical por Jaccard >= 0,55 no enunciado ou no conjunto enunciado+alternativas: **0**, inclusive contra as 690 questões de Professor do Ensino Infantil adicionadas ao baseline;
- maior Jaccard observado no baseline anterior de sete manifests: **0,447** no enunciado e **0,382** no conjunto completo; no oitavo manifest (Professor do Ensino Infantil), máximos adicionais foram **0,222** e **0,260**, sem alerta;
- maior Jaccard observado contra desafio-simulado: **0,368** no enunciado e **0,378** no conjunto completo.

A similaridade automática é triagem, não certificação semântica. Revisão editorial continua obrigatória.

## Originalidade em relação às provas IGEDUC fornecidas

A primeira redação de alguns itens reproduzia de perto a **operação cognitiva** de questões de Parnamirim, embora com texto novo. Esses itens foram deliberadamente reestruturados antes de fechar o lote:
- coesão: de simples substituição pronominal para retomada nominal contextual;
- Word: de identificação isolada de “Comentários” para combinação `Controlar Alterações + Comentários`;
- Excel: de julgamento genérico sobre classificação para ordenação multinível em uma tabela de protocolos;
- backup incremental: de definição direta para reconstrução de uma cadeia de restauração;
- atendimento ao público: de orientação genérica para tratamento de orientações institucionais conflitantes.

Isso aplica a regra do handoff: trocar nomes, palavras ou ordem de alternativas não basta para caracterizar questão inédita.

## Fontes atuais

Informática:
- Microsoft Support para atalhos do Windows, Comentários no Word, classificação no Excel e backup do OneDrive.

Direito Administrativo:
- Constituição Federal compilada;
- Lei nº 14.133/2021;
- Lei nº 8.429/1992, texto compilado;
- Lei nº 9.784/1999.

Questões jurídicas com dependência normativa registram a fonte primária no próprio item. A redação legal deve ser reconferida no fechamento editorial antes da validação final.

## Gate deste lote

**Produzidas:** 40.
**PENDENTE:** 40.
**VALIDADA:** 0.
**BLOQUEADA:** 0.
**Importável:** não.
**Escrita no banco de produção:** não.

Próximo passo editorial:
1. revisão humana/técnica das 40;
2. corrigir ou bloquear qualquer ambiguidade;
3. somente depois promover itens aprovados a `VALIDADA`;
4. usar os padrões aprovados para iniciar lotes maiores por tópico.

A Fase 2 continua aberta até existir exportação real, sem dados pessoais, do PostgreSQL de produção e confirmação de `schema_migrations dirty=false`, módulos/slugs, `is_active`, fontes e questões de simulados efetivamente persistidas.
