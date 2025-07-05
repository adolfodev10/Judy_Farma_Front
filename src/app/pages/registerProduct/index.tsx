import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { useQuery } from "@tanstack/react-query";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useRef, useState } from "react";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/shadcn/ui/button";
import { Printer } from "lucide-react"; 
import { ModalCreateProduct } from "@/components/modal-create-product";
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

export const ProductRegisterPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const printRef = useRef<HTMLDivElement>(null);

  const [isModalProductOpen, setIsModalProductOpen] = useState(false);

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
          {/* <Icon /> */}
          Cadastrar
        </Button>
      </div>
      <div ref={printRef}>
        <Table className="py-4 mt-6">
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
    </>
  );
};
