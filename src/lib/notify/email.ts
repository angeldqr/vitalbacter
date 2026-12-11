import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";

let transport: { key: string; value: Transporter } | null = null;

function smtpTransport(): Transporter | null {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  if (!host || !user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  const key = `${host}:${port}:${user}`;
  if (transport?.key !== key) {
    transport = {
      key,
      value: nodemailer.createTransport({
        host, port, secure: port === 465, requireTLS: port !== 465, auth: { user, pass },
        connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
      }),
    };
  }
  return transport.value;
}

/** Envía un correo de texto plano por SMTP (p. ej. Gmail) o, si no está configurado, por Resend. */
export async function sendEmail(to: string, subject: string, text: string, idempotencyKey: string) {
  const from = process.env.EMAIL_FROM;
  if (!from || !to) return;
  const replyTo = process.env.OWNER_EMAIL || undefined;
  const smtp = smtpTransport();
  if (smtp) {
    await smtp.sendMail({ from, to, subject, text, replyTo, headers: { "X-Entity-Ref-ID": idempotencyKey } });
    return;
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const result = await new Resend(key).emails.send({ from, to, subject, text, replyTo }, {
    idempotencyKey, signal: AbortSignal.timeout(5000),
  });
  if (result.error) throw new Error("No se pudo enviar el correo.");
}
