# Catálogo público de preparatórios

Atualizado em 2026-10-06, a partir do print de Admin > Cursos fornecido pelo proprietário: 10 cursos aparecem publicados.

## Fluxo

Home pública → card Ver todos os preparatórios → `/preparatorios` → página `/preparatorios/[slug]` → consulta de condições no WhatsApp.

Compra automática é uma etapa posterior: integrar oferta/módulo, preço administrável, pedido, aceite versionado e Asaas. Nenhum preço inventado, botão Comprar sem backend ou liberação simulada foi acrescentado.

## Conteúdo

Auxiliar Administrativo; Médico Plantonista (Exu); Farmacêutico; Guarda Civil Municipal; Professor do Ensino Infantil; Técnico de Enfermagem; Professor I dos Anos Iniciais; Enfermeiro; Agente de Combate às Endemias; ACS. Os demais são de Trindade/PE, edição 2026.

Metadados de apresentação: `apps/web/src/lib/public-catalog.ts`. Lista estática revisada com o proprietário, não sincronizada automaticamente com o banco. Não fornece autorização nem valores. Ao publicar/despublicar cursos, revisar o catálogo até que exista endpoint público de ofertas. Não expor API administrativa para visitante.

Detalhes apresentam recursos reais da plataforma, identificação do concurso, demonstração, guia e consulta ao atendimento com o preparatório preenchido na mensagem. Slugs desconhecidos retornam 404. As 10 páginas são geradas no build.

## Contraste

Home, nome APROVA e guias agora definem cores explícitas para títulos sobre fundo claro. O print mostrava texto herdando a cor clara da superfície de demonstração em tema escuro. O header Admin usa o foreground do tema do app. Banners mantêm títulos brancos sobre azul escuro.

## Validação

Lint: 0 erros, 1 warning legado no perfil. Build e TypeScript aprovados. Auditoria premium strict sem findings. Rotas públicas e links conferidos no HTML gerado no build (servidor local não ficou acessível entre sessões de execução); browser real/mobile ainda não validado neste ambiente. Sem mudanças em produção.
