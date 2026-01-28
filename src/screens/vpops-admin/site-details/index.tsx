import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { ICONS } from "@/contants/icons";
import { IMAGES } from "@/contants/images";

interface ActiveRoute {
  routeId: string;
  driverName: string;
  driverEmail: string;
  orders: number;
  delivered: number;
  pace: string;
  otp: number;
  eta: string;
  alerts: number;
}

const VpopsSiteDetails: React.FC = () => {
  const { siteName } = useParams<{ siteName: string }>();
  const navigate = useNavigate();

  // Site data - in a real app, this would come from an API
  const siteData = useMemo(() => {
    const sites: Record<
      string,
      {
        siteName: string;
        score: number;
        profit: string;
        dds: number;
        totalOrders: number;
        totalRoutes: number;
        delivered: number;
        pending: number;
        siteManager: {
          name: string;
          email: string;
          phone: string;
          avatar: string;
        };
      }
    > = {
      Philadelphia: {
        siteName: "Philadelphia",
        score: 92,
        profit: "$18,400",
        dds: 6,
        totalOrders: 1280,
        totalRoutes: 18,
        delivered: 1090,
        pending: 190,
        siteManager: {
          name: "Jackson Davis",
          email: "jennifer.smith@mycourier.com",
          phone: "+1 (555) 234-5678",
          avatar: IMAGES.Avatar1,
        },
      },
      Harrisburg: {
        siteName: "Harrisburg",
        score: 82,
        profit: "$8,700",
        dds: 5,
        totalOrders: 540,
        totalRoutes: 15,
        delivered: 490,
        pending: 145,
        siteManager: {
          name: "Sarah Johnson",
          email: "sarah.johnson@mycourier.com",
          phone: "+1 (555) 234-5679",
          avatar: IMAGES.Avatar2,
        },
      },
      Chicago: {
        siteName: "Chicago",
        score: 82,
        profit: "$16,900",
        dds: 6,
        totalOrders: 1140,
        totalRoutes: 16,
        delivered: 920,
        pending: 222,
        siteManager: {
          name: "Michael Brown",
          email: "michael.brown@mycourier.com",
          phone: "+1 (555) 234-5680",
          avatar: IMAGES.Avatar3,
        },
      },
      Delaware: {
        siteName: "Delaware",
        score: 45,
        profit: "$14,300",
        dds: 3,
        totalOrders: 980,
        totalRoutes: 14,
        delivered: 860,
        pending: 403,
        siteManager: {
          name: "Emily Wilson",
          email: "emily.wilson@mycourier.com",
          phone: "+1 (555) 234-5681",
          avatar: IMAGES.Avatar4,
        },
      },
      Cleveland: {
        siteName: "Cleveland",
        score: 42,
        profit: "$11,200",
        dds: 2,
        totalOrders: 760,
        totalRoutes: 11,
        delivered: 680,
        pending: 120,
        siteManager: {
          name: "David Lee",
          email: "david.lee@mycourier.com",
          phone: "+1 (555) 234-5682",
          avatar: IMAGES.Avatar5,
        },
      },
      Atlanta: {
        siteName: "Atlanta",
        score: 88,
        profit: "$17,500",
        dds: 7,
        totalOrders: 1200,
        totalRoutes: 17,
        delivered: 1050,
        pending: 150,
        siteManager: {
          name: "Lisa Anderson",
          email: "lisa.anderson@mycourier.com",
          phone: "+1 (555) 234-5683",
          avatar: IMAGES.Avatar1,
        },
      },
      Miami: {
        siteName: "Miami",
        score: 85,
        profit: "$13,200",
        dds: 6,
        totalOrders: 890,
        totalRoutes: 13,
        delivered: 780,
        pending: 110,
        siteManager: {
          name: "Robert Taylor",
          email: "robert.taylor@mycourier.com",
          phone: "+1 (555) 234-5684",
          avatar: IMAGES.Avatar2,
        },
      },
    };

    return sites[siteName || ""] || sites.Philadelphia;
  }, [siteName]);

  // Active routes data
  const activeRoutes = useMemo<ActiveRoute[]>(
    () => [
      {
        routeId: "RT-101",
        driverName: "Michelle Martinez",
        driverEmail: "michelle@gmail.com",
        orders: 78,
        delivered: 64,
        pace: "22/hr",
        otp: 95,
        eta: "4:15 PM",
        alerts: 1,
      },
      {
        routeId: "RT-102",
        driverName: "Lucia Romero",
        driverEmail: "lucia@gmail.com",
        orders: 82,
        delivered: 74,
        pace: "24/hr",
        otp: 93,
        eta: "4:40 PM",
        alerts: 0,
      },
      {
        routeId: "RT-103",
        driverName: "Josh Jackson",
        driverEmail: "josh47@gmail.com",
        orders: 65,
        delivered: 52,
        pace: "20/hr",
        otp: 90,
        eta: "5:10 PM",
        alerts: 2,
      },
      {
        routeId: "RT-104",
        driverName: "Timothy Smith",
        driverEmail: "tim23@gmail.com",
        orders: 90,
        delivered: 72,
        pace: "26/hr",
        otp: 96,
        eta: "4:05 PM",
        alerts: 0,
      },
      {
        routeId: "RT-105",
        driverName: "Alice Smith",
        driverEmail: "alsith23@gmail.com",
        orders: 72,
        delivered: 80,
        pace: "21/hr",
        otp: 92,
        eta: "5:25 PM",
        alerts: 3,
      },
    ],
    []
  );

  // DataTable columns for desktop view
  const columns = useMemo(
    () => [
      {
        name: "Route",
        selector: (row: ActiveRoute) => row.routeId,
        sortable: false,
        minWidth: "100px",
        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
            {row.routeId}
          </div>
        ),
      },
      {
        name: "Driver",
        selector: (row: ActiveRoute) => row.driverName,
        sortable: false,
        minWidth: "180px",
        cell: (row: ActiveRoute) => (
          <div className="flex flex-col gap-0.5">
            <div className="text-[14px] font-normal text-[#070f1b] leading-[21px]">
              {row.driverName}
            </div>
            <div className="text-[12px] text-[#888889] leading-[18px]">
              {row.driverEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Orders",
        selector: (row: ActiveRoute) => row.orders,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.orders}
          </div>
        ),
      },
      {
        name: "Delivered",
        selector: (row: ActiveRoute) => row.delivered,
        sortable: false,
        minWidth: "130px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.delivered}
          </div>
        ),
      },
      {
        name: "Pace",
        selector: (row: ActiveRoute) => row.pace,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.pace}
          </div>
        ),
      },
      {
        name: "OTP",
        selector: (row: ActiveRoute) => row.otp,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div
            className={`text-[14px] font-normal leading-[21px] text-right ${
              row.otp >= 95
                ? "text-[#0c9c42]"
                : row.otp >= 90
                ? "text-[#ffa600]"
                : "text-[#f04949]"
            }`}
          >
            {row.otp}%
          </div>
        ),
      },
      {
        name: "ETA",
        selector: (row: ActiveRoute) => row.eta,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.eta}
          </div>
        ),
      },
      {
        name: "Alerts",
        selector: (row: ActiveRoute) => row.alerts,
        sortable: false,
        minWidth: "100px",

        cell: (row: ActiveRoute) => (
          <div className="text-[14px] font-normal text-[#070f1b] leading-[21px] text-right">
            {row.alerts > 0 ? (
              <span className=" text-[#888889] text-[12px] font-medium">
                {row.alerts}
              </span>
            ) : (
              <span className="text-[#888889]">0</span>
            )}
          </div>
        ),
      },
      {
        name: "Actions",
        width: "150px",
        right: true,
        cell: (row: ActiveRoute) => (
          <button
            onClick={() =>
              navigate(
                `/vpops-admin/sites/${siteName}/route-details/${row.routeId}`
              )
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
    [navigate, siteName]
  );

  if (!siteData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[#888889]">Site not found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full">
      {/* Site Overview Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px] sm:leading-[30px]">
          Site Overview
        </h2>
        <p className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
          Detailed information and performance metrics for {siteData.siteName}
        </p>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Site Manager Information */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
          <h3 className="text-[14px] sm:text-[16px] font-bold text-[#070f1b] leading-[21px] sm:leading-[24px] mb-3 sm:mb-4">
            Site Manager Information
          </h3>
          <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
            <img
              src={siteData.siteManager.avatar}
              alt={siteData.siteManager.name}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover shrink-0"
            />
            <div className="flex-1 min-w-0 w-full sm:w-auto">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2 sm:mb-2">
                <h4 className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
                  {siteData.siteManager.name}
                </h4>
                <span className="bg-[#0882df]/20  text-blue-500 text-[11px] sm:text-[12px] font-medium px-2.5 sm:px-3 py-1 rounded-full w-fit">
                  Site Manager
                </span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Icon
                  icon="mdi:email-outline"
                  className="text-[#888889] text-[18px] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px] truncate">
                  {siteData.siteManager.email}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Icon
                  icon="mdi:phone-outline"
                  className="text-[#888889] text-[18px] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px] sm:leading-[21px]">
                  {siteData.siteManager.phone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Site Information */}
        <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6">
          <h3 className="text-[14px] sm:text-[16px] font-bold text-[#070f1b] leading-[21px] sm:leading-[24px] mb-3 sm:mb-4">
            Site Information
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Site Name
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.siteName}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Score
              </div>
              <div
                className={`text-[14px] sm:text-[16px] font-bold leading-[21px] sm:leading-[24px] ${
                  siteData.score >= 80
                    ? "text-[#0c9c42]"
                    : siteData.score >= 50
                    ? "text-[#ffa600]"
                    : "text-[#f04949]"
                }`}
              >
                {siteData.score}%
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Profit
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#0882df] leading-[21px] sm:leading-[24px]">
                {siteData.profit}
              </div>
            </div>
            {/* <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                DDS
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.dds}
              </div>
            </div> */}
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Total Orders
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.totalOrders.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Total Routes
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.totalRoutes}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Delivered
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.delivered.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] sm:text-[12px] text-[#888889] leading-[16px] sm:leading-[18px] mb-1">
                Pending
              </div>
              <div className="text-[14px] sm:text-[16px] font-normal text-[#070f1b] leading-[21px] sm:leading-[24px]">
                {siteData.pending}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Routes Overview */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-4 sm:p-5 lg:p-6 w-full">
        <div className="flex flex-col gap-4 sm:gap-5">
          {/* Section Header */}
          <div className="flex flex-col gap-1">
            <h3 className="text-[16px] sm:text-[18px] font-bold text-[#070f1b] leading-[24px] sm:leading-[27px]">
              Active Routes Overview
            </h3>
            <p className="text-[11px] sm:text-[12px] font-normal text-[#888889] leading-[16px] sm:leading-[18px]">
              Current delivery routes with key performance and alert details.
            </p>
          </div>

          {/* Mobile list */}
          <div className="md:hidden flex flex-col gap-3">
            {activeRoutes.map((route, index) => (
              <div
                key={index}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#070f1b] truncate">
                      {route.routeId}
                    </div>
                    <div className="text-[12px] text-[#888889] truncate">
                      {route.driverName}
                    </div>
                    <div className="text-[11px] text-[#888889] truncate">
                      {route.driverEmail}
                    </div>
                  </div>
                  {route.alerts > 0 && (
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#f04949] text-white text-[12px] font-medium shrink-0">
                      {route.alerts}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-[13px] pt-3 border-t border-[#eff1f8]">
                  <div>
                    <div className="text-[#888889] mb-1">Orders</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.orders}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Delivered</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.delivered}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Pace</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.pace}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">OTP</div>
                    <div
                      className={`font-medium ${
                        route.otp >= 95
                          ? "text-[#0c9c42]"
                          : route.otp >= 90
                          ? "text-[#ffa600]"
                          : "text-[#f04949]"
                      }`}
                    >
                      {route.otp}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">ETA</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.eta}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#888889] mb-1">Alerts</div>
                    <div className="text-[#070f1b] font-medium">
                      {route.alerts > 0 ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#f04949] text-white text-[12px] font-medium">
                          {route.alerts}
                        </span>
                      ) : (
                        "0"
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#eff1f8]">
                  <button
                    onClick={() =>
                      navigate(`/vpops-admin/routes/${route.routeId}`)
                    }
                    className="flex items-center gap-1.5 text-[14px] font-normal text-[#0882df] w-full justify-center"
                  >
                    <Icon
                      icon="mdi:eye"
                      className="text-[18px] text-[#0882df] shrink-0"
                      aria-hidden="true"
                    />
                    View Details
                  </button>
                </div>
              </div>
            ))}

            {activeRoutes.length === 0 && (
              <div className="bg-white border border-[#eff1f8] rounded-[14px] p-4 sm:p-6 text-center text-[#888889] text-[14px] sm:text-[16px]">
                No active routes found
              </div>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
            <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
              <DataTable
                columns={columns}
                data={activeRoutes}
                responsive
                className="modern-data-table"
                noDataComponent={
                  <div className="text-center py-8 flex flex-col items-center justify-center">
                    <img
                      src={ICONS.information}
                      alt="info"
                      className="w-10 h-10 opacity-70 mb-3"
                    />
                    <p className="text-[#888889] text-[16px]">
                      No active routes found
                    </p>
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

export default VpopsSiteDetails;
