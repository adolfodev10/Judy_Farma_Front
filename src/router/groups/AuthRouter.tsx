import { IRouteProps } from "../../utils/types/router";
import { AuthLayout } from "../../components/layout/AuthLayout";
import SignIn from "@/app/auth/sign-in";

export const AuthRouter: IRouteProps = {
  path: "/auth",
  element: AuthLayout,
  visibility: "auth",
  children: [
    {
      path: "/auth/sign-in",
      element: SignIn,
      visibility: "auth",
    },
    {
      path: "/logout",
      element: SignIn,
      visibility: "public",
    },
  ],
};
