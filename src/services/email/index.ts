import nodemailer, { Transporter } from 'nodemailer';
import { clientsConfig } from '../../config';
import { EmailRequestDto } from '../../dtos/email-request.dto';

export class EmailService {
    private createTransporter(): { transporter: Transporter; from: string } {
        const { host, port, user, pass, from } = clientsConfig.smtp;
        if (!host || !user || !pass || !from) {
            throw new Error('Missing SMTP configuration. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM.');
        }

        return {
            from,
            transporter: nodemailer.createTransport({
                host,
                port,
                secure: port === 465,
                auth: { user, pass },
            }),
        };
    }

    public async send(dto: EmailRequestDto): Promise<void> {
        switch (dto.data.type) {
            case 'transactional':
                await this.sendTransactionalEmail(dto.data.to, dto.data.subject, dto.data.text);
                return;
            case 'contact':
                await this.sendContactEmails(dto.data.name, dto.data.phone, dto.data.email, dto.data.plan);
                return;
        }
    }

    private async sendTransactionalEmail(to: string, subject: string, text: string): Promise<void> {
        const { from, transporter } = this.createTransporter();
        await transporter.sendMail({ from, to, subject, text });
    }

    private async sendContactEmails(name: string, phone: string, email: string, plan?: string): Promise<void> {
        const safeName = this.escapeHtml(name);
        const safePhone = this.escapeHtml(phone);
        const safeEmail = this.escapeHtml(email);
        const safePlan = plan ? this.escapeHtml(plan) : 'Não selecionado';
        const { from, transporter } = this.createTransporter();

        await transporter.sendMail({
            to: this.getAdminAddress(from),
            from,
            replyTo: email,
            subject: 'Novo contato recebido',
            html: `
                <h2>Novo contato</h2>
                <p><strong>Nome:</strong> ${safeName}</p>
                <p><strong>Telefone:</strong> ${safePhone}</p>
                <p><strong>E-mail:</strong> ${safeEmail}</p>
                <p><strong>Plano de interesse:</strong> ${safePlan}</p>
                <p><strong>Data:</strong> ${new Date().toLocaleString('pt-BR')}</p>
            `,
        });

        await transporter.sendMail({
            to: email,
            from,
            subject: 'Recebemos sua solicitação',
            html: `
                <h2>Obrigado pelo contato!</h2>
                <p>Olá ${safeName},</p>
                <p>Recebemos sua solicitação e entraremos em contato em breve através do telefone ${safePhone} ou deste e-mail.</p>
            `,
        });
    }

    private getAdminAddress(from: string): string {
        const match = from.match(/<([^<>]+)>/);
        return (match?.[1] || from).trim();
    }

    private escapeHtml(value: string): string {
        return value.replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        })[character] || character);
    }
}
