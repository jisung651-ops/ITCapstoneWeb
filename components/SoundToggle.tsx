'use client';

import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEffects } from '@/lib/audio';

export function SoundToggle() {
  const [enabled, setEnabled] = useState(true);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    soundEffects.enabled = next;
    if (next) soundEffects.playPop();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? '효과음 끄기' : '효과음 켜기'}
      className="p-2 rounded-xl bg-white border border-[#EBDCCF] text-[#7D6B5E] hover:border-[#D5BCAB]"
    >
      {enabled ? <Volume2 className="w-4 h-4 text-[#8C532E]" /> : <VolumeX className="w-4 h-4 text-[#B5A599]" />}
    </button>
  );
}
