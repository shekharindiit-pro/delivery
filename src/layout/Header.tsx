import React from "react";
import { Icon } from "@iconify/react";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole, getUserRoleFromName } from "@/types/roles";

interface HeaderProps {
  title: string;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, toggleSidebar }) => {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  // Role-based notifications
  const notifications = React.useMemo(() => {
    if (user && getUserRoleFromName(user.role.name) === UserRole.VP_OPS) {
      // VP Ops specific notifications based on Figma design
      // Figma shows 3 notifications with blue dots (unread indicators)
      return [
        {
          title: "Philadelphia At-Risk Route",
          description:
            "Route RT-2401 is 12 orders behind schedule. Driver: Michelle Martinez. Immediate attention required.",
          time: "12 mins ago",
          unread: true, // Has blue dot in Figma - urgent notification
          subtle: true, // Light gray background for urgent notification
        },
        {
          title: "Route RT-102 Delayed",
          description: "Driver Lucia Romero is 45 minutes behind schedule",
          time: "5 mins ago",
          unread: true, // Has blue dot in Figma
          subtle: false,
        },
        {
          title: "Route Completed",
          description: "Timothy Smith completed RT-104 ahead of schedule",
          time: "18 mins ago",
          unread: true, // Has blue dot in Figma
          subtle: false,
        },
        {
          title: "RT-2398 Route Delay",
          description:
            "Route RT-2398 delayed by 45 minutes. 8 orders pending. Driver: James Taylor en route.",
          time: "1 Day ago",
          unread: false, // No blue dot in Figma
          subtle: false,
        },
        {
          title: "RT-2420 Performance Alert",
          description:
            "Excellent performance! Route RT-2420 completed 2 hours ahead of schedule with 100% OTP",
          time: "2 Days ago",
          unread: false, // No blue dot in Figma
          subtle: false,
        },
      ] as const;
    }

    if (user && getUserRoleFromName(user.role.name) === UserRole.AREA_MANAGER) {
      // Area Manager notifications (matches Figma node 912:70316)
      return [
        {
          title: "Philadelphia At-Risk Route",
          description:
            "Route RT-2401 is 12 orders behind schedule. Driver: Michelle Martinez. Immediate attention required.",
          time: "12 mins ago",
          unread: true, // 1 unread in Figma
          subtle: true, // Light gray card background for the top urgent item
        },
        {
          title: "RT-2405 Missing Events",
          description:
            "7 orders without delivery events for over 2 hours. Driver: Sarah Johnson needs to update system.",
          time: "2 hours ago",
          unread: false,
          subtle: false,
        },
        {
          title: "RT-2398 Route Delay",
          description:
            "Route RT-2398 delayed by 45 minutes. 8 orders pending. Driver: James Taylor en route.",
          time: "1 Day ago",
          unread: false,
          subtle: false,
        },
        {
          title: "RT-2420 Performance Alert",
          description:
            "Excellent performance! Route RT-2420 completed 2 hours ahead of schedule with 100% OTP",
          time: "2 Days ago",
          unread: false,
          subtle: false,
        },
      ] as const;
    }

    if (user && getUserRoleFromName(user.role.name) === UserRole.SITE_MANAGER) {
      // Site Manager notifications (matches Figma node 610:2657)
      return [
        {
          title: "Route RT-102 Status Changed to Delayed",
          description:
            "Driver Lucia Romero is experiencing delays. Current delivery rate: 22 packages/hour.",
          time: "12 mins ago",
          unread: true, // 1 unread in Figma
          subtle: true,
        },
        {
          title: "Route Delayed",
          description: "Route RT-102 has exceeded the delivery time threshold.",
          time: "2 hours ago",
          unread: false,
          subtle: false,
        },
        {
          title: "Route Completed",
          description:
            "Route RT-104 has completed all deliveries successfully.",
          time: "2 hours ago",
          unread: false,
          subtle: false,
        },
      ] as const;
    }

    if (user && getUserRoleFromName(user.role.name) === UserRole.SITE_DELIVERY) {
      // Site Delivery notifications (matches Figma node 798:8205)
      return [
        {
          title: "Route RT-2403 Behind Schedule",
          description:
            "Route is 10 orders behind schedule. Immediate action required.",
          time: "12 mins ago",
          unread: true, // 1 unread in Figma
          subtle: true, // light gray background on the first item
        },
        {
          title: "Route RT-2405 Delayed",
          description:
            "Route delayed by 45+ minutes. Monitor progress closely.",
          time: "2 hours ago",
          unread: false,
          subtle: false,
        },
      ] as const;
    }

    // Default notifications for other roles
    return [
      {
        title: "Route RT-102 Delayed",
        description: "Driver Lucia Romero is 45 minutes behind schedule",
        time: "5 mins ago",
        unread: true,
        subtle: true,
      },
      {
        title: "Route Completed",
        description: "Timothy Smith completed RT-104 ahead of schedule",
        time: "18 mins ago",
        unread: true,
        subtle: false,
      },
      {
        title: "Inventory Low Stock",
        description: "Bubble Wrap Rolls are below minimum stock level",
        time: "1 hour ago",
        unread: true,
        subtle: false,
      },
      {
        title: "Report Generated",
        description: "Weekly Performance Report is ready for download",
        time: "2 hours ago",
        unread: true,
        subtle: false,
      },
    ] as const;
  }, [user?.role]);

  const unreadCount = notifications.filter((n) => n.unread).length;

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
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#f04949] border-2 border-white flex items-center justify-center">
                <span className="text-[10px] font-bold text-white leading-none">
                  {unreadCount}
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
                  {unreadCount} unread notifications
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-10 h-10 rounded-[10px] flex items-center justify-center hover:bg-[#f8f8fa] transition-colors"
                aria-label="Close"
              >
                <img src={ICONS.close} alt="Close" className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
              <div className="flex flex-col gap-2">
                {notifications.map((n, idx) => (
                  <div
                    key={`${n.title}-${idx}`}
                    className={[
                      "border border-[#eff1f8] rounded-[14px] p-4",
                      n.subtle ? "bg-[#f8f8fa]" : "bg-white",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                          {n.title}
                        </div>
                        <div className="text-[12px] text-[#888889] leading-[18px] mt-1">
                          {n.description}
                        </div>
                        <div className="text-[11px] text-[#888889] leading-[16.5px] mt-1">
                          {n.time}
                        </div>
                      </div>
                      {n.unread && (
                        <div className="w-2 h-2 rounded-full bg-[#0882df] mt-1 shrink-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default Header;
