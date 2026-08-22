import { funcaoRoutes } from "@/api/routes/funcao";
import { ModalCreateProduct } from "@/components/modal-create-product";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";

import { addProductRoutes } from "@/modules/services/api/routes/product/add";
import { stockRoutes } from "@/modules/services/api/routes/stock";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { queryClient } from "@/query-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  PencilIcon,
  PlusCircle,
  PlusSquareIcon,
  Printer,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  id_stock: z.string().uuid().optional(),
  name: z.string().min(3),
  description: z.string().min(4),
  price: z.string(),
  quantity: z.string(),
  date_validate: z.coerce.date(),
  user_id: z.string().uuid().optional(),
});

type CreateProductFormValues = z.infer<typeof schema>;

export const StockPage = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();
  const [, setStockToEdit] = useState<Stock | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isModalProductOpen, setIsModalProductOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schema),
  });

  const { data: Estoque } = useQuery({
    queryKey: ["estoque"],
    queryFn: async () => {
      const response = await stockRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const handleRegisterProduct = () => {
    setIsModalProductOpen(true);
  };

  function mapStockToProduct(stock: Stock): IProduct {
    const expired = new Date(stock.date_validate) < new Date();
    return {
      id_product: stock.id_stock ?? "",
      name_product: stock.name,
      description: stock.description ?? "",
      price: String(stock.price),
      quantity: String(stock.quantity),
      user_id: stock.user_id ?? "",
      date_validate: new Date(stock.date_validate),
      status: expired ? "EXPIRADO" : "VENDENDO",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  const handleDelete = async (id_stock: string) => {
    try {
      await stockRoutes.deleteProduct(id_stock);
      toast.success("Produto eliminado do estoque com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["estoque"] });
    } catch (error: any) {
      const message = error?.response?.data?.error || "Erro desconhecido";
      toast.error(message);
      console.error("Erro ao apagar produto do estoque", error);
    }
  };

  const deletedProduct = async (p: string) => {
    const response = await stockRoutes.deleteProduct(p);
    return response;
  };

  const handleAddInVenda = async (s: Stock) => {
    try {
      const product = mapStockToProduct(s);
      const response = await addProductRoutes.AddProduct(product);
      if (response) {
        toast.success("Produto adicionado à venda com sucesso!");
        deletedProduct(s.id_stock);
        await queryClient.invalidateQueries({ queryKey: ["estoque"] });
      }
    } catch (error) {
      console.error("Erro ao adicionar produto à venda:", error);
      toast.error("Erro ao adicionar produto à venda.");
    }
  };

  const totalEntrada =
    Estoque?.reduce((acc: number, s: Stock) => {
      const price = Number(s.price) || 0;
      const quantity = Number(s.quantity) || 0;
      const quantityOut =
        Number(
          (s as Stock & { quantity_out?: string | number }).quantity_out ??
            "0",
        ) || 0;
      return acc + price * (quantity - quantityOut);
    }, 0) ?? 0;

  const totalSaida =
    Estoque?.reduce((acc: number, s: Stock) => {
      const price = Number(s.price) || 0;
      const quantityOut =
        parseFloat(
          String(
            (s as Stock & { quantity_out?: string | number }).quantity_out ??
              "0",
          ),
        ) || 0;
      return acc + price * quantityOut;
    }, 0) ?? 0;

  const total = Estoque?.reduce((acc: number, s: Stock) => {
    const price: number = parseFloat(s.price) || 0;
    const quantity: number = parseFloat(s.quantity) || 0;
    return acc + price * quantity;
  }, 0);

  const { data: funcoes } = useQuery({
    queryKey: ["funcoes"],
    queryFn: () => funcaoRoutes.getAll(),
  });

  const funcaoDoUsuario =
    funcoes && Array.isArray(funcoes)
      ? funcoes.find((funcao) => funcao.id_funcao === user?.id_funcao)
      : funcoes && funcoes.id_funcao === user?.id_funcao
      ? funcoes
      : undefined;

  const role = funcaoDoUsuario?.name_funcao?.toUpperCase();

  const onSubmit = async (data: CreateProductFormValues) => {
    handleSaveEdit.mutate({
      id_product: data.id_stock!,
      name_product: data.name,
      description: data.description,
      price: data.price,
      quantity: data.quantity,
      date_validate: data.date_validate,
      created_at: new Date().toISOString(),
      status: "NAO_VENDIDO",
      updated_at: new Date().toISOString(),
      user_id: data.user_id ?? "",
    });
  };

  const handleEdit = (s: Stock) => {
    setStockToEdit(s);
    setValue("id_stock", s.id_stock);
    setValue("name", s.name);
    setValue("description", s.description ?? "Sem Descrição");
    setValue("price", s.price);
    setValue("quantity", s.quantity);
    setValue("date_validate", s.date_validate);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (p: IProduct) => {
      const { id_product, ...data } = p;
      return await stockRoutes.updateProduct(id_product, data);
    },
    onSuccess: async () => {
      toast.success("Produto Editado com Sucesso!");
      await queryClient.invalidateQueries();
      setIsEditModalOpen(false);
    },
    onError: () => {
      toast.error("Erro ao editar produto e estoque");
    },
  });

  const handlePrint = () => {
    if (!Estoque || Estoque.length === 0) return;

    const total = Estoque?.reduce((acc: number, s: Stock) => {
      const price: number = parseFloat(s.price) || 0;
      const quantity: number = parseFloat(s.quantity) || 0;
      return acc + price * quantity;
    }, 0);

    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("", "", "width=1500,height=700");

    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
          <title>Lista de Produtos Em Estoque</title>
          <style>
            table {
              width: 100%;
              border-collapse: collapse;
            }
              th, td {
              border: 1px solid black;
              padding: 8px;
              font-size: 12px;
              }
              #acao{
              display:none;
              }
              th {
              background-color: #f0f0f0;
              }
              .total-container {
                margin-top: 20px;
                font-size: 14px;
                font-weight: bold;
              }
          </style>
          </head>
          <body>
          <h2>Lista de Produtos em estoque</h2>
            ${content}
            <div class="total-container">
             Total Geral (Preco x Quantidade): ${total.toLocaleString("pt-PT", {
               style: "currency",
               currency: "AOA",
             })}
            </div>
          </body>
        </html> 
        `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  return (
    <>
      {role === "ADMINISTRADOR" && (
        <>
          <div className="flex gap-2 items-center justify-between">
            <Button
              onClick={handlePrint}
              className="font-thin bg-black text-white flex items-center justify-between"
            >
              Imprimir
              <Printer />
            </Button>
            <Button
              onClick={handleRegisterProduct}
              className="font-thin bg-black text-white flex items-center justify-between"
            >
              <PlusCircle />
              Cadastrar
            </Button>
          </div>
        </>
      )}
      {/* Formulário de Adição e Retirada de Produtos */}
      <div ref={printRef}>
        <>
          <Table className="py-4 my-4 overflow-x-auto w-full">
            <TableHeader className="font-bold">
              <TableRow className="font-bold">
                <TableHead className="text-xs">Nº</TableHead>
                <TableHead className="text-xs">Nome</TableHead>
                <TableHead className="text-xs">Descrição</TableHead>
                <TableHead className="text-xs">Preço</TableHead>
                <TableHead className="text-xs">Quantidade</TableHead>
                <TableHead className="text-xs">Data de Validade</TableHead>
                <TableHead className="text-xs">Status</TableHead>
                <TableHead className="text-xs">Data de Criação</TableHead>
                <TableHead className="text-xs">Data de Atualização</TableHead>
                {role === "ADMINISTRADOR" && (
                  <TableHead id="acao" className="text-xs">
                    Acções
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs">
              {Estoque?.map((s: Stock, index: number) => (
                <TableRow key={s.id_stock}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>{s.description}</TableCell>
                  <TableCell>{s.price}</TableCell>
                  <TableCell>{s.quantity}</TableCell>
                  <TableCell>
                    {new Date(s.date_validate)
                      .toLocaleDateString("pt-PT")
                      ?.slice(0, 10)}
                  </TableCell>
                  <TableCell>{s.status}</TableCell>
                  <TableCell>
                    {new Date(s.created_at)
                      .toLocaleDateString("pt-PT")
                      ?.slice(0, 10)}
                  </TableCell>
                  <TableCell>
                    {new Date(s.updated_at)
                      .toLocaleDateString("pt-PT")
                      ?.slice(0, 10)}
                  </TableCell>
                  {role === "ADMINISTRADOR" && (
                    <TableCell id="acao" className="flex gap-3">
                      <Button
                        onClick={() => handleEdit(s)}
                        title={`Editar ${s.name}`}
                        className="bg-yellow-500 text-white p-1 rounded-md text-sm"
                      >
                        <PencilIcon className="size-5" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(s.id_stock)}
                        title={`Eliminar ${s.name}`}
                        className="bg-red-500 text-white p-1 rounded-md text-sm"
                      >
                        <Trash2 className="size-5" />
                      </Button>
                      <Button
                        type="submit"
                        title={`Adicionar a farmácia`}
                        onClick={() => handleAddInVenda(s)}
                        className="bg-black text-white p-1 rounded-md text-sm"
                      >
                        <PlusSquareIcon className="size-5" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      </div>
      <Pagination currentPage={1} totalPages={5} onPageChange={() => 2} />

      {role === "ADMINISTRADOR" && (
        <div className="bg-white p-4">
          <h2 className="text-lg font-semibold mb-4">Resumo do Estoque</h2>
          <section className="flex gap-2 justify-between p-2">
            <div className="flex flex-col justify-between">
              <div className="text-sm mb-3 font-thin text-gray-900">
                Total de Produtos Cadastrados:
                <span className="font-bold ml-1">{Estoque?.length}</span>
              </div>
              <div className="text-sm mb-3 font-thin text-gray-900">
                Valor Total do Estoque:
                <span className="font-bold ml-1">
                  {total?.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </span>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div className="text-sm mb-3 font-thin text-gray-900">
                Entradas:
                <span className="font-bold ml-1">
                  {totalEntrada?.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </span>
              </div>
              <div className="text-sm mb-3 font-thin text-gray-900">
                Saídas:
                <span className="font-bold ml-1">
                  {totalSaida?.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </span>
              </div>
            </div>
          </section>
        </div>
      )}
      {isModalProductOpen && (
        <ModalCreateProduct open onClose={() => setIsModalProductOpen(false)} />
      )}
      {isEditModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Editar Produto</h2>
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
                  htmlFor="editDescricao"
                  className="block text-sm font-medium text-gray-700"
                >
                  Descrição
                </label>
                <Input
                  id="editDescricao"
                  type="text"
                  {...register("description")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.description && (
                  <p className="text-red-500 text-sm">
                    {errors.description.message}
                  </p>
                )}
              </div>
              <div className="mb-4">
                <label
                  htmlFor="editPreco"
                  className="block text-sm font-medium text-gray-700"
                >
                  Preço
                </label>
                <Input
                  id="editPreco"
                  {...register("price")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.price && (
                  <p className="text-red-500 text-sm">{errors.price.message}</p>
                )}
              </div>
              <div className="mb-4">
                <label
                  htmlFor="editQuantidade"
                  className="block text-sm font-medium text-gray-700"
                >
                  Quantidade
                </label>
                <Input
                  id="editQuantidade"
                  {...register("quantity")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.quantity && (
                  <p className="text-red-500 text-sm">
                    {errors.quantity.message}
                  </p>
                )}
              </div>
              <div className="mb-4">
                <label
                  htmlFor="editDate"
                  className="block text-sm font-medium text-gray-700"
                >
                  Data de Validade
                </label>
                <p className="block text-xs font-thin text-gray-800 ">
                  * Coloque a data correcta!
                </p>
                <Input
                  type="date"
                  id="editDate"
                  {...register("date_validate")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.date_validate && (
                  <p className="text-red-500 text-sm">
                    {errors.date_validate.message}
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
    </>
  );
};
