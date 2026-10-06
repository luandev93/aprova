# SPEC — EBSERH / HU Brasil — FGV — Concurso Nacional 2027

## Missão
Preparar o APROVA para o próximo Concurso Nacional da EBSERH/HU Brasil com abordagem **corpus-first**, pesquisa empírica da FGV, rastreabilidade integral e gates formais. Esta frente é de RESEARCH + CONTENT + VALIDATION. Não altera produção.

## Escopo e estado
- organização alvo: Empresa Brasileira de Serviços Hospitalares, atualmente denominada HU Brasil;
- organizadora esperada: Fundação Getulio Vargas (FGV);
- cronologia de trabalho: 2027, sustentada por informações públicas recentes sobre a preparação do certame;
- edital novo: **não publicado/localizado como edital definitivo nesta abertura**;
- cargos, especialidades, vagas, requisitos, disciplinas, pesos e número de questões: **não definidos nesta fase**.

Nada histórico será apresentado como estrutura definitiva do novo concurso.

## Taxonomia de evidência
Toda afirmação pré-edital deve usar um dos estados:
- `CONFIRMED`: fonte oficial/primária adequada arquivada ou referenciada;
- `HISTORICAL`: dado verdadeiro de concurso anterior;
- `INFERENCE`: conclusão sustentada por evidência, mas não oficial;
- `EDITORIAL_HYPOTHESIS`: hipótese para priorização editorial;
- `PENDING_OFFICIAL_CONFIRMATION`: ainda depende de fonte oficial suficiente.

## Princípios editoriais
Cobertura integral do edital quando publicado; fidelidade cognitiva à FGV; rastreabilidade; atualização normativa; originalidade; poder discriminativo; baixa ambiguidade; utilidade pedagógica; ausência de pistas; imprevisibilidade de gabarito; anti-reuso; controle de versões; segurança de produção.

## Arquitetura documental
Documentos da frente vivem em `docs/ebserh-fgv-2027/`. STATUS e HANDOFF são obrigatórios em todo checkpoint significativo. Ledgers separam prova localizada, questão extraída, questão verificada e questão publicável.

## Lifecycle de conteúdo
`DISCOVERED -> EXTRACTED -> VERIFIED -> REVIEWED -> PUBLISHABLE`, com `BLOCKED` disponível em qualquer etapa.

Questões inéditas: `DRAFTED -> DOMAIN_REVIEW -> EDITORIAL_REVIEW -> ANSWER_KEY_AUDIT -> ANTI_REUSE -> ANTI_PREDICTABILITY -> RED_TEAM -> VALIDATED`.

## Hard stops
1. Não iniciar autoria massiva antes do corpus calibrador mínimo e do blueprint empírico.
2. Ao surgir o edital novo, interromper autoria, arquivar/hashear a fonte, auditar retificações, reconstruir matriz e currículo e invalidar hipóteses incompatíveis.
3. Nenhuma questão técnica de saúde avança sem revisão especializada e fonte vigente.
4. `HIGH/CRITICAL` em anti-reuse bloqueia candidate.
5. `S0/S1` no red team bloqueia candidate.
6. Candidate depende de todos os gates prévios com evidência.

## Estratégia pré-edital
1. confirmar o estado oficial do certame;
2. catalogar EBSERH+FGV 2024/2025 e Área Médica 2026;
3. localizar provas e gabaritos oficiais;
4. medir empiricamente estilo, dificuldade, formatos e distratores;
5. construir `PREDICTIVE_BLUEPRINT.md` apenas como priorização;
6. preparar matrizes e padrões por área sem inventar o novo edital.

## Estratégia pós-edital
1. checksum e arquivamento do edital/anexos;
2. `RETIFICATION_LOG` e auditoria de versões;
3. decomposição literal do conteúdo em `EDITAL_MATRIX`;
4. reconstrução do `CURRICULUM_MAP`;
5. recalibração do blueprint;
6. autorização explícita de autoria por gates.

## Política de publicação
Esta branch não executa migration, importação real, alteração de Cloud Run, tráfego ou banco produtivo. Mesmo depois de todos os gates, o curso entra com `is_published=false` e estado `READY_FOR_PUBLICATION`. Publicação exige ordem expressa do usuário.
