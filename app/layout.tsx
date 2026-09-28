import type { Metadata } from "next";
import "./globals.css";

const title = "우리 집 반려동물 랜선 자랑";
const description =
  "포근하고 사랑스러운 우리 집 반려동물의 프로필, 일상 갤러리와 실시간 간식 주기 인터랙션이 있는 랜선 자랑 페이지";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=Pretendard:wght@300;400;500;600;700;800&family=Song+Myung&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAF7F2] text-[#42332B] antialiased selection:bg-[#FCE7D2] selection:text-[#8C532E]">
        {children}
      </body>
    </html>
  );
}
