import React, { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { ICONS } from "@/contants/icons";
import {
  OrdersStatusPopover,
  OrderDeliveryStatus,
  OrderDeliveryStatusFilter,
} from "@/components/ui/filters-popover";

interface Order {
  orderId: string;
  customerName: string;
  customerEmail: string;
  pickupLocation: string;
  dropLocation: string;
  deliveryStatus: OrderDeliveryStatus;
}

const VpopsRouteDetails: React.FC = () => {
  const { routeId } = useParams<{ siteName: string; routeId: string }>();
  const navigate = useNavigate();
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<
    OrderDeliveryStatusFilter
  >("All");

  // Route data - in a real app, this would come from an API
  const routeData = useMemo(() => {
    const routes: Record<
      string,
      {
        routeId: string;
        driverName: string;
        driverEmail: string;
        brandingScore: number;
        vehicleType: string;
        totalPackages: number;
        undelivered: number;
        completion: number;
        status: "At Risk" | "On Track" | "Completed";
      }
    > = {
      "RT-101": {
        routeId: "RT-101",
        driverName: "Michelle Martinez",
        driverEmail: "michelle@gmail.com",
        brandingScore: 100,
        vehicleType: "Car",
        totalPackages: 95,
        undelivered: 42,
        completion: 56,
        status: "At Risk",
      },
      "RT-102": {
        routeId: "RT-102",
        driverName: "Lucia Romero",
        driverEmail: "lucia@gmail.com",
        brandingScore: 95,
        vehicleType: "SUV",
        totalPackages: 82,
        undelivered: 8,
        completion: 90,
        status: "On Track",
      },
      "RT-103": {
        routeId: "RT-103",
        driverName: "Josh Jackson",
        driverEmail: "josh47@gmail.com",
        brandingScore: 92,
        vehicleType: "Truck",
        totalPackages: 65,
        undelivered: 13,
        completion: 80,
        status: "On Track",
      },
      "RT-104": {
        routeId: "RT-104",
        driverName: "Timothy Smith",
        driverEmail: "tim23@gmail.com",
        brandingScore: 98,
        vehicleType: "Car",
        totalPackages: 90,
        undelivered: 18,
        completion: 80,
        status: "On Track",
      },
      "RT-105": {
        routeId: "RT-105",
        driverName: "Alice Smith",
        driverEmail: "alsith23@gmail.com",
        brandingScore: 88,
        vehicleType: "Bike",
        totalPackages: 72,
        undelivered: 0,
        completion: 100,
        status: "Completed",
      },
    };

    return routes[routeId || ""] || routes["RT-101"];
  }, [routeId]);

  // Orders data
  const ordersData = useMemo<Order[]>(
    () => [
      {
        orderId: "103.121525",
        customerName: "Michelle Martinez",
        customerEmail: "michelle@gmail.com",
        pickupLocation: "Downtown District",
        dropLocation: "City Center Square",
        deliveryStatus: "Driver Assigned",
      },
      {
        orderId: "103.456785",
        customerName: "Lucia Romero",
        customerEmail: "lucia@gmail.com",
        pickupLocation: "Westside Area",
        dropLocation: "Eastside District",
        deliveryStatus: "Pickup Completed",
      },
      {
        orderId: "103.121525",
        customerName: "Josh Jackson",
        customerEmail: "Josh47@gmail.com",
        pickupLocation: "Northside Plaza",
        dropLocation: "Uptown Marketplace",
        deliveryStatus: "Scheduled",
      },
      {
        orderId: "103.121525",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        deliveryStatus: "Delivery Completed",
      },
      {
        orderId: "103.789012",
        customerName: "Sarah Johnson",
        customerEmail: "sarah@gmail.com",
        pickupLocation: "Central Park",
        dropLocation: "Main Street",
        deliveryStatus: "Driver Assigned",
      },
      {
        orderId: "103.345678",
        customerName: "David Brown",
        customerEmail: "david@gmail.com",
        pickupLocation: "Riverside",
        dropLocation: "Lakeside",
        deliveryStatus: "Pickup Completed",
      },
    ],
    []
  );

  // Filter orders by status
  const filteredOrders = useMemo(() => {
    if (selectedStatus === "All") return ordersData;
    return ordersData.filter(
      (order) => order.deliveryStatus === selectedStatus
    );
  }, [ordersData, selectedStatus]);

  // Get status badge styling
  const getStatusBadgeStyle = (status: OrderDeliveryStatus) => {
    switch (status) {
      case "Driver Assigned":
        return "bg-[#e8d5ff] text-[#7c3aed]";
      case "Pickup Completed":
        return "bg-[#dbeafe] text-[#1e40af]";
      case "Scheduled":
        return "bg-[#fef3c7] text-[#d97706]";
      case "Delivery Completed":
        return "bg-[#d1fae5] text-[#065f46]";
      default:
        return "bg-[#f3f4f6] text-[#6b7280]";
    }
  };

  // DataTable columns for desktop view
  const columns = useMemo(
    () => [
      {
        name: "Order ID",
        selector: (row: Order) => row.orderId,
        sortable: false,
        minWidth: "120px",
        cell: (row: Order) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
            {row.orderId}
          </div>
        ),
      },
      {
        name: "Customer Name",
        selector: (row: Order) => row.customerName,
        sortable: false,
        minWidth: "180px",
        cell: (row: Order) => (
          <div className="flex flex-col gap-0.5">
            <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
              {row.customerName}
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px]">
              {row.customerEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Pickup Location",
        selector: (row: Order) => row.pickupLocation,
        sortable: false,
        minWidth: "160px",
        cell: (row: Order) => (
          <div className="flex items-center gap-2">
            <Icon
              icon="mdi:map-marker"
              className="text-[#888889] text-[18px] shrink-0"
              aria-hidden="true"
            />
            <span className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
              {row.pickupLocation}
            </span>
          </div>
        ),
      },
      {
        name: "Drop Location",
        selector: (row: Order) => row.dropLocation,
        sortable: false,
        minWidth: "160px",
        cell: (row: Order) => (
          <div className="flex items-center gap-2">
            <Icon
              icon="mdi:map-marker"
              className="text-[#888889] text-[18px] shrink-0"
              aria-hidden="true"
            />
            <span className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
              {row.dropLocation}
            </span>
          </div>
        ),
      },
      {
        name: "Delivery Status",
        selector: (row: Order) => row.deliveryStatus,
        sortable: false,
        minWidth: "150px",
        cell: (row: Order) => (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-medium ${getStatusBadgeStyle(
              row.deliveryStatus
            )}`}
          >
            {row.deliveryStatus}
          </span>
        ),
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: Order) => (
          <button
            onClick={() =>
              navigate(
                `/vpops-admin/sites/${routeId}/order-details/${row.orderId}`
              )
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
    [navigate, routeId]
  );

  if (!routeData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[#888889]">Route not found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full">
      {/* Route Detailed Overview */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Section Header */}
          <div className="flex flex-col gap-1">
            <h2 className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px] sm:leading-[30px]">
              Route Detailed Overview
            </h2>
            <p className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
              Monitor and manage all delivery routes.
            </p>
          </div>

          {/* Route Information */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
                {routeData.routeId}
              </span>
              <span
                className={`inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[12px] font-medium ${
                  routeData.status === "At Risk"
                    ? "bg-[#fff7ed] text-[#ffa600]"
                    : routeData.status === "Completed"
                    ? "bg-[#d1fae5] text-[#065f46]"
                    : "bg-[#dbeafe] text-[#1e40af]"
                }`}
              >
                {routeData.status}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Icon
                icon="mdi:account"
                className="text-[#888889] text-[18px] sm:text-[20px] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {routeData.driverName}
              </span>
              <span className="text-[#888889]">•</span>
              <span className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
                {routeData.driverEmail}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Icon
                icon="mdi:chart-line"
                className="text-[#0c9c42] text-[18px] sm:text-[20px] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                Branding Score:
              </span>
              <span className="text-[14px] sm:text-[16px] font-bold text-[#0c9c42] leading-[21px] sm:leading-[24px]">
                {routeData.brandingScore}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Icon
                icon="mdi:truck"
                className="text-[#888889] text-[18px] sm:text-[20px] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                Vehicle Type:
              </span>
              <span className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {routeData.vehicleType}
              </span>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white border border-[#eff1f8] rounded-[14px] p-4 sm:p-5">
              <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px] mb-2">
                Total Packages
              </div>
              <div className="text-[24px] sm:text-[28px] font-bold text-[#070f1b] leading-[32px] sm:leading-[36px]">
                {routeData.totalPackages}
              </div>
            </div>

            <div className="bg-[#fff7ed] border border-[#ffa600]/20 rounded-[14px] p-4 sm:p-5">
              <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px] mb-2">
                Undelivered
              </div>
              <div className="text-[24px] sm:text-[28px] font-bold text-[#ffa600] leading-[32px] sm:leading-[36px]">
                {routeData.undelivered}
              </div>
            </div>

            <div className="bg-[#dbeafe] border border-[#0882df]/20 rounded-[14px] p-4 sm:p-5">
              <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px] mb-2">
                Completion
              </div>
              <div className="text-[24px] sm:text-[28px] font-bold text-[#0882df] leading-[32px] sm:leading-[36px]">
                {routeData.completion}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6 w-full">
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
                Orders List - {routeData.routeId}
              </h3>
              <p className="text-[11px] sm:text-[12px] font-normal text-[#888889] leading-[16px] sm:leading-[18px]">
                Manage all order here.
              </p>
            </div>

            {/* Filters Button */}
            <div className="relative">
              <button
                onClick={() => setFilterPopoverOpen(!filterPopoverOpen)}
                className="flex items-center gap-2 bg-[#f8f8fa] border border-[#eff1f8] rounded-[10px] px-3 sm:px-4 py-2 hover:bg-[#f0f0f2] transition-colors"
              >
                <img
                  src={ICONS.filter}
                  alt="filter"
                  className="w-4 h-4 sm:w-5 sm:h-5"
                />
                <span className="text-[12px] sm:text-[14px] font-medium text-[#070f1b]">
                  Filters
                </span>
              </button>
              <OrdersStatusPopover
                open={filterPopoverOpen}
                onOpenChange={setFilterPopoverOpen}
                onSelect={(status) => setSelectedStatus(status)}
              />
            </div>
          </div>

          {/* Mobile list */}
          <div className="md:hidden flex flex-col gap-3">
            {filteredOrders.map((order, index) => (
              <div
                key={index}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {order.orderId}
                    </div>
                    <div className="text-[12px] text-[#888889] truncate">
                      {order.customerName}
                    </div>
                    <div className="text-[11px] text-[#888889] truncate">
                      {order.customerEmail}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${getStatusBadgeStyle(
                      order.deliveryStatus
                    )}`}
                  >
                    {order.deliveryStatus}
                  </span>
                </div>

                <div className="flex flex-col gap-2 text-[13px] pt-3 border-t border-[#eff1f8]">
                  <div className="flex items-start gap-2">
                    <Icon
                      icon="mdi:map-marker"
                      className="text-[#888889] text-[16px] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[#888889] mb-0.5">Pickup</div>
                      <div className="text-[#070f1b] font-medium truncate">
                        {order.pickupLocation}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Icon
                      icon="mdi:map-marker"
                      className="text-[#888889] text-[16px] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[#888889] mb-0.5">Drop</div>
                      <div className="text-[#070f1b] font-medium truncate">
                        {order.dropLocation}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#eff1f8]">
                  <button
                    onClick={() =>
                      navigate(
                        `/vpops-admin/routes/${routeId}/orders/${order.orderId}`
                      )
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

            {filteredOrders.length === 0 && (
              <div className="bg-white border border-[#eff1f8] rounded-[14px] p-4 sm:p-6 text-center text-[#888889] text-[14px] sm:text-[16px]">
                No orders found
              </div>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
            <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
              <DataTable
                columns={columns}
                data={filteredOrders}
                responsive
                className="modern-data-table"
                noDataComponent={
                  <div className="text-center py-8 flex flex-col items-center justify-center">
                    <img
                      src={ICONS.information}
                      alt="info"
                      className="w-10 h-10 opacity-70 mb-3"
                    />
                    <p className="text-[#888889] text-[16px]">
                      No orders found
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

export default VpopsRouteDetails;
