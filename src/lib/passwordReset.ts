import jwt from 'jsonwebtoken';
import { getEnv } from './env';
import User, { type IUser } from '@/models/User';

// La vecchia password fa parte della firma: dopo il cambio il link smette di valere,
// e il token non è mai valido come sessione.
const secretFor = (user: IUser) => `${getEnv().JWT_SECRET}:reset:${user.password ?? ''}`;

export function createResetToken(user: IUser): string {
  return jwt.sign({ userId: user.id }, secretFor(user), { expiresIn: '1h' });
}

export async function findUserByResetToken(token: string): Promise<IUser | null> {
  const payload = jwt.decode(token);
  if (!payload || typeof payload === 'string' || typeof payload.userId !== 'string') return null;
  const user = await User.findById(payload.userId);
  if (!user) return null;
  try {
    jwt.verify(token, secretFor(user));
    return user;
  } catch {
    return null;
  }
}
