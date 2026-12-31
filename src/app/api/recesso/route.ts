import { NextResponse } from 'next/server';
import { COMPANY, CONTACT_EMAIL } from '@/config/company';
import { escHtml } from '@/lib/exportProgram';
import { getClientId, isRateLimited } from '@/lib/rateLimiter';
import { OWNER_EMAIL, sendEmail } from '@/lib/resend';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Una riga sola e di lunghezza limitata: finisce nella ricevuta. */
const clean = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 200) : '');

/**
 * Recesso online (art. 54-bis del Codice del consumo): riceve la dichiarazione e ne dà
 * ricevuta con contenuto, data e ora. Non richiede l'accesso: può recedere anche chi non
 * riesce più a entrare. Rimborso e chiusura dell'accesso si fanno a mano, da Stripe.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const nome = clean(body?.nome);
  const acquisto = clean(body?.acquisto);
  const account = clean(body?.account).toLowerCase();
  const email = clean(body?.email).toLowerCase() || account;

  if (!nome || !acquisto || !EMAIL.test(account) || !EMAIL.test(email)) {
    return NextResponse.json({ error: 'Inserisci nome, acquisto e un indirizzo email valido.' }, { status: 400 });
  }
  if (!isRateLimited(`recesso_${getClientId(request)}`, 'contact').allowed) {
    return NextResponse.json({ error: `Troppe richieste. Scrivi a ${CONTACT_EMAIL}: vale allo stesso modo.` }, { status: 429 });
  }

  const quando = new Date().toLocaleString('it-IT', { dateStyle: 'long', timeStyle: 'medium', timeZone: 'Europe/Rome' });
  const ricevuta = [
    'RICEVUTA DELLA DICHIARAZIONE DI RECESSO',
    '',
    `Ricevuta il: ${quando} (ora italiana)`,
    `Nome: ${nome}`,
    `Acquisto: ${acquisto}`,
    `Account Maxthenics: ${account}`,
    `Email per le comunicazioni: ${email}`,
    '',
    'Dichiarazione: "Recedo dal contratto relativo all\'acquisto indicato sopra."',
    '',
    "Se la richiesta rientra nei 14 giorni dall'acquisto, rimborsiamo l'importo pagato entro 14 giorni da questa data, con lo stesso metodo di pagamento.",
    `Per qualsiasi domanda: ${CONTACT_EMAIL}`,
    '',
    `Maxthenics, un servizio di ${COMPANY}`,
  ].join('\n');
  const html = `<p style="white-space:pre-wrap">${escHtml(ricevuta)}</p>`;

  try {
    // Questa email è la registrazione della richiesta: se non parte, niente ricevuta
    await sendEmail({
      to: OWNER_EMAIL,
      replyTo: email,
      subject: `RECESSO da gestire: ${account}`,
      html: `<p><strong>Da fare:</strong> rispondi a questa email con la ricevuta qui sotto. Entro 14 giorni, su Stripe: controlla che l'acquisto sia di quell'account e recente, rimborsa e chiudi l'eventuale piano. Poi togli l'accesso a programmi o Room.</p>${html}`,
    });
  } catch (error) {
    console.error('Withdrawal error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: `Richiesta non registrata. Riprova o scrivi a ${CONTACT_EMAIL}.` }, { status: 502 });
  }

  // Senza un dominio verificato Resend non consegna ai clienti: resta la ricevuta da scaricare
  if (process.env.EMAIL_FROM) {
    await sendEmail({ to: email, subject: 'Ricevuta del tuo recesso da Maxthenics', html }).catch((error) =>
      console.error('Withdrawal receipt error:', error instanceof Error ? error.message : 'Unknown error'),
    );
  }

  return NextResponse.json({ ricevuta });
}
