import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Formik, Form as FormikForm } from "formik";
import { IMAGES } from "@/contants/images";
import LoginHeader from "@/components/LoginHeader";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import {
  resetPasswordValidationSchema,
  ResetPasswordFormValues,
} from "@/utils/validationSchemas";
import { ICONS } from "@/contants/icons";
import { Loader } from "@/components";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import toast from "react-hot-toast";
import { useAuth } from "@/contexts/AuthContext";
import { getRoleDashboardPath } from "@/utils/routeHelpers";

const initialValues: ResetPasswordFormValues = {
  newpassword: "",
  confirmpassword: "",
};

const ResetPassword: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { handle_reset_pass_req } = HandleApiRequest();

  // If user is already logged in, redirect to dashboard
  useEffect(() => {
    if (!authLoading && user) {
      navigate(getRoleDashboardPath(user.role.name), { replace: true });
      return;
    }
  }, [user, authLoading, navigate]);

  // Extract token from URL
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const tokenFromUrl = queryParams.get("token");

    if (!tokenFromUrl) {
      toast.error("Invalid password reset link");
      navigate("/");
      return;
    }

    setToken(tokenFromUrl);
  }, [location.search, navigate]);

  // Show loading while checking authentication status
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If user is authenticated, don't render reset password form
  if (user) {
    return null;
  }

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);
      console.log("Reset password request:", values);

      const resetData = {
        token: token,
        password: values.newpassword,
      };

      const req_res = await handle_reset_pass_req(resetData);
      console.log("API Response:", req_res);

      if (req_res.success) {
        setSuccess(true);
        toast.success(req_res.message || "Password reset successfully!");
      } else {
        toast.error(req_res.message || "Failed to reset password. Please try again.");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div
        className="min-h-screen relative overflow-hidden bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${IMAGES.LogoBg})` }}
      >
        <div className="flex flex-col lg:flex-row min-h-screen">
          <div className="flex-1 lg:w-1/2 flex items-center justify-center min-h-screen overflow-hidden relative z-10 px-4 sm:px-6">
            <div className="w-full max-w-[520px] mx-auto p-6 sm:p-7 bg-white rounded-[20px] shadow-[0px_4px_44px_rgba(0,17,31,0.16)] animate-[fadeInUp_0.6s_ease-out] lg:p-9">
              <div className="text-center mb-8">
                <LoginHeader title="Password Reset Successfully!" />
                <p className="text-[#7D7D7D] text-[14px] mt-4 mb-0 font-normal leading-[22px]">
                  Your password has been updated successfully. You can now
                  login with your new password.
                </p>
              </div>

              <Button
                onClick={() => navigate("/")}
                variant="primary"
                size="lg"
                fullWidth
              >
                Back to Login
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${IMAGES.LogoBg})` }}
    >
      <div className="flex flex-col lg:flex-row min-h-screen">
        <div className="flex-1 lg:w-1/2 flex items-center justify-center min-h-screen overflow-hidden relative z-10 px-4 sm:px-6">
          <div className="w-full max-w-[520px] mx-auto p-6 sm:p-7 bg-white rounded-[20px] shadow-[0px_4px_44px_rgba(0,17,31,0.16)] animate-[fadeInUp_0.6s_ease-out] lg:p-9">
            <div className="text-center mb-8">
              <LoginHeader title="Set Your New Password!" />
              <p className="text-[#7D7D7D] text-[14px] mt-4 mb-0 font-normal leading-[22px]">
                Generate a strong and unique password for your account to
                enhance security measures and protect from unauthorized access.
              </p>
            </div>

            <Formik
              initialValues={initialValues}
              validationSchema={resetPasswordValidationSchema}
              onSubmit={handleSubmit}
            >
              {({ values, errors, touched, handleChange, handleBlur }) => (
                <FormikForm className="mt-8">
                  <TextField
                    id="newpassword"
                    type="password"
                    name="newpassword"
                    placeholder="New Password"
                    value={values.newpassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.newpassword || ""}
                    touched={touched.newpassword || false}
                    leftIconSrc={ICONS.lock}
                    passwordToggleIconSrc={ICONS.eye}
                    passwordToggleIconSrcOff={ICONS.eyeOff}
                  />
                  <TextField
                    id="confirmpassword"
                    type="password"
                    name="confirmpassword"
                    placeholder="Confirm Password"
                    value={values.confirmpassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.confirmpassword || ""}
                    touched={touched.confirmpassword || false}
                    leftIconSrc={ICONS.lock}
                    passwordToggleIconSrc={ICONS.eye}
                    passwordToggleIconSrcOff={ICONS.eyeOff}
                  />

                  <Button
                    type="submit"
                    className="mt-4"
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader color="#ffffff" size={20} speed={1} />
                    ) : (
                      "Reset Password"
                    )}
                  </Button>
                </FormikForm>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
