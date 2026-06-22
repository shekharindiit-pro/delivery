import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import { DateFilter, SortByPopover } from "@/components/ui/filters-popover";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";

type RouteStatus = "At Risk" | "Delayed" | "On Track" | "Completed";

type ActiveRouteRow = {
  routeId: string;
  driverId: string;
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
  const [customDate, setCustomDate] = React.useState("");
  const [timeRangeOpen, setTimeRangeOpen] = React.useState(false);

  const {
    handle_get_site_manager_kpis_req,
    handle_get_area_manager_driver_routes_req,
  } = HandleApiRequest();
  const [loading, setLoading] = React.useState(true);
  const [routes, setRoutes] = React.useState<ActiveRouteRow[]>([]);
  const [pendingDdsPickups, setPendingDdsPickups] = React.useState(0);
  const [atRiskOrders, setAtRiskOrders] = React.useState(0);
  const [behindPaceRoutes, setBehindPaceRoutes] = React.useState(0);
  const [dynamicKpis, setDynamicKpis] = React.useState({
    onTimeDeliveryPct: "0%",
    grossProfit: "$0",
    atRiskRoutes: 0,
  });

  // Branding Score / Events Logged / Chain of Custody are not derived from order data,
  // so they stay static for now.
  const STATIC_KPIS = {
    brandingScore: "88%",
    eventsLoggedPct: "89.2%",
    chainOfCustody: "Completed",
  };
  const kpis = { ...dynamicKpis, ...STATIC_KPIS };

  // Live KPIs + active routes scoped to this site manager's assigned site(s).
  React.useEffect(() => {
    let cancelled = false;
    const df = {
      type: timeRange,
      ...(timeRange === "Custom" && customDate
        ? { customFromDate: customDate, customToDate: customDate }
        : {}),
    };
    const load = async () => {
      try {
        setLoading(true);
        const [kpiRes, routesRes] = await Promise.all([
          handle_get_site_manager_kpis_req({ dateFilter: df }),
          handle_get_area_manager_driver_routes_req({
            dateFilter: df,
            page: 1,
            perPage: 100,
          }),
        ]);
        if (cancelled) return;
        if (kpiRes.success && kpiRes.body) {
          setDynamicKpis({
            onTimeDeliveryPct: kpiRes.body.onTimeDeliveryPct || "0%",
            grossProfit: kpiRes.body.grossProfit || "$0",
            atRiskRoutes: kpiRes.body.atRiskRoutes || 0,
          });
          setPendingDdsPickups(kpiRes.body.pendingDdsPickups || 0);
          setAtRiskOrders(kpiRes.body.atRiskOrders || 0);
          setBehindPaceRoutes(kpiRes.body.behindPaceRoutes || 0);
        }
        const apiRoutes = routesRes.success ? routesRes.body?.routes || [] : [];
        setRoutes(
          apiRoutes.map((r: any) => {
            const [done = "0", total = "0"] = String(r.packagesText || "")
              .replace(" packages", "")
              .split("/");
            return {
              routeId: r.driverNo ? `#${r.driverNo}` : String(r.driverId).slice(-6),
              driverId: String(r.driverId),
              driverName: r.driverName || "Unknown",
              driverEmail: r.driverEmail || "-",
              packagesDone: Number(done) || 0,
              packagesTotal: Number(total) || 0,
              deliveredPerHour: r.deliveredPerHour || "-",
              status: (r.status as RouteStatus) || "On Track",
            };
          })
        );
      } catch {
        if (!cancelled) setRoutes([]);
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
            onClick={() => navigate(`/routes/details/${row.driverId}`)}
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

      {/* KPI cards */}
      <StatsCardsGrid
        loading={loading}
        cards={[
          {
            label: "Overall Performance Score",
            value: kpis.onTimeDeliveryPct,
            icon: ICONS.statusUp,
            iconAlt: "performance",
            iconBgColor: "#e5feef",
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
        columns={{ mobile: 1, tablet: 2, desktop: 3, xl: 3 }}
      />

      {/* Performance Indicators */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="text-[18px] font-bold text-[#070f1b] mb-4">
          Performance Indicators
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "On-Time Delivery",
              subtitle: "Orders delivered on time",
              pct: kpis.onTimeDeliveryPct,
            },
            {
              title: "Events Logged",
              subtitle: "Undelivered orders with events",
              pct: kpis.eventsLoggedPct,
            },
            {
              title: "Chain of Custody",
              subtitle: "Delivery handling compliance",
              status: kpis.chainOfCustody,
            },
            {
              title: "Branding Score",
              subtitle: "Courier branding compliance",
              pct: kpis.brandingScore,
            },
          ].map((card) => (
            <div
              key={card.title}
              className="border border-[#eff1f8] rounded-[14px] p-4 sm:p-5"
            >
              <div className="text-[16px] font-bold text-[#070f1b] leading-[24px]">
                {card.title}
              </div>
              <div className="text-[12px] text-[#888889] leading-[18px] mt-1">
                {card.subtitle}
              </div>

              {card.status ? (
                <div className="mt-4 text-[16px] font-semibold text-[#0c9c42]">
                  {card.status}
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-[#eff1f8] overflow-hidden">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: card.pct,
                        background:
                          "linear-gradient(90deg, #0882df 0%, #00daae 100%)",
                      }}
                    />
                  </div>
                  <div className="text-[14px] font-semibold text-[#070f1b] whitespace-nowrap">
                    {card.pct}
                  </div>
                </div>
              )}
            </div>
          ))}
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
              progressPending={loading}
              progressComponent={
                <div className="py-10 flex items-center justify-center">
                  <Sentry color="#2b5aac" size={30} speed={1} animating={true} />
                </div>
              }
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
