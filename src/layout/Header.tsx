import React from "react";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { getSocket } from "@common/socket";

interface HeaderProps {
  title: string;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  routeLabel?: string;
  driverId?: string | null;
  path?: string | null;
  createdAt?: string;
  unread: boolean;
}

// Human-friendly "x mins ago" from an ISO timestamp.
const timeAgo = (iso?: string): string => {
  if (!iso) return "";
  const ms = Date.now() - new Date(iso).getTime();
  if (isNaN(ms)) return "";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

// Timezones the website supports (DST-aware America/* zones, mapped on the backend).
// Changing this drives ALL date filtering + time display for the logged-in user.
const TIMEZONES = ["EST", "CST", "MST", "PST", "AKST", "HST", "AST"];

// Route-details deep link per role (matches Routes.tsx).
const routeDetailsPath = (
  roleName?: string,
  driverId?: string | null
): string | null => {
  if (!driverId) return null;
  if (roleName === "Admin") return `/admin/routes/details/${driverId}`;
  if (roleName === "VP of Operations")
    return `/vpops-admin/routes/details/${driverId}`;
  // Area Manager + Site Manager share the unprefixed route.
  return `/routes/details/${driverId}`;
};

const Header: React.FC<HeaderProps> = ({ title, toggleSidebar }) => {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();

  // Selected timezone (the user's own, persisted on users.timezone). Defaults to EST.
  const [tz, setTz] = React.useState<string>((user as any)?.timezone || "EST");
  const [savingTz, setSavingTz] = React.useState(false);

  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    []
  );
  const [unreadCount, setUnreadCount] = React.useState(0);

  // HandleApiRequest() returns fresh fns each render; keep them in a ref so the polling
  // effect can stay stable (empty deps) without re-subscribing every render.
  const api = HandleApiRequest();
  const apiRef = React.useRef(api);
  apiRef.current = api;

  const fetchNotifications = React.useCallback(async () => {
    try {
      const res = await apiRef.current.handle_get_notifications_req({});
      if (res?.success) {
        setNotifications(res.body?.notifications || []);
        setUnreadCount(res.body?.unreadCount || 0);
      }
    } catch {
      // silent — the bell just shows whatever we last had
    }
  }, []);

  // Initial load once (for history + badge). No polling — updates arrive over the socket.
  React.useEffect(() => {
    if (!user) return;
    fetchNotifications();
  }, [user, fetchNotifications]);

  // One refresh when the user opens the panel (catches anything missed while the socket
  // was disconnected). This is user-initiated, not periodic polling.
  React.useEffect(() => {
    if (open) fetchNotifications();
  }, [open, fetchNotifications]);

  // Real-time: subscribe to pushed notifications instead of polling the server.
  // Use the AuthContext token (raw JWT) — NOT localStorage, which stores it JSON-quoted.
  React.useEffect(() => {
    if (!user || !token) return;
    const socket = getSocket(token);

    const onNew = (n: NotificationItem) => {
      setNotifications((prev) => {
        if (prev.some((x) => x._id === n._id)) return prev; // de-dupe
        return [{ ...n, unread: true }, ...prev];
      });
      setUnreadCount((c) => c + 1);
    };

    socket.on("notification:new", onNew);
    return () => {
      socket.off("notification:new", onNew);
    };
  }, [user, token]);

  const handleNotificationClick = async (n: NotificationItem) => {
    setOpen(false);
    if (n.unread) {
      setNotifications((prev) =>
        prev.map((x) => (x._id === n._id ? { ...x, unread: false } : x))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await apiRef.current.handle_mark_notification_read_req({ id: n._id });
      } catch {
        // ignore — optimistic update already applied
      }
    }
    const path = n.path || routeDetailsPath(user?.role?.name, n.driverId);
    if (path) navigate(path);
  };

  const handleMarkAllRead = async () => {
    if (!unreadCount) return;
    setNotifications((prev) => prev.map((x) => ({ ...x, unread: false })));
    setUnreadCount(0);
    try {
      await apiRef.current.handle_mark_all_notifications_read_req({});
    } catch {
      // ignore — optimistic update already applied
    }
  };

  // Keep the dropdown in sync if the user record changes (e.g. after login).
  React.useEffect(() => {
    if ((user as any)?.timezone) setTz((user as any).timezone);
  }, [user]);

  // Persist the chosen tz on the user, then reload so every page refetches with the new
  // timezone (the backend now filters/displays by users.timezone for this user).
  const handleTzChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const next = e.target.value;
    if (next === tz || savingTz) return;
    const prev = tz;
    setTz(next);
    setSavingTz(true);
    try {
      await apiRef.current.handle_get_update_profile_req({ timezone: next });
      await updateUser({ timezone: next } as any);
      window.location.reload();
    } catch {
      setTz(prev);
      setSavingTz(false);
    }
  };

  return (
    <header className="bg-white border-b border-[#eff1f8] px-4 sm:px-6 py-[17px]">
      <div className="flex items-center justify-between gap-3 sm:gap-4 min-w-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          {/* Hamburger menu button - only on mobile */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="md:hidden min-w-10 h-10 rounded-lg border border-[#eff1f8] bg-white hover:bg-[#f8f8fa] flex items-center justify-center transition-colors"
            aria-label="Toggle sidebar"
          >
            <Icon
              icon="solar:hamburger-menu-broken"
              className="text-[#070f1b] text-[20px]"
            />
          </button>

          <div className="text-[16px] sm:text-[22px] font-bold leading-[normal] text-[#070f1b] min-w-0">
            <div className="leading-[normal] min-w-0 truncate">
              <Breadcrumbs title={title} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* Timezone selector — drives date filtering + time display for this user */}
          <select
            value={tz}
            onChange={handleTzChange}
            disabled={savingTz}
            aria-label="Select timezone"
            title="Timezone — changes how routes, alerts and times are shown"
            className="h-10 rounded-lg border border-[#eff1f8] bg-white px-2 sm:px-3 text-[12px] sm:text-[13px] font-medium text-[#070f1b] cursor-pointer hover:bg-[#f8f8fa] focus:outline-none focus:ring-2 focus:ring-[#0882df]/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {TIMEZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative cursor-pointer border-0 bg-transparent p-0"
            aria-label="Open notifications"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#f8f8fa] flex items-center justify-center">
              <img
                src={ICONS.bell}
                alt="Bell"
                className="w-5 h-5 sm:w-6 sm:h-6"
              />
            </div>
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#f04949] border-2 border-white flex items-center justify-center">
                <span className="text-[10px] font-bold text-white leading-none">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              </div>
            )}
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <img
              alt="User Avatar"
              src={user?.profile_picture || user?.profile_image || IMAGES.Avatar1}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
            />
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-[14px] text-[#070f1b] leading-[18px]">
                {user?.name || "Guest"}
              </span>
              <span className="text-[11px] text-[#888889] leading-[18px]">
                {user?.role?.name || ""}
              </span>
              <span
                className="text-[11px] cursor-pointer text-[#0882df] underline leading-[18px]"
                onClick={() => navigate("/profile-settings")}
              >
                View Profile
              </span>
            </div>
          </div>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetOverlay onClick={() => setOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="border-b border-[#eff1f8] px-4 py-4 flex items-center justify-between">
              <div className="flex flex-col">
                <div className="text-[20px] font-bold text-[#070f1b] leading-[30px]">
                  Notifications
                </div>
                <div className="text-[12px] text-[#888889] leading-[18px]">
                  {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-[12px] text-[#0882df] underline whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center hover:bg-[#f8f8fa] transition-colors"
                  aria-label="Close"
                >
                  <img src={ICONS.close} alt="Close" className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
              {notifications.filter((n) => n.unread).length === 0 ? (
                <div className="text-center text-[13px] text-[#888889] mt-10">
                  No unread notifications.
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {notifications
                    .filter((n) => n.unread)
                    .map((n) => (
                      <button
                        type="button"
                        key={n._id}
                        onClick={() => handleNotificationClick(n)}
                        className="text-left border border-[#eff1f8] rounded-[14px] p-4 transition-colors hover:bg-[#f8f8fa] bg-[#f8f8fa]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                              {n.title}
                            </div>
                            <div className="text-[12px] text-[#888889] leading-[18px] mt-1">
                              {n.message}
                            </div>
                            <div className="text-[11px] text-[#888889] leading-[16.5px] mt-1">
                              {timeAgo(n.createdAt)}
                            </div>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-[#0882df] mt-1 shrink-0" />
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default Header;
