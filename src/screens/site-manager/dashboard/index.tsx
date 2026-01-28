import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import { DateFilter, SortByPopover } from "@/components/ui/filters-popover";

type RouteStatus = "At Risk" | "Delayed" | "On Track" | "Completed";

type ActiveRouteRow = {
  routeId: string;
  driverName: string;
  driverEmail: string;
  packagesDone: number;
  packagesTotal: number;
  deliveredPerHour: string;
  status: RouteStatus;
};

const getStatusUi = (status: RouteStatus) => {
  switch (status) {
    case "At Risk":
      return { bg: "#fff8ed", text: "#ffa600", progress: "#ffa600" };
    case "Delayed":
      return { bg: "#fef0f0", text: "#f04949", progress: "#f04949" };
    case "On Track":
      return { bg: "#eff1f8", text: "#462dba", progress: "#462dba" };
    case "Completed":
      return { bg: "#ebfdfb", text: "#01daae", progress: "#01daae" };
  }
};

const pct = (done: number, total: number): number =>
  total <= 0 ? 0 : Math.round((done / total) * 100);

const SiteManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = React.useState<DateFilter>("Today");
  const [timeRangeOpen, setTimeRangeOpen] = React.useState(false);

  // NOTE: Replace with API data once backend endpoints are available.
  // Matches Figma node 561:1385.
  const kpis = React.useMemo(
    () => ({
      onTimeDeliveryPct: "89.2%",
      grossProfit: "$45,230",
      brandingScore: "88%",
      atRiskRoutes: 3,
      eventsLoggedPct: "89.2%",
      missingEventsOrders: 6,
      chainOfCustody: "Completed",
    }),
    []
  );

  const routes = React.useMemo<ActiveRouteRow[]>(
    () => [
      {
        routeId: "RT-101",
        driverName: "Michelle Martinez",
        driverEmail: "michelle@gmail.com",
        packagesDone: 58,
        packagesTotal: 95,
        deliveredPerHour: "3/ 5 per hr",
        status: "At Risk",
      },
      {
        routeId: "RT-102",
        driverName: "Lucia Romero",
        driverEmail: "lucia@gmail.com",
        packagesDone: 41,
        packagesTotal: 98,
        deliveredPerHour: "15 / 20 per hr",
        status: "Delayed",
      },
      {
        routeId: "RT-103",
        driverName: "Josh Jackson",
        driverEmail: "Josh47@gmail.com",
        packagesDone: 48,
        packagesTotal: 110,
        deliveredPerHour: "18 / 18 per hr",
        status: "On Track",
      },
      {
        routeId: "RT-104",
        driverName: "Timothy Smith",
        driverEmail: "tim23@gmail.com",
        packagesDone: 110,
        packagesTotal: 110,
        deliveredPerHour: "14 / 14 per hr",
        status: "Completed",
      },
    ],
    []
  );

  const routeColumns = React.useMemo(
    () => [
      {
        name: "Route",
        selector: (row: ActiveRouteRow) => row.routeId,
        sortable: false,
        minWidth: "110px",
        cell: (row: ActiveRouteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.routeId}</div>
        ),
      },
      {
        name: "Driver",
        selector: (row: ActiveRouteRow) => row.driverName,
        sortable: false,
        minWidth: "220px",
        cell: (row: ActiveRouteRow) => (
          <div className="flex flex-col">
            <div className="text-[14px] text-[#070f1b] leading-[21px]">
              {row.driverName}
            </div>
            <div className="text-[11px] text-[#888889] leading-[16.5px]">
              {row.driverEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Packages Progress",
        selector: (row: ActiveRouteRow) =>
          `${row.packagesDone}/${row.packagesTotal}`,
        sortable: false,
        minWidth: "180px",
        cell: (row: ActiveRouteRow) => {
          const ui = getStatusUi(row.status);
          const progressPct = pct(row.packagesDone, row.packagesTotal);
          return (
            <div className="flex flex-col gap-1 w-full max-w-[180px]">
              <div className="text-[13px] text-[#070f1b]">
                {row.packagesDone}/{row.packagesTotal} packages
              </div>
              <div className="h-2 rounded-full bg-[#eff1f8] overflow-hidden w-full">
                <div
                  className="h-2 rounded-full"
                  style={{ width: `${progressPct}%`, background: ui.progress }}
                />
              </div>
            </div>
          );
        },
      },
      {
        name: "Delivered per hour",
        selector: (row: ActiveRouteRow) => row.deliveredPerHour,
        sortable: false,
        minWidth: "160px",
        cell: (row: ActiveRouteRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.deliveredPerHour}
          </div>
        ),
      },
      {
        name: "Route Status",
        selector: (row: ActiveRouteRow) => row.status,
        sortable: false,
        minWidth: "150px",
        cell: (row: ActiveRouteRow) => {
          const ui = getStatusUi(row.status);
          return (
            <div
              className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] w-fit"
              style={{ background: ui.bg, color: ui.text }}
            >
              {row.status}
            </div>
          );
        },
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "160px",
        cell: (row: ActiveRouteRow) => (
          <button
            type="button"
            onClick={() =>
              navigate(`/routes/${encodeURIComponent(row.routeId)}`)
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

      {/* KPI cards */}
      <StatsCardsGrid
        cards={[
          {
            label: "On-Time Delivery",
            value: kpis.onTimeDeliveryPct,
            icon: ICONS.statusUp,
            iconAlt: "status-up",
            iconBgColor: "#e5feef",
          },
          {
            label: "Gross Profit",
            value: kpis.grossProfit,
            icon: ICONS.dollar,
            iconAlt: "dollar",
            iconBgColor: "#eff1f8",
          },
          {
            label: "Branding Score",
            value: kpis.brandingScore,
            icon: ICONS.brandingScore,
            iconAlt: "award",
            iconBgColor: "#fff8e5",
          },
          {
            label: "At-Risk Routes",
            value: kpis.atRiskRoutes,
            icon: ICONS.information,
            iconAlt: "info",
            iconBgColor: "#ffefef",
          },
        ]}
        columns={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
      />

      {/* Performance Indicators */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="text-[18px] font-bold text-[#070f1b] mb-4">
          Performance Indicators
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Events Logged */}
          <div className="border border-[#eff1f8] rounded-[14px] p-4">
            <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
              Events Logged
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px] mt-1">
              Undelivered orders with events
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-[#eff1f8] overflow-hidden">
                <div
                  className="h-2 rounded-full"
                  style={{ width: kpis.eventsLoggedPct, background: "#01daae" }}
                />
              </div>
              <div className="text-[14px] text-[#070f1b]">
                {kpis.eventsLoggedPct}
              </div>
            </div>
          </div>

          {/* Missing Events */}
          <div className="border border-[#eff1f8] rounded-[14px] p-4">
            <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
              Missing Events
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px] mt-1">
              Requires immediate action
            </div>
            <div className="mt-3 text-[14px] font-medium text-[#f04949]">
              {kpis.missingEventsOrders} Orders
            </div>
          </div>

          {/* Chain of Custody */}
          <div className="border border-[#eff1f8] rounded-[14px] p-4 sm:col-span-2 lg:col-span-1">
            <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
              Chain of Custody
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px] mt-1">
              Delivery handling compliance
            </div>
            <div className="mt-3 text-[14px] font-medium text-[#0c9c42]">
              {kpis.chainOfCustody}
            </div>
          </div>
        </div>
      </div>

      {/* Active Routes Overview */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b] leading-[27px]">
              Active Routes Overview
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px]">
              Live status of all active delivery routes at this site
            </div>
          </div>
          <button
            type="button"
            className="h-10 rounded-[10px] px-4 text-[14px] font-medium text-white w-full sm:w-auto"
            style={{
              backgroundImage:
                "linear-gradient(101.421deg, #0882DF 5.82%, #00DAAE 109.66%)",
            }}
            onClick={() => navigate("/routes")}
          >
            View All
          </button>
        </div>

        {/* Mobile list */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {routes.map((r) => {
            const ui = getStatusUi(r.status);
            const progressPct = pct(r.packagesDone, r.packagesTotal);
            return (
              <div
                key={r.routeId}
                className="border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[14px] font-semibold text-[#070f1b]">
                      {r.routeId}
                    </div>
                    <div className="text-[13px] text-[#070f1b] leading-[20px]">
                      {r.driverName}
                    </div>
                    <div className="text-[11px] text-[#888889]">
                      {r.driverEmail}
                    </div>
                  </div>
                  <div
                    className="h-[28px] px-3 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: ui.bg, color: ui.text }}
                  >
                    {r.status}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between gap-3 text-[12px] text-[#888889]">
                    <span>
                      {r.packagesDone}/{r.packagesTotal} packages
                    </span>
                    <span>{r.deliveredPerHour}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-[#eff1f8] overflow-hidden">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${progressPct}%`,
                        background: ui.progress,
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/routes/${encodeURIComponent(r.routeId)}`)
                  }
                  className="mt-3 w-full flex items-center justify-center gap-2 text-[14px] text-[#0882df] border border-[#eff1f8] rounded-[10px] py-2"
                >
                  <Icon icon="mdi:eye-outline" className="text-[18px]" />
                  View Details
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden lg:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={routeColumns}
              data={routes}
              responsive
              className="modern-data-table"
              noDataComponent={
                <div className="text-center py-6 flex flex-col items-center justify-center">
                  <img
                    src={ICONS.information}
                    alt="info"
                    className="w-10 h-10 opacity-70 mb-3"
                  />
                  <p className="text-[#888889] text-[16px]">No routes found</p>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteManagerDashboard;
