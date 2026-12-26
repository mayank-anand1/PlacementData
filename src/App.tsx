import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { fetchPlacements } from "./data/placements";
import type { Placement } from "./placement";

const getWeightedMedian = (items: { ctc: number; hires: number }[]) => {
  const valid = items.filter((item) => item.ctc > 0 && item.hires > 0).sort((a, b) => a.ctc - b.ctc);
  const totalHires = valid.reduce((sum, item) => sum + item.hires, 0);
  if (!totalHires) return 0;
  const positions = [Math.floor((totalHires - 1) / 2), Math.floor(totalHires / 2)];
  let cumulative = 0;
  const middle: number[] = [];
  for (const item of valid) {
    const next = cumulative + item.hires;
    positions.forEach((position) => {
      if (position >= cumulative && position < next) middle.push(item.ctc);
    });
    cumulative = next;
    if (middle.length === 2) break;
  }
  return middle.length === 2 ? (middle[0] + middle[1]) / 2 : middle[0] || 0;
};

function App() {
  const [placements, setPlacements] = useState<Placement[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await fetchPlacements();
        if (active) setPlacements(data);
      } catch (error) {
        console.error("Failed to load placement package summary:", error);
      }
    };
    load();
    const interval = setInterval(load, 60_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const placementsWithHires = placements.filter((p) => p.CTC > 0 && (p.Hiring_Done || 0) > 0);
  const totalHires = placementsWithHires.reduce((sum, p) => sum + p.Hiring_Done, 0);
  const averageCTC = totalHires
    ? placementsWithHires.reduce((sum, p) => sum + p.CTC * p.Hiring_Done, 0) / totalHires
    : 0;
  const medianCTC = getWeightedMedian(placementsWithHires.map((p) => ({ ctc: p.CTC, hires: p.Hiring_Done })));

  return (
    <div
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FFFFFF] text-[#000000]"
      style={{ fontFamily: "Helvetica, Arial, sans-serif" }}
    >
      {/* Navbar */}
      <nav className="flex w-full flex-col items-start gap-4 border-b border-[#00448B] px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:px-10">
        <div>
          <h1
            className="font-bold tracking-tight text-[#000000]"
            style={{ fontSize: "20px", lineHeight: "1.2" }}
          >
            Placement CSE 2026–27
          </h1>

          <p className="text-sm text-[#00448B] tracking-[0.15em] mt-1">
            UPES DEHRADUN
          </p>
        </div>

        {/* Navigation */}
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 text-sm md:w-auto md:gap-6 lg:gap-8">
          <Link to="/" className="font-medium text-[#000000]">
            Overview
          </Link>

          <Link
            to="/companies"
            className="text-[#00448B] hover:text-[#000000] transition-colors"
          >
            Companies
          </Link>
          <Link
            to="/statistics"
            className="text-[#00448B] hover:text-[#000000] transition-colors"
          >
            Statistics
          </Link>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSfZbe0WYjMxOVaMcfNCksYvqXWOjUi1TIPOE5YxDE1bAshV7Q/viewform"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[#00448B] px-4 py-2 rounded-full text-xs text-[#FFFFFF] bg-[#00448B] hover:bg-[#000000] hover:border-[#000000] transition-colors"
          >
            Report Data ↗
          </a>
          <span className="border border-[#00448B] px-4 py-2 rounded-full text-xs text-[#00448B]">
            2026–27 / CSE EDITION
          </span>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 md:py-8">
        <section className="relative w-full min-w-0 overflow-hidden rounded-3xl bg-[#00448B] px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          {/* Dotted Background */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(#FFFFFF 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          {/* Decorative Stars */}
          <div
            className="absolute top-6 right-16 text-[#FFFFFF] text-7xl pointer-events-none"
            style={{ WebkitTextStroke: "1.5px #000000" }}
          >
            ✦
          </div>

          <div
            className="absolute bottom-10 right-10 text-[#FFFFFF] text-6xl pointer-events-none"
            style={{ WebkitTextStroke: "1.5px #000000" }}
          >
            ✧
          </div>

          <div
            className="absolute top-1/2 right-[48%] text-[#FFFFFF] text-5xl pointer-events-none"
            style={{ WebkitTextStroke: "1px #000000" }}
          >
            ✦
          </div>

          <div
            className="absolute bottom-20 left-[45%] text-[#FFFFFF] text-4xl pointer-events-none"
            style={{ WebkitTextStroke: "1px #000000" }}
          >
            ✧
          </div>

          {/* Hero Content */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-[#FFFFFF] mb-6">
                UPES CSE Placement 26–27
              </p>

              <h2 className="break-words text-4xl font-semibold leading-[1.08] tracking-tight text-[#FFFFFF] sm:text-5xl lg:text-[60px]">
                Your placement
                <br />
                season,
                <br />
                <span className="text-[#FFFFFF]">decoded.</span>
              </h2>

              <p className="text-[#FFFFFF] text-base mt-6 leading-relaxed max-w-lg">
                A CSE placement tracker for campus visits, job roles, and
                offered packages at UPES Dehradun for the year 2026–27.
              </p>

              {/* Explore Companies Button */}
              <Link
                to="/companies"
                className="inline-flex items-center gap-3 mt-8 bg-[#FFFFFF] text-[#00448B] px-7 py-3.5 rounded-full hover:bg-[#000000] hover:text-[#FFFFFF] transition-all duration-300 hover:scale-105 shadow-md"
              >
                Explore companies
                <ArrowRight size={18} />
              </Link>
            </div>

            {/* Right Visual - Campus Notebook */}
            <div className="relative flex items-center justify-center py-8 lg:py-4">
              {/* Decorative Star */}
              <div
                className="absolute top-0 right-5 text-[#FFFFFF] text-7xl pointer-events-none"
                style={{ WebkitTextStroke: "1.5px #000000" }}
              >
                ✦
              </div>

              {/* Decorative Small Star */}
              <div
                className="absolute right-0 top-[55%] text-[#FFFFFF] text-4xl pointer-events-none"
                style={{ WebkitTextStroke: "1px #000000" }}
              >
                ✧
              </div>

              {/* Decorative Star */}
              <div
                className="absolute bottom-2 left-0 text-[#FFFFFF] text-6xl pointer-events-none"
                style={{ WebkitTextStroke: "1.5px #000000" }}
              >
                ✦
              </div>

              {/* Navy Backing Card */}
              <div
                className="relative w-full max-w-[420px] rounded-[30px] bg-[#00448B] border border-[#000000] p-3"
                style={{ transform: "rotate(3deg)" }}
              >
                {/* Main Notebook */}
                <div
                  className="relative rounded-[28px] bg-[#FFFFFF] border border-[#000000] px-7 py-7 lg:px-8 lg:py-8 shadow-sm"
                  style={{ transform: "rotate(-5deg)" }}
                >
                  {/* Notebook Header */}
                  <div className="flex items-center justify-between border-b border-[#00448B] pb-4">
                    <span className="text-xs font-bold tracking-[0.16em] text-[#00448B]">
                      CAMPUS NOTEBOOK
                    </span>

                    <span className="text-xs font-bold tracking-widest text-[#00448B]">
                      VOL. 01
                    </span>
                  </div>

                  {/* Notebook Title */}
                  <div className="mt-6">
                    <h3
                      className="text-4xl lg:text-[48px] leading-[1.02] font-bold text-[#000000]"
                      style={{
                        fontFamily: "Georgia, 'Times New Roman', serif",
                      }}
                    >
                      Placement
                      <br />
                      season
                    </h3>

                    <p className="mt-4 text-xs font-bold tracking-[0.15em] text-[#00448B]">
                      DEHRADUN / 2026–27
                    </p>
                  </div>

                  {/* CSE Badge */}
                  <div className="absolute -bottom-5 -right-4 bg-[#00448B] border border-[#000000] rounded-full px-5 py-3 flex items-center gap-3 shadow-sm">
                    <span className="text-[#FFFFFF] font-bold text-sm">
                      &lt;/&gt;
                    </span>

                    <span className="text-[#FFFFFF] text-sm font-bold tracking-widest">
                      CSE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Placement Highlights */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6">
        <div className="mb-6">
          <p className="text-xs tracking-[0.25em] uppercase text-[#00448B] mb-2">
            Placement Season 2026–27
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-[#000000]">
            Placement Highlights
          </h2>

          <p className="text-[#000000] mt-2">
            The biggest opportunities of this placement season.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Highest CTC */}
          <div className="relative overflow-hidden rounded-3xl bg-[#FFFFFF] border border-[#00448B] p-8">
            <div className="absolute top-4 right-6 text-[#00448B] text-5xl pointer-events-none">
              ✦
            </div>

            <p className="text-xs uppercase tracking-[0.2em] text-[#00448B]">
              Highest CTC
            </p>

            <h3 className="text-5xl font-bold mt-4 text-[#000000]">
              59 LPA
            </h3>

            <div className="mt-6 pt-5 border-t border-[#00448B]">
              <p className="text-xs text-[#00448B]">Offering Company</p>

              <div className="flex items-center gap-3 mt-2">
                <img
                  src="/zomato.png"
                  alt="Zomato Logo"
                  className="w-10 h-10 object-contain rounded-lg bg-[#FFFFFF] p-1"
                />

                <p className="text-xl font-semibold text-[#000000]">
                  Zomato
                </p>
              </div>
            </div>
          </div>

          {/* Highest Stipend */}
          <div className="relative overflow-hidden rounded-3xl bg-[#00448B] border border-[#000000] p-8">
            <div className="absolute top-4 right-6 text-[#FFFFFF] text-5xl pointer-events-none">
              ✧
            </div>

            <p className="text-xs uppercase tracking-[0.2em] text-[#FFFFFF]">
              Highest Internship Stipend
            </p>

            <h3 className="text-5xl font-bold mt-4 text-[#FFFFFF]">
              50,000 INR
            </h3>

            <div className="mt-6 pt-5 border-t border-[#FFFFFF]">
              <p className="text-xs text-[#FFFFFF]">Offering Company</p>

              <div className="flex items-center gap-3 mt-2">
                <img
                  src="/dell.png"
                  alt="Dell Logo"
                  className="w-10 h-10 object-contain rounded-lg bg-[#FFFFFF] p-1"
                />

                <p className="text-xl font-semibold text-[#FFFFFF]">
                  Dell
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Best Performing Batches */}
        <div className="mt-8">
          <div className="mb-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#00448B]">Batch Highlights</p>
            <h2 className="mt-2 text-2xl font-bold text-[#000000]">Best Performing Batches</h2>
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-3">
            {["B1–B2 AIML", "B1–B2 Data Science", "B1–B2 Cybersecurity"].map((batch) => (
              <div key={batch} className="rounded-3xl border-2 border-[#00448B] bg-white p-6">
                <p className="text-xs uppercase tracking-[0.18em] text-[#00448B]">Top Performing Batch</p>
                <h3 className="mt-4 text-2xl font-bold text-[#000000]">{batch}</h3>
              </div>
            ))}
          </div>
        </div>

        {/* Overall Average and Median Package */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#00448B] bg-white p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-[#00448B]">Average Package Overall (Hiring-Weighted)</p>
            <h3 className="mt-4 text-4xl font-bold text-black">
              {averageCTC ? `${(averageCTC / 100000).toFixed(2)} LPA` : "Loading…"}
            </h3>
          </div>
          <div className="rounded-3xl border border-[#00448B] bg-[#00448B] p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-white">Median Package Overall (Hiring-Weighted)</p>
            <h3 className="mt-4 text-4xl font-bold text-white">
              {medianCTC ? `${(medianCTC / 100000).toFixed(2)} LPA` : "Loading…"}
            </h3>
          </div>
        </div>
      </section>

      {/* Disclaimer Section */}
      <footer className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6">
        <div className="rounded-2xl border border-[#00448B] bg-[#FFFFFF] p-6 lg:p-8">
          <h3 className="text-lg font-bold text-[#000000] mb-4">
            Disclaimer
          </h3>

          <p className="text-sm text-[#000000] leading-relaxed mb-5">
            This is an independent, student-created website for personal use
            and awareness. It is not affiliated with, endorsed by, or created
            by any institution, department, or company.
          </p>

          <ul className="space-y-3 text-sm text-[#000000] leading-relaxed list-disc pl-5">
            <li>Data is manually collected and may not be 100% accurate.</li>
            <li>CTC values are expressed in LPA (Lakhs Per Annum).</li>
            <li>
              Only 2027 Batch B.Tech Computer Science students are included.
            </li>
            <li>SAP IDs are not displayed to protect student privacy.</li>
          </ul>

          <div className="mt-6 pt-5 border-t border-[#00448B]">
            <p className="text-sm text-[#000000] leading-relaxed">
              <span className="font-bold">
                Good-faith, non-malicious intent:
              </span>{" "}
              The information presented here is intended solely for awareness
              and self-information. There is no intention to mislead, harm, or
              damage the image or reputation of any individual or organization.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
