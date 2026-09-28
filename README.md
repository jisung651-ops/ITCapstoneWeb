# 우리 집 반려동물 랜선 자랑

반려동물 프로필, 일상 사진 갤러리, 간식 주기 인터랙션, 방명록이 있는 랜선 자랑 페이지입니다.

## 실행

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 구조

- `app/page.tsx` — 메인 페이지
- `app/_pet/` — 앱 컴포넌트, 목업 데이터, 효과음
- `public/images/` — 반려동물 사진

데이터(프로필 수정, 사진, 방명록)는 브라우저 localStorage에 저장됩니다.
