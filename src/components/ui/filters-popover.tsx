import React from "react";
import { Icon } from "@iconify/react";

export type DateFilter = "Today" | "This Week" | "This Month" | "Custom";

type StatusFilter =
  | "All"
  | "At Risk"
  | "On Track"
  | "Completed"
  | "Delayed"
  | "Behind Pace";

type BasePopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
};

const BasePopover: React.FC<BasePopoverProps> = ({
  open,
  onOpenChange,
  className = "",
  children,
}) => {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;

    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) onOpenChange(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      mq.removeEventListener?.("change", sync);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open, onOpenChange]);

  // On mobile, prevent the *page* from scrolling behind the popover.
  React.useEffect(() => {
    if (!open) return;
    if (!isMobile) return;
    document.body.classList.add("overflow-hidden");
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [open, isMobile]);

  if (!open) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        onClick={() => onOpenChange(false)}
        className={[
          "fixed inset-0 z-40 bg-black/30",
          isMobile ? "" : "hidden",
        ].join(" ")}
        aria-label="Close"
      />

      <div
        ref={ref}
        className={[
          // Mobile: fixed, constrained height (internal scroll).
          "fixed z-50 left-1/2 -translate-x-1/2 w-[min(92vw,340px)]",
          "top-[86px] max-h-[calc(100dvh-100px)] overflow-y-auto overscroll-contain no-scrollbar",
          // Desktop: normal popover anchored to trigger.
          "sm:absolute sm:top-auto sm:left-auto sm:translate-x-0 sm:right-0 sm:mt-3 sm:max-h-none sm:overflow-visible sm:w-[280px]",
          "bg-white rounded-[16px] shadow-[0px_4px_24px_rgba(0,0,0,0.1)] overflow-hidden",
          className,
        ].join(" ")}
      >
        {children}
      </div>
    </>
  );
};

export type OrderDeliveryStatus =
  | "Driver Assigned"
  | "Pickup Completed"
  | "Scheduled"
  | "Delivery Completed";

export type OrderDeliveryStatusFilter = "All" | OrderDeliveryStatus;

// Deadline-based route/order status (same set used on the dashboard & routes pages).
export type RouteStatusFilter = "All" | "At Risk" | "On Track" | "Completed" | "Delayed";

export type ServiceType =
  | "Dedicated Personnel"
  | "Linehaul"
  | "Next-Day"
  | "DDS Next-Day"
  | "Regional Run"
  | "Regular"
  | "Stat"
  | "Super Stat";

export type ServiceTypeFilter = "All" | ServiceType;

export type NewOrderStatusFilter = "All" | OrderDeliveryStatus;

export const OrdersStatusPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (value: OrderDeliveryStatusFilter) => void;
}> = ({ open, onOpenChange, onSelect }) => {
  return (
    <BasePopover
      open={open}
      onOpenChange={onOpenChange}
      className="sm:w-[240px]"
    >
      <div className="p-4 sm:p-5 flex flex-col gap-4 sm:gap-6 text-[14px] sm:text-[16px] text-[#070f1b]">
        {(
          [
            "All",
            "Driver Assigned",
            "Pickup Completed",
            "Scheduled",
            "Delivery Completed",
          ] as const
        ).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              onSelect(opt);
              onOpenChange(false);
            }}
            className="text-left"
          >
            {opt}
          </button>
        ))}
      </div>
    </BasePopover>
  );
};

export const RouteDetailsFiltersPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusValue: OrderDeliveryStatusFilter;
  serviceTypeValue: ServiceTypeFilter;
  routeStatusValue: RouteStatusFilter;
  onApply: (next: {
    status: OrderDeliveryStatusFilter;
    serviceType: ServiceTypeFilter;
    routeStatus: RouteStatusFilter;
  }) => void;
}> = ({
  open,
  onOpenChange,
  statusValue,
  serviceTypeValue,
  routeStatusValue,
  onApply,
}) => {
  const [draftStatus, setDraftStatus] =
    React.useState<OrderDeliveryStatusFilter>(statusValue);
  const [draftServiceType, setDraftServiceType] =
    React.useState<ServiceTypeFilter>(serviceTypeValue);
  const [draftRouteStatus, setDraftRouteStatus] =
    React.useState<RouteStatusFilter>(routeStatusValue);

  React.useEffect(() => {
    if (!open) return;
    setDraftStatus(statusValue);
    setDraftServiceType(serviceTypeValue);
    setDraftRouteStatus(routeStatusValue);
  }, [open, statusValue, serviceTypeValue, routeStatusValue]);

  return (
    <BasePopover open={open} onOpenChange={onOpenChange} className="sm:w-[340px]">
      <div className="p-4 sm:p-5 flex flex-col gap-6 text-[14px] sm:text-[16px] text-[#070f1b]">
        <div className="flex flex-col gap-4">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Route Status
          </div>
          <div className="flex flex-col gap-4">
            {(
              ["All", "At Risk", "On Track", "Completed", "Delayed"] as const
            ).map((opt) => (
              <CheckboxRow
                key={opt}
                label={opt}
                selected={opt === draftRouteStatus}
                onSelect={() => setDraftRouteStatus(opt)}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Status
          </div>
          <div className="flex flex-col gap-4">
            {(
              [
                "All",
                "Driver Assigned",
                "Pickup Completed",
                "Scheduled",
                "Delivery Completed",
              ] as const
            ).map((opt) => (
              <CheckboxRow
                key={opt}
                label={opt}
                selected={opt === draftStatus}
                onSelect={() => setDraftStatus(opt)}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Service Type
          </div>
          <div className="flex flex-col gap-4">
            {(
              [
                "All",
                "Dedicated Personnel",
                "Linehaul",
                "Next-Day",
                "DDS Next-Day",
                "Regional Run",
                "Regular",
                "Stat",
                "Super Stat",
              ] as const
            ).map((opt) => (
              <CheckboxRow
                key={opt}
                label={opt}
                selected={opt === draftServiceType}
                onSelect={() => setDraftServiceType(opt)}
              />
            ))}
          </div>
        </div>
      </div>

      <FooterButtons
        onClear={() => {
          setDraftStatus("All");
          setDraftServiceType("All");
          setDraftRouteStatus("All");
          onApply({ status: "All", serviceType: "All", routeStatus: "All" });
          onOpenChange(false);
        }}
        onApply={() => {
          onApply({
            status: draftStatus,
            serviceType: draftServiceType,
            routeStatus: draftRouteStatus,
          });
          onOpenChange(false);
        }}
      />
    </BasePopover>
  );
};

export type UsersFilterMenuItem = "Role" | "Site";

export const UsersFiltersPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (value: UsersFilterMenuItem) => void;
}> = ({ open, onOpenChange, onSelect }) => {
  return (
    <BasePopover
      open={open}
      onOpenChange={onOpenChange}
      className="sm:w-[180px]"
    >
      <div className="p-4 sm:p-5 flex flex-col gap-4 sm:gap-6 text-[14px] sm:text-[16px] text-[#070f1b]">
        {(["Role", "Site"] as const).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              onSelect(opt);
              onOpenChange(false);
            }}
            className="text-left w-full"
          >
            {opt}
          </button>
        ))}
      </div>
    </BasePopover>
  );
};

export const UsersFilterOptionsPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  options: string[];
  onSelect: (value: string) => void;
}> = ({ open, onOpenChange, title, options, onSelect }) => {
  const normalizedOptions = React.useMemo(() => {
    // Ensure "All" doesn't show twice if the data already contains it.
    const unique = Array.from(new Set(options));
    return unique.filter((o) => o !== "All");
  }, [options]);

  return (
    <BasePopover
      open={open}
      onOpenChange={onOpenChange}
      className="sm:w-[240px]"
    >
      <div className="p-5">
        <div className="text-[14px] font-semibold text-[#070f1b] mb-4">
          {title}
        </div>
        <div className="flex flex-col gap-3 text-[14px] text-[#070f1b]">
          {["All", ...normalizedOptions].map((opt) => (
            <button
              key={opt}
              type="button"
              className="text-left w-full hover:text-[#0882df] transition-colors"
              onClick={() => {
                onSelect(opt);
                onOpenChange(false);
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </BasePopover>
  );
};

const FooterButtons: React.FC<{
  onClear: () => void;
  onApply: () => void;
  disableApply?: boolean;
}> = ({ onClear, onApply, disableApply = false }) => {
  return (
    <div className="grid grid-cols-2 w-full">
      <button
        type="button"
        onClick={onClear}
        className="h-12 border-t border-r border-black/10 text-[15px] font-semibold text-[#f04949]"
      >
        Clear All
      </button>
      <button
        type="button"
        onClick={onApply}
        disabled={disableApply}
        className="h-12 border-t border-black/10 text-[15px] font-semibold text-[#0882df] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Apply
      </button>
    </div>
  );
};

const RadioRow: React.FC<{
  label: string;
  selected: boolean;
  onSelect: () => void;
}> = ({ label, selected, onSelect }) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex items-center justify-between gap-6"
    >
      <span className="text-[14px] text-[#070f1b] text-left flex-1">
        {label}
      </span>
      <span
        className="w-6 h-6 rounded-full border flex items-center justify-center"
        style={{ borderColor: selected ? "#0882df" : "#d5d9e6" }}
        aria-hidden
      >
        {selected && <span className="w-3 h-3 rounded-full bg-[#0882df]" />}
      </span>
    </button>
  );
};

const CheckboxRow: React.FC<{
  label: string;
  selected: boolean;
  onSelect: () => void;
}> = ({ label, selected, onSelect }) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex items-center justify-between gap-6"
    >
      <span className="text-[14px] text-[#070f1b] text-left flex-1">
        {label}
      </span>
      <span
        className={[
          "w-6 h-6 rounded-[6px] border flex items-center justify-center",
          selected
            ? "bg-[#0882df] border-[#0882df]"
            : "bg-white border-[#d5d9e6]",
        ].join(" ")}
        aria-hidden
      >
        {selected && (
          <span className="text-white text-[14px] leading-none">✓</span>
        )}
      </span>
    </button>
  );
};

const DatePickerRow: React.FC<{
  value: string;
  onChange: (value: string) => void;
  onInteract: () => void;
  enabled: boolean;
}> = ({ value, onChange, onInteract, enabled }) => {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  // Format date for display (YYYY-MM-DD -> MM/DD/YYYY)
  const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return "Select Date";
    try {
      const date = new Date(dateStr + "T00:00:00"); // Add time to avoid timezone issues
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const handleClick = () => {
    if (!enabled) {
      onInteract();
      return;
    }
    // Trigger the date picker
    if (inputRef.current) {
      if (typeof inputRef.current.showPicker === "function") {
        inputRef.current.showPicker();
      } else {
        inputRef.current.click();
      }
    }
  };

  return (
    <div
      className={[
        "relative bg-white border border-[#eff1f8] rounded-[10px] px-4 py-2",
        "flex items-center justify-between overflow-hidden w-full",
        enabled
          ? "opacity-100 cursor-pointer hover:border-[#0882df] transition-colors"
          : "opacity-60 cursor-not-allowed",
      ].join(" ")}
      onClick={handleClick}
      onMouseDown={(e) => {
        if (!enabled) {
          e.preventDefault();
          onInteract();
        }
      }}
    >
      <div className="flex items-center gap-2.5">
       <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
  <path d="M16.7502 2C16.7502 1.59 16.4102 1.25 16.0002 1.25C15.5902 1.25 15.2502 1.59 15.2502 2V3.5H8.75023V2C8.75023 1.59 8.41023 1.25 8.00023 1.25C7.59023 1.25 7.25023 1.59 7.25023 2V3.56C4.55023 3.81 3.24023 5.42 3.04023 7.81C3.02023 8.1 3.26023 8.34 3.54023 8.34H20.4602C20.7502 8.34 20.9902 8.09 20.9602 7.81C20.7602 5.42 19.4502 3.81 16.7502 3.56V2Z" fill="#070F1B"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="M4 9.83984C3.45 9.83984 3 10.2898 3 10.8398V16.9998C3 19.9998 4.5 21.9998 8 21.9998H16C19.5 21.9998 21 19.9998 21 16.9998V10.8398C21 10.2898 20.55 9.83984 20 9.83984H4ZM9.06 18.3298C9 18.3698 8.94 18.3998 8.88 18.4198C8.82 18.4498 8.76 18.4698 8.7 18.4798C8.63 18.4898 8.57 18.4998 8.5 18.4998C8.37 18.4998 8.24 18.4698 8.12 18.4198C7.99 18.3698 7.89 18.2998 7.79 18.2098C7.61 18.0198 7.5 17.7598 7.5 17.4998C7.5 17.2398 7.61 16.9798 7.79 16.7898C7.89 16.6998 7.99 16.6298 8.12 16.5798C8.3 16.4998 8.5 16.4798 8.7 16.5198C8.76 16.5298 8.82 16.5498 8.88 16.5798C8.94 16.5998 9 16.6298 9.06 16.6698C9.11 16.7098 9.16 16.7498 9.21 16.7898C9.39 16.9798 9.5 17.2398 9.5 17.4998C9.5 17.7598 9.39 18.0198 9.21 18.2098C9.16 18.2498 9.11 18.2998 9.06 18.3298ZM8.5 14.9998C8.24 14.9998 7.98 14.8898 7.79 14.7098C7.61 14.5198 7.5 14.2598 7.5 13.9998C7.5 13.7398 7.61 13.4798 7.79 13.2898C8.07 13.0098 8.51 12.9198 8.88 13.0798C9.01 13.1298 9.12 13.1998 9.21 13.2898C9.39 13.4798 9.5 13.7398 9.5 13.9998C9.5 14.2598 9.39 14.5198 9.21 14.7098C9.02 14.8898 8.76 14.9998 8.5 14.9998ZM12 18.4998C11.74 18.4998 11.48 18.3898 11.29 18.2098C11.11 18.0198 11 17.7598 11 17.4998C11 17.2398 11.11 16.9798 11.29 16.7898C11.66 16.4198 12.34 16.4198 12.71 16.7898C12.89 16.9798 13 17.2398 13 17.4998C13 17.7598 12.89 18.0198 12.71 18.2098C12.52 18.3898 12.26 18.4998 12 18.4998ZM12.56 14.8298C12.5 14.8698 12.44 14.8998 12.38 14.9198C12.32 14.9498 12.26 14.9698 12.2 14.9798C12.13 14.9898 12.07 14.9998 12 14.9998C11.74 14.9998 11.48 14.8898 11.29 14.7098C11.11 14.5198 11 14.2598 11 13.9998C11 13.7398 11.11 13.4798 11.29 13.2898C11.38 13.1998 11.49 13.1298 11.62 13.0798C11.99 12.9198 12.43 13.0098 12.71 13.2898C12.89 13.4798 13 13.7398 13 13.9998C13 14.2598 12.89 14.5198 12.71 14.7098C12.66 14.7498 12.61 14.7898 12.56 14.8298ZM15.5 18.4998C15.24 18.4998 14.98 18.3898 14.79 18.2098C14.61 18.0198 14.5 17.7598 14.5 17.4998C14.5 17.2398 14.61 16.9798 14.79 16.7898C15.16 16.4198 15.84 16.4198 16.21 16.7898C16.39 16.9798 16.5 17.2398 16.5 17.4998C16.5 17.7598 16.39 18.0198 16.21 18.2098C16.02 18.3898 15.76 18.4998 15.5 18.4998ZM16.06 14.8298C16 14.8698 15.94 14.8998 15.88 14.9198C15.82 14.9498 15.76 14.9698 15.7 14.9798C15.63 14.9898 15.56 14.9998 15.5 14.9998C15.24 14.9998 14.98 14.8898 14.79 14.7098C14.61 14.5198 14.5 14.2598 14.5 13.9998C14.5 13.7398 14.61 13.4798 14.79 13.2898C14.89 13.1998 14.99 13.1298 15.12 13.0798C15.3 12.9998 15.5 12.9798 15.7 13.0198C15.76 13.0298 15.82 13.0498 15.88 13.0798C15.94 13.0998 16 13.1298 16.06 13.1698C16.11 13.2098 16.16 13.2498 16.21 13.2898C16.39 13.4798 16.5 13.7398 16.5 13.9998C16.5 14.2598 16.39 14.5198 16.21 14.7098C16.16 14.7498 16.11 14.7898 16.06 14.8298Z" fill="#070F1B"/>
</svg>
        <span className="text-[14px] font-normal text-[#888889] leading-[14px] whitespace-nowrap">
          {formatDateForDisplay(value)}
        </span>
      </div>
      <Icon
        icon="mdi:chevron-down"
        className="text-[24px] text-[#888889] shrink-0"
        aria-hidden
      />

      {/* Real input (but visually hidden) so the native picker anchors correctly */}
      <input
        ref={inputRef}
        type="date"
        value={value}
        disabled={!enabled}
        onMouseDown={(e) => {
          if (!enabled) {
            e.preventDefault();
            onInteract();
          } else {
            onInteract();
          }
        }}
        onFocus={() => {
          if (enabled) {
            onInteract();
          }
        }}
        onChange={(e) => {
          if (enabled) {
            onChange(e.target.value);
          }
        }}
        className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
        aria-label="Select date"
        aria-disabled={!enabled}
      />
    </div>
  );
};

export const SortByPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: DateFilter;
  onApply: (value: DateFilter, customDate?: string) => void;
}> = ({ open, onOpenChange, value, onApply }) => {
  const [draft, setDraft] = React.useState<DateFilter>(value);
  const [customDate, setCustomDate] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setDraft(value);
      setCustomDate("");
    }
  }, [open, value]);

  return (
    <BasePopover
      open={open}
      onOpenChange={onOpenChange}
      className="sm:w-[280px]"
    >
      <div className="p-4 sm:p-5 flex flex-col gap-5 sm:gap-6">
        <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b] leading-normal whitespace-nowrap">
          Sort By
        </div>
        <div className="flex flex-col gap-4">
          {(["Today", "This Week", "This Month", "Custom"] as const).map(
            (opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDraft(opt)}
                className="flex items-center justify-between gap-6 w-full hover:opacity-80 transition-opacity"
              >
                <span className="text-[14px] font-normal text-[#070f1b] text-left flex-1 whitespace-nowrap">
                  {opt}
                </span>
                <div
                  className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    borderColor: opt === draft ? "#0882df" : "#d5d9e6",
                  }}
                >
                  {opt === draft && (
                    <div className="w-3 h-3 rounded-full bg-[#0882df]" />
                  )}
                </div>
              </button>
            )
          )}
          <DatePickerRow
            value={customDate}
            onChange={setCustomDate}
            enabled={draft === "Custom"}
            onInteract={() => setDraft("Custom")}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 w-full border-t border-[rgba(0,0,0,0.1)]">
        <button
          type="button"
          onClick={() => {
            setDraft("Today");
            setCustomDate("");
          }}
          className="h-12 border-r border-[rgba(0,0,0,0.1)] text-[14px] font-semibold text-[#f04949] hover:bg-[#fef2f2] transition-colors whitespace-nowrap"
        >
          Clear All
        </button>
        <button
          type="button"
          disabled={draft === "Custom" && !customDate}
          onClick={() => {
            onApply(draft, customDate);
            onOpenChange(false);
          }}
          className="h-12 text-[14px] font-semibold text-[#0882df] hover:bg-[#f0f9ff] transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          Apply
        </button>
      </div>
    </BasePopover>
  );
};

export const RoutesFiltersPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusValue: StatusFilter;
  dateValue?: DateFilter;
  onApply: (next: {
    status: StatusFilter;
    date: DateFilter;
    customDate: string;
  }) => void;
}> = ({ open, onOpenChange, statusValue, dateValue = "Today", onApply }) => {
  const [draftStatus, setDraftStatus] =
    React.useState<StatusFilter>(statusValue);
  const [draftDate, setDraftDate] = React.useState<DateFilter>(dateValue);
  const [customDate, setCustomDate] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setDraftStatus(statusValue);
    setDraftDate(dateValue);
  }, [open, statusValue, dateValue]);

  // "Behind Pace" is a live "right now" check → it only makes sense for TODAY, so the
  // date filter is locked to Today while it's selected.
  const isBehindPace = draftStatus === "Behind Pace";
  // Custom date must be picked before Apply is allowed.
  const customMissing = !isBehindPace && draftDate === "Custom" && !customDate;

  return (
    <BasePopover
      open={open}
      onOpenChange={onOpenChange}
      className="sm:w-[300px]"
    >
      <div className="p-4 sm:p-5 flex flex-col gap-5 sm:gap-6">
        <div className="flex flex-col gap-4 sm:gap-5">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Status
          </div>
          <div className="flex flex-col gap-4 w-full">
            {(
              [
                "All",
                "At Risk",
                "On Track",
                "Completed",
                "Delayed",
                "Behind Pace",
              ] as const
            ).map((opt) => (
              <CheckboxRow
                key={opt}
                label={opt}
                selected={opt === draftStatus}
                onSelect={() => {
                  setDraftStatus(opt);
                  // Behind Pace forces Today (no other date range applies).
                  if (opt === "Behind Pace") {
                    setDraftDate("Today");
                    setCustomDate("");
                  }
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:gap-5">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Date
          </div>
          {isBehindPace && (
            <div className="text-[12px] text-[#888889] -mt-2">
              "Behind Pace" applies to today only.
            </div>
          )}
          <div
            className={`flex flex-col gap-4 w-full ${
              isBehindPace ? "opacity-50 pointer-events-none" : ""
            }`}
          >
            {(["Today", "This Week", "This Month", "Custom"] as const).map(
              (opt) => (
                <RadioRow
                  key={opt}
                  label={opt}
                  selected={opt === draftDate}
                  onSelect={() => setDraftDate(opt)}
                />
              )
            )}
            <DatePickerRow
              value={customDate}
              onChange={setCustomDate}
              enabled={draftDate === "Custom" && !isBehindPace}
              onInteract={() => setDraftDate("Custom")}
            />
          </div>
        </div>
      </div>

      <FooterButtons
        disableApply={customMissing}
        onClear={() => {
          setDraftStatus("All");
          setDraftDate("Today");
          setCustomDate("");
        }}
        onApply={() => {
          onApply({ status: draftStatus, date: draftDate, customDate });
          onOpenChange(false);
        }}
      />
    </BasePopover>
  );
};

export const OrdersFiltersPopover: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusValue: NewOrderStatusFilter;
  dateValue: DateFilter;
  onApply: (next: {
    status: NewOrderStatusFilter;
    date: DateFilter;
    customDate: string;
  }) => void;
}> = ({ open, onOpenChange, statusValue, dateValue, onApply }) => {
  const [draftStatus, setDraftStatus] =
    React.useState<NewOrderStatusFilter>(statusValue);
  const [draftDate, setDraftDate] = React.useState<DateFilter>(dateValue);
  const [customDate, setCustomDate] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setDraftStatus(statusValue);
    setDraftDate(dateValue);
  }, [open, statusValue, dateValue]);

  return (
    <BasePopover
      open={open}
      onOpenChange={onOpenChange}
      className="sm:w-[275px]"
    >
      <div className="p-4 sm:p-5 flex flex-col gap-5 sm:gap-6">
        <div className="flex flex-col gap-4 sm:gap-5">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Status
          </div>
          <div className="flex flex-col gap-4 w-full">
            {(
              [
                "All",
                "Scheduled",
                "Driver Assigned",
                "Pickup Completed",
                "Delivery Completed",
              ] as const
            ).map((opt) => (
              <RadioRow
                key={opt}
                label={opt}
                selected={opt === draftStatus}
                onSelect={() => setDraftStatus(opt)}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:gap-5">
          <div className="text-[14px] sm:text-[16px] font-bold text-[#070f1b]">
            Filter by Date
          </div>
          <div className="flex flex-col gap-4 w-full">
            {(["Today", "This Week", "This Month", "Custom"] as const).map(
              (opt) => (
                <RadioRow
                  key={opt}
                  label={opt}
                  selected={opt === draftDate}
                  onSelect={() => setDraftDate(opt)}
                />
              )
            )}
            <DatePickerRow
              value={customDate}
              onChange={setCustomDate}
              enabled={draftDate === "Custom"}
              onInteract={() => setDraftDate("Custom")}
            />
          </div>
        </div>
      </div>

      <FooterButtons
        disableApply={draftDate === "Custom" && !customDate}
        onClear={() => {
          setDraftStatus("All");
          setDraftDate("Today");
          setCustomDate("");
        }}
        onApply={() => {
          onApply({ status: draftStatus, date: draftDate, customDate });
          onOpenChange(false);
        }}
      />
    </BasePopover>
  );
};
