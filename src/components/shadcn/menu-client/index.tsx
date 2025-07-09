import { useState } from "react";
import { Button } from "../ui/button";
import { PlusCircle, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientRoutes } from "@/modules/services/api/routes/client";
import { toast } from "sonner";

interface ClientForm {
  name: string;
  telefone?: string;
}

interface IClient {
  name: string;
  telefone?: string;
}

export const MenuClient = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClientForm>();

  const mutation = useMutation({
    mutationFn: async (data: ClientForm) => {
      const clientPayload: IClient = {
        name: data.name,
        ...(data.telefone && { telefone: data.telefone }),
      };
      const response = await clientRoutes.createClient(clientPayload as any);
      return response;
    },

    onSuccess: () => {
      toast.success("Cliente cadastrado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      reset();
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.error || "Erro ao cadastrar cliente";
      toast.error(errorMessage);
      console.error("Erro ao cadastrar cliente", error);
    },
  });

  const onSubmit = async (data: ClientForm) => {
    mutation.mutate(data);
  };

  return (
    <>
      <header className="bg-transparent  font-sans flex items-center justify-between w-full">
        <Button
          className="bg-black text-white font-normal flex items-center gap-2"
          onClick={() => setIsModalOpen(true)}
        >
          <PlusCircle className="size-4" />
          Cadastrar
        </Button>
      </header>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white w-full max-w-md rounded-lg shadow-xl relative px-6 py-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-center text-lg font-semibold mb-6">
              Cadastrar Cliente
            </h2>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
            >
              <input
                {...register("name", { required: "Nome é obrigatório" })}
                type="text"
                placeholder="Nome"
                className="p-2 border text-sm border-gray-300 rounded-md outline-none w-full"
              />
              {errors.name && (
                <span className="text-red-500">{errors.name.message}</span>
              )}
              <input
                {...register("telefone")}
                type="tel"
                placeholder="Telefone (Opcional)"
                className="p-2 border text-sm border-gray-300 rounded-md outline-none w-full"
              />
              <Button
                type="submit"
                className="bg-teal-500 hover:bg-teal-700 transition-colors text-white py-2 rounded-md mt-2 cursor-pointer"
              >
                {mutation.isPending ? "Cadastrando..." : "Cadastrar"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
