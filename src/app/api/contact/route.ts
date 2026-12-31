import { NextResponse } from 'next/server';
import { CONTACT_EMAIL } from '@/config/company';
import { OWNER_EMAIL, sendEmail } from '@/lib/resend';
import { escHtml } from '@/lib/exportProgram';
import { getClientId, isRateLimited } from '@/lib/rateLimiter';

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

    try {
      await sendEmail({
        to: OWNER_EMAIL,
        subject: `${subjectPulito}${nomePulito ? ` da ${nomePulito}` : ''}`,
        html: `
          <h2>Nuovo messaggio da Maxthenics</h2>
          <p><strong>Nome:</strong> ${escHtml(nomePulito) || 'Anonimo'}</p>
          <p><strong>Email:</strong> ${escHtml(emailPulita) || 'non fornita'}</p>
          <p><strong>Oggetto:</strong> ${escHtml(subjectPulito)}</p>
          <p><strong>Messaggio:</strong></p>
          <p style="white-space:pre-wrap">${escHtml(messaggioPulito)}</p>
        `,
      });
    } catch (emailError) {
      console.error('Email send error:', emailError);
      return NextResponse.json(
        { error: `Invio non riuscito. Scrivici a ${CONTACT_EMAIL}.` },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact error:', error);
    return NextResponse.json(
      { error: 'Errore del server.' },
      { status: 500 }
    );
  }
}