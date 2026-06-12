import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { ICONS } from "@/contants/icons";
import {
  OrdersStatusPopover,
  type OrderDeliveryStatus,
  type OrderDeliveryStatusFilter,
} from "@/components/ui/filters-popover";
import EmailIcon from "@/components/svg-component/EmailIcon";
import PhoneIcon from "@/components/svg-component/PhoneIcon";
import CarIcon from "@/components/svg-component/CarIcon";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import toast from "react-hot-toast";
import { Sentry } from "react-activity";
import { IMAGES } from "@/contants/images";

type DriverStatus = "On Route" | "Offline" | "Available";

type DriverProfile = {
  id: string;
  driverNo: string;
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  status: DriverStatus;
  avatar: string;
};

type DriverRowFromList = {
  id: string;
  driverNo: string;
  name: string;
  vehicleType: string;
};

type DriverOrderRow = {
  id: string;
  customerName: string;
  customerEmail: string;
  pickupLocation: string;
  dropLocation: string;
  status: OrderDeliveryStatus;
  orderCreatedOn: Date;
};

const statusPill = (status: OrderDeliveryStatus) => {
  switch (status) {
    case "Driver Assigned":
      return { bg: "bg-[#eff1f8]", text: "text-[#462dba]" };
    case "Pickup Completed":
      return { bg: "bg-[#f8f8fa]", text: "text-[#0882df]" };
    case "Scheduled":
      return { bg: "bg-[#fff8ed]", text: "text-[#ffa600]" };
    case "Delivery Completed":
      return { bg: "bg-[#ebfdfb]", text: "text-[#01daae]" };
    default:
      return { bg: "bg-[#f8f8fa]", text: "text-[#888889]" };
  }
};

const StatCard: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => {
  return (
    <div className="bg-[#f8f8fa] rounded-[14px] px-4 pt-4 pb-3">
      <div className="text-[11px] text-[#888889] leading-[16.5px]">{label}</div>
      <div className="text-[28px] font-bold text-[#070f1b] leading-[42px] mt-1">
        {value}
      </div>
    </div>
  );
};

const DriverDetails: React.FC = () => {
  const { driverId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const stateDriver = (location.state as { driver?: DriverRowFromList } | null)
    ?.driver;

  const PER_PAGE = 10;

  const [driverLoading, setDriverLoading] = React.useState(true);
  const [tableLoading, setTableLoading] = React.useState(false);
  const [searching, setSearching] = React.useState(false);
  const [driverData, setDriverData] = React.useState<DriverProfile | null>(null);
  const [ordersData, setOrdersData] = React.useState<DriverOrderRow[]>([]);
  const [page, setPage] = React.useState(1);
  const [totalOrders, setTotalOrders] = React.useState(0);
  const initialDoneRef = React.useRef(false);
  // Server-side search by Order ID (exact match) — `search` is the input value,
  // `appliedSearchRef` is the term actually sent (committed on the search button / Enter).
  const [search, setSearch] = React.useState("");
  const appliedSearchRef = React.useRef("");
  const [statusPopoverOpen, setStatusPopoverOpen] = React.useState(false);
  const [selectedStatus, setSelectedStatus] = React.useState<OrderDeliveryStatusFilter>("All");

  const { handle_get_driver_by_id_req } = HandleApiRequest();

  // Transform API driver data to DriverProfile format
  const transformDriverData = (apiDriver: any): DriverProfile => {
    return {
      id: apiDriver._id || apiDriver.external_driver_id || '',
      driverNo: apiDriver.driver_no || apiDriver.external_driver_id || 'N/A',
      name: apiDriver.name || `${apiDriver.first_name || ''} ${apiDriver.last_name || ''}`.trim() || 'N/A',
      email: apiDriver.email || 'N/A',
      phone: apiDriver.phone || 'N/A',
      vehicleType: apiDriver.vehicle || 'N/A',
      status: "Available", // Default status as API might not have this field
      avatar: apiDriver.profile_picture || IMAGES.Avatar1
    };
  };

  // Transform API order data to DriverOrderRow format
  const transformOrderData = (apiOrder: any): DriverOrderRow & { complete_order_details?: any } => {
    const mapStatus = (status: string): OrderDeliveryStatus => {
      switch (status) {
        case "DriverAssigned":
          return "Driver Assigned";
        case "PickupCompleted":
          return "Pickup Completed";
        case "DeliveryCompleted":
          return "Delivery Completed";
        case "Scheduled":
        default:
          return "Scheduled";
      }
    };

    return {
      id: apiOrder.external_order_id || apiOrder._id,
      customerName: apiOrder.customer_name || 'N/A',
      customerEmail: apiOrder.customer_email || 'N/A',
      pickupLocation: apiOrder.pickup_location || 'N/A',
      dropLocation: apiOrder.drop_location || 'N/A',
      status: mapStatus(apiOrder.order_status),
      orderCreatedOn: new Date(apiOrder.order_created_on || apiOrder.created_at),
      complete_order_details: apiOrder.complete_order_details // Preserve the complete order details
    };
  };

  const fetchDriverData = React.useCallback(
    async (searchMode = false) => {
      if (!driverId) return;

      try {
        if (searchMode) setSearching(true);
        else if (!initialDoneRef.current) setDriverLoading(true); // full driver card only on first load
        else setTableLoading(true); // page/status/search change → orders table loader only

        // Prepare filter data (server-side pagination + search + status filter)
        const filterData: any = {
          id: driverId,
          page,
          limit: PER_PAGE,
          search: appliedSearchRef.current,
        };

        // Add status filter
        if (selectedStatus && selectedStatus !== "All") {
          const statusMapping = {
            "Driver Assigned": "DriverAssigned",
            "Pickup Completed": "PickupCompleted",
            "Delivery Completed": "DeliveryCompleted",
            "Scheduled": "Scheduled"
          };
          filterData.status = statusMapping[selectedStatus as keyof typeof statusMapping] || selectedStatus;
        }

        const response = await handle_get_driver_by_id_req(filterData);

        if (response.success && response.body) {
          const { driver, orders, pagination } = response.body;

          if (driver) {
            setDriverData(transformDriverData(driver));
          }

          if (Array.isArray(orders)) {
            setOrdersData(orders.map(transformOrderData));
          }

          // Set pagination info
          if (pagination) {
            setTotalOrders(pagination.totalOrders || 0);
          }
        } else {
          // Fallback to state driver if API fails and it's the first load
          if (!initialDoneRef.current && stateDriver) {
            setDriverData({
              id: stateDriver.id,
              driverNo: stateDriver.driverNo,
              name: stateDriver.name,
              email: 'N/A',
              phone: 'N/A',
              vehicleType: stateDriver.vehicleType,
              status: "Available",
              avatar: IMAGES.Avatar1
            });
          }
          toast.error(response.message || "Failed to fetch driver data.");
        }
      } catch (error) {
        toast.error("An error occurred while fetching driver data.");
      } finally {
        initialDoneRef.current = true;
        setDriverLoading(false);
        setTableLoading(false);
        setSearching(false);
      }
    },
    [driverId, page, selectedStatus]
  );

  // Fetch on mount and whenever page / status filter changes (uses last applied search)
  React.useEffect(() => {
    fetchDriverData();
  }, [fetchDriverData]);

  // Commit the search term and fetch from the server (icon click / Enter).
  const applySearch = () => {
    appliedSearchRef.current = search.trim();
    if (page !== 1) setPage(1); // page change triggers the fetch effect
    else fetchDriverData(true);
  };

  const driver = driverData;

  // Orders are already filtered (status/search) and paginated by the backend.
  const orders = ordersData;
  const filteredOrders = orders;

  // Page-based pagination metadata (server-side).
  const totalPages = Math.max(1, Math.ceil(totalOrders / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = totalOrders === 0 ? -1 : (safePage - 1) * PER_PAGE;
  const endIdx = Math.min(startIdx + orders.length, totalOrders);

  // Calculate stats from actual orders data
  const calculateStats = () => {
    const totalDeliveries = orders.filter(o => o.status === "Delivery Completed").length;
    const totalOrders = orders.length;
    const onTimeRate = totalOrders > 0 ? Math.round((totalDeliveries / totalOrders) * 100) : 0;

    const today = new Date();
    const todayString = today.toDateString();

    const todayDeliveries = orders.filter(o => {
      if (o.status !== "Delivery Completed") return false;

      // Access complete_order_details from the raw order object
      const orderDetails = (o as any).complete_order_details;
      if (orderDetails && orderDetails.DeliveryDeparture) {
        const deliveryDate = new Date(orderDetails.DeliveryDeparture);
        return deliveryDate.toDateString() === todayString;
      }

      // Fallback to PODcompletion if DeliveryDeparture not available
      if (orderDetails && orderDetails.PODcompletion) {
        const deliveryDate = new Date(orderDetails.PODcompletion);
        return deliveryDate.toDateString() === todayString;
      }

      // Last fallback to order creation date
      const orderDate = new Date(o.orderCreatedOn);
      return orderDate.toDateString() === todayString;
    }).length;

    return {
      onTimeRate: `${onTimeRate}%`,
      totalDeliveries: totalDeliveries.toString(),
      todayDeliveries: todayDeliveries.toString(),
      brandingScore: "N/A" // Static for now
    };
  };

  const stats = calculateStats();

  const columns = React.useMemo(
    () => [
      {
        name: "Order ID",
        minWidth: "140px",
        cell: (row: DriverOrderRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.id}</div>
        ),
      },
      {
        name: "Customer Name",
        minWidth: "210px",
        cell: (row: DriverOrderRow) => (
          <div className="min-w-0">
            <div className="text-[14px] text-[#070f1b] leading-[21px] truncate">
              {row.customerName}
            </div>
            <div className="text-[11px] text-[#888889] leading-[16.5px] truncate">
              {row.customerEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Pickup Location",
        minWidth: "180px",
        cell: (row: DriverOrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="break-words">{row.pickupLocation}</span>
          </div>
        ),
      },
      {
        name: "Drop Location",
        minWidth: "200px",
        cell: (row: DriverOrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="break-words">{row.dropLocation}</span>
          </div>
        ),
      },
      {
        name: "Delivery Status",
        minWidth: "170px",
        cell: (row: DriverOrderRow) => {
          const pill = statusPill(row.status);
          return (
            <div
              className={[
                pill.bg,
                pill.text,
                "w-[130px] h-[30px] rounded-full flex items-center justify-center text-[12px]",
              ].join(" ")}
            >
              {row.status}
            </div>
          );
        },
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: DriverOrderRow) => (
          <button
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
            onClick={() => navigate(`/admin/routes/details/${driverId}/orders/${row.id}`)}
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
    <div className="flex flex-col gap-4">
      {/* Header */}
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
          <div className="text-[20px] font-bold text-[#070f1b]">
            Driver Detailed Overview
          </div>
          <div className="text-[14px] text-[#888889]">
            Complete overview of driver performance, current route status, and
            operational activity.
          </div>
        </div>
      </div>

      {driverLoading ? (
        <div className="py-16 flex items-center justify-center">
          <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
        </div>
      ) : !driver ? (
        <div className="flex flex-col items-center justify-center py-12">
          <img src={ICONS.information} alt="info" className="w-12 h-12 opacity-70 mb-4" />
          <p className="text-[16px] text-[#888889]">Driver not found</p>
        </div>
      ) : (
        <>
      {/* Driver card */}
      <div className="bg-gradient-to-b from-[#0882df] to-[#0663a8] rounded-[14px] p-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-[24px] font-bold text-white leading-[36px]">
              {driver.name}
            </div>
            <div className="px-3 py-1 rounded-full bg-white/20 text-[11px] text-white">
              ID: {driver.driverNo}
            </div>
          </div>

          <div className="opacity-90 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-6 text-[13px] text-white">
              {driver.email !== 'N/A' && (
                <div className="flex items-center gap-2">
                  <EmailIcon fill="#FFFFFF" />
                  <span>{driver.email}</span>
                </div>
              )}
              {driver.phone !== 'N/A' && (
                <div className="flex items-center gap-2">
                  <PhoneIcon fill="#FFFFFF" />
                  <span>{driver.phone}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-[13px] text-white">
              <CarIcon fill="#FFFFFF" />
              <span>{`Vehicle: ${driver.vehicleType}`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="On-Time Rate" value={stats.onTimeRate} />
        <StatCard label="Total Deliveries" value={stats.totalDeliveries} />
        <StatCard label="Branding Score" value={stats.brandingScore} />
        <StatCard label="Today's Delivery" value={stats.todayDeliveries} />
      </div>

      {/* Orders List */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">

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
                  className="w-full h-10 rounded-[10px] border border-black/5 bg-[#f8f8fa] pl-3 pr-11 text-[13px] outline-none focus:border-[#0882df]/40"
                />
                <button
                  type="button"
                  onClick={applySearch}
                  disabled={searching}
                  aria-label="Search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-[8px] flex items-center justify-center hover:bg-black/5 disabled:opacity-50"
                >
                  {searching ? (
                    <Icon icon="mdi:loading" className="text-[18px] text-[#0882df] animate-spin" />
                  ) : (
                    <img src={ICONS.search} alt="search" className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStatusPopoverOpen((v) => !v)}
                  className="h-10 px-[10px] rounded-[10px] bg-[#f8f8fa] border border-black/5 flex items-center gap-2 w-full sm:w-auto justify-center"
                >
                  <img
                    src={ICONS.filter}
                    alt="filter"
                    className="w-[18px] h-[18px]"
                  />
                  <span className="text-[13px] font-medium text-[#888889]">
                    Status: {selectedStatus}
                  </span>
                </button>
                <OrdersStatusPopover
                  open={statusPopoverOpen}
                  onOpenChange={setStatusPopoverOpen}
                  onSelect={(status) => {
                    setPage(1);
                    setSelectedStatus(status);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
            {(tableLoading || searching) ? (
              <div className="flex items-center justify-center py-10">
                <Sentry color="#2b5aac" size={32} speed={1} animating={true} />
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={filteredOrders}
                responsive
                className="modern-data-table"
                noDataComponent={
                  <div className="text-center py-5 flex flex-col items-center justify-center">
                    <img
                      src={ICONS.information}
                      alt="info"
                      className="w-10 h-10 opacity-70 mb-3"
                    />
                    <p style={{ color: "#888889", fontSize: "16px" }}>
                      No orders found
                    </p>
                  </div>
                }
              />
            )}
          </div>

          {/* Mobile cards */}
          <div className="md:hidden flex flex-col gap-3">
            {(tableLoading || searching) ? (
              <div className="py-8 flex items-center justify-center">
                <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
              </div>
            ) : (
              filteredOrders.map((o) => {
                const pill = statusPill(o.status);
                return (
                  <div
                    key={`${o.id}-${o.customerEmail}`}
                    className="border border-[#eff1f8] rounded-[14px] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#070f1b]">
                          {o.id}
                        </div>
                        <div className="text-[12px] text-[#888889] mt-1 truncate">
                          {o.customerName} • {o.customerEmail}
                        </div>
                      </div>
                      <div
                        className={[
                          pill.bg,
                          pill.text,
                          "shrink-0 px-3 py-1 rounded-full text-[12px]",
                        ].join(" ")}
                      >
                        {o.status}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-col gap-2 text-[13px] text-[#888889]">
                      <div className="flex items-center gap-2">
                        <img
                          src={ICONS.mapMarkerIcon}
                          alt="loc"
                          className="w-4 h-4"
                        />
                        <span className="truncate">{o.pickupLocation}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <img
                          src={ICONS.mapMarkerIcon}
                          alt="loc"
                          className="w-4 h-4"
                        />
                        <span className="truncate">{o.dropLocation}</span>
                      </div>
                    </div>

                    <button
                      className="mt-4 flex items-center gap-2 text-[14px] text-[#0882df]"
                      onClick={() => navigate(`/admin/routes/details/${driverId}/orders/${o.id}`)}
                    >
                      <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
                      View Details
                    </button>
                  </div>
                );
              })
            )}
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
        </>
      )}
    </div>
  );
};

export default DriverDetails;
