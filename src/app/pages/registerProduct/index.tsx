import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { useMutation, useQuery } from "@tanstack/react-query";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useRef, useState } from "react";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/shadcn/ui/button";
import { Eye, PencilIcon, PlusCircle, Printer, Trash2 } from "lucide-react";
import { ModalCreateProduct } from "@/components/modal-create-product";
import { toast } from "sonner";
import { Card } from "@/components/shadcn/ui/card";
import { Select, SelectItem } from "@/components/shadcn/ui/select";
import { Label } from "@/components/shadcn/ui/label";
import { Input } from "@/components/shadcn/ui/input";
interface Product {
  id_product: string;
  name_product: string;
  description: string;
  price: string;
  quantity: string;
  date_validate: string;
  logo: string | null;
  status: "VENDIDO" | "NAO_VENDIDO";
  created_at: string;
  updated_at: string;
}

type ListProductProps = {
  produtos: Product[];
  onUpdate: () => void;
};

export const ProductRegisterPage = ({
  // produtos,
  onUpdate,
}: ListProductProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const printRef = useRef<HTMLDivElement>(null);

  const [isModalProductOpen, setIsModalProductOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isProductModalOpen,] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [products,] = useState<Product[]>([]);
  const [editedId] = useState("");
  const [editedName, setEditedName] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedDateValidate, setEditedDateValidate] = useState("");
  const [editedPrice, setEditedPrice] = useState<string | null>(null);
  const [editedQuantity, setEditedQuantity] = useState<string | null>(null);

  const { data: getAllProducts } = useQuery({
    queryKey: ["getAllProducts"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const handleRegisterProduct = () => {
    setIsModalProductOpen(true);
  };


  const handleDelete = async (productId: string) => {
    const deleteProduct = useMutation({
      mutationKey: ["deleteProduct"],
      mutationFn:  async () => {
        const response = await productRoutes.deleteProduct(productId);
        return response;
      },
       onError: () => {
      console.log("Erro: ", productToEdit?.id_product);
      toast.error("Erro ao eliminar produtos");
    },
    onSuccess: async () => {
      toast.success("Produto eliminado com sucesso!");
    },
  })
  console.log(deleteProduct);
  };


  const handlePrint = () => {
    if (!getAllProducts || getAllProducts.length === 0) return;

    interface ProductTotal {
      price: string;
      quantity: string;
    }

    const total = getAllProducts.reduce(
      (acc: number, product: ProductTotal) => {
        const price: number = parseFloat(product.price) || 0;
        const quantity: number = parseFloat(product.quantity) || 0;
        return acc + price * quantity;
      },
      0
    );

    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("", "", "width=1000,height=700");

    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
          <title>Lista de Produtos</title>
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
          <h2>Lista de Produtos</h2>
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

  const handleEdit = (products: Product) => {
    setProductToEdit(products);
    setEditedName(products.name_product);
    setEditedPrice(products.price);
    setEditedQuantity(products.quantity);
    setEditedDescription(products.description);
    setEditedDateValidate(products.date_validate);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (productToEdit) {
      try {
        await productRoutes.updateProduct(`${productToEdit.id_product}`, {
          id_product: editedId,
          name_product: editedName,
          price: String(editedPrice),
          quantity: String(editedQuantity),
          description: editedDescription ?? "",
          date_validate: editedDateValidate,
        });
        onUpdate();
        setIsEditModalOpen(false);
      } catch (error) {
        console.log(error);
        toast.error("Erro ao editar produto!");
      }
    }
  };

  if (!getAllProducts || getAllProducts.length === 0)
    return (
      <div className="text-center py-5 items-center flex justify-center m-auto text-red-500">
        Sem produtos cadastrados no momento!{" "}
      </div>
    );

  return (
    <>
      <div className="flex gap-2 items-center justify-between">
        <Button
          className="font-thin bg-black text-white flex items-center justify-between"
          onClick={handlePrint}
        >
          <Printer />
          Imprimir
        </Button>

        <Button
          className="font-thin bg-black text-white flex items-center justify-between"
          onClick={handleRegisterProduct}
        >
          <PlusCircle />
          Cadastrar
        </Button>
      </div>
      <div ref={printRef}>
        <Table className="py-4 my-4 overflow-x-auto w-full">
          <TableHeader className="font-bold">
            <TableRow className="font-bold">
              <TableHead className="text-xs">Nº</TableHead>
              <TableHead className="text-xs">Nome</TableHead>
              <TableHead className="w-[100px] text-xs">Descrição</TableHead>
              <TableHead className="w-[100px] text-xs">Preço</TableHead>
              <TableHead className="w-[100px] text-xs">Quantidade</TableHead>
              <TableHead className="w-[100px] text-xs">
                Data de Validade
              </TableHead>
              <TableHead className="w-[100px] text-xs">Status</TableHead>
              <TableHead className="w-[100px] text-xs">
                Data de Criação
              </TableHead>
              <TableHead className="w-[100px] text-xs">
                Data de Atualização
              </TableHead>
              <TableHead id="acao" className="w-[100px] text-xs">
                Acções
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-xs">
            {getAllProducts.map((product: Product, index: number) => (
              <TableRow key={product.id_product}>
                <TableCell>
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </TableCell>
                <TableCell>{product.name_product}</TableCell>
                <TableCell>{product.description}</TableCell>
                <TableCell>{product.price}</TableCell>
                <TableCell>{product.quantity}</TableCell>
                <TableCell>
                  {new Date(product.date_validate)
                    .toLocaleString("pt-PT")
                    ?.slice(0, 10)}
                </TableCell>
                <TableCell>{product.status}</TableCell>
                <TableCell>
                  {new Date(product.created_at)
                    .toLocaleString("pt-PT")
                    ?.slice(0, 10)}
                </TableCell>
                <TableCell>
                  {new Date(product.updated_at)
                    .toLocaleString("pt-PT")
                    ?.slice(0, 10)}
                </TableCell>
                <TableCell id="acao" className="flex gap-3">
                  <Button
                    onClick={() => handleEdit(product)}
                    title={`Editar ${product.name_product}`}
                    className="bg-yellow-500 text-white p-1 rounded-md text-sm"
                  >
                    <PencilIcon className="size-5" />
                  </Button>
                  <Button
                    onClick={() => {
                      console.log("ID: ", product.id_product);
                      handleDelete(product.id_product)
                    }}
                    title={`Eliminar ${product.name_product}`}
                    className="bg-red-500 text-white p-1 rounded-md text-sm"
                  >
                    <Trash2 className="size-5" />
                  </Button>
                  <Button
                    title={`Ver detalhe do ${product.name_product}`}
                    className="text-white bg-blue-500 p-1 rounded-md text-sm"
                  >
                    <Eye className="size-5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={Math.ceil(getAllProducts.length / itemsPerPage)}
        onPageChange={setCurrentPage}
      />
      {isModalProductOpen && (
        <ModalCreateProduct open onClose={() => setIsModalProductOpen(false)} />
      )}

      {isProductModalOpen && (
        <Card>
          <div>
            <h2>Selecionar Produto</h2>
            <div>
              <label htmlFor="">Selecione um Produto</label>
              <Select>
                <SelectItem value="" disabled>
                  <option value="">Escolha um produto</option>
                  {products.map((p) => (
                    <option key={p.id_product} value={p.id_product}>
                      {p.name_product}
                    </option>
                  ))}
                </SelectItem>
              </Select>
            </div>
            <div>
              <Button>Fechar</Button>
              <Button>Selecionar</Button>
            </div>
          </div>
        </Card>
      )}

      {isEditModalOpen && (
        <Card className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Editar Produto</h2>
            <div className="mb-4">
              <Label 
              htmlFor="editName"
              className="block text-sm font-medium text-gray-700"
              >
                Nome
                </Label>
              <Input 
              id="editName"
              value={editedName}
              onChange={(e)=> setEditedName(e.target.value)}
              className=""
              />
            </div>
            <div className="mb-4">
              <Label 
              htmlFor="editPrice"
              className="block text-sm font-medium text-gray-700"
              >
                Preço
                </Label>
              <Input
              id="editPrice"
              type="number"
              value={editedPrice ?? ""}
              onChange={(e)=> setEditedPrice(e.target.value)}
              className=""              
              />
            </div>
            <div className="mb-4">
              <Label 
              htmlFor="editQuantity"
              >
                Quantidade
                </Label>
              <Input 
              id="editQuantity"
              type="number"
              value={editedQuantity ?? ""}
              onChange={(e)=> setEditedQuantity(e.target.value)}
              className=""
               />
            </div>
            <div className="mb-4">
              <Label 
              htmlFor=""
              className=""
              >
                Descrição
                </Label>
              <Input 
              id="editDescription"
              type="text"
              value={editedDescription ?? ""}
              onChange={(e)=> e.target.value}
              className=""
               />
            </div>
            <div>
              <Label 
              htmlFor="editDateValidade"
              className=""
              >
                Data de Expiração
                </Label>
              <Input 
              id="editDateValidate"
              type="date"
              value={editedDateValidate ?? ""}
              onChange={(e)=>e.target.value}
              className=""
              />
              
            </div>
            <div className="flex justify-end py-3 space-x-2">
              <Button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600"
              >
                Cancelar
              </Button>
              <Button 
              type="button" 
              onClick={handleSaveEdit} 
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-500 hover:bg-teal-600"
              >
                Salvar
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
};
