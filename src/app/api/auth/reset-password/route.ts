import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import User from '@/models/User';
import { findUserByResetToken } from '@/lib/passwordReset';
import { getClientId, isRateLimited } from '@/lib/rateLimiter';

export async function POST(request: Request) {
  try {
    if (!isRateLimited(`reset_confirm_${getClientId(request)}`, 'auth/login').allowed) {
      return NextResponse.json({ message: 'Troppi tentativi. Riprova più tardi.' }, { status: 429 });
    }

    const { token, password } = await request.json() as { token?: unknown; password?: unknown };
    if (typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { message: 'La password deve essere di almeno 8 caratteri' },
        { status: 400 }
      );
    }

    const user = typeof token === 'string' ? await findUserByResetToken(token) : null;
    if (!user) {
      return NextResponse.json(
        { message: 'Link scaduto o già usato. Richiedine uno nuovo.' },
        { status: 400 }
      );
    }

    await User.findByIdAndUpdate(user.id, { password: await bcrypt.hash(password, 12) });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reset password error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Errore del server' }, { status: 500 });
  }
}
