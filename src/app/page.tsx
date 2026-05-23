const actionCards = [
  {
    title: "Map your edge",
    body: "Turn customer promises, proof, offers, and operations into a short advantage profile.",
  },
  {
    title: "Watch competitors",
    body: "Track local competitor positioning, pricing, reviews, and visible gaps without spreadsheet busywork.",
  },
  {
    title: "Pick the next move",
    body: "Get plain-language weekly actions that improve differentiation and are realistic for a small team.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-10 sm:px-10">
      <section className="mx-auto flex max-w-5xl flex-col gap-10 rounded-3xl bg-white p-8 shadow-sm sm:p-12">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#6f4d2f]">EZadvantage</p>
          <h1 className="mb-6 text-4xl font-black tracking-tight text-[#17120f] sm:text-6xl">
            Competitive advantage, simplified for small businesses.
          </h1>
          <p className="text-lg leading-8 text-[#5f554c] sm:text-xl">
            EZadvantage helps owners understand where they win, where competitors are gaining ground, and what practical action to take next.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {actionCards.map((card) => (
            <article key={card.title} className="rounded-2xl border border-[#eadfce] bg-[#f8f4ec] p-5">
              <h2 className="mb-3 text-xl font-bold text-[#3d2b1f]">{card.title}</h2>
              <p className="leading-7 text-[#756a60]">{card.body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
