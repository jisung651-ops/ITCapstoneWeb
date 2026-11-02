'use client';

import { useEffect, useMemo } from 'react';
import { Billboard } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace } from 'three';

interface LabelProps {
  text: string;
  position: [number, number, number];
  /** 말풍선 배경색. 없으면 글자만 그린다 */
  bg?: string;
  fg?: string;
  /** 월드 단위 글자 높이 */
  size?: number;
  fontPx?: number;
}

/**
 * 3D 공간에 뜨는 글자 라벨. 캔버스에 글자를 그려 텍스처로 쓴다.
 * (drei의 Html은 개발 모드에서 React 루트 언마운트 오류를 내서 쓰지 않는다.)
 */
export function Label({ text, position, bg, fg = '#38281F', size = 0.5, fontPx = 56 }: LabelProps) {
  const { texture, aspect } = useMemo(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const font = `700 ${fontPx}px "Pretendard Variable", "Pretendard", system-ui, sans-serif`;
    ctx.font = font;
    const padX = bg ? fontPx * 0.6 : 8;
    const padY = bg ? fontPx * 0.35 : 8;
    const w = Math.ceil(ctx.measureText(text).width + padX * 2);
    const h = Math.ceil(fontPx * 1.25 + padY * 2);
    canvas.width = w;
    canvas.height = h;
    // 크기를 바꾸면 컨텍스트가 초기화되므로 다시 설정한다
    ctx.font = font;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    if (bg) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, h / 2);
      ctx.fill();
    }
    ctx.fillStyle = fg;
    ctx.fillText(text, w / 2, h / 2 + fontPx * 0.04);
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    return { texture: tex, aspect: w / h };
  }, [text, bg, fg, fontPx]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <Billboard position={position}>
      <mesh renderOrder={10} scale={[size * aspect, size, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={texture} transparent depthTest={false} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}
