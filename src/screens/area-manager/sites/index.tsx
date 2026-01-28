import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import { ICONS } from "@/contants/icons";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";

type Region = "South Region" | "North Region";

type AreaManagerSiteRow = {
  siteName: string;
  managerName: string;
  totalOrders: number;
  totalRoutes: number;
  delivered: number;
  pending: number;
  scorePct: number;
  profit: number; // USD
  region: Region;
};

const formatUsd = (value: number): string =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

const getScoreColor = (pct: number): string => {
  // Matches the Figma: 80/75/96/88 are green; 68/52 are red
  return pct >= 70 ? "#0c9c42" : "#f04949";
};

const AreaManagerSites: React.FC = () => {
  const navigate = useNavigate();
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [selectedRegion, setSelectedRegion] =
    React.useState<Region>("South Region");

  // NOTE: Replace with API data once backend endpoints are available.
  // Matches Figma node 742:6357 (South Region).
  const sitesData = React.useMemo<AreaManagerSiteRow[]>(
    () => [
      {
        siteName: "Miami",
        managerName: "Sarah Johnson",
        totalOrders: 1140,
        totalRoutes: 16,
        delivered: 920,
        pending: 222,
        scorePct: 80,
        profit: 16900,
        region: "South Region",
      },
      {
        siteName: "Charlotte",
        managerName: "Sarah Johnson",
        totalOrders: 980,
        totalRoutes: 14,
        delivered: 860,
        pending: 403,
        scorePct: 75,
        profit: 14300,
        region: "South Region",
      },
      {
        siteName: "Raleigh",
        managerName: "Robert Taylor",
        totalOrders: 760,
        totalRoutes: 11,
        delivered: 680,
        pending: 120,
        scorePct: 68,
        profit: 11200,
        region: "South Region",
      },
      {
        siteName: "Nashville",
        managerName: "David Williams",
        totalOrders: 890,
        totalRoutes: 13,
        delivered: 770,
        pending: 421,
        scorePct: 96,
        profit: 13600,
        region: "South Region",
      },
      {
        siteName: "Louisville",
        managerName: "James Brown",
        totalOrders: 540,
        totalRoutes: 15,
        delivered: 490,
        pending: 145,
        scorePct: 52,
        profit: 8700,
        region: "South Region",
      },
      {
        siteName: "Orlando",
        managerName: "Emily Smith",
        totalOrders: 540,
        totalRoutes: 15,
        delivered: 490,
        pending: 145,
        scorePct: 88,
        profit: 8700,
        region: "South Region",
      },
    ],
    []
  );

  const filteredSites = React.useMemo(
    () => sitesData.filter((s) => s.region === selectedRegion),
    [sitesData, selectedRegion]
  );

  const columns = React.useMemo(
    () => [
      {
        name: "Site Name",
        selector: (row: AreaManagerSiteRow) => row.siteName,
        sortable: false,
        minWidth: "120px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.siteName}</div>
        ),
      },
      {
        name: "Manager Name",
        selector: (row: AreaManagerSiteRow) => row.managerName,
        sortable: false,
        minWidth: "170px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.managerName}</div>
        ),
      },
      {
        name: "Total Orders",
        selector: (row: AreaManagerSiteRow) => row.totalOrders,
        sortable: false,
        minWidth: "130px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {row.totalOrders.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Total Routes",
        selector: (row: AreaManagerSiteRow) => row.totalRoutes,
        sortable: false,
        minWidth: "120px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.totalRoutes}</div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: AreaManagerSiteRow) => row.delivered,
        sortable: false,
        minWidth: "110px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {row.delivered.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Pending",
        selector: (row: AreaManagerSiteRow) => row.pending,
        sortable: false,
        minWidth: "110px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.pending}</div>
        ),
      },
      {
        name: "Score",
        selector: (row: AreaManagerSiteRow) => row.scorePct,
        sortable: false,
        minWidth: "110px",
        cell: (row: AreaManagerSiteRow) => (
          <div
            className="text-[14px]"
            style={{ color: getScoreColor(row.scorePct) }}
          >
            {row.scorePct}%
          </div>
        ),
      },
      {
        name: "Profit",
        selector: (row: AreaManagerSiteRow) => row.profit,
        sortable: false,
        minWidth: "130px",
        cell: (row: AreaManagerSiteRow) => (
          <div className="text-[14px] text-[#070f1b]">
            {formatUsd(row.profit)}
          </div>
        ),
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "160px",
        cell: (row: AreaManagerSiteRow) => (
          <button
            type="button"
            onClick={() =>
              navigate(
                `/sites/${encodeURIComponent(row.siteName)}/site-details`
              )
            }
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
          >
            <img src={ICONS.eyeBlue} alt="view" className="w-5 h-5" />
            View Details
          </button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px]">
            All Sites - {selectedRegion}
          </div>
          <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px]">
            Live overview of site performance and delivery compliance.
          </div>
        </div>
      </div>

      {/* Table container */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-2 sm:p-3">
        {/* Mobile list */}
        <div className="md:hidden flex flex-col gap-3 p-2 sm:p-3">
          {filteredSites.map((site) => (
            <div
              key={`${site.region}-${site.siteName}`}
              className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                    {site.siteName}
                  </div>
                  <div className="text-[12px] text-[#888889] mt-1 truncate">
                    Manager: {site.managerName}
                  </div>
                  <div
                    className="text-[12px] font-medium mt-1"
                    style={{ color: getScoreColor(site.scorePct) }}
                  >
                    Score: {site.scorePct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/sites/${encodeURIComponent(site.siteName)}/site-details`
                    )
                  }
                  className="flex items-center gap-1.5 text-[14px] font-normal text-[#0882df] shrink-0"
                >
                  <Icon
                    icon="mdi:eye"
                    className="text-[18px] text-[#0882df] shrink-0"
                    aria-hidden="true"
                  />
                  View
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[13px] pt-3 mt-3 border-t border-[#eff1f8]">
                <div>
                  <div className="text-[#888889] mb-1">Total Orders</div>
                  <div className="text-[#070f1b] font-medium">
                    {site.totalOrders.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[#888889] mb-1">Total Routes</div>
                  <div className="text-[#070f1b] font-medium">
                    {site.totalRoutes}
                  </div>
                </div>
                <div>
                  <div className="text-[#888889] mb-1">Delivered</div>
                  <div className="text-[#070f1b] font-medium">
                    {site.delivered.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[#888889] mb-1">Pending</div>
                  <div className="text-[#070f1b] font-medium">
                    {site.pending}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[#888889] mb-1">Profit</div>
                  <div className="text-[#070f1b] font-medium">
                    {formatUsd(site.profit)}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredSites.length === 0 && (
            <div className="bg-white border border-[#eff1f8] rounded-[14px] p-6 text-center text-[#888889]">
              No sites found
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={filteredSites}
              responsive
              className="modern-data-table"
              noDataComponent={
                <div className="text-center py-8 flex flex-col items-center justify-center">
                  <img
                    src={ICONS.information}
                    alt="info"
                    className="w-10 h-10 opacity-70 mb-3"
                  />
                  <p className="text-[#888889] text-[16px]">No sites found</p>
                </div>
              }
            />
          </div>
        </div>
      </div>

      {/* Filters sheet */}
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetOverlay onClick={() => setFiltersOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            <div className="border-b border-[#eff1f8] px-4 py-4 flex items-center justify-between">
              <div className="text-[18px] font-bold text-[#070f1b]">
                Filters
              </div>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="w-10 h-10 rounded-[10px] flex items-center justify-center hover:bg-[#f8f8fa] transition-colors"
                aria-label="Close"
              >
                <img src={ICONS.close} alt="Close" className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 flex flex-col gap-4">
              <div className="text-[14px] font-semibold text-[#070f1b]">
                Region
              </div>
              <div className="bg-[#f8f8fa] border border-[#eff1f8] rounded-[10px] p-1 flex items-center">
                {(["North Region", "South Region"] as const).map((region) => {
                  const active = region === selectedRegion;
                  return (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setSelectedRegion(region)}
                      className={[
                        "w-1/2 h-9 rounded-[10px] text-[13px] transition-colors",
                        active
                          ? "bg-[#0882df] text-white font-semibold"
                          : "text-[#888889] hover:text-[#070f1b] font-medium",
                      ].join(" ")}
                    >
                      {region}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AreaManagerSites;
