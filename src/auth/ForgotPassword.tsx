import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form as FormikForm } from "formik";
import { IMAGES } from "@/contants/images";
import LoginHeader from "@/components/LoginHeader";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import {
  forgotPasswordValidationSchema,
  ForgotPasswordFormValues,
} from "@/utils/validationSchemas";
import { ICONS } from "@/contants/icons";
import { Loader } from "@/components";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import toast from "react-hot-toast";
import { useAuth } from "@/contexts/AuthContext";
import { getRoleDashboardPath } from "@/utils/routeHelpers";

const initialValues: ForgotPasswordFormValues = {
  email: "",
};

const ForgotPassword: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { handle_user_forgot_password_req } = HandleApiRequest();
  const { user, isLoading } = useAuth();

  // If user is already logged in, redirect to dashboard
  React.useEffect(() => {
    if (!isLoading && user) {
      navigate(getRoleDashboardPath(user.role.name), { replace: true });
    }
  }, [user, isLoading, navigate]);

  // Show loading while checking authentication status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If user is authenticated, don't render forgot password form
  if (user) {
    return null;
  }

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);
      console.log("Forgot password request:", values);

      const req_res = await handle_user_forgot_password_req(values);
      console.log("API Response:", req_res);

      if (req_res.success) {
        toast.success(req_res.message || "Password reset link sent to your email!");
        // Optionally navigate to login or stay on page
        // navigate("/");
      } else {
        toast.error(req_res.message || "Failed to send reset link. Please try again.");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${IMAGES.LogoBg})` }}
    >
      <div className="flex flex-col lg:flex-row min-h-screen">
        <div className="flex-1 lg:w-1/2 flex items-center justify-center min-h-screen overflow-hidden relative z-10 px-4 sm:px-6">
          <div className="w-full max-w-[520px] mx-auto p-6 sm:p-10 bg-white rounded-[20px] shadow-[0px_4px_44px_rgba(0,17,31,0.16)] animate-[fadeInUp_0.6s_ease-out] lg:p-10">
            <div className="text-center mb-8">
              <LoginHeader title="Forgot Your Account Password?" />
              <p className="text-[#7D7D7D] text-[14px] mt-4 mb-0 font-normal leading-[22px]">
                Enter the email you used to create your account so we can send
                you a link to reset your password.
              </p>
            </div>

            <Formik
              initialValues={initialValues}
              validationSchema={forgotPasswordValidationSchema}
              onSubmit={handleSubmit}
            >
              {({ values, errors, touched, handleChange, handleBlur }) => (
                <FormikForm className="mt-8">
                  <TextField
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter Email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.email || ""}
                    touched={touched.email || false}
                    leftIconSrc={ICONS.email}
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
                      "Submit"
                    )}
                  </Button>
                </FormikForm>
              )}
            </Formik>

            <div className="text-center mt-6">
              <span className="text-[#888889] text-[14px]">
                Remember your password?{" "}
              </span>
              <Link
                to="/"
                className="text-[14px] text-[#0882df] underline font-normal transition-all hover:underline underline-offset-2"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
