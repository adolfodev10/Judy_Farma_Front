import { Button } from "@/components/shadcn/ui/button";
import { CardContent } from "@/components/shadcn/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { vendaRoutes } from "@/modules/services/api/routes/vendas";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Printer, View } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";

export const Relatorios = () => {
  const { user } = useAuthStore();
  const printRef = useRef<HTMLDivElement>(null);
  const groupProductsByDate = (products: IProduct[]) => {
    return products.reduce((acc: Record<string, IProduct[]>, product) => {
      const dateKey = format(new Date(product.created_at), "dd/MM/yyyy");
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(product);
      return acc;
    }, {});
  };

  const { data: products } = useQuery({
    queryKey: ["produtos"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response;
    },
  });

  const handlePrintPDF = () => {
    if (!products || products.length === 0) return;
    interface ProductTotal {
      price: string;
      quantity: string;
    }

    const total = products.reduce((acc: number, product: ProductTotal) => {
      const price: number = parseFloat(product.price) || 0;
      const quantity: number = parseFloat(product.quantity) || 0;
      return acc + price * quantity;
    }, 0);

    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("", "", "width=1000,height=700");

    if (printWindow) {
      printWindow.document.writeln(`
        <html>
        <head>
          <title>Produtos Vendido Hoje</title>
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
        <p>Operador: ${user?.name}</p>
          <h2>Produto vendidos hoje ${new Date()
            .toLocaleDateString("pt-AO")
            .toString()}</h2>
          ${content}
          <div class="total-container">
          Total : ${total.toLocaleString("pt-PT", {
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
      if (printWindow.closed === false) {
        toast.warning("Não imprimiu o PDF");
      } else {
        toast.warning("Se imprimiu o PDF, estás de parabéns!");
      }
      printWindow.close();
    }
  };

  const grouped = products ? groupProductsByDate(products) : {};

  if (!products) {
    return (
      <>
        <div className="flex items-center justify-center m-auto">
          <p className="text-center my-4 text-md text-red-400">
            Nenhum Produto Encontrado
          </p>
        </div>
      </>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <p className="text-xl text-teal-700 font-semibold">
        {products?.length === 0 ? "Sem relatório diário" : "Relatório diário"}
      </p>
      {!products && (
        <Button className="text-white bg-black flex gap-2">
          <View className="size-4" />
          Ver
        </Button>
      )}
      {products?.length !== 0 && (
        <Button
          onClick={handlePrintPDF}
          className="bg-black text-white flex gap-2"
        >
          <Printer className="size-4" />
          Imprimir
        </Button>
      )}

      <div key={1} className="flex flex-col m-auto space-y-4 w-full">
        {Object.entries(grouped).map(([, group]) => {
          var data = new Date().toLocaleDateString("pt-AO").toString();
          if (data) {
            data = "Hoje";
          }
          return (
            <div ref={printRef} className="w-full flex m-auto">
              <Table className="py-4 flex m-auto overflow-x-auto">
                <CardContent key={data} className="space-y-2 w-full flex m-auto">
                  {group.map((product) => (
                    <div
                      key={product.id_product}
                      className="text-sm border-b pb-1 m-auto"
                    >
                      {/* <span>{generateCardCode(product)}</span> */}
                      <TableHeader className="font-bold w-full m-auto">
                        <TableRow className="font-bold">
                          <TableHead className="text-xs">Nome</TableHead>
                          <TableHead className="text-xs">Descrição</TableHead>
                          <TableHead className="text-xs">Preço</TableHead>
                          <TableHead className="w-[100px] text-xs">
                            Quantidade
                          </TableHead>
                          <TableHead className="w-[100px] text-xs">
                            Data de Validade
                          </TableHead>

                          <TableHead className="w-[100px] text-xs">
                            Data de Criação
                          </TableHead>
                          <TableHead className="w-[100px] text-xs">
                            Data de Atualização
                          </TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody className="text-xs">
                        {products?.map((product: Product) => (
                          <TableRow key={product.id_product}>
                            <TableCell>{product.name_product}</TableCell>
                            <TableCell>{product.description}</TableCell>
                            <TableCell>{product.price}</TableCell>
                            <TableCell>{product.quantity}</TableCell>
                            <TableCell>
                              {new Date(product.date_validate)
                                .toLocaleString("pt-PT")
                                ?.slice(0, 10)}
                            </TableCell>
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
                    </div>
                  ))}
                </CardContent>
              </Table>
            </div>
          );
        })}
      </div>
    </div>
  );
};
