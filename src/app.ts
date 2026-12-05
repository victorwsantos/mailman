import express from 'express';
import { EmailController } from './controllers/email.controller';
import { ApiKeyMiddleware } from './middleware/api-key.middleware';
import { EmailRoutes } from './routes/email';
import { EmailService } from './services/email';

const app = express();
const emailService = new EmailService();
const emailController = new EmailController(emailService);
const apiKeyMiddleware = new ApiKeyMiddleware();
const emailRouter = new EmailRoutes({
    authenticateApiKey: apiKeyMiddleware.handle,
    sendEmail: emailController.send,
}).getRouter();

app.use(express.json({ limit: '16kb' }));
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/notifications', emailRouter);

export default app;
