import React from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import Button from "@/components/Button";
import EmailIcon from "@/components/svg-component/EmailIcon";
import PhoneIcon from "@/components/svg-component/PhoneIcon";
import LocationIcon from "@/components/svg-component/LocationIcon";
import UserIcon from "@/components/svg-component/UserIcon";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Loader } from "@/components";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import toast from "react-hot-toast";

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

// Format a number as USD with thousands separators, e.g. 18400 -> "$18,400"
const formatCurrency = (amount: number | null | undefined): string =>
  `$${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;

const UserDetails: React.FC = () => {
  const { userId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Form and API related state
  const [editUserOpen, setEditUserOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [dropdownsLoading, setDropdownsLoading] = React.useState(true);
  const [roleOptions, setRoleOptions] = React.useState<Array<{ value: string; label: string }>>([]);
  const [regionOptions, setRegionOptions] = React.useState<Array<{ value: string; label: string }>>([]);
  const [siteOptions, setSiteOptions] = React.useState<Array<{ value: string; label: string }>>([]);
  // Real per-site profit (by delivery-state match), keyed by lowercased site name.
  const [siteProfitByName, setSiteProfitByName] = React.useState<Record<string, number>>({});
  // Full per-site data (with order stats) used to build the assigned-sites table.
  type SiteData = {
    id: string;
    name: string;
    state: string;
    area: string;
    profit: number;
    stats: {
      profit: number;
      totalOrders: number;
      delivered: number;
      pending: number;
      totalRoutes: number;
    };
  };
  const [sitesData, setSitesData] = React.useState<SiteData[]>([]);
  const [profileImage, setProfileImage] = React.useState<string>("");
  const [profileImageFile, setProfileImageFile] = React.useState<File | null>(null);
  const [statusConfirmOpen, setStatusConfirmOpen] = React.useState(false);
  const [pendingStatus, setPendingStatus] = React.useState<"active" | "inactive" | null>(null);
  const [statusLoading, setStatusLoading] = React.useState(false);

  const { handle_get_all_dropdowns_req, handle_get_user_by_id_req, handle_update_user_req, handle_get_presigned_url_req } = HandleApiRequest();

  // Helper function to get role name from value
  const getRoleName = (roleValue: string) => {
    const selectedRoleObj = roleOptions.find(r => r.value === roleValue);
    return selectedRoleObj?.label || roleValue;
  };

  // Helper functions for conditional display
  const shouldShowRegion = (roleValue: string) => {
    const roleName = getRoleName(roleValue);
    return roleName === "Area Manager" || roleName === "Site Delivery";
  };

  const shouldShowSite = (roleValue: string) => {
    const roleName = getRoleName(roleValue);
    return roleName === "Area Manager" || roleName === "Site Manager" || roleName === "Site Delivery";
  };

  // Validation schema
  const userSchema = React.useMemo(() => yup.object().shape({
    name: yup.string().required("Name is required").trim(),
    email: yup.string().email("Please enter a valid email").required("Email is required").trim(),
    phone: yup.string().required("Phone number is required").trim(),
    role: yup.string().required("Role is required"),
    region: yup.string().when("role", {
      is: (role: string) => shouldShowRegion(role),
      then: (schema) => schema.required("Region is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    site: yup.string().when("role", {
      is: (role: string) => shouldShowSite(role),
      then: (schema) => schema.required("Site is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
  }), [roleOptions]);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: "",
      region: "",
      site: "",
    },
    resolver: yupResolver(userSchema),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = form;

  const fetchDropdowns = async () => {
    try {
      setDropdownsLoading(true);
      const response = await handle_get_all_dropdowns_req({});

      if (response.success) {
        // Map roles to dropdown options
        if (response.body.roles) {
          setRoleOptions(response.body.roles.map((role: any) => ({
            value: role._id || role.name,
            label: role.name
          })));
        }

        // Map areas to dropdown options
        if (response.body.areas) {
          setRegionOptions(response.body.areas.map((area: any) => ({
            value: area._id || area.name,
            label: area.name
          })));
        }

        // Map sites to dropdown options
        if (response.body.sites) {
          setSiteOptions(response.body.sites.map((site: any) => ({
            value: site._id || site.name,
            label: site.name
          })));
          // Capture real per-site profit, keyed by lowercased site name.
          const profitMap: Record<string, number> = {};
          response.body.sites.forEach((site: any) => {
            const key = String(site.name || "").trim().toLowerCase();
            if (key) profitMap[key] = Number(site.profit) || 0;
          });
          setSiteProfitByName(profitMap);

          // Capture full per-site data (with order stats) for the assigned-sites table.
          setSitesData(
            response.body.sites.map((site: any) => ({
              id: String(site._id || site.name),
              name: site.name || "",
              state: site.state || "",
              area: site.area?._id || site.area || "",
              profit: Number(site.profit) || 0,
              stats: site.stats || {
                profit: 0,
                totalOrders: 0,
                delivered: 0,
                pending: 0,
                totalRoutes: 0,
              },
            }))
          );
        }
      }
    } catch (error) {
      console.error("Error fetching dropdowns:", error);
    } finally {
      setDropdownsLoading(false);
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if the file is an image
    if (!file.type.match("image.*")) {
      console.error("Please select an image file (JPEG, PNG, etc.)");
      return;
    }

    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      console.error("Image size should be less than 5MB");
      return;
    }

    // Set the image
    setProfileImage(URL.createObjectURL(file));
    setProfileImageFile(file);
  };

  // Fetch dropdowns on component mount
  React.useEffect(() => {
    fetchDropdowns();

  }, []);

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
    siteIds?: string[];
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
    siteIds?: string[];
    score?: string;
    profit?: string;
    status?: string;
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
      siteIds: stateUser.siteIds,
      status: stateUser.status,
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

  // On direct open / refresh there's no navigation state, so fetch the real user by the
  // URL :userId — gives us the actual person + their assigned sites (real Active Sites)
  // instead of the mock directory/fallback.
  const [fetchedUser, setFetchedUser] = React.useState<UserProfile | null>(null);

  React.useEffect(() => {
    if (stateUser || !userId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await handle_get_user_by_id_req({ id: userId });
        const u = res?.body;
        if (!u || cancelled) return;
        const siteArr = Array.isArray(u.site) ? u.site : u.site ? [u.site] : [];
        const profile: any = {
          id: u._id,
          name: u.name,
          role: (u.role?.name || u.role) as UserRole,
          email: u.email,
          phone: u.phone,
          area: (u.area?.name || "All") as UserArea,
          site: siteArr.map((s: any) => s?.name).filter(Boolean).join(", ") || undefined,
          siteIds: siteArr.map((s: any) => String(s?._id || s)).filter(Boolean),
          avatar: u.profile_picture || IMAGES.Avatar1,
          status: u.status === "active" ? "Active" : "Inactive",
        };
        setFetchedUser(profile);
      } catch {
        // ignore — falls back to mock directory/fallback below
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [stateUser, userId]);

  const user: UserProfile =
    userFromState ?? fetchedUser ?? userDirectory[userId ?? ""] ?? fallbackUser;

  const onUpdateSubmit = async (data: any) => {
    try {
      setLoading(true);
      let apiData = {
        id: user.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        area: shouldShowRegion(data.role) ? (data.region || null) : null,
        site: shouldShowSite(data.role, data.region) ? (data.site || null) : null,
      };

      // Upload image if a new one is selected
      if (profileImageFile) {
        try {
          const filename = profileImageFile.name;
          const filetype = profileImageFile.type;

          const uploadData = {
            fileName: filename,
            fileType: filetype,
          };

          const res = await handle_get_presigned_url_req(uploadData);
          if (res.success) {
            const { url, newfileUrl } = res.body;
            const uploadRes = await fetch(url, {
              method: "PUT",
              headers: {
                "Content-Type": filetype,
              },
              body: profileImageFile,
            });

            if (uploadRes.ok) {
              apiData.profile_picture = newfileUrl;
            }
          }
        } catch (uploadError) {
          console.error("Image upload error:", uploadError);
          // Continue with user update even if image upload fails
        }
      }

      const response = await handle_update_user_req(apiData);

      if (response.success) {
        setEditUserOpen(false);
        reset();
        setProfileImage("");
        setProfileImageFile(null);
        toast.success("User updated successfully.");
        // Navigate back to users list
        navigate('/admin/users');
      } else {
        toast.error(response.message);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const onStatusChange = async () => {
    if (!pendingStatus) return;

    try {
      setStatusLoading(true);
      const apiData = {
        id: user.id,
        status: pendingStatus
      };

      const response = await handle_update_user_req(apiData);

      if (response.success) {
        setStatusConfirmOpen(false);
        setPendingStatus(null);
        toast.success(`User ${pendingStatus === 'active' ? 'activated' : 'deactivated'} successfully.`);
        // Navigate back to users list or refresh page
        navigate('/admin/users');
      } else {
        toast.error(response.message || "Failed to update user status.");
      }
    } catch (error) {
      toast.error("An error occurred while updating user status.");
    } finally {
      setStatusLoading(false);
    }
  };

  // Populate form when editing user
  React.useEffect(() => {
    if (user && editUserOpen) {
      setValue("name", user.name);
      setValue("email", user.email);
      setValue("phone", user.phone);

      // Find role ID from role name
      const userRoleValue = user.role?.name || user.role;
      const roleOption = roleOptions.find(r => r.label === userRoleValue);
      if (roleOption) {
        setValue("role", roleOption.value);
      } else {
        // If no exact match found, clear the role to prevent wrong selection
        setValue("role", "");
      }

      // Find region ID from area name
      const regionOption = regionOptions.find(r => r.label === user.area);
      if (regionOption) {
        setValue("region", regionOption.value);
      } else {
        setValue("region", "");
      }

      // Find site ID from site name - check if user has a site
      if (user.site && user.site !== 'N/A') {
        const siteOption = siteOptions.find(s => s.label === user.site);
        if (siteOption) {
          setValue("site", siteOption.value);
        } else {
          setValue("site", "");
        }
      } else {
        setValue("site", "");
      }

      // Set profile image if available
      if (user.avatar) {
        setProfileImage(user.avatar);
      }
    }
  }, [user, editUserOpen, setValue, roleOptions, regionOptions, siteOptions]);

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
    // Primary path: show the sites actually assigned to this user, with real
    // order-derived data (matched by delivery state on the backend).
    const assignedIds = user.siteIds || [];
    if (sitesData.length && assignedIds.length) {
      const idSet = new Set(assignedIds.map((id) => String(id)));
      return sitesData
        .filter((s) => idSet.has(String(s.id)))
        .map((s) => ({
          siteName: s.name,
          totalOrders: String(s.stats.totalOrders),
          totalRoutes: String(s.stats.totalRoutes),
          delivered: String(s.stats.delivered),
          pending: String(s.stats.pending),
          ddsOptional: "-",
          score: "-",
          profit: formatCurrency(s.profit),
        }));
    }

    // Fallback (e.g. opened directly without list state): mock rows, real profit.
    const toRow = (s: SiteRow & { area: UserArea }): SiteRow => ({
      siteName: s.siteName,
      totalOrders: s.totalOrders,
      totalRoutes: s.totalRoutes,
      delivered: s.delivered,
      pending: s.pending,
      ddsOptional: s.ddsOptional,
      score: s.score,
      profit: formatCurrency(siteProfitByName[s.siteName.trim().toLowerCase()] ?? 0),
    });

    // VP sees everything
    if ((user.role?.name || user.role) === "VP of Operations" || user.area === "All") {
      return allSites.map(toRow);
    }

    // Site-level roles see their site only (if known)
    if (
      ((user.role?.name || user.role) === "Site Manager" || (user.role?.name || user.role) === "Site Delivery") &&
      user.site
    ) {
      return allSites.filter((s) => s.siteName === user.site).map(toRow);
    }

    // Area manager sees their area sites
    return allSites.filter((s) => s.area === user.area).map(toRow);
  }, [sitesData, user.siteIds, allSites, user.area, user.role, user.site, siteProfitByName]);

  // Names of the sites actually assigned to this user (for the profile header).
  const assignedSiteNames = React.useMemo(() => {
    const ids = user.siteIds || [];
    if (sitesData.length && ids.length) {
      const idSet = new Set(ids.map((id) => String(id)));
      const names = sitesData
        .filter((s) => idSet.has(String(s.id)))
        .map((s) => s.name)
        .filter(Boolean);
      if (names.length) return names.join(", ");
    }
    return user.site && user.site !== "N/A" ? user.site : "";
  }, [sitesData, user.siteIds, user.site]);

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
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-9 h-9 shrink-0 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center hover:bg-[#f8f8fa]"
          >
            <Icon icon="mdi:arrow-left" className="text-[20px] text-[#070f1b]" />
          </button>
          <div>
            <div className="text-[24px] font-bold text-[#070f1b] leading-[30px]">
              User Overview
            </div>
            <div className="text-[14px] text-[#888889]">Manage user details</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">

          {/* Dynamic Activate/Deactivate button based on user status */}
          {user?.status !== 'Inactive' ? (
            <button
              type="button"
              className="h-[40px] rounded-[10px] bg-[#fff3f3] border border-[#ffd6d6] px-4 text-[14px] font-medium text-[#f04949] w-full sm:w-auto"
              onClick={() => {
                setPendingStatus('inactive');
                setStatusConfirmOpen(true);
              }}
            >
              Deactivate
            </button>
          ) : (
            <button
              type="button"
              className="h-[40px] rounded-[10px] bg-[#f0f9ff] border border-[#bfdbfe] px-4 text-[14px] font-medium text-[#0369a1] w-full sm:w-auto"
              onClick={() => {
                setPendingStatus('active');
                setStatusConfirmOpen(true);
              }}
            >
              Activate
            </button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="h-[40px] rounded-[10px] shadow-none w-full sm:w-auto"
            onClick={() => setEditUserOpen(true)}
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
                {user.role?.name || user.role}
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

            {assignedSiteNames && (
              <div className="mt-2 flex items-start gap-2 text-[12px] text-white/90">
                <LocationIcon fill="#FFFFFF" />
                <span>
                  Assigned Sites:{" "}
                  <span className="font-semibold">{assignedSiteNames}</span>
                </span>
              </div>
            )}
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

      {/* Edit User Sheet */}
      <Sheet open={editUserOpen} onOpenChange={setEditUserOpen}>
        <SheetOverlay onClick={() => setEditUserOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            <div className="px-5 py-5 flex items-center justify-between">
              <div className="text-[18px] font-bold text-[#070f1b]">
                Edit User
              </div>
              <button
                type="button"
                onClick={() => setEditUserOpen(false)}
                className="w-9 h-9 rounded-full  flex items-center justify-center"
                aria-label="Close"
              >
                <img src={ICONS.close} alt="Close" className="w-6 h-6" />
              </button>
            </div>

            <div className="px-5 pb-5 flex-1 overflow-y-auto">
              <div className="text-[12px] text-[#888889] mb-4">
                Edit user information
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#f8f8fa] border border-[#eff1f8] flex items-center justify-center overflow-hidden">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon fill="#888889" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[13px] text-[#0882df] underline"
                >
                  Upload Profile Image
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>

              <form onSubmit={handleSubmit(onUpdateSubmit)} className="flex flex-col gap-3">
                {/* Name */}
                <div>
                  <Input
                    {...register("name")}
                    placeholder="Name"
                    startIcon={<UserIcon fill="#070F1B" />}
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <Input
                    {...register("email")}
                    placeholder="Email"
                    startIcon={
                      <img src={ICONS.email} alt="Email" className="w-5 h-5" />
                    }
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <Input
                    {...register("phone")}
                    placeholder="Phone Number"
                    startIcon={
                      <img src={ICONS.phone} alt="Phone" className="w-5 h-5" />
                    }
                    className={errors.phone ? "border-red-500" : ""}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                  )}
                </div>

                {/* Role (native select, styled like input) */}
                <Select
                  value={watch("role")}
                  onChange={(e) => setValue("role", e.target.value)}
                  aria-label="Role"
                  placeholder="Select Role"
                  startIcon={
                    <img src={ICONS.bubble} alt="" className="w-5 h-5" />
                  }
                  endIcon={
                    <img
                      src={ICONS.chevronDownIcon}
                      alt=""
                      className="w-5 h-5"
                    />
                  }
                  options={dropdownsLoading ? [] : roleOptions}
                  error={errors.role?.message}
                />

                {/* Region */}
                {shouldShowRegion(watch("role")) && (
                  <Select
                    value={watch("region")}
                    onChange={(e) => setValue("region", e.target.value)}
                    aria-label="Region"
                    placeholder="Select Region"
                    startIcon={
                      <img
                        src={ICONS.mapMarkerIcon}
                        alt="Map Marker"
                        className="w-5 h-5"
                      />
                    }
                    endIcon={
                      <img
                        src={ICONS.chevronDownIcon}
                        alt=""
                        className="w-5 h-5"
                      />
                    }
                    options={dropdownsLoading ? [] : regionOptions}
                    error={errors.region?.message}
                  />
                )}

                {/* Site */}
                {shouldShowSite(watch("role")) && (
                  <Select
                    value={watch("site")}
                    onChange={(e) => setValue("site", e.target.value)}
                    aria-label="Site"
                    placeholder="Select Site"
                    startIcon={
                      <img
                        src={ICONS.siteIcon}
                        alt="Site"
                        className="w-5 h-5"
                      />
                    }
                    endIcon={
                      <img
                        src={ICONS.chevronDownIcon}
                        alt=""
                        className="w-5 h-5"
                      />
                    }
                    options={dropdownsLoading ? [] : siteOptions}
                    error={errors.site?.message}
                  />
                )}
              </form>
            </div>

            <div className="p-5 border-t border-[#eff1f8]">
              <button
                type="submit"
                disabled={loading}
                onClick={handleSubmit(onUpdateSubmit)}
                className="w-full h-[48px] rounded-[12px] text-[14px] font-semibold text-white"
                style={{
                  backgroundImage:
                    "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
                }}
              >
                {loading ? <Loader /> : "Update User"}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Status Change Confirmation Modal */}
      {statusConfirmOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-[1300]" />
          <div className="fixed inset-0 z-[1301] flex items-center justify-center p-4">
            <div className="bg-white rounded-[18px] shadow-[0px_4px_24px_rgba(0,0,0,0.1)] max-w-[400px] w-full p-6">
              <div className="text-[18px] font-bold text-[#070f1b] mb-2">
                Confirm {pendingStatus === 'active' ? 'Activation' : 'Deactivation'}
              </div>
              <div className="text-[14px] text-[#888889] mb-6">
                Are you sure you want to {pendingStatus === 'active' ? 'activate' : 'deactivate'} {user.name}?
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatusConfirmOpen(false);
                    setPendingStatus(null);
                  }}
                  className="flex-1 h-[44px] rounded-[12px] border border-[#eff1f8] bg-white text-[14px] font-semibold text-[#070f1b] hover:bg-[#f8f8fa]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onStatusChange}
                  disabled={statusLoading}
                  className={`flex-1 h-[44px] rounded-[12px] text-[14px] font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed ${pendingStatus === 'active'
                    ? 'bg-[#0369a1] hover:bg-[#0284c7]'
                    : 'bg-[#f04949] hover:bg-[#e03e3e]'
                    }`}
                >
                  {statusLoading ? <Loader /> : (pendingStatus === 'active' ? 'Activate' : 'Deactivate')}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default UserDetails;
