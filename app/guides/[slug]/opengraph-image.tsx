import { ImageResponse } from 'next/og';
import { guideBySlug } from '@/lib/guides';
import { SITE_NAME } from '@/lib/site';

export const alt = '반려생활 정보 글';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** 카드에 쓰이는 글자만 담은 한글 폰트를 받아온다 (ImageResponse 기본 폰트에는 한글이 없다). */
async function loadKoreanFont(text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@800&text=${encodeURIComponent(text)}`,
  ).then((res) => res.text());
  const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error('font not found');
  return fetch(url).then((res) => res.arrayBuffer());
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guideBySlug(slug);

  const title = guide?.title ?? SITE_NAME;
  const category = guide ? `${guide.category} · 반려동물 케어 대백과` : '';
  const text = `${title}${category}${SITE_NAME}`;

  let fonts: { name: string; data: ArrayBuffer; weight: 800; style: 'normal' }[] = [];
  try {
    fonts = [{ name: 'Noto Sans KR', data: await loadKoreanFont(text), weight: 800, style: 'normal' }];
  } catch {
    // 폰트를 못 받으면 기본 폰트로라도 이미지를 만든다
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 28,
          padding: 80,
          background: 'linear-gradient(135deg, #FFF3EA 0%, #FAE7DA 100%)',
          fontFamily: fonts.length ? 'Noto Sans KR' : undefined,
          color: '#38281F',
        }}
      >
        {category && <div style={{ fontSize: 34, color: '#8C532E' }}>{category}</div>}
        <div style={{ fontSize: 78, lineHeight: 1.25, wordBreak: 'keep-all' }}>{title}</div>
        <div style={{ fontSize: 30, color: '#A69385', marginTop: 16 }}>{`🐾 ${SITE_NAME}`}</div>
      </div>
    ),
    { ...size, fonts },
  );
}
