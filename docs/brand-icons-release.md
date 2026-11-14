# Favicon e atalhos — preparação para publicação

## Arquivos entregues

O monograma de três faixas azuis é a mesma geometria do PublicBrand, baseada no esboço recebido em 06/10/2026. Fonte vetorial: `apps/web/public/brand/aprova-mark.svg`. Os textos do lockup são omitidos nos ícones para manter leitura em tamanho pequeno.

Revisão de 14/11/2026: o hotfix de 13/10/2026 havia apontado o manifest para a marca crua
(`aprova-mark.svg`) nas finalidades `any` e `maskable`. Como a marca ocupa todo o
`viewBox` e não tem fundo, a máscara do launcher cortava as extremidades e o fundo
claro aparecia como moldura branca. A arte instalável passou a ser um tile
full-bleed no degradê da marca, com a geometria aprovada em branco.

- Next gera links para `src/app/favicon.ico` (16, 32 e 48 px), `icon.svg` (64 px) e `apple-icon.png` (180 px).
- O manifest usa PNG `icon-app-192.png` e `icon-app-512.png` para `any` e um
  `icon-app-maskable-512.png` separado, com a marca dentro da área segura central.
- URLs novas `icon-app-*` e cache `aprova-shell-v4-brand` evitam reutilizar os
  arquivos antigos. A ativação remove apenas caches com prefixo `aprova-shell-`.
- Endereços antigos `/icon-192.svg` e `/icon-512.svg` também exibem a nova arte
  full-bleed para compatibilidade.
- `id`, `scope` e `start_url` continuam identificando o mesmo aplicativo em `/`.
- O validador de assets confere dimensões dos PNGs, presença do maskable separado,
  ausência de fundo branco com moldura e pré-cache no service worker.

## Conferência na publicação

1. Publicar o build que contém esses arquivos junto do manifest e service worker. Esta alteração foi preparada na branch; não executa deploy.
2. Conferir `/favicon.ico`, `/icon.svg`, `/apple-icon.png`, `/manifest.webmanifest` e os três PNG em `/brand/` no domínio público. Conferir links de ícones no HTML gerado.
3. Verificar uma instalação nova Android e o atalho Adicionar à Tela de Início no iPhone. Conferir ícone pequeno, splash e recorte com máscara.
4. Em instalação existente, reabrir o site e aguardar atualização do navegador/OS. Atalhos podem manter a imagem antiga; a troca imediata não é garantida. Se necessário, orientar a recriar somente o atalho, sem apagar dados do navegador.

Para regenerar: `cd apps/web && npm run generate:brand-icons` no ambiente com
`sharp` disponível. Assets exportados já estão versionados; geração não é etapa
obrigatória do deploy. `npm run validate:assets` verifica presença, dimensões e
o contrato do manifest.

## Prévia EBSERH/HU Brasil

Novo card na home após as trilhas PMPE, com chamada para preparação antecipada e link `/concursos/hu-brasil`. Página de prévia traz contato com mensagem específica no WhatsApp, demonstração e fontes. Revisão editorial: 06/10/2026. Notícia de referência: https://folha.qconcursos.com/n/concurso-ebserh-2027-banca. Portal oficial: https://www.gov.br/hubrasil/pt-br/acesso-a-informacao/agentes-publicos/concursos-e-selecoes/concursos.

Sem vagas, salários, cronograma ou cargos anunciados como definitivos; não há compra de módulo ainda indisponível ou cadastro automático em lista de notificações. Rever a prévia quando houver edital/publicação oficial. Testes em dispositivos reais e verificação do domínio público ficam para a publicação.
