# Trilha de aprendizado e selo "Mais cobrado"

Vale para os cursos no Método APROVADO (`teaching_method = QUESTOES_PRIMEIRO`; hoje, o ACS, com
questões de provas de várias bancas).
Depois de escolher a matéria, os assuntos aparecem na ordem de aprendizado, do básico ao
avançado. O aluno continua livre para abrir qualquer assunto.

## Onde editar

- Ordem: `apps/web/src/data/trilha-aprendizado.ts` (uma lista por matéria). Cada item é o começo
  do título do assunto; acento, maiúsculas e o prefixo "Aula 01 —" são ignorados.
- Assunto que não está na lista aparece depois, na ordem do edital (nada some).
- Lógica: `apps/web/src/lib/teaching-method.tsx` (`withLearningPath`).
- Teste: `apps/web/tests/carousel/learning-path.test.mjs`.

A ordem é aplicada no app web. Não depende de banco, migração nem carga de conteúdo.

## Selo "Mais cobrado"

Ganham o selo os 25% de assuntos da matéria com mais questões de provas anteriores
(fonte `OFICIAL_*`), arredondado para cima; empates no corte também ganham. Assunto sem
questão de prova anterior nunca ganha. O cálculo é feito com as questões que o app recebe,
então o selo se ajusta sozinho quando entram novas questões de prova (ex.: COPESE).

No ACS hoje:

- Língua Portuguesa (6 de 21): Classes de palavras, Sintaxe, Verbos e vozes verbais, Interpretação de textos, Pontuação, Concordância verbal.
- Informática (4 de 15): Internet, Planilhas, Segurança da informação, E-mail.
- Conhecimentos Profissionais e Saúde Pública: sem selo (ainda sem questões de provas anteriores).

## Trilhas

### Língua Portuguesa
1. Ortografia oficial
2. Acentuação gráfica
3. Formação de palavras
4. Classes de palavras
5. Uso e colocação dos pronomes
6. Verbos e vozes verbais
7. Sintaxe
8. Concordância nominal
9. Concordância verbal
10. Regência nominal
11. Regência verbal
12. Emprego da crase
13. Pontuação
14. Significação das palavras
15. Figuras de linguagem
16. Variação linguística
17. Funções da linguagem
18. Tipos e gêneros textuais
19. Coesão textual
20. Coerência textual
21. Análise e interpretação de textos
22. Redação oficial

### Informática
1. Conceitos básicos de hardware e software
2. Uso de periféricos
3. Sistema operacional Windows
4. Uso de pastas e gerenciamento de arquivos
5. Aplicativos de edição de texto
6. Formatação de documentos
7. Ferramentas de planilhas eletrônicas
8. Softwares de apresentação
9. Teclas de atalho
10. Internet e navegação em navegadores
11. Correio eletrônico
12. Armazenamento em nuvem
13. Noções de segurança da informação
14. Vírus e malware
15. Backup de dados

### Raciocínio Lógico (pronta para quando a matéria entrar em um curso)
Proposições → Conectivos → Tabela-verdade → Equivalências → Negação → Lógica de argumentação →
Diagramas lógicos → Conjuntos → Sequências → Princípios de contagem → Análise combinatória →
Probabilidade → Problemas aritméticos.

### Conhecimentos Profissionais — ACS
1. Identificação e cadastramento das famílias e dos usuários
2. Atualização dos cadastros e das informações
3. Realização de visitas domiciliares
4. Registro de visitas, orientações e acompanhamentos
5. Uso de sistemas de informação para registro e atualização
6. Acompanhamento das condições de saúde das famílias
7. Identificação de situações de risco e vulnerabilidade
8. Orientação sobre os serviços disponíveis
9. Orientação sobre prevenção de doenças e promoção de hábitos saudáveis
10. Acompanhamento de gestantes e pré-natal
11. Acompanhamento de crianças
12. Acompanhamento de pessoas com hipertensão, diabetes e outras condições crônicas
13. Busca ativa de usuários com acompanhamento ou vacinação em atraso
14. Acompanhamento após consultas, exames e encaminhamentos
15. Identificação e comunicação de doenças e agravos na comunidade
16. Comunicação de problemas e necessidades à equipe
17. Divulgação e orientação sobre campanhas, programas e ações de saúde
18. Participação em ações educativas, campanhas e atividades coletivas
19. Participação em reuniões e planejamento com a equipe
20. Atuação integrada com a equipe da unidade

### Saúde Pública
1. Sistema Único de Saúde (SUS)
2. Políticas públicas de saúde
3. Participação e controle social na saúde
4. Modelos de atenção à saúde
5. Atenção primária à saúde
6. Rede de atenção à saúde
7. Determinantes sociais da saúde
8. Prevenção e promoção da saúde
9. Educação em saúde
10. Humanização no atendimento em saúde
11. Programas de saúde pública
12. Epidemiologia básica
13. Vigilância epidemiológica
14. Vigilância sanitária
15. Vigilância ambiental em saúde
