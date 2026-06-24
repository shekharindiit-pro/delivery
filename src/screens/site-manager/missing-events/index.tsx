import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";

type MissingEventRow = {
  route: string;
  driverName: string;
  orderId: string;
  pickupContact: string;
  pickupLocation: string;
  dropLocation: string;
  lastUpdated: string;
};

const SiteManagerMissingEvents: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const pageSize = 10;

  const { handle_get_missing_events_req } = HandleApiRequest();
  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState<MissingEventRow[]>([]);

  // Undelivered orders (due today, before the 9 PM EST cutoff) with no event logged in
  // the last hour — scoped to this site manager's assigned site(s).
  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await handle_get_missing_events_req({});
        if (cancelled) return;
        const apiRows = res.success ? res.body?.rows || [] : [];
        setRows(
          apiRows.map((r: any) => ({
            route: r.route || "-",
            driverName: r.driverName || "-",
            orderId: r.orderId || "-",
            pickupContact: r.pickupContact || "-",
            pickupLocation: r.pickupLocation || "-",
            dropLocation: r.dropLocation || "-",
            lastUpdated: r.lastUpdated || "-",
          }))
        );
        setPage(1);
      } catch {
        if (!cancelled) setRows([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        selector: (row: MissingEventRow) => row.driverName,
        sortable: false,
        minWidth: "200px",
        cell: (row: MissingEventRow) => (
          <div className="flex flex-col min-w-0">
            <div className="text-[14px] text-[#070f1b] leading-[20px] truncate">
              {row.driverName}
            </div>
            <div className="text-[11px] text-[#888889] leading-[16px]">
              {row.route}
            </div>
          </div>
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
        name: "Pickup Contact",
        selector: (row: MissingEventRow) => row.pickupContact,
        sortable: false,
        minWidth: "200px",
        cell: (row: MissingEventRow) => (
          <div className="text-[14px] text-[#070f1b] truncate">
            {row.pickupContact}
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
      {/* Alert — only when there are orders missing events */}
      {totalCount > 0 && (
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
      )}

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
            progressPending={loading}
            progressComponent={
              <div className="py-10 flex items-center justify-center">
                <Sentry color="#2b5aac" size={30} speed={1} animating={true} />
              </div>
            }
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

