import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { ICONS } from "@/contants/icons";
import {
  OrdersStatusPopover,
  type OrderDeliveryStatus,
  type OrderDeliveryStatusFilter,
} from "@/components/ui/filters-popover";
import EmailIcon from "@/components/svg-component/EmailIcon";
import PhoneIcon from "@/components/svg-component/PhoneIcon";
import CarIcon from "@/components/svg-component/CarIcon";

type DriverStatus = "On Route" | "Offline" | "Available";

type DriverProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  status: DriverStatus;
};

type DriverRowFromList = {
  id: string;
  name: string;
  email: string;
  vehicleType: string;
};

type DriverOrderRow = {
  id: string;
  customerName: string;
  customerEmail: string;
  pickupLocation: string;
  dropLocation: string;
  status: OrderDeliveryStatus;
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

  const fallbackDriver: DriverProfile = React.useMemo(
    () => ({
      id: driverId ?? "1",
      name: "Michelle Martinez",
      email: "m.martinez@courier.com",
      phone: "+1 (555) 123-4567",
      vehicleType: "Car",
      status: "On Route",
    }),
    [driverId]
  );

  const driver: DriverProfile = React.useMemo(() => {
    if (!stateDriver) return fallbackDriver;
    return {
      id: stateDriver.id,
      name: stateDriver.name,
      email: stateDriver.email,
      phone: "+1 (555) 123-4567",
      vehicleType: stateDriver.vehicleType,
      status: "On Route",
    };
  }, [fallbackDriver, stateDriver]);

  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [selectedStatus, setSelectedStatus] =
    React.useState<OrderDeliveryStatusFilter>("All");

  const orders = React.useMemo<DriverOrderRow[]>(
    () => [
      {
        id: "103.121525",
        customerName: "Michelle Martinez",
        customerEmail: "michelle@gmail.com",
        pickupLocation: "Downtown District",
        dropLocation: "City Center Square",
        status: "Driver Assigned",
      },
      {
        id: "103.456785",
        customerName: "Lucia Romero",
        customerEmail: "lucia@gmail.com",
        pickupLocation: "Westside Area",
        dropLocation: "Eastside District",
        status: "Pickup Completed",
      },
      {
        id: "103.121525",
        customerName: "Josh Jackson",
        customerEmail: "Josh47@gmail.com",
        pickupLocation: "Northside Plaza",
        dropLocation: "Uptown Marketplace",
        status: "Scheduled",
      },
      {
        id: "103.121525",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        status: "Delivery Completed",
      },
    ],
    []
  );

  const filteredOrders = React.useMemo(() => {
    if (selectedStatus === "All") return orders;
    return orders.filter((o) => o.status === selectedStatus);
  }, [orders, selectedStatus]);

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
          <div className="flex items-center gap-2 text-[14px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="truncate">{row.pickupLocation}</span>
          </div>
        ),
      },
      {
        name: "Drop Location",
        minWidth: "200px",
        cell: (row: DriverOrderRow) => (
          <div className="flex items-center gap-2 text-[14px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="truncate">{row.dropLocation}</span>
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
            onClick={() => navigate(`/drivers/${row.id}/order-details`)}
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
      <div className="flex flex-col gap-1">
        <div className="text-[20px] font-bold text-[#070f1b]">
          Driver Detailed Overview
        </div>
        <div className="text-[14px] text-[#888889]">
          Complete overview of driver performance, current route status, and
          operational activity.
        </div>
      </div>

      {/* Driver card */}
      <div className="bg-gradient-to-b from-[#0882df] to-[#0663a8] rounded-[14px] p-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-[24px] font-bold text-white leading-[36px]">
              {driver.name}
            </div>
            <div className="px-3 py-1 rounded-full bg-white/20 text-[11px] text-white">
              {driver.status}
            </div>
          </div>

          <div className="opacity-90 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-6 text-[13px] text-white">
              <div className="flex items-center gap-2">
                <EmailIcon fill="#FFFFFF" />
                <span>{driver.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon fill="#FFFFFF" />
                <span>{driver.phone}</span>
              </div>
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
        <StatCard label="On-Time Rate" value="87%" />
        <StatCard label="Total Deliveries" value="1,678" />
        <StatCard label="Branding Score" value="85%" />
        <StatCard label="Today’s Delivery" value="5" />
      </div>

      {/* Orders List */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="text-[18px] font-bold text-[#070f1b]">
                Orders List - RT-101
              </div>
              <div className="text-[12px] text-[#888889]">
                Manage all order here
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="h-10 px-[10px] rounded-[10px] bg-[#f8f8fa] border border-black/5 flex items-center gap-2"
              >
                <img
                  src={ICONS.filter}
                  alt="filter"
                  className="w-[18px] h-[18px]"
                />
                <span className="text-[13px] font-medium text-[#888889]">
                  Filters
                </span>
              </button>
              <OrdersStatusPopover
                open={filtersOpen}
                onOpenChange={setFiltersOpen}
                onSelect={(v) => setSelectedStatus(v)}
              />
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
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
          </div>

          {/* Mobile cards */}
          <div className="md:hidden flex flex-col gap-3">
            {filteredOrders.map((o) => {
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

                  <button className="mt-4 flex items-center gap-2 text-[14px] text-[#0882df]">
                    <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
                    View Details
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverDetails;
