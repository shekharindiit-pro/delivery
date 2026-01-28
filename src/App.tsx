import { useState, useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import "react-activity/dist/library.css";
import "./index.css";

import { Sentry } from "react-activity";
import AdminRoutes from "./routes/Routes";
import ScrollToTop from "./components/ScrollToTop";
import { AuthProvider } from "./contexts/AuthContext";
import { AppStoreProvider } from "@common/context/appStore";
import { AxiosStoreProvider } from "@common/context/axiosStore";
import { Toaster } from "react-hot-toast";
import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const base =
    import.meta.env.VITE_BASENAME || import.meta.env.REACT_APP_BASENAME || "/";

  return (
    <>
      {/* {loading ? (
        <div className="loaderdiv">
          <Sentry color="#2b5aac" size={40} speed={1} animating={true} />
        </div>
      ) : ( */}
      <ErrorBoundary>
        <Router basename={base}>
          <AuthProvider>
            <AppStoreProvider>
              <AxiosStoreProvider>
                <ScrollToTop />
                <AdminRoutes />
              </AxiosStoreProvider>
            </AppStoreProvider>
          </AuthProvider>
        </Router>
      </ErrorBoundary>
      {/* //  )} */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#4ade80',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#f87171',
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  );
}

export default App;
