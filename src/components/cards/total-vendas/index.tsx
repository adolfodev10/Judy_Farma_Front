import { BarChart, BarChart4, Grid, Radius, TrendingUp } from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import { vendaRoutes } from "@/modules/services/api/routes/vendas";
import { Label } from "@/components/shadcn/ui/label";

// const chartConfig = {
//   financyes: {
//     label: "financyes",
//   },
//   financy: {
//     label: "financy",
//     color: "#390d6c8d",
//   },
// } satisfies AbortController;

export default function CardTotalVendas() {
  const { isLoading } = useQuery({
    queryKey: ["financing"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response;
    },
  });

    // const financyCount = data?.length || 0;

  // const chartData = [
  //   {
  //     financiamentos: "financy",
  //     //   financyes: financyCount,
  //     fill: "#390d6c8d",
  //   },
  // ];

  return (
    <Card className="flex flex-col w-full rounded-lg border dark:bg-gray-800">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Total de Produtos a Venda</CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex items-center justify-center pb-0">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            {/* <SpinnerLoader /> */}
            A Processar...
          </div>
        ) : (
          <BarChart4
            className="flex items-center justify-center mt-8 w-full max-w-[320px] aspect-square"
          >
            <BarChart
              // data={chartData}
              // startAngle={0}
              // endAngle={250}
              // innerRadius={80}
              // outerRadius={110}
              width={320}
              height={320}
            >
              <Grid
                // gridType="circle"
                // radialLines={false}
                // stroke="none"
                // polarRadius={[86, 74]}
              />
              <BarChart />
              <Radius>
                <Label />
              </Radius>
            </BarChart>
          </BarChart4>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2 text-sm text-muted-foreground px-4 py-3">
        <div className="flex items-center gap-2 text-center md:text-left leading-none">
          Gráfico estatístico do total de produtos dentro da farmácia sem incluir o estoque
          <TrendingUp className="h-4 w-4 text-[#9235e3]" />
        </div>
      </CardFooter>
    </Card>
  );
}
