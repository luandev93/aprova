# Suporte rápido por e-mail

A tela de login possui um formulário curto de suporte que envia a mensagem diretamente para `contato@oaprovado.com.br` por meio da API do APROVA.

## Fluxo

1. O usuário informa o e-mail no campo de login.
2. Escreve até 500 caracteres em **Mensagem rápida**.
3. O frontend envia `POST /api/support` sem exigir autenticação.
4. A API valida o conteúdo, aplica honeypot e limite de 3 mensagens por IP a cada 10 minutos.
5. A API entrega a mensagem por SMTP ao endereço de suporte.
6. O e-mail informado pelo usuário é usado como `Reply-To`.

## Variáveis de ambiente da API

Nenhum segredo deve ser versionado no repositório.

- `SMTP_HOST` — host SMTP do provedor.
- `SMTP_PORT` — porta SMTP; padrão `587`.
- `SMTP_USERNAME` — usuário SMTP quando o relay exigir autenticação.
- `SMTP_PASSWORD` — senha/token SMTP.
- `SMTP_FROM` — remetente autorizado. Se omitido, usa `SMTP_USERNAME`.
- `SUPPORT_EMAIL` — destino das mensagens. Padrão: `contato@oaprovado.com.br`.

Se `SMTP_HOST` ou o remetente não estiverem configurados, a API responde `503` e a interface preserva a mensagem digitada para nova tentativa.

## Segurança

- tamanho entre 10 e 500 caracteres;
- validação do e-mail informado;
- campo honeypot para robôs;
- rate limit em memória por IP;
- assunto fixo para impedir header injection;
- `Reply-To` só é preenchido após parsing do endereço;
- nenhuma credencial SMTP é enviada ao navegador.

## Gate de release

Antes de promover para produção:

1. configurar as variáveis SMTP na revisão canário da API;
2. enviar uma mensagem real pelo formulário;
3. confirmar recebimento em `contato@oaprovado.com.br`;
4. responder ao e-mail e confirmar que o `Reply-To` aponta para o usuário;
5. validar erro amigável quando o SMTP estiver indisponível;
6. somente depois promover API e WEB gradualmente.
