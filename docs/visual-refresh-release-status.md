# APROVA — Visual Refresh — Status de Release

Branch: `feat/mascote-raposa-visual-refresh`

Este arquivo é o quadro curto de continuidade desta frente. Atualizar quando um gate mudar de estado.

## Estado atual

### Home pública

- [x] `/` separa visitante e aluno autenticado sem alterar a rota do Dashboard.
- [x] `/login` permanece independente e funcional.
- [x] Logo usa o componente oficial do APROVA.
- [x] Hero usa raposa em desenho linear.
- [x] Fundo visual é discreto/desbotado.
- [x] Menus visíveis apontam somente para destinos funcionais.
- [x] Cards Soldado QPMG e Oficial Médico levam aos detalhes do cargo.
- [x] Portal oficial do Instituto AOCP está ligado à landing.
- [x] Layout responsivo e navegação por teclado revisados.
- [x] `prefers-reduced-motion` respeitado.
- [ ] Substituir o atalho visual de Soldado que reutiliza identidade de GCM por símbolo próprio da PMPE antes do release.
- [ ] Se a banca expuser URL estável específica para o PDF do edital ou formulário de inscrição, separar os dois destinos; enquanto isso, ambos devem ser apresentados honestamente como acessos ao portal oficial/publicações da banca.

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

### Progressão / patente

- [x] Cinco patentes internas em faixas de 20%.
- [x] Nenhum percentual técnico aparece no card gamificado.
- [x] Iniciante → Aprendiz → Operacional → Especialista → Mestre.
- [x] Raposa vetorial evolui visualmente nas cinco patentes.
- [x] Iniciante sem veste; evolução adiciona lenço, equipamento, óculos/tablet e traje de Mestre.
- [ ] Versionar os cinco assets finais ilustrados, caso substituam os vetores atuais.

### Profissões

- [x] Catálogo canônico limitado aos 10 cargos publicados definidos nesta frente.
- [x] Agente de Trânsito excluído.
- [x] Fallback vetorial impede imagem quebrada quando uma skin não existe.
- [x] Manifesto de skins mantém todos os binários opcionais desabilitados até serem versionados.
- [ ] Versionar as skins 3D finais aprovadas das profissões.

### CI / segurança de release

- [x] `npm run lint` no workflow.
- [x] `npm run build` no workflow.
- [x] `npm run validate:assets` no workflow.
- [x] Guard impede ativar áudio/skin sem binário correspondente.
- [x] Guard exige exatamente 3 slots de áudio e 10 slots de profissões.
- [x] Guard rejeita referência a Agente de Trânsito no manifesto de skins.
- [ ] Smoke test manual em mobile e desktop.
- [ ] Deploy canário Cloud Run.
- [ ] Smoke test no canário.
- [ ] Promoção de tráfego somente depois de todos os gates críticos em PASS.

## Regra de produção

Nenhuma alteração desta branch deve ser enviada diretamente para 100% do tráfego. Preservar a revisão web atual, criar canário, validar login, home pública, Dashboard autenticado, estudo, perfil/avatar e responsividade, e só depois promover gradualmente.
