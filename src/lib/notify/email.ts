import { Resend } from "resend";

export async function sendEmail(to: string, subject: string, text: string, idempotencyKey: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return;
  const result = await new Resend(key).emails.send({ from, to, subject, text }, {
    idempotencyKey, signal: AbortSignal.timeout(5000),
  });
  if (result.error) throw new Error("No se pudo enviar el correo.");
}
