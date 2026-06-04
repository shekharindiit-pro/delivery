import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form as FormikForm } from "formik";
import LoginHeader from "@/components/LoginHeader";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import {
  loginValidationSchema,
  LoginFormValues,
} from "@/utils/validationSchemas";
import { IMAGES } from "@/contants/images";
import { ICONS } from "@/contants/icons";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/roles";
import { getRoleDashboardPath } from "@/utils/routeHelpers";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Loader } from "@/components";
import toast from "react-hot-toast";


const initialValues: LoginFormValues = {
  email: "",
  password: "",
  rememberMe: false,
};

// Demo users for testing different roles
// In production, this would come from your API
const DEMO_USERS = [
  {
    id: "1",
    email: "admin@gmail.com",
    password: "admin123",
    name: "Admin User",
    role: UserRole.ADMIN,
  },
  {
    id: "2",
    email: "vpop@example.com",
    password: "vpopuser123",
    name: "VP Ops User",
    role: UserRole.VP_OPS,
  },
  {
    id: "3",
    email: "areamgr@example.com",
    password: "area1233",
    name: "Area Manager",
    role: UserRole.AREA_MANAGER,
    assignedRegions: ["North", "South"],
  },
  {
    id: "4",
    email: "sitemgr@example.com",
    password: "site1233",
    name: "Site Manager",
    role: UserRole.SITE_MANAGER,
    assignedSites: ["Raleigh", "Nashville"],
  },
  {
    id: "5",
    email: "delivery@example.com",
    password: "delivery123",
    name: "Site Delivery",
    role: UserRole.SITE_DELIVERY,
    assignedSites: ["Raleigh"],
  },
];

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, user, isLoading } = useAuth();
  const { handle_user_login_req } = HandleApiRequest();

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

  // If user is authenticated, don't render login form
  if (user) {
    return null;
  }

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);
      console.log("Submitted values:", values);

      const loginData = {
        email: values.email,
        password: values.password,
      };

      // Try API call first
      const req_res = await handle_user_login_req(loginData);
      console.log("API Response:", req_res);

      if (req_res.success) {
        console.log("Login successful:", req_res);
        const { user, token } = req_res.body;
        toast.success(req_res.message || "Login successful!");

        // Use the updated login method with token
        await login(user, token);

        navigate(getRoleDashboardPath(user.role.name), {
          replace: true,
        });

      } else {
        toast.error(req_res.message || "Login failed. Please check your credentials.");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }

  };

  return (
    <div
      className="min-h-screen  relative overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${IMAGES.LogoBg})` }}
    >
      <div className="flex flex-col lg:flex-row min-h-screen">
        <div className="flex-1 lg:w-1/2 flex items-center justify-center min-h-screen overflow-hidden relative z-10 px-4 sm:px-6">
          <div className="w-full max-w-[520px] mx-auto p-6 sm:p-10 bg-white rounded-[20px] shadow-[0px_4px_44px_rgba(0,17,31,0.16)] animate-[fadeInUp_0.6s_ease-out] lg:p-10">
            <div className="text-center mb-8">
              <LoginHeader title="Welcome Again!" />
              <p className="text-[#7D7D7D] text-[14px] mt-2 mb-0 font-normal leading-[22px]">
                Please enter your login details to access your account.
              </p>
            </div>
            <Formik
              initialValues={initialValues}
              validationSchema={loginValidationSchema}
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
                  <TextField
                    id="password"
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.password || ""}
                    touched={touched.password || false}
                    leftIconSrc={ICONS.lock}
                    passwordToggleIconSrc={ICONS.eye}
                    passwordToggleIconSrcOff={ICONS.eyeOff}
                  />
                  <div className="mb-8 flex justify-end items-center mt-6">
                    <Link
                      to="/forgot-password"
                      className="text-[14px] text-[#0F0F0F] underline font-normal transition-all hover:underline underline-offset-2"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader color="#ffffff" size={20} speed={1} />
                    ) : (
                      "Login"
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

export default Login;


