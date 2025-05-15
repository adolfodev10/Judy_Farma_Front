import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import SearchInput from "@/components/shadcn/ui/search-input";
import { Table } from "@/components/shadcn/ui/table";
import { cn } from "@/lib/utils";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export const Vendas = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const atualYear = new Date().getFullYear();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<IProduct | null>(
    null
  );
  const [saleQuantity, setSaleQuantity] = useState<number>(0);

  const { user } = useAuthStore();
  const username = user?.name ?? "";

  const { data: products } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const deleteProduct = async (id: string) => {
    await productRoutes.deleteProduct(id);
    queryClient.invalidateQueries();
    if (id) {
      toast.success("Produto excluído com sucesso!");
    } else {
      toast.error("Erro ao excluir produto!");
    }
  };

  const handleSellProduct = async () => {
    if (!selectedProductId) return;

    try {
      const newQuantity = Number(selectedProductId.quantity) - saleQuantity;
      await productRoutes.updateProduct(selectedProductId.id_product, {
        ...selectedProductId,
        quantity: newQuantity.toString(),
      });
      toast.success("Produto vendido com sucesso!");
      setIsModalOpen(false);
      setSelectedProductId(null);
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error("Erro ao vender produto!");
      console.error(error);
    }
  };

  if (products?.length === 0)
    return (
      <div className="p-4 w-full">
        <Button className="bg-teal-600 mb-4" onClick={() => navigate("/begin")}>
          Cadastrar Produto
        </Button>
        <p className="text-center text-sm text-red-500">
          Nenhum produto vendido encontrado.
        </p>
      </div>
    );

  return (
    <div className="bg-white w-full max-w-screen overflow-x-auto p-4 rounded-lg shadow-lg mb-6">
      <div className="flex flex-col  md:flex-row md:justify-between md:items-center gap-4 mb-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Pesquisar Produtos"
        />
        <Button
          className="bg-teal-600 text-xs sm:text-sm"
          onClick={() => navigate("/begin")}
        >
          Cadastrar Produto
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-[800px] w-full divide-y divide-gray-200">
          <thead>
            <tr className="text-center text-xs sm:text-sm">
              <th className="py-2">Nome</th>
              <th className="py-2">Preço</th>
              <th className="py-2">Quantidade</th>
              <th className="py-2">Descrição</th>
              <th className="py-2">Data Cadastrada</th>
              <th className="py-2">Data de Validade</th>
              <th className="py-2">Estado</th>
              <th className="py-2">Acções</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products?.map((e: IProduct) => (
              <tr key={e.id_product} className="text-center text-xs sm:text-sm">
                <td className="px-2 py-1">{e.name_product}</td>
                <td>{e.price + " Kz"}</td>
                <td>{e.quantity}</td>
                <td>{e.description || "Sem Descrição"}</td>
                <td>{format(new Date(e.created_at), "dd/MM/yyyy - H:m")}</td>
                <td>{e.date_validate}</td>
                <td>
                  <span
                    className={cn(
                      "px-2 py-1 rounded-md text-xs",
                      e.date_validate < atualYear.toString()
                        ? "bg-red-200 text-red-600"
                        : "bg-yellow-200 text-yellow-600"
                    )}
                  >
                    {e.date_validate < atualYear.toString()
                      ? "Expirou"
                      : "A Prazo"}
                  </span>
                </td>
                <td className="flex justify-center items-center space-x-2 py-2">
                  {e.date_validate < atualYear.toString() ? (
                    <button
                      onClick={() => deleteProduct(e.id_product)}
                      className="bg-red-100 p-2 rounded-md hover:bg-red-200"
                    >
                      <Trash2Icon className="text-red-900 size-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedProductId(e);
                        setSaleQuantity(Number(e.quantity) || 0);
                        setIsModalOpen(true);
                      }}
                      type="button"
                      className="bg-green-500 text-white px-2 py-1 rounded-md text-xs"
                    >
                      Vender
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      {isModalOpen && selectedProductId && (
        <section className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-md rounded-lg p-4 space-y-3 shadow-lg">
            <h2 className="text-center text-lg font-semibold">Vender Produto</h2>
            <div key={selectedProductId.id_product} className="space-y-2">
              <label htmlFor="name" className="text-gray-800 text-sm">
                Nome do Produto
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProductId.name_product}
              />
              <label htmlFor="price" className="text-gray-800 text-sm">
                Preço
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProductId.price + " Kz"}
              />
              <label htmlFor="quantity" className="text-gray-800 text-sm">
                Quantidade
              </label>
              <Input
                type="number"
                className="border border-gray-500"
                min={1}
                max={selectedProductId.quantity}
                value={saleQuantity}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (
                    selectedProductId.quantity &&
                    value <= Number(selectedProductId.quantity)
                  ) {
                    setSaleQuantity(value);
                  }
                }}
              />
              {saleQuantity < 1 && (
                <p className="text-red-500 text-xs">
                  Quantidade deve ser maior que 0
                </p>
              )}
              <label htmlFor="description" className="text-gray-800 text-sm">
                Descrição
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProductId.description}
              />
              <label htmlFor="date_validate" className="text-gray-800 text-sm">
                Data de Validade
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProductId.date_validate}
              />
              <label htmlFor="user_id" className="text-gray-800 text-sm">
                Vendedor
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={username}
              />
            </div>

            <div className="flex gap-2 justify-end mt-4">
              <Button
              variant={"secondary"}
                onClick={() => setIsModalOpen(false)}
                className="text-xs"
              >
                Fechar
              </Button>

              <Button
                onClick={() => {
                  handleSellProduct();
                  setSaleQuantity(Number(selectedProductId.quantity) || 0);
                  setIsModalOpen(false);
                }}
                className="bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-2 py-1 rounded-md text-xs"
                disabled={
                  saleQuantity < 1 ||
                  saleQuantity > Number(selectedProductId.quantity)
                }
              >
                Vender
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
