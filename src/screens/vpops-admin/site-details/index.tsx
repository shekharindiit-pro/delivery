import React, { useMemo, useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { ICONS } from "@/contants/icons";
import { IMAGES } from "@/contants/images";
import { SortByPopover, DateFilter } from "@/components/ui/filters-popover";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { useAuth } from "@/contexts/AuthContext";
import { Sentry } from "react-activity";

interface ActiveRoute {
  routeId: string;
  driverId?: string;
  driverName: string;
  driverEmail: string;
  orders: number;
  delivered: number;
  pace: string;
  otp: number;
  eta: string;
  alerts: number;
}

interface SiteInfo {
  siteName: string;
  state: string;
  score: number;
  profit: string;
  totalOrders: number;
  totalRoutes: number;
  delivered: number;
  pending: number;
}

interface SiteManager {
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
}

const VpopsSiteDetails: React.FC = () => {
  const { siteName } = useParams<{ siteName: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    handle_get_site_details_req,
    handle_get_area_manager_site_details_req,
  } = HandleApiRequest();
  const { user } = useAuth();
  // Area Manager pulls from its OWN controller (assigned-site scoped); Admin/VP use the
  // admin endpoint. Role-based so each role only hits the API it's authorized for.
  const isAreaManager = ["Area Manager", "Site Manager"].includes(
    user?.role?.name || ""
  );
  const [loading, setLoading] = useState(true);
  const [siteData, setSiteData] = useState<SiteInfo | null>(null);
  const [manager, setManager] = useState<SiteManager | null>(null);
  const [activeRoutes, setActiveRoutes] = useState<ActiveRoute[]>([]);
  const [dateFilter, setDateFilter] = useState<DateFilter>(
    () => (searchParams.get("date") as DateFilter) || "Today"
  );
  const [customDate, setCustomDate] = useState<string>(
    () => searchParams.get("customDate") || ""
  );
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterButtonRef = useRef<HTMLDivElement>(null);

  // Live site detail (info totals + site manager + per-driver active routes) for this
  // site/state, scoped to the selected date range in the admin timezone.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const fetchSiteDetails = isAreaManager
          ? handle_get_area_manager_site_details_req
          : handle_get_site_details_req;
        const res = await fetchSiteDetails({
          site: siteName,
          dateFilter: {
            type: dateFilter,
            ...(dateFilter === "Custom" && customDate
              ? { customFromDate: customDate, customToDate: customDate }
              : {}),
          },
        });
        if (cancelled) return;
        if (res.success) {
          setSiteData(res.body?.site || null);
          setManager(res.body?.manager || null);
          setActiveRoutes(res.body?.routes || []);
        } else {
          setSiteData(null);
          setActiveRoutes([]);
        }
      } catch {
        if (!cancelled) {
          setSiteData(null);
          setActiveRoutes([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteName, dateFilter, customDate]);

  // Persist the date filter in the URL so it survives navigation — the back button from
  // a route's details returns here with the same filter applied.
  useEffect(() => {
    const params: Record<string, string> = {};
    if (dateFilter !== "Today") params.date = dateFilter;
    if (dateFilter === "Custom" && customDate) params.customDate = customDate;
    setSearchParams(params, { replace: true });
  }, [dateFilter, customDate, setSearchParams]);

  // DataTable columns for desktop view
  const columns = useMemo(
    () => [
      {
        name: "Route",
        selector: (row: ActiveRoute) => row.routeId,
        sortable: false,
        minWidth: "100px",
        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
            {row.routeId}
          </div>
        ),
      },
      {
        name: "Driver",
        selector: (row: ActiveRoute) => row.driverName,
        sortable: false,
        minWidth: "180px",
        cell: (row: ActiveRoute) => (
          <div className="flex flex-col gap-0.5">
            <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
              {row.driverName}
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px]">
              {row.driverEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Orders",
        selector: (row: ActiveRoute) => row.orders,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.orders}
          </div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: ActiveRoute) => row.delivered,
        sortable: false,
        minWidth: "130px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.delivered}
          </div>
        ),
      },
      {
        name: "Pace",
        selector: (row: ActiveRoute) => row.pace,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.pace}
          </div>
        ),
      },
      {
        name: "OTP",
        selector: (row: ActiveRoute) => row.otp,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div
            className={`text-[14px] font-normal leading-[21px] text-right ${
              row.otp >= 95
                ? "text-[#0c9c42]"
                : row.otp >= 90
                ? "text-[#ffa600]"
                : "text-[#f04949]"
            }`}
          >
            {row.otp}%
          </div>
        ),
      },
      {
        name: "ETA",
        selector: (row: ActiveRoute) => row.eta,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.eta}
          </div>
        ),
      },
      {
        name: "Alerts",
        selector: (row: ActiveRoute) => row.alerts,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.alerts > 0 ? (
              <span className=" text-[#888889] text-[12px] font-medium">
                {row.alerts}
              </span>
            ) : (
              <span className="text-[#888889]">0</span>
            )}
          </div>
        ),
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: ActiveRoute) => (
          <button
            onClick={() =>
              row.driverId &&
              navigate(`/vpops-admin/routes/details/${row.driverId}`)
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
    [navigate, siteName]
  );

  // Small inline section loader (per-section, no full-page blocker).
  const sectionLoader = (
    <div className="py-8 flex items-center justify-center">
      <Sentry color="#2b5aac" size={26} speed={1} animating={true} />
    </div>
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full">
      {/* Site Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-9 h-9 shrink-0 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center hover:bg-[#f8f8fa]"
          >
            <Icon icon="mdi:arrow-left" className="text-[20px] text-[#070f1b]" />
          </button>
          <div className="flex flex-col gap-1">
            <h2 className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px] sm:leading-[30px]">
              Site Overview
            </h2>
            <p className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
              Detailed information and performance metrics for{" "}
              {siteData?.siteName || siteName}
            </p>
          </div>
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
                  ? new Date(customDate + "T00:00:00").toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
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
              setCustomDate(customDateValue || "");
              setFilterPopoverOpen(false);
            }}
          />
        </div>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Site Manager Information */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
          <h3 className="text-[14px] sm:text-[16px] font-bold text-[#070f1b] leading-[21px] sm:leading-[24px] mb-3 sm:mb-4">
            Site Manager Information
          </h3>
          {loading ? (
            sectionLoader
          ) : manager ? (
            <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
              <img
                src={manager.avatar || IMAGES.Avatar1}
                alt={manager.name}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 w-full sm:w-auto">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2 sm:mb-2">
                  <h4 className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
                    {manager.name}
                  </h4>
                  <span className="bg-[#0882df]/20  text-blue-500 text-[11px] sm:text-[12px] font-medium px-2.5 sm:px-3 py-1 rounded-full w-fit">
                    Site Manager
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Icon
                    icon="mdi:email-outline"
                    className="text-[#888889] text-[18px] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px] truncate">
                    {manager.email}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Icon
                    icon="mdi:phone-outline"
                    className="text-[#888889] text-[18px] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
                    {manager.phone}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[13px] sm:text-[14px] text-[#888889]">
              No site manager assigned.
            </p>
          )}
        </div>

        {/* Site Information */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
          <h3 className="text-[14px] sm:text-[16px] font-bold text-[#070f1b] leading-[21px] sm:leading-[24px] mb-3 sm:mb-4">
            Site Information
          </h3>
          {loading ? (
            sectionLoader
          ) : !siteData ? (
            <p className="text-[13px] sm:text-[14px] text-[#888889]">
              Site not found.
            </p>
          ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Site Name
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.siteName}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Score
              </div>
              <div
                className={`text-[14px] sm:text-[16px] font-bold leading-[21px] sm:leading-[24px] ${
                  siteData.score >= 80
                    ? "text-[#0c9c42]"
                    : siteData.score >= 50
                    ? "text-[#ffa600]"
                    : "text-[#f04949]"
                }`}
              >
                {siteData.score}%
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Profit
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#0882df] leading-[21px] sm:leading-[24px]">
                {siteData.profit}
              </div>
            </div>
            {/* <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                DDS
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.dds}
              </div>
            </div> */}
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Total Orders
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.totalOrders.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Total Routes
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.totalRoutes}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Delivered
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.delivered.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Pending
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.pending}
              </div>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Active Routes Overview */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6 w-full">
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Section Header */}
          <div className="flex flex-col gap-1">
            <h3 className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Active Routes Overview
            </h3>
            <p className="text-[11px] sm:text-[12px] font-normal text-[#888889] leading-[16px] sm:leading-[18px]">
              Current delivery routes with key performance and alert details.
            </p>
          </div>

          {/* Mobile list */}
          <div className="md:hidden flex flex-col gap-3">
            {loading && sectionLoader}
            {!loading && activeRoutes.map((route, index) => (
              <div
                key={index}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {route.routeId}
                    </div>
                    <div className="text-[12px] text-[#888889] truncate">
                      {route.driverName}
                    </div>
                    <div className="text-[11px] text-[#888889] truncate">
                      {route.driverEmail}
                    </div>
                  </div>
                  {route.alerts > 0 && (
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#f04949] text-white text-[12px] font-medium shrink-0">
                      {route.alerts}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-[13px] pt-3 border-t border-[#eff1f8]">
                  <div>
                    <div className="text-[#888889] mb-1">Orders</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.orders}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Delivered</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.delivered}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Pace</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.pace}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">OTP</div>
                    <div
                      className={`font-medium ${
                        route.otp >= 95
                          ? "text-[#0c9c42]"
                          : route.otp >= 90
                          ? "text-[#ffa600]"
                          : "text-[#f04949]"
                      }`}
                    >
                      {route.otp}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">ETA</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.eta}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Alerts</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.alerts > 0 ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#f04949] text-white text-[12px] font-medium">
                          {route.alerts}
                        </span>
                      ) : (
                        "0"
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#eff1f8]">
                  <button
                    onClick={() =>
                      route.driverId &&
                      navigate(`/vpops-admin/routes/details/${route.driverId}`)
                    }
                    className="flex items-center gap-1.5 text-[14px] font-normal text-[#0882df] w-full justify-center"
                  >
                    <Icon
                      icon="mdi:eye"
                      className="text-[18px] text-[#0882df] shrink-0"
                      aria-hidden="true"
                    />
                    View Details
                  </button>
                </div>
              </div>
            ))}

            {!loading && activeRoutes.length === 0 && (
              <div className="bg-white border border-[#eff1f8] rounded-[14px] p-4 sm:p-6 text-center text-[#888889] text-[14px] sm:text-[16px]">
                No active routes found
              </div>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
            <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
              <DataTable
                columns={columns}
                data={activeRoutes}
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
                    <p className="text-[#888889] text-[16px]">
                      No active routes found
                    </p>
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

export default VpopsSiteDetails;
