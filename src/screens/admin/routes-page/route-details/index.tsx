import React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import {
  OrderDeliveryStatusFilter,
  RouteDetailsFiltersPopover,
  ServiceTypeFilter,
  type ServiceType,
} from "@/components/ui/filters-popover";
import HandleApiRequest from "@common/methods/axios/handle_requests";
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
  const [loading, setLoading] = React.useState(true);
  const [driver, setDriver] = React.useState<any>(null);
  const [orders, setOrders] = React.useState<any[]>([]);
  const [summaryTotals, setSummaryTotals] = React.useState({
    totalPackages: 0,
    delivered: 0,
    undelivered: 0,
  });

  const { handle_get_driver_by_id_req } = HandleApiRequest();

  const fetchDriver = React.useCallback(async () => {
    if (!driverId) return;
    try {
      setLoading(true);
      const payload: any = { id: driverId, page: 1, limit: 100 };
      if (deliveryFilter !== "All") {
        payload.status = labelToEnum[deliveryFilter as DeliveryStatus];
      }
      const res = await handle_get_driver_by_id_req(payload);
      if (res.success) {
        setDriver(res.body.driver);
        setOrders(res.body.orders || []);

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
      setLoading(false);
    }
  }, [driverId, deliveryFilter]);

  React.useEffect(() => {
    fetchDriver();
  }, [fetchDriver]);

  // Keep the URL in sync with the active filters so they stay applied when
  // returning here (e.g. via the back button from an order's details).
  React.useEffect(() => {
    const params: Record<string, string> = {};
    if (deliveryFilter !== "All") params.status = deliveryFilter;
    if (serviceTypeFilter !== "All") params.serviceType = serviceTypeFilter;
    setSearchParams(params, { replace: true });
  }, [deliveryFilter, serviceTypeFilter, setSearchParams]);

  const orderRows = React.useMemo<OrderRow[]>(() => {
    return orders
      .map((o) => {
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
          serviceType: cod.ServiceName || "-",
        };
      })
      .filter((row) =>
        serviceTypeFilter === "All" ? true : row.serviceType === serviceTypeFilter
      );
  }, [orders, serviceTypeFilter]);

  const summary = React.useMemo(() => {
    const totalPackages = summaryTotals.totalPackages;
    const delivered = summaryTotals.delivered;
    const undelivered = summaryTotals.undelivered;
    const completionPct =
      totalPackages > 0 ? Math.round((delivered / totalPackages) * 100) : 0;
    const status = deriveRouteStatus(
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
      completion: `${completionPct}%`,
    };
  }, [driver, orders, summaryTotals]);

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

  if (loading) {
    return (
      <div className="loaderdiv">
        <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
      </div>
    );
  }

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
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] min-w-0 truncate">
              {summary.driverName}
            </div>
            <div
              className="h-[30px] px-5 rounded-full flex items-center justify-center text-[12px]"
              style={{ background: topStatus.bg, color: topStatus.text }}
            >
              {summary.status}
            </div>
          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-[#f8f8fa] rounded-[12px] p-4 sm:p-5">
              <div className="text-[12px] text-[#888889]">Total Packages</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] mt-1">
                {summary.totalPackages}
              </div>
            </div>
            <div className="bg-[#fff8ed] rounded-[12px] p-4 sm:p-5">
              <div className="text-[12px] text-[#ffa600]">Undelivered</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#ffa600] mt-1">
                {summary.undelivered}
              </div>
            </div>
            <div className="bg-[#eff1f8] rounded-[12px] p-4 sm:p-5 sm:col-span-2 lg:col-span-1">
              <div className="text-[12px] text-[#0882df]">Completion</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#0882df] mt-1">
                {summary.completion}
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

          <div className="relative w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="h-[44px] w-full sm:w-auto rounded-[12px] border border-[#eff1f8] px-4 flex items-center gap-2 text-[14px] text-[#888889] bg-[#F8F8FA]"
            >
              <img src={ICONS.filter} alt="filter" className="w-5 h-5" />
              <span>Filters</span>
              {(deliveryFilter !== "All" || serviceTypeFilter !== "All") && (
                <span className="w-2 h-2 rounded-full bg-[#0882df]" />
              )}
            </button>

            <RouteDetailsFiltersPopover
              open={filtersOpen}
              onOpenChange={setFiltersOpen}
              statusValue={deliveryFilter}
              serviceTypeValue={serviceTypeFilter}
              onApply={(next) => {
                setDeliveryFilter(next.status);
                setServiceTypeFilter(next.serviceType);
              }}
            />
          </div>
        </div>

        {/* Mobile cards */}
        <div className="mt-4 flex flex-col gap-3 lg:hidden">
          {orderRows.map((o, idx) => {
            const s = deliveryStatusStyle[o.deliveryStatus];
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
                  <div
                    className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: s.bg, color: s.text }}
                  >
                    {o.deliveryStatus}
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
          {orderRows.length === 0 && (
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
      </div>
    </div>
  );
};

export default RouteDetailsScreen;
