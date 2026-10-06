# Favicon e atalhos — preparação para publicação

## Arquivos entregues

O monograma de três faixas azuis é a mesma geometria do PublicBrand, baseada no esboço recebido em 06/10/2026. Fonte vetorial: `apps/web/public/brand/aprova-mark.svg`. Os textos do lockup são omitidos nos ícones para manter leitura em tamanho pequeno.

- Next gera links para `src/app/favicon.ico` (16, 32 e 48 px), `icon.svg` (64 px) e `apple-icon.png` (180 px).
- O manifest usa PNG 192/512 px e um PNG maskable 512 px com o desenho dentro da área segura central. Fundo branco preserva contraste em máscaras claras/escuras.
- URLs PWA versionadas `icon-v2-*` e novo cache `aprova-shell-v2-brand` evitam reutilizar os antigos arquivos. A ativação remove apenas caches antigos com prefixo `aprova-shell-`; os demais caches permanecem.
- Endereços antigos `/icon-192.svg` e `/icon-512.svg` também exibem a nova marca para compatibilidade.
- `id`, `scope` e `start_url` continuam identificando o mesmo aplicativo em `/`.

## Conferência na publicação

1. Publicar o build que contém esses arquivos junto do manifest e service worker. Esta alteração foi preparada na branch; não executa deploy.
2. Conferir `/favicon.ico`, `/icon.svg`, `/apple-icon.png`, `/manifest.webmanifest` e os três PNG em `/brand/` no domínio público. Conferir links de ícones no HTML gerado.
3. Verificar uma instalação nova Android e o atalho Adicionar à Tela de Início no iPhone. Conferir ícone pequeno, splash e recorte com máscara.
4. Em instalação existente, reabrir o site e aguardar atualização do navegador/OS. Atalhos podem manter a imagem antiga; a troca imediata não é garantida. Se necessário, orientar a recriar somente o atalho, sem apagar dados do navegador.

Para regenerar: `cd apps/web && npm run generate:brand-icons` no ambiente com dependências instaladas. Assets exportados já estão versionados; geração não é etapa obrigatória do deploy. `npm run validate:assets` verifica presença e dimensões dos PNG.

## Prévia EBSERH/HU Brasil

Novo card na home após as trilhas PMPE, com chamada para preparação antecipada e link `/concursos/hu-brasil`. Página de prévia traz contato com mensagem específica no WhatsApp, demonstração e fontes. Revisão editorial: 06/10/2026. Notícia de referência: https://folha.qconcursos.com/n/concurso-ebserh-2027-banca. Portal oficial: https://www.gov.br/hubrasil/pt-br/acesso-a-informacao/agentes-publicos/concursos-e-selecoes/concursos.

Sem vagas, salários, cronograma ou cargos anunciados como definitivos; não há compra de módulo ainda indisponível ou cadastro automático em lista de notificações. Rever a prévia quando houver edital/publicação oficial. Testes em dispositivos reais e verificação do domínio público ficam para a publicação.
