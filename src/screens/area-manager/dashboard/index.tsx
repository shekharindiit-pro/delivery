import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import { DateFilter, SortByPopover } from "@/components/ui/filters-popover";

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
  const [timeRange, setTimeRange] = React.useState<DateFilter>("Today");
  const [timeRangeOpen, setTimeRangeOpen] = React.useState(false);

  // NOTE: Replace with API data once backend endpoints are available.
  // Matches Figma node 729:7912.
  const overview = React.useMemo(
    () => ({
      totalSites: 5,
      totalRoutesToday: 59,
      totalOrders: 1226,
      overallScorePct: 89,
      delivered: 984,
      pending: 242,
      totalProfitLabel: "$24.2k",
    }),
    []
  );

  // Matches the Sites Performance table in the Figma.
  const sites: SitePerformanceRow[] = React.useMemo(
    () => [
      {
        siteName: "Philadelphia",
        totalOrders: 1280,
        totalRoutes: 18,
        delivered: 1090,
        pending: 190,
        scorePct: 92,
        profit: 18400,
      },
      {
        siteName: "Miami",
        totalOrders: 1140,
        totalRoutes: 16,
        delivered: 920,
        pending: 222,
        scorePct: 82,
        profit: 16900,
      },
      {
        siteName: "Charlotte",
        totalOrders: 980,
        totalRoutes: 14,
        delivered: 860,
        pending: 403,
        scorePct: 45,
        profit: 14300,
      },
      {
        siteName: "Raleigh",
        totalOrders: 760,
        totalRoutes: 11,
        delivered: 680,
        pending: 120,
        scorePct: 42,
        profit: 11200,
      },
      {
        siteName: "Nashville",
        totalOrders: 890,
        totalRoutes: 13,
        delivered: 770,
        pending: 421,
        scorePct: 74,
        profit: 13600,
      },
      {
        siteName: "Harrisburg",
        totalOrders: 540,
        totalRoutes: 15,
        delivered: 490,
        pending: 145,
        scorePct: 82,
        profit: 8700,
      },
      {
        siteName: "Harrisburg",
        totalOrders: 540,
        totalRoutes: 15,
        delivered: 490,
        pending: 145,
        scorePct: 66,
        profit: 8700,
      },
    ],
    []
  );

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
            onClick={() =>
              navigate(
                `/sites/${encodeURIComponent(row.siteName)}/site-details`
              )
            }
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
          >
            <img src={ICONS.eyeBlue} alt="view" className="w-5 h-5" />
            View Details
          </button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Alert */}
      <div className="bg-[rgba(255,210,85,0.15)] rounded-[10px] p-3 sm:p-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-[35px] h-[35px] bg-[#ffa600] rounded-[6px] flex items-center justify-center">
            <Icon icon="mdi:alert" className="text-white text-xl" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="text-[12px] font-medium text-[#ffa600]">
              DDS Next-Day Alert
            </div>
            <div className="text-[11px] text-[#070f1b]/70">
              3 routes are behind pace today and may impact next-day readiness.
            </div>
          </div>
        </div>
        <button className="bg-[#fff8e6] border border-[rgba(8,130,223,0.3)] rounded-[10px] px-3 py-2 text-[12px] font-medium text-[#0882df] w-full sm:w-auto">
          View Details
        </button>
      </div>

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
            onApply={(v) => setTimeRange(v)}
          />
        </div>
      </div>

      {/* Stats */}
      <StatsCardsGrid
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
            onClick={() => navigate("/sites")}
          >
            View All
          </button>
        </div>

        {/* Mobile/tablet card list */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {sites.length === 0 ? (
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
                    onClick={() =>
                      navigate(
                        `/sites/${encodeURIComponent(s.siteName)}/site-details`
                      )
                    }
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
