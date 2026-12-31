import { Resend } from 'resend';
import { CONTACT_EMAIL } from '@/config/company';

export const OWNER_EMAIL = process.env.CONTACT_EMAIL || CONTACT_EMAIL;

let resend: Resend | null = null;

function getResend(): Resend {
  if (!resend) {
    resend = new Resend(process.env.RESEND_API_KEY || '');
  }
  return resend;
}

export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
  // shortcut: senza dominio verificato Resend consegna solo al titolare dell'account; poi impostare EMAIL_FROM
  from = process.env.EMAIL_FROM || 'Maxthenics <onboarding@resend.dev>',
}: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  from?: string;
}) {
  // Resend non lancia eccezioni: gli errori arrivano nel campo `error`
  const { data, error } = await getResend().emails.send({
    from,
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
    replyTo,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
  return data;
}

export default getResend;
