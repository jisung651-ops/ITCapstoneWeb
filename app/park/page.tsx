import type { Metadata } from 'next';
import { getParkPets } from '@/lib/data';
import { ParkLoader } from '@/components/park/ParkLoader';
import type { ParkPet } from '@/components/park/World';

export const metadata: Metadata = {
  title: '랜선 펫파크',
  description: '3D 아바타로 잔디 공원과 마을 광장을 돌아다니며, 커뮤니티 친구들에게 간식을 주고 쓰다듬어 보세요.',
};

// 아직 등록된 동물이 없을 때(또는 DB 미연결) 공원이 비어 보이지 않도록 보여 주는 시연용 친구들
const DEMO_PETS: ParkPet[] = [
  { id: 'demo-bori', slug: 'bori', name: '보리', species: 'dog', breed: '일본 스피츠', avatar_url: '/images/bori/avatar.jpg', treat_count: 0, pat_count: 0, demo: true },
  { id: 'demo-munji', slug: 'munji', name: '먼지', species: 'cat', breed: '코리안 숏헤어', avatar_url: '/images/munji/box.jpg', treat_count: 0, pat_count: 0, demo: true },
];

export default async function ParkPage() {
  const pets = await getParkPets();
  const parkPets: ParkPet[] = pets.length
    ? pets.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        species: p.species,
        breed: p.breed,
        avatar_url: p.avatar_url,
        treat_count: p.treat_count,
        pat_count: p.pat_count,
      }))
    : DEMO_PETS;

  // 레이아웃의 여백을 걷어내 공원이 화면을 가득 채우게 한다
  return (
    <div className="-mx-4 sm:-mx-6 -my-6 sm:-my-8">
      <ParkLoader pets={parkPets} />
    </div>
  );
}
