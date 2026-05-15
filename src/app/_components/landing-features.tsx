export default function LandingFeatures() {
  return (
    <section id="features" className="bg-white py-14 md:py-20 px-4">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-4 md:gap-5 md:items-stretch  md:h-auto">
        <div className="flex flex-col md:flex-row gap-4 md:gap-5 md:flex-1 min-w-0 w-full">
          <div
            className="rounded-[2rem] w-full bg-[#e9c6e3] p-6 md:p-8 min-h-[280px] flex flex-col justify-end"
            style={{ height: "60dvh" }}
          >
            <div className="flex-1 mb-6 flex flex-wrap gap-2 items-start content-start">
              <div className="h-16 w-20 rounded-xl bg-white/90" />
              <div className="h-16 w-16 rounded-xl bg-zinc-800/90" />
              <div className="h-16 w-28 rounded-xl bg-white/80" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-[#1e3932] leading-snug max-w-sm">
              Share every type of content in limitless ways
            </h2>
          </div>

          <div
            className="rounded-[2rem] w-full bg-[#d2e823] p-6 md:p-8 min-h-[260px] flex flex-col justify-end"
            style={{ height: "60dvh" }}
          >
            <div className="flex-1 mb-6 flex items-center justify-center">
              <div className="flex items-end pl-2">
                <div className="h-36 w-14 rounded-xl bg-purple-500 text-white text-xs font-bold flex flex-col items-center justify-end pb-2 -mr-3 rotate-[-6deg]">
                  $10
                </div>
                <div className="h-40 w-14 rounded-xl bg-amber-200 text-[#1e3932] text-xs font-bold flex flex-col items-center justify-end pb-2 -mr-3 z-[1] relative">
                  $20
                </div>
                <div className="h-36 w-14 rounded-xl bg-red-900 text-white text-xs font-bold flex flex-col items-center justify-end pb-2 -mr-3 rotate-[4deg]">
                  $40
                </div>
                <div className="h-40 w-14 rounded-xl bg-sky-500 text-white text-xs font-bold flex flex-col items-center justify-end pb-2 rotate-[6deg]">
                  $30
                </div>
              </div>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-[#1e3932] leading-snug max-w-sm">
              Sell products, collect payments and make monetization simple
            </h2>
          </div>
        </div>
      </div>
      <div
        className="rounded-[2rem] max-w-6xl mt-6 mx-auto bg-[#1515d9] md:w-full p-6 md:p-8 flex flex-col justify-end md:flex-1 min-h-[320px] md:min-h-0"
        style={{ height: "60dvh" }}
      >
        <div className="flex-1 mb-6 relative min-h-[200px] md:min-h-[240px]">
          <div className="absolute left-2 top-6 w-36 h-56 rounded-2xl bg-sky-200/95 border border-white/40" />
          <div className="absolute left-24 top-10 w-44 rounded-2xl bg-white p-3 shadow-lg text-[10px] text-zinc-700">
            <p className="font-semibold text-zinc-900 text-xs mb-2">
              Add a question
            </p>
            <div className="h-2 w-full rounded bg-zinc-100 mb-1" />
            <div className="h-2 w-2/3 rounded bg-zinc-100" />
          </div>
          <div className="absolute right-2 top-8 h-14 w-14 rounded-xl bg-amber-300 flex items-center justify-center text-[10px] font-bold text-center text-[#1e3932] leading-tight px-1">
            23 mails
          </div>
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-white leading-snug max-w-md">
          Grow, own and engage your audience across all of your channels
        </h2>
      </div>
    </section>
  );
}
