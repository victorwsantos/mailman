import { Router as createRouter } from 'express';
import type { RequestHandler, Router } from 'express';

export interface EmailRouteDependencies {
    authenticateApiKey: RequestHandler;
    sendEmail: RequestHandler;
}

export class EmailRoutes {
    private readonly router: Router;

    constructor(dependencies: EmailRouteDependencies) {
        this.router = createRouter();
        this.router.post('/email', dependencies.authenticateApiKey, dependencies.sendEmail);
    }

    public getRouter(): Router {
        return this.router;
    }
}
