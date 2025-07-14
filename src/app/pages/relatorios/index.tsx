import { Button } from "@/components/shadcn/ui/button";
import { Card, CardContent, CardHeader } from "@/components/shadcn/ui/card";
import { Switch } from "@/components/shadcn/ui/switch";
import { vendaRoutes } from "@/modules/services/api/routes/vendas";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Printer, View } from "lucide-react";
import { useState } from "react";

interface IProduct {
  id_product: string;
  name_product: string;
  price: number;
  quantity: number;
  description?: string;
  created_at: string;
  date_validate: string;
  user_name?: string;
}

export const Relatorios = () => {
  const [selectedProducts, setSelectedProducts] = useState<IProduct[]>([]);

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
    queryFn: vendaRoutes.getAll,
  });

  console.log("VEndas :", products);

  const isAnySwitchChecked = selectedProducts.length > 0;

  const generateCardCode = (product: IProduct): string => {
    const prefix = product.description;
    const number = `${product.product_id ?? "0"}`;
    const tipo = product.name_product ?? "";
    const date = format(new Date(product.created_at), "dd/MM/yyyy");
    return `${prefix}_${number}_${tipo}_${date}`;
  };

  const toggleProduct = (group: IProduct[], checked: boolean) => {
    setSelectedProducts((prev) => {
      const idsInGroup = group.map((p) => p.id_product);
      const alreadySelected = prev.filter((p) =>
        idsInGroup.includes(p.id_product)
      );

      if (checked && alreadySelected.length !== group.length) {
        const toAdd = group.filter(
          (p) => !prev.some((prevP) => prevP.id_product === p.id_product)
        );
        return [...prev, ...toAdd];
      } else {
        return prev.filter((p) => !idsInGroup.includes(p.id_product));
      }
    });
  };

  const isGroupSelected = (group: IProduct[]) =>
    group.every((product) =>
      selectedProducts.some((p) => p.id_product === product.id_product)
    );

  const handlePrintPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Relatório de Produtos Vendidos", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [
        [
          "Produto",
          "Preco",
          "Quantidade",
          "Operador",
          "Descricao",
          "Data de Venda",
          "Data de Validade",
        ],
      ],
      body: selectedProducts.map((product) => [
        product.name_product,
        `${product.price} Kz`,
        product.quantity,
        product.user_name || "Desconhecido",
        product.description || "Sem Descricao",
        format(new Date(product.created_at), "dd/MM/yyyy"),
        format(new Date(product.date_validate), "dd/MM/yyyy"),
      ]),
    });
    doc.save("relatorio-anual.pdf");
  };

  const grouped = products ? groupProductsByDate(products) : {};

  if (!products) {
    return (
      <>
      <div className="flex items-center justify-center m-auto">
      <p className="text-center my-4 text-md text-red-400">Nenhum Produto Encontrado</p>
      </div>
      </>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {isAnySwitchChecked && (
        <Button
          onClick={handlePrintPDF}
          className="bg-black text-white flex gap-2"
        >
          <Printer className="size-4" />
          Imprimir
        </Button>
      )}

      <div className="flex flex-col space-y-4">
        {Object.entries(grouped).map(([date, group]) => {
          const groupedSelect = isGroupSelected(group);
          return (
            <Card key={date} className="shadow-md border border-gray-200">
              <CardHeader className="flex items-center justify-between">
                <h3 className="text-base font-bold text-gray-700">
                  Data de Venda : {date}
                </h3>
                <Switch
                  checked={groupedSelect}
                  onCheckedChange={(checked) => toggleProduct(group, checked)}
                />
              </CardHeader>

              <CardContent className="space-y-2">
                {group.map((product) => (
                  <div
                    key={product.id_product}
                    className="text-sm border-b pb-1"
                  >
                    <span>{generateCardCode(product)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
      <p className="text-xl text-gray-700 font-semibold">Ver relatório Anual</p>
      <Button className="text-white bg-black flex gap-2">
        <View className="size-4" />
        Ver
      </Button>
    </div>
  );
};
