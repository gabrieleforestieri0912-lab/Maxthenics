import { NextResponse } from 'next/server';
import User from '@/models/User';
import { getEnv } from '@/lib/env';
import { createResetToken } from '@/lib/passwordReset';
import { getClientId, isRateLimited } from '@/lib/rateLimiter';
import { sendEmail } from '@/lib/resend';

// Mai dall'header Host: un host falso porterebbe il token fuori dal sito
function siteUrl(): string {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : getEnv().CLIENT_URL;
}

export async function POST(request: Request) {
  try {
    if (!isRateLimited(`reset_${getClientId(request)}`, 'auth/reset').allowed) {
      return NextResponse.json({ message: 'Troppi tentativi. Riprova più tardi.' }, { status: 429 });
    }

    const { email } = await request.json() as { email?: unknown };
    if (typeof email !== 'string' || !email.trim()) {
      return NextResponse.json({ message: 'Inserisci la tua email' }, { status: 400 });
    }

    const user = await User.findOne({ email: email.trim() });
    if (user) {
      const link = `${siteUrl()}/reset-password?token=${createResetToken(user)}`;
      await sendEmail({
        to: user.email,
        subject: 'Reimposta la password di Maxthenics',
        html: `
          <p>Hai chiesto di reimpostare la password del tuo account Maxthenics.</p>
          <p><a href="${link}">Scegli una nuova password</a></p>
          <p>Il link vale un'ora. Se non sei stato tu, ignora questa email.</p>
        `,
      });
    }

    // Stessa risposta anche se l'indirizzo non è registrato
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Forgot password error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { message: 'Invio non riuscito. Riprova più tardi.' },
      { status: 502 }
    );
  }
}
