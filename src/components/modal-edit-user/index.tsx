import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FC } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../shadcn/ui/alert-dialog";
import { Label } from "../shadcn/ui/label";
import { Button } from "../shadcn/ui/button";
import { Input } from "../shadcn/ui/input";
import { Select, SelectItem } from "../shadcn/ui/select";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { userRoutes } from "@/modules/services/api/routes/user";
import { toast } from "sonner";

const schema = z.object({
  name_user: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
  born: z.date(),
  phone_number: z.string().min(9),
  funcao_id: z.string().uuid(),
  user_status: z.enum(["ACTIVO", "INACTIVO"]),
});

type EditUserFormValues = z.infer<typeof schema>;

interface IModalEditUserProps {
  open: boolean;
  onClose: () => void;
}

interface IUser {
  id: string;
  name_user: string;
  email: string;
  password: string;
  born: Date;
  phone_number: string;
  funcao_id: string;
  user_status: string;
}

export const ModalEditUser: FC<IModalEditUserProps> = ({ open, onClose }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditUserFormValues>({ resolver: zodResolver(schema) });

  const queryClient = useQueryClient();
  const user = useAuthStore();
  const editUserMutation = useMutation({
    mutationFn: async (data: EditUserFormValues) => {
      const userPayload: IUser = {
        id: user.user?.id_user || "",
        name_user: data.name_user,
        email: data.email,
        password: data.password,
        born: data.born,
        phone_number: data.phone_number,
        funcao_id: data.funcao_id,
        user_status: data.user_status,
      };
      const response = await userRoutes.editUser(userPayload.id, userPayload as any);
      return response;
    },
    onSuccess: () => {
      toast.success("Usuário editado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onClose();
    },
    onError: (error) => {
      if (error instanceof Error) {
        console.log(error.message);
      }
    },
  });

  const onSubmit = (data: EditUserFormValues) => {
    editUserMutation.mutate(data);
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-medium text-start text-xl mb-6">
            Editar Usuário
          </AlertDialogTitle>
        </AlertDialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-4 space-y-4">
            <Label htmlFor="name_user"> Nome </Label>
            <Input
              {...register("name_user")}
              id="name_user"
              type="text"
              placeholder="Digite o nome do usuário"
              className="w-full my-6"
            />
            {errors.name_user && <span>{errors.name_user.message}</span>}

            <Label htmlFor="email"> Email </Label>
            <Input
              {...register("email")}
              id="email"
              type="email"
              placeholder="Digite o email do usuário"
              className="w-full my-6"
            />
            {errors.email && <span>{errors.email.message}</span>}

            <Label htmlFor="password"> Senha </Label>
            <Input
              disabled
              {...register("password")}
              id="password"
              type="password"
              placeholder="Digite a senha do usuário"
              className="w-full my-6"
            />
            {errors.password && <span>{errors.password.message}</span>}

            <Label htmlFor="phone_number"> Telefone </Label>
            <Input
              {...register("phone_number")}
              id="phone_number"
              type="text"
              placeholder="Digite o telefone do usuário"
              className="w-full my-6"
            />
            {errors.phone_number && <span>{errors.phone_number.message}</span>}

            <Label htmlFor="born"> Data de Nascimento </Label>
            <Input
              {...register("born")}
              id="born"
              type="date"
              placeholder="Digite a data de nascimento do usuário"
              className="w-full my-6"
            />
            {errors.born && <span>{errors.born.message}</span>}

            <Label htmlFor="funcao_id"> Função </Label>
            <Input
              {...register("funcao_id")}
              id="funcao_id"
              type="text"
              placeholder="Digite a função do usuário"
              className="w-full my-6"
            />
            {errors.funcao_id && <span>{errors.funcao_id.message}</span>}

            <Label htmlFor="user_status"> Status </Label>
            <Select
              {...register("user_status")}
              //   id="user_status"
              //   placeholder="Selecione o status do usuário"
              //   className="w-full my-6"
            >
              <SelectItem className="w-full my-6" value="ACTIVO">
                Ativo
              </SelectItem>
              <SelectItem value="INACTIVO">Inativo</SelectItem>
            </Select>
            {errors.user_status && <span>{errors.user_status.message}</span>}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button>{"Salvar"}</Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
};
