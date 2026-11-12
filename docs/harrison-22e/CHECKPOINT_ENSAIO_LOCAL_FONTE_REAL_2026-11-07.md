# Harrison 22E — verificação local com as quatro fontes originais

Data local: **07/11/2026**. Branch: `feat/harrison-22e-ava-staging-2026-11-07`.

## Estado das validações

**PostgreSQL de homologação com conteúdo real: ainda não executado.**
O container desta verificação não contém binários de servidor PostgreSQL; a instalação por repositório não foi possível (acesso DNS/apt indisponível). Não utilizar a base de produção como substituta.

Em paralelo, foi realizado um **ensaio offline independente em SQLite**, com o **conteúdo original** dos quatro ZIPs do usuário, sem qualquer conexão externa ou alteração nos ambientes da plataforma.

| Checagem | Resultado |
|---|---|
| SHA-256 dos quatro arquivos originais contra o manifesto | PASS |
| Arquivos Markdown | 20 partes, 29.502.577 bytes de texto |
| Linhas de fonte | 396.999 |
| Entradas de capítulos no índice | 505, únicas e consecutivas |
| Referências de PNG | 1.926, resolução e assinatura válidas |
| Primeira carga em SQLite descartável | 20 leituras integrais, 505 registros de índice |
| Segunda carga | 20 leituras inalteradas e 505 capítulos inalterados |
| Conflito artificial em conteúdo importado | Recusado, sem sobrescrever o original |
| Dados sintéticos preexistentes | Contagens de usuários, respostas e progresso inalteradas |
| Ativação e concessão de acesso | Módulo inativo; curso não publicado; zero concessões |
| Capítulos com limites do corpo aprovados | 0 (não inventar a segmentação) |
| Reprodução de PNG original no navegador local | PASS em visualizador offline, imagem 600×410 |
| Renderização responsiva no visualizador offline | PASS para desktop e celular |
| Teste real do frontend Next.js e API Go com os quatro ZIPs | NÃO EXECUTADO |
| PostgreSQL institucional/produção | NÃO ACESSADO |

A amostra visual foi produzida em `markdown-it` + Chromium **offline**, usando um visualizador de QA independente. Ela não certifica o frontend do APROVA nem as rotas reais de autenticação.

## Evidência automatizada do produto

Na branch, o GitHub Actions concluiu com sucesso a execução [#42435387175](https://github.com/luandev93/aprova/actions/runs/42435387175). O CI utiliza PostgreSQL 16 **descartável** e **conteúdo sintético**, valida as migrations até 000031, importação atômica, idempotência, integridade e compilação. Não usa os quatro ZIPs reais.

## Artefatos do ensaio

No ambiente de execução desta conversa foram gerados, separadamente do repositório GitHub:

- `harrison22e_ensaio_local.sqlite` — banco de prova, contém os 20 textos originais, sem mídias binárias.
- `harrison22e_resultado_ensaio_local.json` — resultado verificável do carregamento e invariantes.
- `harrison22e_static_qa_result.json` — prova do teste de renderização local.
- `harrison22e_static_qa_desktop.png` e `harrison22e_static_qa_mobile.png` — capturas do visualizador offline.
- `harrison22e_local_staging.py` e `harrison22e_offline_render.py` — scripts locais reproduzíveis.

**Nenhum texto ou PNG da obra foi enviado ao GitHub.** Os ZIPs originais permaneceram em leitura apenas.

## Próxima ação necessária

1. Em homologação isolada e autorizada, providenciar PostgreSQL e aplicar migrations até `000031` em banco novo e vazio.
2. Disponibilizar os quatro ZIPs originais num diretório privado/read-only, validar seus hashes e executar `scripts/harrison22e_import_bundle_staging.py --root <diretório> --apply --target staging`, com as variáveis de allowlist explícitas.
3. Confirmar no PostgreSQL: 20 disciplinas, 20 leituras, 505 entradas não segmentadas, zero questões fictícias e nenhum progresso de outro curso alterado.
4. Homologar o frontend real em navegadores desktop/mobile com conta sintética, permissões e imagens.
5. Revisar cientificamente/editorialmente e obter a autorização necessária para disponibilização da obra. Não autorizar publicação por inferência.

**Status dos oito marcos da missão: 5/8 (62,5%).** O ensaio local reduziu incerteza sobre os dados reais, mas não concluiu o marco PostgreSQL nem o teste E2E do aplicativo.

**Regras preservadas:** sem deploy; sem migrations na produção; sem liberação individual; sem alterações ou exclusão de histórico de aluno.
