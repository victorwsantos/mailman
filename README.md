# Mailman

Serviço central de envio de e-mails para a LP e o backend.

## Configuração

Configure no Mailman `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `MAILMAN_API_KEY` e, opcionalmente, `PORT`. Para WhatsApp via Meta Cloud API, configure `META_WHATSAPP_ACCESS_TOKEN`, `META_WHATSAPP_PHONE_NUMBER_ID` e `META_WHATSAPP_API_VERSION` (padrão `v27.0`). Configure `MAILMAN_URL` (URL base do Mailman) e a mesma `MAILMAN_API_KEY` nos ambientes de servidor da LP e do BE. Não exponha a chave no navegador.

## Endpoint

`POST /api/notifications/email`, autenticado pelo cabeçalho `x-api-key`.

Para e-mails transacionais do BE, envie:

```json
{
  "type": "transactional",
  "to": "destinatario@example.com",
  "subject": "Ordem aprovada",
  "text": "A ordem foi aprovada."
}
```

Para contatos da LP, envie:

```json
{
  "type": "contact",
  "name": "Nome do contato",
  "phone": "+5511999999999",
  "email": "contato@example.com",
  "plan": "Plano opcional"
}
```

O formato da LP dispara uma notificação para `SMTP_FROM` e uma confirmação para o contato. O formato do BE envia a mensagem ao destinatário indicado.

## WhatsApp

`POST /api/notifications/whatsapp`, autenticado pelo mesmo cabeçalho `x-api-key`.

Envie os dados do cliente e o template aprovado na Meta. `customer.phone` deve estar em formato E.164; `template.components` segue a estrutura de componentes e parâmetros da Cloud API:

```json
{
  "type": "utility",
  "customer": {
    "name": "Ana Silva",
    "phone": "+5511999999999"
  },
  "template": {
    "name": "order_confirmation",
    "language": "pt_BR",
    "components": [
      {
        "type": "body",
        "parameters": [
          { "type": "text", "text": "Ana Silva" }
        ]
      }
    ]
  }
}
```

Os tipos `utility`, `marketing` e `authentication` são despachados por métodos separados no serviço. A categoria precisa corresponder à categoria aprovada para o template no WhatsApp Manager. O endpoint retorna o ID e o status retornados pela Meta.
