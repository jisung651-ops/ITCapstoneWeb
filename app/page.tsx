export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#eff6ff_0%,_#dbeafe_25%,_#bfdbfe_48%,_#93c5fd_100%)] text-sky-950">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-16">
        <section className="w-full rounded-[32px] border border-white/60 bg-white/70 p-8 shadow-[0_30px_80px_rgba(37,99,235,0.18)] backdrop-blur-md sm:p-12">
          <div className="inline-flex items-center rounded-full border border-sky-200 bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700">
            CapsApp
          </div>

          <h1 className="mt-6 max-w-2xl text-4xl font-bold tracking-tight text-sky-950 sm:text-5xl">
            푸른 아이디어를
            <span className="text-sky-600"> 한결 더 명확하게</span>
            <br />
            만드는 경험
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-sky-800/80">
            빠른 실행, 깔끔한 디자인, 믿을 수 있는 흐름까지.
            CapsApp은 누구나 쉽게 사용할 수 있는 스마트한 시작 화면을 제공합니다.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <a
              href="#"
              className="inline-flex items-center justify-center rounded-full bg-sky-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:bg-sky-500"
            >
              시작하기
            </a>
            <a
              href="#"
              className="inline-flex items-center justify-center rounded-full border border-sky-200 bg-white px-6 py-3 text-base font-semibold text-sky-700 transition hover:bg-sky-50"
            >
              더 알아보기
            </a>
          </div>

          <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
            <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
              <p className="text-sm text-sky-600">속도</p>
              <p className="mt-2 text-2xl font-bold text-sky-900">1.8x</p>
            </div>
            <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
              <p className="text-sm text-sky-600">사용성</p>
              <p className="mt-2 text-2xl font-bold text-sky-900">94%</p>
            </div>
            <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
              <p className="text-sm text-sky-600">안정성</p>
              <p className="mt-2 text-2xl font-bold text-sky-900">99.9%</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
