import { useState } from "react";
import { HelpCircle, Menu, X } from "lucide-react";
import { Link, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Picture } from "@/components/picture";
import { Toaster } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { userRoutes } from "@/modules/services/api/routes/user";
import { SideBar } from "@/components/sidebar";
import { Divider } from "@mui/material";

export const HomeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuthStore();
  const userId = user?.id_user ?? "";

  const getUserInfo = useQuery({
    queryKey: ["user"],
    queryFn: async () => await userRoutes.getUserById(userId),
    refetchInterval: 30,
  });

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar para telas grandes */}
      <Toaster position="top-right" richColors />
      <div className="hidden lg:block w-64 text-white">
        <SideBar />
      </div>

      <div
        className={`fixed inset-0 z-40 bg-[#00000091] bg-opacity-50 transition-opacity lg:hidden ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
      >
        <div
          className={`relative h-full w-64 text-white transform transition-transform ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="absolute top-4 left-11 lg:hidden text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>

          <div>
            <SideBar isMobile />
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <button
            className="lg:hidden cursor-pointer text-purple-700"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={28} />
          </button>
          <div className="flex items-center gap-3">
            <Picture name={getUserInfo.data?.name} />
            <Link to="/info">
              <HelpCircle className="cursor-pointer -mt-2 -ml-2 text-violet-700" />
            </Link>
          </div>
        </div>
        <Divider />
        <main className="p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
