import { z } from 'zod';

const EmailRequestSchema = z.discriminatedUnion('type', [
    z.object({
        type: z.literal('transactional'),
        to: z.string().trim().email(),
        subject: z.string().trim().min(1).max(255),
        text: z.string().trim().min(1).max(10000),
    }).strict(),
    z.object({
        type: z.literal('contact'),
        name: z.string().trim().min(1).max(200),
        phone: z.string().trim().min(1).max(50),
        email: z.string().trim().email(),
        plan: z.string().trim().max(80).optional(),
    }).strict(),
]);

export type EmailRequestData = z.infer<typeof EmailRequestSchema>;

export class EmailRequestDto {
    public readonly data: EmailRequestData;

    constructor(requestBody: unknown) {
        this.data = EmailRequestSchema.parse(requestBody);
    }
}
