/**
 * Сервис отправки писем подтверждения email и сброса пароля через SMTP (nodemailer).
 * При отсутствии SMTP_HOST в режиме разработки письмо безопасно фиксируется в логе,
 * а код возвращается только при NODE_ENV !== 'production'.
 */
import nodemailer from 'nodemailer';

export interface EmailSendResult {
  deliveredViaSmtp: boolean;
  previewCode?: string;
}

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });
}

export const emailService = {
  isSmtpConfigured(): boolean {
    return Boolean(process.env.SMTP_HOST?.trim());
  },

  async sendVerificationCode(params: {
    to: string;
    code: string;
    purpose: 'verify_email' | 'reset_password';
  }): Promise<EmailSendResult> {
    const transporter = createTransporter();
    const isVerify = params.purpose === 'verify_email';
    const subject = isVerify
      ? 'LexiForge — подтверждение электронной почты'
      : 'LexiForge — код для сброса пароля';
    const heading = isVerify ? 'Подтверждение почты' : 'Восстановление доступа';
    const bodyText = isVerify
      ? `Ваш код подтверждения email в LexiForge: ${params.code}. Срок действия — 15 минут.`
      : `Ваш код для сброса пароля в LexiForge: ${params.code}. Срок действия — 15 минут. Если вы не запрашивали сброс, просто проигнорируйте это письмо.`;

    if (!transporter) {
      const allowPreview = process.env.NODE_ENV !== 'production';
      if (allowPreview) {
        console.info(`[LexiForge][SMTP disabled] ${params.purpose} for ${params.to}: ${params.code}`);
      } else {
        console.warn('[LexiForge] SMTP_HOST не настроен в production — письмо не отправлено.');
      }
      return {
        deliveredViaSmtp: false,
        previewCode: allowPreview ? params.code : undefined,
      };
    }

    const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim() || 'noreply@lexiforge.local';
    await transporter.sendMail({
      from,
      to: params.to,
      subject,
      text: bodyText,
      html: `
        <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #d9d0c1; background: #fbf8f3; color: #2b2623;">
          <h2 style="margin-top: 0;">${heading}</h2>
          <p style="font-size: 15px; line-height: 1.5;">Используйте одноразовый шестизначный код (действует 15 минут):</p>
          <div style="font-family: 'Courier New', monospace; font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 18px; background: #fff; border: 1px solid #cfc4b2; text-align: center; margin: 18px 0;">
            ${params.code}
          </div>
          <p style="font-size: 12px; color: #6e645c;">Если вы не запрашивали это действие, просто проигнорируйте письмо.</p>
        </div>
      `,
    });

    return { deliveredViaSmtp: true };
  },
};
