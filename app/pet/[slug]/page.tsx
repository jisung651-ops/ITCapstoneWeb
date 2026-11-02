import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPetBySlug, getPetPageData, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { currentChallenge } from '@/lib/challenges';
import { AFFILIATE_DISCLOSURE } from '@/lib/affiliate';
import { PetPageClient } from '@/components/pet/PetPageClient';
import { SetupNotice } from '@/components/SetupNotice';

export async function generateMetadata({ params }: PageProps<'/pet/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const pet = await getPetBySlug(slug);
  if (!pet) return { title: '반려동물을 찾을 수 없어요' };

  const description = `${pet.name}에게 간식 하나 주고 가세요! 🍖 지금까지 간식 ${pet.treat_count.toLocaleString()}개를 받았어요.${
    pet.quote ? ` ${pet.quote}` : ''
  }`;
  return {
    title: `${pet.name} (${pet.species === 'dog' ? '강아지' : '고양이'}${pet.breed ? ` · ${pet.breed}` : ''})`,
    description,
    alternates: { canonical: `/pet/${pet.slug}` },
    openGraph: { title: `${pet.name}의 랜선펫파크 페이지`, description, url: `/pet/${pet.slug}` },
  };
}

export default async function PetPage({ params }: PageProps<'/pet/[slug]'>) {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const { slug } = await params;
  const pet = await getPetBySlug(slug);
  if (!pet) notFound();

  const viewer = await getViewer();
  const data = await getPetPageData(pet, viewer);

  return (
    <PetPageClient
      pet={pet}
      viewer={viewer}
      photos={data.photos}
      guestbook={data.guestbook}
      todayTreats={data.todayTreats}
      likedPhotoIds={data.likedPhotoIds}
      likedEntryIds={data.likedEntryIds}
      challenge={currentChallenge()}
      disclosure={AFFILIATE_DISCLOSURE}
    />
  );
}
