
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  BriefcaseBusiness,
  TrendingUp,
  IndianRupee,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { fetchPlacements, splitDomains } from "../data/placements";
import type { Placement } from "../placement";

 const COLORS = ["#FF0000", "#000000", "#00448B"];

const getWeightedMedian = (items: { ctc: number; hires: number }[]) => {
  const valid = items
    .filter((item) => item.ctc > 0 && item.hires > 0)
    .sort((a, b) => a.ctc - b.ctc);
  const totalHires = valid.reduce((sum, item) => sum + item.hires, 0);
  if (!totalHires) return 0;

  const middlePositions = [Math.floor((totalHires - 1) / 2), Math.floor(totalHires / 2)];
  let cumulative = 0;
  const middleCTCs: number[] = [];
  for (const item of valid) {
    const next = cumulative + item.hires;
    middlePositions.forEach((position) => {
      if (position >= cumulative && position < next) middleCTCs.push(item.ctc);
    });
    cumulative = next;
    if (middleCTCs.length === 2) break;
  }
  return middleCTCs.length === 2
    ? (middleCTCs[0] + middleCTCs[1]) / 2
    : middleCTCs[0] || 0;
};

export default function Statistics() {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadPlacements = async () => {
      try {
        const data = await fetchPlacements();

        if (isMounted) {
          setPlacements(data);
          setError("");
        }
      } catch (err) {
        console.error("Failed to refresh placement data:", err);

        if (isMounted) {
          setError("Failed to load placement statistics. Please check your connection and try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPlacements();

    const interval = setInterval(loadPlacements, 60_000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const stats = useMemo(() => {
    const companies = new Set(placements.map((p) => p.Company));

    const validCTCs = placements.filter((p) => p.CTC > 0 && (p.Hiring_Done || 0) > 0);

    const highestCTC = validCTCs.length
      ? Math.max(...validCTCs.map((p) => p.CTC))
      : 0;
    const totalHiresWithCTC = validCTCs.reduce((sum, p) => sum + p.Hiring_Done, 0);
    const averageCTC = totalHiresWithCTC
      ? validCTCs.reduce((sum, p) => sum + p.CTC * p.Hiring_Done, 0) / totalHiresWithCTC
      : 0;
    const medianCTC = getWeightedMedian(validCTCs.map((p) => ({ ctc: p.CTC, hires: p.Hiring_Done })));

    // Average internship stipend is weighted by the recorded number of interns hired.
    const validStipends = placements.filter(
      (p) => Number.isFinite(p.Stipend) && p.Stipend > 0 && (p.Hiring_Done || 0) > 0
    );
    const totalInternsWithStipend = validStipends.reduce(
      (sum, p) => sum + p.Hiring_Done,
      0
    );
    const averageStipend = totalInternsWithStipend
      ? validStipends.reduce(
          (sum, p) => sum + p.Stipend * p.Hiring_Done,
          0
        ) / totalInternsWithStipend
      : 0;

    // Domain packages are weighted by the recorded number of hires for each role.
    const domainPackages: Record<string, { ctc: number; hires: number }[]> = {};
    validCTCs.forEach((placement) => {
      splitDomains(placement.Domain || "Other").forEach((domain) => {
        if (!domainPackages[domain]) domainPackages[domain] = [];
        domainPackages[domain].push({ ctc: placement.CTC, hires: placement.Hiring_Done });
      });
    });
    const domainPackageData = Object.entries(domainPackages)
      .map(([domain, packages]) => {
        const totalDomainHires = packages.reduce((sum, item) => sum + item.hires, 0);
        return {
          domain,
          peopleHired: totalDomainHires,
          average: totalDomainHires
            ? packages.reduce((sum, item) => sum + item.ctc * item.hires, 0) / totalDomainHires
            : 0,
          median: getWeightedMedian(packages),
        };
      })
      .sort((a, b) => a.domain.localeCompare(b.domain));

    const domainCounts: Record<string, number> = {};

    placements.forEach((p) => {
      domainCounts[p.Domain || "Other"] =
        (domainCounts[p.Domain || "Other"] || 0) + 1;
    });

    const domainData = Object.entries(domainCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const offerCounts: Record<string, number> = {};

    placements.forEach((p) => {
      offerCounts[p.Offer_Type || "Not specified"] =
        (offerCounts[p.Offer_Type || "Not specified"] || 0) + 1;
    });

    const offerData = Object.entries(offerCounts).map(
      ([name, value]) => ({ name, value })
    );

    const companyCounts: Record<string, number> = {};

    placements.forEach((p) => {
      companyCounts[p.Company] =
        (companyCounts[p.Company] || 0) + 1;
    });

    const topCompanies = Object.entries(companyCounts)
      .map(([name, roles]) => ({ name, roles }))
      .sort((a, b) => b.roles - a.roles)
      .slice(0, 10);

    const softwarePlacements = placements.filter((p) =>
  splitDomains(p.Domain || "Other").some(
    (domain) => domain.toLowerCase() === "software"
  )
);

const totalStudentsPlaced = softwarePlacements.reduce(
  (sum, p) => sum + (p.Hiring_Done || 0),
  0
);

// Include technical roles across domains, while excluding clearly non-technical
// job titles such as Business Development, Sales, Marketing, and HR.
const nonTechnicalRolePattern =
  /business development|sales|marketing|human resources|\bhr\b|recruitment|customer success|account manager/i;

const technicalRolePattern =
  /software|software engineer|developer|programmer|technical|technology|tech support|data scientist|data analyst|machine learning|\bai\b|\bml\b|artificial intelligence|cyber ?security|security engineer|cloud|devops|network engineer|networking|infrastructure|systems engineer|database|\bqa\b|quality assurance|automation engineer|embedded|firmware|research engineer/i;

const techPlacements = placements.filter((p) => {
  const role = p.Role || "";
  const domain = p.Domain || "";
  if (nonTechnicalRolePattern.test(role) || nonTechnicalRolePattern.test(domain)) {
    return false;
  }

  return technicalRolePattern.test(role) || technicalRolePattern.test(domain);
});

const ctcData = [
  {
    range: "Below 5 LPA",
    count: techPlacements
      .filter((p) => p.CTC > 0 && p.CTC < 500000)
      .reduce((sum, p) => sum + (p.Hiring_Done || 0), 0),
  },
  {
    range: "5–10 LPA",
    count: techPlacements
      .filter((p) => p.CTC >= 500000 && p.CTC < 1000000)
      .reduce((sum, p) => sum + (p.Hiring_Done || 0), 0),
  },
  {
    range: "10–20 LPA",
    count: techPlacements
      .filter((p) => p.CTC >= 1000000 && p.CTC < 2000000)
      .reduce((sum, p) => sum + (p.Hiring_Done || 0), 0),
  },
  {
    range: "20–30 LPA",
    count: techPlacements
      .filter((p) => p.CTC >= 2000000 && p.CTC < 3000000)
      .reduce((sum, p) => sum + (p.Hiring_Done || 0), 0),
  },
  {
    range: "30+ LPA",
    count: techPlacements
      .filter((p) => p.CTC >= 3000000)
      .reduce((sum, p) => sum + (p.Hiring_Done || 0), 0),
  },
];

    return {
      totalCompanies: companies.size,
      totalRoles: placements.length,
      highestCTC,
      averageCTC,
      medianCTC,
      averageStipend,
      domainPackageData,
      domainData,
      offerData,
      topCompanies,
      ctcData,
      totalStudentsPlaced,
    };
  }, [placements]);

  if (loading) {
    return <div className="min-h-screen bg-white p-10 text-black">Loading statistics...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-white p-10 text-black">{error}</div>;
  }

  return (
    <main className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      {/* Navbar */}
      <nav className="flex w-full flex-col items-start gap-4 border-b border-[#00448B] px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:px-10">
        <Link to="/" className="font-bold">
          UPES CSE Placements 2026–27
        </Link>
        
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 text-sm md:w-auto md:gap-6">
          <Link to="/" className="hover:text-[#00448B]">
            Overview
          </Link>
          <Link to="/companies" className="hover:text-[#00448B]">
            Companies
          </Link>
          <span className="font-bold text-[#00448B]">Statistics</span>
        </div>
      </nav>

      {/* Disclaimer + Embedded Google Form */}
      <section className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 md:pt-8">
        <div className="min-w-0 break-words border border-[#00448B] bg-gray-50 p-4 sm:p-6 md:p-8">
  <p className="text-sm leading-relaxed">
    Statistics are collected manually from different placement groups and are incomplete at the moment and will change as new data is added.
    Software Students Hired and the CTC Distribution chart use the recorded
    Hiring Done values for Software-domain roles only. Average and median packages are weighted by the recorded number of people hired for each role. CTC figures represent role packages, not confirmed individual student salaries. Roles with missing CTC or hiring counts are excluded from package calculations. Please help us fill the
    incomplete data by reporting any discrepancy you can find. The form does
    not collect your personal information.
  </p>

          <h2 className="mt-6 text-xl font-bold text-[#00448B]">
            Report Missing or Incorrect Placement Data
          </h2>

          <div className="mt-4 overflow-hidden rounded-lg border border-gray-300 bg-white">
            <a
    href="https://docs.google.com/forms/d/e/1FAIpQLSfZbe0WYjMxOVaMcfNCksYvqXWOjUi1TIPOE5YxDE1bAshV7Q/viewform"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center justify-center bg-[#00448B] px-6 py-3 font-semibold text-white transition hover:bg-black"
  >
    Report Missing or Incorrect Data ↗
  </a>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-[#00448B]"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#00448B]">
          Placement Season 2026–27
        </p>

        <h1 className="text-4xl font-extrabold md:text-6xl">
          Placement Statistics
        </h1>
        
        <p className="mt-4 max-w-2xl">
          A data-driven overview of company visits, job opportunities,
          compensation, and hiring domains.
        </p>

        {/* Summary Cards */}
        <div className="mt-8 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
          <StatCard
            title="Companies"
            value={stats.totalCompanies.toString()}
            icon={<Building2 size={28} />}
          />

          <StatCard
            title="Role Listings"
            value={stats.totalRoles.toString()}
            icon={<BriefcaseBusiness size={28} />}
          />

          <StatCard
            title="Highest CTC"
            value={
              stats.highestCTC
                ? `${(stats.highestCTC / 100000).toFixed(2)} LPA`
                : "N/A"
            }
            icon={<TrendingUp size={28} />}
          />

          <StatCard
            title="Average Package (Hiring-Weighted)"
            value={
              stats.averageCTC
                ? `${(stats.averageCTC / 100000).toFixed(2)} LPA`
                : "N/A"
            }
            icon={<IndianRupee size={28} />}
          />

          <StatCard
            title="Median Package (Hiring-Weighted)"
            value={stats.medianCTC ? `${(stats.medianCTC / 100000).toFixed(2)} LPA` : "N/A"}
            icon={<IndianRupee size={28} />}
          />

          <StatCard
            title="Software Students Hired"
            value={stats.totalStudentsPlaced.toString()}
            icon={<BriefcaseBusiness size={28} />}
          />

          <StatCard
            title="Average Internship Stipend (Hiring-Weighted)"
            value={
              stats.averageStipend
                ? `₹${Math.round(stats.averageStipend).toLocaleString("en-IN")}`
                : "N/A"
            }
            icon={<IndianRupee size={28} />}
          />
        </div>

        {/* Average and Median Package by Domain */}
        <div className="mt-8 min-w-0 border-2 border-[#00448B] p-4 sm:p-6 md:p-8">
          <h2 className="mb-2 text-2xl font-bold">Average & Median Package by Domain</h2>
          <p className="mb-6 text-sm text-gray-600">Weighted by the recorded number of people hired into each role. Roles with multiple domains are counted under each domain listed.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b-2 border-[#00448B]">
                  <th className="py-3 pr-4">Domain</th>
                  <th className="py-3 pr-4">People Hired</th>
                  <th className="py-3 pr-4">Average Package</th>
                  <th className="py-3">Median Package</th>
                </tr>
              </thead>
              <tbody>
                {stats.domainPackageData.map((item) => (
                  <tr key={item.domain} className="border-b border-gray-200">
                    <td className="py-3 pr-4 font-semibold">{item.domain}</td>
                    <td className="py-3 pr-4">{item.peopleHired}</td>
                    <td className="py-3 pr-4">{(item.average / 100000).toFixed(2)} LPA</td>
                    <td className="py-3">{(item.median / 100000).toFixed(2)} LPA</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Domain Chart */}
        <div className="mt-10 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Role Listings by Domain">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <BarChart data={stats.domainData}>
                <CartesianGrid stroke="#000000" />
                <XAxis dataKey="name" hide />
                <YAxis allowDecimals={false} tick={{ fill: "#000000" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#00448B" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Offer Type Distribution">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <PieChart>
                <Pie
                    data={stats.offerData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    label={({ value }) => value}
                >
                {stats.offerData.map((entry, index) => (
                <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                    stroke="#000000"
                    strokeWidth={2}
                />
                ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* CTC Chart */}
        <div className="mt-8">
          <ChartCard title="CTC Distribution (tech roles only)">
            <ResponsiveContainer width="100%" height={280} minWidth={0}>
              <BarChart data={stats.ctcData}>
                <CartesianGrid stroke="#000000" />
                <XAxis dataKey="range" tick={{ fill: "#000000" }} />
                <YAxis allowDecimals={false} tick={{ fill: "#000000" }} />
                <Tooltip />
                <Bar dataKey="count" fill="#00448B" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Top Companies */}
        <div className="mt-8 min-w-0 border-2 border-[#00448B] p-4 sm:p-6 md:p-8">
          <h2 className="mb-6 text-2xl font-bold">
            Companies with Most Role Listings
          </h2>

          <div className="space-y-5">
            {stats.topCompanies.map((company, index) => {
              const maxRoles = stats.topCompanies[0]?.roles || 1;
              const barWidth = (company.roles / maxRoles) * 100;

              return (
                <div key={company.name}>
                  <div className="mb-2 flex justify-between gap-4">
                    <span className="font-semibold">
                      {index + 1}. {company.name}
                    </span>
                    <span>{company.roles} roles</span>
                  </div>

                  <div className="h-4 w-full border border-black">
                    <div
                      className="h-full bg-[#00448B]"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="min-w-0 border-2 border-[#00448B] p-4 sm:p-6">
      <div className="mb-4 text-[#00448B]">{icon}</div>
      <p className="text-sm font-semibold uppercase">{title}</p>
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 border-2 border-black p-4 sm:p-6">
      <h2 className="mb-6 text-xl font-bold">{title}</h2>
      <DeferredChart>{children}</DeferredChart>
    </div>
  );
}

function DeferredChart({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [element, setElement] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!element || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, visible]);

  return (
    <div ref={setElement} className="w-full min-w-0">
      {visible ? children : <div className="h-[280px] w-full animate-pulse rounded-lg bg-gray-100" aria-label="Chart loading" />}
    </div>
  );
}
