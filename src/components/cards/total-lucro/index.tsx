import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import { TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { productRoutes } from "@/modules/services/api/routes/product";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
} from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";

import { useMemo } from "react";

const monthNamesPT = {
  "01": "Janeiro",
  "02": "Fevereiro",
  "03": "Março",
  "04": "Abril",
  "05": "Maio",
  "06": "Junho",
  "07": "Julho",
  "08": "Agosto",
  "09": "Setembro",
  "10": "Outubro",
  "11": "Novembro",
  "12": "Dezembro",
};

const chartConfig = {
  desktop: {
    label: "Lucro",
    color: "#14b8a6",
  },
} satisfies ChartConfig;

export default function CardTotalLucroByMonth() {
  const lucroPorMes = useQuery({
    queryKey: ["lucro-por-mes"],
    queryFn: async () => {
      const response = await productRoutes.getProfitByMonth();
      return response;
    },
  });

  const lastFiveMonths = useMemo(() => {
    const months: string[] = [];
    const today = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      months.push(`${year}-${month}`);
    }
    return months;
  }, []);

  const chartData = useMemo(() => {
    return lastFiveMonths.map((monthKey) => {
      const [, month] = monthKey?.split("-");

      const monthlyTotal = lucroPorMes.data
        ?.filter((item: any) => item.month === monthKey)
        ?.reduce((acc: number, item: any) => {
          const raw = item.totalLucro;
          const amount = Number(
            typeof raw === "string" ? raw.replace(",", ".") : raw
          );
          return acc + (isNaN(amount) ? 0 : amount);
        }, 0);

      return {
        mes: monthNamesPT[month as keyof typeof monthNamesPT] || month,
        "Lucro Por Mês": monthlyTotal || 0,
      };
    });
  }, [lastFiveMonths, lucroPorMes.data]);

  return (
    <Card className="flex flex-col h-auto mb-2 max-w-full w-full sm:w-[500px] m-auto md:w-full lg:w-full xl:w-full 2xl:w-full">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Lucros por mês</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          {/* ✅ REMOVI O PIE CHART QUE ESTAVA SOBRANDO */}
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{
                top: 20,
                right: 20,
                left: 0,
                bottom: 20,
              }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="mes"
                tickLine={false}
                tickMargin={20}
                axisLine={false}
                tickFormatter={(value) => String(value).slice(0, 3)}
                tick={{ fontSize: 12, fontWeight: "bold" }}
              />
              <RechartsTooltip
                cursor={{ fill: "rgba(0,0,0,0.1)" }}
                content={<ChartTooltipContent />}
              />
              <Bar
                dataKey="Lucro Por Mês"
                fill="var(--color-desktop)"
                radius={8}
              >
                <LabelList
                  dataKey="Lucro Por Mês"
                  position="top"
                  offset={8}
                  className="fill-foreground"
                  fontSize={12}
                  formatter={(value) => {
                    const numericValue =
                      typeof value === "number" ? value : Number(value ?? 0);

                    return new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                      maximumFractionDigits: 0,
                    }).format(numericValue);
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center pt-5 gap-2 font-medium leading-none">
          Gráfico estatístico do total de lucros por mês
          <TrendingUp className="h-4 w-4 text-teal-500" />
        </div>
      </CardFooter>
    </Card>
  );
}