import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productRoutes } from "@/modules/services/api/routes/product";
import { Button } from "@/components/shadcn/ui/button";
import { useState } from "react";
import { stockRoutes } from "@/modules/services/api/routes/stock";
import { toast } from "sonner";
import { Table } from "@/components/shadcn/ui/table";
import { useNavigate } from "react-router-dom";
import { Label } from "@/components/shadcn/ui/label";
import { Input } from "@/components/shadcn/ui/input";
import { useForm } from "react-hook-form";
import { format } from "date-fns";

export const BeginPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { register, handleSubmit } = useForm<IProduct>({
    defaultValues: {
      name_product: "",
      description: "",
      price: "",
      quantity: "",
      date_validate: "",
      user_id: "",
    },
  });

  const fetchProducts = useQuery({
    queryKey: ["fetchProducts"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const handleSave = async (data: IProduct) => {
    if (!data.name_product || !data.description) {
      toast.error("Todos os campos são obrigatórios.");
      return;
    }
    const productData = {
      ...data,
      user_id: data.user_id || "",
    };

    if (data?.id_product) {
      productData.id_product = data.id_product;
    }

    try {
      await stockRoutes.createProduct(productData);
      setIsModalOpen(false);
      toast.success("Produto adicionado ao estoque com sucesso!");
      queryClient.invalidateQueries();
    } catch (error: any) {
      if (error.response.data.statusCode === 400) {
        toast.error("Verifique se está tudo preenchido e tente novamente!");
      } else {
        toast.error("Erro ao adicionar produto ao estoque");
      }
      console.error(error);
    }
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    //@ts-ignore
  };

  const handleDelete = async (id_product: string) => {
    try {
      await stockRoutes.deleteProduct(id_product);
      toast.success("Produto eliminado do estoque com sucesso!");
      queryClient.invalidateQueries();
    } catch (error) {
      if ((error as any)?.status === 400) {
        return toast.error(
          (error as any)?.response?.data?.error || "Erro desconhecido"
        );
      } else if ((error as any)?.response?.status === 404)
        return toast.error(
          (error as any)?.response.data.error || "Erro desconhecido"
        );
      else if ((error as any)?.response?.status === 500)
        return toast.error(
          (error as any)?.response.data.error || "Erro desconhecido"
        );
      else if ((error as any)?.response?.status === 401)
        return toast.error(
          (error as any)?.response.data.error || "Erro desconhecido"
        );
      else if ((error as any)?.response?.status === 403)
        return toast.error(
          (error as any)?.response.data.error || "Erro desconhecido"
        );

      toast.error("Erro ao apagar produto do estoque");
      console.error("Erro ao apagar produto do estoque", error);
    }
  };
  console.log(fetchProducts.data);

  if (fetchProducts.data?.length === 0)
    return (
      <>
        <div className="my-5">
          <Button className="bg-teal-600">Adicionar Produtos</Button>
        </div>
        <div>
          <p className="text-center mt-4">
            Nenhum produto adicionado ao estoque
          </p>
        </div>
      </>
    );

  return (
    <>
      <div className="bg-white w-full md:w-[95%] lg:w-full max-w-full p-4 rounded-lg shadow-lg mb-6">
        <div className="md:flex md:m-auto justify-between items-center sm:flex-wrap lg:flex sm:flex">
          <h2 className="lg:text-lg md:text-sm sm:text-xs text-xs font-medium mb-4 text-center">
            Produtos Disponíveis no Estoque
          </h2>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-teal-600 mb-4 text-xs lg:text-sm md:text-sm sm:text-xs"
          >
            Adicionar Produtos
          </Button>
          {fetchProducts.data?.length > 0 && (
            <div className="md:flex  items-center sm:flex-wrap lg:flex sm:flex">
              <Button
                onClick={() => navigate("/venda")}
                className="bg-teal-900 mb-4 text-xs lg:text-sm md:text-sm sm:text-xs"
              >
                Vender Produtos
              </Button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full divide-y divide-gray-200">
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
                  Data Cadastrada
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data de Expiração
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
                    {format(new Date(product.created_at), "dd/MM/yyyy - H:m")}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {format(new Date(product.date_validate), "dd/MM/yyyy")}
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
          </Table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h1 className="text-lg font-semibold mb-4">
              Cadastrar Produto ao Estoque
            </h1>
            <div className="flex w-full bg-gray-50 items-center justify-around gap-2">
              <form
                onSubmit={handleSubmit(handleSave)}
                className="flex w-full m-auto flex-col gap-6 md:gap-4 p-4 md:p-6"
              >
                <div className="flex flex-col gap-3 md:gap-5 lg:w-1/3 w-full md:w-1/2 md:m-auto">
                  <Label htmlFor="name" className="text-gray-500">
                    Nome do Produto
                  </Label>
                  <Input
                    type="text"
                    id="name"
                    {...register("name_product", {
                      required: "Nome do produto é obrigatório",
                    })}
                    className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                    placeholder="Nome do Produto"
                  />
                  <Label htmlFor="price" className="text-gray-500">
                    Preço
                  </Label>
                  <Input
                    type="text"
                    id="price"
                    min={100}
                    {...register("price", { required: "Preço é obrigatório" })}
                    className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                    placeholder="Preço"
                  />
                  <Label htmlFor="quantity" className="text-gray-500">
                    Quantidade
                  </Label>
                  <Input
                    type="text"
                    step="0"
                    id="quantity"
                    min={1}
                    {...register("quantity")}
                    className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                    placeholder="Quantidade"
                  />
                  <Label htmlFor="description" className="text-gray-500">
                    Descrição
                  </Label>

                  <Input
                    id="description"
                    type="text"
                    {...register("description", {
                      required: "Descrição é obrigatória",
                    })}
                    className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                    placeholder="Descrição"
                  />
                  <Label htmlFor="date" className="text-gray-500">
                    Data de Validade
                  </Label>
                  <Input
                    type="date"
                    id="date"
                    step="0.01"
                    {...register("date_validate", {
                      required: "Data de Validade é Obrigatória",
                    })}
                    className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  />
                  <Button
                    onClick={() => setIsModalOpen(false)}
                    className="w-full  p-2 border-none hover:scale-105 transition-all rounded-md bg-red-700 text-white cursor-pointer"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="w-full  p-2 border-none hover:scale-105 transition-all rounded-md bg-teal-700 text-white cursor-pointer"
                  >
                    Salvar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
