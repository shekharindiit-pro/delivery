import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { ICONS } from "@/contants/icons";
import {
  OrdersFiltersPopover,
  type OrderDeliveryStatus,
} from "@/components/ui/filters-popover";
import { useNavigate, useSearchParams } from "react-router-dom";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Loader } from "@/components";
import toast from "react-hot-toast";
import { Sentry } from "react-activity";

type NewOrderRow = {
  id: string;
  customerName: string;
  customerEmail: string;
  pickupContact: string;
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

const NewOrder: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = React.useState(
    () => Number(searchParams.get("page")) || 1
  );
  const perPage = 10;

  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [selectedStatus, setSelectedStatus] =
    React.useState<OrderDeliveryStatus | null>(
      () => (searchParams.get("status") as OrderDeliveryStatus) || null
    );
  const [selectedDate, setSelectedDate] = React.useState<
    "Today" | "This Week" | "This Month" | "Custom"
  >(
    () =>
      (searchParams.get("date") as
        | "Today"
        | "This Week"
        | "This Month"
        | "Custom") || "Today"
  );
  const [customDate, setCustomDate] = React.useState<string>(
    () => searchParams.get("customDate") || ""
  );
  const [pageLoadingFilter, setPageLoadingFilter] = React.useState(false);
  const [refreshLoading, setRefreshLoading] = React.useState(false);
  const [refreshDetailsLoading, setRefreshDetailsLoading] = React.useState(false);
  const [ordersLoading, setOrdersLoading] = React.useState(true);
  const [ordersData, setOrdersData] = React.useState<NewOrderRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [isInitialLoad, setIsInitialLoad] = React.useState(true);
  const [search, setSearch] = React.useState(
    () => searchParams.get("search") || ""
  );
  const appliedSearchRef = React.useRef(searchParams.get("search") || "");
  // Applied search keyword (for the active-filters chip).
  const [appliedSearch, setAppliedSearch] = React.useState(
    () => searchParams.get("search") || ""
  );

  const { handle_refresh_orders_req, handle_refresh_orders_details_req, handle_get_all_orders_req } = HandleApiRequest();

  // Transform API order data to NewOrderRow format
  const transformOrderData = (apiOrder: any): NewOrderRow => {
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
      pickupContact: (apiOrder.complete_order_details && apiOrder.complete_order_details.PContact) || '',
      pickupLocation: apiOrder.pickup_location || 'N/A',
      dropLocation: apiOrder.drop_location || 'N/A',
      status: mapStatus(apiOrder.order_status),
      orderCreatedOn: new Date(apiOrder.order_created_on || apiOrder.created_at)
    };
  };

  // Keep the URL in sync with the active filters/search/page so the listing
  // state can be restored when returning here (e.g. from order details).
  const syncUrlParams = () => {
    const params: Record<string, string> = {};
    if (page > 1) params.page = String(page);
    if (selectedStatus) params.status = selectedStatus;
    if (selectedDate !== "Today") params.date = selectedDate;
    if (customDate) params.customDate = customDate;
    if (appliedSearchRef.current) params.search = appliedSearchRef.current;
    setSearchParams(params, { replace: true });
  };

  const fetchAllOrders = async () => {
    try {
      syncUrlParams();

      // Prepare filter data
      const filterData: any = {
        page,
        perPage,
        search: appliedSearchRef.current,
      };

      // Add status filter
      if (selectedStatus) {
        filterData.status = selectedStatus === "Driver Assigned" ? "DriverAssigned"
          : selectedStatus === "Pickup Completed" ? "PickupCompleted"
            : selectedStatus === "Delivery Completed" ? "DeliveryCompleted"
              : "Scheduled";
      }

      // Add date filter
      if (selectedDate === "Custom" && customDate) {
        // For custom date, use the selected date as both from and to (full day)
        filterData.dateFilter = {
          type: selectedDate,
          customFromDate: customDate,
          customToDate: customDate
        };
      } else {
        filterData.dateFilter = {
          type: selectedDate
        };
      }

      const response = await handle_get_all_orders_req(filterData);

      if (response.success) {
        // Backend returns { orders, total, page, perPage, totalPages }
        const body = response.body || {};
        const ordersList = Array.isArray(body) ? body : body.orders;

        if (Array.isArray(ordersList)) {
          setOrdersData(ordersList.map(transformOrderData));
          setTotal(typeof body.total === "number" ? body.total : ordersList.length);
        } else {
          setOrdersData([]);
          setTotal(0);
        }
      } else {
        toast.error(response.message || "Failed to fetch orders.");
        setOrdersData([]);
        setTotal(0);
      }
    } catch (error) {
      toast.error("An error occurred while fetching orders.");
      setOrdersData([]);
      setTotal(0);
    } finally {
      setOrdersLoading(false);
      setPageLoadingFilter(false);

      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
  };

  // Fetch orders on mount and whenever filters or page change (server-side pagination)
  React.useEffect(() => {
    if (isInitialLoad) {
      setOrdersLoading(true);
    } else {
      setPageLoadingFilter(true);
    }
    fetchAllOrders();
  }, [selectedStatus, selectedDate, customDate, page]);

  // Search by Order ID — applied on Enter / icon click only
  const applySearch = () => {
    appliedSearchRef.current = search.trim();
    setAppliedSearch(search.trim());
    if (page !== 1) {
      setPage(1); // triggers the effect above
    } else {
      setPageLoadingFilter(true);
      fetchAllOrders();
    }
  };

  // Clear the applied search (from the active-filters chip).
  const clearSearch = () => {
    setSearch("");
    appliedSearchRef.current = "";
    setAppliedSearch("");
    if (page !== 1) {
      setPage(1);
    } else {
      setPageLoadingFilter(true);
      fetchAllOrders();
    }
  };

  const onRefreshOrders = async () => {
    try {
      setRefreshLoading(true);
      const response = await handle_refresh_orders_req({});

      if (response.success) {
        toast.success("Orders refreshed successfully.");
        // Refresh the data after successful refresh
        await fetchAllOrders();
      } else {
        toast.error(response.message || "Failed to refresh orders.");
      }
    } catch (error) {
      toast.error("An error occurred while refreshing orders.");
    } finally {
      setRefreshLoading(false);
    }
  };

  const onRefreshOrdersDetails = async () => {
    try {
      setRefreshDetailsLoading(true);
      const response = await handle_refresh_orders_details_req({});

      if (response.success) {
        toast.success("Order details refreshed successfully.");
        // Refresh the data after successful refresh
        await fetchAllOrders();
      } else {
        toast.error(response.message || "Failed to refresh order details.");
      }
    } catch (error) {
      toast.error("An error occurred while refreshing order details.");
    } finally {
      setRefreshDetailsLoading(false);
    }
  };

  // Data is already paginated by the backend (filtering + paging done server-side)
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = total === 0 ? -1 : (safePage - 1) * perPage;
  const endIdx = Math.min(startIdx + ordersData.length, total);
  const pagedData = ordersData;

  const columns = React.useMemo(
    () => [
      {
        name: "Order ID",
        width: "140px",
        cell: (row: NewOrderRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.id}</div>
        ),
      },
      {
        name: "Pickup Contact",
        width: "170px",
        cell: (row: NewOrderRow) => (
          <div className="text-[14px] text-[#070f1b] truncate">
            {row.pickupContact || "-"}
          </div>
        ),
      },
      {
        name: "Pickup Location",
        minWidth: "220px",
        cell: (row: NewOrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="break-words">{row.pickupLocation}</span>
          </div>
        ),
      },
      {
        name: "Drop Location",
        minWidth: "220px",

        cell: (row: NewOrderRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="break-words">{row.dropLocation}</span>
          </div>
        ),
      },
      {
        name: "Status",
        minWidth: "170px",
        cell: (row: NewOrderRow) => {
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
        cell: (row: NewOrderRow) => (
          <button
            type="button"
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
            onClick={() => navigate(`/admin/orders/${row.id}`)}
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
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="text-[20px] font-bold text-[#070f1b]">
                New Orders Management
              </div>
              <div className="text-[14px] text-[#888889]">Manage your orders</div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-full sm:w-[240px]">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") applySearch();
                  }}
                  placeholder="Search by Order ID"
                  className="w-full h-10 rounded-[10px] border border-black/5 bg-[#f8f8fa] pl-3 pr-10 text-[13px] outline-none focus:border-[#0882df]/40"
                />
                <button
                  type="button"
                  onClick={applySearch}
                  disabled={pageLoadingFilter}
                  aria-label="Search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-[8px] flex items-center justify-center hover:bg-black/5 disabled:opacity-50"
                >
                  {pageLoadingFilter ? (
                    <Icon icon="mdi:loading" className="text-[18px] text-[#0882df] animate-spin" />
                  ) : (
                    <img src={ICONS.search} alt="search" className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>

              {/* <button
                type="button"
                onClick={onRefreshOrders}
                disabled={refreshLoading}
                className="h-10 px-3 rounded-[10px] bg-[#f8f8fa] border border-black/5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon
                  icon="mdi:refresh"
                  className={`text-[18px] text-[#888889] ${refreshLoading ? 'animate-spin' : ''}`}
                />
                <span className="text-[13px] font-medium text-[#888889]">
                  Get New Orders
                </span>
              </button> */}
              
              {/* <button
                type="button"
                onClick={onRefreshOrdersDetails}
                disabled={refreshDetailsLoading}
                className="h-10 px-3 rounded-[10px] bg-[#f8f8fa] border border-black/5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon
                  icon="mdi:refresh"
                  className={`text-[18px] text-[#888889] ${refreshDetailsLoading ? 'animate-spin' : ''}`}
                />
                <span className="text-[13px] font-medium text-[#888889]">
                  Refresh Orders Status
                </span>
              </button> */}
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className="h-10 px-3 rounded-[10px] bg-[#f8f8fa] border border-black/5 flex items-center gap-2"
                >
                  <img
                    src={ICONS.filter}
                    alt="filter"
                    className="w-[18px] h-[18px]"
                  />
                  <span className="text-[13px] font-medium text-[#888889]">
                    Filters
                  </span>
                  {(selectedStatus || selectedDate !== "Today") && (
                    <span className="w-2 h-2 bg-[#0882df] rounded-full"></span>
                  )}
                </button>
                <OrdersFiltersPopover
                  open={filtersOpen}
                  onOpenChange={setFiltersOpen}
                  statusValue={selectedStatus ?? "All"}
                  dateValue={selectedDate}
                  onApply={({ status, date, customDate: filterCustomDate }) => {
                    setSelectedStatus(status === "All" ? null : status);
                    setSelectedDate(date);
                    setCustomDate(filterCustomDate || "");
                    setPage(1);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Active Filters Display — only when a non-default filter is applied */}
          {(selectedStatus || selectedDate !== "Today" || appliedSearch) && (
          <div className="flex flex-wrap items-center gap-2 p-3 bg-[#f8f8fa] rounded-[10px] border border-[#eff1f8]">
            <span className="text-[13px] font-medium text-[#070f1b]">Active filters:</span>
            {appliedSearch && (
              <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-[6px] border border-[#eff1f8]">
                <span className="text-[12px] text-[#888889]">Search:</span>
                <span className="text-[12px] font-medium text-[#070f1b]">{appliedSearch}</span>
                <button
                  onClick={clearSearch}
                  className="ml-1 text-[#888889] hover:text-[#f04949]"
                >
                  <Icon icon="mdi:close" className="text-[14px]" />
                </button>
              </div>
            )}
            {selectedStatus && (
              <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-[6px] border border-[#eff1f8]">
                <span className="text-[12px] text-[#888889]">Status:</span>
                <span className="text-[12px] font-medium text-[#070f1b]">{selectedStatus}</span>
                <button
                  onClick={() => setSelectedStatus(null)}
                  className="ml-1 text-[#888889] hover:text-[#f04949]"
                >
                  <Icon icon="mdi:close" className="text-[14px]" />
                </button>
              </div>
            )}
            <div className="flex items-center gap-1 px-2 py-1 bg-white rounded-[6px] border border-[#eff1f8]">
              <span className="text-[12px] text-[#888889]">Date:</span>
              <span className="text-[12px] font-medium text-[#070f1b]">
                {selectedDate === "Custom" && customDate
                  ? new Date(customDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                  })
                  : selectedDate
                }
              </span>
              {selectedDate !== "Today" && (
                <button
                  onClick={() => {
                    setSelectedDate("Today");
                    setCustomDate("");
                  }}
                  className="ml-1 text-[#888889] hover:text-[#f04949]"
                >
                  <Icon icon="mdi:close" className="text-[14px]" />
                </button>
              )}
            </div>
            {(selectedStatus || selectedDate !== "Today" || appliedSearch) && (
              <button
                onClick={() => {
                  const hadFilters = selectedStatus || selectedDate !== "Today";
                  setSelectedStatus(null);
                  setSelectedDate("Today");
                  setCustomDate("");
                  setSearch("");
                  appliedSearchRef.current = "";
                  setAppliedSearch("");
                  // If only the search was active, the filter effect won't fire — fetch directly.
                  if (!hadFilters) {
                    if (page !== 1) setPage(1);
                    else {
                      setPageLoadingFilter(true);
                      fetchAllOrders();
                    }
                  }
                }}
                className="text-[12px] text-[#f04949] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
          )}

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden bg-white">
            {refreshLoading || refreshDetailsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="flex items-center gap-2 text-[14px] text-[#888889]">
                  <Loader />
                  <span>{refreshLoading ? 'Refreshing orders...' : 'Refreshing order details...'}</span>
                </div>
              </div>
            ) : ordersLoading || pageLoadingFilter ? (
              <div className="flex items-center justify-center py-10">
                <Sentry color="#2b5aac" size={32} speed={1} animating={true} />
              </div>
            ) : (
              <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
                <DataTable
                  columns={columns}
                  data={pagedData}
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
              </div>
            )}
          </div>

          {/* Mobile list */}
          <div className="md:hidden flex flex-col gap-3">
            {refreshLoading || refreshDetailsLoading ? (
              <div className="bg-white border border-[#eff1f8] rounded-[14px] p-8 flex items-center justify-center gap-2 text-[14px] text-[#888889]">
                <Loader />
                <span>{refreshLoading ? 'Refreshing orders...' : 'Refreshing order details...'}</span>
              </div>
            ) : ordersLoading || pageLoadingFilter ? (
              <div className="py-8 flex items-center justify-center">
                <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
              </div>
            ) : (
              pagedData.map((o) => {
                const pill = statusPill(o.status);
                return (
                  <div
                    key={`${o.id}-${o.customerEmail}`}
                    className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#070f1b]">
                          {o.id}
                        </div>
                        {o.pickupContact && (
                          <div className="text-[11px] text-[#888889] mt-1 truncate">
                            Pickup Contact: {o.pickupContact}
                          </div>
                        )}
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
                      type="button"
                      className="mt-4 flex items-center gap-2 text-[14px] text-[#0882df]"
                      onClick={() => navigate(`/admin/orders/${o.id}`)}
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
          <div className="flex items-center justify-between">
            <div className="text-[14px] text-[#070f1b] italic">
              {total === 0
                ? "Showing 0-0 of 0"
                : `Showing ${startIdx + 1}-${endIdx} of ${total}`}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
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
                disabled={safePage === totalPages}
                className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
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
  );
};

export default NewOrder;
