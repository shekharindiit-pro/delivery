import React, { useState, useRef, useMemo } from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { SortByPopover, DateFilter } from "@/components/ui/filters-popover";
import { ICONS } from "@/contants/icons";
import { StatsCardsGrid } from "@/components/StatsCardsGrid";
import { useNavigate } from "react-router-dom";

type Region = "North Region" | "South Region";

interface SitePerformance {
  siteName: string;
  region: Region;
  totalOrders: number;
  totalRoutes: number;
  delivered: number;
  pending: number;
  score: number;
  profit: string;
}

const VpopsAdminDashboard: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<Region>("North Region");
  const [dateFilter, setDateFilter] = useState<DateFilter>("Today");
  const [customDate, setCustomDate] = useState<string>("");
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterButtonRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  // Sample data for sites performance
  const sitesData = useMemo<SitePerformance[]>(
    () => [
      {
        siteName: "Philadelphia",
        region: "North Region",
        totalOrders: 1280,
        totalRoutes: 18,
        delivered: 1090,
        pending: 190,
        score: 92,
        profit: "$18,400",
      },
      {
        siteName: "Harrisburg",
        region: "North Region",
        totalOrders: 540,
        totalRoutes: 15,
        delivered: 490,
        pending: 145,
        score: 82,
        profit: "$8,700",
      },
      {
        siteName: "Chicago",
        region: "North Region",
        totalOrders: 1140,
        totalRoutes: 16,
        delivered: 920,
        pending: 222,
        score: 82,
        profit: "$16,900",
      },
      {
        siteName: "Delaware",
        region: "South Region",
        totalOrders: 980,
        totalRoutes: 14,
        delivered: 860,
        pending: 403,
        score: 45,
        profit: "$14,300",
      },
      {
        siteName: "Cleveland",
        region: "South Region",
        totalOrders: 760,
        totalRoutes: 11,
        delivered: 680,
        pending: 120,
        score: 42,
        profit: "$11,200",
      },
      {
        siteName: "Atlanta",
        region: "South Region",
        totalOrders: 1200,
        totalRoutes: 17,
        delivered: 1050,
        pending: 150,
        score: 88,
        profit: "$17,500",
      },
      {
        siteName: "Miami",
        region: "South Region",
        totalOrders: 890,
        totalRoutes: 13,
        delivered: 780,
        pending: 110,
        score: 85,
        profit: "$13,200",
      },
    ],
    []
  );

  // Filter sites data by selected region
  const filteredSitesData = useMemo(() => {
    return sitesData.filter((site) => site.region === selectedRegion);
  }, [sitesData, selectedRegion]);

  // DataTable columns for desktop view
  const columns = useMemo(
    () => [
      {
        name: "Site Name",
        selector: (row: SitePerformance) => row.siteName,
        sortable: false,
        minWidth: "90px",
        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
            {row.siteName}
          </div>
        ),
      },
      {
        name: "Total Orders",
        selector: (row: SitePerformance) => row.totalOrders,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.totalOrders.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Total Routes",
        selector: (row: SitePerformance) => row.totalRoutes,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.totalRoutes}
          </div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: SitePerformance) => row.delivered,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.delivered.toLocaleString()}
          </div>
        ),
      },
      {
        name: "Pending",
        selector: (row: SitePerformance) => row.pending,
        sortable: false,
        minWidth: "100px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.pending}
          </div>
        ),
      },
      {
        name: "Score",
        selector: (row: SitePerformance) => row.score,
        sortable: false,
        width: "90px",

        cell: (row: SitePerformance) => (
          <div
            className={`text-[14px] font-normal leading-[21px] text-right ${
              row.score >= 80
                ? "text-[#0c9c42]"
                : row.score >= 50
                ? "text-[#ffa600]"
                : "text-[#f04949]"
            }`}
          >
            {row.score}%
          </div>
        ),
      },
      {
        name: "Profit",
        selector: (row: SitePerformance) => row.profit,
        sortable: false,
        minWidth: "120px",

        cell: (row: SitePerformance) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.profit}
          </div>
        ),
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: SitePerformance) => (
          <button
            onClick={() =>
              navigate(`/sites/${encodeURIComponent(row.siteName)}/site-details`)
            }
            className="flex items-center gap-1.5 text-[14px] font-normal text-[#0882df] leading-[20px] hover:underline whitespace-nowrap"
          >
            <Icon
              icon="mdi:eye"
              className="text-[20px] text-[#0882df] shrink-0"
              aria-hidden="true"
            />
            View Details
          </button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* DDS Next-Day Alert Banner */}
      <div className="bg-[rgba(255,210,85,0.15)] rounded-[10px] p-[6px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
        <div className="flex gap-[10px] items-center flex-1 min-w-0">
          <div className="bg-[#ffa600] rounded-[6px] size-[35px] flex items-center justify-center shrink-0">
            <Icon
              icon="mdi:alert-circle"
              className="text-white text-[20px]"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col gap-[5px] min-w-0">
            <p className="text-[12px] font-medium text-[#ffa600] leading-normal">
              DDS Next-Day Alert
            </p>
            <p className="text-[11px] font-normal text-[#070f1b] opacity-70 leading-normal">
              3 routes are behind pace today and may impact next-day readiness.
            </p>
          </div>
        </div>
        <button
          onClick={() => console.log("View alert details")}
          className="bg-[#fff8e6] border border-[rgba(8,130,223,0.3)] rounded-[10px] px-3 py-[10px] text-[12px] font-medium text-[#0882df] whitespace-nowrap shrink-0 hover:bg-[#fff3cc] transition-colors"
        >
          View Details
        </button>
      </div>

      {/* Overview Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-normal">
            Overview
          </h2>
          <p className="text-[12px] sm:text-[14px] font-normal text-[#888889] leading-normal">
            Live overview of site performance and delivery compliance
          </p>
        </div>
        <div className="relative w-full sm:w-auto">
          <div
            ref={filterButtonRef}
            onClick={() => setFilterPopoverOpen(!filterPopoverOpen)}
            className="bg-[#f8f8fa] border border-[rgba(0,0,0,0.01)] rounded-[10px] p-2 w-full sm:w-auto min-w-[80px] cursor-pointer hover:bg-[#f0f0f2] transition-colors"
          >
            <div className="flex gap-2 items-center justify-between">
              <span className="text-[13px] font-medium text-[#070f1b] whitespace-nowrap">
                {dateFilter === "Custom" && customDate
                  ? new Date(customDate + "T00:00:00").toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )
                  : dateFilter}
              </span>
              <Icon
                icon="mdi:chevron-down"
                className={`text-[#070f1b] text-[18px] shrink-0 transition-transform ${
                  filterPopoverOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </div>
          </div>
          <SortByPopover
            open={filterPopoverOpen}
            onOpenChange={setFilterPopoverOpen}
            value={dateFilter}
            onApply={(filter, customDateValue) => {
              setDateFilter(filter);
              if (customDateValue) {
                setCustomDate(customDateValue);
              }
              setFilterPopoverOpen(false);
            }}
          />
        </div>
      </div>

      {/* Stats Cards Grid */}
      <StatsCardsGrid
        cards={[
          {
            label: "Total Sites",
            value: 11,
            icon: ICONS.officeBuildingIcon,
            iconAlt: "office-building",
            iconBgColor: "#fff7ed",
          },
          {
            label: "Total Routes",
            value: 59,
            icon: ICONS.mapTwoIcon,
            iconAlt: "map",
            iconBgColor: "#feefff",
          },
          {
            label: "Total Orders",
            value: 1226,
            icon: ICONS.ordersIcon,
            iconAlt: "orders",
            iconBgColor: "#f4f2ff",
          },
          {
            label: "Overall Score",
            value: "89%",
            icon: ICONS.scoreIcon,
            iconAlt: "score",
            iconBgColor: "#eff1f8",
          },
          {
            label: "Gross Profit",
            value: "$12,800",
            icon: ICONS.profitIcon,
            iconAlt: "profit",
            iconBgColor: "#e2fff9",
          },
        ]}
        columns={{
          mobile: 1,
          tablet: 2,
          desktop: 3,
          xl: 5,
        }}
      />

      {/* Sites Performance Section */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-6 w-full">
        <div className="flex flex-col gap-4">
          {/* Section Header */}
          <div className="flex flex-col gap-1">
            <h3 className="text-[18px] font-bold text-[#070f1b] leading-[27px]">
              Sites Performance
            </h3>
            <p className="text-[12px] font-normal text-[#888889] leading-[18px]">
              Manage and monitor performance across all sites.
            </p>
          </div>

          {/* Region Tabs */}
          <div className="flex items-center justify-start">
            <div className="bg-[#f8f8fa] border border-[#eff1f8] rounded-[8px] p-1 flex items-start justify-start gap-0 w-full max-w-xs">
              <button
                onClick={() => setSelectedRegion("North Region")}
                className={`w-1/2 h-8 px-6 rounded-[8px] text-[13px] font-bold transition-colors ${
                  selectedRegion === "North Region"
                    ? "bg-[#0882df] text-white"
                    : "text-[#888889] hover:text-[#070f1b]"
                }`}
              >
                North Region
              </button>
              <button
                onClick={() => setSelectedRegion("South Region")}
                className={`w-1/2 h-8 px-6 rounded-[8px] text-[13px] font-medium transition-colors ${
                  selectedRegion === "South Region"
                    ? "bg-[#0882df] text-white"
                    : "text-[#888889] hover:text-[#070f1b]"
                }`}
              >
                South Region
              </button>
            </div>
          </div>

          {/* Mobile list */}
          <div className="md:hidden flex flex-col gap-3">
            {filteredSitesData.map((site, index) => (
              <div
                key={index}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {site.siteName}
                    </div>
                    <div
                      className={`text-[12px] font-medium ${
                        site.score >= 80
                          ? "text-[#0c9c42]"
                          : site.score >= 50
                          ? "text-[#ffa600]"
                          : "text-[#f04949]"
                      }`}
                    >
                      Score: {site.score}%
                    </div>
                  </div>
                  <button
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

                <div className="grid grid-cols-2 gap-3 text-[13px] pt-3 border-t border-[#eff1f8]">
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
                      {site.profit}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredSitesData.length === 0 && (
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
                data={filteredSitesData}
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
                customStyles={{
                  headRow: {
                    style: {
                      backgroundColor: "#f8f8fa",
                      borderBottom: "1px solid #eff1f8",
                      minHeight: "49px",
                    },
                  },
                  headCells: {
                    style: {
                      fontSize: "12px",
                      fontWeight: "normal",
                      color: "#070f1b",
                      paddingLeft: "16px",
                      paddingRight: "16px",
                    },
                  },
                  cells: {
                    style: {
                      fontSize: "14px",
                      color: "#070f1b",
                      paddingLeft: "16px",
                      paddingRight: "16px",
                      paddingTop: "18px",
                      paddingBottom: "18px",
                    },
                  },
                  rows: {
                    style: {
                      borderBottom: "1px solid #eff1f8",
                      "&:hover": {
                        backgroundColor: "#f8f8fa",
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VpopsAdminDashboard;
