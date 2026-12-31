import { NextResponse } from 'next/server';
import { CONTACT_EMAIL } from '@/config/company';
import { getClientId, isRateLimited } from '@/lib/rateLimiter';

/**
 * Controlla il messaggio e prepara l'invio con FormSubmit. Lo spedisce il browser
 * (vedi Feedback.tsx): FormSubmit risponde 403 ai server di Vercel.
 */
export async function POST(request: Request) {
  try {
    if (!isRateLimited(`contact_${getClientId(request)}`, 'contact').allowed) {
      return NextResponse.json(
        { error: 'Troppi messaggi. Riprova più tardi.' },
        { status: 429 }
      );
    }

    const { name, email, subject, message } = await request.json();

    if (!message || !String(message).trim()) {
      return NextResponse.json(
        { error: 'Scrivi un messaggio prima di inviare.' },
        { status: 400 }
      );
    }

    const nomePulito = name ? String(name).trim().slice(0, 100) : '';
    const emailPulita = email ? String(email).trim().toLowerCase().slice(0, 200) : '';
    const subjectPulito = subject ? String(subject).trim().slice(0, 150) : 'Feedback';
    const messaggioPulito = String(message).trim().slice(0, 5000);

    if (emailPulita) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailPulita)) {
        return NextResponse.json(
          { error: 'Email non valida.' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({
      action: `https://formsubmit.co/ajax/${CONTACT_EMAIL}`,
      fields: {
        _subject: `[Maxthenics] ${subjectPulito}${nomePulito ? ` da ${nomePulito}` : ''}`,
        _template: 'box',
        Nome: nomePulito || 'Anonimo',
        // FormSubmit usa `email` come indirizzo di risposta
        ...(emailPulita ? { email: emailPulita } : {}),
        Categoria: subjectPulito,
        Messaggio: messaggioPulito,
      },
    });
  } catch (error) {
    console.error('Contact error:', error);
    return NextResponse.json(
      { error: 'Errore del server.' },
      { status: 500 }
    );
  }
}