'use client';

import { useState } from 'react';

// 계수는 lib/guides.ts "daily-calories" 본문의 표와 같은 값이다
const FACTORS = {
  dog: [
    { id: 'neutered', label: '성견 (중성화)', factor: 1.6 },
    { id: 'intact', label: '성견 (중성화 안 함)', factor: 1.8 },
    { id: 'puppy-young', label: '생후 4개월 미만', factor: 3.0 },
    { id: 'puppy', label: '생후 4개월 ~ 성견 전', factor: 2.0 },
    { id: 'diet', label: '체중 감량 중', factor: 1.0 },
  ],
  cat: [
    { id: 'neutered', label: '성묘 (중성화)', factor: 1.2 },
    { id: 'intact', label: '성묘 (중성화 안 함)', factor: 1.4 },
    { id: 'kitten', label: '아기 고양이', factor: 2.5 },
    { id: 'diet', label: '체중 감량 중', factor: 0.8 },
  ],
} as const;

const inputClass =
  'w-full px-3 py-2 text-sm rounded-xl border border-[#D5C2B1] focus:ring-2 focus:ring-[#E87A5D] focus:outline-none bg-white';

export function CalorieCalculator() {
  const [species, setSpecies] = useState<'dog' | 'cat'>('dog');
  const [weight, setWeight] = useState('5');
  const [stage, setStage] = useState<string>('neutered');
  const [foodKcal, setFoodKcal] = useState('');

  const options = FACTORS[species];
  const factor = options.find((o) => o.id === stage)?.factor ?? options[0].factor;
  const kg = Number(weight);
  const valid = Number.isFinite(kg) && kg > 0 && kg <= 100;
  const rer = valid ? 70 * Math.pow(kg, 0.75) : 0;
  const mer = rer * factor;
  const kcalPerKg = Number(foodKcal);
  const grams = kcalPerKg > 0 ? (mer / kcalPerKg) * 1000 : 0;

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#FFF9F3] border-2 border-[#F6DBC6]">
      <h2 className="text-base font-extrabold text-[#38281F] mb-4">⚖️ 하루 칼로리 계산기</h2>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <label className="block">
          <span className="block text-xs font-bold text-[#6D5344] mb-1">종류</span>
          <select
            value={species}
            onChange={(e) => {
              setSpecies(e.target.value as 'dog' | 'cat');
              setStage('neutered');
            }}
            className={inputClass}
          >
            <option value="dog">강아지</option>
            <option value="cat">고양이</option>
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#6D5344] mb-1">몸무게 (kg)</span>
          <input type="number" inputMode="decimal" min="0.1" max="100" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#6D5344] mb-1">상태</span>
          <select value={stage} onChange={(e) => setStage(e.target.value)} className={inputClass}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#6D5344] mb-1">사료 열량 (kcal/kg, 선택)</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder="포장지 참고, 예: 3600"
            value={foodKcal}
            onChange={(e) => setFoodKcal(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      {valid ? (
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center" aria-live="polite">
          <div className="p-3 rounded-2xl bg-white border border-[#EFE5DA]">
            <dt className="text-[11px] text-[#8C7B6F]">휴식 에너지(RER)</dt>
            <dd className="text-lg font-black text-[#38281F]">{Math.round(rer)} kcal</dd>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#EFE5DA]">
            <dt className="text-[11px] text-[#8C7B6F]">하루 권장량</dt>
            <dd className="text-lg font-black text-[#C4552E]">{Math.round(mer)} kcal</dd>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#EFE5DA]">
            <dt className="text-[11px] text-[#8C7B6F]">간식 허용량 (10%)</dt>
            <dd className="text-lg font-black text-[#38281F]">{Math.round(mer * 0.1)} kcal</dd>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#EFE5DA]">
            <dt className="text-[11px] text-[#8C7B6F]">사료 급여량</dt>
            <dd className="text-lg font-black text-[#38281F]">{grams ? `약 ${Math.round(grams)}g` : '-'}</dd>
          </div>
        </dl>
      ) : (
        <p className="text-xs font-bold text-rose-600">몸무게를 0.1~100kg 사이로 입력해 주세요.</p>
      )}
      <p className="text-[11px] text-[#A69385] mt-3">간식을 줬다면 그만큼 사료 양을 줄여 주세요. 계산값은 참고용이에요.</p>
    </div>
  );
}
