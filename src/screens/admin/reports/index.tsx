import React from "react";
import { Icon } from "@iconify/react";
import { ICONS } from "@/contants/icons";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

type RoutePerf = {
  route: string;
  expected: number;
  actual: number;
  atRisk: number;
};
type TrendPoint = { day: string; delivered: number; undelivered: number };

const Reports: React.FC = () => {
  const compliance = React.useMemo(
    () => ({
      pct: 75,
      completed: 1847,
      missing: 127,
      pending: 89,
    }),
    []
  );

  const complianceSegments = React.useMemo(
    () => [
      { name: "Completed", value: compliance.completed, color: "#01daae" },
      { name: "Missing Events", value: compliance.missing, color: "#ffa600" },
      { name: "Pending", value: compliance.pending, color: "#f04949" },
    ],
    [compliance]
  );

  // Daily Performance Trend and Route Performance Comparison are fetched from TWO
  // separate endpoints so the lighter trend chart renders immediately and never waits
  // on the heavier route-performance aggregation. The trend buckets orders over the
  // delivery-target date window (default: last 7 days); "delivered" counts orders
  // carrying a PODcompletion / DeliveryDeparture / DeliveryArrival timestamp. Route
  // performance groups today's orders by driver (one route per driver) and compares each
  // route's expected pace (orders that should be done by now on the 7 AM..9 PM shift clock)
  // vs actual pace (orders delivered so far) — the same shift basis as the routes list.
  const { handle_get_reports_trend_req, handle_get_route_performance_req } =
    HandleApiRequest();
  const [trend, setTrend] = React.useState<TrendPoint[]>([]);
  const [routePerformance, setRoutePerformance] = React.useState<RoutePerf[]>([]);
  const [trendLoading, setTrendLoading] = React.useState(true);
  const [routeLoading, setRouteLoading] = React.useState(true);
  const [routeView, setRouteView] = React.useState<"chart" | "list">("chart");

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        setTrendLoading(true);
        const res = await handle_get_reports_trend_req({});
        if (active && res.success) {
          setTrend(
            (res.body?.trend || []).map((p: any) => ({
              day: p.day,
              delivered: p.delivered || 0,
              undelivered: p.undelivered || 0,
            }))
          );
        }
      } catch (err) {
        console.error("Error loading daily performance trend:", err);
      } finally {
        if (active) setTrendLoading(false);
      }
    })();
    (async () => {
      try {
        setRouteLoading(true);
        const res = await handle_get_route_performance_req({});
        if (active && res.success) {
          setRoutePerformance(
            (res.body?.routePerformance || []).map((r: any) => ({
              route: r.route || "-",
              expected: r.expected || 0,
              actual: r.actual || 0,
              atRisk: r.atRisk || 0,
            }))
          );
        }
      } catch (err) {
        console.error("Error loading route performance:", err);
      } finally {
        if (active) setRouteLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Export the dynamic report data (Route Performance + Daily Performance Trend) as a
  // single CSV with two labelled sections.
  const handleExport = () => {
    if (!routePerformance.length && !trend.length) return;

    const escape = (val: any) => {
      const str = val === null || val === undefined ? "" : String(val);
      if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
      return str;
    };
    const line = (cells: any[]) => cells.map(escape).join(",");

    const sections: string[] = [];

    if (routePerformance.length) {
      sections.push(
        [
          "Route Performance Comparison",
          line(["Route", "Expected Pace", "Actual Pace", "At Risk"]),
          ...routePerformance.map((r) =>
            line([r.route, r.expected, r.actual, r.atRisk])
          ),
        ].join("\n")
      );
    }

    if (trend.length) {
      sections.push(
        [
          "Daily Performance Trend",
          line(["Day", "Delivered", "Undelivered"]),
          ...trend.map((p) => line([p.day, p.delivered, p.undelivered])),
        ].join("\n")
      );
    }

    const csv = sections.join("\n\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `reports-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Cap the Y axis to a sensible round number above the largest data point so the
  // dynamic data fills the chart nicely (instead of a fixed 0–100 domain).
  const trendMax = React.useMemo(() => {
    const peak = trend.reduce(
      (m, p) => Math.max(m, p.delivered, p.undelivered),
      0
    );
    if (peak <= 0) return 100;
    const step = peak <= 100 ? 25 : 100;
    return Math.ceil(peak / step) * step;
  }, [trend]);

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="text-[20px] font-bold text-[#070f1b]">
            Reports Overfolio
          </div>
          <div className="text-[14px] text-[#888889]">
            System-generated delivery and performance reports
          </div>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={
            trendLoading ||
            routeLoading ||
            (!routePerformance.length && !trend.length)
          }
          className="h-10 rounded-[10px] px-4 bg-[#f8f8fa] border border-black/5 flex items-center justify-center gap-2 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <img src={ICONS.export} alt="export" className="w-[18px] h-[18px]" />
          <span className="text-[13px] font-medium text-[#888889]">Export</span>
        </button>
      </div>

      {/* Top row */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4">
        {/* Daily Performance Trend (replaces Route Performance Comparison) */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
          <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b]">
            Daily Performance Trend
          </div>

          <div className="mt-4 h-[300px] sm:h-[360px]">
            {trendLoading ? (
              <div className="h-full flex items-center justify-center">
                <Sentry color="#2b5aac" size={36} speed={1} animating={true} />
              </div>
            ) : trend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[14px] text-[#888889]">
                No delivery data for this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ left: -30 }}>
                  <defs>
                    <linearGradient id="deliveredFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#01daae" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#01daae" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="undeliveredFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f04949" stopOpacity={0.16} />
                      <stop offset="100%" stopColor="#f04949" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="#eff1f8" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#888889" }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#888889" }}
                    domain={[0, trendMax]}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "0",
                      borderRadius: "10px",
                      boxShadow: "0px 0px 14px rgba(20,34,66,0.18)",
                      fontSize: "12px",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="delivered"
                    name="Delivered"
                    stroke="#01daae"
                    fill="url(#deliveredFill)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="undelivered"
                    name="Undelivered"
                    stroke="#f04949"
                    fill="url(#undeliveredFill)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-3 flex items-center justify-center gap-6 text-[12px] text-[#070f1b]">
            <div className="flex items-center gap-2">
              <span className="w-[10px] h-[10px] rounded-full bg-[#01daae]" />
              Delivered
            </div>
            <div className="flex items-center gap-2">
              <span className="w-[10px] h-[10px] rounded-full bg-[#f04949]" />
              Undelivered
            </div>
          </div>
        </div>

        {/* Compliance card */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
          <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b]">
            Event Completion Status
          </div>

          <div className="mt-4 flex items-center justify-center">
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
            {[
              {
                label: "Completed",
                value: compliance.completed.toLocaleString(),
                color: "#01daae",
              },
              {
                label: "Missing Events",
                value: compliance.missing.toLocaleString(),
                color: "#ffa601",
              },
              {
                label: "Pending",
                value: compliance.pending.toLocaleString(),
                color: "#f04949",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between px-3 py-2"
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

      {/* Route Performance Comparison (full width, below) */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b]">
            Route Performance Comparison
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#070f1b]">
            <div className="flex items-center gap-2">
              <span className="w-[10px] h-[10px] rounded-full bg-[#0882df]" />
              Expected Pace
            </div>
            <div className="flex items-center gap-2">
              <span className="w-[10px] h-[10px] rounded-full bg-[#01daae]" />
              Actual Pace
            </div>
            <div className="flex items-center gap-2">
              <span className="w-[10px] h-[10px] rounded-full bg-[#ffa600]" />
              At Risk
            </div>

            {/* Chart / List view toggle */}
            <div className="flex items-center rounded-[8px] border border-[#eff1f8] overflow-hidden">
              <button
                type="button"
                onClick={() => setRouteView("chart")}
                className={`flex items-center gap-1 px-3 h-8 text-[12px] ${
                  routeView === "chart"
                    ? "bg-[#0882df] text-white"
                    : "bg-white text-[#888889]"
                }`}
              >
                <Icon icon="mdi:chart-bar" className="text-[16px]" />
                Chart
              </button>
              <button
                type="button"
                onClick={() => setRouteView("list")}
                className={`flex items-center gap-1 px-3 h-8 text-[12px] ${
                  routeView === "list"
                    ? "bg-[#0882df] text-white"
                    : "bg-white text-[#888889]"
                }`}
              >
                <Icon icon="mdi:format-list-bulleted" className="text-[16px]" />
                List
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 h-[300px] sm:h-[360px]">
          {routeLoading ? (
            <div className="h-full flex items-center justify-center">
              <Sentry color="#2b5aac" size={36} speed={1} animating={true} />
            </div>
          ) : routePerformance.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[14px] text-[#888889]">
              No route data available
            </div>
          ) : routeView === "list" ? (
            <div className="h-full overflow-y-auto rounded-[10px] border border-[#eff1f8]">
              <table className="w-full text-[13px]">
                <thead className="sticky top-0 bg-[#f8f8fa] text-[#888889]">
                  <tr>
                    <th className="text-left font-medium px-4 py-2.5">Route</th>
                    <th className="text-right font-medium px-4 py-2.5">
                      Expected
                    </th>
                    <th className="text-right font-medium px-4 py-2.5">
                      Actual
                    </th>
                    <th className="text-right font-medium px-4 py-2.5">At Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {routePerformance.map((r, i) => (
                    <tr key={i} className="border-t border-[#eff1f8]">
                      <td className="px-4 py-2.5 text-[#070f1b]">{r.route}</td>
                      <td className="px-4 py-2.5 text-right text-[#0882df]">
                        {r.expected}
                      </td>
                      <td className="px-4 py-2.5 text-right text-[#01daae]">
                        {r.actual}
                      </td>
                      <td className="px-4 py-2.5 text-right text-[#ffa600]">
                        {r.atRisk}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={routePerformance}
                barCategoryGap={22}
                margin={{ top: 6, right: 8, left: 4, bottom: 8 }}
              >
                <defs>
                  {/* Figma-style vertical gradient bar for the expected pace */}
                  <linearGradient id="routePerfBar" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#01daae" />
                    <stop offset="100%" stopColor="#0882df" />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#eff1f8"
                  vertical={false}
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="route"
                  tick={{ fontSize: 10, fill: "#888889" }}
                  interval={0}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  angle={-35}
                  textAnchor="end"
                  height={84}
                  tickFormatter={(v: string) =>
                    v && v.length > 14 ? `${v.slice(0, 13)}…` : v
                  }
                />
                <YAxis
                  width={42}
                  tick={{ fontSize: 11, fill: "#888889" }}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#fff",
                    border: "0",
                    borderRadius: "10px",
                    boxShadow: "0px 0px 14px rgba(20,34,66,0.18)",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="expected"
                  name="Expected Pace"
                  fill="url(#routePerfBar)"
                  radius={[6, 6, 0, 0]}
                  barSize={16}
                />
                <Bar
                  dataKey="actual"
                  name="Actual Pace"
                  fill="#01daae"
                  radius={[6, 6, 0, 0]}
                  barSize={16}
                />
                <Bar
                  dataKey="atRisk"
                  name="At Risk"
                  fill="#ffa600"
                  radius={[6, 6, 0, 0]}
                  barSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
