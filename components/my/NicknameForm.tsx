'use client';

import { useState, type FormEvent } from 'react';
import { updateNickname } from '@/lib/actions';

export function NicknameForm({ nickname }: { nickname: string }) {
  const [value, setValue] = useState(nickname);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await updateNickname(value);
    setBusy(false);
    setMessage(result.ok ? '저장했어요!' : result.error);
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <label className="flex-1">
        <span className="block text-xs font-bold text-[#6D5344] mb-1">닉네임 (방명록에 표시돼요)</span>
        <input
          type="text"
          required
          maxLength={20}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none"
        />
      </label>
      <button type="submit" disabled={busy} className="px-4 py-2 rounded-xl bg-[#38281F] text-white text-sm font-bold disabled:opacity-60">
        저장
      </button>
      {message && (
        <span role="status" className="text-xs font-bold text-[#8C532E] self-center">
          {message}
        </span>
      )}
    </form>
  );
}
