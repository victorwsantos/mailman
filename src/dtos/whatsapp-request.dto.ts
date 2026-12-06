import { z } from 'zod';

const ClientSchema = z.object({
    name: z.string().trim().min(1).max(200),
    phone: z.string()
        .trim()
        .regex(/^\+?[1-9]\d{7,14}$/, 'Informe o telefone em formato E.164.')
        .transform((phone) => `+${phone.replace(/^\+/, '')}`),
}).strict();

const TemplateParameterSchema = z.object({
    type: z.string().trim().min(1),
}).passthrough();

const TemplateComponentSchema = z.object({
    type: z.string().trim().min(1),
    parameters: z.array(TemplateParameterSchema).optional(),
}).passthrough();

const TemplateSchema = z.object({
    name: z.string().trim().regex(/^[a-z0-9_]+$/, 'O nome do template deve usar letras minúsculas, números e underscore.'),
    language: z.string().trim().regex(/^[a-z]{2}_[A-Z]{2}$/, 'Use o locale do template, por exemplo pt_BR.'),
    components: z.array(TemplateComponentSchema).optional(),
}).strict().transform(({ name, language, components }) => ({
    name,
    language: { code: language },
    ...(components ? { components } : {}),
}));

const WhatsAppRequestSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('utility'), customer: ClientSchema, template: TemplateSchema }).strict(),
    z.object({ type: z.literal('marketing'), customer: ClientSchema, template: TemplateSchema }).strict(),
    z.object({ type: z.literal('authentication'), customer: ClientSchema, template: TemplateSchema }).strict(),
]);

export type WhatsAppMessageData = z.infer<typeof WhatsAppRequestSchema>;
export type WhatsAppTemplateRequest = Omit<WhatsAppMessageData, 'type'>;

export class WhatsAppRequestDto {
    public readonly data: WhatsAppMessageData;

    constructor(requestBody: unknown) {
        this.data = WhatsAppRequestSchema.parse(requestBody);
    }
}

export interface WhatsAppRequestDtoFactory {
    create(requestBody: unknown): WhatsAppRequestDto;
}

export class ZodWhatsAppRequestDtoFactory implements WhatsAppRequestDtoFactory {
    public create(requestBody: unknown): WhatsAppRequestDto {
        return new WhatsAppRequestDto(requestBody);
    }
}
