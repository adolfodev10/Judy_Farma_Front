import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import { clientRoutes } from "@/modules/services/api/routes/client";
import { invoiceRoutes } from "@/modules/services/api/routes/invoices";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Coins,
  EyeIcon,
  PencilIcon,
  PlusCircleIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  id_client: z.string().uuid().optional(),
  name: z.string(),
  telefone: z.coerce.number().optional(),
});

type Client = {
  id_client: string;
  name: string;
  telefone: string;
};

interface Invoice {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  invoices?: any[];
  id_invoice: string;
  client_id: string;
  product_id: string;
  price: string;
  date: string;
  approval: "PAGAS" | "NAO_PAGAS";
}

export const Register = () => {
  const queryClient = useQueryClient();
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [, setClientToEdit] = useState<Client | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<Client>({
    resolver: zodResolver(schema),
  });
  const { data: localClients } = useQuery({
    queryKey: ["localClients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const { data: invoices } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const response = await invoiceRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const handleDelete = async (id: string) => {
    try {
      await clientRoutes.deleteClient(id);
      toast.success("Cliente eliminado com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao eliminar cliente!");
    }
  };

  const handleEdit = (client: Client) => {
    setClientToEdit(client);
    setValue("id_client", client.id_client);
    setValue("name", client.name);
    setValue("telefone", String(client.telefone));
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (client: Client) => {
      const { id_client, ...data } = client;
      return await clientRoutes.updateClient(id_client, data);
    },
    onSuccess: async () => {
      toast.success("Produto editado com sucesso!");
      await queryClient.invalidateQueries();
      setIsEditModalOpen(false);
    },
    onError: (error) => {
      console.error("Erro: ", error);
      toast.error("Erro ao editar Clientes");
    },
  });

  const onSubmit = async (client: Client) => {
    handleSaveEdit.mutate({
      id_client: client.id_client,
      name: client.name,
      telefone: String(client.telefone),
    });
  };

  return (
    <div className="overflow-x-auto">
      {localClients?.length === 0 ? (
        <p className="text-center text-gray-600">Nenhum cliente cadastrado.</p>
      ) : (
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="text-center py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nome
              </th>
              <th className="text-center py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Telefone
              </th>
              <th className="text-center py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dívida
              </th>
              <th className="text-center py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y items-center text-center divide-gray-200">
            {localClients?.map((client: Client, index: any) => {
              return (
                <tr key={client.id_client || index}>
                  <td className="px-3  whitespace-nowrap text-sm font-medium text-gray-900">
                    {client.name}
                  </td>
                  <td className="px-3 whitespace-nowrap text-sm text-gray-500">
                    {client.telefone !== "0" && client.telefone !== ""
                      ? client.telefone
                      : "Não tem telefone"}
                  </td>
                  {invoices?.invoices?.map((c: Invoice) => (
                    <td className="px-3 whitespace-nowrap text-sm text-gray-500">
                      {c.price ? c.price : "Não tem dívida"}
                    </td>
                  ))}
                  <td className="flex m-auto py-2 text-center justify-center items-center space-x-2">
                    <button
                      className="bg-yellow-500 text-white p-1 rounded-md text-sm"
                      onClick={() => handleEdit(client)}
                      title="Editar"
                    >
                      <PencilIcon className="size-5" />
                    </button>
                    <button
                      type="button"
                      className="bg-red-500 text-white p-1 rounded-md text-sm"
                      onClick={() => handleDelete(client.id_client)}
                      title="Eliminar"
                    >
                      <Trash2Icon className="size-5" />
                    </button>
                    <button
                      type="button"
                      className="bg-blue-500 text-white p-1 rounded-md text-sm"
                      onClick={() => setIsClientModalOpen(true)}
                      title="Ver Histório de Compra"
                    >
                      <EyeIcon className="size-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {/* Modal para selecionar cliente */}
      {isClientModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Dados do Cliente</h2>
            <div className="mb-4">
              {localClients.map((data: Client) => (
                <div className="flex flex-col gap-2">
                  <label
                    key={data.id_client}
                    htmlFor="id"
                    className="text-sm font-medium text-gray-700"
                  >
                    ID - <span className="font-bold">{data.id_client}</span>
                  </label>

                  <label
                    htmlFor="nome"
                    className="text-sm font-medium text-gray-700"
                  >
                    Nome - <span className="font-bold">{data.name}</span>
                  </label>

                  <label
                    htmlFor="telefone"
                    className="text-sm font-medium text-gray-700"
                  >
                    Telefone -{" "}
                    <span className="font-bold">{data.telefone}</span>
                  </label>

                  {invoices?.invoices?.map((data: Invoice) => (
                    <>
                      <label
                        htmlFor="telefone"
                        className="text-sm font-medium text-gray-700"
                      >
                        Kilape de -{" "}
                        <span className="font-bold">{data.price}</span>
                      </label>
                      ;
                    </>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsClientModalOpen(false)}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600"
              >
                Fechar
              </button>
              <button
                type="button"
                className="inline-flex gap-2 items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600"
              >
                <PlusCircleIcon className="size-4 gap-2 " />
                Kilape
              </button>
              <button
                type="button"
                className="inline-flex gap-2 items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-500 hover:bg-teal-600"
              >
                <Coins className="size-4 gap-2" />
                Pagar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de edição */}
      {isEditModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Editar Cliente</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-4">
                <label
                  htmlFor="editName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nome
                </label>
                <Input
                  id="editName"
                  {...register("name")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name.message}</p>
                )}
              </div>
              <div className="mb-4">
                <label
                  htmlFor="editTelefone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Telefone
                </label>
                <Input
                  id="editTelefone"
                  type="text"
                  {...register("telefone")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.telefone && (
                  <p className="text-red-500 text-sm">
                    {errors.telefone.message}
                  </p>
                )}
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600"
                >
                  {handleSaveEdit.isPending ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
