# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status: **Estrutura hierárquica indexada; primeira aula-piloto redigida para revisão**  
Produção: **intocada; nenhum deploy executado ou autorizado**

## Inventário da fonte
- Fonte canônica: `Harrison’s Principles of Internal Medicine 22E.pdf`, 22ª edição (2025), 4.273 páginas físicas.
- Sumário: páginas físicas 7–18.
- 20 partes e 505 capítulos indexados.
- 58 seções extraídas e associadas aos intervalos de capítulos; 505/505 capítulos associados a uma parte. 65 capítulos não têm seção explícita associada no sumário, em geral por pertencerem a partes sem subdivisão detectada; a hierarquia extraída ainda exige revisão amostral.
- Arquivos: `manifest.json`, `chapter-index.json`, `section-index.json`.

## Aula-piloto editorial
- Arquivo: `content/medicina-harrison/lessons/MH-01-CH001-pratica-da-medicina.md`.
- Unidade: MH-01 — The Profession of Medicine.
- Capítulo 1: “The Practice of Medicine”.
- Conteúdo: objetivos de aprendizagem, síntese autoral, competências clínicas, gestão do cuidado, relação profissional–paciente, tecnologia, resumo e 5 questões próprias com alternativas A–E e justificativas.
- Estado: **rascunho para revisão**. Não importado, não publicado e não disponibilizado a alunos.
- Referência física inicial confirmada: o capítulo começa na página física 44 do PDF e corresponde à página impressa 1; a faixa final de páginas impressas precisa ser conferida antes de fechar a referência bibliográfica.
- Manifesto editorial: `content/medicina-harrison/lesson-manifest.json`.

## Progresso
- [x] Branch exclusiva.
- [x] Mapear as 20 partes.
- [x] Indexar 505 capítulos.
- [x] Extrair 58 seções e relacionar capítulos à hierarquia.
- [x] Auditar arquitetura inicial de catálogo e permissões.
- [x] Preparar migração isolada do módulo (não executada).
- [x] Redigir primeira aula-piloto autoral com 5 questões.
- [ ] Auditar títulos e hierarquia do índice contra o PDF.
- [ ] Conferir referência e limites de páginas da aula-piloto.
- [ ] Revisar cientificamente a aula e gabaritos.
- [ ] Catalogar figuras/tabelas com página física e direitos/licença.
- [ ] Definir e testar pipeline de extração/limpeza por lotes.
- [ ] Integrar frontend e validar acesso autorizado/negado.
- [ ] Auditoria final e autorização expressa para release manual.

**Progresso: 7 de 13 marcos de preparação/editorial (54%).** A aula-piloto é um rascunho, não conteúdo concluído ou pronto para publicação.

## Controle de acesso e implantação
- Catálogo: `apps/web/src/app/courses/page.tsx`.
- Painel de liberação por módulo: `apps/web/src/app/admin/access/page.tsx`.
- Navegação: `apps/web/src/components/app-shell.tsx`.
- Gate do servidor: `apps/api/internal/httpserver/student_modules.go` e `course_study.go` exigem módulo ativo, concessão em `user_modules` e curso publicado.
- Migração preparada: `apps/api/db/migrations/000021_medicina_harrison_module.up.sql` e `.down.sql`; não executada.
- Nenhuma mudança de frontend, handler de API, banco ou produção foi aplicada.

## Próximas etapas
1. Validar o índice e a referência bibliográfica da aula-piloto.
2. Fazer revisão científica/editorial da aula e das questões.
3. Criar checklist de extração, limpeza, verificação de páginas e tratamento de tabelas/figuras.
4. Avançar para os capítulos seguintes em lotes com checkpoints verificáveis.
5. Só integrar/publicar após revisão e autorização expressa.

## Restrições permanentes
- Trabalhar exclusivamente em `content/medicina-harrison-brightspace`.
- Não tocar em `content/livro-enfermagem-brightspace`.
- Não executar deploy ou migração no banco sem autorização.
- Manter o módulo fechado por padrão e usar autorização explícita do admin.
- Cada commit atualiza este status; nenhuma aula recebe status de concluída sem revisão.

## Registro
- 2026-10-25 — Inventário das 20 partes e 505 capítulos.
- 2026-10-25 — Hierarquia de 58 seções extraída e associada aos capítulos.
- 2026-10-25 — Aula-piloto do Capítulo 1 redigida para revisão; 5 questões próprias incluídas.
