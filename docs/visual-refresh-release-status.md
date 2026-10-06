# APROVA — Visual Refresh — Status de Release

Branch: `feat/mascote-raposa-visual-refresh`

Este arquivo é o quadro curto de continuidade desta frente. Atualizar quando um gate mudar de estado.

Atualizado em 06/10/2026. Retomada detalhada: docs/visual-refresh-handoff.md; pedidos: docs/visual-refresh-tasks.md. Último commit funcional 88506ddada0f9b380d3618b1f8996f178c9dcca0, CI web #118 SUCCESS. Nenhum deploy/migration desta frente executado.

## Estado atual

### Home pública

- [x] `/` separa visitante e aluno autenticado sem alterar a rota do Dashboard.
- [x] `/login` permanece independente e funcional.
- [x] Marca pública usa PublicBrand, fiel ao esboço de três faixas enviado; partes autenticadas ainda preservam o monograma antigo.
- [x] Hero usa a primeira raposa original recebida, com cor de apresentação azul e PNG preservado.
- [x] Fundo visual é discreto/desbotado.
- [x] Menus visíveis apontam somente para destinos funcionais.
- [x] Cards Soldado QPMG e Oficial Médico levam aos detalhes do cargo.
- [x] Portal oficial do Instituto AOCP está ligado à landing.
- [x] Regras responsivas, semântica e foco implementados.
- [ ] Conferência de layout, foco e navegação por teclado em browser real/mobile.
- [x] `prefers-reduced-motion` respeitado.
- [x] Soldado PMPE usa símbolo próprio, sem reaproveitar identidade de GCM.
- [x] Ações oficiais usam nomenclatura honesta enquanto não existir URL específica estável para inscrição/PDF.

### Páginas públicas, identidade e instalação

- [x] Home baseada na imagem do usuário, rodapé e links funcionais.
- [x] Contraste explícito da marca/títulos nas páginas públicas claras.
- [x] Catálogo com 10 preparatórios e páginas de detalhes; entrada única na home.
- [x] Demonstração interativa ilustrativa e central de ajuda por área/controle.
- [x] Tutorial `/ajuda/instalacao` para Android, iPhone/iPad e computador, ligado à ajuda e rodapés.
- [x] Favicon/Apple/PWA com novo A, PNG próprios, maskable na área segura e cache versionado.
- [x] Prévia `/concursos/hu-brasil`, fontes, demonstração e contato de interesse, sem compra fictícia.
- [x] Cards PMPE/HU Brasil compartilham PublicContestCard e identidade fotográfica azul.
- [x] HU Brasil tem outra profissional com jaleco branco e pose diferente; demais características aprovadas preservadas.
- [x] Minuta `/termos-de-uso`: conta pessoal e somente uma sessão ativa por vez; sem gate fictício de aceite.
- [ ] Capturas reais das telas/campos do tutorial.
- [ ] Revisão integral das áreas restantes e fluxos autenticados.
- [ ] Termos completos, Política de Privacidade e aceites versionados.
- [ ] Pedido/checkout Asaas, webhook e concessão automática/expiração de acesso.
- [ ] Verificação em Android/iPhone e atualizações de atalhos existentes.
- [ ] Reconciliação com migrations/Single Active Login da produção antes de integrar/deploy.

Ver docs/ui-professional-status.md, docs/billing-legal-status.md e docs/installation-and-account-help.md. Parceiros/afiliados fora do escopo.

### Suporte rápido por e-mail

- [x] Ícone de suporte trocado pela linguagem universal de headset, sem alterar o logo nem o restante da identidade do login.
- [x] Caixa curta de mensagem adicionada abaixo do acesso.
- [x] Mensagem limitada a 500 caracteres.
- [x] O e-mail já digitado no login é reutilizado como contato/`Reply-To`.
- [x] Endpoint público `POST /api/support` criado para funcionar antes da autenticação.
- [x] Honeypot e limite de 3 mensagens por IP a cada 10 minutos.
- [x] SMTP fica exclusivamente na API; nenhuma credencial chega ao navegador.
- [x] Testes automatizados cobrem envio válido, validação, honeypot, rate limit e indisponibilidade do SMTP.
- [x] Workflow `Validate Support API` criado com testes e build da API.
- [ ] Configurar credenciais SMTP na revisão canário da API.
- [ ] Fazer envio real e confirmar recebimento em `contato@oaprovado.com.br`.
- [ ] Confirmar que a resposta usa corretamente o `Reply-To` do usuário.

Configuração operacional documentada em `docs/support-email.md`.

### Quiz rápido de Português

Decisão de produto em 05/10/2026: retirar o sistema de patentes do Dashboard e ocupar o espaço com um quiz de Português em formato Certo/Errado, inspirado no estilo CEBRASPE/CESPE.

- [x] Card de patentes removido do Dashboard.
- [x] Quiz Certo/Errado inserido no mesmo espaço.
- [x] Sem limite diário de respostas.
- [x] Feedback imediato com gabarito e explicação.
- [x] Ordem aleatória sem repetir item dentro do ciclo enquanto houver questão inédita no banco.
- [x] Progresso do ciclo e aproveitamento persistidos em `localStorage`.
- [x] Novo ciclo não apaga histórico agregado de acertos/erros.
- [x] Histórico estruturado por questão guarda resposta marcada e permite revisão navegável.
- [x] Seta para trás consulta questões já respondidas; seta para frente percorre o histórico e só libera nova questão depois da resposta atual.
- [x] Barra vertical de desempenho exibe acertos em verde e erros em vermelho com totais acumulados.
- [x] Migração do `localStorage` v1 preserva totais e itens já vistos ao adotar o histórico v2.
- [x] Tipos editoriais: pegadinha clássica, cobrança recorrente e inédita APROVA.
- [x] Banco atual: **1.000/1.000 itens** distribuídos em dezenove lotes.
- [x] Meta quantitativa de 1.000 itens concluída.
- [x] Padrão editorial elevado para maior fidelidade CEBRASPE/CESPE: reescrita, preservação de sentido, inferência, coesão, períodos contextualizados, modalização, pressuposição e interação entre regras.
- [x] Auditoria CEBRASPE dos itens 1–600 concluída: **600/600 revisados (100%)**.
- [x] IDs dos itens 1–600 preservados durante a auditoria para não quebrar o histórico salvo dos alunos.
- [x] Banco agregado centralizado em `portuguese-quiz-bank.ts`, reduzindo alterações no componente a cada novo lote.
- [x] Guard editorial automático valida IDs únicos, enunciados únicos, presença de gabarito e explicação, tamanho mínimo e equilíbrio Certo/Errado.
- [x] Diagnóstico do guard informa os IDs conflitantes quando encontra enunciado duplicado.
- [x] CI executa `npm run validate:quiz` antes de lint/build.
- [ ] Vincular itens de “já caiu” somente quando houver referência oficial verificável; não atribuir prova/banca por inferência.
- [ ] Considerar persistência no backend em fase posterior para sincronização entre dispositivos.

Meta editorial atingida: **1.000 questões únicas**, sem limite diário. Todo o banco passou a seguir o padrão editorial mais denso adotado nesta frente, com julgamento contextual, reescrita, efeitos de sentido, inferência, coesão, regência/concordância em contexto e pegadinhas que exigem combinação de regras, aproximando o material do estilo CEBRASPE/CESPE sem copiar itens literalmente.

### Feedback de estudo

- [x] Acerto usa check clássico.
- [x] Erro usa X clássico.
- [x] Feedback não bloqueia navegação.
- [x] Conclusão de aula usa selo/medalha clássico.
- [x] Controle de som persistente disponível ao aluno.
- [x] Helper de áudio possui canais separados e falha silenciosa.
- [ ] Versionar os 3 binários de áudio aprovados.
- [ ] Habilitar áudio somente no mesmo commit que adiciona cada binário.
- [ ] Conectar `lesson-complete` ao sucesso real de conclusão da aula após o binário existir.

### Profissões

- [x] Catálogo canônico limitado aos 10 cargos publicados definidos nesta frente.
- [x] Agente de Trânsito excluído.
- [x] Fallback vetorial impede imagem quebrada quando uma skin não existe.
- [x] Manifesto de skins mantém todos os binários opcionais desabilitados até serem versionados.
- [ ] Versionar as skins 3D finais aprovadas das profissões.

### CI / segurança de release

- [x] `npm run lint` no workflow web.
- [x] `npm run build` no workflow web.
- [x] `npm run validate:assets` no workflow web.
- [x] `npm run validate:quiz` no workflow web.
- [x] Workflow específico testa e compila a API de suporte.
- [x] Guard impede ativar áudio/skin sem binário correspondente.
- [x] Guard exige exatamente 3 slots de áudio e 10 slots de profissões.
- [x] Guard rejeita referência a Agente de Trânsito no manifesto de skins.
- [x] Guard específico do banco do Quiz de Português ativo.
- [ ] Smoke test manual em mobile e desktop.
- [ ] Deploy canário Cloud Run.
- [ ] Smoke test no canário, incluindo envio real de suporte.
- [ ] Promoção de tráfego somente depois de todos os gates críticos em PASS.

## Regra de produção

Nenhuma alteração desta branch deve ser enviada diretamente para 100% do tráfego. Preservar a revisão web atual, criar canário, validar login, suporte, home pública, Dashboard autenticado, quiz, estudo, perfil/avatar e responsividade, e só depois promover gradualmente.
