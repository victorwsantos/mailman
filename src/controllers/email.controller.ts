import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { EmailRequestDto } from '../dtos/email-request.dto';
import { EmailService } from '../services/email';

export class EmailController {
    constructor(private readonly emailService: EmailService) {}

    public readonly send = async (req: Request, res: Response): Promise<void> => {
        let dto: EmailRequestDto;
        try {
            dto = new EmailRequestDto(req.body);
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
            await this.emailService.send(dto);
            res.status(200).json({ success: true, message: 'E-mail enviado.' });
        } catch (error) {
            console.error('Falha no serviço de e-mail:', error);
            res.status(500).json({ error: 'Não foi possível enviar o e-mail.' });
        }
    };
}
