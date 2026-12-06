import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { WhatsAppRequestDto } from '../dtos/whatsapp-request.dto';
import type { WhatsAppMessageSender } from '../services/whatsapp';

export class WhatsAppController {
    constructor(private readonly whatsappService: WhatsAppMessageSender) {}

    public readonly send = async (req: Request, res: Response): Promise<void> => {
        let dto: WhatsAppRequestDto;
        try {
            dto = new WhatsAppRequestDto(req.body);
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
            const receipt = await this.whatsappService.send(dto.data);
            res.status(200).json({
                success: true,
                messageSid: receipt.sid,
                status: receipt.status,
            });
        } catch (error) {
            const twilioCode = typeof error === 'object' && error !== null && 'code' in error
                ? String(error.code)
                : undefined;
            console.error('Falha no serviço de WhatsApp:', twilioCode || 'erro não classificado');
            res.status(502).json({ error: 'Não foi possível enviar a mensagem de WhatsApp.' });
        }
    };
}
