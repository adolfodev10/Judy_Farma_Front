import { useAuthStore } from "@/modules/services/store/auth-store";
import { useLocation, useNavigate } from "react-router-dom";
import { element } from "./element";
import { LogOut } from "lucide-react";

interface ElementSideBarProps {
  isHovered: boolean;
}

export const ElementSideBar: React.FC<ElementSideBarProps> = ({
  isHovered,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  return (
    <div className="flex flex-col gap-32 w-full max-h-max justify-between">
      <div className="flex flex-col gap-3 w-full text-white font-normal mt-16">
        {element.map((e) => {
          const isActive = location.pathname === e.path;

          return (
            <div
              key={e.name}
              onClick={() => typeof e.path === "string" && navigate(e.path)}
              className={`${
                isActive ? "bg-black" : "bg-transparent"
              } rounded-lg p-2 hover:bg-[#e5e9ec17] font-extralight flex  ${
                isHovered ? "gap-5" : "justify-center"
              } w-full text-[16px] cursor-pointer`}
            >
              <span className="flex-shrink-0">{e.icon}</span>
              {isHovered && <span className="flex truncate">{e.name}</span>}
            </div>
          );
        })}

        <div
          onClick={handleLogout}
          className={`flex-shrink-0 gap-5 rounded-lg p-2 hover:bg-[#02010117] font-extralight flex ${
            isHovered ? "bg-[#cbd5e100] gap-5" : "bg-transparent justify-center"
          } w-full text-[16px] cursor-pointer`}
        >
          <span className="flex gap-6">
            <LogOut className="stroke-1.5 stroke-current text-white" />
            {isHovered && <span className="flex truncate">Sair</span>}
          </span>
        </div>
      </div>
    </div>
  );
};
