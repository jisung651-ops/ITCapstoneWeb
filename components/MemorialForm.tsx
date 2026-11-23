'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { createMemorial, type MemorialInput } from '@/lib/actions';
import { ImagePicker } from './PetForm';

const inputClass =
  'w-full px-3 py-2 text-sm rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none bg-white';

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-[#6D5344] mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-[#A69385] mt-1">{hint}</span>}
    </label>
  );
}

export function MemorialForm() {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [quote, setQuote] = useState('');
  const [bio, setBio] = useState('');
  const [bornOn, setBornOn] = useState('');
  const [passedOn, setPassedOn] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [frequency, setFrequency] = useState<'monthly' | 'quarterly'>('monthly');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const input: MemorialInput = { name, species, avatarUrl, quote, bio, bornOn, passedOn, recipientEmail, frequency };
    // 성공하면 서버에서 /memorial로 이동시키므로 결과는 실패일 때만 돌아온다
    const result = await createMemorial(input);
    setBusy(false);
    if (result && !result.ok) setError(result.error);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <ImagePicker label="사진" value={avatarUrl} onChange={setAvatarUrl} aspect="aspect-square max-w-48" />

      <Field label="이름 *">
        <input type="text" required maxLength={20} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </Field>

      <Field label="소개" hint="어떤 아이였는지 자유롭게 적어주세요. 비워둬도 괜찮아요">
        <textarea rows={4} maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} className={`${inputClass} resize-none`} />
      </Field>

      <Field label="대표 한마디" hint="비워둬도 괜찮아요">
        <input type="text" maxLength={80} value={quote} onChange={(e) => setQuote(e.target.value)} className={inputClass} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="종류" hint="비워둬도 괜찮아요">
          <input type="text" maxLength={20} placeholder="예: 강아지" value={species} onChange={(e) => setSpecies(e.target.value)} className={inputClass} />
        </Field>
        <Field label="태어난 날" hint="비워둬도 괜찮아요">
          <input type="date" value={bornOn} onChange={(e) => setBornOn(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <Field label="떠난 날" hint="비워둬도 괜찮아요">
        <input type="date" value={passedOn} onChange={(e) => setPassedOn(e.target.value)} className={inputClass} />
      </Field>

      <div className="border-t border-[#EBDCCF] pt-5 space-y-4">
        <Field label="스토리 받을 이메일 *" hint="여기로 사진과 함께 추억 이야기를 보내드려요">
          <input
            type="email"
            required
            maxLength={200}
            placeholder="example@email.com"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="보내는 주기">
          <select value={frequency} onChange={(e) => setFrequency(e.target.value as 'monthly' | 'quarterly')} className={inputClass}>
            <option value="monthly">매달</option>
            <option value="quarterly">3개월마다</option>
          </select>
        </Field>
      </div>

      {error && <p role="alert" className="text-sm font-bold text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full py-3 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-1.5"
      >
        <Heart className="w-4 h-4" />
        {busy ? '등록 중…' : '추모 스토리 등록하기'}
      </button>
    </form>
  );
}