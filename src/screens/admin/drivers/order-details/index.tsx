import React from "react";
import { useParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ICONS } from "@/contants/icons";
import UserIcon from "@/components/svg-component/UserIcon";
import EmailIcon from "@/components/svg-component/EmailIcon";
import PhoneIcon from "@/components/svg-component/PhoneIcon";

type StepKey =
  | "Scheduled"
  | "Driver Assigned"
  | "Pickup Complete"
  | "Delivery Complete";

type OrderStatusRow = {
  location: string;
  refNo2: string;
  timeZone: string;
  details: string;
};

type PackageRow = {
  refNo: string;
  refNo2: string;
  refNo3: string;
  refNo4: string;
  type: string;
  weight: number;
  length: number;
  width: number;
  height: number;
};

const steps: Array<{ key: StepKey; done?: boolean; badgeText?: string }> = [
  { key: "Scheduled", done: true },
  { key: "Driver Assigned", done: true },
  { key: "Pickup Complete", done: true },
  { key: "Delivery Complete", done: false, badgeText: "04" },
];

const OrderDetails: React.FC = () => {
  const { orderId } = useParams();
  const [addEventOpen, setAddEventOpen] = React.useState(false);
  const [eventDetails, setEventDetails] = React.useState("");

  const order = React.useMemo(
    () => ({
      orderId: orderId ?? "103.121525",
      route: "RT-101",
      driver: "Michelle Martinez",
      deliveredAt: "9:00 AM",
    }),
    [orderId]
  );

  const customer = React.useMemo(
    () => ({
      name: "Jack Shimon",
      email: "jack456@gmail.com",
      phone: "+1 (555) 426-9446",
    }),
    []
  );

  const orderInfo = React.useMemo(
    () => ({
      orderedOn: "12/15/2025 9:38 pm IST",
      roundTrip: "N",
      pickupFrom: "12/15/2025 10:07 am",
      pickupTo: "12/15/2025 3:30 pm",
      pickupArrival: "12/16/2025 12:38 pm",
      deliveryFrom: "12/16/2025 10:07 am",
      deliveryTo: "12/16/2025 6:00 pm",
      deliveryArrival: "12/16/2025 12:38 pm",
      service: "DDS Next-Day",
      vehicle: "Car",
      pieces: "1",
      weight: "4",
      declaredValue: "-",
      cod: "0.00 at",
      chargesBase: "$0.00",
      chargesPackage: "$9.95",
      chargesTotal: "$9.95",
    }),
    []
  );

  const pickupInfo = React.useMemo(
    () => ({
      company: "Silk Screen Express, LLC",
      contact: "Olive Jesico",
      phone: "+1 (555) 456-789456",
      address: "7611 W 185th St Tinley Park, IL 60477",
      pickupInstructions: "-",
      deliveryInstructions: "-",
    }),
    []
  );

  const deliveryInfo = React.useMemo(
    () => ({
      company: "METRA PPE",
      contact: "Walter Williams",
      phone: "+1 (555) 456-789456",
      address: "1619 West 87th Street APT 2R Chicago, IL 60620",
    }),
    []
  );

  const orderStatus = React.useMemo<OrderStatusRow[]>(
    () => [
      {
        location: "Chicago, IL",
        refNo2: "12/16/2025 12:39:00 PM",
        timeZone: "CTS",
        details: "Shipment completed and signed by [Walter]",
      },
      {
        location: "Tinley Park, IL",
        refNo2: "12/16/2025 12:38:59 PM",
        timeZone: "CTS",
        details: "Pickup completed",
      },
      {
        location: "Chicago, IL",
        refNo2: "12/16/2025 12:38:00 PM",
        timeZone: "CTS",
        details: "Shipment reached delivery location",
      },
      {
        location: "Tinley Park, IL",
        refNo2: "12/16/2025 12:38:00 PM",
        timeZone: "CTS",
        details: "Driver reached pickup location",
      },
      {
        location: "-",
        refNo2: "12/15/2025 9:38 PM",
        timeZone: "CTS",
        details: "Shipment information received",
      },
    ],
    []
  );

  const packages = React.useMemo<PackageRow[]>(
    () => [
      {
        refNo: "A25284",
        refNo2: "-",
        refNo3: "-",
        refNo4: "-",
        type: "Bag",
        weight: 1,
        length: 19,
        width: 12,
        height: 1,
      },
      {
        refNo: "A25284",
        refNo2: "-",
        refNo3: "-",
        refNo4: "-",
        type: "Box",
        weight: 1,
        length: 12,
        width: 19,
        height: 2,
      },
    ],
    []
  );

  const statusColumns = React.useMemo(
    () => [
      {
        name: "Location",
        selector: (row: OrderStatusRow) => row.location,
        minWidth: "140px",
      },
      {
        name: "RefNo2",
        selector: (row: OrderStatusRow) => row.refNo2,
        minWidth: "240px",
      },
      {
        name: "Time Zone",
        selector: (row: OrderStatusRow) => row.timeZone,
        minWidth: "120px",
      },
      {
        name: "Details",
        selector: (row: OrderStatusRow) => row.details,
        grow: 2,
        minWidth: "360px",
      },
    ],
    []
  );

  const packageColumns = React.useMemo(
    () => [
      {
        name: "RefNo",
        selector: (row: PackageRow) => row.refNo,
        minWidth: "120px",
      },
      {
        name: "RefNo2",
        selector: (row: PackageRow) => row.refNo2,
        minWidth: "120px",
      },
      {
        name: "RefNo3",
        selector: (row: PackageRow) => row.refNo3,
        minWidth: "120px",
      },
      {
        name: "RefNo4",
        selector: (row: PackageRow) => row.refNo4,
        minWidth: "120px",
      },
      {
        name: "Type",
        selector: (row: PackageRow) => row.type,
        minWidth: "120px",
      },
      {
        name: "Weight",
        selector: (row: PackageRow) => String(row.weight),
        minWidth: "120px",
      },
      {
        name: "Length",
        selector: (row: PackageRow) => String(row.length),
        minWidth: "120px",
      },
      {
        name: "Width",
        selector: (row: PackageRow) => String(row.width),
        minWidth: "120px",
      },
      {
        name: "Height",
        selector: (row: PackageRow) => String(row.height),
        minWidth: "120px",
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b]">
            Order Detailed Overview
          </div>
          <div className="text-[12px] sm:text-[14px] text-[#888889]">
            Manage order details informations
          </div>
        </div>

        {/* <button
          type="button"
          onClick={() => setAddEventOpen(true)}
          className="h-[40px] rounded-[10px] px-4 text-[14px] font-medium text-white w-full sm:w-auto"
          style={{
            backgroundImage:
              "linear-gradient(107.703deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
          }}
        >
          Add Custom Event
        </button> */}
      </div>

      {/* Stepper */}
      <div className="bg-white border border-[#eff1f8] rounded-[20px] px-4 py-5 sm:px-6 overflow-x-auto">
        <div className="relative flex items-start justify-between min-w-[520px]">
          {/* base line */}
          <div className="absolute left-6 right-6 top-[20px] h-[2px] bg-[#eff1f8]" />
          {/* progress line */}
          <div className="absolute left-6 top-[20px] h-[2px] bg-[#34a853] w-[66%]" />

          {steps.map((s) => (
            <div key={s.key} className="flex flex-col items-center gap-2 z-10">
              <div
                className={[
                  "w-10 h-10 rounded-[20px] flex items-center justify-center",
                  s.done ? "bg-[#34a853]" : "bg-[#eff1f8]",
                ].join(" ")}
              >
                {s.done ? (
                  <span className="text-white text-[18px] font-bold">✓</span>
                ) : (
                  <div className="text-[16px] font-bold text-[#888889]">
                    {s.badgeText}
                  </div>
                )}
              </div>
              <div className="text-[12px] sm:text-[14px] text-[#070f1b] text-center max-w-[120px]">
                {s.key}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_408px] gap-4">
        {/* Left */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* Order ID card */}
          <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
            <div className="text-[18px] font-bold text-[#070f1b]">
              {order.orderId}
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[
                { label: "Route", value: order.route },
                { label: "Driver", value: order.driver },
                {
                  label: "Delivered At",
                  value: order.deliveredAt,
                  className: "sm:col-span-2 xl:col-span-1",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={[
                    "bg-[#f8f8fa] rounded-[14px] p-4 min-w-0",
                    "className" in item ? item.className : "",
                  ].join(" ")}
                >
                  <div className="text-[14px] text-[#888889]">{item.label}</div>
                  <div className="text-[16px] font-bold text-[#070f1b] truncate">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer info */}
          <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
            <div className="text-[18px] font-bold text-[#070f1b]">
              Customer Information
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[
                {
                  label: "Name",
                  value: customer.name,
                  icon: <UserIcon fill="#0882df" />,
                },
                {
                  label: "Email Address",
                  value: customer.email,
                  icon: <EmailIcon fill="#0882df" />,
                },
                {
                  label: "Phone Number",
                  value: customer.phone,
                  icon: <PhoneIcon fill="#0882df" />,
                },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#f8f8fa] flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] text-[#888889]">
                      {item.label}
                    </div>
                    <div
                      className={[
                        "text-[14px] sm:text-[16px] text-[#070f1b] min-w-0 leading-snug",
                        item.label === "Email Address" ? "truncate" : "truncate",
                      ].join(" ")}
                      title={item.value}
                    >
                      {item.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order info + charges */}
          <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6">
            <div className="text-[18px] font-bold text-[#070f1b]">
              Order Information
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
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
                  <div className="text-[12px] text-[#888889]">{label}</div>
                  <div className="text-[14px] text-[#070f1b]">{value}</div>
                </div>
              ))}
            </div>

            <div className="my-5 h-[1px] bg-[#eff1f8]" />

            <div className="text-[18px] font-bold text-[#070f1b]">
              Charges Detail
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                ["Base", orderInfo.chargesBase],
                ["Package", orderInfo.chargesPackage],
                ["Grand Total", orderInfo.chargesTotal],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[12px] text-[#888889]">{label}</div>
                  <div className="text-[14px] text-[#070f1b]">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6 flex flex-col gap-5 min-w-0">
          <div>
            <div className="text-[18px] font-bold text-[#070f1b]">
              Pick Up Information
            </div>
            <div className="mt-3 space-y-3">
              {[
                ["Company Name", pickupInfo.company],
                ["Contact", pickupInfo.contact],
                ["Phone", pickupInfo.phone],
                ["Address", pickupInfo.address],
                ["Pickup Special Instructions", pickupInfo.pickupInstructions],
                ["Del. Special Instructions", pickupInfo.deliveryInstructions],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[12px] text-[#888889]">{label}</div>
                  <div className="text-[14px] text-[#070f1b] break-words">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-[1px] bg-[#eff1f8]" />

          <div>
            <div className="text-[18px] font-bold text-[#070f1b]">
              Delivery Information
            </div>
            <div className="mt-3 space-y-3">
              {[
                ["Company Name", deliveryInfo.company],
                ["Contact", deliveryInfo.contact],
                ["Phone", deliveryInfo.phone],
                ["Address", deliveryInfo.address],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[12px] text-[#888889]">{label}</div>
                  <div className="text-[14px] text-[#070f1b] break-words">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Order Status */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-5">
        <div className="text-[18px] font-bold text-[#070f1b]">Order Status</div>
        {/* Mobile list */}
        <div className="mt-4 md:hidden flex flex-col gap-3">
          {orderStatus.map((s, idx) => (
            <div
              key={`${s.location}-${s.refNo2}-${idx}`}
              className="border border-[#eff1f8] rounded-[14px] p-4 bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#070f1b]">
                    {s.location}
                  </div>
                  <div className="text-[12px] text-[#888889] mt-1">
                    {s.refNo2} • {s.timeZone}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-[13px] text-[#070f1b]">{s.details}</div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden md:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={statusColumns}
              data={orderStatus}
              responsive
              className="modern-data-table"
            />
          </div>
        </div>
      </div>

      {/* Package Details */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-5">
        <div className="text-[18px] font-bold text-[#070f1b]">
          Package Details
        </div>
        {/* Mobile list */}
        <div className="mt-4 md:hidden flex flex-col gap-3">
          {packages.map((p, idx) => (
            <div
              key={`${p.refNo}-${p.type}-${idx}`}
              className="border border-[#eff1f8] rounded-[14px] p-4 bg-white"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#070f1b]">
                    {p.refNo} • {p.type}
                  </div>
                  <div className="text-[12px] text-[#888889] mt-1">
                    Weight: {p.weight}
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-[13px]">
                {[
                  ["RefNo2", p.refNo2],
                  ["RefNo3", p.refNo3],
                  ["RefNo4", p.refNo4],
                  ["Length", String(p.length)],
                  ["Width", String(p.width)],
                  ["Height", String(p.height)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="text-[#888889]">{label}</div>
                    <div className="text-[#070f1b] truncate">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="mt-4 border border-[#eff1f8] rounded-[14px] overflow-hidden hidden md:block">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={packageColumns}
              data={packages}
              responsive
              className="modern-data-table"
            />
          </div>
        </div>
      </div>

      {/* Add Custom Event Sheet */}
      <Sheet open={addEventOpen} onOpenChange={setAddEventOpen}>
        <SheetOverlay onClick={() => setAddEventOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            <div className="px-4 py-4 flex items-center justify-between border-b border-[#eff1f8]">
              <div className="text-[20px] font-bold text-[#070f1b]">
                Add Custom Event
              </div>
              <button
                type="button"
                onClick={() => setAddEventOpen(false)}
                className="w-10 h-10 rounded-[10px] flex items-center justify-center"
                aria-label="Close"
              >
                <img
                  src={ICONS.close}
                  alt="Close"
                  className="w-6 h-6 opacity-70"
                />
              </button>
            </div>

            <div className="px-4 pt-4 pb-6 flex-1 overflow-y-auto">
              <div className="text-[12px] text-[#888889]">
                Enter your custom event details here.
              </div>

              <div className="mt-4">
                <Textarea
                  value={eventDetails}
                  onChange={(e) => setEventDetails(e.target.value)}
                  placeholder="Enter Event Details"
                  startIcon={
                    <img
                      src={ICONS.fileDocument}
                      alt="file document"
                      className="w-4 h-4"
                    />
                  }
                  className="min-h-[181px] rounded-[16px] border-[#eff1f8] pt-3"
                />

                <div className="mt-4 flex items-center gap-2">
                  <img src={ICONS.grayinfo} alt="info" className="w-4 h-4" />
                  <div className="text-[12px] italic text-[#888889] leading-[20px]">
                    This is intended solely for the internal team. It won’t
                    affect delivery status.
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 pb-6">
              <button
                type="button"
                onClick={() => setAddEventOpen(false)}
                className="w-full h-[56px] rounded-[14px] text-[16px] font-medium text-white"
                style={{
                  backgroundImage:
                    "linear-gradient(124.484deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
                }}
              >
                Save Event
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default OrderDetails;
