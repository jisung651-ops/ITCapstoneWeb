/** Supabase 환경변수가 없을 때 데이터가 필요한 화면 대신 보여준다. */
export function SetupNotice() {
  return (
    <div className="max-w-xl mx-auto my-10 p-6 rounded-3xl bg-white border border-[#EBDCCF] text-center">
      <p className="text-3xl mb-2">🛠️</p>
      <h2 className="text-lg font-extrabold text-[#38281F] mb-2">서비스 준비 중이에요</h2>
      <p className="text-sm text-[#7D6B5E] leading-relaxed">
        데이터베이스가 아직 연결되지 않았어요. 운영자는 README의 “Supabase 설정” 절차에 따라
        <code className="mx-1 px-1.5 py-0.5 rounded bg-[#F5ECE1] text-xs">NEXT_PUBLIC_SUPABASE_URL</code>
        환경변수를 설정해 주세요.
      </p>
    </div>
  );
}
