import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import { DateFilter, SortByPopover } from "@/components/ui/filters-popover";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";

type SitePerformanceRow = {
  siteName: string;
  totalOrders: number;
  totalRoutes: number;
  delivered: number;
  pending: number;
  scorePct: number;
  profit: number; // USD
};

const formatUsd = (value: number): string =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

const getScoreColor = (pct: number): string => {
  if (pct >= 70) return "#0c9c42";
  return "#f04949";
};

const AreaManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [timeRange, setTimeRange] = React.useState<DateFilter>(
    () => (searchParams.get("date") as DateFilter) || "Today"
  );
  const [customDate, setCustomDate] = React.useState(
    () => searchParams.get("customDate") || ""
  );
  const [timeRangeOpen, setTimeRangeOpen] = React.useState(false);

  // Persist the date filter in the URL so the back button from a site's details returns
  // to the dashboard with the same filter applied.
  React.useEffect(() => {
    const params: Record<string, string> = {};
    if (timeRange !== "Today") params.date = timeRange;
    if (timeRange === "Custom" && customDate) params.customDate = customDate;
    setSearchParams(params, { replace: true });
  }, [timeRange, customDate, setSearchParams]);

  const { handle_get_area_manager_dashboard_req } = HandleApiRequest();
  const [loading, setLoading] = React.useState(true);
  const [sites, setSites] = React.useState<SitePerformanceRow[]>([]);
  const [pendingDdsPickups, setPendingDdsPickups] = React.useState(0);
  const [atRiskOrders, setAtRiskOrders] = React.useState(0);
  const [behindPaceRoutes, setBehindPaceRoutes] = React.useState(0);
  const [stats, setStats] = React.useState({
    totalSites: 0,
    totalRoutes: 0,
    totalOrders: 0,
    overallScore: 0,
    delivered: 0,
    pending: 0,
    totalProfit: 0,
  });

  // Live, scoped to THIS area manager's sites (backend reads req.user.site).
  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await handle_get_area_manager_dashboard_req({
          dateFilter: {
            type: timeRange,
            ...(timeRange === "Custom" && customDate
              ? { customFromDate: customDate, customToDate: customDate }
              : {}),
          },
        });
        if (cancelled) return;
        if (res.success) {
          if (res.body?.stats) setStats(res.body.stats);
          setSites(res.body?.sites || []);
          setPendingDdsPickups(res.body?.pendingDdsPickups || 0);
          setAtRiskOrders(res.body?.atRiskOrders || 0);
          setBehindPaceRoutes(res.body?.behindPaceRoutes || 0);
        } else {
          setSites([]);
        }
      } catch {
        if (!cancelled) setSites([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange, customDate]);

  const overview = {
    totalSites: stats.totalSites,
    totalRoutesToday: stats.totalRoutes,
    totalOrders: stats.totalOrders,
    overallScorePct: stats.overallScore,
    delivered: stats.delivered,
    pending: stats.pending,
    totalProfitLabel: formatUsd(stats.totalProfit),
  };

  const statCards = React.useMemo(
    () => [
      {
        label: "Total Sites",
        value: overview.totalSites,
        icon: ICONS.officeBuildingIcon,
        iconBgColor: "#fff7ed",
      },
      {
        label: "Total Routes",
        value: overview.totalRoutesToday,
        icon: ICONS.mapTwoIcon,
        iconBgColor: "#feefff",
      },
      {
        label: "Total Orders",
        value: overview.totalOrders,
        icon: ICONS.cubeIcon,
        iconBgColor: "#f4f2ff",
      },
      {
        label: "Overall Score",
        value: `${overview.overallScorePct}%`,
        icon: ICONS.scoreIcon,
        iconBgColor: "#eff1f8",
      },
      {
        label: "Delivered",
        value: overview.delivered,
        icon: ICONS.tickCircleIcon,
        iconBgColor: "#e5feef",
      },
      {
        label: "Pending",
        value: overview.pending,
        icon: ICONS.clockIcon,
        iconBgColor: "#fff8e5",
        valueClassName: "text-[#ffa600]",
      },
      {
        label: "Total Profit",
        value: overview.totalProfitLabel,
        icon: ICONS.dollarCircleIcon,
        iconBgColor: "#e8fffa",
      },
    ],
    [overview]
  );

  // Carry the dashboard's date filter to the site-details page (so View Details opens
  // with the same range; site-details reads ?date=/?customDate= from the URL).
  const siteDetailsUrl = React.useCallback(
    (siteName: string) => {
      const params = new URLSearchParams();
      if (timeRange !== "Today") params.set("date", timeRange);
      if (timeRange === "Custom" && customDate)
        params.set("customDate", customDate);
      const qs = params.toString();
      return `/sites/${encodeURIComponent(siteName)}/site-details${
        qs ? `?${qs}` : ""
      }`;
    },
    [timeRange, customDate]
  );

  const columns = React.useMemo(
    () => [
      {
        name: "Site Name",
        selector: (row: SitePerformanceRow) => row.siteName,
        sortable: false,
        minWidth: "160px",
        cell: (row: SitePerformanceRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.siteName}</div>
        ),
      },
      {
        name: "Total Orders",
        selector: (row: SitePerformanceRow) => row.totalOrders,
        sortable: false,
        minWidth: "130px",
        cell: (row: SitePerformanceRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {row.totalOrders.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Total Routes",
        selector: (row: SitePerformanceRow) => row.totalRoutes,
        sortable: false,
        minWidth: "120px",
        cell: (row: SitePerformanceRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.totalRoutes}</div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: SitePerformanceRow) => row.delivered,
        sortable: false,
        minWidth: "110px",
        cell: (row: SitePerformanceRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {row.delivered.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Pending",
        selector: (row: SitePerformanceRow) => row.pending,
        sortable: false,
        minWidth: "110px",
        cell: (row: SitePerformanceRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.pending}</div>
        ),
      },
      {
        name: "Score",
        selector: (row: SitePerformanceRow) => row.scorePct,
        sortable: false,
        minWidth: "110px",
        cell: (row: SitePerformanceRow) => (
          <div
            className="text-[14px]"
            style={{ color: getScoreColor(row.scorePct) }}
          >
            {row.scorePct}%
          </div>
        ),
      },
      {
        name: "Profit",
        selector: (row: SitePerformanceRow) => row.profit,
        sortable: false,
        minWidth: "130px",
        cell: (row: SitePerformanceRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {formatUsd(row.profit)}
          </div>
        ),
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "160px",
        cell: (row: SitePerformanceRow) => (
          <button
            type="button"
            onClick={() => navigate(siteDetailsUrl(row.siteName))}
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
          >
            <img src={ICONS.eyeBlue} alt="view" className="w-5 h-5" />
            View Details
          </button>
        ),
      },
    ],
    [navigate, siteDetailsUrl]
  );

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Alerts — each shows only when its count > 0 */}
      {pendingDdsPickups > 0 && (
        <div className="bg-[rgba(255,166,0,0.08)] rounded-[12px] p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-[40px] h-[40px] bg-[#ffa600] rounded-[8px] flex items-center justify-center shrink-0">
              <Icon icon="mdi:alert" className="text-white text-xl" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="text-[14px] font-semibold text-[#ffa600]">
                DDS Next Day Pickups Pending
              </div>
              <div className="text-[12px] text-[#070f1b]/70">
                {pendingDdsPickups} pickup order{pendingDdsPickups === 1 ? " is" : "s are"}{" "}
                still unassigned and require action.
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate("/routes")}
            className="bg-white border border-[rgba(255,166,0,0.4)] rounded-[10px] px-3 py-2 text-[12px] font-medium text-[#ffa600] w-full sm:w-auto shrink-0"
          >
            View Details
          </button>
        </div>
      )}
      {atRiskOrders > 0 && (
        <div className="bg-[rgba(240,73,73,0.08)] rounded-[12px] p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-[40px] h-[40px] bg-[#f04949] rounded-[8px] flex items-center justify-center shrink-0">
              <Icon icon="mdi:alert" className="text-white text-xl" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="text-[14px] font-semibold text-[#f04949]">
                At-Risk Alert — {atRiskOrders} Order{atRiskOrders === 1 ? "" : "s"} Behind Schedule
              </div>
              <div className="text-[12px] text-[#070f1b]/70">
                {atRiskOrders} order{atRiskOrders === 1 ? "" : "s"} may be delayed.
                Immediate review required.
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate("/routes?status=At Risk")}
            className="bg-white border border-[rgba(240,73,73,0.3)] rounded-[10px] px-3 py-2 text-[12px] font-medium text-[#f04949] w-full sm:w-auto shrink-0"
          >
            View Details
          </button>
        </div>
      )}
      {behindPaceRoutes > 0 && (
        <div className="bg-[rgba(255,210,85,0.15)] rounded-[12px] p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-[40px] h-[40px] bg-[#ffa600] rounded-[8px] flex items-center justify-center shrink-0">
              <Icon icon="mdi:alert" className="text-white text-xl" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="text-[14px] font-semibold text-[#ffa600]">
                DDS Next-Day Alert
              </div>
              <div className="text-[12px] text-[#070f1b]/70">
                {behindPaceRoutes} route{behindPaceRoutes === 1 ? " is" : "s are"}{" "}
                behind pace today and may impact next-day readiness.
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate("/routes?status=At Risk")}
            className="bg-white border border-[rgba(255,166,0,0.4)] rounded-[10px] px-3 py-2 text-[12px] font-medium text-[#ffa600] w-full sm:w-auto shrink-0"
          >
            View Details
          </button>
        </div>
      )}

      {/* Overview header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="text-[20px] font-bold text-[#070f1b]">Overview</div>
          <div className="text-[14px] text-[#888889]">
            Live overview of site performance and delivery compliance
          </div>
        </div>

        <div className="relative w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setTimeRangeOpen((v) => !v)}
            className="bg-[#f8f8fa] border border-[rgba(0,0,0,0.01)] rounded-[10px] px-3 py-2 text-[13px] font-medium text-[#070f1b] flex items-center gap-2 w-full sm:w-[120px] justify-between"
            aria-haspopup="menu"
            aria-expanded={timeRangeOpen}
          >
            <span>{timeRange}</span>
            <Icon
              icon="mdi:chevron-down"
              className={`text-lg transition-transform ${
                timeRangeOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <SortByPopover
            open={timeRangeOpen}
            onOpenChange={setTimeRangeOpen}
            value={timeRange}
            onApply={(v, c) => {
              setTimeRange(v);
              setCustomDate(c || "");
            }}
          />
        </div>
      </div>

      {/* Stats */}
      <StatsCardsGrid
        loading={loading}
        cards={statCards}
        columns={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
      />

      {/* Sites Performance */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b] leading-[27px]">
              Sites Performance
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px]">
              Manage and monitor performance across all sites.
            </div>
          </div>
          <button
            type="button"
            className="h-10 rounded-[10px] px-4 text-[14px] font-medium text-white w-full sm:w-auto"
            style={{
              backgroundImage:
                "linear-gradient(101.421deg, #0882DF 5.82%, #00DAAE 109.66%)",
            }}
            onClick={() => {
              const params = new URLSearchParams();
              if (timeRange !== "Today") params.set("date", timeRange);
              if (timeRange === "Custom" && customDate)
                params.set("customDate", customDate);
              const qs = params.toString();
              navigate(`/sites${qs ? `?${qs}` : ""}`);
            }}
          >
            View All
          </button>
        </div>

        {/* Mobile/tablet card list */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {loading ? (
            <div className="py-8 flex items-center justify-center">
              <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
            </div>
          ) : sites.length === 0 ? (
            <div className="border border-[#eff1f8] rounded-[14px] p-6 text-center">
              <Icon
                icon="mdi:domain-off"
                className="text-[44px] text-[#888889] mx-auto mb-3"
              />
              <div className="text-[14px] text-[#888889]">No sites found</div>
            </div>
          ) : (
            sites.map((s) => (
              <div
                key={s.siteName}
                className="border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {s.siteName}
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-2 text-[12px] text-[#888889]">
                      <div>Total Orders: {s.totalOrders.toLocaleString()}</div>
                      <div>Total Routes: {s.totalRoutes}</div>
                      <div>Delivered: {s.delivered.toLocaleString()}</div>
                      <div>Pending: {s.pending}</div>
                      <div style={{ color: getScoreColor(s.scorePct) }}>
                        Score: {s.scorePct}%
                      </div>
                      <div>Profit: {formatUsd(s.profit)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(siteDetailsUrl(s.siteName))}
                    className="flex items-center gap-2 text-[14px] text-[#0882df] shrink-0"
                  >
                    <img src={ICONS.eyeBlue} alt="view" className="w-5 h-5" />
                    View
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop table */}
        <div className="mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden lg:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={sites}
              responsive
              progressPending={loading}
              progressComponent={
                <div className="py-10 flex items-center justify-center">
                  <Sentry color="#2b5aac" size={30} speed={1} animating={true} />
                </div>
              }
              className="modern-data-table"
              noDataComponent={
                <div className="text-center py-6 flex flex-col items-center justify-center">
                  <Icon
                    icon="mdi:domain-off"
                    style={{
                      fontSize: "48px",
                      color: "#888889",
                      marginBottom: "12px",
                    }}
                  />
                  <p style={{ color: "#888889", fontSize: "16px" }}>
                    No sites found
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

export default AreaManagerDashboard;
