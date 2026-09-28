'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Gift, X } from 'lucide-react';
import { REWARD_COPY, REWARDED_AD, recordView, remainingViewsToday, type RewardKind } from '@/lib/rewarded-ad';

interface RewardedAdModalProps {
  kind: RewardKind;
  onClose: () => void;
  /** 광고를 끝까지 본 경우에만 호출된다 */
  onRewarded: () => void;
}

type Stage = 'intro' | 'playing' | 'done' | 'limit';

/**
 * 보상형 광고 모달 (임시 구현).
 * 실제 광고 SDK 대신 "광고 자리"를 정해진 시간 동안 보여준다. 교체 방법은 lib/rewarded-ad.ts 참고.
 */
export function RewardedAdModal({ kind, onClose, onRewarded }: RewardedAdModalProps) {
  const [stage, setStage] = useState<Stage>(() => (remainingViewsToday() > 0 ? 'intro' : 'limit'));
  const [secondsLeft, setSecondsLeft] = useState<number>(REWARDED_AD.durationSeconds);
  const copy = REWARD_COPY[kind];

  useEffect(() => {
    if (stage !== 'playing') return;
    const timer = setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft(secondsLeft - 1);
        return;
      }
      setSecondsLeft(0);
      recordView();
      setStage('done');
      onRewarded();
    }, 1000);
    return () => clearTimeout(timer);
  }, [stage, secondsLeft, onRewarded]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        className="bg-white rounded-3xl max-w-sm w-full p-6 border border-[#EBDCCF] shadow-2xl relative"
      >
        {stage !== 'playing' && (
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute top-4 right-4 p-1 rounded-lg text-[#8C7B6F] hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {stage === 'intro' && (
          <div className="text-center pt-2">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#FDE8DF] text-[#C4552E] flex items-center justify-center">
              <Gift className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#38281F] mb-1">{copy.title}</h3>
            <p className="text-sm text-[#7D6B5E] mb-1">{copy.description}</p>
            <p className="text-[11px] text-[#A69385] mb-5">오늘 {remainingViewsToday()}번 더 볼 수 있어요</p>
            <button
              type="button"
              onClick={() => setStage('playing')}
              className="w-full py-3 rounded-2xl bg-[#E87A5D] hover:bg-[#D9694B] text-white font-bold text-sm"
            >
              광고 보기 ({REWARDED_AD.durationSeconds}초)
            </button>
          </div>
        )}

        {stage === 'playing' && (
          <div className="text-center">
            <div className="aspect-video w-full rounded-2xl bg-[#F2E8DC] border-2 border-dashed border-[#D5BCAB] flex flex-col items-center justify-center mb-4">
              <span className="text-[11px] font-bold text-[#A69385] uppercase tracking-wider">AD</span>
              <span className="text-sm font-bold text-[#6D5344]">광고 영역 (임시)</span>
            </div>
            <p className="text-sm font-bold text-[#38281F]">
              {secondsLeft}초 후 보상이 지급돼요
            </p>
            <div className="mt-3 w-full h-2 bg-[#F2E5D8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E87A5D] transition-all duration-1000 ease-linear"
                style={{ width: `${((REWARDED_AD.durationSeconds - secondsLeft) / REWARDED_AD.durationSeconds) * 100}%` }}
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 text-xs text-[#A69385] underline"
            >
              그만 보기 (보상 없음)
            </button>
          </div>
        )}

        {stage === 'done' && (
          <div className="text-center pt-2">
            <p className="text-4xl mb-2">🎉</p>
            <h3 className="text-lg font-extrabold text-[#38281F] mb-4">보상을 받았어요!</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-[#38281F] text-white font-bold text-sm"
            >
              확인
            </button>
          </div>
        )}

        {stage === 'limit' && (
          <div className="text-center pt-2">
            <p className="text-4xl mb-2">🌙</p>
            <h3 className="text-lg font-extrabold text-[#38281F] mb-1">오늘은 모두 봤어요</h3>
            <p className="text-sm text-[#7D6B5E]">내일 다시 보상을 받을 수 있어요.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
