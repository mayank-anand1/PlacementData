
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowLeft, Building2, BriefcaseBusiness } from "lucide-react";
import { fetchPlacements, splitDomains } from "../data/placements";
import type { Placement } from "../placement";

export default function Companies() {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("All Domains");
  const [minCTC, setMinCTC] = useState("");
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
          setError("Failed to load placement data. Please check your connection.");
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

  // Get individual, unique domain names
  const domains = useMemo(() => {
    const allDomains = placements.flatMap((placement) =>
      splitDomains(placement.Domain || "Other")
    );

    return [
      "All Domains",
      ...Array.from(new Set(allDomains)).sort((a, b) =>
        a.localeCompare(b)
      ),
    ];
  }, [placements]);

  // Group placements by company
  const companies = useMemo(() => {
    const grouped = new Map<string, Placement[]>();

    placements.forEach((placement) => {
      const existing = grouped.get(placement.Company) || [];
      existing.push(placement);
      grouped.set(placement.Company, existing);
    });

    return Array.from(grouped.entries())
      .map(([name, roles]) => {
        const companyDomains = [
          ...new Set(
            roles.flatMap((role) => splitDomains(role.Domain || "Other"))
          ),
        ];

        return {
          name,
          roles,
          domains: companyDomains,
          highestCTC: Math.max(...roles.map((r) => r.CTC || 0)),
        };
      })
      .filter((company) => {
        const matchesSearch = company.name
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesDomain =
          domain === "All Domains" || company.domains.includes(domain);

        const matchesCTC =
          minCTC === "" ||
          company.highestCTC >= Number(minCTC) * 100000;

        return matchesSearch && matchesDomain && matchesCTC;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [placements, search, domain, minCTC]);

  const totalCompanies = new Set(placements.map((p) => p.Company)).size;

  return (
    <main className="min-h-screen bg-white text-black">
      <header className="border-b-2 border-[#00448B]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-2 text-[#00448B]">
            <ArrowLeft size={20} />
            <span className="font-semibold">Back to Dashboard</span>
          </Link>

          <div className="text-xl font-bold text-black">
            UPES CSE <span className="text-[#00448B]">Placements</span>
          </div>

          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSfZbe0WYjMxOVaMcfNCksYvqXWOjUi1TIPOE5YxDE1bAshV7Q/viewform"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#00448B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-black"
          >
            Report Data ↗
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <p className="mb-3 font-semibold uppercase tracking-widest text-[#00448B]">
            Placement Season 2026–27
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
            Company Directory
          </h1>

          <p className="mt-4 max-w-2xl text-lg">
            Explore companies visiting UPES CSE, their roles, domains, and
            compensation details.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="border-2 border-[#00448B] p-6">
            <Building2 className="mb-4 text-[#00448B]" size={28} />
            <p className="text-sm font-semibold uppercase">Companies</p>
            <p className="mt-2 text-4xl font-bold">{totalCompanies}</p>
          </div>

          <div className="border-2 border-black p-6">
            <BriefcaseBusiness className="mb-4" size={28} />
            <p className="text-sm font-semibold uppercase">Role Listings</p>
            <p className="mt-2 text-4xl font-bold">{placements.length}</p>
          </div>

          <div className="border-2 border-[#00448B] p-6">
            <Search className="mb-4 text-[#00448B]" size={28} />
            <p className="text-sm font-semibold uppercase">Listed Domains</p>
            <p className="mt-2 text-4xl font-bold">{domains.length - 1}</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex items-center border-2 border-black px-4">
            <Search size={20} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies..."
              className="w-full bg-white px-3 py-4 text-black outline-none"
            />
          </div>

          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="border-2 border-black bg-white px-4 py-4 text-black"
          >
            {domains.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            step="0.5"
            value={minCTC}
            onChange={(e) => setMinCTC(e.target.value)}
            placeholder="Minimum desired CTC (LPA)"
            className="border-2 border-black bg-white px-4 py-4 text-black"
          />
        </div>

        {loading && <p className="py-10 text-lg">Loading companies...</p>}

        {error && <p className="py-10 font-semibold">{error}</p>}

        {!loading && !error && (
          <>
            <div className="mb-5 flex items-center justify-between border-b-2 border-[#00448B] pb-3">
              <h2 className="text-2xl font-bold">Companies</h2>
              <p className="font-semibold">{companies.length} found</p>
            </div>

            {companies.length === 0 ? (
              <p className="py-12 text-lg">No companies match your filters.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {companies.map((company) => (
                  <details
                    key={company.name}
                    className="group border-2 border-black p-5 open:border-[#00448B] md:p-6"
                  >
                    <summary className="cursor-pointer list-none">
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold">{company.name}</h3>

                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            {company.domains.map((item) => (
                              <span
                                key={item}
                                className="border border-[#00448B] px-2 py-1 text-xs font-semibold text-[#00448B]"
                              >
                                {item}
                              </span>
                            ))}

                            <span className="text-sm">
                              {company.roles.length} role
                              {company.roles.length !== 1 ? "s" : ""} listed
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-6 md:justify-end">
                          <p className="text-xl font-extrabold text-[#00448B]">
                            {company.highestCTC > 0
                              ? `₹${(company.highestCTC / 100000).toFixed(2)} LPA`
                              : "CTC not listed"}
                          </p>

                          <span className="whitespace-nowrap text-sm font-semibold">
                            View roles ↓
                          </span>
                        </div>
                      </div>
                    </summary>

                    <div className="mt-5 border-t-2 border-[#00448B] pt-4">
                      {company.roles.map((role, index) => (
                        <div
                          key={`${role.Role}-${index}`}
                          className="mb-4 border-b border-black pb-4 last:mb-0 last:border-0"
                        >
                          <p className="font-bold">{role.Role}</p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            {splitDomains(role.Domain || "Other").map((item) => (
                              <span
                                key={item}
                                className="border border-[#00448B] px-2 py-1 text-xs font-semibold text-[#00448B]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>

                          <p className="mt-2 text-sm">{role.Offer_Type}</p>

                          <p className="mt-2 font-semibold">
                            CTC:{" "}
                            {role.CTC > 0
                              ? `₹${(role.CTC / 100000).toFixed(2)} LPA`
                              : "Not listed"}
                          </p>

                          {role.Stipend && role.Stipend !== "N/A" && (
                            <p className="mt-1 text-sm">
                              Stipend: {role.Stipend}
                            </p>
                          )}

                          <p className="mt-1 text-sm">
                            Hiring Done: {role.Hiring_Done}
                          </p>
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
