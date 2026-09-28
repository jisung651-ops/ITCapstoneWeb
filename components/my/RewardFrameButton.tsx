'use client';

import { useCallback, useState } from 'react';
import { Gift } from 'lucide-react';
import { claimRewardFrame } from '@/lib/actions';
import { RewardedAdModal } from '@/components/RewardedAdModal';

export function RewardFrameButton({ allOwned }: { allOwned: boolean }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleReward = useCallback(async () => {
    const result = await claimRewardFrame();
    if (!result.ok) setMessage(result.error);
    else if (result.data) setMessage(`${result.data.emoji} ${result.data.name}을 받았어요! 반려동물 편집에서 적용해 보세요.`);
    else setMessage('모든 프레임을 이미 모았어요!');
  }, []);

  if (allOwned) return <p className="text-xs font-bold text-[#8C532E]">🎉 모든 프레임을 모았어요!</p>;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-4 py-2.5 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] text-white text-sm font-bold inline-flex items-center gap-1.5"
      >
        <Gift className="w-4 h-4" /> 광고 보고 프레임 받기
      </button>
      {message && (
        <p role="status" className="mt-2 text-xs font-bold text-[#8C532E]">
          {message}
        </p>
      )}
      {open && <RewardedAdModal kind="frame" onClose={() => setOpen(false)} onRewarded={handleReward} />}
    </div>
  );
}
