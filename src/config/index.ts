export const clientsConfig = {
    metaWhatsApp: {
        accessToken: process.env.META_WHATSAPP_ACCESS_TOKEN,
        phoneNumberId: process.env.META_WHATSAPP_PHONE_NUMBER_ID,
        apiVersion: process.env.META_WHATSAPP_API_VERSION || 'v27.0',
    },
    smtp: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || '587'),
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
        from: process.env.SMTP_FROM,
    },
}
