import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/shadcn";
import { Button } from "@/components/shadcn/ui/button";
import { DatePicker } from "@/components/shadcn/ui/date-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/shadcn";
import { vendaRoutes } from "@/modules/services/api/routes/vendas";
import { useQuery } from "@tanstack/react-query";
import {
  format,
  isWithinInterval,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Cog,
  DollarSign,
  LoaderCircle,
  Package,
  Printer,
  Search,
  ShoppingBag,
  View,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface CaixaStatus {
  isOpen: boolean;
  openingDate: string | null;
  initialValue: number;
  closingDate: string | null;
  totalVendas: number;
  totalReceita: number;
  dinheiroInicial: number;
  dinheiroFinal: number;
  vendasDinheiro: number;
  vendasCartao: number;
}

export const Relatorios = () => {
  const printRef = useRef<HTMLDivElement>(null);

  // Estados para relatórios
  const [selectedPeriod, setSelectedPeriod] = useState<
    "today" | "week" | "month" | "year" | "custom"
  >("today");
  const [searchTerm, setSearchTerm] = useState("");
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>();
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>();
  const [selectedMonth, setSelectedMonth] = useState<string>(
    format(new Date(), "yyyy-MM"),
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    format(new Date(), "yyyy"),
  );

  // Estados para fechamento de caixa
  const [showCashierModal, setShowCashierModal] = useState(false);
  const [cashierStatus, setCashierStatus] = useState<CaixaStatus>(() => {
    const saved = localStorage.getItem("caixaStatus");
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      isOpen: false,
      openingDate: null,
      initialValue: 0,
      closingDate: null,
      totalVendas: 0,
      totalReceita: 0,
      dinheiroInicial: 0,
      dinheiroFinal: 0,
      vendasDinheiro: 0,
      vendasCartao: 0,
    };
  });

  const [, setInitialValue] = useState<number>(0);
  const [cashInHand, setCashInHand] = useState<number>(0);
  const [cardSales, setCardSales] = useState<number>(0);

  const { data: products, isLoading } = useQuery({
    queryKey: ["produtos"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response;
    },
  });

  const filterByPeriod = (items: IProduct[]) => {
    const now = new Date();
    const today = startOfDay(now);

    switch (selectedPeriod) {
      case "today":
        return items.filter((p) => new Date(p.created_at) >= today);
      case "week":
        const weekAgo = subDays(now, 7);
        return items.filter((p) => new Date(p.created_at) >= weekAgo);
      case "month":
        const [year, month] = selectedMonth.split("-");
        const startMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endMonth = new Date(parseInt(year), parseInt(month), 0);
        return items.filter((p) => {
          const saleDate = new Date(p.created_at);
          return saleDate >= startMonth && saleDate <= endMonth;
        });
      case "year":
        const startYear = new Date(parseInt(selectedYear), 0, 1);
        const endYear = new Date(parseInt(selectedYear), 11, 31);
        return items.filter((p) => {
          const saleDate = new Date(p.created_at);
          return saleDate >= startYear && saleDate <= endYear;
        });
      case "custom":
        if (customStartDate && customEndDate) {
          return items.filter((p) => {
            const saleDate = new Date(p.created_at);
            return isWithinInterval(saleDate, {
              start: startOfDay(customStartDate),
              end: startOfDay(customEndDate),
            });
          });
        }
        return items;
      default:
        return items;
    }
  };

  const handleOpenCashier = () => {
    if (initialValue <= 0) {
      toast.error("Informe um valor inicial válido");
      return;
    }

    const newStatus = {
      ...cashierStatus,
      isOpen: true,
      openingDate: new Date().toISOString(),
      initialValue: initialValue,
      dinheiroInicial: initialValue,
    };

    setCashierStatus(newStatus);
    localStorage.setItem("caixaStatus", JSON.stringify(newStatus));
    toast.success("Caixa aberto com sucesso!");
    setInitialValue(0);
  };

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

   const handleCloseCashier = () => {
    if (!cashierStatus.isOpen) {
      toast.error("O caixa não está aberto");
      return;
    }

    const vendasPeriodo = filterByPeriod(products || []);

    const totalReceita = vendasPeriodo.reduce(
      (acc: number, p: any) => {
        return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
      },
      0,
    );

    const totalVendas = vendasPeriodo.length;

    const newStatus = {
      ...cashierStatus,
      isOpen: false,
      closingDate: new Date().toISOString(),
      totalVendas: totalVendas,
      totalReceita: totalReceita,
      dinheiroFinal: cashInHand,
      vendasDinheiro: cashInHand - cashierStatus.dinheiroInicial,
      vendasCartao: cardSales,
    };

    setCashierStatus(newStatus);
    localStorage.setItem("caixaStatus", JSON.stringify(newStatus));
    setShowCashierModal(false);
    toast.success("Caixa fechado com sucesso! Relatório gerado.");

    // Imprimir relatório de fechamento
    printCashierReport(newStatus);
  };

   const printCashierReport = (status: CaixaStatus) => {
    const printWindow = window.open("", "", "width=800,height=600");

    if (printWindow) {
      printWindow.document.writeln(`
        <html>
        <head>
          <title>Relatório de Fechamento de Caixa</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; text-align: center; }
            .header { text-align: center; margin-bottom: 30px; }
            .info { margin: 20px 0; padding: 15px; background: #f5f5f5; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            td { padding: 10px; border-bottom: 1px solid #ddd; }
            .total { font-size: 18px; font-weight: bold; color: #28a745; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>RELATÓRIO DE FECHAMENTO DE CAIXA</h1>
            <p>Data: ${format(new Date(), "dd/MM/yyyy HH:mm:ss")}</p>
          </div>
          
          <div class="info">
            <table>
              <tr><td><strong>Abertura do Caixa:</strong></td><td>${status.openingDate ? format(parseISO(status.openingDate), "dd/MM/yyyy HH:mm") : "-"}</td></tr>
              <tr><td><strong>Fechamento do Caixa:</strong></td><td>${status.closingDate ? format(parseISO(status.closingDate), "dd/MM/yyyy HH:mm") : "-"}</td></tr>
              <tr><td><strong>Total de Vendas:</strong></td><td>${status.totalVendas}</td></tr>
              <tr><td><strong>Receita Total:</strong></td><td class="total">${status.totalReceita.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}</td></tr>
            </table>
            
            <h3>Movimentação Financeira</h3>
            <table>
              <tr><td>Dinheiro Inicial:</td><td>${status.dinheiroInicial.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}</td></tr>
              <tr><td>Vendas em Dinheiro:</td><td>${status.vendasDinheiro.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}</td></tr>
              <tr><td>Vendas em Cartão:</td><td>${status.vendasCartao.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}</td></tr>
              <tr><td><strong>Dinheiro Final em Caixa:</strong></td><td class="total">${status.dinheiroFinal.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}</td></tr>
            </table>
          </div>
          
          <div class="footer">
            <p>Este relatório é uma comprovação de fechamento de caixa</p>
            <p>Emitido por Sistema de Gestão de Vendas</p>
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

  const handlePrintPDF = () => {
    if (!products || products.length === 0){
      toast.error("Sem relatório disponível");
      return;
    } 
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
      let periodoTexto = "";
       switch (selectedPeriod) {
        case "today":
          periodoTexto = "Hoje";
          break;
        case "week":
          periodoTexto = "Últimos 7 dias";
          break;
        case "month":
          periodoTexto = `Mês: ${format(parseISO(`${selectedMonth}-01`), "MMMM yyyy", { locale: ptBR })}`;
          break;
        case "year":
          periodoTexto = `Ano: ${selectedYear}`;
          break;
        case "custom":
          periodoTexto = `${customStartDate ? format(customStartDate, "dd/MM/yyyy") : ""} a ${customEndDate ? format(customEndDate, "dd/MM/yyyy") : ""}`;
          break;
      }
       printWindow.document.writeln(`
        <html>
        <head>
          <title>Relatório de Vendas</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { color: #333; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; font-size: 12px; }
            #acao { display:none; }
            th { background-color: #f8f9fa; font-weight: 600; }
            .total-container { 
              margin-top: 30px; 
              padding: 15px; 
              background-color: #f8f9fa; 
              border-radius: 8px; 
              font-size: 16px; 
              font-weight: bold; 
              text-align: right;
            }
            .date-group { 
              margin-top: 20px; 
              padding: 10px; 
              background-color: #f3f4f6; 
              border-radius: 6px; 
            }
          </style>
        </head>
        <body>
          <h2>Relatório de Vendas</h2>
          <p>Período: ${periodoTexto}</p>
          <p>Data de emissão: ${new Date().toLocaleDateString("pt-AO")} às ${new Date().toLocaleTimeString("pt-AO")}</p>
          ${content}
          <div class="total-container">
             Total: ${total.toLocaleString("pt-PT", {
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

  const filteredProducts = products ? filterByPeriod(products) : [];
  const grouped = products ? groupProductsByDate(products) : {};


  const totalVendas = filteredProducts?.length || 0;
  const totalReceita =
    filteredProducts?.reduce((acc: number, p: any) => {
      return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
    }, 0) || 0;
  let initialValue = totalReceita;
  const totalItens =
    filteredProducts?.reduce((acc: number, p: any) => {
      return acc + (parseFloat(p.quantity) || 0);
    }, 0) || 0;
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) =>
    (currentYear - i).toString(),
  );

  const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

   if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
            Relatórios e Caixa
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Visualize vendas e gerencie o fechamento do caixa
          </p>
        </div>
        <div className="flex gap-2">
          {!cashierStatus.isOpen ? (
            <Button
              onClick={() => setShowCashierModal(true)}
              className="bg-gradient-to-r text-white from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Abrir Caixa
            </Button>
          ) : (
            <Button
              onClick={() => setShowCashierModal(true)}
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Fechar Caixa
            </Button>
          )}

          {products?.length > 0 && (
            <Button
              onClick={handlePrintPDF}
              className="bg-gradient-to-r text-white from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-teal-700"
            >
              <Printer className="size-4 mr-2" />
              Imprimir
            </Button>
          )}

          {!products && (
            <Button className="text-white bg-black flex gap-2">
              <View className="size-4" />
              Ver
            </Button>
          )}
        </div>
      </div>

      {cashierStatus.isOpen && (
        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-green-900">
                    Caixa Aberto
                  </p>
                  <p className="text-xs text-green-700">
                    Aberto em:{" "}
                    {cashierStatus.openingDate
                      ? format(
                          parseISO(cashierStatus.openingDate),
                          "dd/MM/yyyy HH:mm",
                        )
                      : "-"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-green-700">Dinheiro Inicial</p>
                <p className="text-xl font-bold text-green-700">
                  {cashierStatus.dinheiroInicial.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-teal-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Vendas</p>
                <p className="text-2xl font-bold text-teal-700">
                  {totalVendas}
                </p>
              </div>
              <div className="p-2 bg-teal-100 rounded-lg">
                <ShoppingBag className="w-5 h-5 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Receita Total</p>
                <p className="text-2xl font-bold text-green-700">
                  {totalReceita.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Itens Vendidos</p>
                <p className="text-2xl font-bold text-blue-700">{totalItens}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-4">
            <Tabs
              value={selectedPeriod}
              onValueChange={(v: any) => setSelectedPeriod(v)}
            >
              <TabsList className="grid grid-cols-5 w-full">
                <TabsTrigger value="today" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Hoje
                </TabsTrigger>
                <TabsTrigger value="week" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Semana
                </TabsTrigger>
                <TabsTrigger value="month" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Mês
                </TabsTrigger>
                <TabsTrigger value="year" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Ano
                </TabsTrigger>
                <TabsTrigger value="custom" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Personalizado
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Seletores específicos por período */}
            {selectedPeriod === "month" && (
              <div className="flex gap-2">
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o mês" />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month, index) => (
                      <SelectItem
                        key={month}
                        value={`${currentYear}-${String(index + 1).padStart(2, "0")}`}
                      >
                        {month} {currentYear}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedPeriod === "year" && (
              <div className="flex gap-2">
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o ano" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedPeriod === "custom" && (
              <div className="flex gap-2">
                <DatePicker
                  date={customStartDate}
                  setDate={setCustomStartDate}
                  placeholder="Data inicial"
                />
                <DatePicker
                  date={customEndDate}
                  setDate={setCustomEndDate}
                  placeholder="Data final"
                />
              </div>
            )}

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar produtos..."
                value={searchTerm}
                onChange={(e: any) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-teal-500"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {showCashierModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                {!cashierStatus.isOpen ? "Abrir Caixa" : "Fechar Caixa"}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCashierModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {!cashierStatus.isOpen ? (
                // Formulário de Abertura
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Valor Inicial em Caixa (Kz)
                  </label>
                  <Input
                    type="number"
                    placeholder="0,00"
                    value={initialValue}
                    disabled={true}
                    onChange={(e) =>
                      setInitialValue(parseFloat(e.target.value))
                    }
                    className="mb-4"
                  />
                  <Button
                    onClick={handleOpenCashier}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Abrir Caixa
                  </Button>
                </div>
              ) : (
                // Formulário de Fechamento
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      Total de Vendas no Período
                    </p>
                    <p className="text-2xl font-bold text-green-700">
                      {totalVendas}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">Receita Total</p>
                    <p className="text-xl font-bold text-teal-700">
                      {totalReceita.toLocaleString("pt-PT", {
                        style: "currency",
                        currency: "AOA",
                      })}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Dinheiro em Caixa (Kz)
                    </label>
                    <Input
                      type="number"
                      placeholder="0,00"
                      value={cashInHand}
                      onChange={(e) =>
                        setCashInHand(parseFloat(e.target.value))
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Vendas no Cartão (Kz)
                    </label>
                    <Input
                      type="number"
                      placeholder="0,00"
                      value={cardSales}
                      onChange={(e) => setCardSales(parseFloat(e.target.value))}
                    />
                  </div>

                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                      <div className="text-xs text-yellow-800">
                        <p className="font-medium">Conferência de valores:</p>
                        <p>
                          Vendas Dinheiro:{" "}
                          {(
                            cashInHand - cashierStatus.dinheiroInicial
                          ).toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                          })}
                        </p>
                        <p>
                          Vendas Cartão:{" "}
                          {cardSales.toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                          })}
                        </p>
                        <p className="font-bold mt-1">
                          Total:{" "}
                          {(
                            cashInHand -
                            cashierStatus.dinheiroInicial +
                            cardSales
                          ).toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleCloseCashier}
                    className="w-full bg-gradient-to-r from-red-600 to-rose-600"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Fechar Caixa e Imprimir Relatório
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Card
        ref={printRef}
        className="border-0 overflow-hidden flex flex-col m-auto space-y-4 w-full"
      >
        {Object.entries(grouped).map(([date, group]) => (
          <CardContent key={date} className="w-full p-0 flex m-auto">
            <h3 className="text-md font-bold mb-2">
              {date === new Date().toLocaleDateString("pt-AO") ? "Hoje" : date}
            </h3>
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Nome
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Descrição
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Preço
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Quantidade
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Data de Validade
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Data de Criação{" "}
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Data de Venda{" "}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {group.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <div className="flex flex-col items-center text-gray-500">
                        <Cog className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-sm">Nenhum produto encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  group?.map((product) => (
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
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        ))}
      </Card>
    </div>
  );
};
