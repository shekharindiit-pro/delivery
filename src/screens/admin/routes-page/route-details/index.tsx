import React from "react";
import { useNavigate, useParams } from "react-router-dom";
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

type RouteStatus = "At Risk" | "Delayed" | "On Track" | "Completed";
type DeliveryStatus =
  | "Driver Assigned"
  | "Pickup Completed"
  | "Scheduled"
  | "Delivery Completed";

type OrderRow = {
  orderId: string;
  customerName: string;
  customerEmail: string;
  pickupLocation: string;
  dropLocation: string;
  deliveryStatus: DeliveryStatus;
  serviceType: ServiceType;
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

const RouteDetailsScreen: React.FC = () => {
  const { route } = useParams();
  const navigate = useNavigate();
  const routeId = route ?? "RT-101";
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [deliveryFilter, setDeliveryFilter] = React.useState<
    OrderDeliveryStatusFilter
  >("All");
  const [serviceTypeFilter, setServiceTypeFilter] =
    React.useState<ServiceTypeFilter>("All");

  // Dummy data (UI-only). Replace with API data when backend is ready.
  const routeSummary = {
    route: routeId,
    status: "At Risk" as RouteStatus,
    driverName: "Michelle Martinez",
    driverEmail: "michelle@gmail.com",
    driverAvatar: IMAGES.Avatar1,
    brandingScore: "100%",
    vehicleType: "Car",
    totalPackages: 95,
    undelivered: 42,
    completion: "56%",
  };

  const orders = React.useMemo<OrderRow[]>(
    () => [
      {
        orderId: "103.121525",
        customerName: "Michelle Martinez",
        customerEmail: "michelle@gmail.com",
        pickupLocation: "Downtown District",
        dropLocation: "City Center Square",
        deliveryStatus: "Driver Assigned",
        serviceType: "Dedicated Personnel",
      },
      {
        orderId: "103.456785",
        customerName: "Lucia Romero",
        customerEmail: "lucia@gmail.com",
        pickupLocation: "Westside Area",
        dropLocation: "Eastside District",
        deliveryStatus: "Pickup Completed",
        serviceType: "Linehaul",
      },
      {
        orderId: "103.121525",
        customerName: "Josh Jackson",
        customerEmail: "Josh47@gmail.com",
        pickupLocation: "Northside Plaza",
        dropLocation: "Uptown Marketplace",
        deliveryStatus: "Scheduled",
        serviceType: "Next-Day",
      },
      {
        orderId: "103.121525",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        deliveryStatus: "Delivery Completed",
        serviceType: "Regional Run",
      },
    ],
    []
  );

  const filteredOrders = React.useMemo(() => {
    return orders.filter((o) => {
      const statusOk =
        deliveryFilter === "All" || o.deliveryStatus === deliveryFilter;
      const serviceOk =
        serviceTypeFilter === "All" || o.serviceType === serviceTypeFilter;
      return statusOk && serviceOk;
    });
  }, [orders, deliveryFilter, serviceTypeFilter]);

  const columns = React.useMemo(
    () => [
      {
        name: "Order ID",
        selector: (row: OrderRow) => row.orderId,
        sortable: false,
        width: "140px",
        cell: (row: OrderRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.orderId}</div>
        ),
      },
      {
        name: "Customer Name",
        selector: (row: OrderRow) => row.customerName,
        sortable: false,
        minWidth: "220px",
        cell: (row: OrderRow) => (
          <div className="flex flex-col min-w-0">
            <div className="text-[14px] text-[#070f1b] leading-[20px] truncate">
              {row.customerName}
            </div>
            <div className="text-[11px] text-[#888889] leading-[16px] truncate">
              {row.customerEmail}
            </div>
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
            <Icon
              icon="mdi:map-marker"
              className="text-[16px] text-[#888889]"
            />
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
            <Icon
              icon="mdi:map-marker"
              className="text-[16px] text-[#888889]"
            />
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

  const topStatus = routeStatusStyle[routeSummary.status];

  return (
    <div className="flex flex-col gap-6">
      {/* Page heading */}
      <div>
        <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] leading-[30px]">
          Route Detailed Overview
        </div>
        <div className="text-[12px] sm:text-[14px] text-[#888889]">
          Monitor and manage all delivery routes
        </div>
      </div>

      {/* Summary card */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] min-w-0 truncate">
              {routeSummary.route}
            </div>
            <div
              className="h-[30px] px-5 rounded-full flex items-center justify-center text-[12px]"
              style={{ background: topStatus.bg, color: topStatus.text }}
            >
              {routeSummary.status}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-6 text-[13px] sm:text-[14px] text-[#070f1b] min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <Icon icon="mdi:account" className="text-[18px] text-[#0882df]" />
              <span className="text-[#070f1b]">{routeSummary.driverName}</span>
              <span className="text-[#888889] hidden sm:inline">•</span>
              <span className="text-[#888889] min-w-0 truncate max-w-[220px] sm:max-w-none">
                {routeSummary.driverEmail}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon
                icon="mdi:chart-bar"
                className="text-[18px] text-[#0882df]"
              />
              <span className="text-[#070f1b]">Branding Score:</span>
              <span className="text-[#01daae] font-semibold">
                {routeSummary.brandingScore}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon icon="mdi:car" className="text-[18px] text-[#0882df]" />
              <span className="text-[#070f1b]">Vehicle Type:</span>
              <span className="font-semibold">{routeSummary.vehicleType}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-[#f8f8fa] rounded-[12px] p-4 sm:p-5">
              <div className="text-[12px] text-[#888889]">Total Packages</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] mt-1">
                {routeSummary.totalPackages}
              </div>
            </div>
            <div className="bg-[#fff8ed] rounded-[12px] p-4 sm:p-5">
              <div className="text-[12px] text-[#ffa600]">Undelivered</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#ffa600] mt-1">
                {routeSummary.undelivered}
              </div>
            </div>
            <div className="bg-[#eff1f8] rounded-[12px] p-4 sm:p-5 sm:col-span-2 lg:col-span-1">
              <div className="text-[12px] text-[#0882df]">Completion</div>
              <div className="text-[20px] sm:text-[24px] font-bold text-[#0882df] mt-1">
                {routeSummary.completion}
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
              Orders List - {routeSummary.route}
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
          {filteredOrders.map((o, idx) => {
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
                  </div>
                  <div
                    className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: s.bg, color: s.text }}
                  >
                    {o.deliveryStatus}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-[13px] text-[#888889]">Customer</div>
                  <div className="text-[14px] text-[#070f1b]">
                    {o.customerName}
                  </div>
                  <div className="text-[11px] text-[#888889]">
                    {o.customerEmail}
                  </div>
                </div>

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
        </div>

        {/* Desktop table */}
        <div className="mt-4 hidden lg:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={filteredOrders}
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
