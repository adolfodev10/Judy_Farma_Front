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
  const [isEditModalSelected, setIsEditModalSelected] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { register, handleSubmit, reset } = useForm<IProduct>({
    defaultValues: {
      name_product: "",
      description: "",
      price: "",
      quantity: "",
      date_validate: new Date() ?? "",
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

  const handleEditProduct = async (data: IProduct) => {
    if (!data.name_product || !data.description) {
      toast.error("Todos os campos são obrigatórios.");
      return;
    }
    try {
      const productData = {
        ...data,
        user_id: data.user_id || "",
      };

      if (data?.id_product) {
        productData.id_product = data.id_product;
      }
      await stockRoutes.updateProduct(productData.id_product, productData);
      setIsEditModalSelected(false);
      toast.success("Produto editado com sucesso!");
      queryClient.invalidateQueries();
    } catch (error: any) {
      if (error.response.data.statusCode === 400) {
        toast.error("Verifique se está tudo preenchido e tente novamente!");
      } else {
        toast.error("Erro ao atualizar produto");
      }
      console.error(error);
    }
  };

  const handleSave = async (data: IProduct) => {
    if (!data.name_product || !data.description) {
      toast.error("Todos os campos são obrigatórios.");
      return;
    }
    try {
      const productData = {
        ...data,
        user_id: data.user_id || "",
      };

      if (data?.id_product) {
        productData.id_product = data.id_product;
      }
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

  const handleEdit = (id_product: string) => {
    const product = fetchProducts.data?.find(
      (product: IProduct) => product.id_product === id_product
    );
    if (product) {
      setIsEditModalSelected(true);
      reset({
        id_product: product.id_product,
        name_product: product.name_product,
        description: product.description,
        price: product.price,
        quantity: product.quantity,
        date_validate: product.date_validate.split("T")[0],
        user_id: product.user_id || "", // Garantir que user_id esteja definido
      });
      setIsEditModalSelected(true);
    }
  };

  const handleDelete = async (id_product: string) => {
    try {
      await stockRoutes.deleteProduct(id_product);
      toast.success("Produto eliminado do estoque com sucesso!");
      queryClient.invalidateQueries();
    } catch (error: any) {
      const message = error?.response?.data?.error || "Erro desconhecido";
      toast.error(message);
      console.error("Erro ao apagar produto do estoque", error);
    }
  };

  if (fetchProducts.data?.length === 0)
    return (
      <div className="p-4">
        <Button
          className="bg-teal-600 text-white w-full md:w-auto"
          onClick={() => setIsModalOpen(true)}
        >
          Adicionar Produtos
        </Button>
        <p className="text-center mt-4 text-sm text-red-500">
          Nenhum produto adicionado ao estoque
        </p>
      </div>
    );

  return (
    <>
      <div className="bg-white w-full max-w-full p-4 rounded-lg shadow-lg mb-6">
        <div className="flex flex-col md:flex-row  justify-between items-center gap-4 mb-4">
          <h2 className="text-sm md:text-lg font-medium  text-center  md:text-left">
            Produtos Disponíveis no Estoque
          </h2>
          <div className="flex flex-wrap gap-2 justify-center md:justify-end">
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-teal-600 text-white text-xs md:text-sm"
            >
              Adicionar Produtos
            </Button>
            {fetchProducts.data?.length > 0 && (
              <Button
                onClick={() => navigate("/venda")}
                className="bg-teal-900 text-white text-xs md:text-sm"
              >
                Vender Produtos
              </Button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="min-w-full text-sm divide-y divide-gray-200">
            <thead className="bg-gray-100 text-xs">
              <tr>
                {[
                  "Nome",
                  "Preço",
                  "Descrição",
                  "Quantidade",
                  "Data Cadastro",
                  "Data de Expiração",
                  "Ações",
                ].map((title) => (
                  <th
                    key={title}
                    className="px-4 py-2 text-left font-semibold text-gray-500 uppercase whitespace-nowrap"
                  >
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {fetchProducts.data?.map((product: IProduct) => (
                <tr key={product.id_product}>
                  <td className="px-4 py-3">{product.name_product}</td>
                  <td className="px-4 py-3">{product.price}</td>
                  <td className="px-4 py-3">
                    {product.description || "Sem descrição"}
                  </td>
                  <td className="px-4 py-3">{product.quantity}</td>
                  <td className="px-4 py-3">
                    {format(new Date(product.created_at), "dd/MM/yyyy - H:m")}
                  </td>
                  <td className="px-4 py-3">
                    {format(new Date(product.date_validate), "dd/MM/yyyy")}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product.id_product)}
                        className="bg-yellow-500 text-white px-2 py-1 rounded-md text-xs"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="bg-red-500 text-white px-2 py-1 rounded-md text-xs"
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
      {isEditModalSelected && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 px-4">
          <div className="bg-white w-full max-w-lg  p-6 rounded-lg shadow-xl">
            <h1 className="text-lg font-semibold mb-4 text-center">
              Editar Produto no Estoque
            </h1>
            <form
              onSubmit={handleSubmit(handleEditProduct)}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="name_product">Nome do Produto</Label>
                <Input
                  id="name_product"
                  {...register("name_product", {
                    required: true,
                  })}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Nome do Produto"
                />
              </div>
              <div>
                <Label htmlFor="price">Preço</Label>
                <Input
                  type="text"
                  id="price"
                  min={100}
                  {...register("price", { required: "Preço é obrigatório" })}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Preço"
                />
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  {...register("description")}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Descrição"
                />
              </div>
              <div>
                <Label htmlFor="quantity">Quantidade</Label>
                <Input
                  type="number"
                  id="quantity"
                  {...register("quantity")}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Quantidade"
                />
              </div>
              <div>
                <Label htmlFor="date_validate">Data de Expiração</Label>
                <Input
                  type="date"
                  id="date_validate"
                  {...register("date_validate")}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Data de Expiração"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="bg-teal-900 text-white text-xs md:text-sm"
                >
                  Editar
                </Button>
                <Button
                  onClick={() => {
                    setIsEditModalSelected(false);
                    reset();
                  }}
                  className="bg-red-600 text-white text-xs md:text-sm ml-2"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 px-4">
          <div className="bg-white w-full max-w-lg  p-6 rounded-lg shadow-xl">
            <h1 className="text-lg font-semibold mb-4 text-center">
              Cadastrar Produto ao Estoque
            </h1>
            <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
              <div>
                <Label htmlFor="name_product">Nome do Produto</Label>
                <Input
                  id="name_product"
                  {...register("name_product", {
                    required: true,
                  })}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Nome do Produto"
                />
              </div>
              <div>
                <Label htmlFor="price">Preço</Label>
                <Input
                  type="text"
                  id="price"
                  min={100}
                  {...register("price", { required: "Preço é obrigatório" })}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Preço"
                />
              </div>
              <div>
                <Label htmlFor="quantity">Quantidade</Label>
                <Input
                  type="text"
                  step="0"
                  id="quantity"
                  min={1}
                  {...register("quantity")}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Quantidade"
                />
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>

                <Input
                  id="description"
                  type="text"
                  {...register("description", {
                    required: "Descrição é obrigatória",
                  })}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                  placeholder="Descrição"
                />
              </div>
              <div>
                <Label htmlFor="date">Data de Validade</Label>
                <Input
                  type="date"
                  id="date"
                  step="0.01"
                  {...register("date_validate", {
                    required: "Data de Validade é Obrigatória",
                  })}
                  className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
                />
              </div>
              <div className="flex justify-between gap-2 pt-4">
                <Button
                  onClick={() => setIsModalOpen(false)}
                  className="hover:scale-105 transition-all w-full bg-red-600 text-white cursor-pointer"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="w-full p-2 border-none hover:scale-105 transition-all rounded-md bg-teal-700 text-white cursor-pointer"
                >
                  Salvar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
