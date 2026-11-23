import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { safeNextPath } from '@/lib/safe-next';
import { LoginButtons } from '@/components/LoginButtons';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = { title: '로그인', robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === 'string' ? params.next : null);
  if (await getViewer()) redirect(next);

  return (
    <div className="max-w-sm mx-auto my-6 bg-white rounded-3xl border border-[#EBDCCF] p-6 sm:p-8 text-center">
      <p className="text-4xl mb-2">🐾</p>
      <h1 className="text-xl font-extrabold text-[#38281F] mb-1">랜선펫파크 시작하기</h1>
      <p className="text-sm text-[#7D6B5E] mb-6">가입 절차 없이 바로 시작해서 우리 아이를 등록하고, 응원과 좋아요를 남길 수 있어요.</p>
      <LoginButtons next={next} />
      {params.error && (
        <p role="alert" className="mt-4 text-xs font-bold text-rose-600">
          시작하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      <p className="mt-6 text-[11px] text-[#A69385]">간식 주기와 구경은 로그인 없이도 할 수 있어요.</p>
    </div>
  );
}
