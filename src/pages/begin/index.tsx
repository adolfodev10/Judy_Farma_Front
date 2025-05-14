import { useQuery } from "@tanstack/react-query";
import { productRoutes } from "@/modules/services/api/routes/product";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { stockRoutes } from "@/modules/services/api/routes/stock";
import { toast } from "sonner";

export const BeginPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchProducts = useQuery({
    queryKey: ["fetchProducts"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const handleDelete = async (id_product: string) => {
    try {
      await stockRoutes.deleteProduct(id_product);
      toast.success("Produto eliminado do estoque com sucesso!");
    } catch (error) {
      toast.error("Erro ao apagar produto do estoque");
      console.error("Erro ao apagar produto do estoque", error);
    }
  };

  return (
    <>
      <div className="flex justify-between my-5">
        <Button className="bg-teal-600">Adicionar Produtos</Button>
      </div>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nome
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Preço
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Descrição
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Quantidade
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {fetchProducts.data?.map((product: IProduct) => (
            <tr key={product.id_product}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {product.name_product}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {product.price}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {product.description || "Sem descrição"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {product.quantity}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex space-x-2">
                  <button className="bg-yellow-500 text-white p-1 rounded-md text-sm">
                    Editar
                  </button>
                  <button
                    type="button"
                    className="bg-red-500 text-white p-1 rounded-md text-sm"
                    onClick={() => handleDelete(product.id_product)}
                  >
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Gerar Fatura</h2>
            <p className="mb-4">Produto: {fetchProducts.data}</p>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600"
              >
                Cancelar
              </button>
              <button
                type="button"
                // onClick={handleGenerateInvoice}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600"
              >
                Gerar Fatura
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
