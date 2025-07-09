import { Button } from "@/components/shadcn/ui/button";
import SearchInput from "@/components/shadcn/ui/search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { funcaoRoutes } from "@/modules/services/api/routes/funcao";
import { userRoutes } from "@/modules/services/api/routes/user";
import { useQuery } from "@tanstack/react-query";
import { Eye, EyeOff, LoaderCircle, PlusCircleIcon } from "lucide-react";
import { useState } from "react";

export const Usuarios = () => {
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords((prevVisiblePasswords) => ({
      ...prevVisiblePasswords,
      [userId]: !prevVisiblePasswords[userId],
    }));
  };

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const [users, funcoes] = await Promise.all([
        userRoutes.getAllUser(),
        funcaoRoutes.getAll(),
      ]);

      const funcaoMap = new Map<string, string>();
      (Array.isArray(funcoes) ? funcoes : []).forEach((f: any) => {
        funcaoMap.set(String(f.id_funcao), f.name_funcao);
      });

      const usersWithFuncoes = (users ?? []).map((user: any) => ({
        ...user,
        nome_funcao:
          funcaoMap.get(String(user.funcao_id)) ?? "Função desconhecida",
      }));
      return usersWithFuncoes;
    },
  });

  if (!users) {
    return (
      <LoaderCircle className="m-auto animate-spin flex items-center text-teal-600 size-11" />
    );
  }

  return (
    <div className="flex flex-col w-full">
      <div className="items-center flex justify-between gap-3">
        <SearchInput placeholder="Pesquisar Usuário" />

        <Button className="bg-black text-white text-sm font-thin">
          <PlusCircleIcon />
          Adicionar Usuário
        </Button>
      </div>

      <Table className="py-4 my-4 overflow-x-auto w-full">
        <TableHeader className="font-bold">
          <TableRow className="font-bold">
            <TableHead className="text-xs">Nome</TableHead>
            <TableHead className="text-xs">Email</TableHead>
            <TableHead className="w-[100px] text-xs">Telefone</TableHead>
            <TableHead className="w-[100px] text-xs">Senha</TableHead>
            <TableHead className="w-[100px] text-xs">
              Data de nascimento
            </TableHead>
            <TableHead className="w-[100px] text-xs">Função</TableHead>
            <TableHead className="w-[100px] text-xs">Estado</TableHead>
            <TableHead className="w-[100px] text-xs">Acções</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-xs">
          {(users ?? []).map((user: any, idx: number) => (
            <TableRow key={user.id ?? idx}>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.phone_number}</TableCell>
              <TableCell className="flex gap-2 items-center">
                <p className="truncate max-w-[100px]">
                  {visiblePasswords[user.id || user.id_user]
                    ? user.senha
                    : "**********"}
                </p>
                <Button
                  onClick={() =>
                    togglePasswordVisibility(user.id || user.id_user)
                  }
                  className="w-6 h-6 shadow-none flex items-center justify-center"
                >
                  {visiblePasswords[user.id || user.id_user] ? (
                    <Eye className="w-4 h-4 text-teal-700" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-teal-700" />
                  )}
                </Button>
              </TableCell>
              <TableCell>
                {user.born.split("T")[0].split("-").reverse().join("/")}
              </TableCell>
              <TableCell>{user.nome_funcao}</TableCell>
              <TableCell className="text-white">
                <p
                  className={`${
                    user.user_status.toString().toUpperCase() === "ACTIVO"
                      ? "bg-green-500 rounded-md p-1"
                      : "bg-red-500 rounded-md p-1"
                  }`}
                >
                  {user.user_status.toString().toUpperCase() === "ACTIVO"
                    ? "Activado"
                    : "Desactivado"}
                </p>
              </TableCell>
              <TableCell>{user.acao} ?? "-"</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
