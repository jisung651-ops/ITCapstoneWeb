import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getMyItems, getPetBySlug, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { PetForm } from '@/components/PetForm';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = { title: '프로필 수정', robots: { index: false } };

export default async function EditPetPage({ params }: PageProps<'/pet/[slug]/edit'>) {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const { slug } = await params;
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(`/pet/${slug}/edit`)}`);

  const pet = await getPetBySlug(slug);
  if (!pet) notFound();
  if (pet.owner_id !== viewer.id) redirect(`/pet/${slug}`);

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8">
      <h1 className="text-xl font-extrabold text-[#38281F] mb-1">✏️ {pet.name} 프로필 수정</h1>
      <p className="text-xs text-[#8C7B6F] mb-6">바뀐 내용은 저장하는 즉시 공유 페이지에 반영돼요.</p>
      <PetForm pet={pet} ownedFrames={await getMyItems(viewer.id)} />
    </div>
  );
}
