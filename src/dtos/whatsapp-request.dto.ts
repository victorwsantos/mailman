import { z } from 'zod';

const WhatsAppAddressSchema = z.string()
    .trim()
    .regex(/^(?:whatsapp:)?\+[1-9]\d{7,14}$/i, 'Informe um telefone internacional válido em formato E.164.')
    .transform((address) => `whatsapp:${address.replace(/^whatsapp:/i, '')}`);

const WhatsAppTemplateSchema = z.object({
    to: WhatsAppAddressSchema,
    contentSid: z.string().trim().regex(/^HX[0-9a-fA-F]{32}$/, 'Informe um Content SID válido do Twilio.'),
    variables: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
}).strict();

const WhatsAppRequestSchema = z.discriminatedUnion('type', [
    WhatsAppTemplateSchema.extend({ type: z.literal('utility') }),
    WhatsAppTemplateSchema.extend({ type: z.literal('marketing') }),
    WhatsAppTemplateSchema.extend({ type: z.literal('authentication') }),
]);

export type WhatsAppMessageData = z.infer<typeof WhatsAppRequestSchema>;
export type WhatsAppTemplateMessage = Omit<WhatsAppMessageData, 'type'>;

export class WhatsAppRequestDto {
    public readonly data: WhatsAppMessageData;

    constructor(requestBody: unknown) {
        this.data = WhatsAppRequestSchema.parse(requestBody);
    }
}
