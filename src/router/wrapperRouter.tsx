import { AuthRoutes } from "./auth/authRoutes";
import { HomesRoutes } from "./home";

export const WrapperRouter = () => {
  return [AuthRoutes, HomesRoutes];
};
