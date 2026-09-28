import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus } from 'lucide-react';
import { getMyItems, getMyPets, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { signOut } from '@/lib/actions';
import { FRAMES } from '@/lib/frames';
import { PetCard } from '@/components/PetCard';
import { NicknameForm } from '@/components/my/NicknameForm';
import { RewardFrameButton } from '@/components/my/RewardFrameButton';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = { title: '내 정보', robots: { index: false } };

export default async function MyPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const viewer = await getViewer();
  if (!viewer) redirect('/login?next=/my');

  const [pets, items] = await Promise.all([getMyPets(viewer.id), getMyItems(viewer.id)]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-[#38281F]">🙋 내 정보</h1>

      <section className="bg-white rounded-3xl border border-[#EBDCCF] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-[#38281F]">내 반려동물</h2>
          <Link href="/pet/new" className="px-3 py-2 rounded-xl bg-[#E87A5D] text-white text-xs font-bold inline-flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> 등록하기
          </Link>
        </div>
        {pets.length === 0 ? (
          <p className="text-sm text-[#7D6B5E]">아직 등록한 반려동물이 없어요. 우리 아이를 등록하고 자랑 페이지를 만들어 보세요!</p>
        ) : (
          <div className="space-y-2">
            {pets.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white rounded-3xl border border-[#EBDCCF] p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-[#38281F] mb-1">🎁 프로필 꾸미기 아이템</h2>
        <p className="text-xs text-[#7D6B5E] mb-4">받은 프레임은 반려동물 편집 화면에서 적용할 수 있어요.</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {FRAMES.map((f) => {
            const owned = items.includes(f.id);
            return (
              <span
                key={f.id}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  owned ? 'bg-[#FDF1EB] border-[#E87A5D] text-[#C4552E]' : 'bg-[#F5F2EE] border-[#EBDCCF] text-[#B5A599]'
                }`}
              >
                {owned ? f.emoji : '🔒'} {f.name}
              </span>
            );
          })}
        </div>
        <RewardFrameButton allOwned={FRAMES.every((f) => items.includes(f.id))} />
      </section>

      <section className="bg-white rounded-3xl border border-[#EBDCCF] p-5 sm:p-6 space-y-4">
        <NicknameForm nickname={viewer.nickname} />
        <form action={signOut}>
          <button type="submit" className="text-xs font-bold text-[#A69385] hover:text-[#6D5344] underline">
            로그아웃
          </button>
        </form>
      </section>
    </div>
  );
}
