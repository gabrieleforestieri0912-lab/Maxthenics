import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { getUserId } from '@/lib/auth';
import { hasProgramAccess } from '@/lib/access';
import { refreshPlan } from '@/lib/fulfillment';
import { getProgramByIdList } from '@/data/programs';
import { getProgramPlan } from '@/data/programPlans';
import { getLessonBodies } from '@/data/programLessons';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const program = getProgramByIdList(id);
    if (!program || String(program.id) !== id) {
      return NextResponse.json({ message: 'Programma non trovato' }, { status: 404 });
    }

    if (program.price > 0) {
      const userId = getUserId(request);
      if (!userId) return NextResponse.json({ message: 'Accedi per aprire il programma' }, { status: 401 });
      await dbConnect();
      const user = await User.findById(userId);
      if (!user || !hasProgramAccess(await refreshPlan(user), program)) {
        return NextResponse.json({ message: 'Programma non acquistato' }, { status: 403 });
      }
    }

    const locale = new URL(request.url).searchParams.get('lang') === 'en' ? 'en' : 'it';
    return NextResponse.json(
      { plan: getProgramPlan(program.id, locale), lessons: getLessonBodies(program.id, locale) },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    console.error('Program plan error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'Errore del server' }, { status: 500 });
  }
}
