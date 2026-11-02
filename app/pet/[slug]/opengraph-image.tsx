import { ImageResponse } from 'next/og';
import { getPetBySlug } from '@/lib/data';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

export const alt = '랜선펫파크 반려동물 카드';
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
  const pet = await getPetBySlug(slug);

  const name = pet?.name ?? SITE_NAME;
  const headline = pet ? `${name}에게 간식 주고 가세요!` : SITE_NAME;
  const counter = pet ? `🍖 간식 ${pet.treat_count.toLocaleString()}개 받았어요` : '';
  const sub = pet ? (pet.breed || (pet.species === 'dog' ? '강아지' : '고양이')) : '';
  const text = `${headline}${counter}${sub}${SITE_NAME}`;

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
          alignItems: 'center',
          gap: 56,
          padding: 72,
          background: 'linear-gradient(135deg, #FFF3EA 0%, #FAE7DA 100%)',
          fontFamily: fonts.length ? 'Noto Sans KR' : undefined,
          color: '#38281F',
        }}
      >
        {pet?.avatar_url ? (
          <img
            src={absoluteUrl(pet.avatar_url)}
            alt=""
            width={400}
            height={400}
            style={{ borderRadius: 48, objectFit: 'cover', border: '12px solid white' }}
          />
        ) : (
          <div
            style={{
              width: 400,
              height: 400,
              borderRadius: 48,
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 200,
            }}
          >
            {pet?.species === 'cat' ? '🐱' : '🐶'}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 20 }}>
          {sub && <div style={{ fontSize: 34, color: '#8C532E' }}>{sub}</div>}
          <div style={{ fontSize: 68, lineHeight: 1.2, wordBreak: 'keep-all' }}>{headline}</div>
          {counter && (
            <div
              style={{
                display: 'flex',
                alignSelf: 'flex-start',
                fontSize: 38,
                color: 'white',
                background: '#E87A5D',
                padding: '14px 28px',
                borderRadius: 999,
              }}
            >
              {counter}
            </div>
          )}
          <div style={{ fontSize: 28, color: '#A69385', marginTop: 12 }}>{`🐾 ${SITE_NAME}`}</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
