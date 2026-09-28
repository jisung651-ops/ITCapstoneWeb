'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function LoginButtons({ next }: { next: string }) {
  const [pending, setPending] = useState<'kakao' | 'google' | null>(null);
  const [error, setError] = useState('');

  const signIn = async (provider: 'kakao' | 'google') => {
    setPending(provider);
    setError('');
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (error) {
      setError('로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.');
      setPending(null);
    }
  };

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => signIn('kakao')}
        disabled={pending !== null}
        className="w-full py-3 rounded-2xl bg-[#FEE500] text-[#191600] font-bold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
      >
        <span aria-hidden>💬</span>
        {pending === 'kakao' ? '카카오로 이동 중…' : '카카오로 시작하기'}
      </button>
      <button
        type="button"
        onClick={() => signIn('google')}
        disabled={pending !== null}
        className="w-full py-3 rounded-2xl bg-white border border-[#DADCE0] text-[#3C4043] font-bold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
      >
        <span aria-hidden className="font-black text-[#4285F4]">G</span>
        {pending === 'google' ? '구글로 이동 중…' : '구글로 시작하기'}
      </button>
      {error && <p role="alert" className="text-xs font-bold text-rose-600 text-center">{error}</p>}
    </div>
  );
}
