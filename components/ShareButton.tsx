'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { soundEffects } from '@/lib/audio';

interface ShareButtonProps {
  title: string;
  text: string;
  className?: string;
}

/** 모바일에서는 기기 공유 시트(카카오톡 등), 데스크톱에서는 링크 복사 */
export function ShareButton({ title, text, className }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    soundEffects.playPop();
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('아래 링크를 복사해 주세요', url);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={
        className ??
        'px-3.5 py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-[#EBDCCF] text-[#6D5344] hover:text-[#38281F] text-xs font-bold shadow-md transition-all flex items-center gap-1.5 active:scale-95'
      }
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-emerald-700">링크 복사됨!</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5 text-[#E87A5D]" />
          <span>자랑 공유하기</span>
        </>
      )}
    </button>
  );
}
