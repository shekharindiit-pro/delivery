import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { useNavigate, useSearchParams } from "react-router-dom";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import toast from "react-hot-toast";
import { Sentry } from "react-activity";

type DriverRow = {
  id: string;
  driverNo: string;
  name: string;
  email: string;
  avatar: string;
  vehicleType: string;
  totalDeliveries: string;
  branding: string; // percent
};

const Drivers: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = React.useState(
    () => Number(searchParams.get("page")) || 1
  );
  const perPage = 10;
  const [search, setSearch] = React.useState(
    () => searchParams.get("search") || ""
  );
  const [total, setTotal] = React.useState(0);
  const [driversLoading, setDriversLoading] = React.useState(true);
  const [tableLoading, setTableLoading] = React.useState(false);
  const initialDoneRef = React.useRef(false);
  const [driversData, setDriversData] = React.useState<DriverRow[]>([]);
  const navigate = useNavigate();

  const { handle_get_all_drivers_req } = HandleApiRequest();

  // Transform API driver data to DriverRow format
  const transformDriverData = (apiDriver: any): DriverRow => {
    // Counts come pre-calculated from the backend (delivered/total)
    const deliveredCount = apiDriver.delivered_count ?? 0;
    const totalAssigned = apiDriver.total_assigned ?? 0;
    const deliveryStats = `${deliveredCount}/${totalAssigned}`;

    return {
      id: apiDriver._id || apiDriver.external_driver_id || '',
      driverNo: apiDriver.driver_no || apiDriver.external_driver_id || 'N/A',
      name: apiDriver.name || `${apiDriver.first_name || ''} ${apiDriver.last_name || ''}`.trim() || 'N/A',
      email: apiDriver.email || 'N/A',
      avatar: apiDriver.profile_picture || IMAGES.Avatar1,
      vehicleType: apiDriver.vehicle || 'N/A',
      totalDeliveries: deliveryStats,
      branding: apiDriver.branding || 'N/A'
    };
  };

  // Keep the URL in sync with the active search/page so they stay applied when
  // returning to this listing (e.g. via the back button from driver details).
  const syncUrlParams = (pageArg: number, searchArg: string) => {
    const params: Record<string, string> = {};
    if (searchArg) params.search = searchArg;
    if (pageArg > 1) params.page = String(pageArg);
    setSearchParams(params, { replace: true });
  };

  const fetchAllDrivers = async (pageArg: number, searchArg: string) => {
    try {
      syncUrlParams(pageArg, searchArg);
      if (!initialDoneRef.current) setDriversLoading(true); // full-page only on first load
      else setTableLoading(true); // page/search change → table loader only

      const driversResponse = await handle_get_all_drivers_req({
        page: pageArg,
        perPage,
        search: searchArg,
      });

      if (driversResponse.success) {
        // Backend returns { drivers, total, page, perPage, totalPages }
        const body = driversResponse.body || {};
        const list = Array.isArray(body) ? body : body.drivers;
        if (Array.isArray(list)) {
          setDriversData(list.map((driver: any) => transformDriverData(driver)));
          setTotal(typeof body.total === "number" ? body.total : list.length);
        } else {
          setDriversData([]);
          setTotal(0);
        }
      } else {
        toast.error(driversResponse.message || "Failed to fetch drivers.");
        setDriversData([]);
        setTotal(0);
      }
    } catch (error) {
      toast.error("An error occurred while fetching drivers.");
      setDriversData([]);
      setTotal(0);
    } finally {
      initialDoneRef.current = true;
      setDriversLoading(false);
      setTableLoading(false);
    }
  };

  // Search is applied only on Enter / icon click (not on every keystroke)
  const appliedSearchRef = React.useRef(searchParams.get("search") || "");

  // Fetch on mount and whenever the page changes (uses the last applied search)
  React.useEffect(() => {
    fetchAllDrivers(page, appliedSearchRef.current);
  }, [page]);

  const applySearch = () => {
    appliedSearchRef.current = search.trim();
    if (page !== 1) setPage(1); // page change triggers the effect
    else fetchAllDrivers(1, appliedSearchRef.current);
  };

  // Data is already paginated + filtered by the backend
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = total === 0 ? -1 : (safePage - 1) * perPage;
  const endIdx = Math.min(startIdx + driversData.length, total);
  const pagedData = driversData;

  const columns = React.useMemo(
    () => [
      {
        name: "Driver",
        minWidth: "260px",
        cell: (row: DriverRow) => (
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={row.avatar}
              alt={row.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="min-w-0">
              <div className="text-[14px] text-[#070f1b] leading-[20px] truncate">
                {row.name}
              </div>
              <div className="text-[11px] text-[#888889] leading-[16px] truncate">
                ID: {row.driverNo}
              </div>
            </div>
          </div>
        ),
      },
      {
        name: "Vehicle Type",
        selector: (row: DriverRow) => row.vehicleType,
        sortable: false,
        minWidth: "140px",
        cell: (row: DriverRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.vehicleType}</div>
        ),
      },
      {
        name: "Total Deliveries",
        selector: (row: DriverRow) => row.totalDeliveries,
        sortable: false,
        minWidth: "160px",
        cell: (row: DriverRow) => (
          <div className="text-[12px] text-[#888889]">
            {row.totalDeliveries}
          </div>
        ),
      },
      {
        name: "Branding",
        selector: (row: DriverRow) => row.branding,
        sortable: false,
        minWidth: "120px",
        cell: (row: DriverRow) => (
          <div className="text-[12px] text-[#888889]">{row.branding}</div>
        ),
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: DriverRow) => (
          <button
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
            onClick={() =>
              navigate(`/drivers/${row.id}/driver-details`, {
                state: {
                  driver: {
                    id: row.id,
                    driverNo: row.driverNo,
                    name: row.name,
                    vehicleType: row.vehicleType,
                  },
                },
              })
            }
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
    <>
      {driversLoading ? (
        <div className="loaderdiv">
          <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="text-[20px] font-bold text-[#070f1b]">
            Drivers Management
          </div>
          <div className="text-[14px] text-[#888889]">
            Manage your delivery team and performance
          </div>
        </div>

        <div className="relative w-full sm:w-[340px]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") applySearch();
            }}
            placeholder="Search by driver name, or vehicle type"
            className="w-full h-[44px] rounded-[12px] border border-[#eff1f8] pl-4 pr-12 text-[13px] outline-none focus:border-[#0882df]/40 bg-white"
          />
          <button
            type="button"
            onClick={applySearch}
            disabled={tableLoading}
            aria-label="Search"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[8px] flex items-center justify-center hover:bg-[#f8f8fa] disabled:opacity-50"
          >
            {tableLoading ? (
              <Icon icon="mdi:loading" className="text-[20px] text-[#0882df] animate-spin" />
            ) : (
              <img src={ICONS.search} alt="search" className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile list */}
      <div className="md:hidden flex flex-col gap-3">
        {tableLoading && (
          <div className="py-8 flex items-center justify-center">
            <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
          </div>
        )}
        {!tableLoading && pagedData.map((row) => (
          <div
            key={row.id}
            className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={row.avatar}
                  alt={row.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                    {row.name}
                  </div>
                  <div className="text-[12px] text-[#888889] truncate">
                    ID: {row.driverNo}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="flex items-center gap-2 text-[14px] text-[#0882df] shrink-0"
                onClick={() =>
                  navigate(`/drivers/${row.id}/driver-details`, {
                    state: {
                      driver: {
                        id: row.id,
                        driverNo: row.driverNo,
                        name: row.name,
                        vehicleType: row.vehicleType,
                      },
                    },
                  })
                }
              >
                <img src={ICONS.eyeBlue} alt="eye" className="w-5 h-5" />
                View
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <div className="text-[#888889]">Vehicle Type</div>
                <div className="text-[#070f1b]">{row.vehicleType}</div>
              </div>
              <div>
                <div className="text-[#888889]">Branding</div>
                <div className="text-[#070f1b]">{row.branding}</div>
              </div>
              <div className="col-span-2">
                <div className="text-[#888889]">Total Deliveries</div>
                <div className="text-[#070f1b]">{row.totalDeliveries}</div>
              </div>
            </div>
          </div>
        ))}

        {pagedData.length === 0 && (
          <div className="bg-white border border-[#eff1f8] rounded-[14px] p-6 text-center text-[#888889]">
            No drivers found
          </div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-[#eff1f8] rounded-[14px] overflow-hidden">
        <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
          <DataTable
            columns={columns}
            data={pagedData}
            responsive
            progressPending={tableLoading}
            progressComponent={
              <div className="py-10 flex items-center justify-center">
                <Sentry color="#2b5aac" size={32} speed={1} animating={true} />
              </div>
            }
            className="modern-data-table"
            noDataComponent={
              <div className="text-center py-5 flex flex-col items-center justify-center">
                <img
                  src={ICONS.information}
                  alt="info"
                  className="w-10 h-10 opacity-70 mb-3"
                />
                <p style={{ color: "#888889", fontSize: "16px" }}>
                  No drivers found
                </p>
              </div>
            }
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="text-[12px] text-[#070f1b] italic">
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
      )}
    </>
  );
};

export default Drivers;
