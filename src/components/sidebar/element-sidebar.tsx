import { useAuthStore } from "@/modules/services/store/auth-store";
import { useLocation, useNavigate } from "react-router-dom";
import { element, elementAdmin } from "./element";
import { LogOut } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { funcaoRoutes } from "@/api/routes/funcao";

interface ElementSideBarProps {
  isHovered: boolean;
}

export const ElementSideBar: React.FC<ElementSideBarProps> = ({
  isHovered,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const { data: funcoes } = useQuery({
    queryKey: ["funcoes"],
    queryFn: () => funcaoRoutes.getAll(),
  });

  const funcaoDoUsuario =
    funcoes && Array.isArray(funcoes)
      ? funcoes.find((funcao) => funcao.id_funcao === user?.id_funcao)
      : funcoes && funcoes.id_funcao === user?.id_funcao
      ? funcoes
      : undefined;
      
  const role = funcaoDoUsuario?.name_funcao?.toUpperCase();
  const menu = role === "ADMINISTRADOR" ? elementAdmin : element;

  const handleLogout = () => {
    logout();
    navigate("/auth/sign-in");
  };

  return (
    <div className="flex flex-col -mt-6 gap-32 w-full max-h-max justify-between">
      <div className="flex flex-col gap-3 w-full text-white font-normal">
        {menu.map((e) => {
          const isActive = location.pathname === e.path;

          return (
            <div
              key={e.name}
              onClick={() => typeof e.path === "string" && navigate(e.path)}
              className={`${
                isActive ? "bg-teal-500" : "bg-transparent"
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
