'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type { GuestbookEntry, Pet, Photo, Viewer } from '@/lib/types';
import type { Challenge } from '@/lib/challenges';
import type { TreatItem } from '@/lib/treats';
import { addPats, giveTreat } from '@/lib/actions';
import { ShareButton } from '@/components/ShareButton';
import { SITE_NAME } from '@/lib/site';
import { PetProfile } from './PetProfile';
import { TreatStation } from './TreatStation';
import { PhotoGallery } from './PhotoGallery';
import { GuestbookSection } from './GuestbookSection';
import { Wishlist } from './Wishlist';

interface PetPageClientProps {
  pet: Pet;
  viewer: Viewer | null;
  photos: Photo[];
  guestbook: GuestbookEntry[];
  todayTreats: number;
  likedPhotoIds: string[];
  likedEntryIds: string[];
  challenge: Challenge;
  disclosure: string;
}

const PAT_FLUSH_MS = 1500;

export function PetPageClient({
  pet,
  viewer,
  photos,
  guestbook,
  todayTreats: initialToday,
  likedPhotoIds,
  likedEntryIds,
  challenge,
  disclosure,
}: PetPageClientProps) {
  const isOwner = Boolean(viewer && viewer.id === pet.owner_id);
  const loginHref = `/login?next=${encodeURIComponent(`/pet/${pet.slug}`)}`;

  const [totalTreats, setTotalTreats] = useState(pet.treat_count);
  const [todayTreats, setTodayTreats] = useState(initialToday);
  const [patTotal, setPatTotal] = useState(pet.pat_count);
  const [lastTreat, setLastTreat] = useState<string | null>(null);

  // 쓰담쓰담은 연타가 많아 모아서 한 번에 보낸다
  const pendingPats = useRef(0);
  const patTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushPats = useCallback(async () => {
    const count = pendingPats.current;
    if (count === 0) return;
    pendingPats.current = 0;
    const result = await addPats(pet.id, count);
    if (result.ok) setPatTotal(result.data);
  }, [pet.id]);

  useEffect(() => {
    return () => {
      if (patTimer.current) clearTimeout(patTimer.current);
      void flushPats();
    };
  }, [flushPats]);

  const handlePat = useCallback(() => {
    pendingPats.current += 1;
    setPatTotal((n) => n + 1);
    if (patTimer.current) clearTimeout(patTimer.current);
    patTimer.current = setTimeout(() => void flushPats(), PAT_FLUSH_MS);
  }, [flushPats]);

  const handleGiveTreat = useCallback(
    async (treat: TreatItem, special: boolean) => {
      const amount = special ? 3 : 1;
      setTotalTreats((n) => n + amount);
      setTodayTreats((n) => n + amount);
      setLastTreat(treat.name);
      const result = await giveTreat(pet.id, special);
      if (result.ok) {
        setTotalTreats(result.data.total);
        setTodayTreats(result.data.today);
      }
    },
    [pet.id],
  );

  return (
    <>
      <div className="space-y-8">
        <PetProfile
          pet={pet}
          isOwner={isOwner}
          patTotal={patTotal}
          onPat={handlePat}
          onScrollToTreats={() => document.getElementById('treat-station-section')?.scrollIntoView({ behavior: 'smooth' })}
        />
        <TreatStation
          pet={pet}
          totalTreats={totalTreats}
          todayTreats={todayTreats}
          disclosure={disclosure}
          onGiveTreat={handleGiveTreat}
        />
        {pet.wishlist.length > 0 && <Wishlist pet={pet} disclosure={disclosure} />}
        <PhotoGallery
          pet={pet}
          photos={photos}
          isOwner={isOwner}
          isLoggedIn={Boolean(viewer)}
          likedPhotoIds={likedPhotoIds}
          challenge={challenge}
          loginHref={loginHref}
        />
        <GuestbookSection
          pet={pet}
          entries={guestbook}
          viewer={viewer}
          isOwner={isOwner}
          likedEntryIds={likedEntryIds}
          lastTreat={lastTreat}
          loginHref={loginHref}
        />
      </div>

      <aside aria-label="빠른 조작 메뉴" className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        <ShareButton
          title={`${pet.name} | ${SITE_NAME}`}
          text={`${pet.name}에게 간식 하나 주고 가세요! 🍖 오늘 벌써 ${todayTreats}개 받았어요`}
        />
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="맨 위로 가기"
          className="w-10 h-10 rounded-full bg-[#38281F] hover:bg-[#251A14] text-white flex items-center justify-center shadow-md"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </aside>
    </>
  );
}
