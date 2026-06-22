import React, { useState, useRef, useMemo, useEffect } from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { SortByPopover, DateFilter } from "@/components/ui/filters-popover";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import { useNavigate, useSearchParams } from "react-router-dom";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";

interface SitePerformance {
  siteName: string;
  state?: string;
  totalOrders: number;
  totalRoutes: number;
  delivered: number;
  pending: number;
  score: number;
  profit: string;
}

interface SitesStats {
  totalSites: number;
  totalRoutes: number;
  totalOrders: number;
  overallScore: number;
  grossProfit: string;
}

const VpopsAdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dateFilter, setDateFilter] = useState<DateFilter>(
    () => (searchParams.get("date") as DateFilter) || "Today"
  );
  const [customDate, setCustomDate] = useState<string>(
    () => searchParams.get("customDate") || ""
  );
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterButtonRef = useRef<HTMLDivElement>(null);

  // Persist the date filter in the URL so it survives navigation (back button from a
  // site's details returns to the dashboard with the same filter applied).
  useEffect(() => {
    const params: Record<string, string> = {};
    if (dateFilter !== "Today") params.date = dateFilter;
    if (dateFilter === "Custom" && customDate) params.customDate = customDate;
    setSearchParams(params, { replace: true });
  }, [dateFilter, customDate, setSearchParams]);

  const { handle_get_sites_performance_req } = HandleApiRequest();
  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState<SitePerformance[]>([]);
  const [stats, setStats] = useState<SitesStats>({
    totalSites: 0,
    totalRoutes: 0,
    totalOrders: 0,
    overallScore: 0,
    grossProfit: "$0",
  });
  const [pendingDdsPickups, setPendingDdsPickups] = useState(0);
  const [atRiskOrders, setAtRiskOrders] = useState(0);
  const [behindPaceRoutes, setBehindPaceRoutes] = useState(0);

  // Live per-site performance for the selected date range (same backend scoping as the
  // admin dashboard: delivery-date in the admin timezone).
  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await handle_get_sites_performance_req({
          dateFilter: {
            type: dateFilter,
            ...(dateFilter === "Custom" && customDate
              ? { customFromDate: customDate, customToDate: customDate }
              : {}),
          },
        });
        if (cancelled) return;
        if (res.success) {
          setSites(res.body?.sites || []);
          if (res.body?.stats) setStats(res.body.stats);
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
  }, [dateFilter, customDate]);

  const filteredSitesData = sites;

  // Carry the dashboard's date filter to the site-details page (site-details reads
  // ?date=/?customDate= from the URL).
  const siteDetailsUrl = React.useCallback(
    (siteName: string) => {
      const params = new URLSearchParams();
      if (dateFilter !== "Today") params.set("date", dateFilter);
      if (dateFilter === "Custom" && customDate)
        params.set("customDate", customDate);
      const qs = params.toString();
      return `/sites/${encodeURIComponent(siteName)}/site-details${
        qs ? `?${qs}` : ""
      }`;
    },
    [dateFilter, customDate]
  );

  // DataTable columns for desktop view
  const columns = useMemo(
    () => [
      {
        name: "Site Name",
        selector: (row: SitePerformance) => row.siteName,
        sortable: false,
        minWidth: "90px",
        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
            {row.siteName}
          </div>
        ),
      },
      {
        name: "Total Orders",
        selector: (row: SitePerformance) => row.totalOrders,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.totalOrders.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Total Routes",
        selector: (row: SitePerformance) => row.totalRoutes,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.totalRoutes}
          </div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: SitePerformance) => row.delivered,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.delivered.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Pending",
        selector: (row: SitePerformance) => row.pending,
        sortable: false,
        minWidth: "100px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.pending}
          </div>
        ),
      },
      {
        name: "Score",
        selector: (row: SitePerformance) => row.score,
        sortable: false,
        width: "90px",

        cell: (row: SitePerformance) => (
          <div
            className={`text-[14px] font-normal leading-[21px] text-right ${
              row.score >= 80
                ? "text-[#0c9c42]"
                : row.score >= 50
                ? "text-[#ffa600]"
                : "text-[#f04949]"
            }`}
          >
            {row.score}%
          </div>
        ),
      },
      {
        name: "Profit",
        selector: (row: SitePerformance) => row.profit,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.profit}
          </div>
        ),
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: SitePerformance) => (
          <button
            onClick={() =>
              navigate(siteDetailsUrl(row.siteName))
            }
            className="flex items-center gap-1.5 text-[14px] font-normal text-[#0882df] leading-[20px] hover:underline whitespace-nowrap"
          >
            <Icon
              icon="mdi:eye"
              className="text-[20px] text-[#0882df] shrink-0"
              aria-hidden="true"
            />
            View Details
          </button>
        ),
      },
    ],
    [navigate, siteDetailsUrl]
  );

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Alerts — each shows only when its count > 0 */}
      {pendingDdsPickups > 0 && (
        <div className="bg-[rgba(255,166,0,0.08)] rounded-[12px] p-[6px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
          <div className="flex gap-[10px] items-center flex-1 min-w-0">
            <div className="bg-[#ffa600] rounded-[8px] size-[40px] flex items-center justify-center shrink-0">
              <Icon icon="mdi:alert-circle" className="text-white text-[20px]" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-[3px] min-w-0">
              <p className="text-[14px] font-semibold text-[#ffa600] leading-normal">
                DDS Next Day Pickups Pending
              </p>
              <p className="text-[12px] font-normal text-[#070f1b] opacity-70 leading-normal">
                {pendingDdsPickups} pickup order{pendingDdsPickups === 1 ? " is" : "s are"} still
                unassigned and require action.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate("/vpops-admin/routes")}
            className="bg-white border border-[rgba(255,166,0,0.4)] rounded-[10px] px-3 py-[10px] text-[12px] font-medium text-[#ffa600] whitespace-nowrap shrink-0 hover:bg-[rgba(255,166,0,0.06)] transition-colors"
          >
            View Details
          </button>
        </div>
      )}
      {atRiskOrders > 0 && (
        <div className="bg-[rgba(240,73,73,0.08)] rounded-[12px] p-[6px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
          <div className="flex gap-[10px] items-center flex-1 min-w-0">
            <div className="bg-[#f04949] rounded-[8px] size-[40px] flex items-center justify-center shrink-0">
              <Icon icon="mdi:alert-circle" className="text-white text-[20px]" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-[3px] min-w-0">
              <p className="text-[14px] font-semibold text-[#f04949] leading-normal">
                At-Risk Alert — {atRiskOrders} Order{atRiskOrders === 1 ? "" : "s"} Behind Schedule
              </p>
              <p className="text-[12px] font-normal text-[#070f1b] opacity-70 leading-normal">
                {atRiskOrders} order{atRiskOrders === 1 ? "" : "s"} may be delayed. Immediate
                review required.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate("/vpops-admin/routes?status=At Risk")}
            className="bg-white border border-[rgba(240,73,73,0.3)] rounded-[10px] px-3 py-[10px] text-[12px] font-medium text-[#f04949] whitespace-nowrap shrink-0 hover:bg-[rgba(240,73,73,0.06)] transition-colors"
          >
            View Details
          </button>
        </div>
      )}
      {behindPaceRoutes > 0 && (
        <div className="bg-[rgba(255,210,85,0.15)] rounded-[12px] p-[6px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
          <div className="flex gap-[10px] items-center flex-1 min-w-0">
            <div className="bg-[#ffa600] rounded-[8px] size-[40px] flex items-center justify-center shrink-0">
              <Icon icon="mdi:alert-circle" className="text-white text-[20px]" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-[3px] min-w-0">
              <p className="text-[14px] font-semibold text-[#ffa600] leading-normal">
                DDS Next-Day Alert
              </p>
              <p className="text-[12px] font-normal text-[#070f1b] opacity-70 leading-normal">
                {behindPaceRoutes} route{behindPaceRoutes === 1 ? " is" : "s are"} behind pace
                today and may impact next-day readiness.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate("/vpops-admin/routes?status=At Risk")}
            className="bg-white border border-[rgba(255,166,0,0.4)] rounded-[10px] px-3 py-[10px] text-[12px] font-medium text-[#ffa600] whitespace-nowrap shrink-0 hover:bg-[rgba(255,166,0,0.06)] transition-colors"
          >
            View Details
          </button>
        </div>
      )}

      {/* Overview Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-normal">
            Overview
          </h2>
          <p className="text-[12px] sm:text-[14px] font-normal text-[#888889] leading-normal">
            Live overview of site performance and delivery compliance
          </p>
        </div>
        <div className="relative w-full sm:w-auto">
          <div
            ref={filterButtonRef}
            onClick={() => setFilterPopoverOpen(!filterPopoverOpen)}
            className="bg-[#f8f8fa] border border-[rgba(0,0,0,0.01)] rounded-[10px] p-2 w-full sm:w-auto min-w-[80px] cursor-pointer hover:bg-[#f0f0f2] transition-colors"
          >
            <div className="flex gap-2 items-center justify-between">
              <span className="text-[13px] font-medium text-[#070f1b] whitespace-nowrap">
                {dateFilter === "Custom" && customDate
                  ? new Date(customDate + "T00:00:00").toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )
                  : dateFilter}
              </span>
              <Icon
                icon="mdi:chevron-down"
                className={`text-[#070f1b] text-[18px] shrink-0 transition-transform ${
                  filterPopoverOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </div>
          </div>
          <SortByPopover
            open={filterPopoverOpen}
            onOpenChange={setFilterPopoverOpen}
            value={dateFilter}
            onApply={(filter, customDateValue) => {
              setDateFilter(filter);
              if (customDateValue) {
                setCustomDate(customDateValue);
              }
              setFilterPopoverOpen(false);
            }}
          />
        </div>
      </div>

      {/* Stats Cards Grid */}
      <StatsCardsGrid
        loading={loading}
        cards={[
          {
            label: "Total Sites",
            value: stats.totalSites,
            icon: ICONS.officeBuildingIcon,
            iconAlt: "office-building",
            iconBgColor: "#fff7ed",
          },
          {
            label: "Total Routes",
            value: stats.totalRoutes,
            icon: ICONS.mapTwoIcon,
            iconAlt: "map",
            iconBgColor: "#feefff",
          },
          {
            label: "Total Orders",
            value: stats.totalOrders.toLocaleString(),
            icon: ICONS.ordersIcon,
            iconAlt: "orders",
            iconBgColor: "#f4f2ff",
          },
          {
            label: "Overall Score",
            value: `${stats.overallScore}%`,
            icon: ICONS.scoreIcon,
            iconAlt: "score",
            iconBgColor: "#eff1f8",
          },
          {
            label: "Gross Profit",
            value: stats.grossProfit,
            icon: ICONS.profitIcon,
            iconAlt: "profit",
            iconBgColor: "#e2fff9",
          },
        ]}
        columns={{
          mobile: 1,
          tablet: 2,
          desktop: 3,
          xl: 5,
        }}
      />

      {/* Sites Performance Section */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6 w-full">
        <div className="flex flex-col gap-4">
          {/* Section Header */}
          <div className="flex flex-col gap-1">
            <h3 className="text-[18px] font-bold text-[#070f1b] leading-[27px]">
              Sites Performance
            </h3>
            <p className="text-[12px] font-normal text-[#888889] leading-[18px]">
              Manage and monitor performance across all sites.
            </p>
          </div>

          {/* Mobile list */}
          <div className="md:hidden flex flex-col gap-3">
            {loading && (
              <div className="py-8 flex items-center justify-center">
                <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
              </div>
            )}
            {!loading && filteredSitesData.map((site, index) => (
              <div
                key={index}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {site.siteName}
                    </div>
                    <div
                      className={`text-[12px] font-medium ${
                        site.score >= 80
                          ? "text-[#0c9c42]"
                          : site.score >= 50
                          ? "text-[#ffa600]"
                          : "text-[#f04949]"
                      }`}
                    >
                      Score: {site.score}%
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(siteDetailsUrl(site.siteName))}
                    className="flex items-center gap-1.5 text-[14px] font-normal text-[#0882df] shrink-0"
                  >
                    <Icon
                      icon="mdi:eye"
                      className="text-[18px] text-[#0882df] shrink-0"
                      aria-hidden="true"
                    />
                    View
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[13px] pt-3 border-t border-[#eff1f8]">
                  <div>
                    <div className="text-[#888889] mb-1">Total Orders</div>
                    <div className="text-[#070f1b] font-medium">
                      {site.totalOrders.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Total Routes</div>
                    <div className="text-[#070f1b] font-medium">
                      {site.totalRoutes}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Delivered</div>
                    <div className="text-[#070f1b] font-medium">
                      {site.delivered.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Pending</div>
                    <div className="text-[#070f1b] font-medium">
                      {site.pending}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[#888889] mb-1">Profit</div>
                    <div className="text-[#070f1b] font-medium">
                      {site.profit}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!loading && filteredSitesData.length === 0 && (
              <div className="bg-white border border-[#eff1f8] rounded-[14px] p-6 text-center text-[#888889]">
                No sites found
              </div>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
            <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
              <DataTable
                columns={columns}
                data={filteredSitesData}
                responsive
                progressPending={loading}
                progressComponent={
                  <div className="py-10 flex items-center justify-center">
                    <Sentry color="#2b5aac" size={32} speed={1} animating={true} />
                  </div>
                }
                className="modern-data-table"
                noDataComponent={
                  <div className="text-center py-8 flex flex-col items-center justify-center">
                    <img
                      src={ICONS.information}
                      alt="info"
                      className="w-10 h-10 opacity-70 mb-3"
                    />
                    <p className="text-[#888889] text-[16px]">No sites found</p>
                  </div>
                }
                customStyles={{
                  headRow: {
                    style: {
                      backgroundColor: "#f8f8fa",
                      borderBottom: "1px solid #eff1f8",
                      minHeight: "49px",
                    },
                  },
                  headCells: {
                    style: {
                      fontSize: "12px",
                      fontWeight: "normal",
                      color: "#070f1b",
                      paddingLeft: "16px",
                      paddingRight: "16px",
                    },
                  },
                  cells: {
                    style: {
                      fontSize: "14px",
                      color: "#070f1b",
                      paddingLeft: "16px",
                      paddingRight: "16px",
                      paddingTop: "18px",
                      paddingBottom: "18px",
                    },
                  },
                  rows: {
                    style: {
                      borderBottom: "1px solid #eff1f8",
                      "&:hover": {
                        backgroundColor: "#f8f8fa",
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VpopsAdminDashboard;
