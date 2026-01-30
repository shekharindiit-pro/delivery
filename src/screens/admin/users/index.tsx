import React from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { IMAGES } from "@/contants/images";
import {
  UsersFilterOptionsPopover,
  UsersFiltersPopover,
} from "@/components/ui/filters-popover";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Sentry } from "react-activity";
import { ICONS } from "@/contants/icons";
import UserIcon from "@/components/svg-component/UserIcon";
import { Select } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { Loader } from "@/components";
import toast from "react-hot-toast";

type UserStatus = "Active" | "Inactive";

type UserRow = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  contact: string;
  role: string;
  areas: string;
  site: string;
  score: string;
  profit: string;
  status: UserStatus;
};

const statusStyle: Record<UserStatus, { bg: string; text: string }> = {
  Active: { bg: "#ebfdfb", text: "#01daae" },
  Inactive: { bg: "#fff8ed", text: "#ffa600" },
};

const Users: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const perPage = 10;
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [filterType, setFilterType] = React.useState<
    "Role" | "Area" | "Site" | null
  >(null);
  const [filterOptionsOpen, setFilterOptionsOpen] = React.useState(false);
  const [roleFilter, setRoleFilter] = React.useState<string>("All");
  const [areaFilter, setAreaFilter] = React.useState<string>("All");
  const [siteFilter, setSiteFilter] = React.useState<string>("All");
  const [addUserOpen, setAddUserOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [menu, setMenu] = React.useState<{
    id: string;
    x: number;
    y: number;
    top: number;
    user: UserRow;
  } | null>(null);
  const navigate = useNavigate();

  // Dropdown states
  const [dropdownsLoading, setDropdownsLoading] = React.useState(true);
  const [roleOptions, setRoleOptions] = React.useState<Array<{ value: string; label: string }>>([]);
  const [regionOptions, setRegionOptions] = React.useState<Array<{ value: string; label: string }>>([]);
  const [siteOptions, setSiteOptions] = React.useState<Array<{ value: string; label: string }>>([]);
  const [profileImage, setProfileImage] = React.useState<string>("");
  const [profileImageFile, setProfileImageFile] = React.useState<File | null>(null);
  const [usersData, setUsersData] = React.useState<UserRow[]>([]);
  const [usersLoading, setUsersLoading] = React.useState(true);
  const [editUserOpen, setEditUserOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<UserRow | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [userToDelete, setUserToDelete] = React.useState<UserRow | null>(null);
  const [deleteLoading, setDeleteLoading] = React.useState(false);

  const { handle_get_all_users_req, handle_add_user_req, handle_get_presigned_url_req, handle_update_user_req, handle_delete_user_req } = HandleApiRequest();

  // Transform API user data to UserRow format
  const transformUserData = (apiUser: any): UserRow => {
    return {
      id: apiUser._id,
      name: apiUser.name,
      email: apiUser.email,
      avatar: apiUser.profile_picture || IMAGES.Avatar1, // fallback to default avatar
      contact: apiUser.phone,
      role: apiUser.role?.name || 'N/A',
      areas: apiUser.area?.name || 'All',
      site: apiUser.site?.name || 'N/A', // Map site data if available
      score: 'N/A', // No score data in provided structure
      profit: 'N/A', // No profit data in provided structure
      status: apiUser.status === 'active' ? 'Active' : 'Inactive' as UserStatus
    };
  };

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

  const shouldShowSite = (roleValue: string, regionValue?: string) => {
    const roleName = getRoleName(roleValue);
    const showBasedOnRole = roleName === "Area Manager" || roleName === "Site Manager" || roleName === "Site Delivery";

    // If role qualifies, check if region is not "All"
    if (showBasedOnRole && regionValue) {
      const selectedRegion = regionOptions.find(r => r.value === regionValue);
      return selectedRegion?.label !== "All";
    }

    return showBasedOnRole && !regionValue; // Show if no region selected yet
  };

  // Validation schema - recreate when roleOptions change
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
    site: yup.string().when(["role", "region"], {
      is: (role: string, region: string) => shouldShowSite(role, region),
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
      setUsersLoading(true);
      const response = await handle_get_all_users_req({});

      if (response.success) {
        // Transform and set users data
        if (response.body.users) {
          const transformedUsers = response.body.users.map(transformUserData);
          setUsersData(transformedUsers);
        }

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
        }
      }
    } catch (error) {
      console.error("Error fetching dropdowns:", error);
    } finally {
      setDropdownsLoading(false);
      setUsersLoading(false);
    }
  };
  // Fetch dropdowns on component mount
  React.useEffect(() => {
    fetchDropdowns();
  }, []);

  // Populate form when editing user
  React.useEffect(() => {
    if (editingUser && editUserOpen) {
      setValue("name", editingUser.name);
      setValue("email", editingUser.email);
      setValue("phone", editingUser.contact);

      // Find role ID from role name
      const roleOption = roleOptions.find(r => r.label === editingUser.role);
      if (roleOption) {
        setValue("role", roleOption.value);
      } else {
        setValue("role", "");
      }

      // Find region ID from area name
      const regionOption = regionOptions.find(r => r.label === editingUser.areas);
      if (regionOption) {
        setValue("region", regionOption.value);
      } else {
        setValue("region", "");
      }

      // Find site ID from site name - check if user has a site
      if (editingUser.site && editingUser.site !== 'N/A') {
        const siteOption = siteOptions.find(s => s.label === editingUser.site);
        if (siteOption) {
          setValue("site", siteOption.value);
        } else {
          setValue("site", "");
        }
      } else {
        setValue("site", "");
      }

      // Set profile image if available
      if (editingUser.avatar) {
        setProfileImage(editingUser.avatar);
      }
    }
  }, [editingUser, editUserOpen, setValue, roleOptions, regionOptions, siteOptions]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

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

  React.useEffect(() => {
    if (!menu) return;
    const onScroll = () => setMenu(null);
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [menu]);

  const onSubmit = async (data: any) => {
    try {
      setLoading(true);
      let apiData = {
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
          // Continue with user creation even if image upload fails
        }
      }

      const response = await handle_add_user_req(apiData);

      if (response.success) {
        setAddUserOpen(false);
        reset();
        setProfileImage("");
        setProfileImageFile(null);
        toast.success("User added successfully.");
        fetchDropdowns();
        // You can add toast notification here if needed
      } else {
        toast.error(response.message);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const onUpdateSubmit = async (data: any) => {
    if (!editingUser) return;

    try {
      setLoading(true);
      let apiData = {
        id: editingUser.id,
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
        setEditingUser(null);
        reset();
        setProfileImage("");
        setProfileImageFile(null);
        toast.success("User updated successfully.");
        // Refresh users list after successful update
        fetchDropdowns();
      } else {
        toast.error(response.message);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const onDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      setDeleteLoading(true);
      const response = await handle_delete_user_req({ id: userToDelete.id });

      if (response.success) {
        setDeleteConfirmOpen(false);
        setUserToDelete(null);
        toast.success("User deleted successfully.");
        // Refresh users list after successful delete
        fetchDropdowns();
      } else {
        toast.error(response.message || "Failed to delete user.");
      }
    } catch (error) {
      toast.error("An error occurred while deleting user.");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Use API data instead of static data
  const data = usersData;

  // Dynamic filter options based on actual data and API dropdowns
  const roles = React.useMemo(
    () => {
      const userRoles = Array.from(new Set(data.map((d) => d.role))).sort();
      return ['All', ...userRoles];
    },
    [data]
  );
  const areas = React.useMemo(
    () => {
      const userAreas = Array.from(new Set(data.map((d) => d.areas))).sort();
      return ['All', ...userAreas];
    },
    [data]
  );
  const sites = React.useMemo(
    () => {
      // Use site options from API instead of user-assigned sites
      const siteNames = siteOptions.map(option => option.label);
      return ['All', ...siteNames.sort()];
    },
    [siteOptions]
  );

  const filtered = React.useMemo(() => {
    return data.filter((d) => {
      const okRole = roleFilter === "All" ? true : d.role === roleFilter;
      const okArea = areaFilter === "All" ? true : d.areas === areaFilter;
      const okSite = siteFilter === "All" ? true : d.site === siteFilter;
      return okRole && okArea && okSite;
    });
  }, [data, roleFilter, areaFilter, siteFilter]);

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
        name: "User Info",
        minWidth: "240px",
        cell: (row: UserRow) => (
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
        name: "Contact",
        selector: (row: UserRow) => row.contact,
        sortable: false,
        minWidth: "150px",
        cell: (row: UserRow) => (
          <div className="text-[14px] text-[#070f1b] whitespace-nowrap">
            {row.contact}
          </div>
        ),
      },
      {
        name: "Role",
        selector: (row: UserRow) => row.role,
        sortable: false,
        minWidth: "170px",
        cell: (row: UserRow) => (
          <div className="text-[14px] text-[#070f1b]">{row.role}</div>
        ),
      },
      {
        name: "Areas",
        selector: (row: UserRow) => row.areas,
        sortable: false,
        minWidth: "110px",
        cell: (row: UserRow) => (
          <div className="text-[12px] text-[#888889]">{row.areas}</div>
        ),
      },
      {
        name: "Score",
        selector: (row: UserRow) => row.score,
        sortable: false,
        minWidth: "90px",
        cell: (row: UserRow) => (
          <div className="text-[12px] text-[#888889]">{row.score}</div>
        ),
      },
      {
        name: "Profit",
        selector: (row: UserRow) => row.profit,
        sortable: false,
        minWidth: "110px",
        cell: (row: UserRow) => (
          <div className="text-[12px] text-[#888889]">{row.profit}</div>
        ),
      },
      {
        name: "Status",
        selector: (row: UserRow) => row.status,
        sortable: false,
        minWidth: "120px",
        cell: (row: UserRow) => {
          const s = statusStyle[row.status];
          return (
            <div
              className="h-[30px] px-3 rounded-full flex items-center justify-center text-[12px]"
              style={{ background: s.bg, color: s.text }}
            >
              {row.status}
            </div>
          );
        },
      },
      {
        name: "Actions",
        minWidth: "90px",
        right: true,
        cell: (row: UserRow) => (
          <div className="relative flex justify-end w-full">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const rect = (
                  e.currentTarget as HTMLButtonElement
                ).getBoundingClientRect();
                setMenu((prev) =>
                  prev?.id === row.id
                    ? null
                    : {
                      id: row.id,
                      // align menu right edge to the button right edge
                      x: rect.right,
                      y: rect.bottom + 8,
                      top: rect.top - 8,
                      user: row,
                    }
                );
              }}
              className="w-9 h-9 rounded-full hover:bg-[#f8f8fa] flex items-center justify-center"
              aria-label="Open row actions"
            >
              <Icon
                icon="mdi:dots-vertical"
                className="text-[18px] text-[#070f1b]"
              />
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <>
      {
        dropdownsLoading || usersLoading ? (
          <div className="loaderdiv" >
            <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
          </div >
        ) : (
          <div className="flex flex-col gap-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="text-[20px] font-bold text-[#070f1b]">Overview</div>
                <div className="text-[14px] text-[#888889]">
                  Manage users, roles, and permissions
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                <div className="relative w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterOptionsOpen(false);
                      setFiltersOpen((v) => !v);
                    }}
                    className="h-[40px] rounded-[10px] bg-[#f8f8fa] border border-[#eff1f8] px-4 flex items-center justify-center gap-2 text-[14px] text-[#070f1b] w-full sm:w-auto"
                  >
                    <Icon icon="mdi:tune-variant" className="text-[18px]" />
                    Filters
                  </button>

                  <UsersFiltersPopover
                    open={filtersOpen}
                    onOpenChange={setFiltersOpen}
                    onSelect={(v) => {
                      setFilterType(v);
                      setFilterOptionsOpen(true);
                    }}
                  />

                  <UsersFilterOptionsPopover
                    open={filterOptionsOpen}
                    onOpenChange={setFilterOptionsOpen}
                    title={filterType ?? "Filter"}
                    options={
                      filterType === "Role"
                        ? roles
                        : filterType === "Area"
                          ? areas
                          : filterType === "Site"
                            ? sites
                            : []
                    }
                    onSelect={(v) => {
                      if (filterType === "Role") setRoleFilter(v);
                      if (filterType === "Area") setAreaFilter(v);
                      if (filterType === "Site") setSiteFilter(v);
                      setPage(1);
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    // close any open overlays first
                    setMenu(null);
                    setFiltersOpen(false);
                    // Reset form and clear profile image for new user
                    reset();
                    setProfileImage("");
                    setProfileImageFile(null);
                    setAddUserOpen(true);
                  }}
                  className="h-[40px] rounded-[10px] px-4 text-[14px] font-medium text-white w-full sm:w-auto"
                  style={{
                    backgroundImage:
                      "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
                  }}
                >
                  Add New User
                </button>
              </div>
            </div>

            {/* Add New User Sheet (Figma 666:3184) */}
            <Sheet open={addUserOpen} onOpenChange={setAddUserOpen}>
              <SheetOverlay onClick={() => setAddUserOpen(false)} />
              <SheetContent>
                <div className="flex flex-col h-full">
                  <div className="px-5 py-5 flex items-center justify-between">
                    <div className="text-[18px] font-bold text-[#070f1b]">
                      Add New User
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddUserOpen(false)}
                      className="w-9 h-9 rounded-full  flex items-center justify-center"
                      aria-label="Close"
                    >
                      <img src={ICONS.close} alt="Close" className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="px-5 pb-5 flex-1 overflow-y-auto">
                    <div className="text-[12px] text-[#888889] mb-4">
                      Add new user here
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

                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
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
                      {shouldShowSite(watch("role"), watch("region")) && (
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
                      onClick={handleSubmit(onSubmit)}
                      className="w-full h-[48px] rounded-[12px] text-[14px] font-semibold text-white"
                      style={{
                        backgroundImage:
                          "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
                      }}
                    >
                      {loading ? <Loader /> : "Add"}
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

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
                      {shouldShowSite(watch("role"), watch("region")) && (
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

            {/* Mobile list */}
            <div className="md:hidden flex flex-col gap-3">
              {pagedData.map((row) => {
                const st = statusStyle[row.status];
                return (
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

                      <div
                        className="shrink-0 px-3 py-1 rounded-full text-[12px]"
                        style={{ backgroundColor: st.bg, color: st.text }}
                      >
                        {row.status}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-[13px]">
                      <div>
                        <div className="text-[#888889]">Role</div>
                        <div className="text-[#070f1b]">{row.role}</div>
                      </div>
                      <div>
                        <div className="text-[#888889]">Area</div>
                        <div className="text-[#070f1b]">{row.areas}</div>
                      </div>
                      <div>
                        <div className="text-[#888889]">Site</div>
                        <div className="text-[#070f1b]">{row.site}</div>
                      </div>
                      <div>
                        <div className="text-[#888889]">Contact</div>
                        <div className="text-[#070f1b]">{row.contact}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mt-4 w-full h-[44px] rounded-[12px] text-[14px] font-semibold text-white"
                      style={{
                        backgroundImage:
                          "linear-gradient(107.07deg, rgb(8, 130, 223) 5.82%, rgb(0, 218, 174) 109.66%)",
                      }}
                      onClick={() => {
                        navigate(`/users/${row.id}/user-details`, { state: { user: row } });
                      }}
                    >
                      View Details
                    </button>
                  </div>
                );
              })}

              {pagedData.length === 0 && (
                <div className="bg-white border border-[#eff1f8] rounded-[14px] p-6 text-center text-[#888889]">
                  No users found
                </div>
              )}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block bg-white border border-[#eff1f8] rounded-[14px]">
              <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
                <DataTable
                  columns={columns}
                  data={pagedData}
                  responsive
                  className="modern-data-table"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="text-[12px] text-[#070f1b] italic">
                Showing {startIdx + 1}-{endIdx} of {total}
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

            {/* Actions dropdown (portal so it never gets clipped by table overflow) */}
            {menu &&
              createPortal(
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-[1200]"
                    onClick={() => setMenu(null)}
                    aria-label="Close actions"
                  />
                  <div
                    className="fixed z-[1201] bg-white rounded-[14px] shadow-[0px_4px_24px_rgba(0,0,0,0.1)] border border-[#eff1f8] w-[140px] overflow-hidden"
                    style={{
                      left: Math.min(
                        Math.max(8, menu.x - 140),
                        Math.max(8, window.innerWidth - 8 - 140)
                      ),
                      top:
                        // flip upward if there's not enough space below
                        menu.y + 160 > window.innerHeight
                          ? Math.max(8, menu.top - 120)
                          : menu.y,
                    }}
                  >
                    <button
                      type="button"
                      className="w-full text-left px-4 py-3 text-[14px] text-[#070f1b] hover:bg-[#f8f8fa]"
                      onClick={() => {
                        navigate(`/users/${menu.id}/user-details`, {
                          state: { user: menu.user },
                        });
                        setMenu(null);
                      }}
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      className="w-full text-left px-4 py-3 text-[14px] text-[#070f1b] hover:bg-[#f8f8fa]"
                      onClick={() => {
                        setEditingUser(menu.user);
                        setEditUserOpen(true);
                        setMenu(null);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="w-full text-left px-4 py-3 text-[14px] text-[#f04949] hover:bg-[#f8f8fa]"
                      onClick={() => {
                        setUserToDelete(menu.user);
                        setDeleteConfirmOpen(true);
                        setMenu(null);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </>,
                document.body
              )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmOpen && (
              createPortal(
                <>
                  <div className="fixed inset-0 bg-black/50 z-[1300]" />
                  <div className="fixed inset-0 z-[1301] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[18px] shadow-[0px_4px_24px_rgba(0,0,0,0.1)] max-w-[400px] w-full p-6">
                      <div className="text-[18px] font-bold text-[#070f1b] mb-2">
                        Confirm Delete
                      </div>
                      <div className="text-[14px] text-[#888889] mb-6">
                        Are you sure you want to delete {userToDelete?.name}? This action cannot be undone.
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteConfirmOpen(false);
                            setUserToDelete(null);
                          }}
                          className="flex-1 h-[44px] rounded-[12px] border border-[#eff1f8] bg-white text-[14px] font-semibold text-[#070f1b] hover:bg-[#f8f8fa]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={onDeleteUser}
                          disabled={deleteLoading}
                          className="flex-1 h-[44px] rounded-[12px] bg-[#f04949] text-[14px] font-semibold text-white hover:bg-[#e03e3e] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleteLoading ? <Loader /> : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                </>,
                document.body
              )
            )}
          </div>
        )}
    </>
  );
};

export default Users;