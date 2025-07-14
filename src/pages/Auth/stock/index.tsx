import { Pagination } from "@/components/pagination";
import { Button } from "@/components/shadcn/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { stockRoutes } from "@/modules/services/api/routes/stock";
import { useQuery } from "@tanstack/react-query";
import { PencilIcon, PlusCircle, Printer, Trash2 } from "lucide-react";
import { useRef } from "react";

type Stock = {
  id: string;
  name_product: string;
  price: number;
  quantity: number;
  description: string;
  date_validate: string;
  status: string;
  created_at: string;
  updated_at: string;
};

interface StockTotal {
  price: string;
  quantity: string;
}

export const StockPage = () => {
  const printRef = useRef<HTMLDivElement>(null);

  const { data: Estoque } = useQuery({
    queryKey: ["estoque"],
    queryFn: async () => {
      const response = await stockRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const total = Estoque?.reduce((acc: number, s: StockTotal) => {
    const price: number = parseFloat(s.price) || 0;
    const quantity: number = parseFloat(s.quantity) || 0;
    return acc + price * quantity;
  }, 0);

  const handlePrint = () => {
    if (!Estoque || Estoque.length === 0) return;

    const total = Estoque?.reduce((acc: number, s: StockTotal) => {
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
      <div className="flex gap-2 items-center justify-between">
        <Button
          onClick={handlePrint}
          className="font-thin bg-black text-white flex items-center justify-between"
        >
          Imprimir
          <Printer />
        </Button>
        <Button className="font-thin bg-black text-white flex items-center justify-between">
          <PlusCircle />
          Cadastrar
        </Button>
      </div>

      {/* Formulário de Adição e Retirada de Produtos */}
      <div ref={printRef}>
        <Table className="py-4 my-4 overflow-x-auto w-full">
          <TableHeader className="font-bold">
            <TableRow className="font-bold">
              <TableHead className="text-xs">Nº</TableHead>
              <TableHead className="text-xs">Nome</TableHead>
              <TableHead className="w-[100px] text-xs">Descrição</TableHead>
              <TableHead className="w-[100px] text-xs">Preço</TableHead>
              <TableHead className="w-[100px] text-xs">Quantidade</TableHead>
              <TableHead className="w-[100px] text-xs">
                Data de Validade
              </TableHead>
              <TableHead className="w-[100px] text-xs">Status</TableHead>
              <TableHead className="w-[100px] text-xs">
                Data de Criação
              </TableHead>
              <TableHead className="w-[100px] text-xs">
                Data de Atualização
              </TableHead>
              <TableHead id="acao" className="w-[100px] text-xs">
                Acções
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-xs">
            {Estoque?.map((s: Stock, index: number) => (
              <TableRow key={s.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{s.name_product}</TableCell>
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
                <TableCell id="acao" className="flex gap-3">
                  <Button
                    // onClick={() => handleEdit(product)}
                    title={`Editar ${s.name_product}`}
                    className="bg-yellow-500 text-white p-1 rounded-md text-sm"
                  >
                    <PencilIcon className="size-5" />
                  </Button>
                  <Button
                    // onClick={() => handleDelete(product.id_product)}
                    title={`Eliminar ${s.name_product}`}
                    className="bg-red-500 text-white p-1 rounded-md text-sm"
                  >
                    <Trash2 className="size-5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination currentPage={1} totalPages={5} onPageChange={() => 2} />

      {/* Resumo do Estoque */}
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
                {total?.toLocaleString("pt-PT", {
                  style: "currency",
                  currency: "AOA",
                })}
              </span>
            </div>
            <div className="text-sm mb-3 font-thin text-gray-900">
              Saídas:
              <span className="font-bold ml-1">
                {total?.toLocaleString("pt-PT", {
                  style: "currency",
                  currency: "AOA",
                })}
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
