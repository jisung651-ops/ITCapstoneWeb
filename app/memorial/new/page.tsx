import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { MemorialForm } from '@/components/MemorialForm';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = { title: '추모 스토리 등록하기', robots: { index: false } };

export default async function NewMemorialPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const viewer = await getViewer();
  if (!viewer) redirect('/login?next=/memorial/new');

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8">
      <h1 className="text-xl font-extrabold text-[#38281F] mb-1">🕊️ 추모 스토리 등록하기</h1>
      <p className="text-xs text-[#8C7B6F] mb-6">
        등록하면 입력하신 이메일로 정해진 주기마다 사진과 함께 추억 이야기를 보내드려요.
      </p>
      <MemorialForm />
    </div>
  );
}