import { AuthRoutes } from "./groups/AuthRouter";
import { HomesRoutes } from "./home";

export const WrapperRouter = () => {
  return [AuthRoutes, HomesRoutes];
};
