import { fetchAccountTypes } from "@/components/auth/sign-up/combox-account-type";
import { Avatar, AvatarFallback, Badge } from "@/components/shadcn";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import { Label } from "@/components/shadcn/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { funcaoRoutes } from "@/modules/services/api/routes/funcao";
import { userRoutes } from "@/modules/services/api/routes/user";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  PencilIcon,
  Phone,
  Search,
  Shield,
  Trash2Icon,
  UserCog,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

interface IUser {
  id: string;
  name: string;
  email: string;
  born: string;
  telefone: string;
  phone_number?: string;
  role: "ADMINISTRADOR" | "FARMACÊTICO(A)";
  status: "ACTIVO" | "INACTIVO";
  user_status?: "ACTIVO" | "INACTIVO";
  password?: string;
}

export const Usuarios = () => {
  const [isEditModalUserOpen, setIsEditModalUserOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [editedBorn, setEditedBorn] = useState("");
  const [editedFuncao, setEditedFuncao] = useState("");
  const [editedTelefone, setEditedTelefone] = useState("");
  const [editedStatus, setEditedStatus] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    telefone: "",
    born: "",
    funcao_id: "" as "ADMINISTRADOR" | "FARMACÊTICO(A)" | "",
    user_status: "" as "ACTIVO" | "INACTIVO" | "",
    senha: "",
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const [, setAccountTypes] = useState<{ label: string; value: string }[]>([]);
  const queryClient = useQueryClient();
  const funcaoMapRef = useRef<Map<string, string>>(new Map());

  const search = searchParams.get("search") || "";

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams(value ? { search: value } : {});
  };

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleDelete = async (userId: string) => {
    try {
      await userRoutes.deleteUser(userId);
      toast.success("Usuário eliminado com sucesso!");
      queryClient.invalidateQueries();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao apagar usuário");
    }
  };

  const handleEditUser = (user: IUser) => {
    setUserToEdit(user);
    setEditedName(user.name);
    setEditedEmail(user.email);
    setEditedBorn(user.born.split("T")[0]);
    setEditedFuncao(user?.role);
    setEditedTelefone(user.telefone || user.phone_number || "");
    setEditedStatus(user.status || user.user_status || "");
    setIsEditModalUserOpen(true);
  };

  const handleSaveNewUser = async () => {
    try {
      if (!newUser.name || !newUser.email || !newUser.senha) {
        toast.error("Preencha todos os campos obrigatórios!");
        return;
      }

      if (newUser.senha.length < 6) {
        toast.error("A senha deve conter pelo menos 6 caracteres!");
        return;
      }

      const userData = {
        name: newUser.name,
        email: newUser.email,
        senha: newUser.senha,
        phone_number: newUser.telefone || undefined,
        born: newUser.born ? new Date(newUser.born) : new Date(),
        funcao_id:
          (newUser.funcao_id as "ADMINISTRADOR" | "FARMACÊUTICO(A)") ||
          "FARMACÊUTICO(A)",
        user_status: (newUser.user_status as "ACTIVO" | "INACTIVO") || "ACTIVO",
      };

      await userRoutes.createUser(userData);

      toast.success("Usuário criado com sucesso!");
      setIsAddUserOpen(false);
      setNewUser({
        name: "",
        email: "",
        telefone: "",
        born: "",
        funcao_id: "",
        user_status: "",
        senha: "",
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao adicionar usuário!");
    }
  };

  const handleSaveEdit = async () => {
    if (userToEdit) {
      const idFuncao = getFuncaoIdByName(editedFuncao);
      if (!idFuncao) {
        toast.error("Função inválida. Por favor selecione uma função válida.");
        return;
      }

      try {
        await userRoutes.editUser(`${userToEdit.id}`, {
          name: editedName,
          email: editedEmail,
          born: editedBorn,
          funcao_id: idFuncao,
          phone_number: editedTelefone,
          user_status: editedStatus as "ACTIVO" | "INACTIVO",
        });
        toast.success("Usuário atualizado com sucesso!");
        setIsEditModalUserOpen(false);
      } catch (error) {
        console.error(error);
        toast.error("Erro ao editar usuário");
      }
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusBadge = (status: string) => {
    if (status === "ACTIVO") {
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Ativo
        </Badge>
      );
    }
    return (
      <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0">
        <XCircle className="w-3 h-3 mr-1" />
        Inativo
      </Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    if (role === "ADMINISTRADOR") {
      return (
        <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100 border-0">
          <Shield className="w-3 h-3 mr-1" />
          Administrador
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-0">
        <UserCog className="w-3 h-3 mr-1" />
        Farmacêutico(a)
      </Badge>
    );
  };

  const handleAddUser = () => setIsAddUserOpen(true);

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
      funcaoMapRef.current = funcaoMap;

      return (users ?? []).map((user: any) => ({
        ...user,
        nome_funcao:
          funcaoMap.get(String(user.funcao_id)) ?? "Função desconhecida",
      }));
    },
  });


  const { data: fetchedAccountTypes, isSuccess } = useQuery({
    queryKey: ["account-types"],
    queryFn: fetchAccountTypes,
    staleTime: 30000,
  });

  useEffect(() => {
    if (isSuccess && fetchedAccountTypes) {
      setAccountTypes(fetchedAccountTypes);
    }
  }, [isSuccess, fetchedAccountTypes]);

  const getFuncaoIdByName = (name: string) => {
    for (const [id, nome] of funcaoMapRef.current.entries()) {
      if (nome === name) return id;
    }
    return null;
  };

  if (!users) {
    return (
      <LoaderCircle className="m-auto animate-spin flex items-center text-teal-600 size-11" />
    );
  }

  const filteredUsers = users.filter((user: any) =>
    `${user.name} ${user.email} ${user.phone_number}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
              Usuários
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Gerencie os usuários do sistema
            </p>
          </div>

          <Button
            onClick={handleAddUser}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-lg shadow-teal-200"
          >
            <UserPlus className="size-4 mr-2" />
            Novo Usuário
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-teal-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Total de Usuários</p>
                  <p className="text-2xl font-bold text-teal-700">
                    {users?.length || 0}
                  </p>
                </div>
                <div className="p-2 bg-teal-100 rounded-lg">
                  <UserCog className="w-5 h-5 text-teal-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Usuários Ativos</p>
                  <p className="text-2xl font-bold text-green-700">
                    {users?.filter((u: any) => u.user_status === "ACTIVO")
                      .length || 0}
                  </p>
                </div>
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Administradores</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {users?.filter(
                      (u: any) => u.nome_funcao === "ADMINISTRADOR",
                    ).length || 0}
                  </p>
                </div>
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Pesquisar por nome, email ou telefone..."
            value={search}
            onChange={handleSearchChange}
            className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-teal-500"
          />
        </div>

        <Card className="border-0 shadow-lg overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Nome
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Contato
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Função
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Nascimento
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Senha
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 text-right">
                    Ações
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <div className="flex flex-col items-center text-gray-500">
                        <UserCog className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-sm">Nenhum usuário encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user: any) => (
                    <TableRow
                      key={user.id ?? user.id_user}
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 bg-gradient-to-br from-teal-500 to-purple-500">
                            <AvatarFallback className="text-white text-xs">
                              {getInitials(user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Phone className="w-3 h-3" />
                            {user.phone_number || "-"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getRoleBadge(user.nome_funcao)}</TableCell>
                      <TableCell>{getStatusBadge(user.user_status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-3 h-3" />
                          {user.born
                            ? new Date(user.born).toLocaleDateString("pt-PT")
                            : "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                            {visiblePasswords[user.id || user.id_user]
                              ? user.senha
                              : "********"}
                          </code>
                          <Button
                            onClick={() =>
                              togglePasswordVisibility(user.id || user.id_user)
                            }
                            className="w-6 h-6 bg-transparent hover:bg-gray-100 shadow-none p-0"
                          >
                            {visiblePasswords[user.id ?? user.id_user] ? (
                              <Eye className="w-3 h-3 text-gray-600" />
                            ) : (
                              <EyeOff className="w-3 h-3 text-gray-600" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          <Button
                            onClick={() =>
                              handleEditUser({
                                id: user.id ?? user?.id_user,
                                name: user.name,
                                email: user.email,
                                born: user.born,
                                telefone: user.phone_number,
                                role: user.role,
                                status: user.status,
                              })
                            }
                            className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                            title="Editar"
                          >
                            <PencilIcon className="w-4 h-4 text-yellow-600" />
                          </Button>
                          <Button
                            onClick={() =>
                              handleDelete(user.id ?? user.id_user)
                            }
                            className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                            title="Eliminar"
                          >
                            <Trash2Icon className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Modal de Edição */}
      <AlertDialog
        open={isEditModalUserOpen}
        onOpenChange={setIsEditModalUserOpen}
      >
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              Editar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium" htmlFor="name">
                Nome
              </Label>
              <Input
                id="name"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium" htmlFor="email">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={editedEmail}
                onChange={(e) => setEditedEmail(e.target.value)}
                className="focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium" htmlFor="telefone">
                Telefone
              </Label>
              <Input
                id="telefone"
                value={editedTelefone}
                onChange={(e) => setEditedTelefone(e.target.value)}
                className="focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium" htmlFor="born">
                Data de Nascimento
              </Label>
              <Input
                id="born"
                type="date"
                value={editedBorn}
                onChange={(e) => setEditedBorn(e.target.value)}
                className="focus-visible:ring-teal-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium" htmlFor="funcao">
                Função
              </Label>
              <Select value={editedFuncao} onValueChange={setEditedFuncao}>
                <SelectTrigger className="focus:ring-teal-500">
                  <SelectValue placeholder="Selecione a função" />
                </SelectTrigger>
                <SelectContent>
                  {[...funcaoMapRef.current.entries()].map(([id, nome]) => (
                    <SelectItem key={id} value={nome}>
                      {nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium" htmlFor="status">
                Status
              </Label>
              <Select
                value={editedStatus}
                onValueChange={(v) => setEditedStatus(v as any)}
              >
                <SelectTrigger className="focus:ring-teal-500">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Activado</SelectItem>
                  <SelectItem value="INACTIVO">Desactivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="hover:bg-gray-100">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleSaveEdit}
              className="bg-gradient-to-r from-teal-600 to-cyan-600  hover:from-teal-700 hover:to-cyan-700"
            >
              Salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de Adição */}
      <AlertDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              Adicionar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
                className="focus-visible:ring-teal-500"
                id="name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                value={newUser.telefone}
                onChange={(e) =>
                  setNewUser({ ...newUser, telefone: e.target.value })
                }
                id="telefone"
              />
            </div>

            <div>
              <Label htmlFor="born">Nascimento</Label>
              <Input
                value={newUser.born}
                onChange={(e) =>
                  setNewUser({ ...newUser, born: e.target.value })
                }
                id="born"
                type="date"
              />
            </div>

            <div>
              <Label htmlFor="funcao">Função</Label>
              <Select
                value={newUser.funcao_id}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, funcao_id: v as any })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a função" />
                </SelectTrigger>
                <SelectContent>
                  {(Array.isArray(fetchedAccountTypes)
                  ? fetchedAccountTypes 
                  : []
                ).map((t: any) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={newUser.user_status}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, user_status: v as any })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Activado</SelectItem>
                  <SelectItem value="INACTIVO">Desactivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="relative mt-4">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={newUser.senha}
              onChange={(e) =>
                setNewUser({ ...newUser, senha: e.target.value })
              }
              placeholder="Senha"
              className="text-black border dark:text-white"
            />
            <Button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-transparent shadow-none hover:bg-transparent"
            >
              {showPassword ? (
                <Eye className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-500" />
              )}
            </Button>
          </div>

          <AlertDialogFooter className="gap-2 mt-4">
            <AlertDialogCancel className="hover:bg-gray-100">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleSaveNewUser}
              className="bg-gradient-to-r  from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
            >
              Criar Usuário
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
