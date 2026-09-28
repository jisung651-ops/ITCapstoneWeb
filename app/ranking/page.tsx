import type { Metadata } from 'next';
import { getWeeklyRankings } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { addDays } from '@/lib/week';
import { PetCard } from '@/components/PetCard';
import { PhotoCard } from '@/components/PhotoCard';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = {
  title: '주간 랭킹',
  description: '이번 주 간식을 가장 많이 받은 반려동물, 가장 많이 쓰담받은 아이, 좋아요를 가장 많이 받은 사진을 확인해 보세요.',
};

function formatRange(since: string) {
  const end = addDays(since, 6);
  const fmt = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;
  return `${fmt(since)} ~ ${fmt(end)}`;
}

export default async function RankingPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const ranking = await getWeeklyRankings();

  const boards = [
    { title: '🍖 간식을 가장 많이 받은 아이', rows: ranking.treats, unit: '간식' },
    { title: '💖 가장 많이 쓰담받은 아이', rows: ranking.pats, unit: '쓰담' },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#38281F]">🏆 주간 랭킹</h1>
        <p className="text-sm text-[#7D6B5E] mt-1">
          {formatRange(ranking.since)} · 매주 월요일 0시(한국 시간)에 새로 시작해요
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {boards.map((board) => (
          <section key={board.title} className="bg-white rounded-3xl border border-[#EBDCCF] p-5">
            <h2 className="text-base font-extrabold text-[#38281F] mb-3">{board.title}</h2>
            {board.rows.length === 0 ? (
              <p className="text-sm text-[#A69385] py-6 text-center">이번 주 첫 번째 주인공을 기다리고 있어요!</p>
            ) : (
              <ol className="space-y-2">
                {board.rows.map(({ pet, score }, i) => (
                  <li key={pet.id}>
                    <PetCard pet={pet} rank={i + 1} scoreLabel={`${board.unit} ${score.toLocaleString()}`} />
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>

      <section>
        <h2 className="text-base sm:text-lg font-extrabold text-[#38281F] mb-3">❤️ 이번 주 좋아요를 가장 많이 받은 사진</h2>
        {ranking.photos.length === 0 ? (
          <p className="text-sm text-[#A69385] py-6 text-center bg-white rounded-3xl border border-[#EBDCCF]">
            이번 주에 좋아요를 받은 사진이 아직 없어요.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {ranking.photos.map(({ photo, score }, i) => (
              <PhotoCard key={photo.id} photo={photo} badge={`${i + 1}위 · 이번 주 ❤️ ${score}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
