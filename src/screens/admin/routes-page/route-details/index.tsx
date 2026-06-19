import React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import {
  OrderDeliveryStatusFilter,
  RouteDetailsFiltersPopover,
  RouteStatusFilter,
  ServiceTypeFilter,
  type ServiceType,
} from "@/components/ui/filters-popover";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { useAuth } from "@/contexts/AuthContext";
import { Sentry } from "react-activity";

type RouteStatus = "At Risk" | "Delayed" | "On Track" | "Completed";
type DeliveryStatus =
  | "Driver Assigned"
  | "Pickup Completed"
  | "Scheduled"
  | "Delivery Completed";

type OrderRow = {
  orderId: string;
  orderDate: string;
  pickupContact: string;
  pickupLocation: string;
  dropLocation: string;
  deliveryStatus: DeliveryStatus;
  routeStatus: RouteStatus;
  serviceType: ServiceType | string;
};

const formatOrderDate = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const routeStatusStyle: Record<RouteStatus, { bg: string; text: string }> = {
  "At Risk": { bg: "#fff8ed", text: "#ffa600" },
  Delayed: { bg: "#fef0f0", text: "#f04949" },
  "On Track": { bg: "#eff1f8", text: "#462dba" },
  Completed: { bg: "#ebfdfb", text: "#01daae" },
};

const deliveryStatusStyle: Record<
  DeliveryStatus,
  { bg: string; text: string }
> = {
  "Driver Assigned": { bg: "#eff1f8", text: "#462dba" },
  "Pickup Completed": { bg: "#eef5ff", text: "#0882df" },
  Scheduled: { bg: "#fff8ed", text: "#ffa600" },
  "Delivery Completed": { bg: "#ebfdfb", text: "#01daae" },
};

const enumToLabel: Record<string, DeliveryStatus> = {
  DriverAssigned: "Driver Assigned",
  PickupCompleted: "Pickup Completed",
  Scheduled: "Scheduled",
  DeliveryCompleted: "Delivery Completed",
};

const labelToEnum: Record<DeliveryStatus, string> = {
  "Driver Assigned": "DriverAssigned",
  "Pickup Completed": "PickupCompleted",
  Scheduled: "Scheduled",
  "Delivery Completed": "DeliveryCompleted",
};

const packageCountOf = (cod: any): number => {
  if (Array.isArray(cod?.OrderPackages) && cod.OrderPackages.length > 0) {
    return cod.OrderPackages.length;
  }
  if (Array.isArray(cod?.OrderPackageItems) && cod.OrderPackageItems.length > 0) {
    return cod.OrderPackageItems.length;
  }
  const n = Number(cod?.PackageCount || cod?.Pieces || 0);
  return n > 0 ? n : 1;
};

const deriveRouteStatus = (pct: number, deliveredAll: boolean): RouteStatus => {
  if (deliveredAll) return "Completed";
  if (pct < 40) return "Delayed";
  if (pct < 70) return "At Risk";
  return "On Track";
};

const PER_PAGE = 10;

const RouteDetailsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { driverId } = useParams<{ driverId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [deliveryFilter, setDeliveryFilter] =
    React.useState<OrderDeliveryStatusFilter>(
      () => (searchParams.get("status") as OrderDeliveryStatusFilter) || "All"
    );
  const [serviceTypeFilter, setServiceTypeFilter] =
    React.useState<ServiceTypeFilter>(
      () => (searchParams.get("serviceType") as ServiceTypeFilter) || "All"
    );
  const [routeStatusFilter, setRouteStatusFilter] =
    React.useState<RouteStatusFilter>(
      () => (searchParams.get("routeStatus") as RouteStatusFilter) || "All"
    );
  // Route-level status for the header — computed deadline-based on the backend
  // (same rule as the routes/dashboard pages), over ALL the driver's orders.
  const [routeStatus, setRouteStatus] = React.useState<RouteStatus | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [tableLoading, setTableLoading] = React.useState(false);
  const [driver, setDriver] = React.useState<any>(null);
  const [orders, setOrders] = React.useState<any[]>([]);
  // Server-side search by Order ID — `search` is the input value, `appliedSearchRef`
  // is the term actually sent to the API (committed on the search button / Enter).
  const [search, setSearch] = React.useState(
    () => searchParams.get("search") || ""
  );
  const appliedSearchRef = React.useRef(searchParams.get("search") || "");
  const [searching, setSearching] = React.useState(false);
  // Server-side pagination (10 per page, like /admin/routes).
  const [page, setPage] = React.useState(
    () => Number(searchParams.get("page")) || 1
  );
  const [totalOrders, setTotalOrders] = React.useState(0);
  const initialDoneRef = React.useRef(false);
  const [summaryTotals, setSummaryTotals] = React.useState({
    totalPackages: 0,
    delivered: 0,
    undelivered: 0,
  });

  const {
    handle_get_driver_by_id_req,
    handle_get_area_manager_driver_by_id_req,
  } = HandleApiRequest();
  const { user } = useAuth();
  const isAreaManager = ["Area Manager", "Site Manager"].includes(
    user?.role?.name || ""
  );

  const fetchDriver = React.useCallback(
    async (searchMode = false) => {
      if (!driverId) return;
      try {
        if (searchMode) setSearching(true);
        else if (!initialDoneRef.current) setLoading(true); // full-page only on first load
        else setTableLoading(true); // filter/page change → table loader only

        const payload: any = {
          id: driverId,
          page,
          limit: PER_PAGE,
          search: appliedSearchRef.current,
        };
        if (deliveryFilter !== "All") {
          payload.status = labelToEnum[deliveryFilter as DeliveryStatus];
        }
        if (serviceTypeFilter !== "All") {
          payload.serviceType = serviceTypeFilter;
        }
        if (routeStatusFilter !== "All") {
          payload.riskStatus = routeStatusFilter;
        }
        const driverByIdReq = isAreaManager
          ? handle_get_area_manager_driver_by_id_req
          : handle_get_driver_by_id_req;
        const res = await driverByIdReq(payload);
        if (res.success) {
          setDriver(res.body.driver);
          setOrders(res.body.orders || []);
          setRouteStatus((res.body.routeStatus as RouteStatus) || null);
          setTotalOrders(res.body.pagination?.totalOrders || 0);

          // Top stats come from the backend summary (computed over ALL the driver's
          // orders), so they stay constant when the orders-list filters change.
          if (res.body.summary) {
            setSummaryTotals({
              totalPackages: res.body.summary.totalPackages || 0,
              delivered: res.body.summary.delivered || 0,
              undelivered: res.body.summary.undelivered || 0,
            });
          } else {
            // Fallback: compute from returned orders
            let totalPackages = 0;
            let delivered = 0;
            for (const o of res.body.orders || []) {
              const count = packageCountOf(o.complete_order_details);
              totalPackages += count;
              if (o.order_status === "DeliveryCompleted") delivered += count;
            }
            setSummaryTotals({
              totalPackages,
              delivered,
              undelivered: totalPackages - delivered,
            });
          }
        }
      } catch (err) {
        console.error("Error loading driver details:", err);
      } finally {
        initialDoneRef.current = true;
        setLoading(false);
        setTableLoading(false);
        setSearching(false);
      }
    },
    [driverId, deliveryFilter, serviceTypeFilter, routeStatusFilter, page]
  );

  React.useEffect(() => {
    fetchDriver();
  }, [fetchDriver]);

  // Commit the search term and fetch from the server (icon click / Enter).
  const applySearch = () => {
    appliedSearchRef.current = search.trim();
    if (page !== 1) {
      setPage(1); // triggers the fetch effect
    } else {
      fetchDriver(true);
    }
  };

  // Keep the URL in sync with the active filters/search/page so they stay applied
  // when returning here (e.g. via the back button from an order's details).
  React.useEffect(() => {
    const params: Record<string, string> = {};
    if (deliveryFilter !== "All") params.status = deliveryFilter;
    if (serviceTypeFilter !== "All") params.serviceType = serviceTypeFilter;
    if (routeStatusFilter !== "All") params.routeStatus = routeStatusFilter;
    if (appliedSearchRef.current) params.search = appliedSearchRef.current;
    if (page > 1) params.page = String(page);
    setSearchParams(params, { replace: true });
  }, [deliveryFilter, serviceTypeFilter, routeStatusFilter, page, searching, tableLoading, setSearchParams]);

  // Orders are already filtered (status/service/search) and paginated by the backend.
  const orderRows = React.useMemo<OrderRow[]>(() => {
    return orders.map((o) => {
      const cod = o.complete_order_details || {};
      const deliveryStatus =
        enumToLabel[o.order_status] || ("Scheduled" as DeliveryStatus);
      return {
        orderId: String(o.external_order_id ?? o._id),
        orderDate: formatOrderDate(o.order_created_on || cod.CreationUTC),
        pickupContact: cod.PContact || "",
        pickupLocation:
          o.pickup_location ||
          [cod.PCity, cod.PState].filter(Boolean).join(", ") ||
          "-",
        dropLocation:
          o.drop_location ||
          [cod.DCity, cod.DState].filter(Boolean).join(", ") ||
          "-",
        deliveryStatus,
        // Deadline-based per-order status from the backend (On Track / At Risk / Delayed / Completed).
        routeStatus: (o.routeStatus as RouteStatus) || "On Track",
        serviceType: cod.ServiceName || "-",
      };
    });
  }, [orders]);

  // Page-based pagination metadata (server-side).
  const totalPages = Math.max(1, Math.ceil(totalOrders / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = totalOrders === 0 ? -1 : (safePage - 1) * PER_PAGE;
  const endIdx = Math.min(startIdx + orders.length, totalOrders);

  const summary = React.useMemo(() => {
    const totalPackages = summaryTotals.totalPackages;
    const delivered = summaryTotals.delivered;
    const undelivered = summaryTotals.undelivered;
    // Floor to 2 decimals (don't round) so a route with any undelivered package
    // never shows 100% — e.g. 238/239 = 99.58%, not 100%.
    const completionPct =
      totalPackages > 0
        ? Math.floor((delivered / totalPackages) * 10000) / 100
        : 0;
    // Header status comes from the backend (deadline-based, same as the routes/dashboard
    // pages). Fall back to the completion-% heuristic only until the first response lands.
    const status: RouteStatus =
      routeStatus ||
      deriveRouteStatus(
        completionPct,
        totalPackages > 0 && delivered === totalPackages
      );
    const driverName =
      driver?.name ||
      `${driver?.first_name || ""} ${driver?.last_name || ""}`.trim() ||
      (orders[0]?.complete_order_details
        ? `${orders[0].complete_order_details.DriverFirstName || ""} ${
            orders[0].complete_order_details.DriverLastName || ""
          }`.trim()
        : "Unknown");
    const subtitle =
      driver?.email ||
      driver?.phone ||
      (driver?.driver_no ? `Driver #${driver.driver_no}` : "-");
    const brandingScore =
      driver?.branding_score != null ? `${driver.branding_score}%` : "-";
    const vehicleType =
      driver?.vehicle ||
      orders[0]?.complete_order_details?.VehicleName ||
      "-";

    return {
      driverName,
      subtitle,
      driverAvatar: driver?.profile_picture || IMAGES.Avatar1,
      status,
      brandingScore,
      vehicleType,
      totalPackages,
      undelivered,
      completion: `${completionPct.toFixed(2)}%`,
    };
  }, [driver, orders, summaryTotals, routeStatus]);

  const topStatus = routeStatusStyle[summary.status];

  const columns = React.useMemo(
    () => [
      {
        name: "Order ID",
        selector: (row: OrderRow) => row.orderId,
        sortable: false,
        width: "160px",
        cell: (row: OrderRow) => (
          <div className="flex flex-col min-w-0">
            <div className="text-[14px] text-[#070f1b] truncate">{row.orderId}</div>
            {row.orderDate && (
              <div className="text-[11px] text-[#888889] leading-[16px]">
                {row.orderDate}
              </div>
            )}
          </div>
        ),
      },
      {
        name: "Pickup Contact",
        selector: (row: OrderRow) => row.pickupContact,
        sortable: false,
        minWidth: "180px",
        cell: (row: OrderRow) => (
          <div className="text-[14px] text-[#070f1b] truncate">
            {row.pickupContact || "-"}
          </div>
        ),
      },
      {
        name: "Pickup Location",
        selector: (row: OrderRow) => row.pickupLocation,
        sortable: false,
        minWidth: "200px",
        cell: (row: OrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
                       <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />

            {row.pickupLocation}
          </div>
        ),
      },
      {
        name: "Drop Location",
        selector: (row: OrderRow) => row.dropLocation,
        sortable: false,
        minWidth: "200px",
        cell: (row: OrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
                        <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />

            {row.dropLocation}
          </div>
        ),
      },
      {
        name: "Service Type",
        selector: (row: OrderRow) => row.serviceType,
        sortable: false,
        minWidth: "200px",
        cell: (row: OrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            {row.serviceType}
          </div>
        ),
      },
      {
        name: "Route Status",
        selector: (row: OrderRow) => row.routeStatus,
        sortable: false,
        minWidth: "150px",
        cell: (row: OrderRow) => {
          const s = routeStatusStyle[row.routeStatus];
          return (
            <div
              className="h-[30px] px-2 rounded-full flex items-center justify-center text-[12px]"
              style={{ background: s.bg, color: s.text }}
            >
              {row.routeStatus}
            </div>
          );
        },
      },
      {
        name: "Delivery Status",
        selector: (row: OrderRow) => row.deliveryStatus,
        sortable: false,
        minWidth: "170px",
        cell: (row: OrderRow) => {
          const s = deliveryStatusStyle[row.deliveryStatus];
          return (
            <div
              className="h-[30px] px-2 rounded-full flex items-center justify-center text-[12px]"
              style={{ background: s.bg, color: s.text }}
            >
              {row.deliveryStatus}
            </div>
          );
        },
      },
      {
        name: "Actions",
        sortable: false,
        width: "150px",
        cell: (row: OrderRow) => (
          <button
            type="button"
            onClick={() => navigate(`./orders/${encodeURIComponent(row.orderId)}`)}
            className="flex items-center gap-2 text-[14px] text-[#0882df] cursor-pointer"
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
      {/* Page heading */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="w-9 h-9 shrink-0 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center hover:bg-[#f8f8fa]"
        >
          <Icon icon="mdi:arrow-left" className="text-[20px] text-[#070f1b]" />
        </button>
        <div>
          <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] leading-[30px]">
            Route Detailed Overview
          </div>
          <div className="text-[12px] sm:text-[14px] text-[#888889]">
            Monitor and manage all delivery routes
          </div>
        </div>
      </div>

      {/* Summary card */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 min-w-0 min-h-[30px]">
            {loading ? (
              <Sentry color="#2b5aac" size={20} speed={1} animating={true} />
            ) : (
              <>
                <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] min-w-0 truncate">
                  {summary.driverName}
                </div>
                <div
                  className="h-[30px] px-5 rounded-full flex items-center justify-center text-[12px]"
                  style={{ background: topStatus.bg, color: topStatus.text }}
                >
                  {summary.status}
                </div>
              </>
            )}
          </div>

          {!loading && (
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-6 text-[13px] sm:text-[14px] text-[#070f1b] min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Icon icon="mdi:account" className="text-[18px] text-[#0882df]" />
              <span className="text-[#888889] min-w-0 truncate max-w-[220px] sm:max-w-none">
                {summary.subtitle}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon
                icon="mdi:chart-bar"
                className="text-[18px] text-[#0882df]"
              />
              <span className="text-[#070f1b]">Branding Score:</span>
              <span className="text-[#01daae] font-semibold">
                {summary.brandingScore}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon="mdi:car" className="text-[18px] text-[#0882df]" />
              <span className="text-[#070f1b]">Vehicle Type:</span>
              <span className="font-semibold">{summary.vehicleType}</span>
            </div>
          </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-[#f8f8fa] rounded-[12px] p-4 sm:p-5">
              <div className="text-[12px] text-[#888889]">Total Packages</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] mt-1">
                {loading ? (
                  <Sentry color="#2b5aac" size={16} speed={1} animating={true} />
                ) : (
                  summary.totalPackages
                )}
              </div>
            </div>
            <div className="bg-[#fff8ed] rounded-[12px] p-4 sm:p-5">
              <div className="text-[12px] text-[#ffa600]">Undelivered</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#ffa600] mt-1">
                {loading ? (
                  <Sentry color="#ffa600" size={16} speed={1} animating={true} />
                ) : (
                  summary.undelivered
                )}
              </div>
            </div>
            <div className="bg-[#eff1f8] rounded-[12px] p-4 sm:p-5 sm:col-span-2 lg:col-span-1">
              <div className="text-[12px] text-[#0882df]">Completion</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#0882df] mt-1">
                {loading ? (
                  <Sentry color="#0882df" size={16} speed={1} animating={true} />
                ) : (
                  summary.completion
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Orders list */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b]">
              Orders List
            </div>
            <div className="text-[12px] text-[#888889]">
              Manage all order here
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-[240px]">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applySearch();
                }}
                placeholder="Search by Order ID"
                className="w-full h-[44px] rounded-[12px] border border-[#eff1f8] bg-[#f8f8fa] pl-3 pr-12 text-[13px] text-[#070f1b] outline-none focus:border-[#0882df]/40"
              />
              <button
                type="button"
                onClick={applySearch}
                disabled={searching}
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[8px] flex items-center justify-center hover:bg-white disabled:opacity-50"
              >
                {searching ? (
                  <Icon
                    icon="mdi:loading"
                    className="text-[20px] text-[#0882df] animate-spin"
                  />
                ) : (
                  <img src={ICONS.search} alt="search" className="w-[18px] h-[18px]" />
                )}
              </button>
            </div>

            <div className="relative w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA]"
              >
                <img src={ICONS.filter} alt="filter" className="w-5 h-5" />
                <span>Filters</span>
                {(deliveryFilter !== "All" ||
                  serviceTypeFilter !== "All" ||
                  routeStatusFilter !== "All") && (
                  <span className="w-2 h-2 rounded-full bg-[#0882df]" />
                )}
              </button>

              <RouteDetailsFiltersPopover
                open={filtersOpen}
                onOpenChange={setFiltersOpen}
                statusValue={deliveryFilter}
                serviceTypeValue={serviceTypeFilter}
                routeStatusValue={routeStatusFilter}
                onApply={(next) => {
                  setPage(1);
                  setDeliveryFilter(next.status);
                  setServiceTypeFilter(next.serviceType);
                  setRouteStatusFilter(next.routeStatus);
                }}
              />
            </div>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {(loading || tableLoading || searching) && (
            <div className="py-8 flex items-center justify-center">
              <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
            </div>
          )}
          {!(loading || tableLoading || searching) && orderRows.map((o, idx) => {
            const s = deliveryStatusStyle[o.deliveryStatus];
            const rs = routeStatusStyle[o.routeStatus];
            return (
              <div
                key={`${o.orderId}-${idx}`}
                className="border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[13px] text-[#888889]">Order ID</div>
                    <div className="text-[14px] text-[#070f1b]">
                      {o.orderId}
                    </div>
                    {o.orderDate && (
                      <div className="text-[11px] text-[#888889] mt-0.5">
                        {o.orderDate}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div
                      className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px]"
                      style={{ background: rs.bg, color: rs.text }}
                    >
                      {o.routeStatus}
                    </div>
                    <div
                      className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px]"
                      style={{ background: s.bg, color: s.text }}
                    >
                      {o.deliveryStatus}
                    </div>
                  </div>
                </div>

                {o.pickupContact && (
                  <div className="mt-3">
                    <div className="text-[13px] text-[#888889]">Pickup Contact</div>
                    <div className="text-[14px] text-[#070f1b]">
                      {o.pickupContact}
                    </div>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px] text-[#888889]">
                  <div className="flex items-center gap-2">
                    <Icon icon="mdi:map-marker" className="text-[16px]" />
                    {o.pickupLocation}
                  </div>
                  <div className="flex items-center gap-2">
                    <Icon icon="mdi:map-marker" className="text-[16px]" />
                    {o.dropLocation}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`./orders/${encodeURIComponent(o.orderId)}`)
                  }
                  className="mt-4 w-full border border-[#eff1f8] rounded-[12px] h-[44px] flex items-center justify-center gap-2 text-[14px] text-[#0882df]"
                >
                  <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
                  View Details
                </button>
              </div>
            );
          })}
          {!(loading || tableLoading || searching) && orderRows.length === 0 && (
            <div className="text-center text-[14px] text-[#888889] py-6">
              No orders found
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="mt-4 hidden lg:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={orderRows}
              responsive
              progressPending={loading || tableLoading || searching}
              progressComponent={
                <div className="py-10 flex items-center justify-center">
                  <Sentry color="#2b5aac" size={32} speed={1} animating={true} />
                </div>
              }
              className="modern-data-table"
              noDataComponent={
                <div className="text-center py-5 flex flex-col items-center justify-center">
                  <Icon
                    icon="mdi:package-variant"
                    style={{
                      fontSize: "48px",
                      color: "#888889",
                      marginBottom: "16px",
                    }}
                  />
                  <p style={{ color: "#888889", fontSize: "16px" }}>
                    No orders found
                  </p>
                </div>
              }
            />
          </div>
        </div>

        {/* Footer pagination */}
        <div className="mt-4 flex items-center justify-between">
          <div className="text-[14px] text-[#070f1b] italic">
            {totalOrders === 0
              ? "Showing 0-0 of 0"
              : `Showing ${startIdx + 1}-${endIdx} of ${totalOrders}`}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1 || tableLoading}
              className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Previous page"
            >
              <Icon icon="mdi:chevron-left" className="text-[20px] text-[#070f1b]" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages || tableLoading}
              className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Next page"
            >
              <Icon icon="mdi:chevron-right" className="text-[20px] text-[#070f1b]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteDetailsScreen;
