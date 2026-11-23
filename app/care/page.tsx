import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '케어팁',
  description: '강아지와 고양이를 위한 예방접종, 칼로리, 위험 음식, 미용, 품종 백과사전까지 케어 정보를 한곳에서 골라보세요.',
};

const SPECIES = [
  {
    href: '/dogs',
    emoji: '🐶',
    title: '강아지',
    description: '예방접종, 칼로리, 위험 음식부터 견종 백과사전까지',
  },
  {
    href: '/cats',
    emoji: '🐱',
    title: '고양이',
    description: '예방접종, 칼로리, 위험 음식부터 묘종 백과사전까지',
  },
];

export default function CarePage() {
  return (
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">🐾</span> 케어팁
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-1">
          우리 아이가 강아지인지 고양이인지 먼저 골라주세요. 맞춤 케어 정보로 바로 이어드릴게요.
        </p>
      </header>

      <div className="stagger grid grid-cols-1 sm:grid-cols-2 gap-5">
        {SPECIES.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="hover-lift flex flex-col items-center text-center gap-3 p-10 rounded-3xl bg-white border border-[#EBDCCF] hover:border-[#E8C7AE]"
          >
            <span className="emoji-react text-6xl">{s.emoji}</span>
            <p className="font-hand text-2xl font-bold text-[#38281F]">{s.title}</p>
            <p className="text-xs text-[#7D6B5E] leading-relaxed">{s.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
