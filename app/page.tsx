const quickFeatures = [
  { label: "자동 분류", value: "94% 정확도", tone: "bg-cyan-500/10 text-cyan-700" },
  { label: "실시간 요약", value: "2.3초 반응", tone: "bg-violet-500/10 text-violet-700" },
  { label: "팀 공유", value: "12개 채널", tone: "bg-emerald-500/10 text-emerald-700" },
];

const experiments = [
  {
    title: "AI 메모 자동 정리",
    desc: "회의 내용을 기준으로 문서를 자동 분류하고 핵심 액션만 남겨줘요.",
    tag: "실험 기능 01",
  },
  {
    title: "일정 기반 추천",
    desc: "업무 패턴을 학습해 가장 적절한 다음 행동을 제안해 드립니다.",
    tag: "실험 기능 02",
  },
];

const weekDays = ["월", "화", "수", "목", "금", "토", "일"];
const calendarDays = [29, 30, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
// 테스트용 주석입니다.
const stockItems = [
  { name: "코스피", value: "2,632.45", delta: "+18.42", up: true },
  { name: "삼성전자", value: "71,500", delta: "+1.2%", up: true },
  { name: "엔비디아", value: "113.20", delta: "-0.7%", up: false },
  { name: "SK하이닉스", value: "178,300", delta: "+2.4%", up: true },
  { name: "애플", value: "226.80", delta: "-0.3%", up: false },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#eff6ff_0%,_#dbeafe_22%,_#d7ebff_45%,_#c5d8ff_100%)] text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between rounded-full border border-white/60 bg-white/55 px-4 py-3 shadow-[0_10px_30px_rgba(59,130,246,0.08)] backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-sm font-bold text-white shadow-lg shadow-sky-500/30">
              C
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">CapsApp</p>
            </div>
          </div>

          <nav className="hidden items-center gap-8 text-sm text-slate-600 md:flex">
            <a href="#" className="transition hover:text-sky-700">대시보드</a>
            <a href="#" className="transition hover:text-sky-700">기능</a>
            <a href="#" className="transition hover:text-sky-700">업무</a>
            <a href="#" className="transition hover:text-sky-700">리소스</a>
          </nav>

          <button className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-100">
            로그인
          </button>
        </header>

        <section className="mt-8 grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[32px] border border-white/60 bg-white/70 p-6 shadow-[0_25px_70px_rgba(59,130,246,0.12)] backdrop-blur-md sm:p-8 lg:p-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-sky-700">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              Daily workflow
            </div>

            <h1 className="mt-6 max-w-xl text-4xl font-bold tracking-[-0.05em] text-slate-900 sm:text-5xl">
              팀의 하루를
              <span className="text-sky-600"> 더 똑똑하게</span>
              <br />
              연결해 드립니다
            </h1>

            <p className="mt-5 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
              일상 업무를 더 빠르게, 더 깔끔하게 정리하고
              실험적인 자동화 기능으로 팀 협업을 한 단계 앞서나가세요.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="#"
                className="inline-flex items-center justify-center rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-500"
              >
                무료 체험
              </a>
              <a
                href="#"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-sky-200 hover:text-sky-700"
              >
                데모 보기
              </a>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {quickFeatures.map((feature) => (
                <div key={feature.label} className={`rounded-2xl border border-slate-100 p-4 ${feature.tone}`}>
                  <p className="text-xs font-medium uppercase tracking-[0.08em]">{feature.label}</p>
                  <p className="mt-2 text-lg font-bold">{feature.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-sky-100 bg-slate-950 p-5 text-white shadow-[0_25px_80px_rgba(14,116,144,0.2)] sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-sky-300">Status</p>
                <h2 className="mt-2 text-2xl font-bold">오늘의 작업</h2>
              </div>
              <div className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                Live
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {[
                ["문서 정리", "08:40", "완료"],
                ["과제 분석", "09:15", "진행 중"],
                ["리포트 공유", "11:20", "대기"],
              ].map(([label, time, state], index) => (
                <div key={label} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-100">{label}</p>
                    <p className="text-xs text-slate-400">{time}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      index === 0
                        ? "bg-emerald-500/15 text-emerald-300"
                        : index === 1
                          ? "bg-sky-500/15 text-sky-300"
                          : "bg-slate-500/20 text-slate-200"
                    }`}
                  >
                    {state}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-sky-500/20 bg-sky-500/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.15em] text-sky-300">Insights</p>
                  <p className="mt-2 text-lg font-semibold text-white">업무량 18% 감소</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-400/20 text-lg text-sky-300">
                  ↑
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {experiments.map((feature) => (
            <div key={feature.title} className="rounded-[28px] border border-sky-100 bg-white/70 p-5 shadow-[0_18px_50px_rgba(37,99,235,0.06)] backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-700">
                  {feature.tag}
                </span>
                <span className="text-xl">✦</span>
              </div>

              <h3 className="mt-4 text-xl font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">{feature.desc}</p>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2">
                <span className="text-sm text-slate-500">예측 정확도</span>
                <span className="text-sm font-semibold text-sky-700">92.4%</span>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-5 xl:grid-cols-[0.9fr_1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-sky-100 bg-white/75 p-5 shadow-[0_20px_50px_rgba(37,99,235,0.08)] backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Date</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">2026.09.21</h3>
              </div>
              <div className="rounded-full bg-sky-100 px-3 py-1 text-sm font-medium text-sky-700">월요일</div>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-2 text-center text-xs text-slate-500">
              {weekDays.map((day) => (
                <div key={day} className="py-2 font-medium">{day}</div>
              ))}
              {calendarDays.map((day, index) => (
                <div
                  key={`${day}-${index}`}
                  className={`flex h-9 items-center justify-center rounded-xl ${
                    day === 21
                      ? "bg-sky-600 font-bold text-white shadow-lg shadow-sky-500/25"
                      : day < 1 || day > 28
                        ? "text-slate-300"
                        : "bg-slate-50 text-slate-600"
                  }`}
                >
                  {day > 28 ? day - 28 : day}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-sky-100 bg-white/75 p-5 shadow-[0_20px_50px_rgba(37,99,235,0.08)] backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Weather</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">서울</h3>
              </div>
              <div className="text-4xl">☀️</div>
            </div>

            <div className="mt-5 flex items-end justify-between">
              <div>
                <p className="text-5xl font-bold tracking-[-0.06em] text-sky-700">26°</p>
                <p className="mt-2 text-sm text-slate-500">맑음 · 미세먼지 보통</p>
              </div>
              <div className="rounded-2xl bg-sky-50 px-3 py-2 text-right">
                <p className="text-xs text-slate-500">체감</p>
                <p className="mt-1 text-lg font-semibold text-slate-800">28°</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["오전", "27°"],
                ["오후", "31°"],
                ["비올 확률", "10%"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-slate-50 p-3 text-center">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-2 text-base font-semibold text-slate-800">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-sky-100 bg-white/75 p-5 shadow-[0_20px_50px_rgba(37,99,235,0.08)] backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Stocks</p>
                <h3 className="mt-2 text-xl font-bold text-slate-900">대표 지수</h3>
              </div>
              <div className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">시장 동향</div>
            </div>

            <div className="mt-5 space-y-3">
              {stockItems.map((stock) => (
                <div key={stock.name} className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{stock.name}</p>
                      <p className="mt-1 text-xl font-bold text-slate-900">{stock.value}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        stock.up ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {stock.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
