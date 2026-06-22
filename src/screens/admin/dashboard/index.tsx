import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import Stats, { type DashboardStats } from "./Stats";
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ICONS } from "@/contants/icons";
import { useNavigate } from "react-router-dom";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";

type AreaPerformance = {
  code: string;
  name: string;
  completed: number;
  onTrack: number;
  atRisk: number;
};

type RouteRow = {
  driverId: string;
  driverName: string;
  driverEmail: string;
  packagesText: string;
  progressPct: number;
  progressColor: string;
  deliveredPerHour: string;
  location: string;
  targetCompletion: string;
  actualCompletion: string;
  status: { label: string; bg: string; text: string };
};

const routeStatusMeta = (s: string): { label: string; bg: string; text: string } => {
  switch (s) {
    case "At Risk":
      return { label: "At Risk", bg: "#fff8ed", text: "#ffa600" };
    case "Delayed":
      return { label: "Delayed", bg: "#fef0f0", text: "#f04949" };
    case "On Track":
      return { label: "On Track", bg: "#eff1f8", text: "#462dba" };
    case "Completed":
      return { label: "Completed", bg: "#ebfdfb", text: "#01daae" };
    default:
      return { label: s || "-", bg: "#f8f8fa", text: "#888889" };
  }
};

// completion times are true UTC instants; render them in the admin's timezone
// (IANA string sent by the backend), NOT the browser's local zone.
const formatTime = (iso?: string | null, tz?: string): string => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    ...(tz ? { timeZone: tz } : {}),
  });
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { handle_get_dashboard_routes_req } = HandleApiRequest();
  const [routes, setRoutes] = React.useState<RouteRow[]>([]);
  const [routesLoading, setRoutesLoading] = React.useState(true);
  const [chartData, setChartData] = React.useState<AreaPerformance[]>([]);
  const [stats, setStats] = React.useState<DashboardStats>({
    onTimePerformance: 0,
    grossProfit: 0,
    atRiskDeliveries: 0,
  });
  const [pendingDdsPickups, setPendingDdsPickups] = React.useState(0);
  const [atRiskOrders, setAtRiskOrders] = React.useState(0);
  const [behindPaceRoutes, setBehindPaceRoutes] = React.useState(0);

  // Single dashboard call: returns both the at-risk routes and the overview stats
  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setRoutesLoading(true);
        const res = await handle_get_dashboard_routes_req({});
        if (cancelled) return;
        if (res.body?.stats) {
          setStats({
            onTimePerformance: res.body.stats.onTimePerformance || 0,
            grossProfit: res.body.stats.grossProfit || 0,
            atRiskDeliveries: res.body.stats.atRiskDeliveries || 0,
          });
        }
        setPendingDdsPickups(res.body?.pendingDdsPickups || 0);
        setAtRiskOrders(res.body?.atRiskOrders || 0);
        setBehindPaceRoutes(res.body?.behindPaceRoutes || 0);
        if (Array.isArray(res.body?.areaPerformance)) {
          setChartData(
            res.body.areaPerformance.map((a: any) => ({
              code: a.code || a.name || "N/A",
              name: a.name || "Unknown",
              completed: a.completed || 0,
              onTrack: a.onTrack || 0,
              atRisk: a.atRisk || 0,
            }))
          );
        }
        if (res.success && Array.isArray(res.body?.routes)) {
          const adminTz: string | undefined = res.body?.timeZone;
          const mapped = res.body.routes.map((r: any) => ({
            driverId: r.driverId,
            driverName: r.driverName || "Unknown",
            driverEmail: r.driverEmail || "-",
            packagesText: r.packagesText,
            progressPct: r.progressPct,
            progressColor: r.progressColor,
            deliveredPerHour: r.deliveredPerHour,
            location: r.location,
            targetCompletion: formatTime(r.targetCompletion, adminTz),
            actualCompletion: formatTime(r.actualCompletion, adminTz),
            status: routeStatusMeta(r.status),
          })) as RouteRow[];
          setRoutes(mapped);
        } else {
          setRoutes([]);
        }
      } catch (err) {
        if (!cancelled) setRoutes([]);
      } finally {
        if (!cancelled) setRoutesLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const compliance = React.useMemo(
    () => ({
      pct: 80,
      completed: 1847,
      missing: 127,
      pending: 89,
    }),
    []
  );

  const complianceSegments = React.useMemo(
    () => [
      { name: "Completed", value: compliance.completed, color: "#01daae" },

      { name: "Pending", value: compliance.pending, color: "#f04949" },
    ],
    [compliance]
  );

  const columns = React.useMemo(
    () => [
      {
        name: "Driver",
        selector: (row: RouteRow) => row.driverName,
        sortable: false,
        minWidth: "190px",
        cell: (row: RouteRow) => (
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
        selector: (row: RouteRow) => row.packagesText,
        sortable: false,
        minWidth: "170px",
        cell: (row: RouteRow) => (
          <div className="flex flex-col gap-1 w-full max-w-[170px]">
            <div className="text-[13px] text-[#070f1b]">{row.packagesText}</div>
            <div className="h-2 rounded-full bg-[#eff1f8] overflow-hidden w-full">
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
        minWidth: "140px",
        cell: (row: RouteRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.deliveredPerHour}
          </div>
        ),
      },
      {
        name: "Location",
        selector: (row: RouteRow) => row.location,
        sortable: false,
        minWidth: "160px",
        cell: (row: RouteRow) => (
          <div className="flex items-center gap-1 text-[12px] text-[#888889]">
            <Icon icon="mdi:map-marker-outline" className="text-[16px]" />
            {row.location}
          </div>
        ),
      },
      {
        name: (
          <div className="leading-[18px]">
            Target
            <br />
            Completion
          </div>
        ),
        selector: (row: RouteRow) => row.targetCompletion,
        sortable: false,
        minWidth: "130px",
        cell: (row: RouteRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.targetCompletion}
          </div>
        ),
      },
      {
        name: (
          <div className="leading-[18px]">
            Actual
            <br />
            Completion
          </div>
        ),
        selector: (row: RouteRow) => row.actualCompletion,
        sortable: false,
        minWidth: "130px",
        cell: (row: RouteRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.actualCompletion}
          </div>
        ),
      },
      {
        name: "Status",
        selector: (row: RouteRow) => row.status.label,
        sortable: false,
        minWidth: "130px",
        cell: (row: RouteRow) => (
          <div
            className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] w-fit"
            style={{ background: row.status.bg, color: row.status.text }}
          >
            {row.status.label}
          </div>
        ),
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "140px",
        cell: (row: RouteRow) => (
          <button
            type="button"
            onClick={() => navigate(`/admin/routes/details/${row.driverId}`)}
            className="flex items-center gap-1 text-[13px] text-[#0882df]"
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
            onClick={() => navigate("/admin/routes")}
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
            onClick={() => navigate("/admin/routes?status=At Risk")}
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
            onClick={() => navigate("/admin/routes?status=At Risk")}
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
            Track real-time metrics and stay ahead of delivery delays.
          </div>
        </div>
      </div>

      {/* Overview stats */}
      <Stats stats={stats} loading={routesLoading} />

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-[#eff1f8] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <div className="text-[18px] font-bold text-[#070f1b]">
              Area Performance Tracker
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#070f1b]">
              <div className="flex items-center gap-2">
                <span className="w-[10px] h-[10px] rounded-full bg-[#01daae]" />
                Completed
              </div>
              <div className="flex items-center gap-2">
                <span className="w-[10px] h-[10px] rounded-full bg-[#462dba]" />
                On Track
              </div>
              <div className="flex items-center gap-2">
                <span className="w-[10px] h-[10px] rounded-full bg-[#ffa600]" />
                At Risk
              </div>
            </div>
          </div>

          <div className="h-[280px] sm:h-[320px]">
            {routesLoading ? (
              <div className="h-full flex items-center justify-center">
                <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[14px] text-[#888889]">
                No area performance data for today
              </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart
                data={chartData}
                barCategoryGap={14}
                style={{
                  left: -40,
                }}
              >
                <CartesianGrid stroke="#eff1f8" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fontSize: 12, fill: "#888889" }}
                  interval={0}
                  angle={0}
                  textAnchor="middle"
                  height={40}
                />
                <YAxis tick={{ fontSize: 12, fill: "#888889" }} allowDecimals={false} />
                <Tooltip
                  /* x-axis shows the state symbol (FL); tooltip shows the full name */
                  labelFormatter={(code) => {
                    const row = chartData.find((d) => d.code === code);
                    return row ? row.name : code;
                  }}
                  contentStyle={{
                    background: "#fff",
                    border: "0",
                    borderRadius: "10px",
                    boxShadow: "0px 0px 14px rgba(20,34,66,0.18)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="completed" name="Completed" fill="#01daae" radius={[4, 4, 0, 0]} />
                <Bar dataKey="onTrack" name="On Track" fill="#462dba" radius={[4, 4, 0, 0]} />
                <Bar dataKey="atRisk" name="At Risk" fill="#ffa600" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#eff1f8] rounded-2xl p-4 sm:p-5">
          <div className="text-[18px] font-bold text-[#070f1b] mb-4">
            Event Compliance
          </div>
          <div className="flex items-center justify-center">
            <div className="relative w-[180px] h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={complianceSegments}
                    dataKey="value"
                    innerRadius={62}
                    outerRadius={86}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    paddingAngle={2}
                  >
                    {complianceSegments.map((seg) => (
                      <Cell key={seg.name} fill={seg.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-[32px] font-bold text-[#070f1b] leading-[32px]">
                  {compliance.pct}%
                </div>
                <div className="text-[14px] text-[#888889]">Compliance</div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center justify-between bg-[#F8F8FA] rounded-md p-3">
              <div className="text-sm text-black">Total Undelivered Orders</div>
              <div className="text-sm text-blue-500">10</div>
            </div>
            {[
              {
                label: "Orders With Events",
                value: compliance.completed.toLocaleString(),
                color: "#01daae",
              },
              {
                label: "Orders Missing Events",
                value: compliance.pending.toLocaleString(),
                color: "#f04949",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between px-2 py-1"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-[10px] h-[10px] rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="text-[12px] text-[#070f1b]">
                    {row.label}
                  </span>
                </div>
                <div className="text-[14px] font-bold text-[#070f1b]">
                  {row.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* At-Risk Route List */}
      <div className="bg-white border border-[#eff1f8] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b] leading-[27px]">
              At-Risk Route List
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px]">
              Monitoring delivery routes currently behind or trending
              off-schedule.
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/routes")}
            className="h-10 rounded-[10px] px-4 text-[14px] font-medium text-white w-full sm:w-auto"
            style={{
              backgroundImage:
                "linear-gradient(101.421deg, #0882DF 5.82%, #00DAAE 109.66%)",
            }}
          >
            View All
          </button>
        </div>

        {/* Mobile/tablet card list */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {routesLoading && (
            <div className="py-8 flex items-center justify-center">
              <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
            </div>
          )}
          {!routesLoading && routes.map((r) => (
            <div
              key={r.driverId}
              className="border border-[#eff1f8] rounded-[14px] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[#070f1b]">
                    {r.driverName}
                  </div>
                  <div className="text-[11px] text-[#888889]">
                    {r.driverEmail}
                  </div>
                </div>
                <div
                  className="h-[28px] px-3 rounded-full flex items-center justify-center text-[12px] shrink-0"
                  style={{ background: r.status.bg, color: r.status.text }}
                >
                  {r.status.label}
                </div>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between gap-3 text-[12px] text-[#888889]">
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

              <div className="mt-3 flex flex-col gap-2 text-[12px] text-[#888889]">
                <div className="flex items-center gap-1">
                  <Icon icon="mdi:map-marker-outline" className="text-[16px]" />
                  {r.location}
                </div>
                <div className="flex items-center justify-between">
                  <span>Target: {r.targetCompletion}</span>
                  <span>Actual: {r.actualCompletion}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/admin/routes/details/${r.driverId}`)}
                className="mt-3 w-full flex items-center justify-center gap-2 text-[14px] text-[#0882df] border border-[#eff1f8] rounded-[10px] py-2"
              >
                <Icon icon="mdi:eye-outline" className="text-[18px]" />
                View Details
              </button>
            </div>
          ))}
          {!routesLoading && routes.length === 0 && (
            <div className="text-center text-[14px] text-[#888889] py-6">
              No at-risk routes found
            </div>
          )}
        </div>

        {/* Desktop table (DataTable) */}
        <div className="mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden lg:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={routes}
              responsive
              progressPending={routesLoading}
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
      </div>
    </div>
  );
};

export default Dashboard;
