import React, {
  ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Sidebar from "./layout/Sidebar";
import Header from "./layout/Header";
import { useLocation } from "react-router-dom";

interface LayoutProps {
  children: ReactNode;
  title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);

  // Initialize sidebar as open on desktop, closed on mobile
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = (): void => {
      const width = window.innerWidth;
      if (width >= 768) {
        setSidebarOpen(true);
        document.body.classList.remove("overflow-hidden");
      } else {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = (): void => {
    setSidebarOpen((open) => !open);
  };

  const closeSidebar = (): void => {
    setSidebarOpen(false);
  };

  useEffect(() => {
    const width = window.innerWidth;
    const shouldLockScroll = width < 768 && sidebarOpen;
    document.body.classList.toggle("overflow-hidden", shouldLockScroll);
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [sidebarOpen]);

  // Scroll main content to top on route change
  useLayoutEffect(() => {
    const el =
      mainRef.current ??
      (document.getElementById("app-main-scroll") as HTMLElement | null);

    const scrollNow = () => {
      // 1) Reset the in-layout scroll container (desktop layout).
      if (el) {
        el.scrollTop = 0;
        el.scrollLeft = 0;
      }

      // 2) Also reset the document/window scroll (mobile layout can scroll the page).
      const scrollingEl = document.scrollingElement as HTMLElement | null;
      if (scrollingEl) {
        scrollingEl.scrollTop = 0;
        scrollingEl.scrollLeft = 0;
      }
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };

    // Run immediately + after next paint to avoid being overridden by layout/render.
    scrollNow();
    const raf = window.requestAnimationFrame(scrollNow);
    return () => window.cancelAnimationFrame(raf);
  }, [location.key]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eaf6ff] to-[#d7f0ff]">
      <Sidebar
        sidebarOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        closeSidebar={closeSidebar}
      />

      <div className="ml-0 md:ml-[240px] p-3 sm:p-4">
        <div className="bg-white rounded-2xl shadow-[0px_4px_24px_rgba(0,0,0,0.04)] overflow-hidden border border-[#eff1f8] flex flex-col min-w-0 min-h-[calc(100dvh-32px)] md:h-[calc(100vh-32px)]">
          <div className="sticky top-0 z-20 bg-white">
            <Header
              title={title}
              sidebarOpen={sidebarOpen}
              toggleSidebar={toggleSidebar}
            />
          </div>

          {/* Main Content */}
          <main
            id="app-main-scroll"
            ref={mainRef}
            className="px-4 py-4 sm:px-5 sm:py-5 md:px-6 md:py-5 overflow-y-auto flex-1 min-w-0"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
