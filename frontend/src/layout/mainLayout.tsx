import { AnimatePresence } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/navbar";
import { AnimatedBackground } from "@/components/design-system/AnimatedBackground";
import { PageTransition } from "@/components/design-system/PageTransition";

const MainLayout = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <div className="relative flex min-h-screen flex-col">
      {!isAdmin && <AnimatedBackground />}
      <Navbar />
      <main className="flex-1 pt-16">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname} className="min-h-[calc(100vh-4rem)]">
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default MainLayout;
