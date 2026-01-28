import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";

type RouteStatus = "At Risk" | "Delayed" | "On Track" | "Completed";
type StatusFilter = "All" | RouteStatus;

const StatusFilterPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: StatusFilter;
  onSelect: (value: RouteStatus) => void;
}> = ({ open, onOpenChange, value, onSelect }) => {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) onOpenChange(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className={[
        "absolute right-0 mt-3 z-40 w-[180px]",
        "bg-white rounded-[16px] shadow-[0px_4px_24px_rgba(0,0,0,0.1)]",
        "p-5 flex flex-col gap-6",
        "text-[16px] text-[#070f1b]",
      ].join(" ")}
    >
      {(["At Risk", "Delayed", "On Track", "Completed"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => {
            // Allow toggling the active option off (back to "All") without adding extra UI rows
            if (value === opt) {
              onOpenChange(false);
              return;
            }
            onSelect(opt);
            onOpenChange(false);
          }}
          className="text-left w-full hover:text-[#0882df] transition-colors"
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

type DeliveryRouteRow = {
  routeId: string;
  driverName: string;
  driverEmail: string;
  packagesDone: number;
  packagesTotal: number;
  deliveredPerHour: string;
  status: RouteStatus;
  location?: string;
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

const SiteDeliveryDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("All");

  // NOTE: Replace with API data once backend endpoints are available.
  // Matches Figma node 784:6729.
  const kpis = React.useMemo(
    () => ({
      totalOrders: 128,
      delivered: 984,
      pending: 31,
      failed: 1,
    }),
    []
  );

  const statCards = React.useMemo(
    () => [
      {
        label: "Total Orders",
        value: kpis.totalOrders,
        icon: ICONS.cubeIcon,
        iconBgColor: "#f4f2ff",
      },
      {
        label: "Delivered",
        value: kpis.delivered,
        icon: ICONS.tickCircleIcon,
        iconBgColor: "#e5feef",
      },
      {
        label: "Pending",
        value: kpis.pending,
        icon: ICONS.clockIcon,
        iconBgColor: "#fff8e5",
        valueClassName: "text-[#ffa600]",
      },
      {
        label: "Failed",
        value: kpis.failed,
        icon: ICONS.information,
        iconBgColor: "#ffefef",
        valueClassName: "text-[#f04949]",
      },
    ],
    [kpis]
  );

  const routes = React.useMemo<DeliveryRouteRow[]>(
    () => [
      {
        routeId: "RT-101",
        driverName: "Michelle Martinez",
        driverEmail: "michelle@gmail.com",
        packagesDone: 58,
        packagesTotal: 95,
        deliveredPerHour: "3/ 5 per hr",
        status: "At Risk",
        location: "North Zone",
      },
      {
        routeId: "RT-102",
        driverName: "Lucia Romero",
        driverEmail: "lucia@gmail.com",
        packagesDone: 41,
        packagesTotal: 98,
        deliveredPerHour: "15 / 20 per hr",
        status: "Delayed",
        location: "Downtown",
      },
      {
        routeId: "RT-103",
        driverName: "Josh Jackson",
        driverEmail: "Josh47@gmail.com",
        packagesDone: 48,
        packagesTotal: 110,
        deliveredPerHour: "18 / 18 per hr",
        status: "On Track",
        location: "East Side",
      },
      {
        routeId: "RT-104",
        driverName: "Timothy Smith",
        driverEmail: "tim23@gmail.com",
        packagesDone: 110,
        packagesTotal: 110,
        deliveredPerHour: "14 / 14 per hr",
        status: "Completed",
        location: "West End",
      },
      {
        routeId: "RT-105",
        driverName: "Annette Black",
        driverEmail: "annetette@gmail.com",
        packagesDone: 140,
        packagesTotal: 140,
        deliveredPerHour: "20 / 20 per hr",
        status: "Completed",
        location: "South",
      },
      {
        routeId: "RT-106",
        driverName: "Robert Fox",
        driverEmail: "robert@gmail.com",
        packagesDone: 32,
        packagesTotal: 94,
        deliveredPerHour: "16 / 16 per hr",
        status: "On Track",
        location: "Uptown",
      },
      {
        routeId: "RT-107",
        driverName: "Jerome Bell",
        driverEmail: "jerome@gmail.com",
        packagesDone: 28,
        packagesTotal: 80,
        deliveredPerHour: "12 / 22 per hr",
        status: "Delayed",
        location: "Midtown",
      },
      // Extra rows so the table looks “filled” like the Figma list
      {
        routeId: "RT-108",
        driverName: "Emily Davis",
        driverEmail: "emily@gmail.com",
        packagesDone: 75,
        packagesTotal: 90,
        deliveredPerHour: "10 / 12 per hr",
        status: "On Track",
        location: "Airport",
      },
      {
        routeId: "RT-109",
        driverName: "Michael Brown",
        driverEmail: "michael@gmail.com",
        packagesDone: 12,
        packagesTotal: 60,
        deliveredPerHour: "2 / 10 per hr",
        status: "At Risk",
        location: "Industrial",
      },
      {
        routeId: "RT-110",
        driverName: "Lisa Johnson",
        driverEmail: "lisa@gmail.com",
        packagesDone: 60,
        packagesTotal: 60,
        deliveredPerHour: "8 / 8 per hr",
        status: "Completed",
        location: "City Center",
      },
    ],
    []
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredRoutes = React.useMemo(() => {
    const byStatus =
      statusFilter === "All"
        ? routes
        : routes.filter((r) => r.status === statusFilter);

    if (!normalizedSearch) return byStatus;

    return byStatus.filter((r) => {
      const hay = [r.routeId, r.driverName, r.driverEmail, r.location ?? ""]
        .join(" ")
        .toLowerCase();
      return hay.includes(normalizedSearch);
    });
  }, [routes, statusFilter, normalizedSearch]);

  const pageSize = 10;
  const [page, setPage] = React.useState(1);
  const totalRows = 50; // as shown in the Figma footer
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const pageStart = (page - 1) * pageSize + 1;
  const pageEnd = Math.min(page * pageSize, totalRows);

  // For now, paginate the local list (API will replace this).
  const pagedRoutes = React.useMemo(() => {
    const startIdx = (page - 1) * pageSize;
    const endIdx = startIdx + pageSize;
    return filteredRoutes.slice(startIdx, endIdx);
  }, [filteredRoutes, page]);

  const columns = React.useMemo(
    () => [
      {
        name: "Route",
        selector: (row: DeliveryRouteRow) => row.routeId,
        sortable: false,
        minWidth: "110px",
        cell: (row: DeliveryRouteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.routeId}</div>
        ),
      },
      {
        name: "Driver",
        selector: (row: DeliveryRouteRow) => row.driverName,
        sortable: false,
        minWidth: "220px",
        cell: (row: DeliveryRouteRow) => (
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
        selector: (row: DeliveryRouteRow) =>
          `${row.packagesDone}/${row.packagesTotal}`,
        sortable: false,
        minWidth: "200px",
        cell: (row: DeliveryRouteRow) => {
          const ui = getStatusUi(row.status);
          const progressPct = pct(row.packagesDone, row.packagesTotal);
          return (
            <div className="flex flex-col gap-1 w-full max-w-[200px]">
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
        selector: (row: DeliveryRouteRow) => row.deliveredPerHour,
        sortable: false,
        minWidth: "170px",
        cell: (row: DeliveryRouteRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.deliveredPerHour}
          </div>
        ),
      },
      {
        name: "Route Status",
        selector: (row: DeliveryRouteRow) => row.status,
        sortable: false,
        minWidth: "150px",
        cell: (row: DeliveryRouteRow) => {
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
        cell: (row: DeliveryRouteRow) => (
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
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px]">
          Overview
        </div>
        <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px]">
          Live overview of site performance and delivery compliance
        </div>
      </div>

      <StatsCardsGrid
        cards={statCards}
        columns={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
      />

      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b]">
              Routes (60)
            </div>
            <div className="text-[12px] text-[#888889]">
              Live status of all active delivery routes at this site
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:items-center w-full md:w-auto">
            <div className="relative w-full sm:flex-1 sm:min-w-[260px] sm:max-w-[420px]">
              <img
                src={ICONS.search}
                alt="search"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by route ID, driver name, or location..."
                className="w-full h-[44px] rounded-[10px] border border-[#eff1f8] pl-12 pr-4 text-[14px] outline-none focus:border-[#0882df]/40"
              />
            </div>

            <div className="relative w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center justify-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA]"
              >
                <img src={ICONS.filter} alt="filter" className="w-5 h-5" />
                <span>Filters</span>
              </button>

              <StatusFilterPopover
                open={filtersOpen}
                onOpenChange={setFiltersOpen}
                value={statusFilter}
                onSelect={(v) => setStatusFilter(v)}
              />
            </div>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {pagedRoutes.map((r) => {
            const ui = getStatusUi(r.status);
            const progressPct = pct(r.packagesDone, r.packagesTotal);
            return (
              <div
                key={r.routeId}
                className="border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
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
                    className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: ui.bg, color: ui.text }}
                  >
                    {r.status}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[12px] text-[#888889]">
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

                <div className="mt-3 flex items-center justify-between text-[12px] text-[#888889]">
                  <span>{r.location ?? "—"}</span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/routes/${encodeURIComponent(r.routeId)}`)
                    }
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

        {/* Desktop table */}
        <div className="mt-4 hidden lg:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={pagedRoutes}
              responsive
              className="modern-data-table"
              pagination={false}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-[12px] sm:text-[14px] text-[#070f1b] italic font-medium">
            Showing {pageStart}-{pageEnd} of {totalRows}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="w-10 h-8 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Previous page"
            >
              <Icon
                icon="mdi:chevron-left"
                className="text-[20px] text-[#070f1b]"
              />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="w-10 h-8 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Next page"
            >
              <Icon
                icon="mdi:chevron-right"
                className="text-[20px] text-[#070f1b]"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteDeliveryDashboard;
