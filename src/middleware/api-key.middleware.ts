import { timingSafeEqual } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';

export class ApiKeyMiddleware {
    public readonly handle = (req: Request, res: Response, next: NextFunction): void => {
        const expected = process.env.MAILMAN_API_KEY;
        const provided = req.header('x-api-key');

        if (!expected) {
            res.status(503).json({ error: 'Serviço de e-mail não configurado.' });
            return;
        }
        if (!provided || !this.matches(expected, provided)) {
            res.status(401).json({ error: 'Não autorizado.' });
            return;
        }

        next();
    };

    private matches(expected: string, provided: string): boolean {
        const expectedBuffer = Buffer.from(expected);
        const providedBuffer = Buffer.from(provided);
        return expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer);
    }
}
