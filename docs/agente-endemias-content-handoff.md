# APROVA — Handoff editorial: Agente de Combate às Endemias — Trindade/PE 2026

Atualizado em: 10/09/2026

## 1. Estado real verificado

- Branch editorial: `codex/agente-endemias-trindade-2026-content`.
- Branch-base: `claude/aprova-app-structure-build-sjjy5p`.
- Currículo: `content/agente-endemias-trindade-pe-2026-curriculum.json`.
- Estado: currículo versionado e todos os 20 tópicos profissionais concluídos em staging; conteúdo de ACE ainda não importado nem publicado.
- Farmacêutico permanece pausado na branch própria.
- Nenhum deploy, release ou importação de produção faz parte desta branch.

## 2. Autoridade editorial

A fonte principal é o Edital nº 001/2026 do Concurso Público do Município de Trindade/PE, publicado pelo Instituto IGEDUC.

- Página oficial: https://www.igeduc.org.br/informacoes/188/
- PDF oficial: https://anexos-r2.selecao.net.br/uploads/797/concursos/188/anexos/dfce1f12-1446-4219-9af9-e448700ba50b.pdf
- Conteúdo profissional de ACE: página 67 do PDF.
- O edital prevalece sobre cursos comerciais, resumos, apostilas e mapas complementares.

## 3. Dados do cargo

- Cargo: Agente de Combate às Endemias.
- Vagas: 23, sendo 21 de ampla concorrência e 2 para pessoas com deficiência.
- Jornada: 40 horas semanais.
- Vencimento: R$ 3.242,00.
- Escolaridade: ensino médio completo na data da posse.
- Requisito adicional: aprovação em Curso de Formação Inicial nos termos da Lei nº 11.350/2006.
- Formação inicial: 40 horas e caráter eliminatório.
- O cronograma geral lista 5 e 6 de dezembro de 2026. O dia específico do cargo deve permanecer `PENDING_CCI` até confirmação no Cartão de Confirmação de Inscrição ou comunicação oficial.

## 4. Matriz da prova

| Disciplina | Questões | Peso | Estratégia |
| --- | ---: | ---: | --- |
| Língua Portuguesa | 10 | 20% | Reaproveitar ACS |
| Informática | 10 | 20% | Reaproveitar ACS |
| Conhecimentos Profissionais — ACE | 15 | 30% | Produzir novo |
| Saúde Pública | 15 | 30% | Reaproveitar ACS |
| **Total** | **50** | **100%** | |

O reaproveitamento validado cobre 35 das 50 questões da matriz, ou 70% da prova. Em tópicos editoriais, são 44 tópicos reutilizados e 20 tópicos profissionais novos, totalizando 64. Neste corte, os 20 tópicos novos estão concluídos; a cobertura editorial é 64/64.

## 5. Regra de reaproveitamento

Reaproveitar do curso `acs-trindade-pe-2026`:

- 14 tópicos de Língua Portuguesa;
- 15 tópicos de Informática;
- 15 tópicos de Saúde Pública.

O reaproveitamento deve preservar aula, questões, alternativas, taxonomia, fontes, dificuldade, status de revisão e vínculos de tópico. Não duplicar arquivos de staging sem necessidade; o manifesto futuro deve referenciar/reutilizar o conteúdo canônico.

Não reaproveitar Conhecimentos Profissionais de ACS como se fosse conteúdo de ACE. Há interseções territoriais, mas atribuições, riscos, equipamentos e operações de controle vetorial exigem aulas próprias.

## 6. Conteúdo profissional novo — sequência oficial

1. Visitas domiciliares para identificação e controle de focos.
2. Inspeção de imóveis, terrenos, estabelecimentos e áreas de risco.
3. Identificação de criadouros e focos de vetores.
4. Eliminação, tratamento e controle de criadouros.
5. Controle químico, físico e mecânico de vetores.
6. Coleta e acondicionamento de amostras.
7. Orientação sobre prevenção de doenças transmitidas por vetores.
8. Identificação de riscos à saúde durante inspeções.
9. Busca ativa de focos e áreas com doenças e agravos.
10. Monitoramento de imóveis e áreas de risco.
11. Registro de visitas, inspeções, focos e medidas.
12. Formulários e sistemas de informação de vigilância.
13. Equipamentos, materiais e produtos de controle.
14. Equipamentos de proteção individual.
15. Armazenamento, transporte e uso seguro de produtos.
16. Campanhas de prevenção e controle de endemias.
17. Comunicação de riscos e ocorrências à equipe.
18. Orientação para eliminação de ambientes favoráveis a vetores.
19. Ações integradas de vigilância epidemiológica, ambiental e sanitária.
20. Trabalho integrado com a equipe de saúde.

## 7. Padrão obrigatório por tópico

Cada staging deve conter:

- recorte literal do tópico do edital;
- pesquisa atualizada de questões oficiais IGEDUC, priorizando ACE e anos recentes;
- referências oficiais/normativas verificáveis;
- aula robusta com conceito, operação, limites, segurança, pegadinhas e estratégia de resolução;
- banco inicial de 10 questões autorais quando as oficiais não puderem ser reproduzidas;
- cinco alternativas, exatamente uma correta;
- distribuição inicial aproximada de 3 fáceis, 4 médias e 3 difíceis;
- explicação pedagógica, tags múltiplas, dificuldade e `INEDITA_APROVA_VALIDADA`;
- metadados separados para questões oficiais, sem reprodução integral indevida.

## 8. Auditoria por outra IA

Antes de integrar o curso, outra IA deve auditar independentemente:

- aderência literal dos 64 tópicos ao edital;
- exatidão normativa e sanitária;
- segurança de procedimentos, produtos, EPI e controle vetorial;
- clareza e suficiência das aulas;
- ausência de ambiguidades nas questões;
- correção dos gabaritos;
- consistência de dificuldade, tags, fontes e taxonomia;
- compatibilidade do manifesto com o importador;
- ausência de regressão nos conteúdos reutilizados do ACS.

Achados devem ser classificados por severidade, corrigidos e revalidados. A auditoria não autoriza importação ou publicação.

## 9. Estados que não podem ser confundidos

- **Versionado no GitHub:** currículo e staging presentes na branch.
- **Configurado no Google Cloud:** recursos existentes, sem mudança por esta branch.
- **Publicado em produção:** somente após importação controlada e release autorizado.

No estado atual, o curso ACE não está importado nem publicado.

## 10. Progresso do staging

- Tópico 1 — visitas domiciliares e controle de focos: concluído, 10 questões.
- Tópico 2 — inspeção de imóveis e áreas de risco: concluído, 10 questões.
- Tópico 3 — identificação de criadouros e vetores: concluído, 10 questões.
- Tópico 4 — eliminação, tratamento e controle de criadouros: concluído, 10 questões.
- Tópico 5 — controle químico, físico e mecânico: concluído, 10 questões.
- Tópico 6 — coleta e acondicionamento de amostras: concluído, 10 questões.
- Tópico 7 — orientação e prevenção de doenças vetoriais: concluído, 10 questões.
- Tópico 8 — riscos à saúde durante inspeções: concluído, 10 questões.
- Tópico 9 — busca ativa de focos, doenças e agravos: concluído, 10 questões.
- Tópico 10 — monitoramento de imóveis e áreas de risco: concluído, 10 questões.
- Tópico 11 — registros de visitas, focos e medidas: concluído, 10 questões.
- Tópico 12 — formulários e sistemas de vigilância: concluído, 10 questões.
- Tópico 13 — equipamentos, materiais e produtos de campo: concluído, 10 questões.
- Tópico 14 — equipamentos de proteção individual: concluído, 10 questões.
- Tópico 15 — armazenamento, transporte e segurança de produtos: concluído, 10 questões.
- Tópico 16 — campanhas e ações de controle: concluído, 10 questões.
- Tópico 17 — comunicação de riscos à equipe: concluído, 10 questões.
- Tópico 18 — eliminação de ambientes favoráveis a vetores: concluído, 10 questões.
- Tópico 19 — vigilâncias epidemiológica, ambiental e sanitária integradas: concluído, 10 questões.
- Tópico 20 — trabalho integrado com a equipe: concluído, 10 questões.
- Validação aplicada: 10 questões por aula, cinco alternativas, uma correta e distribuição 3/4/3 por dificuldade.

## 11. Auditoria estrutural final

- 20 arquivos profissionais presentes e ordenados.
- 200 questões autorais, com 1.000 alternativas.
- IDs únicos: 200/200.
- Dificuldade: 60 fáceis, 80 médias e 60 difíceis.
- Cada questão possui cinco alternativas, posições 1–5 e exatamente uma correta.
- Todas possuem explicação e múltiplas tags.
- Aulas profissionais totalizam 93.696 caracteres; menor aula com 3.401 caracteres.
- Nenhum erro estrutural encontrado.

## 12. Estado de conclusão

O conteúdo programático está coberto em 64/64 tópicos: 44 reutilizados do ACS e 20 profissionais novos. O estado correto é `EDITORIAL_COMPLETE_PENDING_AI_AUDIT`.

Antes da integração, outra IA deve executar a revisão independente definida na seção 8. Depois disso, gerar/validar o manifesto v3 e somente importar ou publicar mediante autorização expressa. Deploy e importação permanecem fora do escopo.


## 13. Gerador do manifesto v3 e integração da branch

Foi adicionado o gerador `content/tools/build-ace-manifest.mjs`. Ele reaproveita diretamente os stagings canônicos de Português, Informática e Saúde Pública e combina esses conteúdos com os 20 stagings profissionais de ACE, sem copiar arquivos de staging.

Smoke test estrutural executado em 10/09/2026:

- 4 disciplinas;
- 64 aulas;
- 571 nós de taxonomia, incluindo tópicos principais e subtópicos derivados das tags;
- 640 questões;
- 3.200 alternativas;
- dificuldades presentes: `FACIL`, `MEDIO` e `DIFICIL`;
- todas as questões com `review_status=VALIDADA`;
- saída prevista: `content/agente-endemias-trindade-pe-2026-v3.json`.

O arquivo de saída não foi versionado neste corte: primeiro deve ocorrer a auditoria independente da seção 8. Depois das correções, executar o gerador e validar a saída com `content-import --dry-run` em ambiente com Go disponível.

O manifesto usa `module_slug=ace`. O importador não cria módulos: antes de uma importação controlada, confirmar que o módulo `ace` existe e está inativo no banco-alvo; se não existir, criá-lo pelo fluxo administrativo/migração apropriado, sem publicar o curso. Nesta sessão, a validação Go do importador não foi executada porque o ambiente local não possui o binário `go`; isso permanece um gate obrigatório, não um resultado presumido.

A comparação remota realizada em 10/09/2026 mostrou que esta branch editorial divergiu da branch canônica: contém os commits de ACE, mas também está atrás de mudanças posteriores da aplicação. Portanto, a integração deve partir da cabeça mais recente de `claude/aprova-app-structure-build-sjjy5p`, trazendo os commits editoriais de ACE de forma controlada. Não substituir a canônica pela branch editorial, não usar force push e executar a suíte antirregressão completa depois da integração.
