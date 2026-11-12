# Identidade — referências recebidas em 6 de outubro de 2026

## Raposas

A geometria deve ser a dos arquivos enviados, sem novo desenho ou geração. `FoxArtwork` exibe os pixels originais dentro de SVG. Um filtro de apresentação separa o branco do papel pelo canal verde e aplica `currentColor` aos traços. O fundo fica transparente e a cor segue o contexto; os PNG originais são preservados byte a byte. Recorte de viewport elimina apenas a margem de papel na composição, sem cortar o desenho.

| Origem | Uso | SHA-256 do arquivo original |
|---|---|---|
| image(20261006-182102).png | Home pública, demonstração e componente FoxRunningMark compartilhado | 0017f285652a35b928456a09d51f678dcf5173c27b6b2e83cb05a813a14838af |
| image(20261006-182358).png | Ajuda pública, pose em pé | f9fc48b963b86806bf3b18adfbd19e4dc825e71fec974e3fe76b49b988e27f62 |
| image(20261006-182349).png | Referência não incorporada: contém marca d’água Shutterstock | — |

Fontes públicas: `apps/web/public/mascot/reference/fox-running-original.png` e `fox-standing-original.png`. Azul da home/guias: #0055ed; componentes que já usam currentColor preservam sua cor contextual.

## Esboço da marca

`PublicBrand` reproduz as três faixas do A de `image(20261006-183603).png` em vetor, com degradês azul forte. Substitui o monograma público reconstruído na etapa anterior. PublicBrand agora é compartilhado por home, demonstração e ajuda. O esboço é referência de trabalho; não há arquivo vetorial oficial fornecido.

A mesma geometria agora está preparada no favicon ICO/SVG e nos ícones Apple/PWA. Fonte: public/brand/aprova-mark.svg; geração: npm run generate:brand-icons. O monograma antigo do aplicativo autenticado permanece. Ver docs/brand-icons-release.md para publicação e conferência em dispositivos.

## Verificação

Arquivos originais comparados byte a byte com os uploads. Lint, TypeScript e build executados para a implementação; ver resultado informado na entrega. Verificação de desenho e cor pela renderização SVG. Browser real/mobile ainda não disponível neste ambiente. Nenhuma publicação em produção.
