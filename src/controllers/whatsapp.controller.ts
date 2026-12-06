import { Request, Response } from 'express';
import { ZodError } from 'zod';
import type { WhatsAppMessageData, WhatsAppRequestDtoFactory } from '../dtos/whatsapp-request.dto';
import type { WhatsAppMessageSender } from '../services/whatsapp';

export class WhatsAppController {
    constructor(
        private readonly requestDtoFactory: WhatsAppRequestDtoFactory,
        private readonly whatsappService: WhatsAppMessageSender,
    ) {}

    public readonly send = async (req: Request, res: Response): Promise<void> => {
        let data: WhatsAppMessageData;
        try {
            data = this.requestDtoFactory.create(req.body).data;
        } catch (error) {
            if (error instanceof ZodError) {
                res.status(400).json({
                    error: 'Corpo da requisição inválido.',
                    details: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
                });
                return;
            }
            throw error;
        }

        try {
            const receipt = await this.whatsappService.send(data);
            res.status(200).json({
                success: true,
                messageId: receipt.id,
                status: receipt.status,
            });
        } catch (error) {
            const apiCode = typeof error === 'object' && error !== null && 'code' in error
                ? String(error.code)
                : undefined;
            console.error('Falha no serviço de WhatsApp da Meta:', apiCode || 'erro não classificado');
            res.status(502).json({ error: 'Não foi possível enviar a mensagem de WhatsApp.' });
        }
    };
}
