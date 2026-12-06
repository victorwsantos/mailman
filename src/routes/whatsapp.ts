import { Router as createRouter } from 'express';
import type { RequestHandler, Router } from 'express';

export interface WhatsAppRouteDependencies {
    authenticateApiKey: RequestHandler;
    sendMessage: RequestHandler;
}

export class WhatsAppRoutes {
    private readonly router: Router;

    constructor(dependencies: WhatsAppRouteDependencies) {
        this.router = createRouter();
        this.router.post('/whatsapp', dependencies.authenticateApiKey, dependencies.sendMessage);
    }

    public getRouter(): Router {
        return this.router;
    }
}
