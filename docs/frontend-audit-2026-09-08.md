# APROVA — Auditoria de frontend

**Data:** 2026-09-08  
**Escopo:** `apps/web`, branch `claude/aprova-app-structure-build-sjjy5p`  
**Método:** inspeção estática dos fluxos do aluno e do admin. Nenhum deploy foi executado.

## Resultado executivo

A auditoria encontrou falhas funcionais e de acessibilidade que poderiam gerar
conteúdo inválido, submissões duplicadas, divergência de hidratação e uso
inadequado em telas pequenas. As correções abaixo preservam a arquitetura e a
UX oficial.

| Severidade | Área | Achado | Tratamento |
|---|---|---|---|
| Alta | Admin/questões | formulário permitia quantidade livre de alternativas e múltiplos gabaritos, contrariando API e importador | corrigido: cinco alternativas fixas, escolha exclusiva e validação |
| Média | Login/admin | ações assíncronas aceitavam submissões repetidas | corrigido: estado de envio e controles desabilitados |
| Média | Shell | relógio iniciava durante a renderização e podia divergir na hidratação | corrigido: valor inicial estável e atualização após montagem |
| Média | Mobile | menu não fechava por Escape nem obrigatoriamente após mudança de rota | corrigido |
| Média | Simulados | grade fixa de três colunas comprometia telas estreitas | corrigido: 3/2/1 colunas |
| Média | Acessibilidade | ausência de foco global visível e de redução de movimento | corrigido |
| Baixa | Metadados | descrição ainda mencionava “metas”, rota removida | corrigido |
| Média | Admin | existem rotas equivalentes `/admin/access` e `/admin/acesso` | pendente de consolidação após confirmar consumidores |
| Alta | Admin | ações destrutivas não possuem diálogo acessível consistente | pendente; requer teste dos fluxos de exclusão |
| Alta | Autorização | visibilidade administrativa no shell ainda deriva de e-mail | pendente; a autorização definitiva deve usar `users.role` no backend |
| Média | QA | não existe suíte frontend dedicada | pendente |

## Contratos preservados

- menu do aluno na ordem: Meu Perfil, Página Inicial, Cursos, Matérias,
  Simulados;
- tema somente em Meu Perfil;
- relógio fixo no topo;
- sidebar recolhível no desktop e overlay no mobile;
- módulos liberados antes do catálogo;
- sem implementação fictícia do backend de simulados;
- sem alterações de infraestrutura, publicação ou deploy.

## Verificações obrigatórias antes do release

1. instalar as dependências a partir do lockfile em checkout limpo;
2. executar `npm run lint` e `npm run build` em `apps/web`;
3. testar login válido/inválido e bloqueio de duplo envio;
4. testar navegação por teclado, foco visível e fechamento do menu por Escape;
5. testar criação/edição de questão com exatamente um gabarito;
6. testar larguras mobile, tablet e desktop;
7. testar temas automático, claro e escuro;
8. executar smoke test autenticado dos fluxos módulo → curso → disciplina →
   aula → questões.

## Limite desta auditoria

O runtime desta sessão não possuía um checkout autenticado completo com
`node_modules`; portanto, lint e build não foram executados. Essa limitação
está registrada para impedir que a inspeção estática seja tratada como
certificação de release. O deploy permanece bloqueado.
