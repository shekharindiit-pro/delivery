import React from "react";
import DataTable from "react-data-table-component";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { useNavigate } from "react-router-dom";

type DriverRow = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  vehicleType: "Bike" | "Car" | "SUV" | "Truck";
  totalDeliveries: string;
  branding: string; // percent
};

const Drivers: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const perPage = 10;
  const [search, setSearch] = React.useState("");
  const navigate = useNavigate();
  const data = React.useMemo<DriverRow[]>(
    () => [
      {
        id: "1",
        name: "Michelle Martinez",
        email: "michelle@gmail.com",
        avatar: IMAGES.Avatar1,
        vehicleType: "Bike",
        totalDeliveries: "10",
        branding: "85%",
      },
      {
        id: "2",
        name: "Lucia Romero",
        email: "lucia@gmail.com",
        avatar: IMAGES.Avatar2,
        vehicleType: "Car",
        totalDeliveries: "20",
        branding: "86%",
      },
      {
        id: "3",
        name: "Josh Jackson",
        email: "Josh47@gmail.com",
        avatar: IMAGES.Avatar3,
        vehicleType: "SUV",
        totalDeliveries: "24",
        branding: "92%",
      },
      {
        id: "4",
        name: "Timothy Smith",
        email: "tim23@gmail.com",
        avatar: IMAGES.Avatar4,
        vehicleType: "Truck",
        totalDeliveries: "16",
        branding: "83%",
      },
      {
        id: "5",
        name: "Darrell Steward",
        email: "darrell45@gmail.com",
        avatar: IMAGES.Avatar5,
        vehicleType: "Bike",
        totalDeliveries: "05",
        branding: "90%",
      },
      {
        id: "6",
        name: "Savannah Nguyen",
        email: "sav45@gmail.com",
        avatar: IMAGES.Avatar1,
        vehicleType: "Bike",
        totalDeliveries: "04",
        branding: "91%",
      },
      {
        id: "7",
        name: "Bessie Cooper",
        email: "bessie745@gmail.com",
        avatar: IMAGES.Avatar2,
        vehicleType: "SUV",
        totalDeliveries: "12",
        branding: "77%",
      },
      {
        id: "8",
        name: "Wade Warren",
        email: "wade455@gmail.com",
        avatar: IMAGES.Avatar3,
        vehicleType: "Car",
        totalDeliveries: "16",
        branding: "93%",
      },
      // duplicate rows to simulate 50 total like Figma
      ...Array.from({ length: 42 }).map((_, i) => {
        const base = [
          {
            name: "Michelle Martinez",
            email: "michelle@gmail.com",
            avatar: IMAGES.Avatar1,
            vehicleType: "Bike" as const,
            totalDeliveries: "10",
            branding: "85%",
          },
          {
            name: "Lucia Romero",
            email: "lucia@gmail.com",
            avatar: IMAGES.Avatar2,
            vehicleType: "Car" as const,
            totalDeliveries: "20",
            branding: "86%",
          },
          {
            name: "Josh Jackson",
            email: "Josh47@gmail.com",
            avatar: IMAGES.Avatar3,
            vehicleType: "SUV" as const,
            totalDeliveries: "24",
            branding: "92%",
          },
        ][i % 3];

        return {
          id: String(9 + i),
          ...base,
        } satisfies DriverRow;
      }),
    ],
    []
  );

  const filtered = React.useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return data;
    return data.filter((d) =>
      `${d.name} ${d.email} ${d.vehicleType}`.toLowerCase().includes(s)
    );
  }, [data, search]);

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
                {row.email}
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
                    name: row.name,
                    email: row.email,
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
          <div className="absolute left-4 top-1/2 -translate-y-1/2 ">
            <img src={ICONS.search} alt="search" className="w-5 h-5" />
          </div>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by driver name, or vehicle type"
            className="w-full h-[44px] rounded-[12px] border border-[#eff1f8] pl-12 pr-4 text-[13px] outline-none focus:border-[#0882df]/40 bg-white"
          />
        </div>
      </div>

      {/* Mobile list */}
      <div className="md:hidden flex flex-col gap-3">
        {pagedData.map((row) => (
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
                    {row.email}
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
                        name: row.name,
                        email: row.email,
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
  );
};

export default Drivers;
