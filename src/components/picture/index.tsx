import { useSessionStore } from "@/modules/services/store/session";
import ProfileEditSheet from "../profile/edit-sheet";
import { useLocation, useNavigate } from "react-router-dom";
interface IPictureProps {
  name?: string;
}
export const Picture: React.FC<IPictureProps> = ({ name }) => {
  const { pathname } = useLocation();
  const { profileSettingsOpen,  } = useSessionStore();
  const navigate = useNavigate();

  return (
    <div className="flex w-full items-center px-6 md:m-auto justify-between md:items-center sm:items-center xs:m-auto gap-2 sm:gap-3">
      <p className="text-xs sm:text-xs md:text-sm font-medium">
        Operador: 
        <span className="text-gray-600">{name}</span>
        </p>
      <ProfileEditSheet open={profileSettingsOpen} />
      {pathname !== "/" && (
        <button
          onClick={() => navigate("/auth/sign-in")}
          className=" lg:w-[70px]  hover:bg-red-800 transition-all p-2  bg-red-700 rounded-md text-white"
        >
          Sair
        </button>
      )}
    </div>
  );
};
