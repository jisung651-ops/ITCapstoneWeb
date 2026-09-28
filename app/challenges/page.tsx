import type { Metadata } from 'next';
import Link from 'next/link';
import { getChallengePhotos, getPastChallengeWeeks, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { challengeForWeek, currentChallenge } from '@/lib/challenges';
import { PhotoCard } from '@/components/PhotoCard';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = {
  title: '주간 챌린지',
  description: '매주 바뀌는 테마에 맞춰 우리 아이 사진을 올리고, 좋아요 1등에 도전해 보세요.',
};

export default async function ChallengesPage() {
  const challenge = currentChallenge();
  if (!isSupabaseConfigured) return <SetupNotice />;

  const [photos, pastWeeks, viewer] = await Promise.all([
    getChallengePhotos(challenge.week),
    getPastChallengeWeeks(challenge.week),
    getViewer(),
  ]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-[#FFF8E6] border border-[#F6E0A8] p-6 sm:p-8 text-center">
        <p className="text-5xl mb-2">{challenge.emoji}</p>
        <p className="text-xs font-bold text-[#B8860B] mb-1">이번 주 챌린지 · {challenge.week} 시작</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#38281F] mb-2">
          {challenge.hashtag} {challenge.title}
        </h1>
        <p className="text-sm text-[#6D5344] mb-4">{challenge.description}</p>
        <ol className="inline-flex flex-col sm:flex-row gap-2 sm:gap-4 text-xs text-[#7D6B5E] text-left mb-5">
          <li>① 우리 아이 페이지에서 “사진 올리기”</li>
          <li>② “이번 주 챌린지 참여하기” 체크</li>
          <li>③ 좋아요를 가장 많이 받으면 1등!</li>
        </ol>
        <div>
          <Link
            href={viewer ? '/my' : '/login?next=/my'}
            className="inline-block px-6 py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-sm"
          >
            참여하러 가기
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold text-[#38281F] mb-3">참여작 {photos.length}개</h2>
        {photos.length === 0 ? (
          <p className="text-sm text-[#A69385] py-8 text-center bg-white rounded-3xl border border-[#EBDCCF]">
            아직 참여작이 없어요. 첫 번째로 참여해 보세요!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {photos.map((photo, i) => (
              <PhotoCard key={photo.id} photo={photo} badge={i < 3 ? `${i + 1}위` : undefined} />
            ))}
          </div>
        )}
      </section>

      {pastWeeks.length > 0 && (
        <section>
          <h2 className="text-lg font-extrabold text-[#38281F] mb-3">지난 챌린지</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pastWeeks.map((week) => {
              const past = challengeForWeek(week);
              return (
                <Link
                  key={week}
                  href={`/challenges/${week}`}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#EBDCCF] hover:border-[#DFC8B7]"
                >
                  <span className="text-2xl">{past.emoji}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-[#38281F] truncate">
                      {past.hashtag} {past.title}
                    </span>
                    <span className="block text-[11px] text-[#A69385]">{week} 주</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
