import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { ICONS } from "@/contants/icons";

type BrandingRow = {
  routeId: string;
  driverName: string;
  driverEmail: string;
  uniform: boolean;
  ddsId: boolean;
  vehicleSignLeft: boolean;
  vehicleSignRight: boolean;
  brandingScorePct: number;
  lastUpdated: string;
};

const getScorePill = (pct: number) => {
  if (pct >= 75) return { bg: "#ebfdfb", text: "#01daae" };
  if (pct >= 60) return { bg: "#fff8ed", text: "#ffa600" };
  return { bg: "#fef0f0", text: "#f04949" };
};

const ComplianceIcon: React.FC<{ ok: boolean }> = ({ ok }) => {
  return (
    <Icon
      icon={ok ? "mdi:check-circle" : "mdi:close-circle"}
      className={`text-[22px] ${ok ? "text-[#0c9c42]" : "text-[#f04949]"}`}
      aria-hidden="true"
    />
  );
};

type YesNo = "Yes" | "No";

const YesNoToggleOption: React.FC<{
  label: string;
  selected: boolean;
  onClick: () => void;
}> = ({ label, selected, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3"
      aria-pressed={selected}
    >
      <span
        className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
        style={{ borderColor: selected ? "#0882df" : "#d5d9e6" }}
        aria-hidden
      >
        {selected ? (
          <span className="w-2.5 h-2.5 rounded-full bg-[#0882df]" />
        ) : null}
      </span>
      <span className="text-[14px] text-[#070f1b]">{label}</span>
    </button>
  );
};

const YesNoToggleRow: React.FC<{
  value: YesNo;
  onChange: (next: YesNo) => void;
}> = ({ value, onChange }) => {
  return (
    <div className="flex items-center gap-10">
      <YesNoToggleOption
        label="Yes"
        selected={value === "Yes"}
        onClick={() => onChange("Yes")}
      />
      <YesNoToggleOption
        label="No"
        selected={value === "No"}
        onClick={() => onChange("No")}
      />
    </div>
  );
};

const calcBrandingScorePct = (
  uniform: boolean,
  ddsId: boolean,
  left: boolean,
  right: boolean
): number => {
  const okCount = [uniform, ddsId, left, right].filter(Boolean).length;
  return Math.round((okCount / 4) * 100);
};

const SiteManagerBranding: React.FC = () => {
  // NOTE: Replace with API data once backend endpoints are available.
  // Matches Figma node 587:1037.
  const [rows, setRows] = React.useState<BrandingRow[]>(() => [
    {
      routeId: "RT-101",
      driverName: "Michelle Martinez",
      driverEmail: "michelle@gmail.com",
      uniform: true,
      ddsId: true,
      vehicleSignLeft: true,
      vehicleSignRight: false,
      brandingScorePct: 75,
      lastUpdated: "Today, 8:05 AM",
    },
    {
      routeId: "RT-102",
      driverName: "Lucia Romero",
      driverEmail: "lucia@gmail.com",
      uniform: true,
      ddsId: true,
      vehicleSignLeft: true,
      vehicleSignRight: true,
      brandingScorePct: 100,
      lastUpdated: "Today, 8:05 AM",
    },
    {
      routeId: "RT-103",
      driverName: "Timothy Smith",
      driverEmail: "tim23@gmail.com",
      uniform: true,
      ddsId: false,
      vehicleSignLeft: true,
      vehicleSignRight: false,
      brandingScorePct: 50,
      lastUpdated: "Today, 9:30 AM",
    },
    {
      routeId: "RT-104",
      driverName: "Mark Gray",
      driverEmail: "markgrey@email.com",
      uniform: true,
      ddsId: true,
      vehicleSignLeft: false,
      vehicleSignRight: false,
      brandingScorePct: 50,
      lastUpdated: "Today, 10:15 AM",
    },
    {
      routeId: "RT-105",
      driverName: "Jared Smith",
      driverEmail: "jared.smith@email.com",
      uniform: false,
      ddsId: true,
      vehicleSignLeft: true,
      vehicleSignRight: false,
      brandingScorePct: 50,
      lastUpdated: "Today, 11:00 AM",
    },
    {
      routeId: "RT-106",
      driverName: "Lisa Johnson",
      driverEmail: "lisa.johnson@email.com",
      uniform: true,
      ddsId: true,
      vehicleSignLeft: true,
      vehicleSignRight: false,
      brandingScorePct: 75,
      lastUpdated: "Today, 12:30 PM",
    },
    {
      routeId: "RT-107",
      driverName: "Michael Brown",
      driverEmail: "michael.brown@email.com",
      uniform: false,
      ddsId: false,
      vehicleSignLeft: false,
      vehicleSignRight: true,
      brandingScorePct: 25,
      lastUpdated: "Today, 1:15 PM",
    },
    {
      routeId: "RT-108",
      driverName: "Emily Davis",
      driverEmail: "emily.davis@email.com",
      uniform: true,
      ddsId: true,
      vehicleSignLeft: true,
      vehicleSignRight: true,
      brandingScorePct: 100,
      lastUpdated: "Today, 2:00 PM",
    },
  ]);

  const [updateOpen, setUpdateOpen] = React.useState(false);
  const [activeRouteId, setActiveRouteId] = React.useState<string | null>(null);

  const activeRow = React.useMemo(
    () => rows.find((r) => r.routeId === activeRouteId) || null,
    [rows, activeRouteId]
  );

  const [qUniform, setQUniform] = React.useState<YesNo>("Yes");
  const [qDdsId, setQDdsId] = React.useState<YesNo>("Yes");
  const [qLeftSign, setQLeftSign] = React.useState<YesNo>("Yes");
  const [qRightSign, setQRightSign] = React.useState<YesNo>("Yes");

  const openUpdate = React.useCallback(
    (routeId: string) => {
      const row = rows.find((r) => r.routeId === routeId);
      setActiveRouteId(routeId);
      setQUniform(row?.uniform ? "Yes" : "No");
      setQDdsId(row?.ddsId ? "Yes" : "No");
      setQLeftSign(row?.vehicleSignLeft ? "Yes" : "No");
      setQRightSign(row?.vehicleSignRight ? "Yes" : "No");
      setUpdateOpen(true);
    },
    [rows]
  );

  const totalRows = 50;
  const pageSize = 8;
  const [page, setPage] = React.useState(1);
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const pageStart = (page - 1) * pageSize + 1;
  const pageEnd = Math.min(page * pageSize, totalRows);

  const columns = React.useMemo(
    () => [
      {
        name: "Route",
        selector: (row: BrandingRow) => row.routeId,
        sortable: false,
        minWidth: "90px",
        cell: (row: BrandingRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.routeId}</div>
        ),
      },
      {
        name: "Driver",
        selector: (row: BrandingRow) => row.driverName,
        sortable: false,
        minWidth: "160px",
        cell: (row: BrandingRow) => (
          <div className="flex flex-col">
            <div className="text-[14px] text-[#070f1b] leading-[21px]">
              {row.driverName}
            </div>
            <div className="text-[11px] text-[#888889] leading-[16.5px]">
              {row.driverEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Uniform",
        sortable: false,
        minWidth: "90px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.uniform} />
          </div>
        ),
      },
      {
        name: "DDS ID",
        sortable: false,
        minWidth: "90px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.ddsId} />
          </div>
        ),
      },
      {
        name: "Vehicle Sign Left",
        sortable: false,
        minWidth: "150px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.vehicleSignLeft} />
          </div>
        ),
      },
      {
        name: "Vehicle Sign Right",
        sortable: false,
        minWidth: "160px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.vehicleSignRight} />
          </div>
        ),
      },
      {
        name: "Branding Score",
        selector: (row: BrandingRow) => row.brandingScorePct,
        sortable: false,
        minWidth: "150px",
        cell: (row: BrandingRow) => {
          const ui = getScorePill(row.brandingScorePct);
          return (
            <div
              className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] w-fit"
              style={{ background: ui.bg, color: ui.text }}
            >
              {row.brandingScorePct}%
            </div>
          );
        },
      },
      {
        name: "Last Updated",
        selector: (row: BrandingRow) => row.lastUpdated,
        sortable: false,
        minWidth: "140px",
        cell: (row: BrandingRow) => (
          <div className="text-[12px] text-[#888889]">{row.lastUpdated}</div>
        ),
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "120px",
        cell: (row: BrandingRow) => (
          <button
            type="button"
            onClick={() => openUpdate(row.routeId)}
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
          >
            <Icon icon="mdi:pencil" className="text-[18px]" />
            Update
          </button>
        ),
      },
    ],
    [openUpdate]
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Section heading */}
      <div className="flex flex-col gap-1">
        <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px]">
          Branding Compliance
        </div>
        <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px]">
          Ensure all drivers meet company branding standards
        </div>
      </div>

      {/* Table container */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-2 sm:p-3">
        {/* Mobile list */}
        <div className="md:hidden flex flex-col gap-3 p-2 sm:p-3">
          {rows.map((r) => {
            const pill = getScorePill(r.brandingScorePct);
            return (
              <div
                key={r.routeId}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#070f1b]">
                      {r.routeId}
                    </div>
                    <div className="text-[13px] text-[#070f1b] leading-[20px]">
                      {r.driverName}
                    </div>
                    <div className="text-[11px] text-[#888889]">
                      {r.driverEmail}
                    </div>
                  </div>
                  <div
                    className="h-[28px] px-3 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: pill.bg, color: pill.text }}
                  >
                    {r.brandingScorePct}%
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-[12px] text-[#888889]">
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>Uniform</span>
                    <ComplianceIcon ok={r.uniform} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>DDS ID</span>
                    <ComplianceIcon ok={r.ddsId} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>Sign Left</span>
                    <ComplianceIcon ok={r.vehicleSignLeft} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>Sign Right</span>
                    <ComplianceIcon ok={r.vehicleSignRight} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 text-[12px] text-[#888889]">
                  <span>Last Updated</span>
                  <span>{r.lastUpdated}</span>
                </div>

                <button
                  type="button"
                  onClick={() => openUpdate(r.routeId)}
                  className="mt-3 w-full flex items-center justify-center gap-2 text-[14px] text-[#0882df] border border-[#eff1f8] rounded-[10px] py-2"
                >
                  <Icon icon="mdi:pencil" className="text-[18px]" />
                  Update
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={rows}
              responsive
              className="modern-data-table"
              pagination={false}
            />
          </div>
        </div>
      </div>

      {/* Footer / pagination */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="text-[12px] text-[#070f1b] italic">
          Showing {pageStart}-{pageEnd} of {totalRows}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="w-10 h-8 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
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
            disabled={page >= totalPages}
            className="w-10 h-8 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
            aria-label="Next page"
          >
            <Icon
              icon="mdi:chevron-right"
              className="text-[20px] text-[#070f1b]"
            />
          </button>
        </div>
      </div>

      {/* Update Branding (Figma node 608:2931) */}
      <Sheet open={updateOpen} onOpenChange={setUpdateOpen}>
        <SheetOverlay onClick={() => setUpdateOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            <div className="border-b border-[#eff1f8] px-4 py-4 flex items-center justify-between">
              <div className="text-[20px] font-bold text-[#070f1b] leading-[30px]">
                Update Branding
              </div>
              <button
                type="button"
                onClick={() => setUpdateOpen(false)}
                className="w-10 h-10 rounded-[10px] flex items-center justify-center hover:bg-[#f8f8fa] transition-colors"
                aria-label="Close"
              >
                <img src={ICONS.close} alt="Close" className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
              <div className="flex flex-col gap-4">
                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    1. Is the staff member wearing the approved company uniform?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow value={qUniform} onChange={setQUniform} />
                  </div>
                </div>

                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    2. Is the official DDS ID clearly visible and valid?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow value={qDdsId} onChange={setQDdsId} />
                  </div>
                </div>

                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    3. Is the company branding/signage properly displayed on the
                    left side of the vehicle?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow value={qLeftSign} onChange={setQLeftSign} />
                  </div>
                </div>

                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    4. Is the company branding/signage properly displayed on the
                    right side of the vehicle?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow
                      value={qRightSign}
                      onChange={setQRightSign}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => {
                  if (!activeRow) {
                    setUpdateOpen(false);
                    return;
                  }

                  const nextUniform = qUniform === "Yes";
                  const nextDdsId = qDdsId === "Yes";
                  const nextLeft = qLeftSign === "Yes";
                  const nextRight = qRightSign === "Yes";
                  const nextScore = calcBrandingScorePct(
                    nextUniform,
                    nextDdsId,
                    nextLeft,
                    nextRight
                  );

                  setRows((prev) =>
                    prev.map((r) =>
                      r.routeId === activeRow.routeId
                        ? {
                            ...r,
                            uniform: nextUniform,
                            ddsId: nextDdsId,
                            vehicleSignLeft: nextLeft,
                            vehicleSignRight: nextRight,
                            brandingScorePct: nextScore,
                            lastUpdated: "Today, 8:05 AM",
                          }
                        : r
                    )
                  );
                  setUpdateOpen(false);
                }}
                className="h-14 rounded-[16px] px-6 text-[16px] font-semibold text-white w-full"
                style={{
                  backgroundImage:
                    "linear-gradient(101.421deg, #0882DF 5.82%, #00DAAE 109.66%)",
                }}
              >
                Update
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SiteManagerBranding;
