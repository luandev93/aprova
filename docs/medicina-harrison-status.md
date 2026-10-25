# APROVA — Medicina Harrison
## Status persistente do projeto

Última atualização: 2026-10-25  
Branch de trabalho: `content/medicina-harrison-brightspace`  
Repositório: `luandev93/aprova`  
Status geral: **Fase 1 — inventário e planejamento**  
Produção: **intocada; nenhum deploy autorizado ou executado**

## Objetivo
Criar um módulo independente chamado **Medicina Harrison**, dentro da mesma área de navegação do APROVA em que aparece a Gramática Simplificada, mas sem misturar conteúdos ou lógica pedagógica. A entrada e o conteúdo devem depender de autorização explícita do administrador. O frontend terá inspiração no D2L Brightspace.

## Fonte recebida
- Arquivo: `Harrison’s Principles of Internal Medicine 22E.pdf`
- Edição: 22ª, 2025
- Extensão inspecionada: 4.273 páginas; aproximadamente 281,8 MB.
- O sumário possui hierarquia de partes, seções e capítulos. A referência do usuário a “20 seções” precisa ser mapeada para a estrutura pretendida; não presumir 20 seções editoriais equivalentes sem conferir.
- O PDF é a fonte canônica para o escopo editorial autorizado. Não inventar páginas, dados, doses, referências ou recomendações.

## Barra de progresso por etapas
- [x] Branch específica criada.
- [ ] Inventariar o sumário completo e mapear a estrutura das 20 unidades pretendidas.
- [ ] Definir manifesto editorial e convenção de IDs/ordem.
- [ ] Preparar pipeline de extração, limpeza de cabeçalhos/rodapés/números de página e identificação de imagens/tabelas.
- [ ] Elaborar e revisar conteúdo didático autoral em português brasileiro, com terminologia médica consistente e validação clínica.
- [ ] Implementar módulo independente e navegação no frontend.
- [ ] Integrar o gate de acesso administrativo existente e testar acesso autorizado/negado.
- [ ] Auditar conteúdo, imagens, responsividade, segurança, permissões e regressões.
- [ ] Aguardar autorização expressa antes de qualquer release manual.

Progresso inicial: 1 de 8 etapas de preparação iniciada/concluída parcialmente; nenhuma aula contabilizada como pronta. O percentual exibido na conversa é um indicador de etapas, não de páginas ou capítulos processados.

## Plano de execução
1. **Inventário:** extrair sumário completo, identificar partes/seções/capítulos e esclarecer como isso se organiza nas 20 unidades desejadas.
2. **Manifesto:** registrar unidade, capítulos de origem, páginas do PDF, tópicos, figuras/tabelas associadas e estado editorial.
3. **Extração:** processar por lotes; remover números de página isolados, cabeçalhos/rodapés repetidos e resíduos de OCR. Não apagar números que tenham significado clínico, matemático, farmacológico ou de classificação.
4. **Edição didática:** construir explicações e sínteses originais, objetivos de aprendizagem, estrutura por tópicos, tabelas de comparação e questões autorais quando adequadas. Preservar o significado científico e distinguir conteúdo do livro de eventuais atualizações externas.
5. **Imagens:** catalogar figuras, diagramas e tabelas, com página de origem, legenda, relação com a aula e verificação de qualidade. Não redistribuir integralmente o livro ou suas figuras sem confirmação dos direitos/licença necessários.
6. **Integração:** módulo isolado chamado “Medicina Harrison”, dentro do menu existente, com acesso fechado por padrão e autorização do admin. Reutilizar mecanismos de permissão já existentes; confirmar a implementação antes de alterá-la.
7. **Validação:** comparar cada lote com o PDF de origem, revisar terminologia médica PT-BR, valores/unidades/doses, figuras e referências internas; executar testes de acesso e regressão.
8. **Release:** sempre manual, após autorização explícita do usuário. Não executar deploy automaticamente.

## Regras de segurança e continuidade
- Todas as alterações deste trabalho ficam na branch `content/medicina-harrison-brightspace`.
- Não alterar a branch de produção nem executar deploy sem autorização explícita.
- Não conceder acesso por padrão; testar usuários sem permissão e com permissão.
- Cada commit deste trabalho deve atualizar este arquivo com data, etapa concluída, artefatos criados, verificações executadas, pendências e próximo passo.
- Não marcar conteúdo como concluído sem artefato verificável e revisão.
- Ao retomar em outro chat, ler primeiro este arquivo e conferir o histórico de commits da branch.

## Registro de commits
- 2026-10-25 — Inicialização do handoff persistente e plano de execução. O trabalho editorial e a integração ainda não foram executados.
