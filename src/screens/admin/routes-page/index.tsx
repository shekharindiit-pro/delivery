import React from "react";
import DataTable from "react-data-table-component";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { RoutesFiltersPopover } from "@/components/ui/filters-popover";
import { Icon } from "@iconify/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { useAuth } from "@/contexts/AuthContext";
import { Sentry } from "react-activity";

type RouteStatus = "At Risk" | "On Track" | "Delayed" | "Completed";
type StatusFilter = "All" | RouteStatus | "Behind Pace";
type DateFilter = "Today" | "This Week" | "This Month" | "Custom";

type RouteRow = {
  driverId: string;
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = React.useState<StatusFilter>(
    () => (searchParams.get("status") as StatusFilter) || "All"
  );
  const [dateFilter, setDateFilter] = React.useState<DateFilter>(
    () => (searchParams.get("date") as DateFilter) || "Today"
  );
  const [customDate, setCustomDate] = React.useState<string>(
    () => searchParams.get("customDate") || ""
  );
  const [sitesOpen, setSitesOpen] = React.useState(false);
  const sitesRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedSites, setSelectedSites] = React.useState<string[]>(
    () => searchParams.getAll("sites")
  );
  const navigate = useNavigate();
  const [search, setSearch] = React.useState(
    () => searchParams.get("search") || ""
  );
  const appliedSearchRef = React.useRef(searchParams.get("search") || "");
  const [searching, setSearching] = React.useState(false);
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [routes, setRoutes] = React.useState<RouteRow[]>([]);
  const [siteOptions, setSiteOptions] = React.useState<string[]>([]);
  const [serverTotals, setServerTotals] = React.useState({
    totalRoutes: 0,
    totalPackages: 0,
    delivered: 0,
  });
  const [loading, setLoading] = React.useState(true);
  const [tableLoading, setTableLoading] = React.useState(false);
  const initialDoneRef = React.useRef(false);
  const PER_PAGE = 10;
  const [page, setPage] = React.useState(
    () => Number(searchParams.get("page")) || 1
  );
  const [totalRoutes, setTotalRoutes] = React.useState(0);

  const {
    handle_get_driver_routes_req,
    handle_get_area_manager_driver_routes_req,
  } = HandleApiRequest();
  const { user } = useAuth();
  // Area Manager AND Site Manager pull routes from the assigned-site-scoped controller;
  // Admin/VP use the admin endpoint. Role-based so each only hits its authorized API.
  const isAreaManager = ["Area Manager", "Site Manager"].includes(
    user?.role?.name || ""
  );

  // Keep the URL in sync with the active filters/search so they stay applied
  // when returning to this listing (e.g. via the back button from route details).
  const syncUrlParams = React.useCallback(() => {
    const params = new URLSearchParams();
    if (filter !== "All") params.set("status", filter);
    if (dateFilter !== "Today") params.set("date", dateFilter);
    if (customDate) params.set("customDate", customDate);
    selectedSites.forEach((s) => params.append("sites", s));
    if (appliedSearchRef.current) params.set("search", appliedSearchRef.current);
    if (page > 1) params.set("page", String(page));
    setSearchParams(params, { replace: true });
  }, [filter, dateFilter, customDate, selectedSites, page, setSearchParams]);

  const fetchRoutes = React.useCallback(
    async (searchMode = false) => {
      const isInitial = !initialDoneRef.current;
      syncUrlParams();
      try {
        if (searchMode) setSearching(true);
        else if (!initialDoneRef.current) setLoading(true); // full-page only on first load
        else setTableLoading(true); // filter/date/site/page change → table loader only

        const payload: any = {
          status: filter,
          page,
          perPage: PER_PAGE,
          search: appliedSearchRef.current,
          sites: selectedSites,
          // Overall overview totals only needed on the first load
          includeTotals: isInitial,
          dateFilter: {
            type: dateFilter,
            ...(dateFilter === "Custom" && customDate
              ? { customFromDate: customDate, customToDate: customDate }
              : {}),
          },
        };
        const fetchRoutesReq = isAreaManager
          ? handle_get_area_manager_driver_routes_req
          : handle_get_driver_routes_req;
        const response = await fetchRoutesReq(payload);
        if (response.success) {
          const apiRoutes = (response.body?.routes || []).map((r: any) => ({
            driverId: r.driverId,
            driverName: r.driverName || "Unknown",
            driverEmail: r.driverEmail || "-",
            driverAvatar: r.driverAvatar || IMAGES.Avatar1,
            packagesText: r.packagesText,
            progressPct: r.progressPct,
            progressColor: r.progressColor,
            deliveredPerHour: r.deliveredPerHour,
            location: r.location,
            status: r.status as RouteStatus,
          }));
          setRoutes(apiRoutes);
          // Overview totals only on first load — they must NOT change with filters
          if (isInitial) {
            setServerTotals(
              response.body?.totals || { totalRoutes: 0, totalPackages: 0, delivered: 0 }
            );
          }
          if (Array.isArray(response.body?.siteOptions)) {
            setSiteOptions(response.body.siteOptions);
          }
          const pg = response.body?.pagination;
          if (pg) {
            setTotalRoutes(pg.totalRoutes || 0);
          }
        } else {
          setRoutes([]);
        }
      } catch (err) {
        console.error("Error fetching driver routes:", err);
        setRoutes([]);
      } finally {
        initialDoneRef.current = true;
        setLoading(false);
        setTableLoading(false);
        setSearching(false);
      }
    },
    [filter, dateFilter, customDate, selectedSites, page, syncUrlParams]
  );

  React.useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  // Trigger search on icon click / Enter — localized loader on the search button
  const applySearch = () => {
    appliedSearchRef.current = search.trim();
    if (page !== 1) {
      setPage(1); // triggers the fetch effect
    } else {
      fetchRoutes(true);
    }
  };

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

  // Routes are already filtered (status/date/site/search) and paginated by the backend
  const filteredRoutes = routes;

  // Page-based pagination (server-side, like /admin/new-order)
  const totalPages = Math.max(1, Math.ceil(totalRoutes / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = totalRoutes === 0 ? -1 : (safePage - 1) * PER_PAGE;
  const endIdx = Math.min(startIdx + routes.length, totalRoutes);

  const siteLabel = React.useMemo(() => {
    if (selectedSites.length === 0) return "All";
    if (selectedSites.length === 1) return selectedSites[0];
    return `${selectedSites.length} Sites`;
  }, [selectedSites]);

  const totals = serverTotals;

  const [exporting, setExporting] = React.useState(false);

  const handleExport = async () => {
    if (!totalRoutes || exporting) return;

    try {
      setExporting(true);

      // Export ALL records that match the current filters — not just the loaded page.
      // Re-fetch with perPage = total so every filtered route is included.
      const payload: any = {
        status: filter,
        page: 1,
        perPage: totalRoutes,
        search: appliedSearchRef.current,
        sites: selectedSites,
        dateFilter: {
          type: dateFilter,
          ...(dateFilter === "Custom" && customDate
            ? { customFromDate: customDate, customToDate: customDate }
            : {}),
        },
      };
      const fetchRoutesReq = isAreaManager
        ? handle_get_area_manager_driver_routes_req
        : handle_get_driver_routes_req;
      const response = await fetchRoutesReq(payload);
      const allRoutes: any[] = response.success
        ? response.body?.routes || []
        : [];
      if (!allRoutes.length) return;

      const headers = [
        "Driver",
        "Email",
        "Packages",
        "Delivered",
        "Progress %",
        "Delivered per hour",
        "Site",
        "Status",
      ];

      const escape = (val: any) => {
        const str = val === null || val === undefined ? "" : String(val);
        if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
        return str;
      };

      const rows = allRoutes.map((r) => {
        const [delivered = "", total = ""] = (r.packagesText || "")
          .replace(" packages", "")
          .split("/");
        return [
          r.driverName,
          r.driverEmail,
          total,
          delivered,
          r.progressPct,
          r.deliveredPerHour,
          r.location,
          r.status,
        ]
          .map(escape)
          .join(",");
      });

      const csv = [headers.map(escape).join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `routes-${stamp}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const columns = React.useMemo(
    () => [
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
        minWidth: "160px",
        cell: (row: RouteRow) => {
          const cities = (row.location || "")
            .split(";")
            .map((c) => c.trim())
            .filter(Boolean);
          if (cities.length === 0)
            return <div className="text-[12px] text-[#888889]">-</div>;
          return (
            <ul className="text-[12px] text-[#888889] list-none pl-0 py-2 space-y-0.5 max-h-[88px] overflow-y-auto pr-1">
              {cities.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          );
        },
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
            onClick={() => navigate(`./details/${row.driverId}`)}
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
              <div className="p-4 sm:p-5 flex flex-col gap-5 text-[14px] sm:text-[16px] text-[#070f1b] max-h-[320px] overflow-y-auto">
                {(["All", ...siteOptions] as string[]).map((opt) => {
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
                        setPage(1);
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
        loading={loading}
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
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applySearch();
                }}
                placeholder="Search by driver"
                className="w-full h-[44px] rounded-[12px] border border-[#eff1f8] pl-4 pr-12 text-[14px] outline-none focus:border-[#0882df]/40"
              />
              <button
                type="button"
                onClick={applySearch}
                disabled={searching}
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[8px] flex items-center justify-center hover:bg-[#f8f8fa] disabled:opacity-50"
              >
                {searching ? (
                  <Icon
                    icon="mdi:loading"
                    className="text-[20px] text-[#0882df] animate-spin"
                  />
                ) : (
                  <img src={ICONS.search} alt="search" className="w-5 h-5" />
                )}
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA]"
              >
                <img src={ICONS.filter} alt="filter" className="w-5 h-5" />
                <span>Filters</span>
                {(filter !== "All" || dateFilter !== "Today") && (
                  <span className="w-2 h-2 rounded-full bg-[#0882df]" />
                )}
              </button>

              <RoutesFiltersPopover
                open={filtersOpen}
                onOpenChange={setFiltersOpen}
                statusValue={filter}
                dateValue={dateFilter}
                onApply={({ status, date, customDate: cd }) => {
                  setPage(1);
                  setFilter(status as StatusFilter);
                  setDateFilter(date as DateFilter);
                  setCustomDate(cd);
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={!totalRoutes || exporting}
              className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exporting ? (
                <Icon icon="mdi:loading" className="text-[20px] animate-spin" />
              ) : (
                <img src={ICONS.export} alt="export" className="w-5 h-5" />
              )}
              {exporting ? "Exporting..." : "Export"}
            </button>
          </div>
        </div>

        {/* Active Filters Display — only when a non-default filter is applied */}
        {(filter !== "All" || dateFilter !== "Today" || selectedSites.length > 0) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 p-3 bg-[#f8f8fa] rounded-[10px] border border-[#eff1f8]">
          <span className="text-[13px] font-medium text-[#070f1b]">Active filters:</span>
          {filter !== "All" && (
            <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-[6px] border border-[#eff1f8]">
              <span className="text-[12px] text-[#888889]">Status:</span>
              <span className="text-[12px] font-medium text-[#070f1b]">{filter}</span>
              <button
                onClick={() => { setPage(1); setFilter("All"); }}
                className="ml-1 text-[#888889] hover:text-[#f04949]"
              >
                <Icon icon="mdi:close" className="text-[14px]" />
              </button>
            </div>
          )}
          <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-[6px] border border-[#eff1f8]">
            <span className="text-[12px] text-[#888889]">Date:</span>
            <span className="text-[12px] font-medium text-[#070f1b]">
              {dateFilter === "Custom" && customDate
                ? new Date(customDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
                : dateFilter}
            </span>
            {dateFilter !== "Today" && (
              <button
                onClick={() => {
                  setPage(1);
                  setDateFilter("Today");
                  setCustomDate("");
                }}
                className="ml-1 text-[#888889] hover:text-[#f04949]"
              >
                <Icon icon="mdi:close" className="text-[14px]" />
              </button>
            )}
          </div>
          {selectedSites.length > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-[6px] border border-[#eff1f8]">
              <span className="text-[12px] text-[#888889]">Site:</span>
              <span className="text-[12px] font-medium text-[#070f1b]">
                {selectedSites.length === 1 ? selectedSites[0] : `${selectedSites.length} sites`}
              </span>
              <button
                onClick={() => { setPage(1); setSelectedSites([]); }}
                className="ml-1 text-[#888889] hover:text-[#f04949]"
              >
                <Icon icon="mdi:close" className="text-[14px]" />
              </button>
            </div>
          )}
          {(filter !== "All" || dateFilter !== "Today" || selectedSites.length > 0) && (
            <button
              onClick={() => {
                setPage(1);
                setFilter("All");
                setDateFilter("Today");
                setCustomDate("");
                setSelectedSites([]);
              }}
              className="text-[12px] text-[#f04949] hover:underline"
            >
              Clear all
            </button>
          )}
        </div>
        )}

        {/* Mobile cards */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {(loading || tableLoading || searching) && (
            <div className="py-8 flex items-center justify-center">
              <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
            </div>
          )}
          {!(loading || tableLoading || searching) && filteredRoutes.map((r) => {
            const s = statusStyle[r.status];
            return (
              <div
                key={r.driverId}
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
                      <div className="text-[14px] font-semibold text-[#070f1b] truncate">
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

                <div className="mt-3 flex items-start justify-between gap-3 text-[12px] text-[#888889]">
                  <ul className="list-none pl-0 space-y-0.5 min-w-0 max-h-[120px] overflow-y-auto pr-1">
                    {(r.location || "")
                      .split(";")
                      .map((c) => c.trim())
                      .filter(Boolean)
                      .map((c, i) => (
                        <li key={i} className="break-words">{c}</li>
                      ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => navigate(`./details/${r.driverId}`)}
                    className="flex items-center gap-2 text-[13px] text-[#0882df] shrink-0"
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
              progressPending={loading || tableLoading || searching}
              progressComponent={
                <div className="py-10 flex items-center justify-center">
                  <Sentry color="#2b5aac" size={32} speed={1} animating={true} />
                </div>
              }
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

        {/* Footer pagination */}
        <div className="mt-4 flex items-center justify-between">
          <div className="text-[14px] text-[#070f1b] italic">
            {totalRoutes === 0
              ? "Showing 0-0 of 0"
              : `Showing ${startIdx + 1}-${endIdx} of ${totalRoutes}`}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1 || tableLoading}
              className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Previous page"
            >
              <Icon icon="mdi:chevron-left" className="text-[20px] text-[#070f1b]" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages || tableLoading}
              className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Next page"
            >
              <Icon icon="mdi:chevron-right" className="text-[20px] text-[#070f1b]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutesScreen;
