import { Picture } from "@/components/picture";
import { userRoutes } from "@/modules/services/api/routes/user";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { Divider } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { Toaster } from "sonner";

export const Layout = () => {
  const { user } = useAuthStore();
  const userId = user?.id_user ?? "";

  const getUserInfo = useQuery({
    queryKey: ["user"],
    queryFn: async () => await userRoutes.getUserById(userId),
    refetchInterval: 30000
  });

  return (
    <>
    <div className="flex flex-col m-auto justify-center h-full">
      <Toaster position="top-center" richColors />
      <div className="flex flex-col m-auto justify-center w-full py-3">
        <Picture name={getUserInfo.data?.name} />
        <Divider className="relative top-3" />
      </div>
    </div>
        <Outlet />
    </>
  );
};
