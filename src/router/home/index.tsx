import { Auditoria } from "@/app/pages/auditoria";
import { Backups } from "@/app/pages/backups";
import { Configuracoes } from "@/app/pages/configuracoes";
// import { Logs } from "@/app/pages/logs";
import { Permissoes } from "@/app/pages/permissoes";
import { RegisterClients } from "@/app/pages/registerClient";
import { Relatorios } from "@/app/pages/relatorios";
import { Usuarios } from "@/app/pages/usuarios";
import { Vendas } from "@/app/pages/venda";
import { StockPage } from "@/pages/Auth/stock";
import { Begin } from "@/pages/begin/addProdut";
import { Landing } from "@/pages/Landing";
import { HomeLayout } from "@/pages/layout/HomeLayout/index";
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
      element: Relatorios,
      visibility: "private",
    },
    {
      path: "/auditoria",
      element: Auditoria,
      visibility: "private",
    },
    // {
    //   path: "/logs",
    //   element: Logs,
    //   visibility: "private",
    // },
    {
      path: "/backups",
      element: Backups,
      visibility: "private",
    },
    {
      path: "/permissoes",
      element: Permissoes,
      visibility: "private",
    },
    {
      path: "/configuracoes",
      element: Configuracoes,
      visibility: "private",
    },
    {
      path: "/usuarios",
      element: Usuarios,
      visibility: "private",
    },
    {
      path: "/admin",
      element: Landing,
      visibility: "private",
    },
    {
      path: "*",
      element: NotFound,
      visibility: "public",
    },
  ],
};
