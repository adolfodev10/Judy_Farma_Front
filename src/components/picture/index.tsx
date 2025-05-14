import Cookies from "js-cookie";
import { useQuery } from "@tanstack/react-query";
import { userRoutes } from "@/modules/services/api/routes/user";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/ui/avatar";
import { useSessionStore } from "@/modules/services/store/session";
import ProfileEditSheet from "../profile/edit-sheet";

interface IPictureProps {
  name?: string;
}

export const Picture: React.FC<IPictureProps> = ({ name }) => {
  const { profileSettingsOpen, setProfileSettingsOpen } = useSessionStore();
  const user = Cookies.get("authJudy-user")
    ? JSON.parse(Cookies.get("authJudy-user") as string)
    : null;

  const userId = user?.id_user ?? "";

  const getUserInfo = useQuery({
    queryKey: ["user"],
    queryFn: async () => await userRoutes.getUserById(userId),
  });

  return (
    <div className="flex items-center md:m-auto md:items-center m-auto sm:items-center xs:m-auto  gap-2 sm:gap-3 justify-end">
      <p className="text-xs sm:text-xs md:text-sm font-medium">{name}</p>
      <div
        className="flex items-center w-[35px] h-[35px] sm:w-[30px] sm:h-[30px] cursor-pointer  rounded-full justify-center m-auto"
        onClick={() => setProfileSettingsOpen(true)}
      >
        <Avatar className="object-cover sm:w-[30px] sm:h-[30px] h-[35px] bg-black w-[30px] rounded-full">
          <AvatarImage
            src={getUserInfo.data?.avatar ? getUserInfo.data.avatar : ""}
            alt={`Foto de ${getUserInfo.data?.name}`}
          />
          <AvatarFallback>
            {getUserInfo.data?.name &&
              getUserInfo.data?.name
                .split(" ")
                .map((name) => name[0])
                .join("")}
          </AvatarFallback>
        </Avatar>
      </div>
      <ProfileEditSheet open={profileSettingsOpen} />
    </div>
  );
};
