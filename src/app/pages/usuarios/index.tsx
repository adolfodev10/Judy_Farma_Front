import { fetchAccountTypes } from "@/components/auth/sign-up/combox-account-type";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import { Button } from "@/components/shadcn/ui/button";
import { Card } from "@/components/shadcn/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/ui/form";
import { Input } from "@/components/shadcn/ui/input";
import { Label } from "@/components/shadcn/ui/label";
import SearchInput from "@/components/shadcn/ui/search-input";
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
import { funcaoRoutes } from "@/modules/services/api/routes/funcao";
import { userRoutes } from "@/modules/services/api/routes/user";
import { formSignInSchema, SignUpSchema } from "@/modules/validation/signup";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  PencilIcon,
  PlusCircleIcon,
  Trash2Icon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

interface IUser {
  id: string;
  name: string;
  email: string;
  born: string;
  password?: string;
  funcao_id: string;
  telefone: string;
  status: string;
}

export const Usuarios = () => {
  const [isEditModalUserOpen, setIsEditModalUserOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [editedBorn, setEditedBorn] = useState("");
  const [editedFuncao, setEditedFuncao] = useState("");
  const [editedTelefone, setEditedTelefone] = useState("");
  const [editedStatus, setEditedStatus] = useState("");
  const [isAddUserOpen, setIsModalAddUserOpen] = useState(false);
  const [step, setStep] = useState(1);
  const queryClient = useQueryClient();
  const [, setAccountTypes] = useState<{ label: string; value: string }[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const funcaoMapRef = useRef<Map<string, string>>(new Map());

  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});
  const [searchParams, setSearchParams] = useSearchParams();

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
      toast.success("Usuário Eliminado com sucesso!");
      queryClient.invalidateQueries();
    } catch (error) {
      console.log(error);
      toast.error("Erro ao apagar usuário");
    }
  };

  const handleEditUser = (user: IUser) => {
    setUserToEdit(user);
    setEditedName(user.name);
    setEditedEmail(user.email);
    setEditedBorn(user.born.split("T")[0]);
    setEditedFuncao(user.funcao_id);
    setEditedTelefone(user.telefone);
    setEditedStatus(user.status);
    setIsEditModalUserOpen(true);
  };

  const handleSaveEdit = async () => {
    if (userToEdit) {
      const idFuncao = getFuncaoIdByName(editedFuncao);
      if (!idFuncao) {
        toast.error("Função inválida. Por favor selecione uma função válida");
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
        },
      );
        toast.success("Usuário atualizado com sucesso!");
        setIsEditModalUserOpen(false);
      } catch (error) {
        console.error(error);
        toast.error("Erro ao editar usuário");
      }
    }
  };

  const handleAddUser = () => {
    setIsModalAddUserOpen(true);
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

  const form = useForm<SignUpSchema>({
    resolver: zodResolver(formSignInSchema),
    defaultValues: {
      name: "",
      email: "",
      phone_number: "",
      password: "",
      funcao_id: "",
      born: undefined,
    },
  });

  const formRef = useRef<HTMLFormElement>(null);

  const handleConfirm = () => {
    formRef.current?.requestSubmit();
  };

  const onSubmit = async (values: SignUpSchema) => {
    const isValid = await form.trigger();

    if (isValid) {
      try {
        const payload = {
          name: values.name?.trim() || "",
          email: values.email?.trim() || "",
          phone_number: values.phone_number?.trim() || "",
          senha: values.password,
          avatar: "",
          born: values.born ? new Date(values.born).toISOString() : undefined,
          funcao_id: values.funcao_id,
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await userRoutes.createUser(payload as any);
        form.reset();
        toast.success("Usuário Adicionado com sucesso!");
      } catch (error: any) {
        if (
          error.response?.status === 400 &&
          error.response?.data?.error ===
            "Email or phone number already registered"
        ) {
          toast.error(
            "Email ou número de telefone já cadastrado. Tente novamente."
          );
        } else {
          toast.error("Erro ao cadastrar usuário. Tente novamente.");
        }
        console.error("Erro ao cadastrar usuário: ", error);
      }
    } else {
      toast.error("Erro na validação dos campos obrigatórios.");
    }
  };

  const handleNextStep = async () => {
    const isValid = await form.trigger(["name", "born"]);
    if (isValid) setStep(2);
  };

  const handlePreviousStep = () => setStep(1);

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
      .includes(search.toLowerCase())
  );

  return (
    <>
      <div className="flex flex-col w-full">
        <div className="items-center flex justify-between gap-3">
          <SearchInput
            placeholder="Pesquisar Usuário"
            value={search}
            onChange={handleSearchChange}
          />

          <Button
            onClick={handleAddUser}
            className="bg-black text-white text-sm font-thin"
          >
            <PlusCircleIcon />
            Adicionar Usuário
          </Button>
        </div>

        <Table className="py-4 my-4 overflow-x-auto w-full">
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Senha</TableHead>
              <TableHead>Data de nascimento</TableHead>
              <TableHead>Função</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user: any) => (
              <TableRow key={user.id ?? user.id_user}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.phone_number}</TableCell>
                <TableCell className="flex items-center gap-2">
                  <p className="truncate max-w-[100px]">
                    {visiblePasswords[user.id || user.id_user]
                      ? user.senha
                      : "**********"}
                  </p>
                  <Button
                    onClick={() =>
                      togglePasswordVisibility(user.id || user.id_user)
                    }
                    className="w-6 h-6 p-0"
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
                <TableCell>
                  <span
                    className={`text-white px-2 py-1 rounded ${
                      user.user_status.toUpperCase() === "ACTIVO"
                        ? "bg-green-500"
                        : "bg-red-500"
                    }`}
                  >
                    {user.user_status.toUpperCase() === "ACTIVO"
                      ? "Activado"
                      : "Desactivado"}
                  </span>
                </TableCell>
                <TableCell className="flex gap-2 m-auto items-center">
                  <Button
                    onClick={() =>
                      handleEditUser({
                        id: user.id ?? user.id_user,
                        name: user.name,
                        email: user.email,
                        born: user.born,
                        telefone: user.phone_number,
                        funcao_id: user.nome_funcao,
                        status: user.user_status,
                      })
                    }
                    className="items-center flex shadow-none"
                    title="Editar"
                  >
                    <PencilIcon className="w-4 h-4 text-yellow-700" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(user.id ?? user.id_user)}
                    className="w-6 h-6 p-0"
                    title="Eliminar"
                  >
                    <Trash2Icon className="w-4 h-4 text-red-700" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Modal de Edição */}
      <AlertDialog
        open={isEditModalUserOpen}
        onOpenChange={setIsEditModalUserOpen}
      >
        <AlertDialogContent className="w-[80%]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Editar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editedEmail}
                onChange={(e) => setEditedEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={editedTelefone}
                onChange={(e) => setEditedTelefone(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="born">Data de Nascimento</Label>
              <Input
                id="born"
                type="date"
                value={editedBorn}
                onChange={(e) => setEditedBorn(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="funcao">Função</Label>
              <Select value={editedFuncao} onValueChange={setEditedFuncao}>
                <SelectTrigger className="w-full">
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
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={editedStatus} onValueChange={setEditedStatus}>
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

          <AlertDialogFooter>
            <AlertDialogCancel
              className="bg-black text-white"
              onClick={() => setIsEditModalUserOpen(false)}
            >
              Cancelar
            </AlertDialogCancel>
            <Button
              type="button"
              onClick={handleSaveEdit}
              className="inline-flex bg-teal-500 text-white justify-center py-2 px-4 border border-transparent"
            >
              Salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

          <AlertDialog 
          open={isAddUserOpen}
          onOpenChange={setIsModalAddUserOpen}
          >
          <AlertDialogContent className="w-[80%]">
          <AlertDialogHeader>
      <AlertDialogTitle className="text-xl">
        Adicionar Usuário
      </AlertDialogTitle>
            </AlertDialogHeader>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">Nome</Label>
             <Input
                id="name"
              />

              </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editedEmail}
                onChange={(e) => setEditedEmail(e.target.value)}
              />
            </div>

 <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={editedTelefone}
                onChange={(e) => setEditedTelefone(e.target.value)}
              />
            </div>

             <div>
              <Label htmlFor="born">Data de Nascimento</Label>
              <Input
                id="born"
                type="date"
                value={editedBorn}
                onChange={(e) => setEditedBorn(e.target.value)}
              />
            </div>
<div>
              <Label htmlFor="funcao">Função</Label>
              <Select value={editedFuncao} onValueChange={setEditedFuncao}>
                <SelectTrigger className="w-full">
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

             <div>
              <Label htmlFor="status">Status</Label>
              <Select value={editedStatus} onValueChange={setEditedStatus}>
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

            
          <Input
          type={name === "password" && showPassword ? "text": type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          {...field}
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                //@ts-ignore
                value={field.value !== undefined ? field.value : ""}
                onChange={(e) => field.onChange(e.target.value || "")}
                className="text-black border  dark:text-white"
          />
           {name === "password" && (
                <Button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute shadow-none right-4 top-[53px] bg-transparent hover:bg-transparent transform text-gray-500 -translate-y-1/2"
                  >
                  {showPassword ? (
                    <Eye className="w-5 h-5" />
                  ) : (
                    <EyeOff className="w-5 h-5" />
                  )}
                </Button>
              )}
        </div>
                  </div>
      </FormControl>
          <FormMessage />
    </FormItem>
  
    
          </AlertDialogContent>
        </AlertDialog>
  )
}
)}