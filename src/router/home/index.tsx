import { RegisterClients } from "@/app/pages/registerClient";
import { Vendas } from "@/app/pages/venda";
import { Admin } from "@/pages/admin";
import { StockPage } from "@/pages/Auth/stock";
import { Begin } from "@/pages/begin/addProdut";
import { Landing } from "@/pages/Landing";
import { HomeLayout } from "@/pages/layout/HomeLayout";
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
      path: "/home",
      element: Landing,
      visibility: "private",
    },
    {
      path: "/venda",
      element: Vendas,
      visibility: "private",
    },
    {
      path: "/produtos",
      element: Begin,
      visibility: "private",
    },
    {
      path: "/clientes",
      element: RegisterClients,
      visibility: "private",
    },
    {
      path: "/estoque",
      element: StockPage,
      visibility: "private",
    },
    {
      path: "/relatorios",
      element: Vendas,
      visibility: "private",
    },
    {
      path:"/admin",
      element:Admin,
      visibility:"private",
    },
    {
      path: "*",
      element: NotFound,
      visibility: "public",
    },
  ],
};
