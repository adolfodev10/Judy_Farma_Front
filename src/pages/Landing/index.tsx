import CardTotalLucroByMonth from "@/components/cards/total-lucro";
import CardTotalVendas from "@/components/cards/total-vendas";
import {
  Button,
  DropdownMenu,
  DropdownMenuSeparator,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
} from "@/components/shadcn";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { ScrollArea } from "@/components/shadcn/ui/scroll-area";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/shadcn/ui/card";
import { clientRoutes } from "@/modules/services/api/routes/client";
import { invoiceRoutes } from "@/modules/services/api/routes/invoices";
import { userRoutes } from "@/modules/services/api/routes/user";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Activity,
  Download,
  Award,
  BarChart3,
  ChevronRight,
  CreditCard,
  DollarSign,
  MoreHorizontal,
  PieChart,
  ReceiptText,
  Users,
  Wallet,
  UserPlus,
  RefreshCw,
  Bell,
  Settings,
  Target,
  Clock,
  Zap,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  ShoppingCart,
  Calendar,
  Users as UsersIcon,
  Building2,
  ChevronDown,
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  FileSpreadsheet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { Progress } from "@/components/shadcn/ui/progress";
import { Avatar, AvatarFallback } from "@/components/shadcn/ui/avatar";
import { Input } from "@/components/shadcn/ui/input";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/shadcn/ui/tootip";

// ============================================
// COMPONENTES DE GRÁFICOS PERSONALIZADOS
// ============================================

// Gráfico de Pizza Animado - CORRIGIDO
const AnimatedPieChart = ({ data, size = 200 }: { data: any[]; size?: number }) => {
  const colors = [
    "#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", 
    "#ef4444", "#ec4899", "#f97316", "#14b8a6"
  ];

  // Verifica se há dados válidos
  const validData = data.filter(item => item.value > 0);
  const total = validData.reduce((acc, item) => acc + item.value, 0);

  // Se não houver dados válidos, mostra um placeholder
  if (validData.length === 0 || total === 0) {
    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 20}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="2"
          />
          <text
            x={size / 2}
            y={size / 2 + 5}
            textAnchor="middle"
            className="text-sm text-gray-400"
          >
            Sem dados
          </text>
        </svg>
      </div>
    );
  }

  let startAngle = 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
        {validData.map((item, index) => {
          const percentage = (item.value / total) * 100;
          const angle = (percentage / 100) * 360;
          const endAngle = startAngle + angle;
          
          const startRad = (startAngle * Math.PI) / 180;
          const endRad = (endAngle * Math.PI) / 180;
          
          const radius = size / 2 - 20;
          const center = size / 2;
          
          const x1 = center + radius * Math.cos(startRad);
          const y1 = center + radius * Math.sin(startRad);
          const x2 = center + radius * Math.cos(endRad);
          const y2 = center + radius * Math.sin(endRad);
          
          const largeArc = angle > 180 ? 1 : 0;
          
          // Garante que os valores são números válidos
          const pathData = `
            M ${center} ${center}
            L ${x1 || center} ${y1 || center}
            A ${radius || 1} ${radius || 1} 0 ${largeArc} 1 ${x2 || center} ${y2 || center}
            Z
          `;
          
          const color = colors[index % colors.length];
          startAngle = endAngle;
          
          return (
            <path
              key={index}
              d={pathData}
              fill={color}
              className="transition-all duration-500 hover:opacity-80 cursor-pointer"
              stroke="#fff"
              strokeWidth="2"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold">{total}</p>
          <p className="text-xs text-gray-500">Total</p>
        </div>
      </div>
    </div>
  );
};

// Gráfico de Barras Horizontal - CORRIGIDO
const HorizontalBarChart = ({ data, colors }: { data: any[]; colors?: string[] }) => {
  // Filtra dados válidos
  const validData = data.filter(item => 
    item && 
    typeof item.value === 'number' && 
    !isNaN(item.value) && 
    isFinite(item.value)
  );

  if (validData.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-gray-400">Sem dados para exibir</p>
      </div>
    );
  }

  const maxValue = Math.max(...validData.map(item => item.value), 1);
  const defaultColors = [
    "bg-gradient-to-r from-blue-500 to-cyan-500",
    "bg-gradient-to-r from-purple-500 to-pink-500",
    "bg-gradient-to-r from-amber-500 to-orange-500",
    "bg-gradient-to-r from-emerald-500 to-teal-500",
    "bg-gradient-to-r from-rose-500 to-red-500",
  ];

  return (
    <div className="space-y-4">
      {validData.map((item, index) => {
        const width = Math.max((item.value / maxValue) * 100, 5); // Mínimo 5% para visibilidade
        return (
          <div key={index} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">{item.name || 'Item'}</span>
              <span className="font-medium">{item.value}</span>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${colors?.[index] || defaultColors[index % defaultColors.length]} rounded-full transition-all duration-1000`}
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Gráfico de Linha Simples - CORRIGIDO
const SimpleLineChart = ({ data, color = "#0ea5e9" }: { data: number[]; color?: string }) => {
  // Filtra dados válidos e garante que há pelo menos 2 pontos
  const validData = data.filter(v => typeof v === 'number' && !isNaN(v) && isFinite(v));
  
  if (validData.length < 2) {
    return (
      <div className="relative h-32 w-full flex items-center justify-center">
        <p className="text-xs text-gray-400">Dados insuficientes</p>
      </div>
    );
  }

  const max = Math.max(...validData, 1);
  const min = Math.min(...validData, 0);
  const range = max - min || 1;
  
  const points = validData.map((value, index) => ({
    x: (index / (validData.length - 1)) * 100,
    y: 100 - ((value - min) / range) * 80,
  }));

  // Garante que os valores são números válidos
  const pathData = points
    .map((p, i) => {
      const x = isNaN(p.x) ? 0 : p.x;
      const y = isNaN(p.y) ? 0 : p.y;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  return (
    <div className="relative h-32 w-full">
      <svg className="w-full h-full" preserveAspectRatio="none">
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="2"
          className="filter drop-shadow-sm"
        />
        <path
          d={`${pathData} L ${points[points.length - 1]?.x || 0} 100 L ${points[0]?.x || 0} 100 Z`}
          fill={`${color}20`}
          opacity="0.5"
        />
      </svg>
    </div>
  );
};

// ============================================
// CARDS DE ESTATÍSTICA AVANÇADOS
// ============================================

const AdvancedStatCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  color = "blue",
  loading,
  chartData,
}: {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  color?: "blue" | "purple" | "amber" | "emerald" | "rose" | "teal";
  loading?: boolean;
  chartData?: number[];
}) => {
  const colorClasses = {
    blue: "from-blue-500 to-cyan-500",
    purple: "from-purple-500 to-pink-500",
    amber: "from-amber-500 to-orange-500",
    emerald: "from-emerald-500 to-teal-500",
    rose: "from-rose-500 to-red-500",
    teal: "from-teal-500 to-cyan-500",
  };

  const bgGradient = colorClasses[color] || "from-blue-500 to-cyan-500";
  const lightBg = {
    blue: "bg-blue-50 dark:bg-blue-950/30",
    purple: "bg-purple-50 dark:bg-purple-950/30",
    amber: "bg-amber-50 dark:bg-amber-950/30",
    emerald: "bg-emerald-50 dark:bg-emerald-950/30",
    rose: "bg-rose-50 dark:bg-rose-950/30",
    teal: "bg-teal-50 dark:bg-teal-950/30",
  };

  return (
    <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-950">
      <CardContent className="p-6">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {title}
                </p>
                <h3 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent tracking-tight">
                  {typeof value === "number" ? value.toLocaleString() : value}
                </h3>
                {subtitle && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
                )}
              </div>
              <div
                className={`p-3 rounded-2xl bg-gradient-to-br ${bgGradient} text-white shadow-lg shadow-${color}-500/20`}
              >
                {icon}
              </div>
            </div>

            {trend && trendValue && (
              <div className="flex items-center gap-2 text-sm">
                <div className={`flex items-center gap-1 ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {trend === 'up' ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                  <span className="font-semibold">{trendValue}</span>
                </div>
                <span className="text-gray-400">vs. mês anterior</span>
              </div>
            )}

            {chartData && (
              <SimpleLineChart data={chartData} color={colorClasses[color].split(' ')[0]} />
            )}

            <div className={`h-1 w-full ${lightBg[color]} rounded-full overflow-hidden`}>
              <div
                className={`h-full bg-gradient-to-r ${bgGradient} rounded-full transition-all duration-1000`}
                style={{ width: `${Math.min(Number(value) * 5, 100)}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ============================================
// TABELA DE ATIVIDADES RECENTES
// ============================================

const RecentActivitiesTable = ({
  activities,
  loading,
}: {
  activities: any[];
  loading?: boolean;
}) => {
  const getActivityIcon = (tipo: string) => {
    const icons = {
      cliente: <UserPlus className="w-4 h-4 text-blue-500" />,
      divida: <DollarSign className="w-4 h-4 text-amber-500" />,
      usuario: <Users className="w-4 h-4 text-teal-500" />,
      pagamento: <CreditCard className="w-4 h-4 text-emerald-500" />,
      venda: <ShoppingCart className="w-4 h-4 text-purple-500" />,
      produto: <Package className="w-4 h-4 text-rose-500" />,
    };
    return icons[tipo as keyof typeof icons] || <Activity className="w-4 h-4 text-gray-500" />;
  };

  const getActivityColor = (tipo: string) => {
    const colors = {
      cliente: "bg-blue-50 dark:bg-blue-950/30",
      divida: "bg-amber-50 dark:bg-amber-950/30",
      usuario: "bg-teal-50 dark:bg-teal-950/30",
      pagamento: "bg-emerald-50 dark:bg-emerald-950/30",
      venda: "bg-purple-50 dark:bg-purple-950/30",
      produto: "bg-rose-50 dark:bg-rose-950/30",
    };
    return colors[tipo as keyof typeof colors] || "bg-gray-50 dark:bg-gray-950/30";
  };

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Atividades Recentes
            </CardTitle>
            <CardDescription>Últimas 10 atividades do sistema</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-xs gap-1">
            Ver todas <ChevronRight className="w-3 h-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4 p-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Activity className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">Nenhuma atividade recente</p>
              <p className="text-sm text-gray-400 mt-1">Atividades aparecerão aqui</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activities.map((activity, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-start gap-4 p-3 rounded-xl transition-all duration-200",
                    "hover:shadow-md hover:scale-[1.02] cursor-pointer",
                    getActivityColor(activity.tipo)
                  )}
                >
                  <div className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-sm">
                    {getActivityIcon(activity.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {activity.descricao}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {activity.usuario}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {activity.timestamp}
                      </span>
                      {activity.amount && (
                        <>
                          <span>•</span>
                          <span className="font-medium text-emerald-600">
                            {new Intl.NumberFormat('pt-AO', {
                              style: 'currency',
                              currency: 'AOA'
                            }).format(activity.amount)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

// ============================================
// TABELA DE DÍVIDAS COM FILTROS
// ============================================

const DebtsTable = ({
  debts,
  loading,
}: {
  debts: any[];
  loading?: boolean;
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortField, ] = useState("date");
  const [sortDirection, ] = useState<"asc" | "desc">("desc");

  const getStatusBadge = (status: string) => {
    const statusMap = {
      PAGAS: {
        label: "Paga",
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
        icon: <CheckCircle className="w-3 h-3" />,
      },
      NAO_PAGAS: {
        label: "Não Paga",
        className: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400",
        icon: <XCircle className="w-3 h-3" />,
      },
      PENDENTE: {
        label: "Pendente",
        className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
        icon: <AlertCircle className="w-3 h-3" />,
      },
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.PENDENTE;
  };

  const filteredDebts = debts
    .filter(debt => {
      const matchesSearch = debt.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           debt.id?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === "all" || debt.approval === filterStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const aValue = a[sortField] || "";
      const bValue = b[sortField] || "";
      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
    });

  return (
    <Card className="border-0 shadow-xl col-span-full">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <ReceiptText className="w-5 h-5 text-amber-500" />
              Dívidas Registradas
            </CardTitle>
            <CardDescription>
              {debts.length} dívidas no total • {debts.filter(d => d.approval === "PAGAS").length} pagas
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar dívida..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-[200px] h-9 border-0 bg-gray-100 dark:bg-gray-800"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px] h-9 border-0 bg-gray-100 dark:bg-gray-800">
                <SelectValue placeholder="Filtrar status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="PAGAS">Pagas</SelectItem>
                <SelectItem value="NAO_PAGAS">Não Pagas</SelectItem>
                <SelectItem value="PENDENTE">Pendentes</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" className="h-9 gap-2">
              <Plus className="w-4 h-4" />
              Nova dívida
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : filteredDebts.length === 0 ? (
          <div className="text-center py-12">
            <ReceiptText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 font-medium">Nenhuma dívida encontrada</p>
            <p className="text-sm text-gray-400 mt-1">Ajuste os filtros ou cadastre uma nova dívida</p>
          </div>
        ) : (
          <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50 dark:bg-gray-900/50">
                <TableRow>
                  <TableHead className="font-semibold">Cliente</TableHead>
                  <TableHead className="font-semibold text-right">Valor</TableHead>
                  <TableHead className="font-semibold text-center">Status</TableHead>
                  <TableHead className="font-semibold">Vencimento</TableHead>
                  <TableHead className="font-semibold text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDebts.slice(0, 10).map((debt) => {
                  const status = getStatusBadge(debt.approval);
                  return (
                    <TableRow
                      key={debt.id}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gradient-to-br from-amber-500 to-orange-500 text-white text-xs">
                              {debt.client?.name?.charAt(0) || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{debt.client?.name || "N/A"}</p>
                            <p className="text-xs text-gray-500">{debt.client?.telefone || "Sem telefone"}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {new Intl.NumberFormat("pt-AO", {
                          style: "currency",
                          currency: "AOA",
                          maximumFractionDigits: 0,
                        }).format(debt.price || 0)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center">
                          <Badge className={cn("gap-1.5", status.className)}>
                            {status.icon}
                            {status.label}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          <span className="text-sm">
                            {debt.date
                              ? format(new Date(debt.date), "dd/MM/yyyy")
                              : "N/A"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Visualizar</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Editar</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-500 hover:text-rose-700">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Excluir</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
        {filteredDebts.length > 10 && (
          <div className="flex justify-center mt-4">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              Ver mais {filteredDebts.length - 10} dívidas
              <ChevronDown className="w-3 h-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ============================================
// COMPONENTE PRINCIPAL DO DASHBOARD
// ============================================

export const Landing = () => {
  const [timeRange, setTimeRange] = useState("month");
  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);

  // ========== QUERIES ==========
  const { data: totalClients, isLoading: clientsLoading } = useQuery({
    queryKey: ["total-clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response || [];
    },
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const response = await invoiceRoutes.getAll();
      return response?.invoices || [];
    },
  });

  const { data: totalFuncionarios, isLoading: usersLoading } = useQuery({
    queryKey: ["total-funcionarios"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response || [];
    },
  });

  // ========== CÁLCULOS ==========
  const Clients = totalClients?.length || 0;
  const totalInvoices = invoices?.length || 0;
  const totalUsers = totalFuncionarios?.length || 0;

  const totalDividasValue = invoices?.reduce((acc, inv) => acc + (inv.price || 0), 0) || 0;
  const paidInvoices = invoices?.filter((inv) => inv.approval === "PAGAS") || [];
  const unpaidInvoices = invoices?.filter((inv) => inv.approval === "NAO_PAGAS") || [];

  const paidValue = paidInvoices.reduce((acc, inv) => acc + (inv.price || 0), 0);
  const unpaidValue = unpaidInvoices.reduce((acc, inv) => acc + (inv.price || 0), 0);
  const paymentRate = totalInvoices > 0 ? (paidInvoices.length / totalInvoices) * 100 : 0;

  // ========== DADOS PARA GRÁFICOS ==========
  const statusData = [
    { name: "Pagas", value: paidInvoices.length || 0 },
    { name: "Não Pagas", value: unpaidInvoices.length || 0 },
    { name: "Pendentes", value: invoices?.filter(i => i.approval === "PENDENTE").length || 0 },
  ].filter(item => item.value > 0 || item.name === "Pagas");
  
  const clientDistribution = [
    { name: "Com dívidas", value: unpaidInvoices.length || 0 },
    { name: "Sem dívidas", value: Math.max(0, Clients - unpaidInvoices.length) },
  ].filter(item => item.value > 0 || item.name === "Com dívidas");

  // ========== ATIVIDADES ==========
  useEffect(() => {
    const newActivities = [] as any[];

    if (Clients && Clients.length > 0) {
      const lastClients = Clients.slice(-3);
      lastClients.forEach((client: any) => {
        newActivities.push({
          tipo: "cliente",
          descricao: `Novo cliente cadastrado: ${client.name}`,
          usuario: "Sistema",
          timestamp: format(new Date(), "HH:mm"),
        });
      });
    }

    if (invoices && invoices.length > 0) {
      const lastInvoices = invoices.slice(-3);
      lastInvoices.forEach((inv: any) => {
        newActivities.push({
          tipo: inv.approval === "PAGAS" ? "pagamento" : "divida",
          descricao:
            inv.approval === "PAGAS"
              ? `Pagamento recebido de ${inv.client?.name || "cliente"}`
              : `Nova dívida registrada para ${inv.client?.name || "cliente"}`,
          usuario: "Sistema",
          timestamp: format(new Date(inv.date || new Date()), "HH:mm"),
          amount: inv.price,
        });
      });
    }

    setActivities(
      newActivities.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    );
  }, [Clients, invoices]);

  // ========== HANDLERS ==========
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      clientRoutes.getAll(),
      invoiceRoutes.getAll(),
      userRoutes.getAllUser(),
    ]);
    setTimeout(() => {
      setRefreshing(false);
      toast.success("Dados atualizados com sucesso!");
    }, 1000);
  };

  const isLoading = clientsLoading || invoicesLoading || usersLoading;

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/30 dark:from-slate-950 dark:via-blue-950/20 dark:to-cyan-950/20 p-4 md:p-6 lg:p-8">
      {/* ===== HEADER ===== */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/20">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-400 dark:to-cyan-400 bg-clip-text text-transparent">
                  Dashboard
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[150px] bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0 shadow-lg">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Esta semana</SelectItem>
                <SelectItem value="month">Este mês</SelectItem>
                <SelectItem value="quarter">Este trimestre</SelectItem>
                <SelectItem value="year">Este ano</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0 shadow-lg"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </Button>

            <Button className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/20 gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0 shadow-lg">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Opções</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2">
                  <FileText className="w-4 h-4" />
                  Exportar PDF
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2">
                  <FileSpreadsheet className="w-4 h-4" />
                  Exportar Excel
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2">
                  <Bell className="w-4 h-4" />
                  Configurar alertas
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2">
                  <Settings className="w-4 h-4" />
                  Personalizar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* ===== STATS GRID ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
        <AdvancedStatCard
          title="Total de Clientes"
          value={Clients}
          subtitle={`${Clients > 0 ? `+${Math.round(Clients * 0.12)} novos` : "Sem novos"}`}
          icon={<UsersIcon className="w-6 h-6" />}
          trend="up"
          trendValue="+12.5%"
          color="teal"
          loading={isLoading}
          chartData={[4, 5, 6, 7, 8, 9]}
        />

        <AdvancedStatCard
          title="Dívidas Registradas"
          value={totalInvoices}
          subtitle={`${paymentRate.toFixed(1)}% taxa de pagamento`}
          icon={<ReceiptText className="w-6 h-6" />}
          color="amber"
          loading={isLoading}
          chartData={[12, 15, 10, 18, 14, 20]}
        />

        <AdvancedStatCard
          title="Valor Total"
          value={new Intl.NumberFormat("pt-AO", {
            style: "currency",
            currency: "AOA",
            maximumFractionDigits: 0,
          }).format(totalDividasValue)}
          subtitle="Total em dívidas"
          icon={<Wallet className="w-6 h-6" />}
          color="purple"
          loading={isLoading}
          chartData={[1200, 1500, 1100, 1800, 1400, 2200]}
        />

        <AdvancedStatCard
          title="Funcionários"
          value={totalUsers}
          subtitle="Ativos no sistema"
          icon={<Building2 className="w-6 h-6" />}
          trend="up"
          trendValue="+3"
          color="emerald"
          loading={isLoading}
          chartData={[1, 1, 2, 2, 3, 3]}
        />
      </div>

      {/* ===== SECONDARY STATS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Dívidas Pagas</p>
                <p className="text-2xl font-bold text-emerald-600">{paidInvoices.length}</p>
                <p className="text-xs text-emerald-600 mt-1">
                  {new Intl.NumberFormat("pt-AO", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  }).format(paidValue)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/20">
                <CheckCircle className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
            <Progress value={paymentRate} className="h-1 mt-3 bg-emerald-200" />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-950/30 dark:to-red-950/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Dívidas Não Pagas</p>
                <p className="text-2xl font-bold text-rose-600">{unpaidInvoices.length}</p>
                <p className="text-xs text-rose-600 mt-1">
                  {new Intl.NumberFormat("pt-AO", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  }).format(unpaidValue)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-rose-500/20">
                <XCircle className="w-6 h-6 text-rose-500" />
              </div>
            </div>
            <Progress value={100 - paymentRate} className="h-1 mt-3 bg-rose-200" />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Média por Cliente</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Clients > 0 ? (totalInvoices / Clients).toFixed(1) : 0}
                </p>
                <p className="text-xs text-blue-600 mt-1">Dívidas por cliente</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/20">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Maior Dívida</p>
                <p className="text-2xl font-bold text-purple-600">
                  {new Intl.NumberFormat("pt-AO", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  }).format(Math.max(...(invoices?.map((i: any) => i.price || 0) || [0])))}
                </p>
                <p className="text-xs text-purple-600 mt-1">Valor máximo registrado</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-500/20">
                <Award className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===== MIDDLE SECTION ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Status das Dívidas */}
        <Card className="border-0 shadow-xl lg:col-span-1">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5 text-teal-500" />
              Status das Dívidas
            </CardTitle>
            <CardDescription>{totalInvoices} dívidas no total</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : (
              <div className="flex flex-col items-center">
                <AnimatedPieChart data={statusData} size={180} />
                <div className="w-full mt-6 space-y-2">
                  {statusData.map((item, index) => {
                    const colors = ["#0ea5e9", "#ef4444", "#f59e0b"];
                    return (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[index] }} />
                          <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                        </div>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Atividades Recentes */}
        <RecentActivitiesTable activities={activities} loading={isLoading} />

        {/* Distribuição de Clientes */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              Distribuição
            </CardTitle>
            <CardDescription>Clientes com e sem dívidas</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[200px] w-full" />
            ) : (
              <div className="space-y-4">
                <HorizontalBarChart data={clientDistribution} />
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <div className="text-center p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl">
                    <p className="text-2xl font-bold text-purple-600">{unpaidInvoices.length}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Com dívidas</p>
                  </div>
                  <div className="text-center p-3 bg-teal-50 dark:bg-teal-950/30 rounded-xl">
                    <p className="text-2xl font-bold text-teal-600">{Clients - unpaidInvoices.length}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Sem dívidas</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ===== TABELA DE DÍVIDAS ===== */}
      <DebtsTable debts={invoices || []} loading={isLoading} />

      {/* ===== BOTTOM CARDS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        <CardTotalVendas />
        <CardTotalLucroByMonth />
        
        <Card className="border-0 shadow-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Meta do Mês</p>
                <p className="text-2xl font-bold">75%</p>
                <Progress value={75} className="h-2 mt-2 w-32" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};