import { clientRoutes } from "@/modules/services/api/routes/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  id_client: z.string().uuid(),
  name: z.string(),
  telefone: z.coerce.number().optional(),
});

type Client = {
  id_client: string;
  name: string;
  telefone: string;
};

type ListClientProps = {
  clientes: Client[];
  onUpdate: () => void;
};

export const Register = ({ onUpdate }: ListClientProps) => {
  const queryClient = useQueryClient();
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedTelefone, setEditedTelefone] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<Client>({
    resolver: zodResolver(schema),
  });
  const { data: localClients } = useQuery({
    queryKey: ["localClients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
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

  const handleSelectClient = () => {
    const selectedClient = clients.find(
      (client) => client.id_client === selectedClientId
    );
    if (selectedClient) {
      setIsClientModalOpen(false);
    } else {
      toast.error("Selecione um cliente válido.");
    }
  };

  const handleEdit = (client: Client) => {
    setClientToEdit(client);
    setEditedName(client.name);
    setEditedTelefone(client.telefone);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (client: Client) => {
      console.error("Data: ",client);

      // @ts-ignore
      return await clientRoutes.updateClient(clientToEdit?.id_client, client);
    },
    onSuccess: async () => {
      toast.success("Produto editado com sucesso!");
      await queryClient.invalidateQueries();
    },
    onError: (error) => {
      console.error("Erro: ",error);
      toast.error("Erro ao editar Clientes");
    },
  });

  const onSubmit = async (client: Client) => {
    await handleSaveEdit.mutate(client);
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
                    {client.telefone || "Não tem telefone"}
                  </td>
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
            <h2 className="text-lg font-semibold mb-4">Selecionar Cliente</h2>
            <div className="mb-4">
              <label
                htmlFor="clientSelect"
                className="block text-sm font-medium text-gray-700"
              >
                Selecione um Cliente
              </label>
              <select
                id="clientSelect"
                value={selectedClientId || ""}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="" disabled>
                  Escolha um cliente
                </option>
                {clients.map((client) => (
                  <option key={client.id_client} value={client.id_client}>
                    {client.name}
                  </option>
                ))}
              </select>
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
                onClick={handleSelectClient}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600"
              >
                Selecionar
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
                <input
                  id="editName"
                  value={editedName}
                  {...register('name')}
                  onChange={(e) => setEditedName(e.target.value)}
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
                <input
                  id="editTelefone"
                  type="number"
                  value={editedTelefone || ""}
                  {...register('telefone')}
                  onChange={(e) => setEditedTelefone(e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.telefone && (
                  <p className="text-red-500 text-sm">
                    {errors.telefone.message}
                  </p>
                )}
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600"
                >
                  {handleSaveEdit.isPending ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
