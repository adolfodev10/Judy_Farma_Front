"use client";

import React, { useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shadcn/ui/alert-dialog";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { Input } from "../shadcn/ui/input";
import { Textarea } from "../shadcn/ui/textarea";
import { Button } from "../shadcn/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userRoutes } from "@/modules/services/api/routes/user";
import { useToast } from "../shadcn/ui/use-toast";
import { useAuthStore } from "@/modules/services/store/auth-store";

interface IAlertProps {
  children?: React.ReactNode | undefined;
  cancel?: string;
  confirm?: string;
  title?: string;
  onConfirm?: () => void;
  onClose?: () => void;
  isOpen?: boolean;
  isLoading?: boolean;
  message?: string;
}

export const AlertDialogError: React.FC<{ message: string }> = ({
  message,
}) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button className="hidden" aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-500">Erro</AlertDialogTitle>
          <AlertDialogDescription>{message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction className="bg-red-500 hover:bg-red-600">
            Fechar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlerDialog: React.FC<IAlertProps> = ({ children }) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-400">
            ⚠️ Aviso Importante
          </AlertDialogTitle>
          <AlertDialogDescription>
            🚧 Esta funcionalidade está em desenvolvimento e pode não estar
            disponível no momento. ✨ Agradecemos sua paciência enquanto
            continuamos aprimorando a plataforma.
            <br />
            <span className="text-green-700">
              🌟 Explore outros recursos disponíveis e aproveite a experiência!
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction>Continuar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlertDialogTermsAndPrivacy: React.FC<IAlertProps> = ({
  children,
  onConfirm,
}) => {
  const handleConfirm = () => {
    onConfirm?.();
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-500">
            Termos e Políticas de Privacidade
          </AlertDialogTitle>
          <AlertDialogDescription>
            Ao clicar em <span className="text-red-500">Aceito</span> concorda
            com os nossos{" "}
            <Link
              href="/terms-and-privacy"
              className="text-red-500 hover:underline "
            >
              Termos
            </Link>{" "}
            e{" "}
            <Link
              href="/terms-and-privacy"
              className="text-red-500 hover:underline"
            >
              Políticas de Privacidade
            </Link>
            , permitindo-lhe cadastrar-se em nossa plataforma.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <div className="flex flex-col w-full gap-2 sm:flex-row justify-between">
            <AlertDialogCancel className="w-full text-md sm:w-[150px]">
              Cancelar
            </AlertDialogCancel>

            <AlertDialogAction
              className="w-full sm:w-[150px] bg-[#5F168C] hover:bg-[#5f168ce8] text-md"
              onClick={handleConfirm}
            >
              Aceito
            </AlertDialogAction>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlertDialogOnSucess: React.FC<IAlertProps> = ({
  children,
  isOpen,
  isLoading,
}) => {
  return (
    <AlertDialog open={isOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[80%] max-w-md">
        {isLoading ? (
          <p>Cadastrando...</p>
        ) : (
          <>
            <AlertDialogHeader className="flex flex-col items-center">
              <CircleCheck className="text-green-500 w-12 h-12 mb-2" />
              <AlertDialogTitle className="text-green-600">
                Cadastro Concluído!
              </AlertDialogTitle>
              <AlertDialogDescription className="text-center">
                Seu cadastro foi realizado com sucesso. Agora você pode acessar
                a plataforma.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogAction
                className="w-full bg-green-600 hover:bg-green-500 text-white text-md"
                asChild
              >
                <Link href={"/auth/sign-in"}>Entrar</Link>
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlertDialogCar = ({
  children,
  name,
  image,
  price,
  handleAdd,
}: {
  children: React.ReactNode;
  name: string;
  image: string;
  price: number;
  handleAdd: (quantity: number) => void;
}) => {
  const [count, setCount] = useState(1);

  const handleIncrement = () => setCount(count + 1);

  const handleDecrement = () => setCount((prev) => Math.max(1, prev - 1));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCount(Math.max(1, Number(e.target.value)));
  };
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="max-w-[90%] sm:max-w-[500px] max-h-max">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Adicionar ao carrinho
          </AlertDialogTitle>
          <AlertDialogDescription>
            <div className="flex gap-5 mt-5 justify-center flex-col sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image || ""}
                alt={`Produto ${name}`}
                width={150}
                height={150}
                className="w-full h-full  object-cover rounded-md shadow-md"
              />
              {/* <Image
                src={`https://fakeimg.pl/${200}x${200}`}
                alt={`Produto`}
                width={150}
                height={150}
                className="w-max h-32 object-cover rounded"
              /> */}
              <div className="flex flex-col gap-4 items-center justify-center">
                <div className="text-gray-900 font-semibold">
                  Nome : <p className="text-[#5F168C]"> {name} </p>
                </div>
                <div className="text-gray-900 font-semibold">
                  Preço : <p className="text-[#5F168C]"> {price} </p>
                </div>
                <div className="flex gap-3 justify-between">
                  <Button onClick={handleDecrement}>-</Button>
                  <Input
                    onChange={handleChange}
                    min={1}
                    className="w-10 text-center font-semibold"
                    placeholder="Quantidade"
                    value={count}
                  />
                  <Button onClick={handleIncrement}>+</Button>
                </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-col mt-3">
          <AlertDialogAction className="mt-2 hover:bg-[#171717]">
            Cancelar
          </AlertDialogAction>
          <AlertDialogAction
            onClick={() => handleAdd(count)}
            className="bg-[#3a0d6c] hover:bg-[#852beb] mt-2"
          >
            Adicionar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlertDialogFormProfile = ({ children }: IAlertProps) => {
  const queryClient = useQueryClient();

  const { user: users } = useAuthStore();
  const userId = users?.id_user ?? "";

  const getUserInfo = useQuery({
    queryKey: ["user"],
    queryFn: async () => await userRoutes.getUserById(userId),
  });

  const [name, setName] = useState(getUserInfo.data?.name || "");
  const [email, setEmail] = useState(getUserInfo.data?.email || "");
  const [phoneNumber, setPhoneNumber] = useState(
    getUserInfo.data?.phone_number || ""
  );
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const updateUser = useMutation({
    mutationKey: ["updateUser"],
    mutationFn: async (data: UserToEdit) => {
      if (getUserInfo.data?.id_user) {
        await userRoutes.editUser(getUserInfo.data.id_user, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast({
        title: "Perfil atualizado com sucesso!",
        duration: 2000,
        variant: "default",
      });
      setIsOpen(false); // Fecha o modal após sucesso
    },
    onError: () => {
      alert("Erro ao atualizar perfil");
      toast({
        title: "Erro ao atualizar perfil",
        duration: 2000,
        variant: "destructive",
      });
    },
  });

  const handleUpdateProfile = () => {
    updateUser.mutate({
      name,
      email,
      phone_number: phoneNumber,
    });
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-bold text-center text-xl">
            Editar Perfil
          </AlertDialogTitle>
          <AlertDialogDescription>
            <label className="text-gray-800 font-semibold" htmlFor="nome">
              Nome Completo
            </label>
            <Input
              className="border mt-2 outline-none mb-2 text-black"
              id="nome"
              placeholder="Ex.: Adolfo Monteiro Manuel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={updateUser.isPending}
            />
            <label className="text-gray-800 font-semibold" htmlFor="email">
              Email
            </label>
            <Input
              className="border mt-2 outline-none  mb-2 text-black"
              id="email"
              placeholder="Ex.: adolfomonteiro123@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={updateUser.isPending}
            />
            <label
              className="text-gray-800 font-semibold"
              htmlFor="phoneNumber"
            >
              Número de Telefone
            </label>
            <Input
              className="border mt-2 outline-none text-black"
              id="phoneNumber"
              placeholder="Ex.: 924999999"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={updateUser.isPending}
            />
            <br />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={updateUser.isPending}
            className="bg-red-500 hover:bg-red-600 hover:text-white text-white"
          >
            Cancelar
          </AlertDialogCancel>
          <Button
            className="dark:hover:text-white"
            onClick={handleUpdateProfile}
            disabled={updateUser.isPending}
          >
            {updateUser.isPending ? "Atualizando..." : "Editar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlerDialogForm = ({ children }: IAlertProps) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-bold text-center text-xl">
            Editar Biografia
          </AlertDialogTitle>
          <AlertDialogDescription>
            <label className="text-gray-800 font-semibold" htmlFor="descricao">
              Quem você é?
            </label>
            <Textarea
              className="border mt-2 outline-none"
              id="descricao"
              placeholder="Biografia"
            />
            <br />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction className="bg-red-500 hover:bg-red-600">
            Cancelar
          </AlertDialogAction>
          <AlertDialogAction>Editar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
export const AlertDialogSuccessMessage = ({
  message,
  isOpen,
  onClose,
}: IAlertProps) => {
  const [open, setOpen] = useState(isOpen);

  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  const handleClose = () => {
    setOpen(false);
    onClose?.(); // Notifica o componente pai que o modal foi fechado.
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="w-[80%] max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-green-500">
            Sucesso
          </AlertDialogTitle>
          <AlertDialogDescription>{message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction
            onClick={handleClose}
            className="bg-green-500 hover:bg-green-600"
          >
            Fechar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const AlertDialogErrorMessage = ({
  message,
  isOpen,
  onClose,
}: IAlertProps) => {
  const [open, setOpen] = useState(isOpen);

  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  const handleClose = () => {
    setOpen(false);
    onClose?.(); // Notifica o componente pai que o modal foi fechado.
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-500">Erro</AlertDialogTitle>
          <AlertDialogDescription>{message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction
            onClick={handleClose}
            className="bg-red-500 text-white hover:bg-red-600"
          >
            Fechar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
