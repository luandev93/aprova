# Relatório final — Farmacêutico Trindade/PE 2026

Data da auditoria: 18/09/2026  
Branch: `fix/farmaceutico-trindade-2026-retificacao-editorial`  
Edital: nº 001/2026 — Município de Trindade/PE — IGEDUC

## Resultado editorial

| Matéria | Questões | Peso relativo da prova | Gabarito A–E |
|---|---:|---:|---|
| Língua Portuguesa | 250 | 10 de 50 | 50 por alternativa |
| Legislação em Saúde | 250 | 10 de 50 | 50 por alternativa |
| Conhecimentos Profissionais — Farmácia | 350 | 15 de 50 | 70 por alternativa |
| Saúde Pública | 350 | 15 de 50 | 70 por alternativa |
| **Total** | **1.200** | **50 de 50** | **240 por alternativa** |

## Qualidade e integridade

- 48 aulas alinhadas aos 48 tópicos do conteúdo programático.
- Menor aula: 4.132 caracteres.
- 794 questões difíceis (66,2% do banco).
- Zero duplicidades exatas dentro do curso.
- Zero questões estruturalmente inválidas.
- Cinco alternativas e um único gabarito em todas as questões.
- Zero alertas de alternativa correta destacada pelo comprimento após revisão.
- Repetição natural da letra anterior entre 16,3% e 18,9%, conforme a matéria.
- Sequência máxima de três gabaritos iguais.
- Ausência de alternância forçada e ciclos periódicos.
- Limite de reaproveitamento literal entre cursos: 0%.

## Modelo editorial das questões novas

As 576 questões acrescentadas são itens difíceis de análise de erro. Cada questão apresenta uma resposta plausível, porém incorreta, vinculada a um conceito já validado na aula, e exige que o estudante reconheça a falha técnica. O formato trabalha leitura integral, rejeição de generalizações, limites da regra e pegadinhas compatíveis com provas objetivas.

## Situação operacional

A produção não foi alterada. O conteúdo permanece aguardando:

1. validação do schema/importador em dry-run;
2. comparação de duplicidade contra todos os cursos presentes no ambiente de produção;
3. conferência das contagens resultantes;
4. autorização expressa para importação e publicação.

O script `scripts/audit_question_bank.py` torna obrigatórias as principais regras editoriais e retorna falha quando encontra bloqueios.
