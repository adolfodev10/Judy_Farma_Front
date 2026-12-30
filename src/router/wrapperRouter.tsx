import { AuthRoutes } from "./auth/authRoutes";
import { HomesRoutes } from "./auth/homeRoutes";
import { DashRoutes } from "./dash";
import { RootRoute } from "./rootRoutes";

export const WrapperRouter = () => {
  return [RootRoute, AuthRoutes, DashRoutes, HomesRoutes];
};
