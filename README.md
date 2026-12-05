# Mailman

Serviço central de envio de e-mails para a LP e o backend.

## Configuração

Configure no Mailman `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `MAILMAN_API_KEY` e, opcionalmente, `PORT`. Configure `MAILMAN_URL` (URL base do Mailman) e a mesma `MAILMAN_API_KEY` nos ambientes de servidor da LP e do BE. Não exponha a chave no navegador.

## Endpoint

`POST /api/notifications/email`, autenticado pelo cabeçalho `x-api-key`.

Para e-mails transacionais do BE, envie:

```json
{
  "type": "email",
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
