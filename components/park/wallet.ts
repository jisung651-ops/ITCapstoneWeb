'use client';

import { useSyncExternalStore } from 'react';

// 펫파크 내부 재화(크레딧)와 수집품 보관함.
//
// 지금은 이 브라우저의 localStorage에만 저장한다(임시). 브라우저 저장소는 사용자가 마음대로 고칠 수 있으므로
// 나중에 복장·이모티콘 해금 상점을 만들 때는 서버(DB)로 옮기고, 지급량과 일일 한도도 서버에서 계산해야 한다.

export interface Wallet {
  credits: number;
  /** 주운 조개 (교환 전) */
  shells: number;
  /** 잡은 게 (교환 전) */
  crabs: number;
  /** 한도 계산용 날짜 (YYYY-MM-DD, 기기 시간 기준) */
  day: string;
  /** 오늘 레이스로 받은 크레딧 */
  raceToday: number;
  /** 오늘 교환으로 받은 크레딧 */
  exchangeToday: number;
}

/** 수집품 하나당 교환 크레딧 */
export const SHELL_RATE = 5;
export const CRAB_RATE = 8;
/** 하루에 얻을 수 있는 크레딧 상한 — 같은 일을 반복해서 모으는 것을 막는다 */
export const RACE_DAILY_CAP = 400;
export const EXCHANGE_DAILY_CAP = 300;

/** 레이스 순위별 보상 (1~4등), 무사고 보너스 */
export const RACE_REWARDS = [100, 60, 40, 20];
export const CLEAN_BONUS = 30;

const KEY = 'petpark:wallet:v1';

function today() {
  return new Date().toLocaleDateString('sv');
}

function fresh(): Wallet {
  return { credits: 0, shells: 0, crabs: 0, day: today(), raceToday: 0, exchangeToday: 0 };
}

function load(): Wallet {
  if (typeof window === 'undefined') return fresh();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fresh();
    const v = JSON.parse(raw) as Partial<Wallet>;
    const w: Wallet = { ...fresh(), ...v };
    // 숫자가 아닌 값이나 음수는 버린다
    for (const k of ['credits', 'shells', 'crabs', 'raceToday', 'exchangeToday'] as const) {
      if (!Number.isFinite(w[k]) || w[k] < 0) w[k] = 0;
    }
    return rollDay(w);
  } catch {
    return fresh();
  }
}

/** 날짜가 바뀌었으면 오늘 한도를 새로 시작한다 */
function rollDay(w: Wallet): Wallet {
  return w.day === today() ? w : { ...w, day: today(), raceToday: 0, exchangeToday: 0 };
}

let state: Wallet = fresh();
let loaded = false;
const listeners = new Set<() => void>();

function ensureLoaded() {
  if (!loaded && typeof window !== 'undefined') {
    loaded = true;
    state = load();
  }
}

function commit(next: Wallet) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장소를 쓸 수 없어도 이번 접속 동안은 동작하게 둔다
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function snapshot() {
  ensureLoaded();
  return state;
}

const SERVER = fresh();

/** 화면에서 현재 지갑을 읽는다. 값이 바뀔 때만 다시 그려진다. */
export function useWallet(): Wallet {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER);
}

export function addShells(n = 1) {
  const w = rollDay(snapshot());
  commit({ ...w, shells: w.shells + n });
}

export function addCrabs(n = 1) {
  const w = rollDay(snapshot());
  commit({ ...w, crabs: w.crabs + n });
}

export interface RaceSettlement {
  /** 등수 보상 */
  base: number;
  /** 무사고 보너스 */
  clean: number;
  /** 한도를 적용해 실제로 받은 양 */
  granted: number;
  /** 하루 한도 때문에 깎였는지 */
  capped: boolean;
}

/** 레이스 결과에 따른 보상을 계산하고 지급한다. 포기(기권)는 보상이 없다. */
export function settleRace(rank: number, hits: number, gaveUp: boolean): RaceSettlement {
  if (gaveUp) return { base: 0, clean: 0, granted: 0, capped: false };
  const w = rollDay(snapshot());
  const base = RACE_REWARDS[Math.max(0, Math.min(RACE_REWARDS.length - 1, rank - 1))];
  const clean = hits === 0 ? CLEAN_BONUS : 0;
  const total = base + clean;
  const room = Math.max(0, RACE_DAILY_CAP - w.raceToday);
  const granted = Math.min(total, room);
  commit({ ...w, credits: w.credits + granted, raceToday: w.raceToday + granted });
  return { base, clean, granted, capped: granted < total };
}

export interface ExchangeResult {
  shells: number;
  crabs: number;
  granted: number;
  /** 하루 교환 한도 때문에 일부만 교환됐는지 */
  limited: boolean;
}

/** 가진 수집품을 크레딧으로 바꾼다. 오늘 한도까지만 교환하고 나머지는 보관함에 남는다. */
export function exchangeAll(): ExchangeResult {
  const w = rollDay(snapshot());
  let room = Math.max(0, EXCHANGE_DAILY_CAP - w.exchangeToday);
  let shells = 0;
  let crabs = 0;
  while (shells < w.shells && room >= SHELL_RATE) {
    shells += 1;
    room -= SHELL_RATE;
  }
  while (crabs < w.crabs && room >= CRAB_RATE) {
    crabs += 1;
    room -= CRAB_RATE;
  }
  const granted = shells * SHELL_RATE + crabs * CRAB_RATE;
  commit({
    ...w,
    credits: w.credits + granted,
    shells: w.shells - shells,
    crabs: w.crabs - crabs,
    exchangeToday: w.exchangeToday + granted,
  });
  return { shells, crabs, granted, limited: shells < w.shells || crabs < w.crabs };
}
