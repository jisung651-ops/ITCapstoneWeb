'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function LoginButtons({ next }: { next: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const start = async () => {
    setPending(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      setError('시작하지 못했어요. 잠시 후 다시 시도해 주세요.');
      setPending(false);
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={start}
        disabled={pending}
        className="w-full py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-sm disabled:opacity-60"
      >
        {pending ? '시작하는 중…' : '바로 시작하기'}
      </button>
      {error && <p role="alert" className="text-xs font-bold text-rose-600 text-center">{error}</p>}
    </div>
  );
}