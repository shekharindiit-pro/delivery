import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ICONS } from "@/contants/icons";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { useAuth } from "@/contexts/AuthContext";
import { Sentry } from "react-activity";
import toast from "react-hot-toast";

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

// UTC offset (hours) for a timezone abbreviation
const TZ_OFFSET: Record<string, number> = {
  EST: -5, EDT: -4, CST: -6, CDT: -5, MST: -7, MDT: -6,
  PST: -8, PDT: -7, AKST: -9, AKDT: -8, HST: -10, AST: -4,
};

// Return a Date whose UTC fields equal the order's LOCAL wall-clock time.
//  - isUtc=true  : raw is a true instant (e.g. CreationUTC) → shift by the order's offset
//  - isUtc=false : raw is a naive local string (e.g. DeliveryArrival) → show as-is
const toOrderLocal = (
  raw: string | null | undefined,
  offset: number | undefined,
  isUtc: boolean
): Date | null => {
  if (!raw) return null;
  const str = String(raw);
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(str);
  if (isUtc && offset !== undefined) {
    const ms = new Date(hasZone ? str : str + "Z").getTime();
    if (isNaN(ms)) return null;
    return new Date(ms + offset * 3600000);
  }
  // naive local (or unknown tz) → treat literal as UTC so UTC getters give the raw clock
  const cleaned = str.replace(/(Z|[+-]\d{2}:?\d{2})$/, "");
  const d = new Date(cleaned + "Z");
  return isNaN(d.getTime()) ? null : d;
};

// Format date in the order's own timezone
const formatDate = (
  raw: string | null | undefined,
  offset?: number,
  label?: string,
  isUtc = false,
  withSeconds = false
): string => {
  const d = toOrderLocal(raw, offset, isUtc);
  if (!d) return "-";
  const s = d.toLocaleString("en-US", {
    timeZone: "UTC",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
    hour12: true,
  });
  return label ? `${s} ${label}` : s;
};

// Format time only, in the order's own timezone
const formatTime = (
  raw: string | null | undefined,
  offset?: number,
  label?: string,
  isUtc = false
): string => {
  const d = toOrderLocal(raw, offset, isUtc);
  if (!d) return "-";
  const s = d.toLocaleTimeString("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return label ? `${s} ${label}` : s;
};

// Format a true-UTC instant (the normalized *Utc columns) in the ADMIN timezone
// (DST-aware IANA string sent by the backend), matching the dashboard. Not the order's
// own tz, not browser-local.
const formatUtcInZone = (
  utc: string | Date | null | undefined,
  tz: string | undefined,
  opts: Intl.DateTimeFormatOptions
): string => {
  if (!utc) return "-";
  const d = new Date(utc as any);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-US", { ...opts, ...(tz ? { timeZone: tz } : {}) });
};

// Helper function to format currency
const formatCurrency = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return "$0.00";
  return `$${amount.toFixed(2)}`;
};

// Helper function to get step status based on order status
const getStepsFromStatus = (orderStatus: string): Array<{ key: StepKey; done: boolean; badgeText?: string }> => {
  const statusMap: Record<string, number> = {
    "Scheduled": 1,
    "DriverAssigned": 2,
    "PickupCompleted": 3,
    "DeliveryCompleted": 4,
  };

  const currentStep = statusMap[orderStatus] || 0;

  return [
    { key: "Scheduled", done: currentStep >= 1, badgeText: currentStep < 1 ? "01" : undefined },
    { key: "Driver Assigned", done: currentStep >= 2, badgeText: currentStep < 2 ? "02" : undefined },
    { key: "Pickup Complete", done: currentStep >= 3, badgeText: currentStep < 3 ? "03" : undefined },
    { key: "Delivery Complete", done: currentStep >= 4, badgeText: currentStep < 4 ? "04" : undefined },
  ];
};

const OrderDetailsScreen: React.FC = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [addEventOpen, setAddEventOpen] = React.useState(false);
  const [eventDetails, setEventDetails] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [orderDetails, setOrderDetails] = React.useState<any>(null);
  const [screenWidth, setScreenWidth] = React.useState(window.innerWidth);

  const {
    handle_get_order_by_id_req,
    handle_get_area_manager_order_by_id_req,
  } = HandleApiRequest();
  const { user } = useAuth();
  const isAreaManager = ["Area Manager", "Site Manager"].includes(
    user?.role?.name || ""
  );

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);

      if (!orderId) {
        toast.error("Order ID not found");
        setLoading(false);
        return;
      }

      const orderByIdReq = isAreaManager
        ? handle_get_area_manager_order_by_id_req
        : handle_get_order_by_id_req;
      const response = await orderByIdReq({
        external_order_id: orderId,
      });

      if (response.success) {
        setOrderDetails(response.body);
        console.log("Order Details:", response.body);
      } else {
        toast.error(response.message || "Failed to fetch order details");
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      toast.error("An error occurred while fetching order details");
    } finally {
      setLoading(false);
    }
  };

  // Fetch order details on component mount
  React.useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  // Handle screen resize
  React.useEffect(() => {
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Extract complete order details
  const completeDetails = orderDetails?.complete_order_details || {};

  // Order's own timezone (for displaying all times in that zone)
  const orderTz: string = completeDetails?.DTimeZoneText || completeDetails?.PTimeZoneText || "";
  const tzOffset: number | undefined = TZ_OFFSET[orderTz];
  // Wrappers: times shown in the order's timezone (no tz label). Pass true for true-UTC fields (…UTC)
  const fmtDate = (raw: any, isUtc = false) => formatDate(raw, tzOffset, "", isUtc);
  const fmtTime = (raw: any, isUtc = false) => formatTime(raw, tzOffset, "", isUtc);
  const fmtDatePlain = (raw: any, isUtc = false) => formatDate(raw, tzOffset, "", isUtc);
  // Same as fmtDatePlain but includes seconds (used for the tracking events).
  const fmtDateTimeSec = (raw: any, isUtc = false) =>
    formatDate(raw, tzOffset, "", isUtc, true);

  // Admin timezone (DST-aware IANA) from the backend — used to display the normalized
  // *Utc fields (Order Information times) the same way the dashboard does.
  const adminTz: string | undefined = orderDetails?.adminTimeZone;
  const fmtUtcDate = (utc: any) =>
    formatUtcInZone(utc, adminTz, {
      month: "2-digit", day: "2-digit", year: "numeric",
      hour: "numeric", minute: "2-digit", hour12: true,
    });
  const fmtUtcTime = (utc: any) =>
    formatUtcInZone(utc, adminTz, { hour: "numeric", minute: "2-digit", hour12: true });

  // Tracking-event time in the ADMIN timezone. EventDateTimeWithOffSet is a true instant
  // (carries the offset) → converts cleanly; fall back to the order-tz naive value.
  const fmtEventTime = (ev: any) =>
    ev?.EventDateTimeWithOffSet
      ? formatUtcInZone(ev.EventDateTimeWithOffSet, adminTz, {
          month: "2-digit", day: "2-digit", year: "numeric",
          hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true,
        })
      : fmtDateTimeSec(ev?.EventDateTime, false);
  // Admin tz abbreviation (EST/EDT) for the Time Zone column when we converted the time.
  const adminTzAbbr = adminTz
    ? new Intl.DateTimeFormat("en-US", { timeZone: adminTz, timeZoneName: "short" })
        .formatToParts(new Date())
        .find((p) => p.type === "timeZoneName")?.value || ""
    : "";

  // Dynamic steps based on order status
  const steps = React.useMemo(() => {
    return getStepsFromStatus(orderDetails?.order_status || "Scheduled");
  }, [orderDetails?.order_status]);

  // Calculate responsive progress line width
  const progressLineWidth = React.useMemo(() => {
    // Responsive breakpoints
    if (screenWidth >= 1024) return 94; // lg screens
    if (screenWidth >= 768) return 90;  // md screens
    if (screenWidth >= 640) return 85;  // sm screens
    return 80; // mobile screens
  }, [screenWidth]);

  // Order basic info
  const order = React.useMemo(
    () => ({
      orderId: orderDetails?.external_order_id?.toString() || orderId || "-",
      route: completeDetails?.RouteNo || "-",
      driver: completeDetails?.DriverFirstName && completeDetails?.DriverLastName
        ? `${completeDetails.DriverFirstName} ${completeDetails.DriverLastName}`
        : "-",
      deliveredAt: fmtUtcTime(orderDetails?.DeliveryArrivalUtc) || "-",
    }),
    [orderDetails, orderId, completeDetails]
  );

  // Customer info
  const customer = React.useMemo(
    () => ({
      name: orderDetails?.customer_name || completeDetails?.Caller || "-",
      email: orderDetails?.customer_email || completeDetails?.Email || "-",
      phone: completeDetails?.Phone || "-",
    }),
    [orderDetails, completeDetails]
  );

  // Order info
  const orderInfo = React.useMemo(
    () => ({
      // All times from the normalized true-UTC columns, shown in the admin tz (like the
      // dashboard). order_created_on is already true UTC.
      orderedOn: fmtUtcDate(orderDetails?.order_created_on),
      roundTrip: completeDetails?.RoundTrip ? "Y" : "N",
      pickupFrom: fmtUtcDate(orderDetails?.PickupFromUtc),
      pickupTo: fmtUtcDate(orderDetails?.PickupToUtc),
      pickupArrival: fmtUtcDate(orderDetails?.PickupArrivalUtc),
      deliveryFrom: fmtUtcDate(orderDetails?.DeliveryFromUtc),
      deliveryTo: fmtUtcDate(orderDetails?.DeliveryToUtc),
      deliveryArrival: fmtUtcDate(orderDetails?.DeliveryArrivalUtc),
      service: completeDetails?.ServiceName || "-",
      vehicle: completeDetails?.VehicleName || "-",
      pieces: completeDetails?.OrderPackages?.reduce((acc: number, pkg: any) => acc + (pkg.PackageCount || 0), 0)?.toString() || "-",
      weight: completeDetails?.sWeight?.toString() || "-",
      declaredValue: completeDetails?.sValue ? formatCurrency(completeDetails.sValue) : "-",
      cod: `${formatCurrency(completeDetails?.COD || 0)} at ${completeDetails?.DrvCollectLoc || "D"}`,
      chargesBase: formatCurrency(orderDetails?.order_charge || completeDetails?.OrderCharge || 0),
      chargesPackage: formatCurrency(orderDetails?.package_charge || completeDetails?.PackageCharge || 0),
      chargesTotal: formatCurrency(orderDetails?.grand_total || completeDetails?.GrandTotal || 0),
    }),
    [orderDetails, completeDetails]
  );

  // Pickup info
  const pickupInfo = React.useMemo(
    () => ({
      company: completeDetails?.PCoName || "-",
      contact: completeDetails?.PContact || "-",
      phone: completeDetails?.PPhone || "-",
      address: orderDetails?.pickup_location ||
        [completeDetails?.PStreet, completeDetails?.PStreet2, completeDetails?.PCity, completeDetails?.PState, completeDetails?.PZip]
          .filter(Boolean)
          .join(", ") || "-",
      pickupInstructions: completeDetails?.PSpecInstr || "-",
      deliveryInstructions: completeDetails?.DSpecInstr || "-",
    }),
    [orderDetails, completeDetails]
  );

  // Delivery info
  const deliveryInfo = React.useMemo(
    () => ({
      company: completeDetails?.DCoName || "-",
      contact: completeDetails?.DContact || "-",
      phone: completeDetails?.DPhone || "-",
      address: orderDetails?.drop_location ||
        [completeDetails?.DStreet, completeDetails?.DStreet2, completeDetails?.DCity, completeDetails?.DState, completeDetails?.DZip]
          .filter(Boolean)
          .join(", ") || "-",
    }),
    [orderDetails, completeDetails]
  );

  // Order status/events
  const orderStatus = React.useMemo<OrderStatusRow[]>(() => {
    // Prefer the real tracking events saved on the order (from GetOrderProgress).
    // No need to derive the timeline from individual order fields anymore.
    const apiEvents = Array.isArray(orderDetails?.events) ? orderDetails.events : [];
    if (apiEvents.length > 0) {
      return [...apiEvents]
        .sort(
          (a: any, b: any) =>
            (new Date(b?.EventDateTimeWithOffSet || b?.EventDateTime).getTime() || 0) -
            (new Date(a?.EventDateTimeWithOffSet || a?.EventDateTime).getTime() || 0)
        )
        .map((ev: any) => ({
          location:
            ev?.Location && String(ev.Location).trim() ? String(ev.Location).trim() : "-",
          // Event time shown in the admin timezone (like the rest of the page).
          refNo2: fmtEventTime(ev),
          timeZone: ev?.EventDateTimeWithOffSet
            ? adminTzAbbr || ev?.TimeZoneAbbrev || "-"
            : ev?.TimeZoneAbbrev || completeDetails?.PTimeZoneText || "-",
          details: ev?.Details || "-",
        }));
    }

    // Fallback: derive the timeline from order fields (orders not yet refreshed
    // with events).
    const statusCodes = completeDetails?.ShipmentStatusCodes || [];

    // If we have shipment status codes, use them
    if (statusCodes.length > 0) {
      return statusCodes.map((status: any) => ({
        location: status.Location || "-",
        refNo2: fmtDatePlain(status.EventUTC || status.ServerUTC, true),
        timeZone: status.TimeZoneText || completeDetails?.PTimeZoneText || "CST",
        details: status.StatusDescription || status.Details || "-",
      }));
    }

    // Build status from order events and current state
    const events: OrderStatusRow[] = [];

    // Add scheduled event
    if (completeDetails?.ScheduledUTC || completeDetails?.CreationUTC) {
      events.push({
        location: "-",
        refNo2: fmtDatePlain(completeDetails?.ScheduledUTC || completeDetails?.CreationUTC, true),
        timeZone: completeDetails?.PTimeZoneText || "CST",
        details: "Shipment information received",
      });
    }

    // Add pickup arrival if exists
    if (completeDetails?.PickupArrival) {
      events.push({
        location: `${completeDetails?.PCity || ""}, ${completeDetails?.PState || ""}`.trim() || "-",
        refNo2: fmtDatePlain(completeDetails?.PickupArrival),
        timeZone: completeDetails?.PTimeZoneText || "CST",
        details: "Driver reached pickup location",
      });
    }

    // Add pickup departure if exists
    if (completeDetails?.PickupDeparture) {
      events.push({
        location: `${completeDetails?.PCity || ""}, ${completeDetails?.PState || ""}`.trim() || "-",
        refNo2: fmtDatePlain(completeDetails?.PickupDeparture),
        timeZone: completeDetails?.PTimeZoneText || "CST",
        details: "Pickup completed",
      });
    }

    // Add delivery arrival if exists
    if (completeDetails?.DeliveryArrival) {
      events.push({
        location: `${completeDetails?.DCity || ""}, ${completeDetails?.DState || ""}`.trim() || "-",
        refNo2: fmtDatePlain(completeDetails?.DeliveryArrival),
        timeZone: completeDetails?.DTimeZoneText || "CST",
        details: "Shipment reached delivery location",
      });
    }

    // Add POD completion if exists
    if (completeDetails?.PODcompletion) {
      events.push({
        location: `${completeDetails?.DCity || ""}, ${completeDetails?.DState || ""}`.trim() || "-",
        refNo2: fmtDatePlain(completeDetails?.PODcompletion, false),
        timeZone: completeDetails?.DTimeZoneText || "CST",
        details: `Shipment completed and signed by [${completeDetails?.PODname || "Customer"}]`,
      });
    }

    // Sort by date descending (newest first)
    return events.sort((a, b) => {
      const dateA = new Date(a.refNo2).getTime() || 0;
      const dateB = new Date(b.refNo2).getTime() || 0;
      return dateB - dateA;
    });
  }, [orderDetails, completeDetails]);

  // Package details from OrderPackageItems
  const packages = React.useMemo<PackageRow[]>(() => {
    const packageItems = completeDetails?.OrderPackageItems || [];

    if (packageItems.length === 0) {
      return [];
    }

    return packageItems.map((pkg: any) => ({
      refNo: pkg.RefNo || "-",
      refNo2: pkg.RefNo2 || "-",
      refNo3: pkg.RefNo3 || "-",
      refNo4: pkg.RefNo4 || "-",
      type: pkg.PackageName || "-",
      weight: pkg.Weight || 0,
      length: pkg.Length || 0,
      width: pkg.Width || 0,
      height: pkg.Height || 0,
    }));
  }, [completeDetails]);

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
      },
      {
        name: "RefNo2",
        selector: (r: PackageRow) => r.refNo2,
        minWidth: "90px",
      },
      {
        name: "RefNo3",
        selector: (r: PackageRow) => r.refNo3,
        minWidth: "90px",
      },
      {
        name: "RefNo4",
        selector: (r: PackageRow) => r.refNo4,
        minWidth: "90px",
      },
      { name: "Type", selector: (r: PackageRow) => r.type, minWidth: "90px" },
      {
        name: "Weight",
        selector: (r: PackageRow) => String(r.weight),
        minWidth: "90px",
      },
      {
        name: "Length",
        selector: (r: PackageRow) => String(r.length),
        minWidth: "90px",
      },
      {
        name: "Width",
        selector: (r: PackageRow) => String(r.width),
        minWidth: "90px",
      },
      {
        name: "Height",
        selector: (r: PackageRow) => String(r.height),
        minWidth: "90px",
      },
    ],
    []
  );

  return (
    <>
      {loading ? (
        <div className="loaderdiv">
          <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="w-9 h-9 shrink-0 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center hover:bg-[#f8f8fa]"
              >
                <Icon
                  icon="mdi:arrow-left"
                  className="text-[20px] text-[#070f1b]"
                />
              </button>
              <div>
                <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b]">
                  Order Detailed Overview
                </div>
                <div className="text-[12px] sm:text-[14px] text-[#888889]">
                  Manage order details informations
                </div>
              </div>
            </div>
            {/* <button
          type="button"
          onClick={() => setAddEventOpen(true)}
          className="h-[40px] rounded-[10px] px-4 text-[14px] font-medium text-white w-full sm:w-auto"
          style={{
            backgroundImage:
              "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
          }}
        >
          Add Custom Event
        </button> */}
          </div>

          {/* Add Custom Event Sheet */}
          <Sheet open={addEventOpen} onOpenChange={setAddEventOpen}>
            <SheetOverlay onClick={() => setAddEventOpen(false)} />
            <SheetContent>
              <div className="flex flex-col h-full">
                {/* Sheet header */}
                <div className="px-5 py-5 flex items-center justify-between">
                  <div className="text-[18px] font-bold text-[#070f1b]">
                    Add Custom Event
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddEventOpen(false)}
                    className="w-9 h-9 rounded-full border border-[#eff1f8] flex items-center justify-center"
                    aria-label="Close"
                  >
                    <Icon icon="mdi:close" className="text-[18px] text-[#888889]" />
                  </button>
                </div>

                {/* Sheet body */}
                <div className="px-5 pb-5 flex-1 overflow-y-auto">
                  <div className="text-[12px] text-[#888889] mb-3">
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

                  <div className="mt-3 flex items-start gap-2 text-[11px] text-[#888889]">
                    <img src={ICONS.grayinfo} alt="info" className="w-4 h-4" />
                    <span>
                      This is intended solely for the internal team. It won't affect
                      delivery status.
                    </span>
                  </div>
                </div>

                {/* Sheet footer */}
                <div className="p-5 border-t border-[#eff1f8]">
                  <button
                    type="button"
                    onClick={() => {
                      // UI-only: just close for now
                      setAddEventOpen(false);
                    }}
                    className="w-full h-[48px] rounded-[12px] text-[14px] font-semibold text-white"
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
          <div className="bg-white border border-[#eff1f8] rounded-[20px] p-4 sm:p-5 overflow-x-auto">
            <div className="relative flex items-start justify-between min-w-[520px]">
              {/* progress lines */}
              <div
                className="absolute left-[20px] top-[20px] h-[2px] bg-[#eff1f8]"
                style={{
                  width: `${progressLineWidth}%`,
                }}
              />
              <div
                className="absolute left-[20px] top-[20px] h-[2px] bg-[#34a853]"
                style={{
                  width: `${((steps.filter((s) => s.done).length - 1) / (steps.length - 1)) * progressLineWidth}%`,
                }}
              />

              {steps.map((s) => (
                <div key={s.key} className="flex flex-col items-center gap-2 z-10">
                  <div
                    className="w-10 h-10 rounded-[20px] flex items-center justify-center"
                    style={{
                      background: s.done ? "#34a853" : "#eff1f8",
                    }}
                  >
                    {s.done ? (
                      <Icon
                        icon="mdi:check-bold"
                        className="text-white text-[22px]"
                      />
                    ) : (
                      <div className="text-[16px] font-bold text-[#888889]">
                        {s.badgeText}
                      </div>
                    )}
                  </div>
                  <div className="text-[12px] sm:text-[14px] text-[#070f1b] text-center max-w-[130px]">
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
                  ].filter(([, value]) => value && value !== "-").map(([label, value]) => (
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
                    ["Ordered By Name", customer.name],
                    ["Ordered By Email", customer.email],
                    ["Ordered By Phone", customer.phone],
                  ].filter(([, value]) => value && value !== "-").map(([label, value]) => (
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
        </div>
      )}
    </>
  );
};

export default OrderDetailsScreen;