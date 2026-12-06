# Mailman

Serviço central de envio de e-mails para a LP e o backend.

## Configuração

Configure no Mailman `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `MAILMAN_API_KEY` e, opcionalmente, `PORT`. Configure também `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` e `TWILIO_WHATSAPP_FROM` (sender habilitado para WhatsApp, no formato `whatsapp:+...`). Configure `MAILMAN_URL` (URL base do Mailman) e a mesma `MAILMAN_API_KEY` nos ambientes de servidor da LP e do BE. Não exponha a chave no navegador.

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

Envie `to` em formato E.164 (com ou sem o prefixo `whatsapp:`), `contentSid` de um template aprovado no Twilio e, quando necessário, um objeto `variables` cujas chaves correspondam aos placeholders do template:

```json
{
  "type": "utility",
  "to": "+5511999999999",
  "contentSid": "HX0123456789abcdef0123456789abcdef",
  "variables": {
    "1": "12345",
    "2": "05/12/2026"
  }
}
```

Os tipos `utility`, `marketing` e `authentication` encaminham mensagens por Content Templates. A categoria precisa corresponder à categoria aprovada para o template no Twilio. Mensagens Utility são o caso inicial previsto. O endpoint retorna o SID e o status da mensagem criada no Twilio.
