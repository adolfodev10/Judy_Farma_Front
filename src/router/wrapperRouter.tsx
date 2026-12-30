import { AuthRoutes } from "./auth/authRoutes";
import { DashRoutes } from "./dash";
import { HomesRoutes } from "./home";
import { RootRoute } from "./rootRoutes";

export const WrapperRouter = () => {
  return [RootRoute, AuthRoutes, DashRoutes, HomesRoutes];
};
