import { Outlet } from "react-router-dom";
import { Toaster } from "sonner";

export const AuthLayout = () => {
  return (
    <div className="w-full flex m-auto justify-around">
      <Toaster position="top-left" richColors />
      <Outlet />
    </div>
  );
};
