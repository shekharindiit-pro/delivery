import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ICONS } from "@/contants/icons";
import EmailIcon from "./svg-component/EmailIcon";
import PhoneIcon from "./svg-component/PhoneIcon";
import UserIcon from "./svg-component/UserIcon";

export type StepKey =
  | "Scheduled"
  | "Driver Assigned"
  | "Pickup Complete"
  | "Delivery Complete";

export interface OrderDetailsStep {
  key: StepKey;
  done?: boolean;
  badgeText?: string;
}

export interface OrderSummary {
  orderId: string;
  route: string;
  driver: string;
  deliveredAt: string;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

export interface OrderInfo {
  orderedOn: string;
  roundTrip: string;
  pickupFrom: string;
  pickupTo: string;
  pickupArrival: string;
  deliveryFrom: string;
  deliveryTo: string;
  deliveryArrival: string;
  service: string;
  vehicle: string;
  pieces: string;
  weight: string;
  declaredValue: string;
  cod: string;
  chargesBase: string;
  chargesPackage: string;
  chargesTotal: string;
}

export interface PickupInfo {
  company: string;
  contact: string;
  phone: string;
  address: string;
  pickupInstructions: string;
  deliveryInstructions: string;
}

export interface DeliveryInfo {
  company: string;
  contact: string;
  phone: string;
  address: string;
}

export interface OrderStatusRow {
  location: string;
  refNo2: string;
  timeZone: string;
  details: string;
}

export interface PackageRow {
  refNo: string;
  refNo2: string;
  refNo3: string;
  refNo4: string;
  type: string;
  weight: number;
  length: number;
  width: number;
  height: number;
}

export interface OrderDetailsProps {
  steps: OrderDetailsStep[];
  order: OrderSummary;
  customer: CustomerInfo;
  orderInfo: OrderInfo;
  pickupInfo: PickupInfo;
  deliveryInfo: DeliveryInfo;
  orderStatus: OrderStatusRow[];
  packages: PackageRow[];
  onAddCustomEvent?: (eventDetails: string) => void;
  showAddEventButton?: boolean;
}

export const OrderDetails: React.FC<OrderDetailsProps> = ({
  steps,
  order,
  customer,
  orderInfo,
  pickupInfo,
  deliveryInfo,
  orderStatus,
  packages,
  onAddCustomEvent,
  showAddEventButton = true,
}) => {
  const [addEventOpen, setAddEventOpen] = React.useState(false);
  const [eventDetails, setEventDetails] = React.useState("");

  const statusColumns = React.useMemo(
    () => [
      {
        name: "Location",
        selector: (row: OrderStatusRow) => row.location,
        sortable: false,
        minWidth: "160px",
        cell: (row: OrderStatusRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.location}</div>
        ),
      },
      {
        name: "RefNo2",
        selector: (row: OrderStatusRow) => row.refNo2,
        sortable: false,
        minWidth: "220px",
        cell: (row: OrderStatusRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.refNo2}</div>
        ),
      },
      {
        name: "Time Zone",
        selector: (row: OrderStatusRow) => row.timeZone,
        sortable: false,
        minWidth: "120px",
        cell: (row: OrderStatusRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.timeZone}</div>
        ),
      },
      {
        name: "Details",
        selector: (row: OrderStatusRow) => row.details,
        sortable: false,
        minWidth: "380px",
        cell: (row: OrderStatusRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.details}</div>
        ),
      },
    ],
    []
  );

  const packageColumns = React.useMemo(
    () => [
      {
        name: "RefNo",
        selector: (r: PackageRow) => r.refNo,
        minWidth: "110px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.refNo}</div>
        ),
      },
      {
        name: "RefNo2",
        selector: (r: PackageRow) => r.refNo2,
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.refNo2}</div>
        ),
      },
      {
        name: "RefNo3",
        selector: (r: PackageRow) => r.refNo3,
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.refNo3}</div>
        ),
      },
      {
        name: "RefNo4",
        selector: (r: PackageRow) => r.refNo4,
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.refNo4}</div>
        ),
      },
      {
        name: "Type",
        selector: (r: PackageRow) => r.type,
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.type}</div>
        ),
      },
      {
        name: "Weight",
        selector: (r: PackageRow) => String(r.weight),
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.weight}</div>
        ),
      },
      {
        name: "Length",
        selector: (r: PackageRow) => String(r.length),
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.length}</div>
        ),
      },
      {
        name: "Width",
        selector: (r: PackageRow) => String(r.width),
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.width}</div>
        ),
      },
      {
        name: "Height",
        selector: (r: PackageRow) => String(r.height),
        minWidth: "90px",
        cell: (row: PackageRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.height}</div>
        ),
      },
    ],
    []
  );

  const handleSaveEvent = () => {
    if (onAddCustomEvent) {
      onAddCustomEvent(eventDetails);
    }
    setEventDetails("");
    setAddEventOpen(false);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 lg:gap-6 w-full">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px] sm:leading-[30px]">
            Order Detailed Overview
          </div>
          <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
            Manage order details informations
          </div>
        </div>
        {showAddEventButton && (
          <button
            type="button"
            onClick={() => setAddEventOpen(true)}
            className="h-[40px] rounded-[10px] px-4 text-[12px] sm:text-[14px] font-medium text-white w-full sm:w-auto"
            style={{
              backgroundImage:
                "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
            }}
          >
            Add Custom Event
          </button>
        )}
      </div>

      {/* Add Custom Event Sheet */}
      <Sheet open={addEventOpen} onOpenChange={setAddEventOpen}>
        <SheetOverlay onClick={() => setAddEventOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            {/* Sheet header */}
            <div className="px-4 sm:px-5 py-4 sm:py-5 flex items-center justify-between">
              <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b]">
                Add Custom Event
              </div>
              <button
                type="button"
                onClick={() => setAddEventOpen(false)}
                className="w-9 h-9 rounded-full border border-[#eff1f8] flex items-center justify-center hover:bg-[#f8f8fa] transition-colors"
                aria-label="Close"
              >
                <Icon icon="mdi:close" className="text-[18px] text-[#888889]" />
              </button>
            </div>

            {/* Sheet body */}
            <div className="px-4 sm:px-5 pb-4 sm:pb-5 flex-1 overflow-y-auto">
              <div className="text-[11px] sm:text-[12px] text-[#888889] mb-3">
                Enter your custom event details here.
              </div>

              <Textarea
                value={eventDetails}
                onChange={(e) => setEventDetails(e.target.value)}
                placeholder="Enter Event Details"
                className="min-h-[160px]"
                startIcon={
                  <img
                    src={ICONS.fileDocument}
                    alt="file document"
                    className="w-4 h-4"
                  />
                }
              />

              <div className="mt-3 flex items-start gap-2 text-[10px] sm:text-[11px] text-[#888889]">
                <img src={ICONS.grayinfo} alt="info" className="w-4 h-4" />
                <span>
                  This is intended solely for the internal team. It won't affect
                  delivery status.
                </span>
              </div>
            </div>

            {/* Sheet footer */}
            <div className="p-4 sm:p-5 border-t border-[#eff1f8]">
              <button
                type="button"
                onClick={handleSaveEvent}
                className="w-full h-[44px] sm:h-[48px] rounded-[12px] text-[13px] sm:text-[14px] font-semibold text-white"
                style={{
                  backgroundImage:
                    "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
                }}
              >
                Save Event
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Stepper */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
        <div className="relative flex items-start justify-between gap-2 sm:gap-0">
          {/* progress lines */}
          <div className="absolute left-[16px] sm:left-[20px] right-[16px] sm:right-[20px] top-[16px] sm:top-[20px] h-[2px] bg-[#eff1f8]" />
          <div
            className="absolute left-[16px] sm:left-[20px] top-[16px] sm:top-[20px] h-[2px] bg-[#34a853]"
            style={{
              width: `calc(${
                (steps.filter((s) => s.done).length / (steps.length - 1)) * 100
              }% - ${steps.length > 2 ? "20px" : "0px"})`,
            }}
          />

          {steps.map((s) => (
            <div
              key={s.key}
              className="flex flex-col items-center gap-2 z-10 flex-1 sm:flex-none"
            >
              <div
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  background: s.done ? "#34a853" : "#eff1f8",
                }}
              >
                {s.done ? (
                  <Icon
                    icon="mdi:check-bold"
                    className="text-white text-[18px] sm:text-[22px]"
                  />
                ) : (
                  <div className="text-[14px] sm:text-[16px] font-bold text-[#888889]">
                    {s.badgeText}
                  </div>
                )}
              </div>
              <div className="text-[10px] sm:text-[12px] lg:text-[14px] text-[#070f1b] text-center max-w-[80px] sm:max-w-[110px] leading-tight">
                {s.key}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_408px] gap-4 sm:gap-5">
        {/* Left */}
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Order ID card */}
          <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
            <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              {order.orderId}
            </div>
            <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                { label: "Route", value: order.route },
                { label: "Driver", value: order.driver },
                { label: "Delivered At", value: order.deliveredAt },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-[#f8f8fa] rounded-[12px] sm:rounded-[14px] p-3 sm:p-4"
                >
                  <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
                    {item.label}
                  </div>
                  <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b] leading-[21px] sm:leading-[24px]">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer info */}
          <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
            <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Customer Information
            </div>
            <div className="mt-3 sm:mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {[
                {
                  label: "Name",
                  value: customer.name,
                  icon: <UserIcon fill="#0882df" />,
                },
                {
                  label: "Email Address",
                  value: customer.email,
                  icon: <EmailIcon fill="#0882df" width={18} height={18} />,
                },
                {
                  label: "Phone Number",
                  value: customer.phone,
                  icon: <PhoneIcon fill="#0882df" width={18} height={18} />,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-2 sm:gap-3"
                >
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#f8f8fa] flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
                      {item.label}
                    </div>
                    <div className="text-[14px] sm:text-[16px] text-[#070f1b] leading-[21px] sm:leading-[24px] break-words">
                      {item.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order info + charges */}
          <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
            <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Order Information
            </div>

            <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-3 sm:gap-y-4">
              {[
                ["Ordered on", orderInfo.orderedOn],
                ["Round Trip", orderInfo.roundTrip],
                ["Pickup From", orderInfo.pickupFrom],
                ["Pickup To", orderInfo.pickupTo],
                ["Pickup Arrival", orderInfo.pickupArrival],
                ["Delivery From", orderInfo.deliveryFrom],
                ["Delivery To", orderInfo.deliveryTo],
                ["Delivery Arrival", orderInfo.deliveryArrival],
                ["Service", orderInfo.service],
                ["Vehicle", orderInfo.vehicle],
                ["Pieces", orderInfo.pieces],
                ["Weight", orderInfo.weight],
                ["Declared Value ($):", orderInfo.declaredValue],
                ["COD", orderInfo.cod],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px]">
                    {label}
                  </div>
                  <div className="text-[13px] sm:text-[14px] text-[#070f1b] leading-[20px] sm:leading-[21px]">
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <div className="my-4 sm:my-5 h-[1px] bg-[#eff1f8]" />

            <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Charges Detail
            </div>
            <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                ["Base", orderInfo.chargesBase],
                ["Package", orderInfo.chargesPackage],
                ["Grand Total", orderInfo.chargesTotal],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px]">
                    {label}
                  </div>
                  <div className="text-[13px] sm:text-[14px] text-[#070f1b] leading-[20px] sm:leading-[21px]">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6 flex flex-col gap-4 sm:gap-5">
          <div>
            <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Pick Up Information
            </div>
            <div className="mt-3 space-y-2 sm:space-y-3">
              {[
                ["Company Name", pickupInfo.company],
                ["Contact", pickupInfo.contact],
                ["Phone", pickupInfo.phone],
                ["Address", pickupInfo.address],
                ["Pickup Special Instructions", pickupInfo.pickupInstructions],
                ["Del. Special Instructions", pickupInfo.deliveryInstructions],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px]">
                    {label}
                  </div>
                  <div className="text-[13px] sm:text-[14px] text-[#070f1b] leading-[20px] sm:leading-[21px] break-words">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-[1px] bg-[#eff1f8]" />

          <div>
            <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Delivery Information
            </div>
            <div className="mt-3 space-y-2 sm:space-y-3">
              {[
                ["Company Name", deliveryInfo.company],
                ["Contact", deliveryInfo.contact],
                ["Phone", deliveryInfo.phone],
                ["Address", deliveryInfo.address],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px]">
                    {label}
                  </div>
                  <div className="text-[13px] sm:text-[14px] text-[#070f1b] leading-[20px] sm:leading-[21px] break-words">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Order Status */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5">
        <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
          Order Status
        </div>
        {/* Mobile list */}
        <div className="mt-3 sm:mt-4 md:hidden flex flex-col gap-3">
          {orderStatus.map((s, idx) => (
            <div
              key={`${s.location}-${s.refNo2}-${idx}`}
              className="border border-[#eff1f8] rounded-[14px] p-3 sm:p-4 bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] sm:text-[14px] font-semibold text-[#070f1b]">
                    {s.location}
                  </div>
                  <div className="text-[11px] sm:text-[12px] text-[#888889] mt-1">
                    {s.refNo2} • {s.timeZone}
                  </div>
                </div>
              </div>
              <div className="mt-2 sm:mt-3 text-[12px] sm:text-[13px] text-[#070f1b]">
                {s.details}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="mt-3 sm:mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden md:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={statusColumns}
              data={orderStatus}
              responsive
              className="modern-data-table"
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

      {/* Package Details */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5">
        <div className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
          Package Details
        </div>
        {/* Mobile list */}
        <div className="mt-3 sm:mt-4 md:hidden flex flex-col gap-3">
          {packages.map((p, idx) => (
            <div
              key={`${p.refNo}-${p.type}-${idx}`}
              className="border border-[#eff1f8] rounded-[14px] p-3 sm:p-4 bg-white"
            >
              <div className="flex items-start justify-between gap-3 mb-2 sm:mb-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] sm:text-[14px] font-semibold text-[#070f1b]">
                    {p.refNo} • {p.type}
                  </div>
                  <div className="text-[11px] sm:text-[12px] text-[#888889] mt-1">
                    Weight: {p.weight}
                  </div>
                </div>
              </div>
              <div className="mt-2 sm:mt-3 grid grid-cols-2 gap-2 sm:gap-3 text-[12px] sm:text-[13px]">
                {[
                  ["RefNo2", p.refNo2],
                  ["RefNo3", p.refNo3],
                  ["RefNo4", p.refNo4],
                  ["Length", String(p.length)],
                  ["Width", String(p.width)],
                  ["Height", String(p.height)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="text-[#888889] mb-0.5">{label}</div>
                    <div className="text-[#070f1b] truncate">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="mt-3 sm:mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden md:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={packageColumns}
              data={packages}
              responsive
              className="modern-data-table"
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
  );
};
