import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMyItems, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { PetForm } from '@/components/PetForm';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = { title: '우리 아이 등록하기', robots: { index: false } };

export default async function NewPetPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const viewer = await getViewer();
  if (!viewer) redirect('/login?next=/pet/new');

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8">
      <h1 className="text-xl font-extrabold text-[#38281F] mb-1">🐾 우리 아이 등록하기</h1>
      <p className="text-xs text-[#8C7B6F] mb-6">등록하면 나만의 자랑 페이지 주소가 생겨요. 카톡으로 공유해 보세요!</p>
      <PetForm ownedFrames={await getMyItems(viewer.id)} />
    </div>
  );
}
