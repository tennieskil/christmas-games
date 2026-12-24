import Link from "next/link";
import Julbock from "@/components/Julbock";
import KalleAnkaTv from "@/components/KalleAnkaTv";
import KnitBand from "@/components/KnitBand";
import LuciaTrain from "@/components/LuciaTrain";
import Stuga from "@/components/Stuga";

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <header className="relative px-4 text-center">
        {/* Adventsstjärna */}
        <svg aria-hidden viewBox="0 0 200 250" className="sway mx-auto -mt-6 w-40 md:w-52 overflow-visible drop-shadow-[0_0_38px_rgb(255_190_70/0.85)]">
          <path d="M100 0v70" stroke="#fcf4e1" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i} transform={`rotate(${(i * 360) / 7} 100 155)`}>
              <path d="M100 65 78 128l22 27Z" fill="#ffcf5c" />
              <path d="M100 65l22 63-22 27Z" fill="#ee7b2c" />
              <path d="M100 92v.1M95 112v.1M105 112v.1M100 128v.1" stroke="#fff6d6" strokeWidth="5" strokeLinecap="round" />
            </g>
          ))}
          <circle cx="100" cy="155" r="13" fill="#fff6d6" />
        </svg>

        <h1 className="mt-4 text-[clamp(4rem,13vw,9.5rem)] font-bold leading-[0.85] text-foreground [text-shadow:0_4px_0_#a62a1e,0_10px_34px_rgb(8_16_34/0.9)]">
          Julens Spel
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg md:text-xl">
          Häll upp glöggen, samla laget och knacka på i stugorna. Vilket lag vinner dagen?
        </p>
      </header>

      <section aria-label="Spel" className="mx-auto mt-14 flex max-w-4xl flex-wrap justify-center gap-x-4 gap-y-14 px-4">
        <Stuga
          paint="red"
          title="Julpussel"
          description="Tre samarbetspussel för lag om 3–4 personer. Varje lag har två mobiler som visar olika saker."
          doors={[
            { href: "/julpussel/1", label: "Huvudmobil" },
            { href: "/julpussel/medhjalpare", label: "Medhjälpar­mobil" },
          ]}
        >
          <path d="M24 34h52v34H24zM20 24h60v12H20z" fill="currentColor" />
          <path d="M50 24v44M50 23C34 24 32 8 42 9c6 1 8 8 8 14 0-6 2-13 8-14 10-1 8 15-8 14Z" fill="none" stroke="#c92a1c" strokeWidth="6" />
        </Stuga>
        <Stuga
          paint="yellow"
          title="Tre rundor"
          description="Förklara, säg ett enda ord, spela charader. Samma ord i alla tre rundorna!"
          doors={[{ href: "/tre-rundor", label: "Starta Tre rundor" }]}
        >
          <path d="M26 14q24 9 48 0c4 34-6 52-24 56-18-4-28-22-24-56Z" fill="currentColor" />
          <path d="M33 32q6-6 12 0M55 32q6-6 12 0" fill="none" stroke="#ffd877" strokeWidth="4" strokeLinecap="round" />
          <path d="M37 46q13 5 26 0-3 14-13 14T37 46Z" fill="#c92a1c" />
        </Stuga>
        <Stuga
          paint="green"
          title="Heta klappen"
          description="Säg något i kategorin och skicka mobilen vidare innan det smäller."
          doors={[{ href: "/heta-klappen", label: "Starta Heta klappen" }]}
        >
          <circle cx="46" cy="48" r="24" fill="currentColor" />
          <path d="M46 24v48M22 48h48" stroke="#c92a1c" strokeWidth="6" />
          <path d="M46 25c0-14 16-16 24-8" fill="none" stroke="currentColor" strokeWidth="4" />
          <path d="m72 4 3 8 8-2-5 7 6 6-9-1-3 8-3-8-8 1 5-6-5-7 8 2Z" fill="#e8590c" />
        </Stuga>
        <Stuga
          paint="blue"
          title="Tomteskalan"
          description="Spela upp situationen lagom starkt. Vem är en etta och vem är en tia?"
          doors={[{ href: "/tomteskalan", label: "Starta Tomteskalan" }]}
        >
          <path d="M24 44c0 22 12 34 26 34s26-12 26-34Z" fill="#fcf4e1" />
          <path d="M34 36h32v14q-16 10-32 0Z" fill="#e9b48c" />
          <path d="M26 36Q34 4 62 4q14 2 18 20-10-8-14-4l8 16Z" fill="#c92a1c" />
          <path d="M22 34h56v8H22z" fill="#fcf4e1" />
          <circle cx="80" cy="26" r="6" fill="#fcf4e1" />
          <path d="M42 47v.1M58 47v.1" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path d="M42 60q8 9 16 0Z" fill="currentColor" />
        </Stuga>
      </section>

      {/* Snowy ground: the cottages and the procession stand on its crest */}
      <div className="relative">
        <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 -top-10 h-28 w-full">
          <path d="M0 50C200 5 380 60 600 32S1020 8 1200 46V120H0Z" fill="#eef4fb" />
        </svg>
        <div className="absolute inset-x-0 top-16 bottom-0 bg-snow" />
        <div className="relative text-ink">
          <LuciaTrain />
          <section aria-label="Jultraditioner" className="mx-auto grid max-w-5xl grid-cols-1 items-end gap-16 px-4 py-16 md:grid-cols-2">
            <Julbock />
            <KalleAnkaTv />
          </section>
          <div className="flex flex-wrap justify-center gap-4 pb-14">
            <Link href="/leaderboard" className="btn-secondary">
              Värdvy: topplistan live
            </Link>
            <Link href="/qr" className="btn-secondary">
              Visa QR-kod
            </Link>
          </div>
          <KnitBand className="h-28" />
        </div>
      </div>
    </div>
  );
}
