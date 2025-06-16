import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import SearchInput from "@/components/shadcn/ui/search-input";
import { Table } from "@/components/shadcn/ui/table";
import { cn } from "@/lib/utils";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Vendas = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [saleQuantity, setSaleQuantity] = useState<number>(0);
  const [pendingSale, setPendingSale] = useState<{
    product: IProduct;
    quantity: number;
  } | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

  const atualYear = new Date().getFullYear();

  const { data: products } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const deleteProduct = async (id: string) => {
    try {
      await productRoutes.deleteProduct(id);
      toast.success("Produto excluído com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao excluir produto!");
    }
  };

  const savePDF = () => {
    console.log("Blob", pdfBlob);
    if (!pdfBlob) return;
    try {
      const filename = `FATURA_DA_JUDY_FARMA_${format(
        new Date(),
        "dd-MM-yyyy_ HH-mm"
      )}.pdf`;
      const file = new File([pdfBlob], filename, { type: "application/pdf" });
      setPdfBlob(file);
      console.log("Simulando criação de PDF...", file.name);
    } catch {
      toast.error("Erro ao gerar fatura!");
    }
  };

  const handleSellProduct = async (product: IProduct, quantity: number) => {
    const availableQty = Number(product.quantity);

    if (quantity <= 0 || quantity > availableQty) {
      toast.error("Quantidade inválida ou insuficiente!");
      return;
    }
    try {
      const newQuantity = availableQty - quantity;
      await productRoutes.updateProduct(product.id_product, {
        ...product,
        quantity: newQuantity.toString(),
      });
      toast.success("Produto vendido com sucesso!");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error("Erro ao vender produto!");
      console.error(error);
    }
  };

  if (products?.length === 0 || products === undefined) {
    return (
      <div className="p-4 w-full">
        <p className="text-center text-sm text-red-500">
          Nenhum produto encontrado.
        </p>
      </div>
    );
  }
  const filteredProducts = products?.filter((product: IProduct) =>
    product.name_product.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white w-full max-w-screen overflow-x-auto p-4 rounded-lg shadow-lg mb-6">
      <div className="flex flex-col  md:flex-row md:justify-between md:items-center gap-4 mb-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Pesquisar Produtos"
        />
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
            {filteredProducts?.map((e: IProduct) => {
              const date = new Date(e.date_validate);
              const year = date.getFullYear();
              const isExpired = year < atualYear;
              return (
                <tr
                  key={e.id_product}
                  className="text-center text-xs sm:text-sm"
                >
                  <td className="px-2 py-1">{e.name_product}</td>
                  <td>{e.price + " Kz"}</td>
                  <td>{e.quantity}</td>
                  <td>{e.description || "Sem Descrição"}</td>
                  <td>{format(new Date(e.created_at), "dd/MM/yyyy - H:m")}</td>
                  <td>{format(new Date(e.date_validate), "dd/MM/yyyy")}</td>
                  <td>
                    <span
                      className={cn(
                        "px-2 py-1 rounded-md text-xs",
                        isExpired
                          ? "bg-red-200 text-red-600"
                          : "bg-yellow-200 text-yellow-600"
                      )}
                    >
                      {isExpired ? "Expirou" : "A Prazo"}
                    </span>
                  </td>
                  <td className="flex justify-center items-center space-x-2 py-2">
                    {isExpired ? (
                      <button
                        onClick={() => deleteProduct(e.id_product)}
                        className="bg-red-100 p-2 rounded-md hover:bg-red-200"
                      >
                        <Trash2Icon className="text-red-900 size-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedProduct(e);
                          setSaleQuantity(1);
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
              );
            })}
          </tbody>
        </Table>
      </div>
      <p className="text-sm text-gray-400">
        * OBS.: O Medicamento só expira se passar do ano de validade!
      </p>
      {isModalOpen && selectedProduct && (
        <section className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-md rounded-lg p-4 space-y-3 shadow-lg">
            <h2 className="text-center text-lg font-semibold">
              Vender Produto
            </h2>
            <div key={selectedProduct.id_product} className="space-y-2">
              <label htmlFor="name" className="text-gray-800 text-sm">
                Nome do Produto
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProduct.name_product}
              />
              <label htmlFor="price" className="text-gray-800 text-sm">
                Preço
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={`${selectedProduct.price} Kz`}
              />
              <label htmlFor="quantity" className="text-gray-800 text-sm">
                Quantidade a Vender
              </label>
              <Input
                type="number"
                min={1}
                max={selectedProduct.quantity}
                value={saleQuantity}
                className="border border-gray-500"
                onChange={(e) => setSaleQuantity(Number(e.target.value))}
              />
              <label htmlFor="quantity" className="text-gray-800 text-sm">
                Quantidade Existente
              </label>

              <Input
                type="number"
                className="border border-gray-500"
                disabled
                value={selectedProduct.quantity}
              />
              <label htmlFor="description" className="text-gray-800 text-sm">
                Descrição
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProduct.description}
              />
              <label htmlFor="date_validate" className="text-gray-800 text-sm">
                Data de Validade
              </label>
              <Input
                className="border border-gray-500"
                disabled
                value={selectedProduct.date_validate}
              />
              <p className="text-gray-400 text-xs">
                * Toda venda que é feita, é retirada 14% de IVA!
              </p>
            </div>

            <div className="flex gap-2 justify-end mt-4">
              <Button
                variant={"secondary"}
                onClick={() => setIsModalOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>

              <Button
                className="bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-2 py-1 rounded-md text-xs"
                onClick={() => {
                  setPendingSale({
                    product: selectedProduct,
                    quantity: saleQuantity,
                  });
                  setIsPrinting(true);
                  setIsModalOpen(false);
                }}
                disabled={
                  saleQuantity < 1 ||
                  saleQuantity > Number(selectedProduct.quantity)
                }
              >
                Confirmar
              </Button>
            </div>
          </div>
        </section>
      )}

      {isPrinting && pendingSale && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <h2 className="text-center text-sm">Imprimir Fatura</h2>
            <p className="text-center text-sm">Deseja imprimir a fatura?</p>
            <div className="mt-2 flex justify-center items-center space-x-2">
              <button
                onClick={async () => {
                  savePDF();
                  await handleSellProduct(
                    pendingSale.product,
                    pendingSale.quantity
                  );
                  setPendingSale(null);
                  setIsPrinting(true);
                }}
                className="bg-teal-600 text-white px-4 py-2 rounded-md"
              >
                Imprimir
              </button>

              <button
                onClick={async () => {
                  await handleSellProduct(
                    pendingSale.product,
                    pendingSale.quantity
                  );
                  setPendingSale(null);
                  setIsPrinting(false);
                }}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-md"
              >
                Não
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
