import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto my-16 text-center">
      <p className="text-5xl mb-3">🐾</p>
      <h1 className="text-xl font-extrabold text-[#38281F] mb-2">페이지를 찾을 수 없어요</h1>
      <p className="text-sm text-[#7D6B5E] mb-6">주소가 바뀌었거나 삭제된 페이지예요.</p>
      <Link href="/" className="px-5 py-2.5 rounded-2xl bg-[#E87A5D] text-white text-sm font-bold">
        홈으로 가기
      </Link>
    </div>
  );
}
