# Harrison's 20th — homologação sintética das 10 seções

**Data:** 07/11/2026. **Branch:** `prep/pmpe-harrisons-20th-2026-11-07`.

**CI PASS:** https://github.com/luandev93/aprova/actions/runs/42426135420

## Estrutura verificada no PostgreSQL descartável

| Seção | Questões |
|---|---:|
| I | 156 |
| II | 95 |
| III | 286 |
| IV | 171 |
| V | 95 |
| VI | 46 |
| VII | 118 |
| VIII | 95 |
| IX | 123 |
| X | 96 |
| **Total** | **1.281** |

- Arquivos editoriais de entrada: **57**; o lote `BATCH_030_KEEP_SECTION_VI.json` é excluído por ser agregado obsoleto.
- Arquivos derivados, gerados sob demanda: **10**, um por seção, todos `PREPARED_QA`.
- Curso descartável: **não publicado**, com 10 disciplinas e 10 aulas (uma para cada seção).
- **1.281** questões inativas, sem aprovação editorial; **6.405** alternativas; **0** tentativas de usuários.
- Repetição da importação: **1.281** questões reconhecidas, **0** duplicatas gravadas.
- Alteração proposital de texto em questão já importada: **recusada**.
- Integração de catálogo/figuras, controle de acesso e typecheck do frontend: testes automatizados **PASS**.

## Limite desta evidência

CI usa PostgreSQL 16 descartável dentro do GitHub Actions. **Não equivale a homologação real na infraestrutura GCP.** O upload dos 119 PNGs no bucket privado, a estrutura em banco staging, testes visuais com perfis reais e revisão de conteúdo/fidelidade ainda não foram realizados. A publicação permanece sem aprovação. Não criar nem alterar matrículas ou progresso dos usuários.

## Artefatos de código

- `scripts/harrison_sectionize.py`: criação determinística de 10 lotes por prefixo do ID.
- `scripts/test_harrison_sectionize.py`: valida esquema, duplicações, contagens, estados editoriais e preservação dos lotes.
- `.github/workflows/validate-harrison-import.yml`: validação de todas as etapas em base descartável.
