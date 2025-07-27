import {
  BarChart3,
  Database,
  FileText,
  Home,
  LineChart,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

export const element = [
  {
    icon: <Home className="" />,
    name: "Início",
    path: "/home",
  },
  {
    icon: <Store className="" />,
    name: "Vender",
    path: "/venda",
  },
  {
    icon: <Users className="" />,
    name: "Clientes",
    path: "/clientes",
  },
  {
    icon: <ShoppingCart className="" />,
    name: "Produtos",
    path: "/produtos",
  },
  {
    icon: <Package className="" />,
    name: "Estoque",
    path: "/estoque",
  },
  {
    icon: <LineChart className="" />,
    name: "Relatórios",
    path: "/relatorios",
  },
];

export const elementAdmin = [
  {
    icon: <Home className="" />,
    name: "Painel",
    path: "/home",
  },
  {
    icon: <Users className="" />,
    name: "Usuários",
    path: "/usuarios",
  },
  {
    icon: <ShoppingCart className="" />,
    name: "Produtos",
    path: "/produtos",
  },
  {
    icon: <Package className="" />,
    name: "Estoque",
    path: "/estoque",
  },
  {
    icon: <BarChart3 className="" />,
    name: "Relatórios",
    path: "/relatorios",
  },
  {
    icon: <FileText className="" />,
    name: "Logs do Sistema",
    path: "/logs",
  },
  {
    icon: <Database className="" />,
    name: "Backups",
    path: "/backups",
  },
  {
    icon: <ShieldCheck className="" />,
    name: "Permissões",
    path: "/permissoes",
  },
  {
    icon: <Settings className="" />,
    name: "Configurações",
    path: "/configuracoes",
  },
];
