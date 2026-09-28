import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getChallengePhotos } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { challengeForWeek } from '@/lib/challenges';
import { isWeekStart, weekStartKst } from '@/lib/week';
import { PhotoCard } from '@/components/PhotoCard';
import { SetupNotice } from '@/components/SetupNotice';

export async function generateMetadata({ params }: PageProps<'/challenges/[week]'>): Promise<Metadata> {
  const { week } = await params;
  if (!isWeekStart(week)) return {};
  const c = challengeForWeek(week);
  return { title: `${c.hashtag} ${c.title} (${week} 주)` };
}

export default async function PastChallengePage({ params }: PageProps<'/challenges/[week]'>) {
  const { week } = await params;
  if (!isWeekStart(week)) notFound();
  if (week === weekStartKst()) redirect('/challenges');
  if (!isSupabaseConfigured) return <SetupNotice />;

  const challenge = challengeForWeek(week);
  const photos = await getChallengePhotos(week);
  const ended = week < weekStartKst();

  return (
    <div className="space-y-6">
      <Link href="/challenges" className="text-xs font-bold text-[#C4552E]">
        ← 이번 주 챌린지
      </Link>
      <header className="text-center">
        <p className="text-4xl mb-1">{challenge.emoji}</p>
        <h1 className="text-2xl font-extrabold text-[#38281F]">
          {challenge.hashtag} {challenge.title}
        </h1>
        <p className="text-sm text-[#7D6B5E]">
          {week} 주 챌린지 · {ended ? '종료' : '예정'}
        </p>
      </header>
      {photos.length === 0 ? (
        <p className="text-sm text-[#A69385] py-8 text-center">참여작이 없어요.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {photos.map((photo, i) => (
            <PhotoCard key={photo.id} photo={photo} badge={i === 0 && ended ? '👑 우승' : i < 3 ? `${i + 1}위` : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
