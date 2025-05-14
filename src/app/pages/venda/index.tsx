import { Button } from "@/components/shadcn/ui/button";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

export const Vendas = () => {
  const navigate = useNavigate();

  const { data: products } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });


  if (products?.length === 0)
    return (
      <section className="">
        <div className="my-5">
          <Button className="bg-teal-600" onClick={() => navigate("/begin")}>
            Cadastrar Produto
          </Button>
        </div>
        <div className="">
          <p className="text-center mt-4">Nenhum produto vendido encontrado.</p>
        </div>
      </section>
    );

  return (
    <>
      <div className="bg-white p-4 rounded-lg shadow-lg mb-6">
        <div className="flex justify-between">
        <h2 className="text-lg font-semibold mb-4 text-center">
          Produtos Disponíveis
        </h2>
        <Button className="bg-teal-600" onClick={()=> navigate("/begin")}>
          Cadastrar Produto
        </Button>
        </div>


        <div className="overflow-x-auto">
          <table className="w-full divide-y overflow-hidden divide-gray-200">
            <thead>
              <tr>
                <th className="py-2 text-center text-sm">Nome</th>
                <th className="py-2 text-left text-sm ">Preço</th>
                <th className="px-2 py-2 text-left text-sm">Quantidade</th>
                <th className="px-2 py-2 text-left text-sm">Descrição</th>
                <th className="py-2 text-left text-sm">Data</th>
                <th className="py-2 text-left text-sm">Acções</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products?.map((e: IProduct) => (
                <tr key={e.id_product}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {e.name_product}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {e.price + " Kz"}
                  </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {e.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {e.description || "Sem Descrição"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {format(
                      new Date(e.created_at).toDateString(),
                      "dd/MM/yyyy - h:mm"
                    )}
                  </td>
                  <td className="flex m-auto py-4 text-center justify-center items-center space-x-2">
                    <button
                      type="button"
                      // onClick={() => handleRemoveProduct(p.id)}
                      className="bg-green-500 text-white px-2 py-1 rounded-md text-sm"
                    >
                      Vender
                    </button>
                    
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
