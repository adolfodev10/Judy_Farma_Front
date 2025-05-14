import { Button } from "@/components/shadcn/ui/button";
import SearchInput from "@/components/shadcn/ui/search-input";
import { Table } from "@/components/shadcn/ui/table";
import { cn } from "@/lib/utils";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export const Vendas = () => {
  const navigate = useNavigate();

  const atualYear = new Date().getFullYear();
  const [searchTerm, setSearchTerm] = useState("");
  //  const [filteredProducts, setFilteredProducts] = useState<IProduct>(); 

  const { data: products } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  

  if (products?.length === 0)
    return (
      <>
        <div className="my-5">
          <Button className="bg-teal-600" onClick={() => navigate("/begin")}>
            Cadastrar Produto
          </Button>
        </div>
        <div className="">
          <p className="text-center mt-4">Nenhum produto vendido encontrado.</p>
        </div>
      </>
    );

  return (
    <>
      <div className="bg-white w-full md:w-[95%] lg:w-full max-w-full p-4 rounded-lg shadow-lg mb-6">
        <div className="md:flex lg:flex md:m-auto justify-between items-center sm:flex-wrap sm:flex">
          <SearchInput
          value={searchTerm}
          onChange={(e)=> setSearchTerm(e.target.value)}
          placeholder="Pesquisar Produtos"
          />
          <Button
            className="bg-teal-600 mb-4 text-xs lg:text-sm md:text-sm sm:text-xs"
            onClick={() => navigate("/begin")}
          >
            Cadastrar Produto
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full divide-y overflow-hidden divide-gray-200">
            <thead>
              <tr className="text-center">
                <th className="py-2 text-sm">Nome</th>
                <th className="py-2 text-sm ">Preço</th>
                <th className="py-2 text-sm">Quantidade</th>
                <th className="py-2 text-sm">Descrição</th>
                <th className="py-2 text-sm">Data Cadastrada</th>
                <th className="py-2 text-sm">Data de Validade</th>
                <th className="py-2 text-sm">Estado</th>
                <th className="py-2 text-sm">Acções</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products?.map((e: IProduct) => (
                <tr key={e.id_product} className="text-center">
                  <td className="whitespace-nowrap text-sm text-gray-500">
                    {e.name_product}
                  </td>
                  <td className="whitespace-nowrap text-sm text-gray-500">
                    {e.price + " Kz"}
                  </td>
                  <td className=" whitespace-nowrap text-sm text-gray-500">
                    {e.quantity}
                  </td>
                  <td className="whitespace-nowrap text-sm text-gray-500">
                    {e.description || "Sem Descrição"}
                  </td>
                  <td className="whitespace-nowrap text-sm text-gray-500">
                    {format(new Date(e.created_at), "dd/MM/yyyy - H:m")}
                  </td>
                  <td className="whitespace-nowrap text-sm text-gray-500">
                    {e.date_validate}
                  </td>
                  <td className={"py-4 whitespace-nowrap text-sm "}>
                    <p
                      className={cn(
                        `${
                          e.date_validate < atualYear.toString()
                            ? "bg-red-200 text-red-600"
                            : "bg-yellow-200 text-yellow-600"
                        } whitespace-nowrap text-sm rounded-md`
                      )}
                    >
                      {e.date_validate && e.date_validate < atualYear.toString()
                        ? "Expirou"
                        : "A Prazo"}
                    </p>
                  </td>
                  <td className="flex m-auto py-4 text-center justify-center items-center space-x-2">
                    {e.date_validate < atualYear.toString() ? (
                      <button
                      type="button"
                      className="bg-red-100 p-2 rounded-md hover:bg-red-200"
                      >
                        <Trash2Icon className="text-red-900 size-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        // onClick={() => handleRemoveProduct(p.id)}
                        className="bg-green-500 text-white px-2 py-1 rounded-md text-sm"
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
      </div>
    </>
  );
};
