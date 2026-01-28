import React from "react";
import DataTable from "react-data-table-component";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { RoutesFiltersPopover } from "@/components/ui/filters-popover";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";

type RouteStatus = "At Risk" | "On Track" | "Delayed" | "Completed";
type SiteName =
  | "Philadelphia"
  | "Miami"
  | "Charlotte"
  | "Raleigh"
  | "Nashville"
  | "Harrisburg"
  | "Orlando"
  | "Louisville"
  | "Chicago"
  | "Delaware"
  | "Cleveland";

type RouteRow = {
  route: string;
  driverName: string;
  driverEmail: string;
  driverAvatar: string;
  packagesText: string;
  progressPct: number;
  progressColor: string;
  deliveredPerHour: string;
  location: string;
  status: RouteStatus;
};

const statusStyle: Record<RouteStatus, { bg: string; text: string }> = {
  "At Risk": { bg: "#fff8ed", text: "#ffa600" },
  Delayed: { bg: "#fef0f0", text: "#f04949" },
  "On Track": { bg: "#eff1f8", text: "#462dba" },
  Completed: { bg: "#ebfdfb", text: "#01daae" },
};

const RoutesScreen: React.FC = () => {
  const [filter, setFilter] = React.useState<
    "All" | "At Risk" | "Delayed" | "On Track" | "Completed"
  >("All");
  const [sitesOpen, setSitesOpen] = React.useState(false);
  const sitesRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedSites, setSelectedSites] = React.useState<SiteName[]>([]);
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    if (!sitesOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSitesOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      const el = sitesRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) setSitesOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [sitesOpen]);

  const routes = React.useMemo<RouteRow[]>(
    () => [
      {
        route: "RT-101",
        driverName: "Michelle Martinez",
        driverEmail: "michelle@gmail.com",
        driverAvatar: IMAGES.Avatar1,
        packagesText: "58/95 packages",
        progressPct: 61,
        progressColor: "#ffa600",
        deliveredPerHour: "3/ 5 per hr",
        location: "Philadelphia",
        status: "At Risk",
      },
      {
        route: "RT-102",
        driverName: "Lucia Romero",
        driverEmail: "lucia@gmail.com",
        driverAvatar: IMAGES.Avatar2,
        packagesText: "41/98 packages",
        progressPct: 42,
        progressColor: "#f04949",
        deliveredPerHour: "22 / 20 per hr",
        location: "Miami",
        status: "Delayed",
      },
      {
        route: "RT-103",
        driverName: "Josh Jackson",
        driverEmail: "Josh47@gmail.com",
        driverAvatar: IMAGES.Avatar3,
        packagesText: "48/110 packages",
        progressPct: 44,
        progressColor: "#462dba",
        deliveredPerHour: "18 / 18 per hr",
        location: "Raleigh",
        status: "On Track",
      },
      {
        route: "RT-104",
        driverName: "Timothy Smith",
        driverEmail: "tim23@gmail.com",
        driverAvatar: IMAGES.Avatar4,
        packagesText: "110/110 packages",
        progressPct: 100,
        progressColor: "#01daae",
        deliveredPerHour: "14 / 14 per hr",
        location: "Orlando",
        status: "Completed",
      },
      {
        route: "RT-104",
        driverName: "John Smith",
        driverEmail: "tim23@gmail.com",
        driverAvatar: IMAGES.Avatar5,
        packagesText: "110/110 packages",
        progressPct: 100,
        progressColor: "#01daae",
        deliveredPerHour: "14 / 14 per hr",
        location: "Delaware",
        status: "Completed",
      },
    ],
    []
  );

  const filteredRoutes = React.useMemo(() => {
    const s = search.trim().toLowerCase();
    return routes.filter((r) => {
      const matchesFilter = filter === "All" ? true : r.status === filter;
      const matchesSites =
        selectedSites.length === 0 ? true : selectedSites.includes(r.location as SiteName);
      const matchesSearch = !s
        ? true
        : `${r.route} ${r.driverName} ${r.driverEmail} ${r.location}`
            .toLowerCase()
            .includes(s);
      return matchesFilter && matchesSites && matchesSearch;
    });
  }, [routes, search, filter, selectedSites]);

  const siteLabel = React.useMemo(() => {
    if (selectedSites.length === 0) return "All";
    if (selectedSites.length === 1) return selectedSites[0];
    return `${selectedSites.length} Sites`;
  }, [selectedSites]);

  const totals = React.useMemo(() => {
    const uniqueRoutes = new Set(routes.map((r) => r.route)).size;
    return {
      totalRoutes: uniqueRoutes,
      totalPackages: 413,
      delivered: 252,
    };
  }, [routes]);

  const columns = React.useMemo(
    () => [
      {
        name: "Route",
        selector: (row: RouteRow) => row.route,
        sortable: false,
        width: "95px",
        cell: (row: RouteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.route}</div>
        ),
      },
      {
        name: "Driver",
        selector: (row: RouteRow) => row.driverName,
        sortable: false,
        minWidth: "220px",
        cell: (row: RouteRow) => (
          <div className="flex items-center gap-3">
            <div className="flex flex-col min-w-0">
              <div className="text-[14px] text-[#070f1b] leading-[20px] truncate">
                {row.driverName}
              </div>
              <div className="text-[11px] text-[#888889] leading-[16px] truncate">
                {row.driverEmail}
              </div>
            </div>
          </div>
        ),
      },
      {
        name: "Packages Progress",
        selector: (row: RouteRow) => row.packagesText,
        sortable: false,
        minWidth: "220px",
        cell: (row: RouteRow) => (
          <div className="flex flex-col gap-2 w-full max-w-[220px]">
            <div className="text-[13px] text-[#070f1b]">{row.packagesText}</div>
            <div className="h-2 rounded-full bg-[#eff1f8] overflow-hidden">
              <div
                className="h-2 rounded-full"
                style={{
                  width: `${row.progressPct}%`,
                  background: row.progressColor,
                }}
              />
            </div>
          </div>
        ),
      },
      {
        name: "Delivered per hour",
        selector: (row: RouteRow) => row.deliveredPerHour,
        sortable: false,
        minWidth: "160px",
        cell: (row: RouteRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.deliveredPerHour}
          </div>
        ),
      },
      {
        name: "Site",
        selector: (row: RouteRow) => row.location,
        sortable: false,
        minWidth: "140px",
        cell: (row: RouteRow) => (
          <div className="text-[12px] text-[#888889]">{row.location}</div>
        ),
      },
      {
        name: "Route Status",
        selector: (row: RouteRow) => row.status,
        sortable: false,
        minWidth: "150px",
        cell: (row: RouteRow) => {
          const s = statusStyle[row.status];
          return (
            <div
              className="h-[30px] px-2 rounded-full flex items-center justify-center text-[12px]"
              style={{ background: s.bg, color: s.text }}
            >
              {row.status}
            </div>
          );
        },
      },
      {
        name: "Actions",
        sortable: false,
        width: "150px",
        cell: (row: RouteRow) => (
          <button
            type="button"
            onClick={() => navigate(`./${encodeURIComponent(row.route)}`)}
            className="flex items-center gap-2 text-[14px] text-[#0882df] cursor-pointer"
          >
            <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
            View Details
          </button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] leading-[30px]">
            All Routes Overview
          </div>
          <div className="text-[14px] text-[#888889]">
            Monitor and manage all delivery routes
          </div>
        </div>

        <div className="relative w-full sm:w-auto" ref={sitesRef}>
          <button
            type="button"
            onClick={() => setSitesOpen((v) => !v)}
            className="bg-[#f8f8fa] border border-[#eff1f8] rounded-[12px] px-4 py-3 min-w-[120px] w-full sm:w-auto flex items-center justify-between text-[14px] text-[#070f1b]"
            aria-haspopup="menu"
            aria-expanded={sitesOpen}
          >
            <span>{siteLabel}</span>
            <img
              src={ICONS.chevronDownIcon}
              alt="chevron-down"
              className="w-5 h-5"
            />
          </button>

          {sitesOpen && (
            <div className="absolute right-0 mt-2 w-[240px] bg-white border border-[#eff1f8] rounded-[16px] shadow-[0px_4px_24px_rgba(0,0,0,0.08)] overflow-hidden z-30">
              <div className="p-4 sm:p-5 flex flex-col gap-5 text-[14px] sm:text-[16px] text-[#070f1b]">
                {(
                  [
                    "All",
                    "Philadelphia",
                    "Miami",
                    "Charlotte",
                    "Raleigh",
                    "Nashville",
                    "Harrisburg",
                    "Orlando",
                    "Louisville",
                    "Chicago",
                    "Delaware",
                    "Cleveland",
                  ] as const
                ).map((opt) => {
                  const isAll = opt === "All";
                  const checked = isAll
                    ? selectedSites.length === 0
                    : selectedSites.includes(opt);

                  return (
                    <button
                      key={opt}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        if (isAll) {
                          setSelectedSites([]);
                          return;
                        }
                        setSelectedSites((prev) => {
                          const exists = prev.includes(opt);
                          if (exists) return prev.filter((s) => s !== opt);
                          return [...prev, opt];
                        });
                      }}
                      className="flex items-center justify-between gap-6"
                    >
                      <span className="text-left flex-1">{opt}</span>
                      <span
                        className={[
                          "w-6 h-6 rounded-[6px] border flex items-center justify-center shrink-0",
                          checked
                            ? "bg-[#0882df] border-[#0882df]"
                            : "bg-white border-[#d5d9e6]",
                        ].join(" ")}
                        aria-hidden
                      >
                        {checked && (
                          <span className="text-white text-[14px] leading-none">
                            ✓
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <StatsCardsGrid
        cards={[
          {
            label: "Total Routes",
            value: totals.totalRoutes,
            icon: ICONS.routeaOne,
            iconAlt: "routes",
            iconBgColor: "#e5feef",
          },
          {
            label: "Total Packages",
            value: totals.totalPackages,
            icon: ICONS.routeaTwo,
            iconAlt: "packages",
            iconBgColor: "#eff1f8",
          },
          {
            label: "Delivered",
            value: totals.delivered,
            icon: ICONS.routeaThree,
            iconAlt: "delivered",
            iconBgColor: "#fff4d6",
          },
        ]}
        columns={{ mobile: 1, tablet: 2, desktop: 3, xl: 3 }}
      />

      {/* Table Card */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b]">Routes</div>
            <div className="text-[12px] text-[#888889]">
              Live status of all active delivery routes at this site
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:items-center">
            <div className="relative w-full sm:w-[240px]">
              <img
                src={ICONS.search}
                alt="search"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by route"
                className="w-full h-[44px] rounded-[12px] border border-[#eff1f8] pl-12 pr-4 text-[14px] outline-none focus:border-[#0882df]/40"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA]"
              >
                <img src={ICONS.filter} alt="filter" className="w-5 h-5" />
                <span>Filters</span>
                <span className="w-2 h-2 rounded-full bg-[#0882df]" />
              </button>

              <RoutesFiltersPopover
                open={filtersOpen}
                onOpenChange={setFiltersOpen}
                statusValue={filter}
                onApplyStatus={(v) => setFilter(v)}
              />
            </div>

            <button className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA]">
              <img src={ICONS.export} alt="export" className="w-5 h-5" />
              Export
            </button>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {filteredRoutes.map((r) => {
            const s = statusStyle[r.status];
            return (
              <div
                key={r.route}
                className="border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={r.driverAvatar}
                      alt={r.driverName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#070f1b]">
                        {r.route}
                      </div>
                      <div className="text-[13px] text-[#070f1b] truncate">
                        {r.driverName}
                      </div>
                      <div className="text-[11px] text-[#888889] truncate">
                        {r.driverEmail}
                      </div>
                    </div>
                  </div>
                  <div
                    className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: s.bg, color: s.text }}
                  >
                    {r.status}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[12px] text-[#888889]">
                    <span>{r.packagesText}</span>
                    <span>{r.deliveredPerHour}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-[#eff1f8] overflow-hidden">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${r.progressPct}%`,
                        background: r.progressColor,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[12px] text-[#888889]">
                  <span>{r.location}</span>
                  <button
                    type="button"
                    onClick={() => navigate(`./${encodeURIComponent(r.route)}`)}
                    className="flex items-center gap-2 text-[13px] text-[#0882df]"
                  >
                    <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop DataTable */}
        <div className="mt-4 hidden lg:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={filteredRoutes}
              responsive
              className="modern-data-table"
              noDataComponent={
                <div className="text-center py-5 flex flex-col items-center justify-center">
                  <Icon
                    icon="mdi:truck-alert-outline"
                    style={{
                      fontSize: "48px",
                      color: "#888889",
                      marginBottom: "16px",
                    }}
                  />
                  <p style={{ color: "#888889", fontSize: "16px" }}>
                    No routes found
                  </p>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutesScreen;
