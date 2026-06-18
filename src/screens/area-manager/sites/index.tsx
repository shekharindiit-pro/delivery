import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { DateFilter, SortByPopover } from "@/components/ui/filters-popover";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";

type AreaManagerSiteRow = {
  siteName: string;
  managerName: string;
  totalOrders: number;
  totalRoutes: number;
  delivered: number;
  pending: number;
  scorePct: number;
  profit: number; // USD
  state?: string;
};

const formatUsd = (value: number): string =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

const getScoreColor = (pct: number): string => (pct >= 70 ? "#0c9c42" : "#f04949");

const AreaManagerSites: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { handle_get_area_manager_dashboard_req } = HandleApiRequest();
  const [loading, setLoading] = React.useState(true);
  const [sites, setSites] = React.useState<AreaManagerSiteRow[]>([]);
  const [dateFilter, setDateFilter] = React.useState<DateFilter>(
    () => (searchParams.get("date") as DateFilter) || "Today"
  );
  const [customDate, setCustomDate] = React.useState(
    () => searchParams.get("customDate") || ""
  );
  const [filterOpen, setFilterOpen] = React.useState(false);

  // Persist the date filter in the URL (back button restores it).
  React.useEffect(() => {
    const params: Record<string, string> = {};
    if (dateFilter !== "Today") params.date = dateFilter;
    if (dateFilter === "Custom" && customDate) params.customDate = customDate;
    setSearchParams(params, { replace: true });
  }, [dateFilter, customDate, setSearchParams]);

  // Live per-site performance scoped to this area manager's assigned sites.
  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await handle_get_area_manager_dashboard_req({
          dateFilter: {
            type: dateFilter,
            ...(dateFilter === "Custom" && customDate
              ? { customFromDate: customDate, customToDate: customDate }
              : {}),
          },
        });
        if (cancelled) return;
        if (res.success) setSites(res.body?.sites || []);
        else setSites([]);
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

  // Carry the date filter to the site-details page.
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

  const columns = React.useMemo(
    () => [
      {
        name: "Site Name",
        selector: (row: AreaManagerSiteRow) => row.siteName,
        sortable: false,
        minWidth: "120px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.siteName}</div>
        ),
      },
      {
        name: "Manager Name",
        selector: (row: AreaManagerSiteRow) => row.managerName,
        sortable: false,
        minWidth: "170px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.managerName}</div>
        ),
      },
      {
        name: "Total Orders",
        selector: (row: AreaManagerSiteRow) => row.totalOrders,
        sortable: false,
        minWidth: "130px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {row.totalOrders.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Total Routes",
        selector: (row: AreaManagerSiteRow) => row.totalRoutes,
        sortable: false,
        minWidth: "120px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.totalRoutes}</div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: AreaManagerSiteRow) => row.delivered,
        sortable: false,
        minWidth: "110px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {row.delivered.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Pending",
        selector: (row: AreaManagerSiteRow) => row.pending,
        sortable: false,
        minWidth: "110px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.pending}</div>
        ),
      },
      {
        name: "Score",
        selector: (row: AreaManagerSiteRow) => row.scorePct,
        sortable: false,
        minWidth: "110px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px]" style={{ color: getScoreColor(row.scorePct) }}>
            {row.scorePct}%
          </div>
        ),
      },
      {
        name: "Profit",
        selector: (row: AreaManagerSiteRow) => row.profit,
        sortable: false,
        minWidth: "130px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{formatUsd(row.profit)}</div>
        ),
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "160px",
        cell: (row: AreaManagerSiteRow) => (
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
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px]">
            All Sites
          </div>
          <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px]">
            Live overview of site performance and delivery compliance.
          </div>
        </div>

        <div className="relative w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setFilterOpen((v) => !v)}
            className="bg-[#f8f8fa] border border-[rgba(0,0,0,0.01)] rounded-[10px] px-3 py-2 text-[13px] font-medium text-[#070f1b] flex items-center gap-2 w-full sm:w-[140px] justify-between"
          >
            <span className="whitespace-nowrap">
              {dateFilter === "Custom" && customDate
                ? new Date(customDate + "T00:00:00").toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : dateFilter}
            </span>
            <Icon
              icon="mdi:chevron-down"
              className={`text-lg transition-transform ${
                filterOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          <SortByPopover
            open={filterOpen}
            onOpenChange={setFilterOpen}
            value={dateFilter}
            onApply={(v, c) => {
              setDateFilter(v);
              setCustomDate(c || "");
            }}
          />
        </div>
      </div>

      {/* Table container */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-2 sm:p-3">
        {/* Mobile list */}
        <div className="md:hidden flex flex-col gap-3 p-2 sm:p-3">
          {loading && (
            <div className="py-8 flex items-center justify-center">
              <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
            </div>
          )}
          {!loading &&
            sites.map((site, idx) => (
              <div
                key={`${site.siteName}-${idx}`}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {site.siteName}
                    </div>
                    <div className="text-[12px] text-[#888889] mt-1 truncate">
                      Manager: {site.managerName}
                    </div>
                    <div
                      className="text-[12px] font-medium mt-1"
                      style={{ color: getScoreColor(site.scorePct) }}
                    >
                      Score: {site.scorePct}%
                    </div>
                  </div>
                  <button
                    type="button"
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

                <div className="grid grid-cols-2 gap-3 text-[13px] pt-3 mt-3 border-t border-[#eff1f8]">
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
                    <div className="text-[#070f1b] font-medium">{site.pending}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[#888889] mb-1">Profit</div>
                    <div className="text-[#070f1b] font-medium">
                      {formatUsd(site.profit)}
                    </div>
                  </div>
                </div>
              </div>
            ))}

          {!loading && sites.length === 0 && (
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
                <div className="text-center py-8 flex flex-col items-center justify-center">
                  <img
                    src={ICONS.information}
                    alt="info"
                    className="w-10 h-10 opacity-70 mb-3"
                  />
                  <p className="text-[#888889] text-[16px]">No sites found</p>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AreaManagerSites;
