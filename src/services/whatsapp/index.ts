import axios from 'axios';
import { clientsConfig } from '../../config';
import type { WhatsAppMessageData, WhatsAppTemplateRequest } from '../../dtos/whatsapp-request.dto';

interface MetaWhatsAppMessageResponse {
    messages?: Array<{ id: string; message_status?: string }>;
    error?: { code?: number; message?: string };
}

export interface WhatsAppMessageReceipt {
    id: string;
    status: string;
}

export interface WhatsAppMessageClient {
    sendTemplate(message: WhatsAppTemplateRequest): Promise<WhatsAppMessageReceipt>;
}

export interface WhatsAppMessageSender {
    send(message: WhatsAppMessageData): Promise<WhatsAppMessageReceipt>;
}

export class MetaWhatsAppApiError extends Error {
    constructor(
        public readonly statusCode: number,
        public readonly code?: number,
        message = 'Meta WhatsApp Cloud API request failed.',
    ) {
        super(message);
        this.name = 'MetaWhatsAppApiError';
    }
}

export class MetaWhatsAppClient implements WhatsAppMessageClient {
    constructor(
        private readonly accessToken?: string,
        private readonly phoneNumberId?: string,
        private readonly apiVersion = 'v27.0',
    ) {}

    public async sendTemplate(message: WhatsAppTemplateRequest): Promise<WhatsAppMessageReceipt> {
        if (!this.accessToken || !this.phoneNumberId) {
            throw new Error('Meta WhatsApp credentials are not configured.');
        }

        const url = `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/messages`;

        try {
            const response = await axios.post<MetaWhatsAppMessageResponse>(url, {
                messaging_product: 'whatsapp',
                to: message.customer.phone.replace(/^\+/, ''),
                type: 'template',
                template: message.template,
            }, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                    'Content-Type': 'application/json',
                },
                timeout: 15000,
            });

            const sentMessage = response.data.messages?.[0];
            if (!sentMessage?.id) {
                throw new MetaWhatsAppApiError(response.status, undefined, 'Meta did not return a message id.');
            }

            return { id: sentMessage.id, status: sentMessage.message_status || 'accepted' };
        } catch (error) {
            if (axios.isAxiosError<MetaWhatsAppMessageResponse>(error)) {
                throw new MetaWhatsAppApiError(
                    error.response?.status || 502,
                    error.response?.data?.error?.code,
                );
            }
            throw error;
        }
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

    public async utility(message: WhatsAppTemplateRequest): Promise<WhatsAppMessageReceipt> {
        return this.messageClient.sendTemplate(message);
    }

    public async marketing(message: WhatsAppTemplateRequest): Promise<WhatsAppMessageReceipt> {
        return this.messageClient.sendTemplate(message);
    }

    public async authentication(message: WhatsAppTemplateRequest): Promise<WhatsAppMessageReceipt> {
        return this.messageClient.sendTemplate(message);
    }
}
