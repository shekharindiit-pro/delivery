import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { ICONS } from "@/contants/icons";
import {
  OrdersFiltersPopover,
  type OrderDeliveryStatus,
} from "@/components/ui/filters-popover";
import { useNavigate } from "react-router-dom";

type NewOrderRow = {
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

const NewOrder: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = React.useState(1);
  const perPage = 10;

  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [selectedStatus, setSelectedStatus] =
    React.useState<OrderDeliveryStatus | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<
    "Today" | "This Week" | "This Month" | "Custom"
  >("Today");

  const data = React.useMemo<NewOrderRow[]>(
    () => [
      {
        id: "103.121525",
        customerName: "Michelle Martinez",
        customerEmail: "michelle@gmail.com",
        pickupLocation: "88 Broadway, NYC",
        dropLocation: "455 N State St, Chicago",
        status: "Scheduled",
      },
      {
        id: "103.456785",
        customerName: "Lucia Romero",
        customerEmail: "lucia@gmail.com",
        pickupLocation: "500 Sunset Blvd, LA",
        dropLocation: "1900 Grant St, Denver",
        status: "Driver Assigned",
      },
      {
        id: "103.121525",
        customerName: "Josh Jackson",
        customerEmail: "Josh47@gmail.com",
        pickupLocation: "320 Pine St, Seattle",
        dropLocation: "3400 Wilshire Blvd, LA",
        status: "Pickup Completed",
      },
      {
        id: "103.121525",
        customerName: "Lucas Borg",
        customerEmail: "lucus@gmail.com",
        pickupLocation: "975 Peachtree St, ATL",
        dropLocation: "50 Fremont St, SF",
        status: "Delivery Completed",
      },
      {
        id: "103.121525",
        customerName: "Artsiom Horvat",
        customerEmail: "art23@gmail.com",
        pickupLocation: "4100 Biscayne Blvd",
        dropLocation: "200 Pearl St, Boulder",
        status: "Scheduled",
      },
      {
        id: "103.121525",
        customerName: "Gary Brooks",
        customerEmail: "gary45@gmail.com",
        pickupLocation: "600 Congress Ave, Austin",
        dropLocation: "700 Canal St, SF",
        status: "Scheduled",
      },
      {
        id: "103.121525",
        customerName: "Isabella Pérez",
        customerEmail: "pisa23@gmail.com",
        pickupLocation: "725 Boylston St, Boston",
        dropLocation: "500 Sunset Blvd, LA",
        status: "Delivery Completed",
      },
      {
        id: "103.121525",
        customerName: "Petar Petrović",
        customerEmail: "pprovi67@gmail.com",
        pickupLocation: "1020 Market St, SF",
        dropLocation: "975 Peachtree St, ATL",
        status: "Delivery Completed",
      },
      // duplicate to mimic 50 rows like Figma
      ...Array.from({ length: 42 }).map((_, i) => {
        const base = [
          {
            customerName: "Michelle Martinez",
            customerEmail: "michelle@gmail.com",
            pickupLocation: "88 Broadway, NYC",
            dropLocation: "455 N State St, Chicago",
            status: "Scheduled" as const,
          },
          {
            customerName: "Lucia Romero",
            customerEmail: "lucia@gmail.com",
            pickupLocation: "500 Sunset Blvd, LA",
            dropLocation: "1900 Grant St, Denver",
            status: "Driver Assigned" as const,
          },
          {
            customerName: "Josh Jackson",
            customerEmail: "Josh47@gmail.com",
            pickupLocation: "320 Pine St, Seattle",
            dropLocation: "3400 Wilshire Blvd, LA",
            status: "Pickup Completed" as const,
          },
          {
            customerName: "Lucas Borg",
            customerEmail: "lucus@gmail.com",
            pickupLocation: "975 Peachtree St, ATL",
            dropLocation: "50 Fremont St, SF",
            status: "Delivery Completed" as const,
          },
        ][i % 4];

        return {
          id: String(200000 + i),
          ...base,
        } satisfies NewOrderRow;
      }),
    ],
    []
  );

  const filtered = React.useMemo(() => {
    if (!selectedStatus) return data;
    return data.filter((d) => d.status === selectedStatus);
  }, [data, selectedStatus]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const endIdx = Math.min(startIdx + perPage, total);
  const pagedData = React.useMemo(
    () => filtered.slice(startIdx, endIdx),
    [filtered, startIdx, endIdx]
  );

  const columns = React.useMemo(
    () => [
      {
        name: "Order ID",
        minWidth: "140px",
        cell: (row: NewOrderRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.id}</div>
        ),
      },
      {
        name: "Customer Name",
        minWidth: "210px",
        cell: (row: NewOrderRow) => (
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
        minWidth: "220px",
        cell: (row: NewOrderRow) => (
          <div className="flex items-center gap-2 text-[14px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="truncate">{row.pickupLocation}</span>
          </div>
        ),
      },
      {
        name: "Drop Location",
        minWidth: "220px",
        cell: (row: NewOrderRow) => (
          <div className="flex items-center gap-2 text-[14px] text-[#888889]">
            <img src={ICONS.mapMarkerIcon} alt="loc" className="w-4 h-4" />
            <span className="truncate">{row.dropLocation}</span>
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
            onClick={() => navigate(`/routes/RT-101/orders/${row.id}`)}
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
          </button>
          <OrdersFiltersPopover
            open={filtersOpen}
            onOpenChange={setFiltersOpen}
            statusValue={selectedStatus ?? "All"}
            dateValue={selectedDate}
            onApply={({ status, date, customDate }) => {
              setSelectedStatus(status === "All" ? null : status);
              setSelectedDate(date);
              // date is UI-only for now; keep the selected custom date available later if needed
              void customDate;
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden bg-white">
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
      </div>

      {/* Mobile list */}
      <div className="md:hidden flex flex-col gap-3">
        {pagedData.map((o) => {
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
                type="button"
                className="mt-4 flex items-center gap-2 text-[14px] text-[#0882df]"
                onClick={() => navigate(`/routes/RT-101/orders/${o.id}`)}
              >
                <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
                View Details
              </button>
            </div>
          );
        })}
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
