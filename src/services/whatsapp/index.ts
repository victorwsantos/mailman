import twilio = require('twilio');
import type { WhatsAppMessageData, WhatsAppTemplateMessage } from '../../dtos/whatsapp-request.dto';

export interface WhatsAppMessageReceipt {
    sid: string;
    status: string;
}

export interface WhatsAppMessageClient {
    sendTemplate(message: WhatsAppTemplateMessage): Promise<WhatsAppMessageReceipt>;
}

export interface WhatsAppMessageSender {
    send(message: WhatsAppMessageData): Promise<WhatsAppMessageReceipt>;
}

export class TwilioWhatsAppClient implements WhatsAppMessageClient {
    constructor(
        private readonly accountSid?: string,
        private readonly authToken?: string,
        private readonly from?: string,
    ) {}

    public async sendTemplate(message: WhatsAppTemplateMessage): Promise<WhatsAppMessageReceipt> {
        if (!this.accountSid || !this.authToken) {
            throw new Error('Twilio credentials are not configured.');
        }
        if (!this.from) {
            throw new Error('The Twilio WhatsApp sender is not configured.');
        }

        const client = twilio(this.accountSid, this.authToken);
        const contentVariables = Object.keys(message.variables).length > 0
            ? JSON.stringify(Object.fromEntries(
                Object.entries(message.variables).map(([key, value]) => [key, String(value)]),
            ))
            : undefined;

        // The Content Template's approved WhatsApp category is configured in Twilio.
        const result = await client.messages.create({
            from: this.from,
            to: message.to,
            contentSid: message.contentSid,
            ...(contentVariables ? { contentVariables } : {}),
        });

        return { sid: result.sid, status: result.status };
    }
}

export class WhatsAppService implements WhatsAppMessageSender {
    constructor(private readonly messageClient: WhatsAppMessageClient) {}

    public async send(message: WhatsAppMessageData): Promise<WhatsAppMessageReceipt> {
        switch (message.type) {
            case 'utility':
                return this.utility(message);
            case 'marketing':
                return this.marketing(message);
            case 'authentication':
                return this.authentication(message);
        }
    }

    public async utility(message: WhatsAppTemplateMessage): Promise<WhatsAppMessageReceipt> {
        return this.messageClient.sendTemplate(message);
    }

    public async marketing(message: WhatsAppTemplateMessage): Promise<WhatsAppMessageReceipt> {
        return this.messageClient.sendTemplate(message);
    }

    public async authentication(message: WhatsAppTemplateMessage): Promise<WhatsAppMessageReceipt> {
        return this.messageClient.sendTemplate(message);
    }
}
