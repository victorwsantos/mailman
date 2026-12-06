import express from 'express';
import { EmailController } from './controllers/email.controller';
import { WhatsAppController } from './controllers/whatsapp.controller';
import { ApiKeyMiddleware } from './middleware/api-key.middleware';
import { EmailRoutes } from './routes/email';
import { WhatsAppRoutes } from './routes/whatsapp';
import { clientsConfig } from './config';
import { EmailService } from './services/email';
import { TwilioWhatsAppClient, WhatsAppService } from './services/whatsapp';

const app = express();
const emailService = new EmailService();
const emailController = new EmailController(emailService);
const apiKeyMiddleware = new ApiKeyMiddleware();
const emailRouter = new EmailRoutes({
    authenticateApiKey: apiKeyMiddleware.handle,
    sendEmail: emailController.send,
}).getRouter();
const whatsappClient = new TwilioWhatsAppClient(
    clientsConfig.twilio.accountSid,
    clientsConfig.twilio.authToken,
    clientsConfig.twilio.whatsappFrom,
);
const whatsappService = new WhatsAppService(whatsappClient);
const whatsappController = new WhatsAppController(whatsappService);
const whatsappRouter = new WhatsAppRoutes({
    authenticateApiKey: apiKeyMiddleware.handle,
    sendMessage: whatsappController.send,
}).getRouter();

app.use(express.json({ limit: '16kb' }));
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/notifications', emailRouter);
app.use('/api/notifications', whatsappRouter);

export default app;
