import React from "react";
import { useLocation, useParams } from "react-router-dom";
import DataTable from "react-data-table-component";
import { IMAGES } from "@/contants/images";
import Button from "@/components/Button";
import EmailIcon from "@/components/svg-component/EmailIcon";
import PhoneIcon from "@/components/svg-component/PhoneIcon";
import LocationIcon from "@/components/svg-component/LocationIcon";

type SiteRow = {
  siteName: string;
  totalOrders: string;
  totalRoutes: string;
  delivered: string;
  pending: string;
  ddsOptional: string;
  score: string;
  profit: string;
};

const UserDetails: React.FC = () => {
  const { userId } = useParams();
  const location = useLocation();

  type UserRole =
    | "Area Manager"
    | "Site Manager"
    | "VP of Operations"
    | "Site Delivery";
  type UserArea = "North" | "South" | "All";

  type UserProfile = {
    id: string;
    name: string;
    role: UserRole;
    email: string;
    phone: string;
    area: UserArea;
    site?: string;
    avatar: string;
  };

  type UserRowFromList = {
    id: string;
    name: string;
    email: string;
    avatar: string;
    contact: string;
    role: string;
    areas: string;
    site?: string;
  };

  const stateUser = (location.state as { user?: UserRowFromList } | null)?.user;

  const userFromState: UserProfile | null = React.useMemo(() => {
    if (!stateUser) return null;

    const role = stateUser.role as UserRole;
    const area = (stateUser.areas as UserArea) ?? "North";

    return {
      id: stateUser.id,
      name: stateUser.name,
      role,
      email: stateUser.email,
      phone: stateUser.contact,
      area,
      site: stateUser.site,
      avatar: stateUser.avatar,
    };
  }, [stateUser]);

  const userDirectory = React.useMemo<Record<string, UserProfile>>(
    () => ({
      "1": {
        id: "1",
        name: "Donna Gray",
        role: "VP of Operations",
        email: "donngrey@gmail.com",
        phone: "+1 234 567 8901",
        area: "All",
        avatar: IMAGES.Avatar1,
      },
      "2": {
        id: "2",
        name: "Artsiom Zajac",
        role: "Area Manager",
        email: "aert.zaj@gmail.com",
        phone: "+1 786 542 4212",
        area: "North",
        avatar: IMAGES.Avatar2,
      },
      "3": {
        id: "3",
        name: "Manuel Pérez",
        role: "Area Manager",
        email: "manu.pers1@gmail.com",
        phone: "+1 789 012 3456",
        area: "South",
        avatar: IMAGES.Avatar3,
      },
      "4": {
        id: "4",
        name: "Daniel Hall",
        role: "Site Manager",
        email: "danialhall@gmail.com",
        phone: "+1 345 678 9012",
        area: "North",
        site: "Raleigh",
        avatar: IMAGES.Avatar4,
      },
      "5": {
        id: "5",
        name: "Emma Johnson",
        role: "Site Manager",
        email: "emma.james@gmail.com",
        phone: "+1 456 789 0123",
        area: "South",
        site: "Nashville",
        avatar: IMAGES.Avatar5,
      },
      "6": {
        id: "6",
        name: "Carlos Reyes",
        role: "Site Manager",
        email: "carlos.reyes@gmail.com",
        phone: "+1 567 890 1234",
        area: "South",
        site: "Harrisburg",
        avatar: IMAGES.Avatar1,
      },
      "7": {
        id: "7",
        name: "Sara Lee",
        role: "Site Manager",
        email: "sara.lee34@gmail.com",
        phone: "+1 678 901 2345",
        area: "North",
        site: "Chicago",
        avatar: IMAGES.Avatar2,
      },
      "8": {
        id: "8",
        name: "Jack Smith",
        role: "Site Delivery",
        email: "jacksmith12@gmail.com",
        phone: "+1 890 123 4567",
        area: "South",
        site: "Delaware",
        avatar: IMAGES.Avatar3,
      },
    }),
    []
  );

  const fallbackUser: UserProfile = React.useMemo(
    () => ({
      id: userId ?? "1",
      name: "Jennifer Smith",
      role: "Area Manager",
      email: "jennifer.smith@mycourierier.com",
      phone: "+1 (555) 234-5678",
      area: "North",
      avatar: IMAGES.Avatar1,
    }),
    [userId]
  );

  const user: UserProfile =
    userFromState ?? userDirectory[userId ?? ""] ?? fallbackUser;

  const allSites = React.useMemo<Array<SiteRow & { area: UserArea }>>(
    () => [
      {
        siteName: "Philadelphia",
        totalOrders: "1,280",
        totalRoutes: "18",
        delivered: "1,090",
        pending: "190",
        ddsOptional: "6",
        score: "96%",
        profit: "$18,400",
        area: "North",
      },
      {
        siteName: "Miami",
        totalOrders: "1,140",
        totalRoutes: "16",
        delivered: "920",
        pending: "222",
        ddsOptional: "5",
        score: "56%",
        profit: "$16,900",
        area: "South",
      },
      {
        siteName: "Charlotte",
        totalOrders: "980",
        totalRoutes: "14",
        delivered: "860",
        pending: "403",
        ddsOptional: "3",
        score: "75%",
        profit: "$14,300",
        area: "South",
      },
      {
        siteName: "Raleigh",
        totalOrders: "760",
        totalRoutes: "11",
        delivered: "680",
        pending: "120",
        ddsOptional: "2",
        score: "78%",
        profit: "$11,200",
        area: "North",
      },
      {
        siteName: "Nashville",
        totalOrders: "890",
        totalRoutes: "13",
        delivered: "770",
        pending: "421",
        ddsOptional: "1",
        score: "84%",
        profit: "$13,600",
        area: "South",
      },
      {
        siteName: "Harrisburg",
        totalOrders: "540",
        totalRoutes: "15",
        delivered: "490",
        pending: "145",
        ddsOptional: "7",
        score: "92%",
        profit: "$8,700",
        area: "North",
      },
      {
        siteName: "Chicago",
        totalOrders: "540",
        totalRoutes: "15",
        delivered: "490",
        pending: "145",
        ddsOptional: "8",
        score: "45%",
        profit: "$15,100",
        area: "North",
      },
      {
        siteName: "Delaware",
        totalOrders: "1,145",
        totalRoutes: "20",
        delivered: "345",
        pending: "120",
        ddsOptional: "5",
        score: "62%",
        profit: "$9,400",
        area: "North",
      },
    ],
    []
  );

  const sites = React.useMemo<SiteRow[]>(() => {
    const toRow = (s: SiteRow & { area: UserArea }): SiteRow => ({
      siteName: s.siteName,
      totalOrders: s.totalOrders,
      totalRoutes: s.totalRoutes,
      delivered: s.delivered,
      pending: s.pending,
      ddsOptional: s.ddsOptional,
      score: s.score,
      profit: s.profit,
    });

    // VP sees everything
    if (user.role.name === "VP of Operations" || user.area === "All") {
      return allSites.map(toRow);
    }

    // Site-level roles see their site only (if known)
    if (
      (user.role.name === "Site Manager" || user.role.name === "Site Delivery") &&
      user.site
    ) {
      return allSites.filter((s) => s.siteName === user.site).map(toRow);
    }

    // Area manager sees their area sites
    return allSites.filter((s) => s.area === user.area).map(toRow);
  }, [allSites, user.area, user.role.name, user.site]);

  const columns = React.useMemo(
    () => [
      {
        name: "Site Name",
        selector: (row: SiteRow) => row.siteName,
        sortable: false,
        minWidth: "160px",
        cell: (row: SiteRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.siteName}</div>
        ),
      },
      {
        name: "Total Orders",
        selector: (row: SiteRow) => row.totalOrders,
        sortable: false,
        minWidth: "120px",
      },
      {
        name: "Total Routes",
        selector: (row: SiteRow) => row.totalRoutes,
        sortable: false,
        minWidth: "120px",
      },
      {
        name: "Delivered",
        selector: (row: SiteRow) => row.delivered,
        sortable: false,
        minWidth: "120px",
      },
      {
        name: "Pending",
        selector: (row: SiteRow) => row.pending,
        sortable: false,
        minWidth: "120px",
      },
      {
        name: "DDS (Optional)",
        selector: (row: SiteRow) => row.ddsOptional,
        sortable: false,
        minWidth: "140px",
      },
      {
        name: "Score",
        selector: (row: SiteRow) => row.score,
        sortable: false,
        minWidth: "90px",
        cell: (row: SiteRow) => (
          <div className="text-[12px] text-[#070f1b]">{row.score}</div>
        ),
      },
      {
        name: "Profit",
        selector: (row: SiteRow) => row.profit,
        sortable: false,
        minWidth: "120px",
        cell: (row: SiteRow) => (
          <div className="text-[12px] text-[#070f1b]">{row.profit}</div>
        ),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="text-[24px] font-bold text-[#070f1b] leading-[30px]">
            User Overview
          </div>
          <div className="text-[14px] text-[#888889]">Manage user details</div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <button
            type="button"
            className="h-[40px] rounded-[10px] bg-[#fff3f3] border border-[#ffd6d6] px-4 text-[14px] font-medium text-[#f04949] w-full sm:w-auto"
          >
            Deactivate
          </button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="h-[40px] rounded-[10px] shadow-none w-full sm:w-auto"
          >
            Edit User
          </Button>
        </div>
      </div>

      {/* User card */}
      <div
        className="rounded-[18px] p-5 sm:p-6 text-white"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,130,223,1) 0%, rgba(0,92,168,1) 100%)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <div className="w-[103px] h-[103px] rounded-full border-4 border-white overflow-hidden shrink-0">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="text-[22px] font-semibold leading-[28px] truncate">
                {user.name}
              </div>
              <div className="h-[28px] px-4 rounded-full bg-white/20 text-white text-[12px] flex items-center w-fit">
                {user.role.name}
              </div>
            </div>

            <div className="mt-2 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-6 text-[12px] text-white/90">
              <div className="flex items-center gap-2 min-w-0">
                <EmailIcon fill="#FFFFFF" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon fill="#FFFFFF" />
                <span>{user.phone}</span>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 text-[12px] text-white/90">
              <LocationIcon fill="#FFFFFF" />
              <span>
                Assigned Area:{" "}
                <span className="font-semibold">{user.area}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sites table */}
      <div className="flex flex-col gap-2">
        <div className="text-[18px] font-bold text-[#070f1b]">
          Active Sites Overview
        </div>
        <div className="text-[12px] text-[#888889]">
          View operational performance across all active sites
        </div>
      </div>

      {/* Mobile list */}
      <div className="md:hidden flex flex-col gap-3">
        {sites.map((s) => (
          <div
            key={s.siteName}
            className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
          >
            <div className="text-[14px] font-semibold text-[#070f1b]">
              {s.siteName}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[13px]">
              {[
                ["Total Orders", s.totalOrders],
                ["Total Routes", s.totalRoutes],
                ["Delivered", s.delivered],
                ["Pending", s.pending],
                ["DDS Optional", s.ddsOptional],
                ["Score", s.score],
                ["Profit", s.profit],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <div className="text-[#888889]">{label}</div>
                  <div className="text-[#070f1b] truncate">{value}</div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {sites.length === 0 && (
          <div className="bg-white border border-[#eff1f8] rounded-[14px] p-6 text-center text-[#888889]">
            No sites found
          </div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-[#eff1f8] rounded-[14px] overflow-hidden">
        <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
          <DataTable
            columns={columns}
            data={sites}
            responsive
            className="modern-data-table"
          />
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
