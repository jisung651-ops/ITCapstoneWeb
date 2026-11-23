import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website", locale: "ko_KR" },
  twitter: { card: "summary_large_image" },
  alternates: {
    // 페이지마다 자기 주소를 대표 주소로 알려 주소 변형(쿼리 등)으로 인한 중복 색인을 막는다
    canonical: "./",
    types: { "application/rss+xml": "/rss.xml" },
  },
  verification: {
    other: {
      "naver-site-verification": "7a2cd2bf14c304e71732cb0dfc03fd80f087e8bb",
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <head>
        {/* Google 태그 관리자 (GTM-NWHNJSBX). <head> 바로 다음에 와야 해서 가장 먼저 둔다. */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-NWHNJSBX"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        {/* 구글 애드센스 사이트 소유권 확인용 스니펫. 확인 크롤러가 <head>에서 찾으므로 여기에 둔다. */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8469887094011330"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        {/* 제목용 둥근 디스플레이체(Dongle). Pretendard는 구글 폰트에 없어서 아래 공식 CDN에서 따로 받는다. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Dongle:wght@300;400;700&display=swap" rel="stylesheet" />
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#42332B] antialiased selection:bg-[#FCE7D2] selection:text-[#8C532E]">
        {/* GTM 표준 설치: JS 꺼진 브라우저용 noscript. <body> 바로 다음에 와야 한다. */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NWHNJSBX"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: absoluteUrl("/"),
            description: SITE_DESCRIPTION,
            inLanguage: "ko-KR",
          }}
        />
        <SiteHeader />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
