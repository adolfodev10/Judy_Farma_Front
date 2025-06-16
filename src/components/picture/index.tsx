import { useSessionStore } from "@/modules/services/store/session";
import ProfileEditSheet from "../profile/edit-sheet";
import { useAuthStore } from "@/modules/services/store/auth-store";
import Cookies from "js-cookie";
import { useQuery } from "@tanstack/react-query";
import { userRoutes } from "@/modules/services/api/routes/user";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/ui/avatar";
interface IPictureProps {
  name?: string;
}
export const Picture: React.FC<IPictureProps> = ({ name }) => {
  const { profileSettingsOpen, setProfileSettingsOpen } = useSessionStore();

  const user = useAuthStore();

  const userId = user?.user?.id_user ?? "";
  const userRole = Cookies.get("judy-role");

  const { data: getUserInfo } = useQuery({
    queryKey: ["user", userId],
    queryFn: async () => await userRoutes.getUserById(userId),
    enabled: !!userId,
  });

  if (!userRole) {
    return (
      <ul className="flex md:gap-8 justify-between">
        {[...Array(1)].map((_, index) => (
          <li key={index} className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full animate-pulse" />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <div className="flex xs:m-auto w-full items-center px-6 md:m-auto justify-between md:items-center sm:items-center xs:m-auto gap-2 sm:gap-3">
        <p className="text-xs sm:text-xs md:text-sm font-medium">
          <span className="text-sm sm:text-xs font-medium text-gray-600">
            {name}
          </span>
        </p>
        <div
          className="w-[35px] h-[35px] sm:w-[30px] sm:h-[30px] cursor-pointer rounded-full justify-center"
          onClick={() => setProfileSettingsOpen(true)}
        >
          <Avatar className="object-cover sm:w-[30px] sm:h-[30px] h-[35px] bg-black w-[35px] rounded-full">
            <AvatarImage
              src={getUserInfo?.avatar ? getUserInfo.avatar : ""}
              alt={`Foto de ${getUserInfo?.name}`}
            />
            <AvatarFallback>
              {getUserInfo?.name &&
                getUserInfo.name
                  .split(" ")
                  .map((name) => name[0])
                  .join("")}
            </AvatarFallback>
          </Avatar>
        </div>
        <ProfileEditSheet open={profileSettingsOpen} />
      </div>
    </>
  );
};
