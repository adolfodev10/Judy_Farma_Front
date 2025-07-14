import { Register } from "./register";
import { MenuClient } from "@/components/shadcn/menu-client";

export const RegisterClients = () => {
  return (
    <>
      <MenuClient />
      <div className="p-5 mt-3 w-full max-w-4xl mx-auto rounded-md">
        <div className="p-4 rounded-md">
          <Register />
        </div>
      </div>
    </>
  );
};
