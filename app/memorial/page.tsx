import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Sparkles } from 'lucide-react';
import { getMyMemorials, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { MemorialDeleteButton } from '@/components/MemorialDeleteButton';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = {
  title: '추모 스토리',
  description: '떠나보낸 반려동물의 사진과 이야기를 등록하면, 정해진 주기마다 이메일로 추억 이야기를 보내드려요.',
};

const STEPS = [
  { emoji: '📝', title: '등록하기', description: '사진과 이름, 짧은 소개, 스토리를 받을 이메일을 남겨주세요.' },
  { emoji: '🗂️', title: '소중히 보관', description: '등록하신 내용은 본인만 볼 수 있게 안전하게 보관돼요.' },
  { emoji: '💌', title: '정기적으로 발송', description: '매달 혹은 3개월마다, 사진과 함께 그 시절 이야기를 메일로 보내드려요.' },
];

export default async function MemorialPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const viewer = await getViewer();
  const memorials = viewer ? await getMyMemorials(viewer.id) : [];
  const newHref = viewer ? '/memorial/new' : '/login?next=/memorial/new';

  return (
    <div className="space-y-10">
      <header className="animate-fade-up text-center max-w-xl mx-auto">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">
          <span className="inline-block animate-float">🕊️</span> 추모 스토리
        </h1>
        <p className="text-sm text-[#7D6B5E] mt-2 leading-relaxed">
          떠나보낸 반려동물을 등록하면, 정해진 주기마다 사진과 함께 “그때 우리 OO는” 이야기를 이메일로 보내드려요.
        </p>
        <Link
          href={newHref}
          className="hover-lift inline-flex items-center gap-2 mt-6 px-7 py-3.5 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold shadow-sm"
        >
          <Sparkles className="w-4 h-4" /> 추모 스토리 등록하기
        </Link>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
        {STEPS.map((s) => (
          <div key={s.title} className="rounded-3xl bg-white border border-[#EBDCCF] p-6 text-center">
            <p className="text-4xl mb-2">{s.emoji}</p>
            <p className="text-sm font-extrabold text-[#38281F] mb-1">{s.title}</p>
            <p className="text-xs text-[#7D6B5E] leading-relaxed">{s.description}</p>
          </div>
        ))}
      </div>

      {viewer && (
        <section className="max-w-2xl mx-auto space-y-4">
          <h2 className="text-sm font-bold text-[#6D5344]">내가 등록한 추모 스토리</h2>
          {memorials.length === 0 ? (
            <p className="text-sm text-[#A69385] bg-white rounded-2xl border border-[#EBDCCF] p-6 text-center">
              아직 등록한 추모 스토리가 없어요.
            </p>
          ) : (
            <ul className="space-y-3">
              {memorials.map((m) => (
                <li key={m.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#EBDCCF]">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#FAF5EE] shrink-0">
                    {m.avatar_url && <Image src={m.avatar_url} alt="" fill className="object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#38281F]">{m.name}</p>
                    <p className="text-xs text-[#A69385] flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" />
                      {m.recipient_email} · {m.frequency === 'monthly' ? '매달' : '3개월마다'}
                    </p>
                  </div>
                  <MemorialDeleteButton id={m.id} name={m.name} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}