'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { ChevronDown, Save, Trash2 } from 'lucide-react';
import type { Pet, PetSpecies } from '@/lib/types';
import { FRAMES } from '@/lib/frames';
import { createPet, deletePet, updatePet, type PetInput } from '@/lib/actions';
import { uploadImage } from '@/lib/upload';
import { soundEffects } from '@/lib/audio';

interface PetFormProps {
  pet?: Pet;
  ownedFrames: string[];
}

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

function toLines(list: string[] | undefined) {
  return (list ?? []).join('\n');
}

function fromLines(text: string) {
  return text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
}

function randomSlug() {
  return `pet-${Math.random().toString(36).slice(2, 8)}`;
}

export function ImagePicker({
  label,
  value,
  onChange,
  aspect,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  aspect: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  return (
    <div>
      <span className="block text-xs font-bold text-[#6D5344] mb-1">{label}</span>
      <label className={`relative block ${aspect} w-full rounded-2xl border-2 border-dashed border-[#D5C2B1] bg-[#FAF5EE] overflow-hidden cursor-pointer`}>
        {value ? (
          <img src={value} alt={`${label} 미리보기`} className="w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#8C7B6F]">
            눌러서 사진 올리기
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 bg-white/70 flex items-center justify-center text-xs font-bold text-[#6D5344]">
            올리는 중…
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            setError('');
            try {
              onChange(await uploadImage(file));
            } catch (err) {
              setError(err instanceof Error ? err.message : '사진을 올리지 못했어요.');
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {error && <p className="text-[11px] font-bold text-rose-600 mt-1">{error}</p>}
    </div>
  );
}

export function PetForm({ pet, ownedFrames }: PetFormProps) {
  const [species, setSpecies] = useState<PetSpecies>(pet?.species ?? 'dog');
  const [slug, setSlug] = useState(pet?.slug ?? randomSlug());
  const [name, setName] = useState(pet?.name ?? '');
  const [breed, setBreed] = useState(pet?.breed ?? '');
  const [gender, setGender] = useState<'남아' | '여아'>(pet?.gender ?? '남아');
  const [birthdate, setBirthdate] = useState(pet?.birthdate ?? '');
  const [weight, setWeight] = useState(pet?.weight ?? '');
  const [mbti, setMbti] = useState(pet?.mbti ?? '');
  const [quote, setQuote] = useState(pet?.quote ?? '');
  const [bio, setBio] = useState(pet?.bio ?? '');
  const [guardianNote, setGuardianNote] = useState(pet?.guardian_note ?? '');
  const [avatarUrl, setAvatarUrl] = useState(pet?.avatar_url ?? '');
  const [bannerUrl, setBannerUrl] = useState(pet?.banner_url ?? '');
  const [tags, setTags] = useState(toLines(pet?.tags));
  const [likes, setLikes] = useState(toLines(pet?.likes));
  const [dislikes, setDislikes] = useState(toLines(pet?.dislikes));
  const [wishlist, setWishlist] = useState(toLines(pet?.wishlist));
  const [frame, setFrame] = useState(pet?.frame ?? 'none');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const availableFrames = FRAMES.filter((f) => ownedFrames.includes(f.id));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const input: PetInput = {
      slug,
      name,
      species,
      breed,
      gender,
      birthdate,
      weight,
      mbti,
      quote,
      bio,
      guardianNote,
      avatarUrl,
      bannerUrl,
      tags: fromLines(tags),
      likes: fromLines(likes),
      dislikes: fromLines(dislikes),
      wishlist: fromLines(wishlist),
      frame,
    };
    // 성공하면 서버에서 반려동물 페이지로 이동시키므로 결과는 실패일 때만 돌아온다
    const result = pet ? await updatePet(pet.id, input) : await createPet(input);
    setBusy(false);
    if (result && !result.ok) setError(result.error);
    else soundEffects.playChime();
  };

  const handleDelete = async () => {
    if (!pet) return;
    if (!window.confirm(`${pet.name}의 페이지와 사진, 방명록이 모두 삭제돼요. 정말 삭제할까요?`)) return;
    const result = await deletePet(pet.id);
    if (result && !result.ok) setError(result.error);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex gap-3">
        {(['dog', 'cat'] as const).map((s) => (
          <label
            key={s}
            className={`flex-1 p-3 rounded-2xl border-2 text-center cursor-pointer font-bold ${
              species === s ? 'border-[#E87A5D] bg-[#FDF1EB] text-[#C4552E]' : 'border-[#EBDCCF] bg-white text-[#7D6B5E]'
            }`}
          >
            <input type="radio" name="species" value={s} checked={species === s} onChange={() => setSpecies(s)} className="sr-only" />
            {s === 'dog' ? '🐶 강아지' : '🐱 고양이'}
          </label>
        ))}
      </div>

      <ImagePicker label="대표 사진" value={avatarUrl} onChange={setAvatarUrl} aspect="aspect-square max-w-48" />

      <Field label="이름 *">
        <input type="text" required maxLength={20} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </Field>

      <Field label="대표 한 줄 어록" hint="비워둬도 괜찮아요">
        <input type="text" maxLength={80} value={quote} onChange={(e) => setQuote(e.target.value)} className={inputClass} />
      </Field>
      <Field label="소개글" hint="비워둬도 괜찮아요">
        <textarea rows={4} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} className={`${inputClass} resize-none`} />
      </Field>

      <details className="group rounded-2xl border border-[#EBDCCF] bg-white/60 open:bg-white">
        <summary className="list-none cursor-pointer select-none flex items-center justify-between px-4 py-3 text-xs font-bold text-[#6D5344]">
          <span>더 꾸미기 (전부 선택사항, 안 채워도 등록돼요)</span>
          <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
        </summary>

        <div className="px-4 pb-5 pt-1 space-y-4 border-t border-[#EBDCCF]">
          <ImagePicker label="커버 사진" value={bannerUrl} onChange={setBannerUrl} aspect="aspect-[16/7]" />

          <div className="grid grid-cols-2 gap-3">
            <Field label="품종">
              <input
                type="text"
                maxLength={40}
                placeholder={species === 'dog' ? '예: 말티즈' : '예: 코리안 숏헤어'}
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="페이지 주소" hint="영문 소문자·숫자·하이픈(-)만. 비워두면 자동 생성돼요.">
              <div className="flex items-center rounded-xl border border-[#D5C2B1] bg-white focus-within:ring-2 focus-within:ring-[#E87A5D] overflow-hidden">
                <span className="pl-3 text-sm text-[#A69385] whitespace-nowrap">/pet/</span>
                <input
                  type="text"
                  required
                  pattern="[a-z0-9][a-z0-9\-]{1,29}"
                  maxLength={30}
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase())}
                  className="flex-1 min-w-0 px-1 py-2 text-sm focus:outline-none"
                />
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Field label="성별">
              <select value={gender} onChange={(e) => setGender(e.target.value as '남아' | '여아')} className={inputClass}>
                <option value="남아">남아</option>
                <option value="여아">여아</option>
              </select>
            </Field>
            <Field label="생일">
              <input type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} className={inputClass} />
            </Field>
            <Field label="몸무게">
              <input type="text" maxLength={10} placeholder="예: 4.3kg" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputClass} />
            </Field>
            <Field label="MBTI/성격">
              <input type="text" maxLength={20} placeholder="예: ENFP" value={mbti} onChange={(e) => setMbti(e.target.value)} className={inputClass} />
            </Field>
          </div>

          <Field label="반려인의 한마디">
            <input type="text" maxLength={150} value={guardianNote} onChange={(e) => setGuardianNote(e.target.value)} className={inputClass} />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="태그" hint="줄바꿈이나 쉼표로 구분 (최대 6개)">
              <textarea rows={3} value={tags} onChange={(e) => setTags(e.target.value)} placeholder={'#미소천사\n#산책중독'} className={`${inputClass} resize-none`} />
            </Field>
            <Field label="좋아하는 것" hint="최대 6개">
              <textarea rows={3} value={likes} onChange={(e) => setLikes(e.target.value)} className={`${inputClass} resize-none`} />
            </Field>
            <Field label="싫어하는 것" hint="최대 6개">
              <textarea rows={3} value={dislikes} onChange={(e) => setDislikes(e.target.value)} className={`${inputClass} resize-none`} />
            </Field>
          </div>

          <Field label="위시리스트 (좋아하는 간식·용품)" hint="상품 이름을 적으면 방문자에게 쇼핑 링크로 보여져요. 예: 강아지 고구마 말랭이">
            <textarea rows={3} value={wishlist} onChange={(e) => setWishlist(e.target.value)} className={`${inputClass} resize-none`} />
          </Field>

          <div>
            <span className="block text-xs font-bold text-[#6D5344] mb-1">프로필 프레임</span>
            {availableFrames.length === 0 ? (
              <p className="text-xs text-[#A69385]">내 정보 페이지에서 광고를 보고 프레임을 받을 수 있어요.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[{ id: 'none', name: '없음', emoji: '⬜' }, ...availableFrames].map((f) => (
                  <label
                    key={f.id}
                    className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      frame === f.id ? 'border-[#E87A5D] bg-[#FDF1EB] text-[#C4552E]' : 'border-[#EBDCCF] text-[#7D6B5E]'
                    }`}
                  >
                    <input type="radio" name="frame" value={f.id} checked={frame === f.id} onChange={() => setFrame(f.id)} className="sr-only" />
                    {f.emoji} {f.name}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </details>

      {error && <p role="alert" className="text-sm font-bold text-rose-600">{error}</p>}

      <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
        {pet && (
          <button
            type="button"
            onClick={handleDelete}
            className="py-2.5 px-4 rounded-xl border border-rose-200 text-rose-600 text-sm font-bold hover:bg-rose-50 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> 삭제
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="flex-1 py-3 rounded-xl bg-[#E87A5D] hover:bg-[#D9694B] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-1.5"
        >
          <Save className="w-4 h-4" />
          {busy ? '저장 중…' : pet ? '저장하기' : '등록하고 자랑 시작하기'}
        </button>
      </div>
    </form>
  );
}
