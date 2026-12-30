import { AuthLayout } from "@/pages/layout/AuthLayout";
import { Register } from "@/pages/auth/register";
import { Login } from "@/pages/auth/login";
import { NotFound } from "@/pages/notFound";
import { ChangePassword } from "@/pages/auth/change-password";
import { ForgotPassword } from "@/pages/auth/forgot-password";
import { ResetPassword } from "@/pages/auth/reset-password";

export const AuthRoutes: IRouteProps = {
  path: "/auth",
  element: AuthLayout,
  visibility: "auth",
  children: [
    {
      path: "/auth/login",
      element: Login,
      visibility: "auth",
    },
    {
      path: "/auth/register",
      element: Register,
      visibility: "auth",
    },
     {
      path: "/auth/forgot-password",
      element: ForgotPassword,
      visibility: "auth",
    },
    {
      path: "/auth/reset-password",
      element: ResetPassword,
      visibility: "auth",
    },
    {
      path: "/auth/change-password",
      element: ChangePassword,
      visibility: "auth",
    },
    {
      path: "*",
      element: NotFound,
      visibility: "auth",
    },
  ],
};
