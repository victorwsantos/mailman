import { clientsConfig } from '../../config/index'
const twilio = require("twilio");

const accountSid = clientsConfig.twilio.accountSid;
const authToken = clientsConfig.twilio.authToken;

type SendWhatsAppMessageParams = {
    to: string;
    from?: string;
    body?: string;
    contentSid?: string;
    variables?: Record<string, string | number | boolean>;
};

export async function sendWhatsAppMessage(params: SendWhatsAppMessageParams) {
    if (!accountSid || !authToken) {
        throw new Error("Missing Twilio credentials. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.");
    }

    if (!params.body && !params.contentSid) {
        throw new Error("Provide either body or contentSid to send a WhatsApp message.");
    }

    const client = twilio(accountSid, authToken);
    const payload: any = {
        from: params.from || "whatsapp:+17372508034",
        to: params.to,
    };

    if (params.body) {
        payload.body = params.body;
    }

    if (params.contentSid) {
        payload.contentSid = params.contentSid;
        payload.contentVariables = JSON.stringify(params.variables || {});
    }

    let message;
    try {
        message = await client.messages.create(payload);
    } catch (error: any) {
        if (error?.code === 21654) {
            throw new Error(
                "Twilio requires ContentSid for this WhatsApp send. Use contentSid + variables (approved template) instead of body."
            );
        }

        throw error;
    }

    console.log(message.body);

    return message;
}

export async function createMessage() {
    return sendWhatsAppMessage({
        to: "whatsapp:+5521985378736",
        contentSid: "HXfe5ab5f00277942d4d4200328b4d403c",
        variables: { 1: "22 July 2026", 2: "3:15pm" },
    });
}