import React, { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Button from "@/components/Button";
import { IMAGES } from "@/contants/images";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { ICONS } from "@/contants/icons";
import { useAuth } from "@/contexts/AuthContext";
import { Loader } from "@/components";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { SaveDataInLocalStorage } from "@common/methods/local_storage";
import { local_storage } from "@common/config/general";
import toast from "react-hot-toast";

const Switch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ checked, onChange }) => {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
      className={[
        "relative w-[38px] h-[22px] rounded-full transition-all duration-200",
        checked
          ? "bg-[linear-gradient(122.412deg,#0882DF_5.82%,#00DAAE_109.66%)] border-0"
          : "bg-[#6B7280] border border-[#e5e7eb]",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-1/2 -translate-y-1/2 w-[16px] h-[16px] rounded-full bg-white transition-transform duration-200",
          checked
            ? "translate-x-[0px] shadow-[0px_2px_4px_rgba(0,0,0,0.1)]"
            : "translate-x-[-16px]",
        ].join(" ")}
      />
    </button>
  );
};

// Validation schemas
const profileSchema = yup.object().shape({
  name: yup.string().required("Full name is required"),
  phone: yup
    .string()
    .required("Phone number is required")
    .matches(/^[\d\s\-\+\(\)]+$/, "Please enter a valid phone number"),
  notifications_enabled: yup.boolean(),
});

const passwordSchema = yup.object().shape({
  oldPassword: yup.string().required("Current password is required"),
  newPassword: yup
    .string()
    .required("New password is required")
    .min(6, "Password must be at least 6 characters"),
  confirmPassword: yup
    .string()
    .required("Confirm password is required")
    .oneOf([yup.ref("newPassword")], "Passwords must match"),
});

interface ProfileFormData {
  name: string;
  phone: string;
  notifications_enabled: boolean;
}

interface PasswordFormData {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const ProfileSettings: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const [profileImage, setProfileImage] = useState<string>(IMAGES.Avatar1);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  const {
    handle_get_update_profile_req,
    handle_change_password_req,
    handle_get_presigned_url_req
  } = HandleApiRequest();

  // Profile form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    watch: watchProfile,
    formState: { errors: profileErrors },
    reset: resetProfileForm,
  } = useForm<ProfileFormData>({
    resolver: yupResolver(profileSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      phone: "",
      notifications_enabled: false,
    },
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm<PasswordFormData>({
    resolver: yupResolver(passwordSchema),
    mode: "onChange",
  });

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setProfileValue("name", user.name || "");
      setProfileValue("phone", user.phone || "");
      setProfileValue("notifications_enabled", user.notifications_enabled === "true");

      // Set profile image if available
      if (user.profile_picture) {
        setProfileImage(user.profile_picture);
      }
    }
  }, [user, setProfileValue]);

  const handleProfileUpdate = async (data: ProfileFormData) => {
    try {
      setLoading(true);
      let profilePayload: any = {
        name: data.name,
        phone: data.phone,
        notifications_enabled: data.notifications_enabled ? "true" : "false",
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
              profilePayload.profile_picture = newfileUrl;
              // Immediately update the user context with new profile image
              if (user) {
                await updateUser({ ...user, profile_picture: newfileUrl });
              }
            }
          }
        } catch (uploadError) {
          console.error("Image upload error:", uploadError);
          // Continue with profile update even if image upload fails
        }
      }

      const response = await handle_get_update_profile_req(profilePayload);
      if (response.success) {
        // Update user context
        await updateUser(response.body);

        // Update localStorage
        await SaveDataInLocalStorage({
          data: response.body,
          storage_key_name: local_storage.user_details_key,
        });

        toast.success(response.message || "Profile updated successfully!");
      } else {
        toast.error(response.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error("Error updating profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (data: PasswordFormData) => {
    try {
      setPassLoading(true);
      const response = await handle_change_password_req({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });

      if (response.success) {
        toast.success(response.message || "Password updated successfully!");
        setChangePwdOpen(false);
        resetPasswordForm();
      } else {
        toast.error(response.message || "Failed to update password");
      }
    } catch (error) {
      console.error("Password change error:", error);
      toast.error("Error updating password. Please try again.");
    } finally {
      setPassLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if the file is an image
    if (!file.type.match("image.*")) {
      toast.error("Please select an image file (JPEG, PNG, etc.)");
      return;
    }

    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    // Set the image
    setProfileImage(URL.createObjectURL(file));
    setProfileImageFile(file);
  };

  const watchNotifications = watchProfile("notifications_enabled");

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b]">
            Account Settings
          </div>
          <div className="text-[13px] sm:text-[14px] text-[#888889]">
            Manage your profile and notifications.
          </div>
        </div>

        <form onSubmit={handleProfileSubmit(handleProfileUpdate)}>
          <div className="bg-white border border-[#eff1f8] rounded-[16px] sm:rounded-[20px] shadow-[6px_6px_54px_rgba(0,0,0,0.06)] p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:gap-6">
              {/* Avatar */}
              <div className="relative w-[80px] h-[80px] sm:w-[104px] sm:h-[104px]">
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
                <label className="absolute bottom-[2px] right-[2px] w-[24px] h-[24px] sm:w-[28px] sm:h-[28px] rounded-full bg-[#0882df] border border-white flex items-center justify-center cursor-pointer">
                  <Icon
                    icon="solar:pen-2-bold"
                    className="text-white text-[14px] sm:text-[16px]"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </label>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1">
                  <Input
                    {...registerProfile("name")}
                    placeholder="Full Name"
                    startIcon={
                      <Icon
                        icon="solar:user-bold"
                        className="text-[#141316] text-[18px]"
                      />
                    }
                    className={profileErrors.name ? "border-red-500" : ""}
                  />
                  {profileErrors.name && (
                    <span className="text-red-500 text-sm">
                      {profileErrors.name.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <Input
                    value={user?.email || ""}
                    disabled
                    placeholder="Email"
                    startIcon={
                      <Icon
                        icon="solar:letter-bold"
                        className="text-[#141316] text-[18px]"
                      />
                    }
                    endIcon={
                      <span className="text-[#888889]">
                        <Icon
                          icon="solar:lock-keyhole-bold"
                          className="text-[18px]"
                        />
                      </span>
                    }
                    className="opacity-30"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <Input
                    {...registerProfile("phone")}
                    placeholder="Phone Number"
                    startIcon={
                      <img src={ICONS.phone} alt="Phone" className="w-5 h-5" />
                    }
                    className={profileErrors.phone ? "border-red-500" : ""}
                  />
                  {profileErrors.phone && (
                    <span className="text-red-500 text-sm">
                      {profileErrors.phone.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <Input
                    value={user?.role?.name || ""}
                    disabled
                    placeholder="Role"
                    startIcon={
                      <img src={ICONS.awardIcon} alt="Role" className="w-5 h-5" />
                    }
                  />
                </div>
              </div>

              {/* Notifications */}
              <div className="flex flex-col gap-2 sm:gap-3">
                <div className="text-[15px] sm:text-[16px] font-semibold text-[#141316]">
                  Notifications
                </div>

                <div className="bg-white border border-[#eee] rounded-[16px] sm:rounded-[20px] shadow-[6px_6px_54px_rgba(0,0,0,0.06)] p-3 sm:p-4 flex items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className="w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] rounded-[12px] sm:rounded-[16px] bg-[#d1ebff] flex items-center justify-center shrink-0">
                      <Icon
                        icon="solar:bell-bing-bold"
                        className="text-[#0882df] text-[18px] sm:text-[22px]"
                      />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="text-[14px] sm:text-[16px] font-medium text-[#141316] truncate">
                        Email Notifications
                      </div>
                      <div className="text-[12px] sm:text-[14px] text-[#7d7d7d] truncate">
                        Receive updates via email
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Switch
                      checked={watchNotifications || false}
                      onChange={(checked) => setProfileValue("notifications_enabled", checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setChangePwdOpen(true)}
                  className="text-left text-[15px] sm:text-[16px] font-medium text-[#0882df] leading-[20px] sm:leading-[24px]"
                >
                  Want to change your password?
                </button>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading}
                  className="w-full sm:w-[198px] rounded-[16px] h-[52px] sm:h-[56px] text-[14px] sm:text-[16px]"
                >
                  {loading ? (
                    <Loader color="#ffffff" size={20} speed={1} />
                  ) : (
                    "Save & Update"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Change Password Sheet */}
      <Sheet open={changePwdOpen} onOpenChange={setChangePwdOpen}>
        <SheetOverlay
          onClick={() => setChangePwdOpen(false)}
          className="bg-black/70"
        />
        <SheetContent side="right" className="p-0">
          <div className="h-full flex flex-col">
            <div className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 flex items-start justify-between gap-3 sm:gap-4">
              <div className="flex flex-col gap-1 sm:gap-2 flex-1 min-w-0">
                <div className="text-[15px] sm:text-[16px] font-semibold text-[#070f1b]">
                  Change Password
                </div>
                <div className="text-[11px] sm:text-[12px] text-[#888889] leading-relaxed">
                  Enter your current password and choose a strong new one to
                  protect your access.
                </div>
              </div>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setChangePwdOpen(false)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0 flex items-center justify-center"
              >
                <img
                  src={ICONS.close}
                  alt="Close"
                  className="w-5 h-5 sm:w-6 sm:h-6"
                />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit(handlePasswordChange)} className="flex flex-col h-full">
              <div className="px-4 sm:px-6 flex flex-col gap-3 sm:gap-4">
                <div className="flex flex-col gap-1">
                  <Input
                    {...registerPassword("oldPassword")}
                    type="password"
                    placeholder="Current Password"
                    startIcon={
                      <Icon
                        icon="solar:lock-password-bold"
                        className="text-[#141316] text-[18px]"
                      />
                    }
                    className={passwordErrors.oldPassword ? "border-red-500" : ""}
                  />
                  {passwordErrors.oldPassword && (
                    <span className="text-red-500 text-sm">
                      {passwordErrors.oldPassword.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <Input
                    {...registerPassword("newPassword")}
                    type="password"
                    placeholder="New Password"
                    startIcon={
                      <Icon
                        icon="solar:lock-password-bold"
                        className="text-[#141316] text-[18px]"
                      />
                    }
                    className={passwordErrors.newPassword ? "border-red-500" : ""}
                  />
                  {passwordErrors.newPassword && (
                    <span className="text-red-500 text-sm">
                      {passwordErrors.newPassword.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <Input
                    {...registerPassword("confirmPassword")}
                    type="password"
                    placeholder="Confirm New Password"
                    startIcon={
                      <Icon
                        icon="solar:lock-password-bold"
                        className="text-[#141316] text-[18px]"
                      />
                    }
                    className={passwordErrors.confirmPassword ? "border-red-500" : ""}
                  />
                  {passwordErrors.confirmPassword && (
                    <span className="text-red-500 text-sm">
                      {passwordErrors.confirmPassword.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-auto px-4 sm:px-6 pb-4 sm:pb-6 pt-3 sm:pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={passLoading}
                  className="w-full rounded-[16px] h-[52px] sm:h-[56px] text-[14px] sm:text-[16px]"
                >
                  {passLoading ? (
                    <Loader color="#ffffff" size={20} speed={1} />
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default ProfileSettings;