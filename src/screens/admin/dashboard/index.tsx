import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import Stats from "./Stats";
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
import { DateFilter, SortByPopover } from "@/components/ui/filters-popover";

type RouteRow = {
  route: string;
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

const Dashboard: React.FC = () => {
  const chartData = [
    { name: "Philadelphia", expected: 18, actual: 12, atRisk: 6 },
    { name: "Miami", expected: 6, actual: 3, atRisk: 2 },
    { name: "Charlotte", expected: 8, actual: 4, atRisk: 3 },
    { name: "Raleigh", expected: 10, actual: 8, atRisk: 2 },
    { name: "Nashville", expected: 12, actual: 6, atRisk: 1 },
    { name: "Harrisburg", expected: 9, actual: 2, atRisk: 1 },
    { name: "Orlando", expected: 7, actual: 10, atRisk: 2 },
    { name: "Louisville", expected: 6, actual: 7, atRisk: 2 },
    { name: "Chicago", expected: 11, actual: 8, atRisk: 1 },
    { name: "Delaware", expected: 10, actual: 9, atRisk: 1 },
    { name: "Cleveland", expected: 7, actual: 8, atRisk: 1 },
  ];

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

  const routes: RouteRow[] = [
    {
      route: "RT-101",
      driverName: "Michelle Martinez",
      driverEmail: "michelle@gmail.com",
      packagesText: "58/95 packages",
      progressPct: 61,
      progressColor: "#ffa600",
      deliveredPerHour: "3/ 5 per hr",
      location: "Downtown District",
      targetCompletion: "6:30 PM",
      actualCompletion: "5:52 PM",
      status: { label: "At Risk", bg: "#fff8ed", text: "#ffa600" },
    },
    {
      route: "RT-102",
      driverName: "Lucia Romero",
      driverEmail: "lucia@gmail.com",
      packagesText: "41/98 packages",
      progressPct: 42,
      progressColor: "#f04949",
      deliveredPerHour: "22 / 20 per hr",
      location: "Westside Area",
      targetCompletion: "4:50 PM",
      actualCompletion: "5:10 PM",
      status: { label: "Delayed", bg: "#fef0f0", text: "#f04949" },
    },
    {
      route: "RT-103",
      driverName: "Josh Jackson",
      driverEmail: "Josh47@gmail.com",
      packagesText: "48/110 packages",
      progressPct: 44,
      progressColor: "#462dba",
      deliveredPerHour: "18 / 18 per hr",
      location: "Northside Plaza",
      targetCompletion: "7:00 PM",
      actualCompletion: "6:55 PM",
      status: { label: "On Track", bg: "#eff1f8", text: "#462dba" },
    },
    {
      route: "RT-104",
      driverName: "Timothy Smith",
      driverEmail: "tim23@gmail.com",
      packagesText: "110/110 packages",
      progressPct: 100,
      progressColor: "#01daae",
      deliveredPerHour: "14 / 14 per hr",
      location: "Returning to Hub",
      targetCompletion: "3:00 PM",
      actualCompletion: "2:50 PM",
      status: { label: "Completed", bg: "#ebfdfb", text: "#01daae" },
    },
  ];

  const columns = React.useMemo(
    () => [
      {
        name: "Route",
        selector: (row: RouteRow) => row.route,
        sortable: false,
        width: "90px",
        cell: (row: RouteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.route}</div>
        ),
      },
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
        cell: () => (
          <button className="flex items-center gap-1 text-[13px] text-[#0882df]">
            <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
            View Details
          </button>
        ),
      },
    ],
    []
  );

  const [timeRange, setTimeRange] = React.useState<DateFilter>("Today");
  const [timeRangeOpen, setTimeRangeOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-6">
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
            Track real-time metrics and stay ahead of delivery delays.
          </div>
        </div>
        <div className="relative w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setTimeRangeOpen((v) => !v)}
            className="bg-[#f8f8fa] border border-[rgba(0,0,0,0.01)] rounded-[10px] px-2 py-2 text-[13px] font-medium text-[#070f1b] flex items-center gap-2 w-full sm:w-[120px] justify-between"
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

      {/* Overview stats */}
      <Stats />

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-[#eff1f8] rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <div className="text-[18px] font-bold text-[#070f1b]">
              Area Performance Tracker
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#070f1b]">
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
            </div>
          </div>

          <div className="h-[280px] sm:h-[320px]">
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
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#888889" }}
                  interval="preserveStartEnd"
                  tickFormatter={(v) =>
                    typeof v === "string" ? v.slice(0, 8) : String(v)
                  }
                  angle={-35}
                  textAnchor="end"
                  height={70}
                />
                <YAxis tick={{ fontSize: 12, fill: "#888889" }} />
                <Tooltip
                  contentStyle={{
                    background: "#fff",
                    border: "0",
                    borderRadius: "10px",
                    boxShadow: "0px 0px 14px rgba(20,34,66,0.18)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="expected" fill="#0882df" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" fill="#01daae" radius={[4, 4, 0, 0]} />
                <Bar dataKey="atRisk" fill="#ffa600" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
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
          {routes.map((r) => (
            <div
              key={r.route}
              className="border border-[#eff1f8] rounded-[14px] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[#070f1b]">
                    {r.route}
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

              <button className="mt-3 w-full flex items-center justify-center gap-2 text-[14px] text-[#0882df] border border-[#eff1f8] rounded-[10px] py-2">
                <Icon icon="mdi:eye-outline" className="text-[18px]" />
                View Details
              </button>
            </div>
          ))}
        </div>

        {/* Desktop table (DataTable) */}
        <div className="mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden lg:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={routes}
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

export default Dashboard;
