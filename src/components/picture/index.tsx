import { MessageSquareText } from "lucide-react";
import { Link } from "react-router-dom";
import Cookies from "js-cookie";
import { useQuery } from "@tanstack/react-query";
import { userRoutes } from "@/modules/services/api/routes/user";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/ui/avatar";

interface IPictureProps {
  name?: string;
}

export const Picture: React.FC<IPictureProps> = ({ name }) => {

  const user = Cookies.get("authKwenda-admin")
    ? JSON.parse(Cookies.get("authKwenda-admin") as string)
    : null;

  const userId = user?.id_user ?? "";

  const getUserInfo = useQuery({
    queryKey: ["user"],
    queryFn: async () => await userRoutes.getUserById(userId),
  });

  return (
    <div className="flex sm:items-center xs:m-auto items-center gap-2 sm:gap-3 flex-wrap justify-end mb-2">
      <p className="text-sm sm:text-xs font-medium">{name}</p>
      <div
        className="w-[35px] h-[35px] sm:w-[30px] sm:h-[30px] cursor-pointer  rounded-full justify-center"
        // onClick={() => setProfileSettingsOpen(true)}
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
      <Link to={"/home/message"}>
        <MessageSquareText className="text-violet-600" />
      </Link>
      {/* <ProfileEditSheet open={profileSettingsOpen} /> */}
    </div>
  );
};
