# 랜선펫파크 | 반려동물 케어 대백과

> 강아지·고양이 케어 정보를 한곳에서 찾고, 우리 아이 사진을 마음껏 자랑하는 반려동물 사이트

**사이트 주소: [https://www.meowbow.co.kr](https://www.meowbow.co.kr)**

![랜선펫파크 첫 화면](public/readme.png)

## 만든 이유

반려동물 정보는 블로그와 커뮤니티에 흩어져 있고, 우리 아이를 자랑하려면 가입부터 해야 하는 곳이 많습니다. 랜선펫파크는 **케어 정보 + 자랑하기 + 놀이터**를 한곳에 모으고, **가입 없이 "바로 시작하기" 한 번**으로 쓸 수 있게 만들었습니다.

## 주요 기능

- **케어팁**: 예방접종, 위험 음식, 미용 같은 반려생활 정보 글과 칼로리 계산기
- **품종 백과사전**: 강아지·고양이 품종별 크기, 수명, 털빠짐, 성격, 주의할 질병 비교
- **셀럽펫**: 스타들의 반려동물과 그 품종 이야기, 공식 인스타그램 사진 카드
- **커뮤니티**: 반려동물 프로필과 일상 사진 올리기, 방문자에게 간식·쓰담쓰담·응원 받기, 방명록과 알림
- **주간 랭킹과 챌린지**: 이번 주 간식·쓰담·좋아요 1위, 매주 자동으로 바뀌는 챌린지
- **3D 펫파크**: 우리 아이 캐릭터로 즐기는 레이스·해변 놀이터와 상점
- **공유 페이지**: 반려동물별 주소(`/pet/[slug]`)와 카톡 공유 미리보기 카드
- 쇼핑 링크(`/go`)와 보상형 광고 — **둘 다 임시 구현** (아래 "수익화 기능 상태" 참고)

## 사용한 기술

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Supabase(DB, 인증, Storage) · three.js / react-three-fiber · Vercel

## 방문자 수 (2026.11.10 ~ 12.07, 4주)

| 네이버 검색 클릭 | 구글 검색 클릭 | GA 활성 사용자 |
| --- | --- | --- |
| - | - | - |

> 세 숫자는 측정 기준이 달라 서로 더하지 않습니다.

## 구조

| 경로 | 내용 |
| --- | --- |
| `app/` | 페이지와 라우트 (`/go` 쇼핑 리다이렉트, `/auth/callback` 로그인 콜백) |
| `components/` | UI 컴포넌트 (`pet/` 반려동물 페이지) |
| `lib/data.ts`, `lib/actions.ts` | 서버 조회 / 서버 액션(쓰기) |
| `lib/guides.ts`, `lib/challenges.ts`, `lib/treats.ts` | 정보 글, 챌린지 테마, 간식 메뉴 |
| `lib/affiliate.ts`, `lib/rewarded-ad.ts` | 쇼핑 링크·보상형 광고 설정 |
| `supabase/` | DB 스키마(RLS 포함)와 데모 데이터 |
| `proxy.ts` | 요청마다 로그인 세션 갱신 |

## Supabase 설정

환경변수가 없으면 데이터가 필요한 화면에 “서비스 준비 중” 안내가 나옵니다. 정보 글은 설정 없이도 보입니다.

1. [supabase.com](https://supabase.com)에서 프로젝트를 만듭니다.
2. **SQL Editor**에서 `supabase/migrations/0001_init.sql`을 실행한 뒤, 데모 데이터(보리·먼지)가 필요하면 `supabase/seed.sql`도 실행합니다.
3. **Project Settings → API**의 URL과 publishable 키를 `.env.local`에 넣습니다 (`.env.example` 참고). 배포 환경(Vercel 등)에도 같은 값을 넣고 **다시 빌드**해야 합니다. `NEXT_PUBLIC_` 값은 빌드할 때 코드에 들어가기 때문입니다.
4. **Authentication → Sign In / Providers → Anonymous**: 토글을 켭니다. 지금 로그인 버튼은 카카오/구글 대신 이 익명 로그인 하나만 사용합니다 (가입 절차 없이 "바로 시작하기" 한 번이면 끝).
   - 나중에 소셜 로그인을 다시 붙이고 싶다면 **Authentication → URL Configuration**에 Redirect URL(`/auth/callback`)을 등록하고 **Authentication → Providers**에서 Kakao/Google을 설정한 뒤, `components/LoginButtons.tsx`에 `signInWithOAuth` 버튼을 다시 추가하면 됩니다 (`app/auth/callback/route.ts`는 그대로 써도 됩니다).

```bash
npm install
npm run dev
```

## 수익화 기능 상태

### 쇼핑(제휴) 링크 — 임시 링크로 동작 중

- 간식 “실제로 사주기”, 반려동물 위시리스트, 정보 글 하단 추천 상품은 모두 `/go?q=검색어`를 거쳐 쇼핑몰로 이동합니다. 클릭은 `affiliate_clicks` 테이블에 기록됩니다.
- 지금은 **수수료가 없는 일반 쿠팡 검색 결과**(`https://www.coupang.com/np/search?q=...`)로 연결됩니다.
- 쿠팡 파트너스 등 제휴 승인을 받으면 `AFFILIATE_URL_TEMPLATE` 환경변수에 링크 템플릿을 넣으세요. `{query}`(검색어)나 `{url}`(쿠팡 검색 URL) 자리표시자를 쓸 수 있고, 설정하면 링크 옆 안내 문구도 쿠팡 파트너스 필수 고지 문구로 바뀝니다. 파트너스가 링크를 API로만 만들어 주는 방식이라면 `lib/affiliate.ts`의 `resolveShopUrl`만 고치면 됩니다.

### 보상형 광고 — 모의(임시) 광고

- “광고 보고 특별 케이크 주기(간식 ×3)”와 “광고 보고 프레임 받기”는 5초짜리 **광고 자리 화면**을 보여준 뒤 보상을 줍니다. 실제 광고가 아니라 수익은 없습니다.
- 모의 광고 남용을 막기 위해 브라우저당 하루 5회로 제한합니다. 이 제한은 브라우저 저장소 기준이라 우회할 수 있습니다.
- 실제 광고로 바꾸려면 Google Ad Manager 등에서 웹 보상형 광고 단위를 만든 뒤, `components/RewardedAdModal.tsx`의 재생 부분을 SDK 호출로 교체하세요. 보상 지급은 광고 네트워크의 서버 측 검증(SSV) 이후로 옮겨야 합니다.

## 알려진 한계

- 간식 주기와 쓰담쓰담은 비로그인도 가능하고, 요청 횟수 제한이 없습니다. 광고를 붙이기 전에 IP 기준 제한 등 어뷰징 방지가 필요합니다.
- 신고·차단 기능은 아직 없습니다.
- 사진이나 반려동물을 삭제해도 Storage에 올린 원본 파일은 남습니다.
