import { IRouteProps } from "../../utils/types/router";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { Politic } from "../../pages/Auth/politic";
import { Profile } from "../../pages/Auth/profile";
import { RegisterClients } from "@/app/pages/registerClient";
import { StockPage } from "@/pages/Auth/stock";
// import { ProductRegisterPage } from "@/app/pages/registerProduct";
import List from "@/pages/Auth/list";
import SignUp from "@/app/auth/sign-up";
import SignIn from "@/app/auth/sign-in";

export const AuthRoutes: IRouteProps = {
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
      path: "/auth/sign-up",
      element: SignUp,
      visibility: "auth",
    },
    {
      path: "/auth/politic",
      element: Politic,
      visibility: "auth",
    },
    {
      path: "/auth/profile",
      element: Profile,
      visibility: "auth",
    },
    {
      path: "/auth/registerClient",
      element: RegisterClients,
      visibility: "auth",
    },
    {
      path: "/auth/stock",
      element: StockPage,
      visibility: "auth",
    },
    // {
    //   path: "/auth/registerProduct",
    //   element: ProductRegisterPage,
    //   visibility: "auth",
    // },
    {
      path: "/auth/list",
      element: List,
      visibility: "auth",
    },
  ],
};
