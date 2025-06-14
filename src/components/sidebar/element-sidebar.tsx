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
    <div>
      <div>
        {element.map((e) => {
          const isActive = location.pathname === e.path;

          return (
            <div
              key={e.name}
              onClick={() => typeof e.path === "string" && navigate(e.path)}
              className=""
            >
              <span>{e.icon}</span>
              {isHovered && <span>{e.name}</span>}
            </div>
          );
        })}

        <div onClick={handleLogout} className="">
          <span>
            <LogOut />
            {isHovered && <span className="flex truncate">Sair</span>}
          </span>
        </div>
      </div>
    </div>
  );
};
