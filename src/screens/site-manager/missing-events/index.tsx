import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";

type MissingEventRow = {
  route: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerAvatar: string;
  pickupLocation: string;
  dropLocation: string;
  lastUpdated: string;
};

const SiteManagerMissingEvents: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const pageSize = 10;

  const rows = React.useMemo<MissingEventRow[]>(
    () => [
      {
        route: "RT-101",
        orderId: "RT-201-012",
        customerName: "Michelle Martinez",
        customerEmail: "michelle@gmail.com",
        customerAvatar: IMAGES.Avatar1,
        pickupLocation: "Downtown District",
        dropLocation: "City Center Square",
        lastUpdated: "Today, 10:05 AM",
      },
      {
        route: "RT-102",
        orderId: "RT-202-013",
        customerName: "Lucia Romero",
        customerEmail: "lucia@gmail.com",
        customerAvatar: IMAGES.Avatar2,
        pickupLocation: "Westside Area",
        dropLocation: "Eastside District",
        lastUpdated: "Today, 9:55 AM",
      },
      {
        route: "RT-103",
        orderId: "RT-203-014",
        customerName: "Josh Jackson",
        customerEmail: "Josh47@gmail.com",
        customerAvatar: IMAGES.Avatar3,
        pickupLocation: "Northside Plaza",
        dropLocation: "Uptown Marketplace",
        lastUpdated: "Today, 10:05 AM",
      },
      {
        route: "RT-104",
        orderId: "RT-204-015",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        customerAvatar: IMAGES.Avatar4,
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        lastUpdated: "Today, 9:55 AM",
      },
      {
        route: "RT-104",
        orderId: "RT-205-016",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        customerAvatar: IMAGES.Avatar4,
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        lastUpdated: "Today, 10:05 AM",
      },
      {
        route: "RT-104",
        orderId: "RT-206-017",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        customerAvatar: IMAGES.Avatar4,
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        lastUpdated: "Today, 10:05 AM",
      },
      {
        route: "RT-104",
        orderId: "RT-207-018",
        customerName: "Timothy Smith",
        customerEmail: "tim23@gmail.com",
        customerAvatar: IMAGES.Avatar4,
        pickupLocation: "Returning to Hub",
        dropLocation: "Heading Back to Base",
        lastUpdated: "Today, 10:05 AM",
      },
    ],
    []
  );

  const totalCount = rows.length;
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const pagedRows = React.useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, safePage]);

  const columns = React.useMemo(
    () => [
      {
        name: "Route",
        selector: (row: MissingEventRow) => row.route,
        sortable: false,
        width: "120px",
        cell: (row: MissingEventRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.route}</div>
        ),
      },
      {
        name: "Order ID",
        selector: (row: MissingEventRow) => row.orderId,
        sortable: false,
        width: "160px",
        cell: (row: MissingEventRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.orderId}</div>
        ),
      },
      {
        name: "Customer Name",
        selector: (row: MissingEventRow) => row.customerName,
        sortable: false,
        minWidth: "260px",
        cell: (row: MissingEventRow) => (
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={row.customerAvatar}
              alt={row.customerName}
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[14px] text-[#070f1b] leading-[20px] truncate">
                {row.customerName}
              </div>
              <div className="text-[11px] text-[#888889] leading-[16px] truncate">
                {row.customerEmail}
              </div>
            </div>
          </div>
        ),
      },
      {
        name: "Pickup Location",
        selector: (row: MissingEventRow) => row.pickupLocation,
        sortable: false,
        minWidth: "220px",
        cell: (row: MissingEventRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            <Icon icon="mdi:map-marker" className="text-[16px] text-[#888889]" />
            {row.pickupLocation}
          </div>
        ),
      },
      {
        name: "Drop Location",
        selector: (row: MissingEventRow) => row.dropLocation,
        sortable: false,
        minWidth: "220px",
        cell: (row: MissingEventRow) => (
          <div className="flex items-center gap-2 text-[12px] text-[#888889]">
            <Icon icon="mdi:map-marker" className="text-[16px] text-[#888889]" />
            {row.dropLocation}
          </div>
        ),
      },
      {
        name: "Last Updated",
        selector: (row: MissingEventRow) => row.lastUpdated,
        sortable: false,
        width: "160px",
        cell: (row: MissingEventRow) => (
          <div className="text-[13px] text-[#888889]">{row.lastUpdated}</div>
        ),
      },
    ],
    []
  );

  const from = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, totalCount);

  return (
    <div className="flex flex-col gap-6">
      {/* Alert */}
      <div className="bg-[#fef0f0] rounded-[12px] px-4 py-3 flex items-start gap-3">
        <div className="w-9 h-9 rounded-[8px] bg-[#f04949] flex items-center justify-center shrink-0">
          <Icon icon="mdi:alert" className="text-white text-[18px]" />
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-[#f04949] leading-[18px]">
            Immediate Action Required
          </div>
          <div className="text-[12px] text-[#888889] leading-[16px]">
            {totalCount} undelivered packages are missing delivery events. Events
            must be added to maintain chain of custody and ensure accurate
            reporting.
          </div>
        </div>
      </div>

      {/* Title */}
      <div>
        <div className="text-[20px] sm:text-[24px] font-bold text-[#070f1b] leading-[30px]">
          Orders Requiring Events
        </div>
        <div className="text-[12px] sm:text-[14px] text-[#888889]">
          All undelivered orders requiring event documentation
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] overflow-hidden">
        <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
          <DataTable
            columns={columns}
            data={pagedRows}
            responsive
            className="modern-data-table"
            noDataComponent={
              <div className="text-center py-8 flex flex-col items-center justify-center">
                <Icon
                  icon="mdi:clipboard-text-outline"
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

        {/* Footer (Figma-like) */}
        <div className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3">
          <div className="text-[12px] text-[#070f1b] font-medium">
            Showing {from}-{to} of {totalCount}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Previous page"
            >
              <Icon icon="mdi:chevron-left" className="text-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={safePage === pageCount}
              className="w-9 h-9 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
              aria-label="Next page"
            >
              <Icon icon="mdi:chevron-right" className="text-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteManagerMissingEvents;

