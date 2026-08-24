import { Badge, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/shadcn";
import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { AgtDocumento, submitDocumentoToAGT } from "@/modules/services/api/agt";
import { createFatura } from "@/modules/services/api/fatura";
import { clientRoutes } from "@/modules/services/api/routes/client";
import { productRoutes } from "@/modules/services/api/routes/product";
import { vendaRoutes } from "@/modules/services/api/routes/vendas";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  BadgePercent,
  Banknote,
  Box,
  Calendar,
  Check,
  CreditCard,
  Download,
  Eye,
  FileText,
  History,
  LoaderCircle,
  Lock,
  MinusCircle,
  Package,
  PlusCircle,
  Printer,
  Receipt,
  Search,
  ShoppingBag,
  ShoppingCart,
  Trash2Icon,
  Unlock,
  User,
  Users,
  X,
  Clock,
  DollarSign,
  CheckCircle,
  HelpCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/shadcn/ui/tootip";
import QRCode from "qrcode";

// ============================================
// INTERFACES
// ============================================

interface CartItem {
  product: IProduct;
  quantity: number;
}

interface FaturaItem {
  codigo?: string;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
  desconto?: number;
  valor: number;
  imposto: number;
  total: number;
  taxaIVA?: number;
}

interface Retencao {
  tipo: string;
  imposto: string;
  taxa: number;
  valor: number;
}

interface FaturaData {
  id?: string;
  numero: string;
  dataEmissao: Date;
  dataVencimento?: Date;
  cliente: {
    nome: string;
    nif?: string;
    endereco?: string;
    telefone?: string;
    email?: string;
    codigoCliente?: string;
  };
  empresa: {
    nome: string;
    nif: string;
    endereco: string;
    telefone: string;
    email?: string;
    regimeIVA?: string;
    codigoEstabelecimento?: string;
  };
  itens: FaturaItem[];
  totais: {
    semImpostos: number;
    impostos: number;
    descontos: number;
    totalPagar: number;
  };
  retencoes?: Retencao[];
  formaPagamento: string;
  operador: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status?: "EMITIDA" | "CANCELADA" | "PAGA";
  statusAGT?: "PENDENTE" | "ENVIADO" | "ERRO";
  observacoes?: string;
  descontoInfo?: {
    tipo: "PERCENTUAL" | "VALOR";
    valor: number;
    autorizadoPor?: string;
    justificativa?: string;
    dataAutorizacao?: Date;
  };
}

interface IProduct {
  id_product: string;
  name_product?: string;
  description?: string;
  logo: string | null;
  created_at: Date;
  updated_at?: string;
  date_validate: Date;
  date_venda?: Date;
  price: string;
  quantity: string;
  methodPayment: "MULTICAIXA_EXPRESS" | "CACHE" | "TPA";
  status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
  payment_details: {
    cache: number;
    tpa: number;
    total: number;
  }
}

interface IClient {
  id: string;
  name: string;
  telefone: string;
  nif?: string;
  email?: string;
  endereco?: string;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

const formatCurrency = (value: number): string => {
  return value?.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (date: Date): string => {
  return format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });
};

const EMPRESA_INFO = {
  nome: "JUDY FARMA - FARMÁCIA (SU), LDA",
  nif: "5003862524",
  endereco: "Rua Bairro 6, Nº A, Município dos Mulenvos - LUANDA, ANGOLA",
  telefone: "+244 931 441 242",
  email: "judy.farma@judy.ao",
  regimeIVA: "Regime Normal",
  codigoEstabelecimento: "001",
};

// ============================================
// FUNÇÃO PARA CONVERTER MÉTODO DE PAGAMENTO
// ============================================

const getMethodPaymentEnum = (payment: string): "MULTICAIXA_EXPRESS" | "CACHE" | "TPA" => {
  const paymentLower = payment.toLowerCase();
  const hasCache = paymentLower.includes("cache") || paymentLower.includes("numerário");
  const hasTpa = paymentLower.includes("tpa");
  
  if (hasCache && hasTpa) return "MULTICAIXA_EXPRESS";
  if (hasCache) return "CACHE";
  if (hasTpa) return "TPA";
  return "CACHE"; // fallback
};

// ============================================
// MODAL DE ABERTURA DE CAIXA
// ============================================

const ModalAberturaCaixa = ({
  open,
  onClose,
  onConfirm,
  operador,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (valorInicial: number) => void;
  operador: string;
}) => {
  const [valorInicial, setValorInicial] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = () => {
    const valor = parseFloat(valorInicial);
    if (isNaN(valor) || valor < 0) {
      toast.error("Digite um valor válido!");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      onConfirm(valor);
      setValorInicial("");
      setIsLoading(false);
    }, 800);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg shadow-yellow-500/30">
            <Banknote className="w-7 h-7 text-white" />
          </div>
          <DialogTitle className="text-center text-2xl font-bold mt-3">
            Abrir Caixa
          </DialogTitle>
          <DialogDescription className="text-center text-gray-500">
            Informe o valor inicial do troco para iniciar o turno de vendas
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-600">
                Data de Abertura
              </label>
              <Input
                value={format(new Date(), "dd/MM/yyyy - HH:mm", { locale: pt })}
                disabled
                className="bg-gray-50 h-9 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-600">
                Operador
              </label>
              <Input value={operador} disabled className="bg-gray-50 h-9 text-sm" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
              Valor Inicial (Troco) <span className="text-red-500">*</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Este valor será usado como troco inicial do caixa</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">
                AOA
              </span>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={valorInicial}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                  if (rawValue === "" || rawValue === "." || rawValue === ",") {
                    setValorInicial("");
                    return;
                  }
                  const normalizedValue = rawValue.replace(/,/g, ".");
                  const parts = normalizedValue.split(".");
                  if (parts.length > 2) return;
                  if (parts[1] && parts[1].length > 2) {
                    parts[1] = parts[1].substring(0, 2);
                  }
                  setValorInicial(parts.join("."));
                }}
                className="pl-12 h-10 text-right font-mono text-base"
                autoFocus
              />
            </div>
            <p className="text-xs text-gray-400">
              Valor mínimo recomendado: 5.000,00 AOA
            </p>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose} className="h-10">
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading || !valorInicial}
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-lg shadow-yellow-500/30 h-10 px-6"
          >
            {isLoading ? (
              <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Check className="w-4 h-4 mr-2" />
            )}
            Confirmar Abertura
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// VISUALIZADOR DE FATURA PROFISSIONAL
// ============================================

const VisualizarFatura = ({
  open,
  onClose,
  faturaData,
  onPrintComplete,
}: {
  open: boolean;
  onClose: () => void;
  faturaData: FaturaData;
  onPrintComplete?: () => void;
}) => {
  const faturaRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [qrCodeImage, setQrCodeImage] = useState<string>("");

  useEffect(() => {
    const generateQRCode = async () => {
      if (!faturaData) return;
      try {
        const qrData = {
          nifEmitente: faturaData.empresa.nif,
          nifAdquirente: faturaData.cliente.nif || "999999999",
          numeroDocumento: faturaData.numero,
          dataEmissao: format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss"),
          hashFiscal: faturaData.hashFiscal || "",
          total: Math.round(faturaData.totais.totalPagar * 100),
        };

        const qrString = `${qrData.nifEmitente}*${qrData.nifAdquirente}*${qrData.numeroDocumento}*${qrData.dataEmissao}*${qrData.hashFiscal}*${qrData.total}*`;
        const qrCodeDataURL = await QRCode.toDataURL(qrString, {
          width:200,
          margin:2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        });
        setQrCodeImage(qrCodeDataURL);
        setQrCodeUrl(qrString);
         console.log("✅ QR Code gerado com sucesso!");
      } catch (error) {
        console.error("Erro ao gerar QR Code:", error);
         setQrCodeUrl(`${faturaData.empresa.nif}*${faturaData.cliente.nif || "999999999"}*${faturaData.numero}*...`);
      }
    };
    generateQRCode();
  }, [faturaData]);

  const generatePDF = async () => {
    if (!faturaRef.current) return;
    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(faturaRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const imgWidth = 190;
      const pageHeight = 277;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Fatura_${faturaData.numero}.pdf`);
      toast.success("PDF gerado com sucesso!");
    } catch {
      toast.error("Erro ao gerar PDF!");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const printContent = generateThermalPrintContent();
      const iframe = document.createElement("iframe");
      iframe.style.cssText = "position:absolute;width:0;height:0;border:none;";
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
            setIsPrinting(false);
            onPrintComplete?.();
            toast.success("Fatura enviada para impressão!");
          }, 1000);
        }, 500);
      }
    } catch {
      toast.error("Erro ao imprimir fatura!");
      setIsPrinting(false);
    }
  };

  const generateThermalPrintContent = () => {
    const qrCodeHtml = qrCodeUrl
      ? `<div style="text-align:center; margin:10px 0;">
        <div style="width:120px; height:120px; margin:0 auto; background:#000; color:#fff; display:flex; align-items:center; justify-content:center; font-size:10px; font-family:monospace; word-break:break-all; padding:10px;">
          ${qrCodeUrl.substring(0, 50)}...
        </div>
        <p style="font-size:8px; margin-top:5px;">QR Code Fiscal - AGT</p>
      </div>`
      : "";

    const hashFiscalHtml = faturaData.hashFiscal
      ? `<div style="text-align:center; font-size:7px; word-break:break-all; margin:5px 0; background:#f9f9f9; padding:5px; border-radius:3px;">
        <strong>Hash:</strong> ${faturaData.hashFiscal}
      </div>`
      : "";

    const itensHtml = faturaData.itens.map((item) => {
      const descricao = item.descricao.length > 20
        ? item.descricao.substring(0, 18) + ".."
        : item.descricao;

      return `
      <tr>
        <td style="text-align:left; font-size:10px; padding:2px 0;">${descricao}</td>
        <td style="text-align:center; font-size:10px; padding:2px 0;">${item.quantidade}</td>
        <td style="text-align:right; font-size:10px; padding:2px 0;">${formatCurrency(item.precoUnitario)}</td>
        <td style="text-align:right; font-size:10px; padding:2px 0; font-weight:bold;">${formatCurrency(item.total)}</td>
      </tr>
    `;
    }).join("");

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Fatura - ${faturaData.numero}</title>
  <style>
    @page { size: 80mm auto; margin: 0; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', 'Consolas', monospace;
      font-size: 9px;
      width: 80mm;
      padding: 5mm 4mm;
      background: white;
      color: #000;
    }
    .header { text-align: center; margin-bottom: 4mm; border-bottom: 2px solid #000; padding-bottom: 3mm; }
    .company-name { font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
    .company-info { font-size: 8px; line-height: 1.4; color: #333; }
    .divider { border-top: 1px dashed #000; margin: 3mm 0; }
    .divider-double { border-top: 2px solid #000; margin: 3mm 0; }
    .section-title { font-weight: bold; font-size: 11px; text-align: center; margin: 3mm 0; letter-spacing: 2px; }
    .info-row { display: flex; justify-content: space-between; font-size: 9px; margin: 1.5mm 0; }
    .label { font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin: 3mm 0; }
    th { font-size: 8px; font-weight: bold; border-bottom: 1px solid #000; padding: 1.5mm 0; text-align: left; text-transform: uppercase; }
    td { font-size: 9px; padding: 1.5mm 0; border-bottom: 1px dotted #ddd; }
    .totals { margin: 3mm 0; }
    .total-row { display: flex; justify-content: space-between; font-size: 10px; margin: 1.5mm 0; }
    .total-final { font-size: 16px; font-weight: bold; margin-top: 2mm; color: #1a7a5a; }
    .footer { text-align: center; font-size: 8px; margin-top: 5mm; border-top: 1px dashed #000; padding-top: 3mm; }
    .agt-info { text-align: center; font-size: 7px; margin: 3mm 0; padding: 2mm; border: 1px solid #ccc; border-radius: 3px; background: #fafafa; }
    @media print { body { width: 80mm; padding: 2mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="company-name">${faturaData.empresa.nome}</div>
    <div class="company-info">
      ${faturaData.empresa.endereco}<br>
      Tel: ${faturaData.empresa.telefone} | NIF: ${faturaData.empresa.nif}
    </div>
  </div>

  <div class="section-title">FACTURA RECIBO</div>
  <div class="divider-double"></div>

  <div class="info-row">
    <span class="label">Fatura nº:</span>
    <span>${faturaData.numero}</span>
  </div>
  <div class="info-row">
    <span class="label">Data:</span>
    <span>${formatDate(faturaData.dataEmissao)}</span>
  </div>
  
  <div class="divider"></div>

  <div class="info-row">
    <span class="label">Cliente:</span>
    <span>${faturaData.cliente.nome}</span>
  </div>
  ${faturaData.cliente.nif ? `
  <div class="info-row">
    <span class="label">NIF:</span>
    <span>${faturaData.cliente.nif}</span>
  </div>
  ` : ''}

  <div class="divider-double"></div>

  <table>
    <thead>
      <tr>
        <th style="width:40%;">Descrição</th>
        <th style="width:12%;text-align:center;">Qtd</th>
        <th style="width:24%;text-align:right;">Preço</th>
        <th style="width:24%;text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${itensHtml}</tbody>
  </table>

  <div class="divider-double"></div>

  <div class="totals">
    <div class="total-row">
      <span>Subtotal (sem IVA):</span>
      <span>${formatCurrency(faturaData.totais.semImpostos)}</span>
    </div>
    <div class="total-row">
      <span>IVA (14%):</span>
      <span>${formatCurrency(faturaData.totais.impostos)}</span>
    </div>
    ${faturaData.totais.descontos > 0 ? `
    <div class="total-row" style="color:#d97706;">
      <span>Desconto:</span>
      <span>-${formatCurrency(faturaData.totais.descontos)}</span>
    </div>
    ` : ''}
    <div class="total-row total-final">
      <span>TOTAL:</span>
      <span>${formatCurrency(faturaData.totais.totalPagar)}</span>
    </div>
  </div>

  <div class="divider"></div>

  <div class="info-row">
    <span class="label">Pagamento:</span>
    <span>${faturaData.formaPagamento}</span>
  </div>
  <div class="info-row">
    <span class="label">Operador:</span>
    <span>${faturaData.operador}</span>
  </div>

  ${hashFiscalHtml}
  ${qrCodeHtml}

  <div class="footer">
    <div style="font-weight:bold;">Obrigado pela preferência!</div>
    <div style="font-size:7px; margin-top:2mm;">
      Documento processado por computador<br>
      Válido para efeitos fiscais
    </div>
  </div>

  <div style="height: 10mm;"></div>
</body>
</html>`;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0 bg-gray-100">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b px-6 py-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-5 h-5 text-teal-600" />
              Fatura - {faturaData.numero}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 text-sm">
              <Badge variant="outline" className="border-teal-200 text-teal-700">
                {faturaData.status || "EMITIDA"}
              </Badge>
              <span className="text-gray-400">•</span>
              <span className="text-gray-500">
                {formatDate(faturaData.dataEmissao)}
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={generatePDF}
              disabled={isGeneratingPDF}
              className="bg-gradient-to-r text-white from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg shadow-green-500/20"
              size="sm"
            >
              {isGeneratingPDF ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              PDF
            </Button>
            <Button
              onClick={handlePrint}
              disabled={isPrinting}
              className="bg-gradient-to-r text-white from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 shadow-lg shadow-teal-500/20"
              size="sm"
            >
              {isPrinting ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Printer className="w-4 h-4 mr-2" />
              )}
              Imprimir
            </Button>
            <Button variant="outline" onClick={onClose} size="sm">
              <X className="w-4 h-4 mr-2" />
              Fechar
            </Button>
          </div>
        </div>

        <div
          ref={faturaRef}
          className="p-8 bg-white m-6 shadow-lg rounded-lg"
          style={{ fontFamily: "'Courier New', monospace", fontSize: "11px" }}
        >
          <div className="text-center mb-6">
            <div className="font-bold text-lg text-teal-700">{faturaData.empresa.nome}</div>
            <div className="text-xs text-gray-600">{faturaData.empresa.endereco}</div>
            <div className="text-xs text-gray-600">
              Contacto: {faturaData.empresa.telefone} | NIF: {faturaData.empresa.nif}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="border border-gray-300 p-2 rounded">
              <span className="font-bold text-xs">Factura nº</span>
              <span className="ml-2 font-mono">{faturaData.numero}</span>
            </div>
            <div className="border border-gray-300 p-2 rounded">
              <span className="font-bold text-xs">Data de emissão:</span>
              <span className="ml-2">{formatDate(faturaData.dataEmissao)}</span>
            </div>
          </div>

          <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
            <div className="text-xs font-bold text-gray-600 uppercase">Cliente</div>
            <div className="flex flex-wrap gap-3 text-sm">
              <span><strong>Nome:</strong> {faturaData.cliente.nome}</span>
              {faturaData.cliente.nif && <span><strong>NIF:</strong> {faturaData.cliente.nif}</span>}
              {faturaData.cliente.telefone && <span><strong>Tel:</strong> {faturaData.cliente.telefone}</span>}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 text-xs">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 p-2 text-left">Código</th>
                  <th className="border border-gray-300 p-2 text-left">Descrição</th>
                  <th className="border border-gray-300 p-2 text-center">Qtd</th>
                  <th className="border border-gray-300 p-2 text-right">Preço Unit</th>
                  <th className="border border-gray-300 p-2 text-right">Valor</th>
                  <th className="border border-gray-300 p-2 text-right">IVA</th>
                  <th className="border border-gray-300 p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {faturaData.itens.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="border border-gray-300 p-2">{item.codigo || "-"}</td>
                    <td className="border border-gray-300 p-2">{item.descricao}</td>
                    <td className="border border-gray-300 p-2 text-center">{item.quantidade}</td>
                    <td className="border border-gray-300 p-2 text-right">{formatCurrency(item.precoUnitario)}</td>
                    <td className="border border-gray-300 p-2 text-right">{formatCurrency(item.valor)}</td>
                    <td className="border border-gray-300 p-2 text-right">{formatCurrency(item.imposto)}</td>
                    <td className="border border-gray-300 p-2 text-right font-bold">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5">
            <div className="font-bold text-xs text-gray-600 uppercase mb-1">Totais do documento</div>
            <div className="border border-gray-300 p-4 rounded bg-gray-50">
              <div className="flex justify-between text-sm">
                <span>Totais sem impostos</span>
                <span>{formatCurrency(faturaData.totais.semImpostos)}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span>Valor de impostos (14%)</span>
                <span>{formatCurrency(faturaData.totais.impostos)}</span>
              </div>
              {faturaData.totais.descontos > 0 && (
                <div className="flex justify-between text-sm mt-1 text-orange-600">
                  <span>Descontos</span>
                  <span>-{formatCurrency(faturaData.totais.descontos)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t border-gray-300">
                <span>Valor total a pagar</span>
                <span className="text-teal-700">{formatCurrency(faturaData.totais.totalPagar)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="font-bold">Forma de Pagamento:</span>
              <span className="ml-2">{faturaData.formaPagamento}</span>
            </div>
            <div>
              <span className="font-bold">Operador:</span>
              <span className="ml-2">{faturaData.operador}</span>
            </div>
          </div>

          {faturaData.descontoInfo && (
            <div className="mt-3 p-3 bg-orange-50 rounded border border-orange-200 text-xs">
              <div className="font-bold text-orange-700">Informação de Desconto</div>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <span>Tipo: {faturaData.descontoInfo.tipo}</span>
                <span>Valor: {faturaData.descontoInfo.tipo === "PERCENTUAL" ? `${faturaData.descontoInfo.valor}%` : formatCurrency(faturaData.descontoInfo.valor)}</span>
                <span className="col-span-2">Autorizado por: {faturaData.descontoInfo.autorizadoPor}</span>
                {faturaData.descontoInfo.justificativa && (
                  <span className="col-span-2">Justificativa: {faturaData.descontoInfo.justificativa}</span>
                )}
              </div>
            </div>
          )}

          {qrCodeImage ? (
            <div className="flex flex-col items-center mt-6 border rounded-lg p-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2 font-medium">
                QR Code Fiscal - AGT
              </p>
               <img
                src={qrCodeImage}
                alt="QR Code Fiscal"
                className="w-32 h-32"
                onDragStart={(e) => e.preventDefault()}
              />
              <p className="text-[10px] text-gray-400 mt-2 text-center">
                Digitalize para validar a autenticidade da fatura
              </p>
               {faturaData.hashFiscal && (
                <p className="text-[8px] text-gray-400 mt-1 text-center break-all">
                  Hash: {faturaData.hashFiscal.substring(0, 20)}...
                </p>
              )}
            </div>
          ):(
              <div className="flex flex-col items-center mt-6 border rounded-lg p-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2 font-medium">
                QR Code Fiscal - AGT
              </p>
              <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                <div className="text-center">
                  <LoaderCircle className="w-8 h-8 text-gray-400 animate-spin mx-auto" />
                  <p className="text-[10px] text-gray-400 mt-2">A gerar...</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-5 pt-3 border-t border-dashed text-center text-xs text-gray-500">
            <div className="font-medium">Obrigado pela preferência! Volte sempre.</div>
            <div className="mt-1 text-[10px]">
              Documento processado por computador - Fatura válida para efeitos fiscais
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ============================================
// HISTÓRICO DE FATURAS
// ============================================

const HistoricoFaturas = ({
  onSelectFatura,
  operadorNome,
}: {
  onSelectFatura: (fatura: FaturaData) => void;
  operadorNome: string;
}) => {
  const [faturas, setFaturas] = useState<FaturaData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [filterPeriod, setFilterPeriod] = useState<string>("todos");

  useEffect(() => {
    const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
    const minhasFaturas = savedInvoices.filter(
      (f: FaturaData) => f.operador === operadorNome,
    );
    setFaturas(minhasFaturas);
  }, [operadorNome]);

  const filteredFaturas = faturas.filter((fatura) => {
    const matchesSearch =
      fatura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fatura.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (fatura.cliente.nif && fatura.cliente.nif.includes(searchTerm));

    const matchesStatus =
      filterStatus === "todos" || fatura.status === filterStatus;

    let matchesPeriod = true;
    if (filterPeriod !== "todos") {
      const now = new Date();
      const faturaDate = new Date(fatura.dataEmissao);
      const diffDays = Math.floor((now.getTime() - faturaDate.getTime()) / (1000 * 60 * 60 * 24));
      if (filterPeriod === "hoje") matchesPeriod = diffDays === 0;
      else if (filterPeriod === "semana") matchesPeriod = diffDays <= 7;
      else if (filterPeriod === "mes") matchesPeriod = diffDays <= 30;
    }

    return matchesSearch && matchesStatus && matchesPeriod;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "EMITIDA": return "bg-blue-100 text-blue-700 border-blue-200";
      case "PAGA": return "bg-green-100 text-green-700 border-green-200";
      case "CANCELADA": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-t-xl">
        <CardTitle className="flex items-center gap-2 text-xl">
          <History className="w-5 h-5" />
          Histórico de Faturas
        </CardTitle>
        <p className="text-sm text-teal-100 mt-1">
          Visualize e gerencie todas as faturas emitidas
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar por número, cliente ou NIF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-36 h-10">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="EMITIDA">Emitidas</SelectItem>
                <SelectItem value="PAGA">Pagas</SelectItem>
                <SelectItem value="CANCELADA">Canceladas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPeriod} onValueChange={setFilterPeriod}>
              <SelectTrigger className="w-36 h-10">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="hoje">Hoje</SelectItem>
                <SelectItem value="semana">Última semana</SelectItem>
                <SelectItem value="mes">Último mês</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span>Operador: <strong className="text-gray-700">{operadorNome}</strong></span>
            </div>
            <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">
              {faturas.length} fatura(s)
            </Badge>
            {filteredFaturas.length !== faturas.length && (
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {filteredFaturas.length} filtrado(s)
              </Badge>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="font-semibold">Nº Fatura</TableHead>
                  <TableHead className="font-semibold">Data</TableHead>
                  <TableHead className="font-semibold">Cliente</TableHead>
                  <TableHead className="font-semibold">NIF</TableHead>
                  <TableHead className="font-semibold text-right">Total</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFaturas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      Nenhuma fatura encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFaturas.map((fatura) => (
                    <TableRow key={fatura.numero} className="hover:bg-gray-50 transition-colors">
                      <TableCell className="font-mono font-medium text-sm">
                        {fatura.numero}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(fatura.dataEmissao)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {fatura.cliente.nome}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {fatura.cliente.nif || "---"}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-teal-700">
                        {formatCurrency(fatura.totais.totalPagar)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(fatura.status || "EMITIDA")}>
                          {fatura.status || "EMITIDA"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onSelectFatura(fatura)}
                                  className="h-8 bg-teal-50 hover:bg-teal-100 border-teal-200"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1" />
                                  Ver
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Visualizar fatura</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onSelectFatura(fatura)}
                                  className="h-8 bg-gray-50 hover:bg-gray-100"
                                >
                                  <Printer className="w-3.5 h-3.5 mr-1" />
                                  Imprimir
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Reimprimir fatura</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// COMPONENTE PRINCIPAL DE VENDAS
// ============================================

export const Vendas = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();

  // ===== STATE =====
  const [discountReason, setDiscountReason] = useState("");
  const MAX_DISCOUNT_PERCENT_OPERATOR = 10;
  const MAX_DISCOUNT_PERCENT_MANAGER = 50;
  const MAX_DISCOUNT_VALUE_OPERATOR = 5000;
  const MAX_DISCOUNT_VALUE_MANAGER = 50000;

  const [discountType, setDiscountType] = useState<"PERCENTUAL" | "VALOR">("PERCENTUAL");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [applyDiscount, setApplyDiscount] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [caixaAberto, setCaixaAberto] = useState(false);
  const [showCaixaModal, setShowCaixaModal] = useState(false);
  const [showFecharCaixaModal, setShowFecharCaixaModal] = useState(false);
  const [resumoCaixa, setResumoCaixa] = useState({
    valorInicial: 0,
    totalVendas: 0,
    totalCache: 0,
    totalTPA: 0,
    totalMisto: 0,
    totalFaturas: 0,
    saldoFinal: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [historicoOpen, setHistoricoOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [productQuantity, setProductQuantity] = useState<number>(1);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [paymentSplits, setPaymentSplits] = useState({ CACHE: 0, TPA: 0 });
  const [isNewClient, setIsNewClient] = useState(false);
  const [newClientData, setNewClientData] = useState({ name: "", telefone: "", nif: "" });
  const [customerSearch, setCustomerSearch] = useState("");
  const [currentFaturaData, setCurrentFaturaData] = useState<FaturaData | null>(null);
  const [productToDelete, setProductToDelete] = useState<IProduct | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // ===== QUERIES =====
  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();

      const normalized = response.map((client: any) => ({
        id: client.id_client || client.id,
        id_user: client.id_client,
        name: client.name,
        telefone: client.telefone,
        nif: client.nif,
        email: client.email,
        endereco: client.endereco,
        ...client,
      }));
      return normalized;
    }
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => await productRoutes.getAll(),
  });

  // ===== FUNCTIONS =====
  const checkDiscountLimits = () => {
    const userRole = user?.user?.id_funcao || "OPERADOR";
    const isManager = userRole === "GERENTE" || userRole === "ADMINISTRADOR";

    if (discountType === "PERCENTUAL") {
      const maxPercent = isManager ? MAX_DISCOUNT_PERCENT_MANAGER : MAX_DISCOUNT_PERCENT_OPERATOR;
      if (discountValue > maxPercent) {
        toast.error(`Desconto máximo permitido para ${userRole}: ${maxPercent}%`);
        return false;
      }
    } else {
      const maxValue = isManager ? MAX_DISCOUNT_VALUE_MANAGER : MAX_DISCOUNT_VALUE_OPERATOR;
      if (discountValue > maxValue) {
        toast.error(`Desconto máximo permitido para ${userRole}: ${formatCurrency(maxValue)}`);
        return false;
      }
    }

    if (discountType === "PERCENTUAL" && discountValue > 5) {
      if (!discountReason) {
        toast.error("Justificativa obrigatória para descontos acima de 5%");
        return false;
      }
    }

    return true;
  };

  useEffect(() => {
  }, [clients, selectedClient]);

  const handleAbrirCaixa = (valorInicial: number) => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;

    const caixaData = {
      aberto: true,
      valorInicial,
      dataAbertura: new Date().toISOString(),
      operador: user?.user?.name || user?.user?.email || "Desconhecido",
      vendas: [],
    };

    localStorage.setItem(caixaKey, JSON.stringify(caixaData));
    setCaixaAberto(true);
    setShowCaixaModal(false);
    toast.success("Caixa aberto com sucesso! Pode começar a vender.");
  };

  const addToCart = (product?: IProduct) => {
    const productToAdd = product || selectedProduct;
    if (!productToAdd) {
      toast.error("Selecione um produto!");
      return;
    }
    if (productQuantity < 1) {
      toast.error("A quantidade deve ser pelo menos 1!");
      return;
    }
    if (productQuantity > Number(productToAdd.quantity)) {
      toast.error(`Estoque insuficiente! Disponível: ${productToAdd.quantity}`);
      return;
    }

    const existingItem = cartItems.find(
      (item) => item.product.id_product === productToAdd.id_product
    );
    if (existingItem) {
      const newQuantity = existingItem.quantity + productQuantity;
      if (newQuantity > Number(productToAdd.quantity)) {
        toast.error(`Estoque insuficiente! Disponível: ${productToAdd.quantity}`);
        return;
      }
      setCartItems(
        cartItems.map((item) =>
          item.product.id_product === productToAdd.id_product
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } else {
      setCartItems([...cartItems, { product: productToAdd, quantity: productQuantity }]);
    }

    toast.success(`${productToAdd.name_product} adicionado ao carrinho!`);
    setSelectedProduct(null);
    setProductQuantity(1);
  };

  const removeFromCart = (productId: string) => {
    setCartItems(cartItems.filter((item) => item.product.id_product !== productId));
  };

  const updateCartQuantity = (productId: string, newQuantity: number) => {
    const item = cartItems.find((item) => item.product.id_product === productId);
    if (!item) return;
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    if (newQuantity > Number(item.product.quantity)) {
      toast.error(`Estoque insuficiente! Disponível: ${item.product.quantity}`);
      return;
    }
    setCartItems(
      cartItems.map((item) =>
        item.product.id_product === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setSelectedProduct(null);
    setProductQuantity(1);
  };

  const handleFecharCaixa = () => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;

    const caixaData = JSON.parse(localStorage.getItem(caixaKey) || "{}");
    caixaData.aberto = false;
    caixaData.dataFechamento = new Date().toISOString();
    caixaData.resumoFinal = resumoCaixa;
    localStorage.setItem(caixaKey, JSON.stringify(caixaData));

    setCaixaAberto(false);
    setShowFecharCaixaModal(false);
    toast.success("Caixa fechado com sucesso! Até a próxima.");
  };

  const prepararFechamentoCaixa = () => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;
    const caixaData = localStorage.getItem(caixaKey || "{}");

    const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
    const minhasFaturas = savedInvoices.filter(
      (f: FaturaData) => f.operador === (user?.user?.name || "Operador"),
    );

    const totalVendas = minhasFaturas.reduce(
      (sum: number, f: FaturaData) => sum + f.totais.totalPagar,
      0,
    );
    let totalNumerario = minhasFaturas
      .filter(
        (f: FaturaData) =>
          f.formaPagamento.includes("Numerário") &&
          !f.formaPagamento.includes("TPA"),
      )
      .reduce((sum: number, f: FaturaData) => sum + f.totais.totalPagar, 0);
    let totalTPA = minhasFaturas
      .filter((f: FaturaData) => f.formaPagamento.includes("TPA"))
      .reduce((sum: number, f: FaturaData) => sum + f.totais.totalPagar, 0);

    const faturasMistas = minhasFaturas.filter((f: FaturaData) =>
      f.formaPagamento.includes("+"),
    );
    faturasMistas.forEach((f: FaturaData) => {
      const matchNumerario = f.formaPagamento.match(/Numerário:\s*([\d.,]+)\s*AOA/);
      const matchTPA = f.formaPagamento.match(/TPA:\s*([\d.,]+)\s*AOA/);

      if (matchNumerario) {
        const valorNumerario = parseFloat(
          matchNumerario[1].replace(/\./g, "").replace(/,/g, "."),
        );
        totalNumerario += valorNumerario;
      }

      if (matchTPA) {
        const valorTPA = parseFloat(
          matchTPA[1].replace(/\./g, "").replace(/,/g, "."),
        );
        totalTPA += valorTPA;
      }
    });

    setResumoCaixa({
      valorInicial: caixaData ? JSON.parse(caixaData).valorInicial : 0,
      totalVendas,
      totalCache: totalNumerario,
      totalTPA,
      totalMisto: faturasMistas.length,
      totalFaturas: minhasFaturas.length,
      saldoFinal: (caixaData ? JSON.parse(caixaData).valorInicial : 0) + totalVendas,
    });
    setShowFecharCaixaModal(true);
  };

  const getFormaPagamento = (): string => {
    const temNumerario = (paymentSplits.CACHE || 0) > 0;
    const temTPA = (paymentSplits.TPA || 0) > 0;
    if (temNumerario && temTPA) {
      return `MISTO (Numerário: ${formatCurrency(paymentSplits.CACHE)} + TPA: ${formatCurrency(paymentSplits.TPA)})`;
    }
    if (temNumerario) return `CACHE (${formatCurrency(paymentSplits.CACHE)})`;
    if (temTPA) return `TPA (${formatCurrency(paymentSplits.TPA)})`;
    return "CACHE";
  };

  const getNextInvoiceNumber = () => {
    const today = new Date().toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const key = `invoice-count-${today}`;
    const current = parseInt(localStorage.getItem(key) || "0", 10);
    const next = current + 1;
    localStorage.setItem(key, next.toString());
    return String(next).padStart(3, "0");
  };

  const generateFaturaData = (cliente: IClient): FaturaData => {
    const invoiceNumber = getNextInvoiceNumber();
    const clienteInfo = cliente || {
      id: "999",
      name: "Consumidor Final",
      telefone: "999999999",
    };

    let totalDesconto = 0;

    const itens: FaturaItem[] = cartItems.map((item) => {
      const precoUnitario = parseFloat(item.product.price || "0");
      const valor = precoUnitario * item.quantity;

      let descontoItem = 0;
      if (applyDiscount && discountValue > 0) {
        if (discountType === "PERCENTUAL") {
          descontoItem = valor * (discountValue / 100);
        } else {
          const totalSemDesconto = cartItems.reduce((sum, i) =>
            sum + parseFloat(i.product.price || "0") * i.quantity, 0);
          descontoItem = (valor / totalSemDesconto) * discountValue;
        }
      }
      totalDesconto += descontoItem;

      const valorComDesconto = valor - descontoItem;
      const imposto = valorComDesconto * 0.14;
      return {
        codigo: item.product.id_product?.substring(0, 10) || "-",
        descricao: item.product.name_product || "Produto sem descrição",
        quantidade: item.quantity,
        precoUnitario,
        desconto: descontoItem,
        valor: valorComDesconto,
        imposto,
        total: valorComDesconto + imposto,
        taxaIVA: 14,
      };
    });

    const semImpostos = itens.reduce((sum, item) => sum + item.valor, 0);
    const impostos = itens.reduce((sum, item) => sum + item.imposto, 0);
    const formaPagamento = getFormaPagamento();

    return {
      id: Date.now().toString(),
      numero: `FR ${invoiceNumber}`,
      dataEmissao: new Date(),
      cliente: {
        nome: clienteInfo.name,
        nif: clienteInfo.nif || clienteInfo.telefone,
        telefone: clienteInfo.telefone,
        codigoCliente: clienteInfo.id,
      },
      empresa: EMPRESA_INFO,
      itens,
      totais: {
        semImpostos,
        impostos,
        descontos: totalDesconto,
        totalPagar: semImpostos + impostos,
      },
      formaPagamento,
      operador: user?.user?.name || "Sistema",
      status: "EMITIDA",
      descontoInfo: applyDiscount ? {
        tipo: discountType,
        valor: discountValue,
        autorizadoPor: user?.user?.name,
        justificativa: discountReason,
        dataAutorizacao: new Date(),
      } : undefined,
    };
  };

  // ============================================
  // ⭐ FUNÇÃO CORRIGIDA - handleFinalizeSale
  // ============================================
  const handleFinalizeSale = async () => {
    const totalPaid = (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0);
    const totalWithoutDiscount = totalCartValue - discountAmount;
    const totalWithIVA = totalWithoutDiscount * 1.14;

    if (cartItems.length === 0) {
      toast.error("Adicione pelo menos um produto ao carrinho!");
      return;
    }

    if (applyDiscount && !checkDiscountLimits()) {
      return;
    }

    if (totalPaid < totalWithIVA) {
      toast.error(`Valor pago insuficiente! Total: ${formatCurrency(totalWithIVA)}, Pago: ${formatCurrency(totalPaid)}`);
      return;
    }

    if (!paymentSplits.CACHE && !paymentSplits.TPA) {
      toast.error("Selecione pelo menos uma forma de pagamento!");
      return;
    }

    let clientToUse = selectedClient;
    if (isNewClient) {
      if (!newClientData.name) {
        toast.error("Nome é obrigatório para novo cliente!");
        return;
      }
      clientToUse = {
        id: `new_${Date.now()}`,
        name: newClientData.name,
        telefone: newClientData.telefone || "Não informado",
        nif: newClientData.nif,
      };
    }
    if (!clientToUse) {
      toast.error("Selecione um cliente!");
      return;
    }

    try {
      const methodPayment = getFormaPagamento();

      for (const item of cartItems) {
        const newQuantity = Number(item.product.quantity) - item.quantity;

        await productRoutes.updateProduct(item.product.id_product, {
          ...item.product,
          quantity: newQuantity.toString(),
          status: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
          description: item.product.description ?? "Sem categoria",
          created_at: new Date(item.product.created_at as any).toISOString() as any,
          updated_at: new Date().toISOString(),
          date_validate: item.product.date_validate as any,
          name_product: item.product.name_product,
          price: item.product.price,
        });

        // ✅ CORREÇÃO: Dados no formato exato do schema
        const vendaData = {
          name_product: item.product.name_product || "Produto sem nome",
          description: item.product.description || "Sem categoria",
          methodPayment: getMethodPaymentEnum(methodPayment),
          date_validate: new Date(item.product.date_validate as any),
          price: String(item.product.price ?? "0"),
          quantity: String(item.quantity),
          status: "VENDIDO" as const,
          date_venda: new Date(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          payment_details: {
            cache: paymentSplits.CACHE || 0,
            tpa: paymentSplits.TPA || 0,
            total: totalPaid,
          },
        };

        console.log('📦 Enviando venda (formato correto):', JSON.stringify(vendaData, null, 2));

        await vendaRoutes.createVenda(vendaData);
      }

      const faturaData = generateFaturaData(clientToUse);

      try {
        const agtDocumento: AgtDocumento = {
          nifEmitente: faturaData.empresa.nif,
          nifAdquirente: faturaData.cliente.nif || "999999999",
          numeroDocumento: faturaData.numero,
          dataEmissao: format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss"),
          tipoDocumento: "FT",
          itens: faturaData.itens.map((item) => ({
            codigo: item.codigo || "-",
            descricao: item.descricao,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario,
            taxaIVA: item.taxaIVA || 14,
            total: item.total,
          })),
          totais: {
            baseTributavel: faturaData.totais.semImpostos,
            iva: faturaData.totais.impostos,
            total: faturaData.totais.totalPagar,
          },
          hashSoftware: "",
          qrCodeData: "",
        };

        const agtResponse = await submitDocumentoToAGT(agtDocumento);
        if (agtResponse.success && agtResponse.hashFiscal) {
          faturaData.hashFiscal = agtResponse.hashFiscal;
          faturaData.statusAGT = "ENVIADO";
        } else {
          faturaData.statusAGT = "ERRO";
          console.error("Falha ao enviar documento para AGT:", agtResponse.message);
        }
      } catch (error) {
        faturaData.statusAGT = "ERRO";
        console.error("AGT offline - fatura guardada localmente:", error);
      }

      try {
        await createFatura({
          numero: faturaData.numero,
          dataEmissao: faturaData.dataEmissao.toISOString(),
          cliente: {
            nome: faturaData.cliente.nome,
            nif: faturaData.cliente.nif,
            endereco: faturaData.cliente.endereco,
            telefone: faturaData.cliente.telefone,
            email: faturaData.cliente.email,
            codigoCliente: faturaData.cliente.codigoCliente,
          },
          empresa: {
            nome: faturaData.empresa.nome,
            nif: faturaData.empresa.nif,
            endereco: faturaData.empresa.endereco,
            telefone: faturaData.empresa.telefone,
            email: faturaData.empresa.email,
          },
          itens: faturaData.itens.map((item) => ({
            codigo: item.codigo,
            descricao: item.descricao,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario,
            desconto: item.desconto || 0,
            valor: item.valor,
            imposto: item.imposto,
            total: item.total,
            taxaIVA: item.taxaIVA || 14,
          })),
          totais: {
            semImpostos: faturaData.totais.semImpostos,
            impostos: faturaData.totais.impostos,
            descontos: faturaData.totais.descontos || 0,
            totalPagar: faturaData.totais.totalPagar,
          },
          formaPagamento: faturaData.formaPagamento,
          operador: faturaData.operador,
          operadorId: user?.user?.id_user || user?.user?.email || "Desconhecido",
          hashFiscal: faturaData.hashFiscal,
          qrCodeData: faturaData.qrCodeData,
          statusAGT: faturaData.statusAGT || "PENDENTE",
        });
      } catch (error) {
        console.error("Erro ao criar fatura no backend", error);
      }

      setCurrentFaturaData(faturaData);

      const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
      savedInvoices.push(faturaData);
      localStorage.setItem("invoices", JSON.stringify(savedInvoices));

      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });

      setIsModalOpen(false);
      setVisualizerOpen(true);
      clearCart();
      setPaymentSplits({ CACHE: 0, TPA: 0 });
      setSelectedClient(null);
      setIsNewClient(false);
      setNewClientData({ name: "", telefone: "", nif: "" });

      if (totalPaid > totalWithIVA) {
        const troco = totalPaid - totalWithIVA;
        toast.success(`Venda realizada! Troco: ${formatCurrency(troco)}`);
      } else {
        toast.success("Venda realizada com sucesso!");
      }
    } catch (error: any) {
      console.error('❌ Erro detalhado:', error);
      
      if (error.response) {
        console.log('📄 Dados da resposta:', error.response.data);
        console.log('📄 Status:', error.response.status);
        
        const mensagem = error.response.data?.message || 
                         error.response.data?.error || 
                         'Erro ao finalizar venda';
        toast.error(mensagem);
        
        if (error.response.data?.errors) {
          Object.entries(error.response.data.errors).forEach(([campo, erro]) => {
            toast.error(`${campo}: ${erro}`);
          });
        }
      } else if (error.request) {
        toast.error("Servidor não respondeu. Verifique sua conexão.");
      } else {
        toast.error("Erro ao finalizar venda!");
      }
    }
  };

  const totalCartValue = cartItems.reduce((sum, item) => {
    return sum + parseFloat(item.product.price || "0") * item.quantity;
  }, 0);

  const calculateDiscount = () => {
    if (!applyDiscount || discountValue <= 0) return 0;

    if (discountType === "PERCENTUAL") {
      return totalCartValue * (discountValue / 100);
    } else {
      return discountValue;
    }
  };

  const discountAmount = calculateDiscount();
  const totalAfterDiscount = totalCartValue - discountAmount;
  const totalCartWithIVA = totalAfterDiscount * 1.14;
  const totalPaid = (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0);

  const availableProducts = products
    ?.filter((p: IProduct) => Number(p.quantity) > 0)
    ?.filter((p: IProduct) => new Date(p.date_validate as any) >= new Date())
    ?.filter((p: IProduct) =>
      p?.name_product?.toLowerCase().includes(searchTerm?.toLowerCase())
    );

  const handleDeleteClick = (product: IProduct) => {
    const isExpired = new Date(product.date_validate as any) < new Date();
    setProductToDelete({
      id_product: product.id_product,
      name_product: product.name_product,
      price: product.price,
      quantity: product.quantity,
      date_validate: product.date_validate,
      description: product.description || "Sem Descrição",
      status: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
      logo: product.logo,
      created_at: product.created_at,
      methodPayment: product.methodPayment,
      payment_details: {
        cache: product.payment_details.cache,
        tpa: product.payment_details.tpa,
        total: product.payment_details.total
      }
    });
    setDeleteModalOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await productRoutes.deleteProduct(productToDelete.id_product);
      toast.success("Produto excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
    } catch (error) {
      toast.error("Erro ao eliminar produto!");
      throw error;
    }
  };

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <LoaderCircle className="h-12 w-12 animate-spin text-teal-600 mx-auto" />
          <p className="mt-4 text-gray-500">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/20 to-cyan-50/20 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent flex items-center gap-2">
              <ShoppingBag className="w-7 h-7 text-teal-600" />
              Vendas
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Gerencie suas vendas de forma rápida e eficiente
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setHistoricoOpen(true)}
              className="border-teal-200 text-teal-600 hover:bg-teal-50"
            >
              <History className="w-4 h-4 mr-2" />
              Histórico
            </Button>
            {cartItems.length > 0 && caixaAberto && (
              <Button
                onClick={() => setIsModalOpen(true)}
                size="sm"
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/20"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Finalizar ({cartItems.length})
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Caixa Status */}
      {caixaAberto ? (
        <Card className="border-2 border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg mb-6">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-200 rounded-full">
                  <Unlock className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                </div>
                <div>
                  <span className="font-semibold text-green-800 text-sm md:text-base">
                    Caixa Aberto
                  </span>
                  <span className="text-xs md:text-sm text-green-600 ml-2 hidden sm:inline">
                    — Pronto para vender
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-green-200 text-green-800 border-0">
                  <Clock className="w-3 h-3 mr-1" />
                  {format(new Date(), "HH:mm")}
                </Badge>
                <Button
                  onClick={prepararFechamentoCaixa}
                  variant="outline"
                  size="sm"
                  className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Fechar Caixa
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-2 border-yellow-300 bg-gradient-to-r from-yellow-50 to-amber-50 shadow-lg mb-6">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-200 rounded-full">
                  <Lock className="w-4 h-4 md:w-5 md:h-5 text-yellow-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800 text-sm md:text-base">
                    Caixa Fechado
                  </h3>
                  <p className="text-xs md:text-sm text-yellow-700">
                    Abra o caixa para começar a vender
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowCaixaModal(true)}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-lg shadow-yellow-500/30"
                size="sm"
              >
                <Banknote className="w-4 h-4 mr-2" />
                Abrir Caixa
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar produtos por nome..."
              className="pl-10 h-11 border-0 shadow-lg bg-white/80 backdrop-blur-sm"
            />
          </div>

          {/* Quick Add Section */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                    Produto
                  </label>
                  <Select
                    value={selectedProduct?.id_product || ""}
                    onValueChange={(value) => {
                      const product = products.find((p: IProduct) => p.id_product === value);
                      setSelectedProduct(product || null);
                    }}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableProducts?.map((p: IProduct) => (
                        <SelectItem key={p.id_product} value={p.id_product}>
                          <div className="flex items-center justify-between w-full">
                            <span className="text-sm">{p.name_product}</span>
                            <span className="text-xs text-gray-500 ml-2">
                              {formatCurrency(parseFloat(p.price))} | Estoque: {p.quantity}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-32">
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                    Quantidade
                  </label>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-10 w-10 p-0"
                      onClick={() => setProductQuantity(Math.max(1, productQuantity - 1))}
                    >
                      <MinusCircle className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      min={1}
                      max={selectedProduct ? Number(selectedProduct.quantity) : 999}
                      value={productQuantity}
                      onChange={(e) => setProductQuantity(Math.max(1, Number(e.target.value) || 1))}
                      className="w-14 text-center h-10"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-10 w-10 p-0"
                      onClick={() => {
                        if (selectedProduct) {
                          setProductQuantity(Math.min(
                            productQuantity + 1,
                            Number(selectedProduct.quantity)
                          ));
                        }
                      }}
                    >
                      <PlusCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setProductQuantity(1);
                      if (selectedProduct) addToCart(selectedProduct);
                    }}
                    className="h-10 px-6 bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg shadow-teal-500/20"
                    disabled={!selectedProduct || cartItems.some(item => item.product.id_product === selectedProduct.id_product)}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {selectedProduct && cartItems.some(item => item.product.id_product === selectedProduct.id_product) ? "Adicionado" : "Adicionar"}
                  </Button>
                </div>
              </div>

              {selectedProduct && (
                <div className="mt-3 p-3 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg border border-teal-100">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="font-medium text-teal-800">{selectedProduct.name_product}</span>
                    <span className="text-gray-600">Preço: <strong>{formatCurrency(parseFloat(selectedProduct.price))}</strong></span>
                    <span className="text-gray-600">Estoque: <strong>{selectedProduct.quantity}</strong></span>
                    <span className="text-gray-600">Validade: <strong>{new Date(selectedProduct.date_validate as any).toLocaleDateString("pt-PT")}</strong></span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Products Table */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <TableRow>
                    <TableHead className="font-semibold">Produto</TableHead>
                    <TableHead className="font-semibold">Preço</TableHead>
                    <TableHead className="font-semibold">Estoque</TableHead>
                    <TableHead className="font-semibold">Validade</TableHead>
                    <TableHead className="font-semibold text-right">Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {availableProducts?.slice(0, 10).map((e: IProduct) => {
                    const isInCart = cartItems.some(
                      (item) => item.product.id_product === e.id_product
                    );
                    const isExpired = new Date(e.date_validate as any) < new Date();
                    return (
                      <TableRow key={e.id_product} className="hover:bg-gray-50 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-teal-100 rounded-lg hidden sm:block">
                              <Box className="w-4 h-4 text-teal-600" />
                            </div>
                            <span className="font-medium">{e.name_product}</span>
                            {isInCart && (
                              <Badge className="bg-green-100 text-green-700 border-0 text-xs">
                                No carrinho
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-teal-700">
                          {formatCurrency(parseFloat(e.price))}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {e.quantity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Calendar className="w-3 h-3" />
                            {new Date(e.date_validate as any)?.toLocaleDateString("pt-PT")}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {isExpired ? (
                            <Button
                              onClick={() => handleDeleteClick(e)}
                              variant="ghost"
                              size="sm"
                              className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2Icon className="w-4 h-4 mr-1" />
                              Excluir
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedProduct(e);
                                setProductQuantity(1);
                                addToCart(e);
                              }}
                              className="h-8 border-teal-200 text-teal-600 hover:bg-teal-50"
                              disabled={isInCart}
                            >
                              <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                              {isInCart ? "Adicionado" : "Adicionar"}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* Cart Section */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-lg sticky top-6">
            <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white p-4">
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  Carrinho
                </span>
                <Badge className="bg-white/20 text-white text-xs">
                  {cartItems.length} itens
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 max-h-[500px] overflow-y-auto">
              {cartItems.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Archive className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="font-medium">Carrinho vazio</p>
                  <p className="text-sm">Adicione produtos para começar</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <Card key={item.product.id_product} className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{item.product.name_product}</p>
                            <p className="text-xs text-gray-500">
                              {formatCurrency(parseFloat(item.product.price))} / un
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.product.id_product)}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => updateCartQuantity(item.product.id_product, item.quantity - 1)}
                            >
                              <MinusCircle className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => updateCartQuantity(item.product.id_product, item.quantity + 1)}
                              disabled={item.quantity >= Number(item.product.quantity)}
                            >
                              <PlusCircle className="w-3 h-3" />
                            </Button>
                          </div>
                          <span className="font-semibold text-teal-600 text-sm">
                            {formatCurrency(parseFloat(item.product.price) * item.quantity * 1.14)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">{formatCurrency(totalCartValue)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">IVA (14%)</span>
                      <span className="font-medium">{formatCurrency(totalCartValue * 0.14)}</span>
                    </div>
                    {applyDiscount && discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-orange-600">
                        <span>Desconto</span>
                        <span>-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t">
                      <span>Total</span>
                      <span className="text-teal-600">{formatCurrency(totalCartWithIVA)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearCart}
                      className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Limpar
                    </Button>
                    <Button
                      onClick={() => setIsModalOpen(true)}
                      disabled={cartItems.length === 0 || !caixaAberto}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/20"
                      size="sm"
                    >
                      <ArrowRight className="w-4 h-4 mr-1" />
                      Finalizar
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <ModalAberturaCaixa
        open={showCaixaModal}
        onClose={() => setShowCaixaModal(false)}
        onConfirm={handleAbrirCaixa}
        operador={user?.user?.name || "Operador"}
      />

      <Dialog open={historicoOpen} onOpenChange={setHistoricoOpen}>
        <DialogContent className="max-w-5xl min-h-[80vh] max-h-[90vh] overflow-y-auto p-0">
          <HistoricoFaturas
            operadorNome={user?.user?.name || "Operador"}
            onSelectFatura={(fatura) => {
              setCurrentFaturaData(fatura);
              setVisualizerOpen(true);
              setHistoricoOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      {currentFaturaData && (
        <VisualizarFatura
          open={visualizerOpen}
          onClose={() => {
            setVisualizerOpen(false);
            setCurrentFaturaData(null);
          }}
          faturaData={currentFaturaData}
          onPrintComplete={() => toast.success("Fatura impressa!")}
        />
      )}

      {/* Checkout Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center p-4 overflow-y-auto">
          <Card className="w-full max-w-3xl bg-white max-h-[90vh] overflow-y-auto border-0 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white sticky top-0 z-10 p-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShoppingCart className="w-5 h-5" />
                  Finalizar Venda
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:bg-white/20 h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-sm text-teal-100 mt-1">
                Preencha os dados do cliente e forma de pagamento
              </p>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Cliente Section */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-600" />
                  Cliente
                </label>
                {!isNewClient ? (
                  <div className="space-y-2">
                    <Select
                      value={selectedClient?.id || ""}
                      onValueChange={(value) => {

                        if (value === "new") {
                          setIsNewClient(true);
                          setSelectedClient(null);
                          return;
                        }
                        if (value === "999") {
                          setSelectedClient({
                            id: "999",
                            name: "Consumidor Final",
                            telefone: "999999999",
                          });
                          return;
                        }
                        const client = clients.find((c: IClient) => c.id === value);
                        if (client) {
                          setSelectedClient(client);
                        } else {
                          toast.error("Cliente não encontrado!");
                        }
                      }}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione um Cliente" />
                      </SelectTrigger>
                      <SelectContent className="z-50">
                        <div className="p-2">
                          <Input
                            placeholder="Pesquisar cliente..."
                            value={customerSearch}
                            onChange={(e) => setCustomerSearch(e.target.value)}
                            className="h-8"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        {clients.length === 0 ? (
                          <div className="p-4 text-center text-sm text-gray-500">
                            <User className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                            Nenhum cliente cadastrado
                            <br />
                            <span className="text-xs">Clique em "Novo Cliente" para cadastrar</span>
                          </div>
                        ) : (
                          clients
                            .filter((c: IClient) =>
                              !customerSearch ||
                              c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                              (c.telefone && c.telefone.includes(customerSearch))
                            )
                            .map((client: IClient) => (
                              <SelectItem key={client.id} value={client.id}>
                                <div className="flex items-center gap-2">
                                  <User className="w-4 h-4" />
                                  <span className="text-sm">{client.name}</span>
                                  {client.telefone && (
                                    <span className="text-xs text-gray-500">({client.telefone})</span>
                                  )}
                                </div>
                              </SelectItem>
                            ))
                        )}
                        <SelectItem value="new" className="text-teal-600 font-medium">
                          <div className="flex items-center gap-2">
                            <PlusCircle className="w-4 h-4" />
                            Novo Cliente
                          </div>
                        </SelectItem>
                        <SelectItem value="999">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Consumidor Final
                            <span className="text-xs text-gray-500">(999999999)</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    {selectedClient && selectedClient.id !== "999" && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 bg-teal-50 p-2 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-teal-600" />
                        <span>Cliente selecionado: <strong>{selectedClient.name}</strong></span>
                      </div>
                    )}
                  </div>
                ) : (
                  <Card className="border bg-white border-teal-200">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-teal-800">Novo Cliente</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setIsNewClient(false);
                            setNewClientData({ name: "", telefone: "", nif: "" });
                          }}
                          className="text-teal-600 h-8 w-8 p-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-600 mb-1 block">
                            Nome do Cliente *
                          </label>
                          <Input
                            value={newClientData.name}
                            onChange={(e) =>
                              setNewClientData((prev) => ({ ...prev, name: e.target.value }))
                            }
                            placeholder="Nome completo"
                            className="h-9"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600 mb-1 block">
                            Telefone
                          </label>
                          <Input
                            value={newClientData.telefone}
                            onChange={(e) =>
                              setNewClientData((prev) => ({ ...prev, telefone: e.target.value }))
                            }
                            placeholder="Nº de telefone"
                            className="h-9"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Resumo do Carrinho */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-teal-600" />
                  Itens do Carrinho
                </label>
                <div className="max-h-40 overflow-y-auto space-y-1 bg-gray-50 rounded-lg p-3">
                  {cartItems.map((item) => (
                    <div key={item.product.id_product} className="flex justify-between items-center border-b border-gray-100 py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{item.product.name_product}</span>
                        <Badge variant="outline" className="text-xs">
                          x{item.quantity}
                        </Badge>
                      </div>
                      <span className="font-medium text-sm text-teal-700">
                        {formatCurrency(parseFloat(item.product.price) * item.quantity * 1.14)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Desconto */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <BadgePercent className="w-4 h-4 text-orange-600" />
                  Desconto (Opcional)
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={applyDiscount}
                    onChange={(e) => {
                      setApplyDiscount(e.target.checked);
                      if (!e.target.checked) {
                        setDiscountValue(0);
                        setDiscountReason("");
                      }
                    }}
                    className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-sm">Aplicar desconto</span>
                </div>

                {applyDiscount && (
                  <div className="space-y-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex gap-2">
                      <Button
                        variant={discountType === "PERCENTUAL" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDiscountType("PERCENTUAL")}
                        className={discountType === "PERCENTUAL" ? "bg-orange-600 hover:bg-orange-700" : ""}
                      >
                        %
                      </Button>
                      <Button
                        variant={discountType === "VALOR" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDiscountType("VALOR")}
                        className={discountType === "VALOR" ? "bg-orange-600 hover:bg-orange-700" : ""}
                      >
                        AOA
                      </Button>
                    </div>

                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">
                        Justificativa do Desconto {discountType === "PERCENTUAL" && discountValue > 5 ? "*" : "(opcional)"}
                      </label>
                      <Input
                        value={discountReason}
                        onChange={(e) => setDiscountReason(e.target.value)}
                        placeholder="Ex: Cliente preferencial, produto próximo da validade..."
                        className="h-9"
                      />
                    </div>

                    <div className="relative">
                      <Input
                        type="text"
                        inputMode="decimal"
                        value={discountValue === 0 ? "" : discountValue.toString()}
                        onChange={(e) => {
                          const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                          if (rawValue === "" || rawValue === "." || rawValue === ",") {
                            setDiscountValue(0);
                            return;
                          }
                          const normalizedValue = rawValue.replace(/,/g, ".");
                          const parts = normalizedValue.split(".");
                          if (parts.length > 2) return;
                          if (parts[1] && parts[1].length > 2) {
                            parts[1] = parts[1].substring(0, 2);
                          }
                          const cleanValue = parts.join(".");
                          const numValue = parseFloat(cleanValue);
                          if (isNaN(numValue)) return;

                          if (discountType === "PERCENTUAL" && numValue > 100) {
                            toast.error("Desconto percentual não pode exceder 100%");
                            return;
                          }
                          if (discountType === "VALOR" && numValue > totalCartValue) {
                            toast.error("Desconto não pode exceder o valor total");
                            return;
                          }
                          setDiscountValue(numValue);
                        }}
                        className="pl-10 h-9"
                        placeholder={discountType === "PERCENTUAL" ? "Ex: 10%" : "Ex: 5000,00"}
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        {discountType === "PERCENTUAL" ? "%" : "AOA"}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Valor do desconto:</span>
                      <span className="font-medium text-orange-600">
                        {formatCurrency(discountAmount)}
                      </span>
                    </div>

                    <div className="text-xs text-gray-500 bg-white/50 p-2 rounded">
                      Limite máximo: {
                        discountType === "PERCENTUAL"
                          ? `${user?.user?.id_funcao === "GERENTE" || user?.user?.id_funcao === "ADMINISTRADOR" ? "50%" : "10%"}`
                          : formatCurrency(user?.user?.id_funcao === "GERENTE" || user?.user?.id_funcao === "ADMINISTRADOR" ? 50000 : 5000)
                      }
                    </div>
                  </div>
                )}
              </div>

              {/* Pagamento */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-teal-600" />
                  Pagamento
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 border-2 rounded-lg space-y-2 hover:border-teal-300 transition-colors">
                    <div className="flex items-center gap-2">
                      <Banknote className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Numerário</span>
                    </div>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={paymentSplits.CACHE === 0 ? "" : paymentSplits.CACHE.toString()}
                      onChange={(e) => {
                        const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                        if (rawValue === "" || rawValue === "." || rawValue === ",") {
                          setPaymentSplits((prev) => ({ ...prev, CACHE: 0 }));
                          return;
                        }
                        const normalizedValue = rawValue.replace(/,/g, ".");
                        const parts = normalizedValue.split(".");
                        if (parts.length > 2) return;
                        if (parts[1] && parts[1].length > 2) {
                          parts[1] = parts[1].substring(0, 2);
                        }
                        const cleanValue = parts.join(".");
                        const numValue = parseFloat(cleanValue);
                        if (isNaN(numValue)) return;
                        setPaymentSplits((prev) => ({ ...prev, CACHE: numValue }));
                      }}
                      className="w-full h-9 text-right font-mono"
                      placeholder="0,00"
                    />
                  </div>

                  <div className="p-4 border-2 rounded-lg space-y-2 hover:border-teal-300 transition-colors">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">TPA</span>
                    </div>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={paymentSplits.TPA === 0 ? "" : paymentSplits.TPA.toString()}
                      onChange={(e) => {
                        const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                        if (rawValue === "" || rawValue === "." || rawValue === ",") {
                          setPaymentSplits((prev) => ({ ...prev, TPA: 0 }));
                          return;
                        }
                        const normalizedValue = rawValue.replace(/,/g, ".");
                        const parts = normalizedValue.split(".");
                        if (parts.length > 2) return;
                        if (parts[1] && parts[1].length > 2) {
                          parts[1] = parts[1].substring(0, 2);
                        }
                        const cleanValue = parts.join(".");
                        const numValue = parseFloat(cleanValue);
                        if (isNaN(numValue)) return;
                        setPaymentSplits((prev) => ({ ...prev, TPA: numValue }));
                      }}
                      className="w-full h-9 text-right font-mono"
                      placeholder="0,00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                  <div className="text-center">
                    <div className="text-xs text-gray-600">Pago</div>
                    <div className="font-semibold text-sm">{formatCurrency(totalPaid)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-600">
                      {totalPaid >= totalCartWithIVA ? "Troco" : "Falta"}
                    </div>
                    <div className={`font-semibold text-sm ${totalPaid >= totalCartWithIVA ? "text-green-600" : "text-red-600"}`}>
                      {totalPaid >= totalCartWithIVA
                        ? formatCurrency(totalPaid - totalCartWithIVA)
                        : formatCurrency(totalCartWithIVA - totalPaid)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-gray-600">Total</div>
                    <div className="font-semibold text-sm text-teal-600">
                      {formatCurrency(totalCartWithIVA)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Resumo Final */}
              <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-0">
                <CardContent className="p-4">
                  <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-teal-600" />
                    Resumo da Venda
                  </h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">{formatCurrency(totalCartValue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">IVA (14%)</span>
                      <span className="font-medium">{formatCurrency(totalCartValue * 0.14)}</span>
                    </div>
                    {applyDiscount && discountAmount > 0 && (
                      <div className="flex justify-between text-orange-600">
                        <span>Desconto</span>
                        <span>-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-bold">
                        <span>Total a Pagar</span>
                        <span className="text-teal-700">{formatCurrency(totalCartWithIVA)}</span>
                      </div>
                    </div>
                    {discountReason && (
                      <div className="text-xs text-gray-500 mt-1">
                        Justificativa: {discountReason}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/20 px-6"
                  onClick={handleFinalizeSale}
                  disabled={
                    cartItems.length === 0 ||
                    (paymentSplits.CACHE === 0 && paymentSplits.TPA === 0) ||
                    totalPaid < totalCartWithIVA ||
                    !selectedClient
                  }
                >
                  <Check className="w-4 h-4 mr-2" />
                  Emitir Fatura
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Fechar Caixa Modal */}
      <Dialog open={showFecharCaixaModal} onOpenChange={setShowFecharCaixaModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-rose-600 shadow-lg shadow-red-500/30">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <DialogTitle className="text-center text-2xl font-bold mt-3">
              Fechar Caixa
            </DialogTitle>
            <DialogDescription className="text-center text-gray-500">
              Confirme o fechamento do caixa e veja o resumo do turno
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg text-sm text-red-700 border border-red-200">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Atenção!</p>
              <p>Ao fechar o caixa, não será possível realizar mais vendas neste turno.</p>
            </div>
          </div>

          <div className="space-y-4 py-4">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5 space-y-3">
              <h4 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-teal-600" />
                Resumo do Turno
              </h4>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Valor Inicial</span>
                  <span className="font-medium">{formatCurrency(resumoCaixa.valorInicial)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total em Vendas</span>
                  <span className="font-medium text-green-600">{formatCurrency(resumoCaixa.totalVendas)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total em Numerário</span>
                  <span className="font-medium">{formatCurrency(resumoCaixa.totalCache)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total em TPA</span>
                  <span className="font-medium">{formatCurrency(resumoCaixa.totalTPA)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Faturas Emitidas</span>
                  <Badge variant="outline">{resumoCaixa.totalFaturas}</Badge>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-bold text-base">
                    <span>Saldo Final</span>
                    <span className="text-teal-700">{formatCurrency(resumoCaixa.saldoFinal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setShowFecharCaixaModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleFecharCaixa} className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/30">
              <Lock className="w-4 h-4 mr-2" />
              Confirmar Fechamento
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Modal */}
      {productToDelete && (
        <ConfirmDeleteModal
          open={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setProductToDelete(null);
          }}
          onConfirm={confirmDeleteProduct}
          product={productToDelete as any}
          userRole={user?.user?.id_funcao || "OPERADOR"}
          userName={user?.user?.name || "Operador"}
        />
      )}
    </div>
  );
};