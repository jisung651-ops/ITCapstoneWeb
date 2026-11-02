// 검색엔진에 페이지 내용을 구조화해서 알려주는 JSON-LD 스크립트.
// `<`를 이스케이프해서 데이터에 태그가 섞여도 스크립트가 깨지거나 주입되지 않게 한다.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\u003c') }}
    />
  );
}
