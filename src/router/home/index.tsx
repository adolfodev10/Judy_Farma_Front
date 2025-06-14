import { Vendas } from "@/app/pages/venda";
import { Landing } from "@/pages/Landing";
import { HomeLayout } from "@/pages/layout/homeLayout";
import { NotFound } from "@/pages/notFound";
import { IRouteProps } from "@/utils/types/router";

export const HomesRoutes: IRouteProps = {
  path: "/",
  element: HomeLayout,
  visibility: "private",
  children: [
    {
      path: "/",
      element: Landing,
      visibility: "private",
    },
    {
      path: "/venda",
      element: Vendas,
      visibility: "private",
    },
    {
      path: "*",
      element: NotFound,
      visibility: "public",
    },
  ],
};
